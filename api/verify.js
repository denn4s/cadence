export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  const { inviteCode } = req.body || {};
  const validCodes = (process.env.INVITE_CODES || '')
    .split(',')
    .map((c) => c.trim().toUpperCase())
    .filter(Boolean);

  if (!validCodes.length) {
    return res.status(500).json({ valid: false, error: 'Access keys are not configured yet.' });
  }

  const normalized = String(inviteCode || '').trim().toUpperCase();
  if (!normalized || !validCodes.includes(normalized)) {
    return res.status(401).json({ valid: false, error: 'Invalid invite key.' });
  }

  return res.status(200).json({ valid: true });
}
