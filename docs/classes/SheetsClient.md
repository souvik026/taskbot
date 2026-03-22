# SheetsClient

**File:** `src/SheetsClient.js`
**Responsibility:** All Google Sheets API interactions. Read rows, append rows, update cells. Nothing else.

## Dependencies
```
npm install googleapis
```

## Constructor
- Reads `GOOGLE_SERVICE_ACCOUNT_JSON` from env (stringified JSON of the service account key file)
- Reads `SPREADSHEET_ID` from env
- Initialises `google.auth.GoogleAuth` with scope `https://www.googleapis.com/auth/spreadsheets`
- Defines `this.SHEET_CONFIG` — the column mapping for all 3 tabs (see DATA_CONTRACTS.md and SHEET_SCHEMA.md)

## Methods

### `async getRows(sheetKey)`
- `sheetKey`: `"variableTasks"` | `"recurringTasks"` | `"taskSchedule"`
- Looks up `sheetName` and `dataStartRow` from `this.SHEET_CONFIG`
- Calls `sheets.spreadsheets.values.get` with range `SheetName!A{dataStartRow}:Z`
- Returns raw `string[][]` (2D array). Never transforms. Caller does the mapping.
- Returns `[]` if the sheet is empty (never throws on empty).

### `async appendRow(sheetKey, rowArray)`
- `rowArray`: a flat `string[]` where index = column position (A=0, B=1, ...)
- Uses `valueInputOption: "USER_ENTERED"` so Sheets interprets dates and checkboxes correctly
- Appends after the last filled row

### `async updateCell(sheetKey, rowNumber, columnKey, value)`
- `rowNumber`: actual sheet row number (1-based)
- `columnKey`: a key from `this.SHEET_CONFIG[sheetKey].columns` (e.g. `"status"`)
- Resolves the column letter from `SHEET_CONFIG`, builds range like `VARIABLE TASKS!E14`
- Calls `sheets.spreadsheets.values.update`

### `colIndex(sheetKey, columnKey)` (private helper)
- Converts column letter (`"B"`) to 0-based array index (`1`)
- Formula: `letter.charCodeAt(0) - 65`
- Used internally when building `rowArray` for `appendRow`

## Error handling
All methods throw on API failure. No silent catches. Caller (`TaskHandlers`) handles errors.

## What NOT to put here
- No date filtering logic
- No priority logic
- No intent logic
- No string formatting
