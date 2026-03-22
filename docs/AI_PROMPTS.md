# AI Prompt Templates

Copy-paste these prompts directly into Cursor, Gemini, or Claude Code when you want to build a specific file.
Always attach the files listed under "Context to attach."

---

## To build SheetsClient.js

**Prompt:**
```
Build src/SheetsClient.js for a WhatsApp task bot.

Read the spec in classes/SheetsClient.md.
Read the data shapes in DATA_CONTRACTS.md.
Read the sheet column layout in SHEET_SCHEMA.md.

Rules:
- Class-based, single file, CommonJS (require/module.exports)
- Constructor initialises Google Sheets API with service account auth from env
- SHEET_CONFIG must exactly match SHEET_SCHEMA.md — flag any uncertainty as a TODO comment
- No business logic, no filtering, no string formatting
- All methods are async and throw on failure
```

**Context to attach:** `classes/SheetsClient.md`, `DATA_CONTRACTS.md`, `SHEET_SCHEMA.md`

---

## To build IntentParser.js

**Prompt:**
```
Build src/IntentParser.js for a WhatsApp task bot.

Read the spec in classes/IntentParser.md.
Read the Intent object shape in DATA_CONTRACTS.md.
Read the architecture context in ARCHITECTURE.md (intents table only).

Rules:
- Class-based, CommonJS
- Uses openai npm package, gpt-4o-mini, response_format json_object, temperature 0
- System prompt must include today's date, all valid intents, all priority values, all assignees
- parse() returns a plain JS object matching the Intent shape exactly
- _buildSystemPrompt() must be a separate private method
```

**Context to attach:** `classes/IntentParser.md`, `DATA_CONTRACTS.md`

---

## To build TaskHandlers.js

**Prompt:**
```
Build src/TaskHandlers.js for a WhatsApp task bot.

Read the full spec in classes/TaskHandlers.md.
Read data shapes in DATA_CONTRACTS.md.

Rules:
- Class-based, CommonJS
- Constructor takes (sheetsClient, responder) — no direct API calls
- handle() is the only public method — routes by intent string
- All private methods named with _ prefix
- _mapRow() must use SHEET_CONFIG from sheetsClient to convert raw arrays to TaskRow objects
- Return HandlerResult from every branch including errors
```

**Context to attach:** `classes/TaskHandlers.md`, `DATA_CONTRACTS.md`

---

## To build Responder.js

**Prompt:**
```
Build src/Responder.js for a WhatsApp task bot.

Read the spec in classes/Responder.md.
Read the TaskRow shape in DATA_CONTRACTS.md.

Rules:
- Class-based, CommonJS, no async methods
- All output strings use the emoji conventions defined in the spec
- _humanDate() must use en-IN locale
- taskList() caps at 10 items
- No API calls, no imports beyond built-ins
```

**Context to attach:** `classes/Responder.md`, `DATA_CONTRACTS.md`

---

## To build index.js (server)

**Prompt:**
```
Build src/index.js for a WhatsApp task bot.

Read the spec in classes/Server.md.
Read DEPLOYMENT.md for env var names.

Rules:
- CommonJS, Express, dotenv
- Instantiate all 4 classes once at startup
- POST /webhook: extract Body from urlencoded body, run pipeline, reply with TwiML XML
- GET /health: return JSON status
- Top-level try/catch on the webhook handler — never let the webhook return a 500
```

**Context to attach:** `classes/Server.md`, `DEPLOYMENT.md`

---

## To debug / extend any file

**Prompt:**
```
I'm working on [filename] in a WhatsApp task bot project.

Project index: INDEX.md
Architecture: ARCHITECTURE.md
Data shapes: DATA_CONTRACTS.md
This file's spec: classes/[ClassName].md

[Describe what you want to change or fix]
```
