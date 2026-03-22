# Server (index.js)

**File:** `src/index.js`
**Responsibility:** Express server. Receive Twilio webhook. Orchestrate the pipeline. Send reply. Nothing else.

## Dependencies
```
npm install express twilio dotenv
```

## Startup sequence
1. `require('dotenv').config()`
2. Import and instantiate all classes:
   ```js
   const sheetsClient = new SheetsClient()
   const intentParser = new IntentParser()
   const responder    = new Responder()
   const taskHandlers = new TaskHandlers(sheetsClient, responder)
   ```
3. Classes are instantiated once at startup, not per request.

## Routes

### `POST /webhook`
This is the only route. Twilio posts here on every incoming WhatsApp message.

**Pipeline:**
```
1. Extract Body, From from req.body  (urlencoded, use express.urlencoded middleware)
2. const intent = await intentParser.parse(Body)
3. const result = await taskHandlers.handle(intent)
4. Reply with TwiML:
   res.set("Content-Type", "text/xml")
   res.send(`<?xml version="1.0" encoding="UTF-8"?><Response><Message>${result.replyText}</Message></Response>`)
```

**Top-level error catch:**
```js
try {
  // pipeline above
} catch (err) {
  console.error(err)
  res.set("Content-Type", "text/xml")
  res.send(`<?xml version="1.0" encoding="UTF-8"?><Response><Message>⚠️ Something went wrong. Try again.</Message></Response>`)
}
```

### `GET /health`
Returns `{ status: "ok", timestamp: new Date().toISOString() }` — used by Render to keep the service alive and for debugging.

## Middleware
```js
app.use(express.urlencoded({ extended: false }))  // Twilio sends urlencoded
app.use(express.json())                           // for future use
```

## Port
```js
const PORT = process.env.PORT || 3000
app.listen(PORT, () => console.log(`Bot running on port ${PORT}`))
```

## What NOT to put here
- No Sheets logic
- No intent logic
- No string formatting
- No class definitions
