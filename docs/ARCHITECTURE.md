# Architecture

## Request lifecycle (happy path)

```
You (WhatsApp)
  → Twilio (converts WA message to HTTP POST)
  → POST /webhook  [index.js]
  → IntentParser.parse(message)
      → GPT-4o mini returns structured JSON intent
  → TaskHandlers.handle(intent)
      → SheetsClient.getRows() / appendRow() / updateCell()
      → Responder.format(result)
  → Twilio sends reply back to WhatsApp
```

## The 5 classes and their single responsibility

```
┌─────────────────────────────────────────────────────────┐
│  index.js  (Express server)                             │
│  - Receives POST /webhook from Twilio                   │
│  - Orchestrates the 3-step pipeline                     │
│  - Sends reply via Twilio REST API                      │
└────────────────────┬────────────────────────────────────┘
                     │ calls
          ┌──────────▼──────────┐
          │   IntentParser      │  calls GPT-4o mini
          │   .parse(message)   │  returns: Intent object
          └──────────┬──────────┘
                     │ returns Intent
          ┌──────────▼──────────┐
          │   TaskHandlers      │  the coordinator
          │   .handle(intent)   │  calls SheetsClient + Responder
          └────┬───────────┬────┘
               │           │
   ┌───────────▼──┐   ┌────▼──────────┐
   │ SheetsClient │   │   Responder   │
   │ reads/writes │   │ formats reply │
   │ Google Sheet │   │ strings only  │
   └──────────────┘   └───────────────┘
```

## Intents the bot understands

| Intent key | Trigger example | Action |
|---|---|---|
| `query_today` | "tasks for today" | Read Variable Tasks filtered by today's date |
| `query_urgent` | "urgent tasks" | Read Variable Tasks filtered by priority Very High / High |
| `query_overdue` | "what's overdue" | Read Variable Tasks where dueDate < today, not complete |
| `query_all` | "all my tasks" | Read all non-completed Variable Tasks |
| `mark_complete` | "mark gym as done" | Update status to Completed in Variable Tasks OR tick Done in Task Schedule |
| `reschedule` | "move Sankar call to Friday" | Update dueDate in Variable Tasks |
| `create_variable_task` | "add task: call Rohan, urgent, tomorrow" | Append row to Variable Tasks |
| `create_recurring_task` | "add recurring: standup every weekday at 9am" | Append row to Recurring Tasks |

## Data flow for writes

```
User: "Add task: review deck, high priority, due Thursday"
  ↓
IntentParser returns:
  { intent: "create_variable_task", task: { name: "review deck", priority: "High", dueDate: "2026-03-26" } }
  ↓
TaskHandlers.createVariableTask(task)
  ↓
SheetsClient.appendRow("VARIABLE TASKS", [name, dueDate, priority, "To do", "Souvik", "To-Do"])
  ↓
Responder.taskCreated(task)
  ↓
"✅ Added: review deck | High | Due Thu 26 Mar"
```

## Error handling strategy

Every class method throws on failure. `index.js` catches everything in a top-level try/catch and sends a safe fallback reply: `"⚠️ Something went wrong. Try again or check your sheet."` — never crash the webhook silently.

## Twilio webhook contract

Twilio sends a POST with `application/x-www-form-urlencoded` body. The fields you need:
- `Body` — the user's message text
- `From` — the user's WhatsApp number (e.g. `whatsapp:+919...`)
- `To` — your Twilio number

Reply by returning TwiML XML:
```xml
<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Message>Your reply text here</Message>
</Response>
```
