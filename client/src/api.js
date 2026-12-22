const API_BASE = '/api';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  if (res.status === 204) {
    return null;
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed with status ${res.status}`);
  }
  return data;
}

export const taskApi = {
  checkHealth() {
    return request('/health');
  },
  listTasks() {
    return request('/tasks').then((res) => res.tasks);
  },
  createTask(payload) {
    return request('/tasks', {
      method: 'POST',
      body: JSON.stringify(payload),
    }).then((res) => res.task);
  },
  updateTask(id, payload) {
    return request(`/tasks/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }).then((res) => res.task);
  },
  deleteTask(id) {
    return request(`/tasks/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },
};
