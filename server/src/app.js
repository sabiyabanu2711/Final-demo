import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';
import { validateTaskPayload } from './validate.js';

/**
 * Builds the Express application with REST API routes and optional static frontend serving.
 */
export function createApp({ store, clientDistDir } = {}) {
  const app = express();

  app.use(cors());
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'taskflow-api',
      timestamp: new Date().toISOString(),
    });
  });

  app.get('/api/tasks', async (req, res, next) => {
    try {
      const { status, priority, category, search } = req.query;
      const tasks = await store.list({ status, priority, category, search });
      res.json({ tasks });
    } catch (err) {
      next(err);
    }
  });

  app.get('/api/tasks/:id', async (req, res, next) => {
    try {
      const task = await store.getById(req.params.id);
      if (!task) {
        return res.status(404).json({ error: 'Task not found.' });
      }
      res.json({ task });
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/tasks', async (req, res, next) => {
    try {
      const { value, error } = validateTaskPayload(req.body, { partial: false });
      if (error) {
        return res.status(400).json({ error });
      }
      const task = await store.create(value);
      res.status(201).json({ task });
    } catch (err) {
      next(err);
    }
  });

  app.patch('/api/tasks/:id', async (req, res, next) => {
    try {
      const { value, error } = validateTaskPayload(req.body, { partial: true });
      if (error) {
        return res.status(400).json({ error });
      }
      if (Object.keys(value).length === 0) {
        return res.status(400).json({ error: 'Provide at least one valid field to update.' });
      }
      const task = await store.update(req.params.id, value);
      if (!task) {
        return res.status(404).json({ error: 'Task not found.' });
      }
      res.json({ task });
    } catch (err) {
      next(err);
    }
  });

  app.delete('/api/tasks/:id', async (req, res, next) => {
    try {
      const removed = await store.remove(req.params.id);
      if (!removed) {
        return res.status(404).json({ error: 'Task not found.' });
      }
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  });

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  if (clientDistDir && fs.existsSync(path.join(clientDistDir, 'index.html'))) {
    app.use(express.static(clientDistDir));
    app.use((req, res, next) => {
      if (req.method !== 'GET') return next();
      res.sendFile(path.join(clientDistDir, 'index.html'));
    });
  }

  app.use((err, _req, res, _next) => {
    if (err instanceof SyntaxError && 'body' in err) {
      return res.status(400).json({ error: 'Malformed JSON payload.' });
    }
    console.error(err);
    res.status(500).json({ error: 'Internal server error.' });
  });

  return app;
}
