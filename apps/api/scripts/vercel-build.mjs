import { spawn } from 'node:child_process';

const npmCommand = process.platform === 'win32' ? 'npm.cmd' : 'npm';

function runNpm(args) {
  return new Promise((resolve, reject) => {
    const child = spawn(npmCommand, args, {
      cwd: process.cwd(),
      env: process.env,
      shell: process.platform === 'win32',
      stdio: ['inherit', 'pipe', 'pipe'],
    });
    let output = '';
    child.stdout.on('data', (chunk) => {
      const value = chunk.toString();
      output += value;
      process.stdout.write(value);
    });
    child.stderr.on('data', (chunk) => {
      const value = chunk.toString();
      output += value;
      process.stderr.write(value);
    });
    child.on('error', reject);
    child.on('close', (code) => resolve({ code: code ?? 1, output }));
  });
}

async function applyProductionMigrations() {
  const maxAttempts = 6;
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    const result = await runNpm(['--prefix', '../..', 'run', 'db:deploy']);
    if (result.code === 0) return;
    if (!result.output.includes('P1002') || attempt === maxAttempts) process.exit(result.code);

    console.warn(`Prisma migration lock is busy (P1002). Retrying in 5 seconds (${attempt}/${maxAttempts - 1})…`);
    await new Promise((resolve) => setTimeout(resolve, 5000));
  }
}

if (process.env.VERCEL_ENV === 'production') await applyProductionMigrations();

const build = await runNpm(['--prefix', '../..', 'run', 'build:api']);
process.exit(build.code);
