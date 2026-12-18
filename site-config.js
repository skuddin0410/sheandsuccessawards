// Public, non-secret runtime configuration. Never put credentials here.
window.SS_CONFIG = Object.assign({
  // Base URL of the forms API. In production CloudFront routes /api/* to API Gateway, so '/api' is correct.
  // Leave '' while previewing locally: forms will then report that the service is not connected (no fake success).
  apiBase: (location.hostname.endsWith('sheandsuccessawards.ca') || location.hostname.endsWith('cloudfront.net')) ? '/api' : '',
  // 'upcoming' | 'open' | 'closed' — drives every nomination button and the /nominate-now page.
  nominationStatus: 'closed',
  nominationYear: 2026,
  // Nominations are collected by the organization's existing external form (not stored by this site).
  nominationFormUrl: 'https://forms.canadiansme.ca/sheandsuccess2026-nominate-a-small-business',
  contactEmail: 'info@sheandsuccess.ca',
  sponsorshipDeck: 'assets/docs/she-and-success-sponsorship-deck-2026.pdf',
  // Hosted on DocSend by the organization; not downloadable for migration (see docs/CONTENT_REVIEW.md).
  mediaKitUrl: 'https://docsend.com/v/yzwq9/sheandsuccess-media-kit'
}, window.SS_CONFIG_OVERRIDE || {});

window.SSForms = {
  validEmail: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v || '').trim()); },
  validPhone: function (v) { return !v || /^[+()\d\s.-]{7,20}$/.test(String(v).trim()); },
  submit: async function (kind, payload) {
    var cfg = window.SS_CONFIG || {};
    if (!cfg.apiBase) {
      var e = new Error('Our form service is not connected in this environment. Please email ' + cfg.contactEmail + ' instead.');
      e.code = 'not-configured'; throw e;
    }
    var res;
    try {
      res = await fetch(cfg.apiBase.replace(/\/$/, '') + '/forms/' + kind, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.assign({ page: location.pathname }, payload))
      });
    } catch (err) {
      var n = new Error('We could not reach the server. Check your connection and try again.'); n.code = 'network'; throw n;
    }
    var body = {}; try { body = await res.json(); } catch (x) {}
    if (!res.ok) {
      var f = new Error(body.message || 'Something went wrong. Please try again.');
      f.fields = body.fields || {}; f.code = res.status; throw f;
    }
    return body;
  }
};
