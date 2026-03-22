const { OpenAI } = require('openai');

class IntentParser {
  constructor() {
    this.openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }

  _buildSystemPrompt(today) {
    return `
You are a reliable, precise intent parsing assistant for a WhatsApp task bot. 
Your only job is to return a strict JSON object based on the user's message. 
Do not return conversational text.

Current Date: ${today}

Valid Intent Keys:
- query_today
- query_urgent
- query_overdue
- query_all
- mark_complete
- reschedule
- create_variable_task
- create_recurring_task

Priority Values:
Very High, High, Medium, Low, Very Low, On Hold
(Instruction: If user says "urgent", map to priority "Very High". If user says "normal", map to priority "Medium".)

Assignees:
Souvik, Sankar, Vijay, Rohan, Leron, Shruti, Satya
(Instruction: If no assignee is mentioned, default to Souvik.)

Expected JSON Output Format MUST Match:
{
  "intent": string (one of the valid intent keys above),
  "filters": {
    "assignee": string|null,
    "priority": string|null,
    "status": string|null
  },
  "task": {
    "name": string|null,
    "dueDate": string|null (always YYYY-MM-DD),
    "priority": string|null,
    "assignee": string|null,
    "category": string|null,
    "recurrence": string|null (daily|weekly|monthly),
    "days": string[]|null (e.g. ["Mon","Wed","Fri"]),
    "rescheduleDate": string|null (always YYYY-MM-DD)
  },
  "rawQuery": string (the original user message text)
}
    `.trim();
  }

  async parse(userMessage) {
    const today = new Date().toISOString().split('T')[0];
    const systemPrompt = this._buildSystemPrompt(today);

    const completion = await this.openai.chat.completions.create({
      model: "gpt-4o-mini",
      temperature: 0,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userMessage }
      ]
    });

    try {
      const content = completion.choices[0].message.content;
      return JSON.parse(content);
    } catch (err) {
      throw new Error("IntentParser: failed to parse GPT response");
    }
  }
}

module.exports = IntentParser;
