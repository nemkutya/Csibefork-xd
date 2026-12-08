/*
 * Cross-platform development launcher.
 *
 * Starts Vite on 127.0.0.1:5173 (unless a server is already listening there),
 * waits until it is reachable, then launches Electron. Closing Electron stops
 * the Vite process this script started.
 *
 * Usage:
 *   node scripts/dev.js
 *   node scripts/dev.js --check   (start Vite, verify it, then exit)
 */

const { spawn } = require('child_process');
const net = require('net');
const path = require('path');

const appDir = path.resolve(__dirname, '..');
const host = '127.0.0.1';
const port = 5173;
const devUrl = `http://${host}:${port}`;
const checkOnly = process.argv.includes('--check');

let viteProcess = null;
let electronProcess = null;
let ownsVite = false;
let shuttingDown = false;

function log(message) {
  console.log(`[dev] ${message}`);
}

function isPortOpen() {
  return new Promise((resolve) => {
    const socket = net.createConnection({ host, port });
    let settled = false;

    const finish = (value) => {
      if (settled) return;
      settled = true;
      socket.destroy();
      resolve(value);
    };

    socket.setTimeout(500);
    socket.once('connect', () => finish(true));
    socket.once('timeout', () => finish(false));
    socket.once('error', () => finish(false));
  });
}

function waitForServer(timeoutMs = 30000) {
  const started = Date.now();

  return new Promise((resolve, reject) => {
    const poll = async () => {
      if (await isPortOpen()) {
        resolve();
        return;
      }

      if (Date.now() - started > timeoutMs) {
        reject(new Error(`Vite did not become reachable at ${devUrl} within ${timeoutMs / 1000}s.`));
        return;
      }

      setTimeout(poll, 250);
    };

    poll();
  });
}

function killProcessTree(child) {
  if (!child || child.killed || child.exitCode !== null) return;

  if (process.platform === 'win32') {
    spawn('taskkill', ['/pid', String(child.pid), '/t', '/f'], {
      stdio: 'ignore',
      windowsHide: true,
    });
  } else {
    child.kill('SIGTERM');
  }
}

function shutdown(exitCode = 0) {
  if (shuttingDown) return;
  shuttingDown = true;

  if (electronProcess) killProcessTree(electronProcess);
  if (ownsVite && viteProcess) killProcessTree(viteProcess);

  setTimeout(() => process.exit(exitCode), 250);
}

function startVite() {
  const viteBin = path.join(appDir, 'node_modules', 'vite', 'bin', 'vite.js');

  log(`Starting Vite at ${devUrl}`);
  viteProcess = spawn(
    process.execPath,
    [viteBin, '--host', host, '--port', String(port), '--strictPort'],
    {
      cwd: appDir,
      env: process.env,
      stdio: 'inherit',
      windowsHide: false,
    }
  );
  ownsVite = true;

  viteProcess.once('error', (error) => {
    console.error(`[dev] Failed to start Vite: ${error.message}`);
    shutdown(1);
  });

  viteProcess.once('exit', (code) => {
    if (shuttingDown) return;
    log(`Vite exited${code === null ? '' : ` with code ${code}`}.`);
    shutdown(code || 1);
  });
}

function startElectron() {
  const electronPath = require('electron');

  log('Starting Electron');
  electronProcess = spawn(electronPath, ['.'], {
    cwd: appDir,
    env: {
      ...process.env,
      VITE_DEV_SERVER_URL: devUrl,
    },
    stdio: 'inherit',
    windowsHide: false,
  });

  electronProcess.once('error', (error) => {
    console.error(`[dev] Failed to start Electron: ${error.message}`);
    shutdown(1);
  });

  electronProcess.once('exit', (code) => {
    if (shuttingDown) return;
    log(`Electron exited${code === null ? '' : ` with code ${code}`}.`);
    shutdown(code || 0);
  });
}

async function main() {
  if (await isPortOpen()) {
    log(`Reusing the server already listening at ${devUrl}`);
  } else {
    startVite();
    await waitForServer();
    log('Vite is ready');
  }

  if (checkOnly) {
    log('Check passed');
    shutdown(0);
    return;
  }

  startElectron();
}

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => shutdown(0));
}

main().catch((error) => {
  console.error(`[dev] ${error.message}`);
  shutdown(1);
});
