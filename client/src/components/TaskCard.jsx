import { useState } from 'react';
import { Calendar, CheckCircle2, Circle, Clock, Pencil, Trash2 } from 'lucide-react';

const STATUS_META = {
  todo: { label: 'To Do', next: 'in-progress', icon: Circle },
  'in-progress': { label: 'In Progress', next: 'done', icon: Clock },
  done: { label: 'Done', next: 'todo', icon: CheckCircle2 },
};

const PRIORITY_LABELS = {
  high: 'High',
  medium: 'Medium',
  low: 'Low',
};

export function TaskCard({ task, onStatusChange, onEdit, onDelete }) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [busy, setBusy] = useState(false);

  const meta = STATUS_META[task.status] || STATUS_META.todo;
  const StatusIcon = meta.icon;

  async function handleStatusSelect(newStatus) {
    if (newStatus === task.status || busy) return;
    setBusy(true);
    try {
      await onStatusChange(task.id, newStatus);
    } finally {
      setBusy(false);
    }
  }

  async function handleDeleteConfirm() {
    if (busy) return;
    setBusy(true);
    try {
      await onDelete(task.id);
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className={`task-card ${task.status === 'done' ? 'task-done' : ''}`}>
      <div className="task-main">
        <button
          type="button"
          className={`status-toggle status-${task.status}`}
          onClick={() => handleStatusSelect(meta.next)}
          disabled={busy}
          title={`Click to mark as ${STATUS_META[meta.next].label}`}
          aria-label={`Change status from ${meta.label}`}
        >
          <StatusIcon size={20} />
        </button>

        <div className="task-content">
          <div className="task-top-row">
            <h3 className="task-title">{task.title}</h3>
            <div className="task-badges">
              <span className={`badge badge-priority-${task.priority}`}>
                {PRIORITY_LABELS[task.priority] || task.priority}
              </span>
              <span className="badge badge-category">{task.category}</span>
            </div>
          </div>

          {task.description && <p className="task-desc">{task.description}</p>}

          <div className="task-footer">
            <div className="task-meta-group">
              <label className="sr-only" htmlFor={`status-${task.id}`}>
                Task status
              </label>
              <select
                id={`status-${task.id}`}
                value={task.status}
                disabled={busy}
                onChange={(e) => handleStatusSelect(e.target.value)}
                className={`inline-status-select status-pill-${task.status}`}
              >
                <option value="todo">To Do</option>
                <option value="in-progress">In Progress</option>
                <option value="done">Done</option>
              </select>

              {task.dueDate && (
                <span className="due-date">
                  <Calendar size={14} aria-hidden="true" />
                  <span>Due {task.dueDate}</span>
                </span>
              )}
            </div>

            <div className="task-actions">
              {confirmDelete ? (
                <div className="delete-confirm">
                  <span>Delete?</span>
                  <button
                    type="button"
                    className="btn btn-danger-sm"
                    disabled={busy}
                    onClick={handleDeleteConfirm}
                  >
                    Yes
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost-sm"
                    disabled={busy}
                    onClick={() => setConfirmDelete(false)}
                  >
                    No
                  </button>
                </div>
              ) : (
                <>
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => onEdit(task)}
                    aria-label={`Edit ${task.title}`}
                    title="Edit task"
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn icon-btn-danger"
                    onClick={() => setConfirmDelete(true)}
                    aria-label={`Delete ${task.title}`}
                    title="Delete task"
                  >
                    <Trash2 size={16} />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
