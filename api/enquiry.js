// Vercel serverless function: emails website enquiries through Resend.
// Environment variables (set in Vercel, never in the repo):
//   RESEND_API_KEY  required
//   ENQUIRY_FROM    optional, a sender on a domain verified in Resend
//   ENQUIRY_TO      optional, where enquiries are delivered
// Set VITE_FORM_ENDPOINT=/api/enquiry/ so the form posts here.
const clean = (v) => String(v ?? '').trim().slice(0, 2000);

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const data = req.body && typeof req.body === 'object' ? req.body : {};
  const email = clean(data.email);
  if (!clean(data.first_name) || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return res.status(400).json({ error: 'Name and a valid email are required' });
  }

  const text = Object.entries(data)
    .filter(([key]) => key !== '_subject')
    .slice(0, 30)
    .map(([key, value]) => `${key.replace(/_/g, ' ')}: ${clean(value)}`)
    .join('\n');

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: process.env.ENQUIRY_FROM || 'Ripley Safaris <onboarding@resend.dev>',
      to: process.env.ENQUIRY_TO || 'ripleysafaris@gmail.com',
      reply_to: email,
      subject: clean(data._subject).slice(0, 150) || 'Safari enquiry',
      text,
    }),
  });

  if (!response.ok) {
    console.error('Resend error', response.status, await response.text());
    return res.status(502).json({ error: 'Email could not be sent' });
  }
  return res.status(200).json({ ok: true });
}
