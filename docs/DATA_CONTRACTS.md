# Data Contracts

These are the shared data shapes passed between classes. No class should invent its own shape.

---

## Intent object
Returned by `IntentParser.parse()`. Consumed by `TaskHandlers.handle()`.

```js
{
  intent: string,          // one of the 8 intent keys (see ARCHITECTURE.md)
  filters: {
    assignee: string|null, // e.g. "Souvik"
    priority: string|null, // e.g. "High"
    status: string|null
  },
  task: {
    name: string|null,
    dueDate: string|null,  // always YYYY-MM-DD after parsing
    priority: string|null,
    assignee: string|null,
    category: string|null,
    recurrence: string|null,  // "daily"|"weekly"|"monthly"
    days: string[]|null,      // ["Mon","Wed","Fri"]
    rescheduleDate: string|null
  },
  rawQuery: string          // original user message, for fallback
}
```

---

## TaskRow object
Internal shape used by `TaskHandlers` when processing rows from `SheetsClient`.
`SheetsClient` returns raw 2D arrays. `TaskHandlers` maps them to TaskRow before passing to `Responder`.

```js
{
  name: string,
  dueDate: string,       // YYYY-MM-DD
  priority: string,
  status: string,
  assignee: string,
  category: string,
  sheetRowNumber: number // the actual row index in the sheet, needed for updates
}
```

---

## HandlerResult object
Returned by `TaskHandlers.handle()`. Consumed by `index.js` to send the reply.

```js
{
  success: boolean,
  replyText: string,     // the final formatted WhatsApp message string
  data: any|null         // optional raw data for logging
}
```

---

## SheetsClient internal SHEET_CONFIG shape
Lives inside `SheetsClient` constructor. Never exported.

```js
{
  variableTasks: {
    sheetName: string,
    dataStartRow: number,
    columns: {
      name: string,      // column letter, e.g. "B"
      dueDate: string,
      priority: string,
      status: string,
      assignee: string,
      category: string
    }
  },
  recurringTasks: {
    sheetName: string,
    dataStartRow: number,
    columns: {
      name: string,
      recurrence: string,
      days: string,
      startDate: string,
      status: string
    }
  },
  taskSchedule: {
    sheetName: string,
    dataStartRow: number,
    columns: {
      taskName: string,
      scheduledDate: string,
      done: string,
      rescheduledTo: string
    }
  }
}
```
