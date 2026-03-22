# IntentParser

**File:** `src/IntentParser.js`
**Responsibility:** Call GPT-4o mini with the user's raw message. Return a structured Intent object. Nothing else.

## Dependencies
```
npm install openai
```

## Constructor
- Reads `OPENAI_API_KEY` from env
- Initialises `new OpenAI({ apiKey })`
- No other state

## Methods

### `async parse(userMessage)`
- Builds a system prompt that tells GPT-4o mini to return JSON only
- System prompt must include:
  - Today's date (computed fresh each call via `new Date().toISOString().split('T')[0]`)
  - The full list of valid intent keys (see ARCHITECTURE.md)
  - The full list of priority values: Very High, High, Medium, Low, Very Low, On Hold
  - The full list of assignees: Souvik, Sankar, Vijay, Rohan, Leron, Shruti, Satya
  - The expected output JSON shape (copy from DATA_CONTRACTS.md → Intent object)
  - Instruction: "If the user says 'urgent', map to priority: Very High. If no assignee mentioned, default to Souvik."
- Calls `client.chat.completions.create` with:
  - `model: "gpt-4o-mini"`
  - `temperature: 0`
  - `response_format: { type: "json_object" }`
- Parses `response.choices[0].message.content` with `JSON.parse`
- Returns the Intent object

### `_buildSystemPrompt(today)` (private)
- Extracted helper so the system prompt string is not inline in `parse()`
- Takes today's date string as argument

## Error handling
- If `JSON.parse` throws (malformed response), throw a descriptive error: `"IntentParser: failed to parse GPT response"`
- Do not catch API errors — let them bubble to `index.js`

## What NOT to put here
- No Sheets calls
- No business logic
- No reply formatting
