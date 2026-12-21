/** Short guide at the top of the dashboard: where each part of the website is edited. */
const WEBSITE = (process.env.WEBSITE_URL || process.env.NEXT_PUBLIC_SITE_URL || 'https://sheandsuccessawards.ca').replace(/\/$/, '')

const rows: [string, string][] = [
  ['Inbox', 'Messages from the Contact form, sponsorship inquiries and newsletter sign-ups. Mark each one as you follow up.'],
  ['Awards', 'Award categories, the judging panel (by year), sponsorship packages and the team.'],
  ['Website pages', 'Homepage, About, Categories, Sponsorship, Judging panel, FAQ, Contact, Nominate and the legal pages.'],
  ['FAQs', 'Every question and answer; tick the pages each one appears on.'],
  ['Settings', 'Nominations open / closed / opening soon, the nomination form link, key dates, logo, menus and footer.'],
]

export const Welcome = () => (
  <div style={{ border: '1px solid var(--theme-elevation-100)', borderRadius: 8, padding: '18px 22px', marginBottom: 24 }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', alignItems: 'center' }}>
      <strong style={{ fontSize: 16 }}>Where to edit what</strong>
      <a href={WEBSITE} target="_blank" rel="noreferrer">
        View website ↗
      </a>
    </div>
    <ul style={{ margin: '12px 0 0', paddingLeft: 18, lineHeight: 1.7 }}>
      {rows.map(([a, b]) => (
        <li key={a}>
          <strong>{a}</strong> — {b}
        </li>
      ))}
    </ul>
    <p style={{ margin: '10px 0 0', opacity: 0.75 }}>Changes appear on the website within about a minute.</p>
  </div>
)
