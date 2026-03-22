require('dotenv').config();
const express = require('express');

// Helper Classes (stubs for now, to be implemented in subsequent phases)
const IntentParser = require('./IntentParser');
const SheetsClient = require('./SheetsClient');
const Responder = require('./Responder');
const TaskHandlers = require('./TaskHandlers');

const app = express();

app.use(express.urlencoded({ extended: false })); // Twilio sends urlencoded
app.use(express.json());

// Instantiate classes
const sheetsClient = new SheetsClient();
const intentParser = new IntentParser();
const responder = new Responder();
const taskHandlers = new TaskHandlers(sheetsClient, responder);

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.post('/webhook', async (req, res) => {
  try {
    const { Body, From } = req.body;
    
    // 1. Parse intent
    const intent = await intentParser.parse(Body);
    
    // 2. Handle intent
    const result = await taskHandlers.handle(intent);
    
    // 3. Reply
    res.set("Content-Type", "text/xml");
    res.send(`<?xml version="1.0" encoding="UTF-8"?><Response><Message>${result.replyText}</Message></Response>`);
  } catch (err) {
    console.error('Webhook Error:', err);
    res.set("Content-Type", "text/xml");
    res.send(`<?xml version="1.0" encoding="UTF-8"?><Response><Message>⚠️ Something went wrong. Try again.</Message></Response>`);
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Bot running on port ${PORT}`));
