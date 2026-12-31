module.exports = async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: { message: 'Метод не поддерживается' } });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        return res.status(500).json({ error: { message: 'API ключ не настроен на сервере' } });
    }

    const host = 'generativelanguage' + '.googleapis.com';
    const path = '/v1beta/models/gemini-3.5-flash-lite:generateContent?key=';
    const url = 'https://' + host + path + apiKey;

    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(req.body)
        });

        const data = await response.json();
        return res.status(response.status).json(data);
    } catch (error) {
        return res.status(500).json({ error: { message: error.message } });
    }
};
