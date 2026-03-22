# Responder

**File:** `src/Responder.js`
**Responsibility:** Format all WhatsApp reply strings. Pure functions — no API calls, no async, no state.

## Constructor
- No arguments, no dependencies
- Defines `this.PRIORITY_EMOJI` map (see below)

## PRIORITY_EMOJI map
```js
{
  "Very High": "🔴",
  "High":      "🟠",
  "Medium":    "🟡",
  "Low":       "🟢",
  "Very Low":  "⚪",
  "On Hold":   "⏸️"
}
```

## Methods

### `taskList(tasks, label)`
- `tasks`: TaskRow[]
- `label`: `"today"` | `"urgent"` | `"overdue"` | `"all"`
- If empty: returns `"✅ No {label} tasks found."`
- Otherwise: returns a formatted string like:
```
📋 Today's tasks (3)

🔴 Review investor deck
   📅 Today | Sankar

🟠 Call Rohan re: contract
   📅 Today | Souvik

🟡 Update Notion board
   📅 Today | Vijay
```
- Max 10 tasks shown. If more: append `"\n...and {n} more. Ask for full list."`

### `marked(taskName)`
- Returns: `"✅ Done: {taskName}"`

### `notFound(searchTerm)`
- Returns: `"❓ Couldn't find a task matching '{searchTerm}'. Check spelling or ask for all tasks."`

### `rescheduled(taskName, newDate)`
- `newDate`: YYYY-MM-DD string
- Formats newDate as human-readable (e.g. "Thu 26 Mar")
- Returns: `"📅 Rescheduled: {taskName} → {human date}"`

### `taskCreated(task)`
- `task`: the task object from Intent
- Returns:
```
✅ Added: {task.name}
   {priorityEmoji} {task.priority} | 📅 {due date human} | {task.assignee}
```

### `recurringCreated(task)`
- Returns:
```
🔁 Recurring task added: {task.name}
   Repeats: {task.recurrence} ({task.days?.join(", ") || "all days"})
   Starts: {task.dueDate human}
```

### `error(message)`
- Returns: `"⚠️ {message}"`

### `_humanDate(isoDate)` (private)
- Converts `"2026-03-26"` → `"Thu 26 Mar"`
- Use `new Date(isoDate).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })`

## What NOT to put here
- No API calls
- No Sheets logic
- No intent parsing
