// Analytics + conversion tracking.
// - Nothing loads unless VITE_GA_MEASUREMENT_ID is set at build time (e.g. G-XXXXXXXXXX). No ID is hard-coded.
// - Google Analytics 4 runs in Consent Mode: storage stays denied until the visitor chooses "Accept".
// - WhatsApp / phone / email / enquiry clicks and form submissions are pushed to window.dataLayer (usable with GA4 or GTM).
const GA_ID = import.meta.env.VITE_GA_MEASUREMENT_ID || '';
window.dataLayer = window.dataLayer || [];
function gtag() { window.dataLayer.push(arguments); }

export function track(name, params = {}) {
  if (GA_ID && window.gtag) window.gtag('event', name, params);
  else window.dataLayer.push({ event: name, ...params });
}

function classify(a) {
  const h = a.getAttribute('href') || '';
  if (/^tel:/i.test(h)) return 'phone_click';
  if (/^mailto:/i.test(h)) return 'email_click';
  if (/wa\.me|whatsapp/i.test(h)) return 'whatsapp_click';
  if (a.dataset.track === 'enquire') return 'enquire_click';
  return '';
}

function consentBar() {
  let saved = null;
  try { saved = localStorage.getItem('rs-consent'); } catch (e) { /* storage unavailable */ }
  if (saved) return;
  const bar = document.createElement('div');
  bar.className = 'consent-bar'; bar.setAttribute('role', 'dialog'); bar.setAttribute('aria-label', 'Analytics consent');
  bar.innerHTML = '<p>We use Google Analytics to see which pages and contact buttons are used. It stays off unless you accept. <a href="/privacy/">Privacy information</a></p><div><button type="button" class="btn btn--small" data-c="granted">Accept</button><button type="button" class="btn btn--small btn--ghost" data-c="denied">Decline</button></div>';
  bar.addEventListener('click', e => {
    const v = e.target.closest('[data-c]')?.dataset.c; if (!v) return;
    try { localStorage.setItem('rs-consent', v); } catch (err) { /* storage unavailable */ }
    gtag('consent', 'update', { analytics_storage: v });
    bar.remove();
  });
  document.body.appendChild(bar);
}

export function initAnalytics() {
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]'); if (!a) return;
    const ev = classify(a); if (ev) track(ev, { link_url: a.getAttribute('href'), page_path: location.pathname });
  });
  if (!GA_ID) return;
  let consent = 'denied';
  try { consent = localStorage.getItem('rs-consent') || 'denied'; } catch (e) { /* storage unavailable */ }
  window.gtag = gtag;
  gtag('consent', 'default', { analytics_storage: consent, ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
  const s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA_ID);
  document.head.appendChild(s);
  gtag('js', new Date()); gtag('config', GA_ID);
  consentBar();
}
