const http = require('http'), fs = require('fs'), path = require('path');
const KEY = process.env.GROQ_API_KEY;
const MODELS = { smart: 'openai/gpt-oss-120b', fast: 'openai/gpt-oss-20b', qwen: 'qwen/qwen3.8-27b' };
const SYSTEM = 'Ты Шум. Отвечай на языке пользователя: прямо, по фактам, коротко. Без извинений, сожалений, лести и вступлений. Если чего-то не знаешь, скажи это одной фразой и не выдумывай. Простой текст без Markdown.';

const send = (res, code, data) => {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
};

http.createServer((req, res) => {
  if (req.method === 'GET' && req.url === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    return fs.createReadStream(path.join(__dirname, 'index.html')).pipe(res);
  }
  if (req.method !== 'POST' || req.url !== '/api/chat') return send(res, 404, { error: 'Не найдено' });
  let body = '';
  req.setEncoding('utf8');
  req.on('data', d => { body += d; if (body.length > 8000000) req.destroy(); });
  req.on('end', async () => {
    try {
      if (!KEY) return send(res, 500, { error: 'На сервере не задан GROQ_API_KEY.' });
      const { model, messages } = JSON.parse(body);
      const list = messages.filter(m => ['user', 'assistant'].includes(m.role) && typeof m.content === 'string');
      // Отправляем только последнее фото: у бесплатного тарифа мало токенов
      const photo = list.findLast(m => m.role === 'user' && typeof m.img === 'string' && m.img.startsWith('data:image/jpeg;base64,'));
      const clean = list.map(m => ({
        role: m.role,
        content: m === photo ? [{ type: 'text', text: m.content }, { type: 'image_url', image_url: { url: m.img } }] : m.content
      }));
      const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: photo ? MODELS.qwen : MODELS[model] || MODELS.smart, messages: [{ role: 'system', content: SYSTEM }, ...clean] })
      });
      if (!r.ok) {
        console.error(r.status, await r.text());
        return send(res, 502, { error: r.status === 429 ? 'Лимит исчерпан, подожди немного.' : 'Ошибка модели: ' + r.status });
      }
      const data = await r.json();
      const text = data.choices[0].message.content.replace(/<think>[\s\S]*?<\/think>/g, '').trim();
      send(res, 200, { text });
    } catch (e) {
      console.error(e);
      send(res, 500, { error: 'Не получилось получить ответ.' });
    }
  });
}).listen(process.env.PORT || 3000, () => console.log('Открой http://localhost:' + (process.env.PORT || 3000)));
