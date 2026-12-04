// Forms API: POST /api/forms/{kind}  (kind = contact | sponsorship | newsletter)
// Stores each submission in DynamoDB (private, encrypted) and emails a notification via Amazon SES.
// No credentials live in this file — the function's IAM role grants access; addresses come from env vars.
import { DynamoDBClient, PutItemCommand } from '@aws-sdk/client-dynamodb';
import { SESv2Client, SendEmailCommand } from '@aws-sdk/client-sesv2';
import { randomUUID, createHash } from 'node:crypto';

const ddb = new DynamoDBClient({});
const ses = new SESv2Client({});
const { TABLE_NAME, FROM_ADDRESS, NOTIFY_CONTACT, NOTIFY_SPONSORSHIP, NOTIFY_NEWSLETTER, ALLOWED_ORIGINS = '', ENV_NAME = 'staging' } = process.env;
const allowed = ALLOWED_ORIGINS.split(',').map(s => s.trim()).filter(Boolean);

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^[+()\d\s.-]{7,20}$/;
const clean = (v, max = 200) => String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max);
const cleanText = (v, max = 5000) => String(v ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '').trim().slice(0, max);

const TOPICS = ['Nominating someone', 'Sponsoring the awards', 'Media partnership', 'General inquiry', 'Community partnership', 'Other'];
const TIERS = ['Not sure yet', 'Presenting Partner', 'Empowerment Partner', 'Catalyst Partner', 'Community Partner', 'Category Champion Partner'];

const schemas = {
  contact: (b) => {
    const d = { firstName: clean(b.firstName, 80), lastName: clean(b.lastName, 80), email: clean(b.email, 254).toLowerCase(), phone: clean(b.phone, 30), topic: clean(b.topic, 60), message: cleanText(b.message) };
    const f = {};
    if (!d.firstName) f.firstName = 'Enter your first name.';
    if (!d.lastName) f.lastName = 'Enter your last name.';
    if (!EMAIL.test(d.email)) f.email = 'Enter a valid email address.';
    if (d.phone && !PHONE.test(d.phone)) f.phone = 'Enter a valid phone number.';
    if (!TOPICS.includes(d.topic)) f.topic = 'Choose what you are interested in.';
    if (d.message.length < 10) f.message = 'Tell us a little more.';
    if (b.privacyConsent !== true) f.agree = 'Please agree to the privacy policy.';
    return { d, f, notify: NOTIFY_CONTACT, subject: `Website inquiry: ${d.topic} — ${d.firstName} ${d.lastName}` };
  },
  sponsorship: (b) => {
    const d = { firstName: clean(b.firstName, 80), lastName: clean(b.lastName, 80), email: clean(b.email, 254).toLowerCase(), phone: clean(b.phone, 30), company: clean(b.company, 160), tier: clean(b.tier, 60), message: cleanText(b.message) };
    const f = {};
    if (!d.firstName) f.firstName = 'Enter your first name.';
    if (!d.lastName) f.lastName = 'Enter your last name.';
    if (!EMAIL.test(d.email)) f.email = 'Enter a valid email address.';
    if (d.phone && !PHONE.test(d.phone)) f.phone = 'Enter a valid phone number.';
    if (!d.company) f.company = 'Enter your organization.';
    if (!TIERS.includes(d.tier)) d.tier = 'Not sure yet';
    if (d.message.length < 10) f.message = 'Tell us a little more.';
    if (b.privacyConsent !== true) f.agree = 'Please agree to the privacy policy.';
    return { d, f, notify: NOTIFY_SPONSORSHIP || NOTIFY_CONTACT, subject: `Sponsorship inquiry: ${d.company} (${d.tier})` };
  },
  newsletter: (b) => {
    const d = { email: clean(b.email, 254).toLowerCase(), consentText: clean(b.consentText, 300) };
    const f = {};
    if (!EMAIL.test(d.email)) f.email = 'Enter a valid email address.';
    if (b.consent !== true) f.consent = 'Consent is required.';
    return { d, f, notify: NOTIFY_NEWSLETTER, subject: `New awards newsletter signup` };
  }
};

const res = (status, body, origin) => ({
  statusCode: status,
  headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...(origin ? { 'Access-Control-Allow-Origin': origin, Vary: 'Origin' } : {}) },
  body: JSON.stringify(body)
});

export const handler = async (event) => {
  const origin = event.headers?.origin || event.headers?.Origin || '';
  const okOrigin = !origin || allowed.length === 0 || allowed.includes(origin) ? origin : '';
  if (origin && !okOrigin) return res(403, { message: 'Origin not allowed.' });

  const kind = event.pathParameters?.kind;
  const schema = schemas[kind];
  if (!schema) return res(404, { message: 'Unknown form.' }, okOrigin);

  const raw = event.isBase64Encoded ? Buffer.from(event.body || '', 'base64').toString('utf8') : (event.body || '');
  if (raw.length > 20000) return res(413, { message: 'Submission is too large.' }, okOrigin);
  let body; try { body = JSON.parse(raw); } catch { return res(400, { message: 'Invalid request.' }, okOrigin); }

  // Honeypot: bots fill hidden field. Respond 200 without storing so bots learn nothing.
  if (clean(body.company_website)) return res(200, { ok: true }, okOrigin);

  const { d, f, notify, subject } = schema(body);
  if (Object.keys(f).length) return res(422, { message: 'Please fix the highlighted fields.', fields: f }, okOrigin);

  const id = randomUUID();
  const now = new Date().toISOString();
  const ip = event.requestContext?.http?.sourceIp || '';
  const item = {
    pk: { S: `${kind}#${kind === 'newsletter' ? d.email : id}` },
    sk: { S: now },
    kind: { S: kind }, id: { S: id }, env: { S: ENV_NAME },
    data: { S: JSON.stringify(d) },
    page: { S: clean(body.page, 200) },
    // Keep a hashed IP + UA for abuse investigation and CASL consent evidence without storing raw IPs.
    ipHash: { S: createHash('sha256').update(ip).digest('hex') },
    userAgent: { S: clean(event.headers?.['user-agent'], 300) }
  };
  try {
    await ddb.send(new PutItemCommand({ TableName: TABLE_NAME, Item: item }));
  } catch (e) {
    console.error('ddb_put_failed', { kind, id, err: e.name });
    return res(500, { message: 'We could not save your submission. Please try again or email info@sheandsuccess.ca.' }, okOrigin);
  }

  if (notify && FROM_ADDRESS) {
    const lines = Object.entries(d).map(([k, v]) => `${k}: ${v}`).join('\n');
    try {
      await ses.send(new SendEmailCommand({
        FromEmailAddress: FROM_ADDRESS,
        Destination: { ToAddresses: notify.split(',').map(s => s.trim()) },
        ReplyToAddresses: d.email && kind !== 'newsletter' ? [d.email] : undefined,
        Content: { Simple: { Subject: { Data: `[${ENV_NAME}] ${subject}`.slice(0, 200) }, Body: { Text: { Data: `${lines}\n\nSubmission ID: ${id}\nReceived: ${now}` } } } }
      }));
    } catch (e) {
      // Submission is already stored; log for the alarm but don't fail the user.
      console.error('ses_send_failed', { kind, id, err: e.name });
    }
  }
  console.log('form_ok', { kind, id });
  return res(200, { ok: true, id }, okOrigin);
};
