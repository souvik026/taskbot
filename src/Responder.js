class Responder {
  constructor() {
    this.PRIORITY_EMOJI = {
      "Very High": "🔴",
      "High":      "🟠",
      "Medium":    "🟡",
      "Low":       "🟢",
      "Very Low":  "⚪",
      "On Hold":   "⏸️"
    };
  }

  _humanDate(isoDate) {
    if (!isoDate) return "No date";
    const d = new Date(isoDate);
    if (isNaN(d)) return isoDate;
    return d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
  }

  taskList(tasks, label) {
    if (!tasks || tasks.length === 0) {
      return `✅ No ${label} tasks found.`;
    }

    const titleMap = {
      "today": "Today's tasks",
      "urgent": "Urgent tasks",
      "overdue": "Overdue tasks",
      "all": "All tasks"
    };

    const title = titleMap[label] || `Tasks`;
    let res = `📋 ${title} (${tasks.length})\n\n`;

    const visible = tasks.slice(0, 10);
    for (const task of visible) {
      const emoji = this.PRIORITY_EMOJI[task.priority] || "⚪";
      // Ensure dueDate exists or use fallback
      let rawDate = task.dueDate;
      let dateString = "No Date";
      
      if (rawDate) {
        // Just checking if it's today logic here is naive, passing actual human string
        // The spec uses "Today" if it's actually today but we can just use the human date to be safe
        const todayStr = new Date().toISOString().split('T')[0];
        if (rawDate === todayStr) {
          dateString = "Today";
        } else {
          dateString = this._humanDate(rawDate);
        }
      }

      res += `${emoji} ${task.name}\n   📅 ${dateString} | ${task.assignee || 'Unknown'}\n\n`;
    }

    if (tasks.length > 10) {
      res += `...and ${tasks.length - 10} more. Ask for full list.`;
    }

    return res.trim();
  }

  marked(taskName) {
    return `✅ Done: ${taskName}`;
  }

  notFound(searchTerm) {
    return `❓ Couldn't find a task matching '${searchTerm}'. Check spelling or ask for all tasks.`;
  }

  rescheduled(taskName, newDate) {
    return `📅 Rescheduled: ${taskName} → ${this._humanDate(newDate)}`;
  }

  taskCreated(task) {
    const emoji = this.PRIORITY_EMOJI[task.priority] || "⚪";
    return `✅ Added: ${task.name}\n   ${emoji} ${task.priority || 'Medium'} | 📅 ${this._humanDate(task.dueDate)} | ${task.assignee || 'Souvik'}`;
  }

  recurringCreated(task) {
    const daysStr = (task.days && task.days.length) ? task.days.join(", ") : "all days";
    return `🔁 Recurring task added: ${task.name}\n   Repeats: ${task.recurrence} (${daysStr})\n   Starts: ${this._humanDate(task.dueDate)}`;
  }

  error(message) {
    return `⚠️ ${message}`;
  }
}

module.exports = Responder;
