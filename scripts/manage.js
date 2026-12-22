import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const isWin = process.platform === 'win32';

function spawnNpm(args, cwd, stdio = 'inherit') {
  if (isWin) {
    const comspec = process.env.ComSpec || 'cmd.exe';
    return spawn(comspec, ['/d', '/s', '/c', 'npm', ...args], { cwd, stdio });
  }
  return spawn('npm', args, { cwd, stdio });
}

function spawnTask(label, args, cwd = rootDir) {
  const child = spawnNpm(args, cwd, ['inherit', 'pipe', 'pipe']);

  const prefixLine = (stream, chunk) => {
    const text = chunk.toString();
    for (const line of text.split(/\r?\n/)) {
      if (line.length > 0) {
        stream.write(`[${label}] ${line}\n`);
      }
    }
  };

  child.stdout?.on('data', (chunk) => prefixLine(process.stdout, chunk));
  child.stderr?.on('data', (chunk) => prefixLine(process.stderr, chunk));
  return child;
}

function runSequence(steps) {
  const step = steps.shift();
  if (!step) return;

  const child = spawnNpm(step.args, step.cwd, 'inherit');
  child.on('exit', (code) => {
    if (code !== 0) {
      process.exit(code ?? 1);
    }
    runSequence(steps);
  });
}

const command = process.argv[2];

if (command === 'setup') {
  console.log('Installing backend and frontend dependencies...');
  runSequence([
    { args: ['install'], cwd: path.join(rootDir, 'server') },
    { args: ['install'], cwd: path.join(rootDir, 'client') },
  ]);
} else if (command === 'dev') {
  console.log('Starting TaskFlow API (port 5000) and React UI (port 5173)...');
  const children = [
    spawnTask('API', ['run', 'dev', '--prefix', 'server']),
    spawnTask('UI', ['run', 'dev', '--prefix', 'client']),
  ];

  const shutdown = () => {
    for (const child of children) {
      if (!child.killed) {
        child.kill('SIGTERM');
      }
    }
    process.exit(0);
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);

  for (const child of children) {
    child.on('exit', (code) => {
      if (code && code !== 0) {
        console.error(`Process exited with code ${code}. Stopping all services.`);
        for (const other of children) {
          if (!other.killed) other.kill('SIGTERM');
        }
        process.exit(code);
      }
    });
  }
} else {
  console.error('Usage: node scripts/manage.js <setup|dev>');
  process.exit(1);
}
