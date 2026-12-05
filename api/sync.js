export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  const {
    inviteCode,
    currentEvents = [],
    categories = ['School', 'Work', 'Personal', 'Deadlines'],
    textInput = '',
    fileBase64 = null,
    mimeType = null,
    fileName = null,
    clientDate = null
  } = req.body || {};

  // 1. Validate Invite Key
  const validCodes = (process.env.INVITE_CODES || '')
    .split(',')
    .map((c) => c.trim().toUpperCase())
    .filter(Boolean);

  const normalizedCode = String(inviteCode || '').trim().toUpperCase();
  if (!normalizedCode || !validCodes.includes(normalizedCode)) {
    return res.status(401).json({ error: 'Invalid or missing invite key.' });
  }

  // 2. Verify Server Key
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    return res.status(500).json({ error: 'Sync service is not configured yet.' });
  }

  if (!textInput && !fileBase64) {
    return res.status(400).json({ error: 'Please provide a file or schedule text to sync.' });
  }

  const referenceDate = clientDate || new Date().toISOString().split('T')[0];
  const allowedCategories = Array.isArray(categories) && categories.length
    ? categories.join(' | ')
    : 'School | Work | Personal | Deadlines';

  const compactEvents = (Array.isArray(currentEvents) ? currentEvents : []).slice(0, 250).map((e) => ({
    id: e.id,
    title: e.title,
    date: e.date,
    startTime: e.startTime || '',
    endTime: e.endTime || '',
    category: e.category || 'Personal',
    notes: e.notes || '',
    recurrence: e.recurrence || 'none'
  }));

  const instructions = `
You are a precision calendar reconciliation engine for Cadence.
Compare the newly uploaded file, image, or text against the user's EXISTING calendar events and produce ONLY the exact set of changes needed to keep the schedule accurate without duplicates.

Return ONLY valid JSON matching this schema:
{
  "summary": "Brief 1-sentence overview (e.g., '2 new deadlines found and 1 exam moved.')",
  "changes": [
    {
      "action": "NEW" | "MOVED" | "CANCELED",
      "existingEventId": "string or null (REQUIRED when action is MOVED or CANCELED)",
      "title": "Concise, clear event title",
      "date": "YYYY-MM-DD",
      "startTime": "HH:MM in 24-hour format, or empty string for all-day",
      "endTime": "HH:MM in 24-hour format, or empty string",
      "category": "Choose closest from: ${allowedCategories}",
      "priority": "normal" | "high",
      "recurrence": "none" | "daily" | "weekly" | "biweekly" | "monthly",
      "notes": "Location, room, submission link, or brief detail",
      "reason": "Short explanation (e.g., 'Moved from Dec 10 to Dec 14', 'Added from uploaded schedule')"
    }
  ]
}

Strict Rules:
1. Never duplicate an event that already exists on the same date and time with the same meaning.
2. If an existing event changed date, time, title, or room/notes, return action "MOVED" with its exact "existingEventId".
3. If an existing event is explicitly canceled or dropped, return action "CANCELED" with its exact "existingEventId".
4. Mark exams, midterms, finals, major presentations, or strict due dates as priority "high".
5. Resolve relative dates (e.g., "next Friday", "tomorrow") using today's reference date: ${referenceDate}.
6. If nothing new or changed is found, return {"summary": "Your schedule is already up to date.", "changes": []}.

EXISTING CALENDAR EVENTS:
${JSON.stringify(compactEvents)}
`;

  const parts = [{ text: instructions }];
  if (fileName) {
    parts.push({ text: `SOURCE FILE NAME: ${fileName}` });
  }
  if (textInput) {
    parts.push({ text: `UPLOADED TEXT CONTENT:\n${String(textInput).slice(0, 60000)}` });
  }
  if (fileBase64 && mimeType) {
    parts.push({
      inlineData: {
        mimeType,
        data: fileBase64
      }
    });
  }

  const models = ['gemini-3.5-flash-lite', 'gemini-4-hydrogen'];
  let lastStatus = 500;
  let lastMessage = '';

  for (const model of models) {
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts }],
            generationConfig: {
              responseMimeType: 'application/json',
              temperature: 0.1
            }
          })
        }
      );

      const data = await response.json();
      if (!response.ok) {
        lastStatus = response.status;
        lastMessage = data?.error?.message || `HTTP ${response.status}`;
        console.error(`[Cadence sync] ${model} failed (${response.status}):`, lastMessage);
        if (response.status === 400 || response.status === 401 || response.status === 403) {
          break;
        }
        continue;
      }

      let rawText = data.candidates?.[0]?.content?.parts?.[0]?.text || '{"summary":"No changes detected.","changes":[]}';
      rawText = rawText.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();

      const parsed = JSON.parse(rawText);
      const changes = Array.isArray(parsed.changes) ? parsed.changes : [];

      return res.status(200).json({
        summary: parsed.summary || `${changes.length} update${changes.length === 1 ? '' : 's'} ready to review.`,
        changes
      });
    } catch (err) {
      lastMessage = err?.message || 'Unexpected error';
      console.error(`[Cadence sync] ${model} exception:`, lastMessage);
    }
  }

  if (lastStatus === 401 || lastStatus === 403) {
    return res.status(502).json({ error: 'Sync service authorization failed. Check your server key in Vercel.' });
  }
  if (lastStatus === 429) {
    return res.status(429).json({ error: 'Sync is temporarily busy. Wait a few seconds and try again.' });
  }
  return res.status(502).json({
    error: 'Unable to read that file right now. Make sure it is a PDF, PNG, JPG, or plain text, or paste the text directly.'
  });
}
