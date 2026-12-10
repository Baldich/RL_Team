import { spawnSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

const cwd = fileURLToPath(new URL('.', import.meta.url));
const project = `protube-e2e-${randomUUID().slice(0, 8)}`;
const composeArgs = ['compose', '--file', 'compose.yaml', '--project-name', project];

function compose(args, capture = false) {
  const result = spawnSync('docker', [...composeArgs, ...args], {
    cwd,
    encoding: 'utf8',
    stdio: capture ? ['ignore', 'pipe', 'inherit'] : 'inherit',
    timeout: 300_000,
  });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`Docker Compose ${args[0]} failed (exit ${result.status}).`);
  return result.stdout?.trim();
}

async function waitForApp(baseURL) {
  const deadline = Date.now() + 300_000;
  let nextContainerCheck = 0;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(`${baseURL}/api/videos?size=1`, { signal: AbortSignal.timeout(3000) });
      if (response.ok && Array.isArray((await response.json()).content)) return;
    } catch {
      // The app may still be compiling or connecting to PostgreSQL.
    }
    if (Date.now() >= nextContainerCheck) {
      const exited = compose(['ps', '--status', 'exited', '--services'], true);
      if (exited.split(/\r?\n/).includes('backend')) {
        throw new Error('The ProTube backend stopped before it became ready.');
      }
      nextContainerCheck = Date.now() + 10_000;
    }
    await delay(2000);
  }
  throw new Error('ProTube did not become ready within five minutes.');
}

let composeStarted = false;
try {
  // Verify Docker is reachable before entering the cleanup path.
  compose(['ps'], true);
  composeStarted = true;
  compose(['up', '-d', '--build']);
  const address = compose(['port', 'backend', '8080'], true);
  if (!/^127\.0\.0\.1:\d+$/.test(address ?? '')) {
    throw new Error(`Unexpected address for the browser test instance: ${address}`);
  }
  const baseURL = `http://${address}`;
  console.log(`Waiting for ProTube at ${baseURL}`);
  await waitForApp(baseURL);
  const cli = fileURLToPath(new URL('./node_modules/@playwright/test/cli.js', import.meta.url));
  const result = spawnSync(process.execPath, [cli, 'test', ...process.argv.slice(2)], {
    cwd,
    env: { ...process.env, PROTUBE_E2E_URL: baseURL },
    stdio: 'inherit',
  });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exitCode = result.status ?? 1;
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  if (composeStarted) {
    try {
      if (process.exitCode) compose(['logs', '--tail', '80']);
    } catch (error) {
      console.error(error);
    } finally {
      try {
        compose(['down', '--volumes']);
      } catch (error) {
        console.error(error);
        process.exitCode = 1;
      }
    }
  }
}
