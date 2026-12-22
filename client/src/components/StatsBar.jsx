import { ListTodo, Clock, Loader, CheckCircle2 } from 'lucide-react';

export function StatsBar({ tasks }) {
  const total = tasks.length;
  const todo = tasks.filter((t) => t.status === 'todo').length;
  const inProgress = tasks.filter((t) => t.status === 'in-progress').length;
  const done = tasks.filter((t) => t.status === 'done').length;
  const completionPct = total === 0 ? 0 : Math.round((done / total) * 100);

  const cards = [
    { label: 'Total Tasks', value: total, icon: ListTodo, tone: 'neutral' },
    { label: 'To Do', value: todo, icon: Clock, tone: 'slate' },
    { label: 'In Progress', value: inProgress, icon: Loader, tone: 'amber' },
    { label: 'Completed', value: done, icon: CheckCircle2, tone: 'emerald' },
  ];

  return (
    <section aria-label="Task summary" className="stats-section">
      <div className="stats-grid">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className={`stat-card tone-${card.tone}`}>
              <div className="stat-header">
                <span className="stat-label">{card.label}</span>
                <span className="stat-icon">
                  <Icon size={18} />
                </span>
              </div>
              <div className="stat-value">{card.value}</div>
            </div>
          );
        })}
      </div>

      <div className="progress-card">
        <div className="progress-meta">
          <span>Overall Completion</span>
          <strong>{completionPct}%</strong>
        </div>
        <div className="progress-track" role="progressbar" aria-valuenow={completionPct} aria-valuemin={0} aria-valuemax={100}>
          <div className="progress-fill" style={{ width: `${completionPct}%` }} />
        </div>
      </div>
    </section>
  );
}
