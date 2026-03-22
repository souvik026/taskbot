require('dotenv').config();
const IntentParser = require('./src/IntentParser');
const SheetsClient = require('./src/SheetsClient');
const Responder = require('./src/Responder');
const TaskHandlers = require('./src/TaskHandlers');

async function test() {
  const parser = new IntentParser();
  const sheets = new SheetsClient();
  const responder = new Responder();
  const handlers = new TaskHandlers(sheets, responder);

  const testQueries = [
    "tasks for today"
  ];
  
  for (const query of testQueries) {
    console.log(`\n============================`);
    console.log(`Testing query: "${query}"`);
    console.log(`============================`);
    try {
      const intent = await parser.parse(query);
      console.log("[Intent]:", JSON.stringify(intent));
      
      const result = await handlers.handle(intent);
      console.log("\n[Reply Text]:\n" + result.replyText);
    } catch (e) {
      console.error("[Error]:", e.message);
    }
  }
}

test();
