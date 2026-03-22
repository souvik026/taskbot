const { google } = require('googleapis');

class SheetsClient {
  constructor() {
    let credentials;
    try {
      credentials = JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT_JSON);
    } catch (e) {
      throw new Error("Invalid GOOGLE_SERVICE_ACCOUNT_JSON in environment.");
    }

    this.auth = new google.auth.GoogleAuth({
      credentials,
      scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    });
    this.sheets = google.sheets({ version: 'v4', auth: this.auth });
    this.spreadsheetId = process.env.SPREADSHEET_ID;

    this.SHEET_CONFIG = {
      variableTasks: {
        sheetName: "VARIABLE TASKS",
        dataStartRow: 2,
        columns: {
          name: "B",
          dueDate: "C",
          priority: "D",
          status: "E",
          assignee: "F",
          category: "G"
        }
      },
      recurringTasks: {
        sheetName: "RECURRING TASKS",
        dataStartRow: 2,
        columns: {
          name: "B",
          recurrence: "C",
          days: "D",
          startDate: "E",
          status: "F"
        }
      },
      taskSchedule: {
        sheetName: "TASKS SCHEDULE",
        dataStartRow: 2,
        columns: {
          taskName: "B",
          scheduledDate: "C",
          done: "D",
          rescheduledTo: "E"
        }
      }
    };
  }

  colIndex(sheetKey, columnKey) {
    const letter = this.SHEET_CONFIG[sheetKey].columns[columnKey];
    if (!letter) throw new Error(`Column ${columnKey} not found in config for ${sheetKey}`);
    return letter.charCodeAt(0) - 65;
  }

  async getRows(sheetKey) {
    const config = this.SHEET_CONFIG[sheetKey];
    if (!config) throw new Error(`Sheet config missing for ${sheetKey}`);
    
    const range = `${config.sheetName}!A${config.dataStartRow}:Z`;
    const response = await this.sheets.spreadsheets.values.get({
      spreadsheetId: this.spreadsheetId,
      range
    });
    
    return response.data.values || [];
  }

  async appendRow(sheetKey, rowArray) {
    const config = this.SHEET_CONFIG[sheetKey];
    if (!config) throw new Error(`Sheet config missing for ${sheetKey}`);

    const range = `${config.sheetName}!A:Z`;
    await this.sheets.spreadsheets.values.append({
      spreadsheetId: this.spreadsheetId,
      range,
      valueInputOption: "USER_ENTERED",
      requestBody: {
        values: [rowArray]
      }
    });
  }

  async updateCell(sheetKey, rowNumber, columnKey, value) {
    const config = this.SHEET_CONFIG[sheetKey];
    if (!config) throw new Error(`Sheet config missing for ${sheetKey}`);

    const letter = config.columns[columnKey];
    if (!letter) throw new Error(`Column mapping for ${columnKey} missing`);

    const range = `${config.sheetName}!${letter}${rowNumber}`;
    await this.sheets.spreadsheets.values.update({
      spreadsheetId: this.spreadsheetId,
      range,
      valueInputOption: "USER_ENTERED",
      requestBody: {
        values: [[value]]
      }
    });
  }
}

module.exports = SheetsClient;
