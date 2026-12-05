import { execFileSync } from 'node:child_process';

export function loadFixtures() {
    execFileSync('php', ['tests/App/bin/console', 'app:fixtures', '--no-interaction'], { stdio: 'inherit', env: { ...process.env, APP_ENV: 'e2e' } });
}

export default function globalSetup() {
    execFileSync('php', ['tests/App/bin/console', 'assets:install', 'tests/App/public', '--symlink', '--relative', '--no-interaction'], { stdio: 'ignore' });
    loadFixtures();
}
