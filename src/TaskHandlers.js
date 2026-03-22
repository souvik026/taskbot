class TaskHandlers {
  constructor(sheetsClient, responder) {
    this.sheets = sheetsClient;
    this.responder = responder;
  }

  _today() {
    return new Date().toISOString().split('T')[0];
  }

  _isTerminalStatus(status) {
    return status === "Completed" || status === "Canceled";
  }

  _mapRow(sheetKey, rawRow, rowIndex) {
    const config = this.sheets.SHEET_CONFIG[sheetKey];
    const map = {};
    for (const [field, letter] of Object.entries(config.columns)) {
      const idx = letter.charCodeAt(0) - 65;
      map[field] = rawRow[idx] || "";
    }
    map.sheetRowNumber = rowIndex + config.dataStartRow;
    return map;
  }

  async handle(intent) {
    try {
      const type = intent.intent;
      switch (type) {
        case "query_today": return await this._queryToday(intent);
        case "query_urgent": return await this._queryUrgent(intent);
        case "query_overdue": return await this._queryOverdue(intent);
        case "query_all": return await this._queryAll(intent);
        case "mark_complete": return await this._markComplete(intent);
        case "reschedule": return await this._reschedule(intent);
        case "create_variable_task": return await this._createVariableTask(intent);
        case "create_recurring_task": return await this._createRecurringTask(intent);
        default:
          return {
            success: false,
            replyText: "I didn't understand that. Try: 'tasks for today', 'mark X done', 'add task: ...'"
          };
      }
    } catch (err) {
      console.error("TaskHandlers Error:", err);
      return { success: false, replyText: this.responder.error("Something went wrong. Try again.") };
    }
  }

  async _queryToday(intent) {
    const rawRows = await this.sheets.getRows("variableTasks");
    const today = this._today();
    let tasks = rawRows.map((r, i) => this._mapRow("variableTasks", r, i));
    
    tasks = tasks.filter(t => t.dueDate === today && !this._isTerminalStatus(t.status));
    if (intent.filters?.assignee) {
      tasks = tasks.filter(t => t.assignee?.toLowerCase() === intent.filters.assignee.toLowerCase());
    }
    
    return { success: true, replyText: this.responder.taskList(tasks, "today") };
  }

  async _queryUrgent(intent) {
    const rawRows = await this.sheets.getRows("variableTasks");
    let tasks = rawRows.map((r, i) => this._mapRow("variableTasks", r, i));
    
    tasks = tasks.filter(t => (t.priority === "Very High" || t.priority === "High") && !this._isTerminalStatus(t.status));
    
    // Sort logic - prioritize Very High over High, then asc due date
    tasks.sort((a, b) => {
      if (a.priority === "Very High" && b.priority === "High") return -1;
      if (a.priority === "High" && b.priority === "Very High") return 1;
      return (a.dueDate || "").localeCompare(b.dueDate || "");
    });
    
    return { success: true, replyText: this.responder.taskList(tasks, "urgent") };
  }

  async _queryOverdue(intent) {
    const rawRows = await this.sheets.getRows("variableTasks");
    const today = this._today();
    let tasks = rawRows.map((r, i) => this._mapRow("variableTasks", r, i));
    
    tasks = tasks.filter(t => t.dueDate && t.dueDate < today && !this._isTerminalStatus(t.status));
    tasks.sort((a, b) => (a.dueDate || "").localeCompare(b.dueDate || ""));
    
    return { success: true, replyText: this.responder.taskList(tasks, "overdue") };
  }

  async _queryAll(intent) {
    const rawRows = await this.sheets.getRows("variableTasks");
    let tasks = rawRows.map((r, i) => this._mapRow("variableTasks", r, i));
    tasks = tasks.filter(t => !this._isTerminalStatus(t.status));
    
    if (intent.filters?.assignee) {
      tasks = tasks.filter(t => t.assignee?.toLowerCase() === intent.filters.assignee.toLowerCase());
    }
    if (intent.filters?.priority) {
      tasks = tasks.filter(t => t.priority?.toLowerCase() === intent.filters.priority.toLowerCase());
    }
    
    return { success: true, replyText: this.responder.taskList(tasks, "all") };
  }

  async _markComplete(intent) {
    const taskName = intent.task?.name;
    if (!taskName) return { success: false, replyText: this.responder.notFound("undefined task") };

    // Search variable tasks
    const vRows = await this.sheets.getRows("variableTasks");
    let foundVarIndex = vRows.findIndex(r => {
      const nameCol = this.sheets.colIndex("variableTasks", "name");
      const name = r[nameCol] || "";
      return name.toLowerCase().includes(taskName.toLowerCase());
    });

    if (foundVarIndex !== -1) {
      const rowNumber = foundVarIndex + this.sheets.SHEET_CONFIG.variableTasks.dataStartRow;
      const actualName = vRows[foundVarIndex][this.sheets.colIndex("variableTasks", "name")];
      await this.sheets.updateCell("variableTasks", rowNumber, "status", "Completed");
      return { success: true, replyText: this.responder.marked(actualName) };
    }

    // Search task schedule
    const sRows = await this.sheets.getRows("taskSchedule");
    const today = this._today();
    let foundSchedIndex = sRows.findIndex(r => {
      const nameCol = this.sheets.colIndex("taskSchedule", "taskName");
      const doneCol = this.sheets.colIndex("taskSchedule", "done");
      const schedCol = this.sheets.colIndex("taskSchedule", "scheduledDate");
      const reschedCol = this.sheets.colIndex("taskSchedule", "rescheduledTo");
      
      const name = r[nameCol] || "";
      const date = r[reschedCol] || r[schedCol]; // if rescheduled, it overrides
      
      return name.toLowerCase().includes(taskName.toLowerCase()) && date === today && (r[doneCol] !== "TRUE");
    });

    if (foundSchedIndex !== -1) {
      const rowNumber = foundSchedIndex + this.sheets.SHEET_CONFIG.taskSchedule.dataStartRow;
      const actualName = sRows[foundSchedIndex][this.sheets.colIndex("taskSchedule", "taskName")];
      await this.sheets.updateCell("taskSchedule", rowNumber, "done", "TRUE");
      return { success: true, replyText: this.responder.marked(actualName) };
    }

    return { success: false, replyText: this.responder.notFound(taskName) };
  }

  async _reschedule(intent) {
    const taskName = intent.task?.name;
    const newDate = intent.task?.rescheduleDate;
    if (!taskName || !newDate) {
      return { success: false, replyText: this.responder.error("Missing task name or new date for reschedule.") };
    }

    const vRows = await this.sheets.getRows("variableTasks");
    let foundVarIndex = vRows.findIndex(r => {
      const nameCol = this.sheets.colIndex("variableTasks", "name");
      const name = r[nameCol] || "";
      return name.toLowerCase().includes(taskName.toLowerCase());
    });

    if (foundVarIndex !== -1) {
      const rowNumber = foundVarIndex + this.sheets.SHEET_CONFIG.variableTasks.dataStartRow;
      const actualName = vRows[foundVarIndex][this.sheets.colIndex("variableTasks", "name")];
      await this.sheets.updateCell("variableTasks", rowNumber, "dueDate", newDate);
      return { success: true, replyText: this.responder.rescheduled(actualName, newDate) };
    }

    return { success: false, replyText: this.responder.notFound(taskName) };
  }

  async _createVariableTask(intent) {
    const t = intent.task || {};
    if (!t.name) return { success: false, replyText: this.responder.error("Missing text for new task.") };

    const arr = [];
    const config = this.sheets.SHEET_CONFIG.variableTasks;
    const maxIndex = Math.max(...Object.values(config.columns).map(letter => letter.charCodeAt(0) - 65));
    // Pre-fill empty slots
    for (let i = 0; i <= maxIndex; i++) arr.push("");

    arr[this.sheets.colIndex("variableTasks", "name")] = t.name;
    arr[this.sheets.colIndex("variableTasks", "dueDate")] = t.dueDate || this._today();
    arr[this.sheets.colIndex("variableTasks", "priority")] = t.priority || "Medium";
    arr[this.sheets.colIndex("variableTasks", "status")] = "To do";
    arr[this.sheets.colIndex("variableTasks", "assignee")] = t.assignee || "Souvik";
    arr[this.sheets.colIndex("variableTasks", "category")] = t.category || "To-Do";

    await this.sheets.appendRow("variableTasks", arr);
    
    const taskRecord = {
      name: t.name,
      dueDate: t.dueDate || this._today(),
      priority: t.priority || "Medium",
      assignee: t.assignee || "Souvik"
    };
    return { success: true, replyText: this.responder.taskCreated(taskRecord) };
  }

  async _createRecurringTask(intent) {
    const t = intent.task || {};
    if (!t.name || !t.recurrence) return { success: false, replyText: this.responder.error("Missing text or recurrency pattern.") };

    const arr = [];
    const config = this.sheets.SHEET_CONFIG.recurringTasks;
    const maxIndex = Math.max(...Object.values(config.columns).map(letter => letter.charCodeAt(0) - 65));
    for (let i = 0; i <= maxIndex; i++) arr.push("");

    arr[this.sheets.colIndex("recurringTasks", "name")] = t.name;
    arr[this.sheets.colIndex("recurringTasks", "recurrence")] = t.recurrence;
    arr[this.sheets.colIndex("recurringTasks", "days")] = (t.days && t.days.join) ? t.days.join(", ") : "";
    arr[this.sheets.colIndex("recurringTasks", "startDate")] = t.dueDate || t.rescheduleDate || this._today();
    arr[this.sheets.colIndex("recurringTasks", "status")] = "Active";

    await this.sheets.appendRow("recurringTasks", arr);

    const taskRecord = {
      name: t.name,
      recurrence: t.recurrence,
      days: t.days,
      dueDate: t.dueDate || t.rescheduleDate || this._today()
    };
    return { success: true, replyText: this.responder.recurringCreated(taskRecord) };
  }
}

module.exports = TaskHandlers;
