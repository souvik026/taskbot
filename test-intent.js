require('dotenv').config();
const IntentParser = require('./src/IntentParser');

async function test() {
  const parser = new IntentParser();
  const testQueries = [
    "tasks for today",
    "urgent tasks",
    "add task: call Rohan, urgent, tomorrow",
    "mark gym as done"
  ];
  
  for (const query of testQueries) {
    console.log(`\nTesting: "${query}"`);
    try {
      const result = await parser.parse(query);
      console.log(JSON.stringify(result, null, 2));
    } catch (e) {
      console.error(e.message);
    }
  }
}

test();
