# Deployment

## .env variables

```env
# Twilio
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx

# OpenAI
OPENAI_API_KEY=sk-proj-xxxx

# Google Sheets
SPREADSHEET_ID=1bf2ykKeCRgeWG74Mr9QEbLPGeAA2Dbt-aOimJBmcGoE
GOOGLE_SERVICE_ACCOUNT_JSON={"type":"service_account","project_id":"..."}
# ↑ paste the ENTIRE contents of your service account JSON key as a single line

# App
PORT=3000
```

## Google service account setup (one-time)

1. Go to console.cloud.google.com → new project: `task-bot`
2. APIs & Services → Enable **Google Sheets API**
3. IAM & Admin → Service Accounts → Create service account: `task-bot-sa`
4. Keys tab → Add Key → JSON → download file
5. Open the file, copy ALL content, paste as value of `GOOGLE_SERVICE_ACCOUNT_JSON` in .env (must be single line — use `JSON.stringify` if needed)
6. Copy the service account email from the JSON (`client_email` field)
7. Open your Google Sheet → Share → paste the service account email → Editor access

## Twilio setup (one-time)

1. twilio.com → sign up → get a WhatsApp sandbox (free) or buy a number
2. Sandbox settings → "When a message comes in" → paste your Render URL:
   `https://your-app.onrender.com/webhook`
   Method: POST
3. Save. Send "join <sandbox-keyword>" from your WhatsApp to activate sandbox.
4. Note your Account SID and Auth Token from the Twilio dashboard.

## Render deployment

1. Push code to GitHub
2. Render dashboard → New Web Service → connect repo
3. Build command: `npm install`
4. Start command: `node src/index.js`
5. Add all .env variables in Render → Environment tab
6. Deploy. Copy the public URL (e.g. `https://task-bot-xyz.onrender.com`)
7. Paste URL into Twilio webhook field (step 2 above)

## Keep-alive (Render free tier sleeps after 15 min)
Add this to `index.js` or use a free uptime service like UptimeRobot to ping `/health` every 10 minutes:
```js
setInterval(() => {
  fetch(`https://your-app.onrender.com/health`).catch(() => {})
}, 10 * 60 * 1000)
```
Or just use UptimeRobot — simpler.

## package.json scripts
```json
{
  "scripts": {
    "start": "node src/index.js",
    "dev": "nodemon src/index.js"
  },
  "dependencies": {
    "dotenv": "^16.0.0",
    "express": "^4.18.0",
    "googleapis": "^140.0.0",
    "openai": "^4.0.0",
    "twilio": "^5.0.0"
  },
  "devDependencies": {
    "nodemon": "^3.0.0"
  }
}
```
