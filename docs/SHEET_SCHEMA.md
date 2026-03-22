# Sheet Schema

Spreadsheet ID: `1bf2ykKeCRgeWG74Mr9QEbLPGeAA2Dbt-aOimJBmcGoE`

## IMPORTANT — Before writing any code
Open each tab and confirm the exact column letters below. The defaults are guesses based on visible sheet structure. Update `SheetsClient.js → SHEET_CONFIG` to match reality.

---

## Tab 1: Variable Tasks
Sheet name (exact): `VARIABLE TASKS`
Data starts at row: **2** (row 1 = headers)

| Column letter | Field | Allowed values |
|---|---|---|
| B | Task name | free text |
| C | Due date | DD/MM/YYYY or YYYY-MM-DD |
| D | Priority | Very High, High, Medium, Low, Very Low, On Hold |
| E | Status | To do, In progress, Hold, To review, Started, Overdue, Canceled, Completed |
| F | Assignee | Souvik, Sankar, Vijay, Rohan, Leron, Shruti, Satya |
| G | Category | Backlog, To-Do, In Progress, Review, Done |

**⚠️ Verify these column letters match your sheet before coding.**

---

## Tab 2: Recurring Tasks
Sheet name (exact): `RECURRING TASKS`
Data starts at row: **2**

| Column letter | Field | Allowed values |
|---|---|---|
| B | Task name | free text |
| C | Recurrence | daily, weekly, monthly |
| D | Days | Mon, Tue, Wed, Thu, Fri, Sat, Sun (comma-separated) |
| E | Start date | DD/MM/YYYY |
| F | Status | Active, Paused, Canceled |

---

## Tab 3: Task Schedule
Sheet name (exact): `TASKS SCHEDULE`
Data starts at row: **2**

| Column letter | Field | Allowed values |
|---|---|---|
| B | Task name | free text (references recurring task name) |
| C | Scheduled date | DD/MM/YYYY |
| D | Done | TRUE / FALSE (checkbox) |
| E | Rescheduled to | DD/MM/YYYY or empty |

---

## Priority levels (for intent parsing)
```
1 = Very High
2 = High
3 = Medium
4 = Low
5 = Very Low
6 = On Hold
```
When GPT-4o mini returns "urgent", map to "Very High". When it returns "normal", map to "Medium".

## Status values
```
Active statuses (show in queries): To do, In progress, Hold, To review, Started, Overdue
Terminal statuses (exclude from queries): Completed, Canceled
```
