import { useCallback, useEffect, useMemo, useState } from 'react';
import { ClipboardList, Plus, RefreshCw } from 'lucide-react';
import { taskApi } from './api.js';
import { Header } from './components/Header.jsx';
import { StatsBar } from './components/StatsBar.jsx';
import { FilterBar } from './components/FilterBar.jsx';
import { TaskCard } from './components/TaskCard.jsx';
import { TaskFormModal } from './components/TaskFormModal.jsx';

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [apiStatus, setApiStatus] = useState('offline');

  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [toast, setToast] = useState('');

  const showToast = useCallback((message) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(''), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      await taskApi.checkHealth();
      setApiStatus('online');
      const data = await taskApi.listTasks();
      setTasks(data);
    } catch (err) {
      setApiStatus('offline');
      setError(err.message || 'Failed to connect to TaskFlow backend.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const filteredTasks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return tasks.filter((task) => {
      if (statusFilter !== 'all' && task.status !== statusFilter) return false;
      if (priorityFilter !== 'all' && task.priority !== priorityFilter) return false;
      if (categoryFilter !== 'all' && task.category !== categoryFilter) return false;
      if (query) {
        const text = `${task.title} ${task.description} ${task.category}`.toLowerCase();
        if (!text.includes(query)) return false;
      }
      return true;
    });
  }, [tasks, statusFilter, priorityFilter, categoryFilter, searchQuery]);

  async function handleSaveTask(payload) {
    if (editingTask) {
      const updated = await taskApi.updateTask(editingTask.id, payload);
      setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
      showToast('Task updated.');
    } else {
      const created = await taskApi.createTask(payload);
      setTasks((prev) => [created, ...prev]);
      showToast('New task created.');
    }
  }

  async function handleStatusChange(id, status) {
    try {
      const updated = await taskApi.updateTask(id, { status });
      setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
      showToast('Task status updated.');
    } catch (err) {
      setError(err.message || 'Failed to update task status.');
    }
  }

  async function handleDeleteTask(id) {
    try {
      await taskApi.deleteTask(id);
      setTasks((prev) => prev.filter((t) => t.id !== id));
      showToast('Task deleted.');
    } catch (err) {
      setError(err.message || 'Failed to delete task.');
    }
  }

  function openNewModal() {
    setEditingTask(null);
    setModalOpen(true);
  }

  function openEditModal(task) {
    setEditingTask(task);
    setModalOpen(true);
  }

  function resetFilters() {
    setStatusFilter('all');
    setPriorityFilter('all');
    setCategoryFilter('all');
    setSearchQuery('');
  }

  return (
    <div className="app-shell">
      <Header apiStatus={apiStatus} onNewTask={openNewModal} />

      <main className="container main-content">
        <StatsBar tasks={tasks} />

        <FilterBar
          tasks={tasks}
          statusFilter={statusFilter}
          onStatusChange={setStatusFilter}
          priorityFilter={priorityFilter}
          onPriorityChange={setPriorityFilter}
          categoryFilter={categoryFilter}
          onCategoryChange={setCategoryFilter}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onResetFilters={resetFilters}
        />

        {error && (
          <div className="banner-error" role="alert">
            <span>{error}</span>
            <button type="button" className="btn btn-ghost-sm" onClick={loadTasks}>
              <RefreshCw size={14} />
              <span>Retry</span>
            </button>
          </div>
        )}

        {loading ? (
          <div className="empty-state">
            <p>Loading tasks from server...</p>
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="empty-state">
            <ClipboardList size={36} className="empty-icon" aria-hidden="true" />
            <h2>{tasks.length === 0 ? 'No tasks yet' : 'No matching tasks'}</h2>
            <p>
              {tasks.length === 0
                ? 'Create your first task to start tracking progress.'
                : 'Try adjusting your search query or filters.'}
            </p>
            {tasks.length === 0 ? (
              <button type="button" className="btn btn-primary" onClick={openNewModal}>
                <Plus size={16} />
                <span>Create First Task</span>
              </button>
            ) : (
              <button type="button" className="btn btn-ghost" onClick={resetFilters}>
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <section className="task-list" aria-label="Task list">
            {filteredTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onStatusChange={handleStatusChange}
                onEdit={openEditModal}
                onDelete={handleDeleteTask}
              />
            ))}
          </section>
        )}
      </main>

      <TaskFormModal
        isOpen={modalOpen}
        initialTask={editingTask}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSaveTask}
      />

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </div>
  );
}
