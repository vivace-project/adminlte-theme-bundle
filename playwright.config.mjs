import { defineConfig, devices } from '@playwright/test';

/**
 * Browser tests of the theme against the test application (tests/App), served by PHP's built-in web server.
 * globalSetup loads the fixtures; the tests that change data reload them themselves.
 */
const port = process.env.E2E_PORT ?? '8775';
// a second server with an own skin (palette colors and an own color), for tests/e2e/skins.spec.mjs
const skinPort = process.env.E2E_SKIN_PORT ?? '8776';
const skinOptions = JSON.stringify({
    colors: { brand: { light: '#0f766e', dark: '#0b5d55' } },
    skins: { brand: { header: { background: 'sky' }, sidebar: { background: 'navy' }, primary: 'brand' } },
    skin: 'brand',
    layout: { breadcrumb: 'header' },
});

export default defineConfig({
    testDir: 'tests/e2e',
    globalSetup: './tests/e2e/global-setup.mjs',
    fullyParallel: false,
    workers: 1,
    forbidOnly: !!process.env.CI,
    reporter: process.env.CI ? [['list'], ['junit', { outputFile: 'playwright-report.xml' }]] : 'list',
    use: {
        baseURL: `http://127.0.0.1:${port}`,
        trace: 'retain-on-failure',
    },
    webServer: [
        {
            // own environment and database, so a test run does not reset the data of someone browsing the app; the
            // schema is loaded first (the server starts before globalSetup, and the dashboard reads the database)
            command: `APP_ENV=e2e php tests/App/bin/console app:fixtures --no-interaction && APP_ENV=e2e php -S 127.0.0.1:${port} -t tests/App/public tests/App/public/index.php`,
            url: `http://127.0.0.1:${port}/admin/dashboard`,
            reuseExistingServer: !process.env.CI,
        },
        {
            // same environment and database, other theme options (own container cache)
            command: `APP_ENV=e2e THEME_OPTIONS='${skinOptions}' php -S 127.0.0.1:${skinPort} -t tests/App/public tests/App/public/index.php`,
            url: `http://127.0.0.1:${skinPort}/admin/dashboard`,
            reuseExistingServer: !process.env.CI,
        },
    ],
    projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 1400, height: 900 } } }],
});
