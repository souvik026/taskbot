# whatsapp-task-bot

WhatsApp → Twilio → Node.js (Render) → GPT-4o mini → Google Sheets API

## Stack
- Runtime: Node.js, Express, CommonJS
- NLU: OpenAI GPT-4o mini (json_object mode)
- Data: Google Sheets API v4, service account auth
- WhatsApp: Twilio webhook

## File map
| File | Does |
|------|------|
| `src/index.js` | Express server, POST /webhook, GET /health |
| `src/IntentParser.js` | GPT-4o mini → Intent object |
| `src/SheetsClient.js` | All Sheets read/write, owns SHEET_CONFIG |
| `src/TaskHandlers.js` | Business logic, calls SheetsClient + Responder |
| `src/Responder.js` | Formats WhatsApp reply strings, no async |

## Rules
1. Class-based, one class per file
2. Only `TaskHandlers` touches both `SheetsClient` and `Responder`
3. `index.js` only orchestrates — no logic
4. All column mappings live in `SheetsClient.SHEET_CONFIG`
5. All reply strings live in `Responder`
6. Every method throws on failure — `index.js` catches everything

## Docs (read only what you need)
- Full architecture + request flow → `docs/ARCHITECTURE.md`
- Sheet tab names + column letters → `docs/SHEET_SCHEMA.md`
- Data shapes (Intent, TaskRow, HandlerResult) → `docs/DATA_CONTRACTS.md`
- Per-class specs → `docs/classes/*.md`
- Env vars + deploy steps → `docs/DEPLOYMENT.md`

## Spreadsheet ID
`1bf2ykKeCRgeWG74Mr9QEbLPGeAA2Dbt-aOimJBmcGoE`
Tabs: `VARIABLE TASKS` · `RECURRING TASKS` · `TASKS SCHEDULE`
