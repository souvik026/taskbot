# TaskHandlers

**File:** `src/TaskHandlers.js`
**Responsibility:** Business logic coordinator. Receives an Intent object, calls SheetsClient to read/write, calls Responder to format the reply. Returns a HandlerResult.

## Constructor
- Takes `sheetsClient` (SheetsClient instance) and `responder` (Responder instance) as constructor arguments
- Stores as `this.sheets` and `this.responder`
- No env vars, no API keys

## Methods

### `async handle(intent)` — main entry point
- Receives an Intent object (see DATA_CONTRACTS.md)
- Routes to the correct private method based on `intent.intent`
- Returns a HandlerResult object
- Wraps everything in try/catch — on error returns `{ success: false, replyText: "⚠️ Something went wrong. Try again." }`

Routing table:
```
"query_today"          → this._queryToday(intent)
"query_urgent"         → this._queryUrgent(intent)
"query_overdue"        → this._queryOverdue(intent)
"query_all"            → this._queryAll(intent)
"mark_complete"        → this._markComplete(intent)
"reschedule"           → this._reschedule(intent)
"create_variable_task" → this._createVariableTask(intent)
"create_recurring_task"→ this._createRecurringTask(intent)
default                → return { success: false, replyText: "I didn't understand that. Try: 'tasks for today', 'mark X done', 'add task: ...'" }
```

---

### `async _queryToday(intent)` (private)
1. Call `this.sheets.getRows("variableTasks")`
2. Map raw rows to TaskRow objects using `this._mapRow("variableTasks", row, index)`
3. Filter: `dueDate === today AND status not in terminal statuses`
4. Apply `intent.filters.assignee` if present
5. Call `this.responder.taskList(tasks, "today")`
6. Return HandlerResult

### `async _queryUrgent(intent)` (private)
1. Get rows from variableTasks
2. Filter: `priority in ["Very High", "High"] AND status not terminal`
3. Sort by priority (Very High first), then dueDate ascending
4. Call `this.responder.taskList(tasks, "urgent")`

### `async _queryOverdue(intent)` (private)
1. Get rows from variableTasks
2. Filter: `dueDate < today AND status not terminal`
3. Sort by dueDate ascending (oldest first)
4. Call `this.responder.taskList(tasks, "overdue")`

### `async _queryAll(intent)` (private)
1. Get rows from variableTasks
2. Filter: status not terminal
3. Apply any filters from intent (assignee, priority, status)
4. Call `this.responder.taskList(tasks, "all")`

### `async _markComplete(intent)` (private)
1. Fuzzy match `intent.task.name` against rows in variableTasks (case-insensitive `.includes()`)
2. If found: call `this.sheets.updateCell("variableTasks", rowNumber, "status", "Completed")`
3. If not found in variableTasks: search taskSchedule for today's schedule entry
4. If found in taskSchedule: call `this.sheets.updateCell("taskSchedule", rowNumber, "done", "TRUE")`
5. Call `this.responder.marked(taskName)` or `this.responder.notFound(intent.task.name)`

### `async _reschedule(intent)` (private)
1. Fuzzy match `intent.task.name` against variableTasks rows
2. If found: call `this.sheets.updateCell("variableTasks", rowNumber, "dueDate", intent.task.rescheduleDate)`
3. Call `this.responder.rescheduled(taskName, newDate)` or `this.responder.notFound(...)`

### `async _createVariableTask(intent)` (private)
1. Build rowArray in correct column order using `this.sheets.SHEET_CONFIG.variableTasks.columns`
2. Fill: name, dueDate, priority (default "Medium"), status ("To do"), assignee (default "Souvik"), category (default "To-Do")
3. Call `this.sheets.appendRow("variableTasks", rowArray)`
4. Call `this.responder.taskCreated(intent.task)`

### `async _createRecurringTask(intent)` (private)
1. Build rowArray for recurringTasks columns
2. Fill: name, recurrence, days (join as comma string), startDate, status ("Active")
3. Call `this.sheets.appendRow("recurringTasks", rowArray)`
4. Call `this.responder.recurringCreated(intent.task)`

---

### `_mapRow(sheetKey, rawRow, rowIndex)` (private helper)
- Converts a raw `string[]` from SheetsClient into a TaskRow object
- Uses `this.sheets.SHEET_CONFIG[sheetKey].columns` to know which index maps to which field
- Sets `sheetRowNumber = rowIndex + dataStartRow`
- Returns TaskRow (see DATA_CONTRACTS.md)

### `_isTerminalStatus(status)` (private helper)
- Returns `true` if status is "Completed" or "Canceled"

### `_today()` (private helper)
- Returns today as `YYYY-MM-DD` string

## What NOT to put here
- No Google API calls (only call SheetsClient methods)
- No OpenAI calls
- No raw string building (only call Responder methods)
