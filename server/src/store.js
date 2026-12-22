import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';

const DEFAULT_SEED_TASKS = [
  {
    id: 'task-101',
    title: 'Design REST API endpoints for task management',
    description: 'Implement GET, POST, PATCH, and DELETE endpoints with clean input validation and HTTP status codes.',
    status: 'done',
    priority: 'high',
    category: 'Backend',
    dueDate: '2026-12-20',
    createdAt: '2026-12-18T09:00:00.000Z',
    updatedAt: '2026-12-19T14:30:00.000Z',
  },
  {
    id: 'task-102',
    title: 'Build responsive React dashboard and task filters',
    description: 'Add live KPI summary cards, priority badges, instant search, and status filter tabs.',
    status: 'in-progress',
    priority: 'high',
    category: 'Frontend',
    dueDate: '2026-12-23',
    createdAt: '2026-12-19T10:15:00.000Z',
    updatedAt: '2026-12-21T16:45:00.000Z',
  },
  {
    id: 'task-103',
    title: 'Write automated API integration tests',
    description: 'Verify CRUD routes, validation errors, and 404 responses using Node built-in test runner.',
    status: 'in-progress',
    priority: 'medium',
    category: 'Testing',
    dueDate: '2026-12-24',
    createdAt: '2026-12-20T11:20:00.000Z',
    updatedAt: '2026-12-21T12:10:00.000Z',
  },
  {
    id: 'task-104',
    title: 'Prepare README and 5-minute demo walkthrough',
    description: 'Document local setup steps, API endpoints, and rehearse the mentor walkthrough.',
    status: 'todo',
    priority: 'medium',
    category: 'General',
    dueDate: '2026-12-25',
    createdAt: '2026-12-21T08:40:00.000Z',
    updatedAt: '2026-12-21T08:40:00.000Z',
  },
];

/**
 * Creates a file-backed task store with serialized writes so concurrent requests stay consistent.
 */
export function createTaskStore(filePath, seedTasks = DEFAULT_SEED_TASKS) {
  let writeChain = Promise.resolve();

  async function ensureFile() {
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    try {
      await fs.access(filePath);
    } catch {
      await fs.writeFile(filePath, JSON.stringify(seedTasks, null, 2), 'utf8');
    }
  }

  async function readAll() {
    await ensureFile();
    const raw = await fs.readFile(filePath, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  }

  async function writeAll(tasks) {
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    await fs.writeFile(filePath, JSON.stringify(tasks, null, 2), 'utf8');
  }

  function serialized(fn) {
    const next = writeChain.then(fn, fn);
    writeChain = next.catch(() => {});
    return next;
  }

  return {
    async list({ status, priority, category, search } = {}) {
      const tasks = await readAll();
      const query = search ? search.trim().toLowerCase() : '';

      return tasks
        .filter((task) => {
          if (status && status !== 'all' && task.status !== status) return false;
          if (priority && priority !== 'all' && task.priority !== priority) return false;
          if (category && category !== 'all' && task.category !== category) return false;
          if (query) {
            const haystack = `${task.title} ${task.description} ${task.category}`.toLowerCase();
            if (!haystack.includes(query)) return false;
          }
          return true;
        })
        .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
    },

    async getById(id) {
      const tasks = await readAll();
      return tasks.find((task) => task.id === id) ?? null;
    },

    create(payload) {
      return serialized(async () => {
        const tasks = await readAll();
        const now = new Date().toISOString();
        const newTask = {
          id: `task-${crypto.randomUUID().slice(0, 8)}`,
          ...payload,
          createdAt: now,
          updatedAt: now,
        };
        tasks.unshift(newTask);
        await writeAll(tasks);
        return newTask;
      });
    },

    update(id, updates) {
      return serialized(async () => {
        const tasks = await readAll();
        const index = tasks.findIndex((task) => task.id === id);
        if (index === -1) return null;

        const updated = {
          ...tasks[index],
          ...updates,
          updatedAt: new Date().toISOString(),
        };
        tasks[index] = updated;
        await writeAll(tasks);
        return updated;
      });
    },

    remove(id) {
      return serialized(async () => {
        const tasks = await readAll();
        const index = tasks.findIndex((task) => task.id === id);
        if (index === -1) return false;

        tasks.splice(index, 1);
        await writeAll(tasks);
        return true;
      });
    },
  };
}
