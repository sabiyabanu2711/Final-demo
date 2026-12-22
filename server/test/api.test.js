import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { createTaskStore } from '../src/store.js';
import { createApp } from '../src/app.js';

describe('TaskFlow REST API', () => {
  let tempDir;
  let server;
  let baseUrl;

  before(async () => {
    tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'taskflow-test-'));
    const store = createTaskStore(path.join(tempDir, 'tasks.json'), [
      {
        id: 'seed-1',
        title: 'Seeded initial task',
        description: 'Baseline task for tests',
        status: 'todo',
        priority: 'medium',
        category: 'General',
        dueDate: '2026-12-30',
        createdAt: '2026-12-20T00:00:00.000Z',
        updatedAt: '2026-12-20T00:00:00.000Z',
      },
    ]);
    const app = createApp({ store });
    await new Promise((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });
  });

  after(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    if (tempDir) {
      await fs.rm(tempDir, { recursive: true, force: true });
    }
  });

  it('returns service health status', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.status, 'ok');
    assert.equal(body.service, 'taskflow-api');
  });

  it('lists seeded tasks', async () => {
    const res = await fetch(`${baseUrl}/api/tasks`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.tasks.length, 1);
    assert.equal(body.tasks[0].id, 'seed-1');
  });

  it('rejects invalid task creation with 400', async () => {
    const res = await fetch(`${baseUrl}/api/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'A', status: 'invalid' }),
    });
    assert.equal(res.status, 400);
    const body = await res.json();
    assert.ok(body.error);
  });

  it('creates, updates, filters, and deletes a task', async () => {
    // Create
    const createRes = await fetch(`${baseUrl}/api/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Present final demo',
        description: 'Walk through the full-stack project with mentor',
        status: 'todo',
        priority: 'high',
        category: 'Frontend',
        dueDate: '2026-12-26',
      }),
    });
    assert.equal(createRes.status, 201);
    const { task: created } = await createRes.json();
    assert.equal(created.title, 'Present final demo');
    assert.equal(created.priority, 'high');

    // Update
    const patchRes = await fetch(`${baseUrl}/api/tasks/${created.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'done' }),
    });
    assert.equal(patchRes.status, 200);
    const { task: updated } = await patchRes.json();
    assert.equal(updated.status, 'done');

    // Filter
    const filterRes = await fetch(`${baseUrl}/api/tasks?status=done&search=mentor`);
    assert.equal(filterRes.status, 200);
    const { tasks: filtered } = await filterRes.json();
    assert.equal(filtered.length, 1);
    assert.equal(filtered[0].id, created.id);

    // Delete
    const deleteRes = await fetch(`${baseUrl}/api/tasks/${created.id}`, {
      method: 'DELETE',
    });
    assert.equal(deleteRes.status, 204);

    // Confirm 404 after delete
    const getRes = await fetch(`${baseUrl}/api/tasks/${created.id}`);
    assert.equal(getRes.status, 404);
  });
});
