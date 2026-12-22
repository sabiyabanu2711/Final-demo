import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createTaskStore } from './src/store.js';
import { createApp } from './src/app.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.PORT) || 5000;
const dataFilePath = path.join(__dirname, 'data', 'tasks.json');
const clientDistDir = path.resolve(__dirname, '..', 'client', 'dist');

const store = createTaskStore(dataFilePath);
const app = createApp({ store, clientDistDir });

app.listen(port, () => {
  console.log(`TaskFlow server listening on http://localhost:${port}`);
});
