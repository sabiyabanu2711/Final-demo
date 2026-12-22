import { CheckSquare, Plus } from 'lucide-react';

export function Header({ apiStatus, onNewTask }) {
  const isOnline = apiStatus === 'online';

  return (
    <header className="app-header">
      <div className="container header-inner">
        <div className="brand">
          <div className="brand-icon" aria-hidden="true">
            <CheckSquare size={22} />
          </div>
          <div>
            <h1 className="brand-title">TaskFlow</h1>
            <p className="brand-subtitle">Full-Stack Project &amp; Task Tracker</p>
          </div>
        </div>

        <div className="header-actions">
          <span
            className={`status-pill ${isOnline ? 'status-online' : 'status-offline'}`}
            title={isOnline ? 'Connected to Node.js REST API' : 'Unable to reach API server'}
          >
            <span className="status-dot" />
            {isOnline ? 'API Connected' : 'API Offline'}
          </span>

          <button type="button" className="btn btn-primary" onClick={onNewTask}>
            <Plus size={18} />
            <span>New Task</span>
          </button>
        </div>
      </div>
    </header>
  );
}
