/*
 * Screenshots of the test app, Vivace as it ships ("original", environment "original") next to the theme ("theme"),
 * plus variants of the theme options. Files land in screenshots/, named so that pairs sort next to each other:
 * NN-page-state-original.png, NN-page-state-theme.png; variants that only the theme has end in -theme.png.
 *
 *   npm run screenshots
 *
 * Each environment uses its own database with freshly loaded fixtures; the data of a running dev app stays as it is.
 */
import { execFileSync, spawn } from 'node:child_process';
import { mkdirSync, readdirSync, rmSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';
import { chromium } from '@playwright/test';

const OUT = 'screenshots';
const DESKTOP = { width: 1440, height: 900 };
const PHONE = { width: 390, height: 844 };
const LONG_TITLE = 'A post with a very long title that shows how the page title and the breadcrumb share the line';

// Interactions that work on Vivace's markup and on the theme's.
const open = {
    filters: async (page) => {
        const toggle = page.locator('a.dropdown-toggle, button.dropdown-toggle').filter({ hasText: 'Filters' }).first();
        await toggle.click();
        await page.locator('.vivace-toggle-filter').filter({ hasText: 'Published' }).first().click();
        if (!await page.locator('.vivace-toggle-filter').filter({ hasText: 'Title' }).first().isVisible()) {
            await toggle.click();
        }
        await page.locator('.vivace-toggle-filter').filter({ hasText: 'Title' }).first().click();
        if (!await page.locator('.vivace-toggle-filter').first().isVisible()) {
            await toggle.click();
        }
    },
    dropdown: (text) => async (page) => {
        await page.locator('a.dropdown-toggle, button.dropdown-toggle').filter({ hasText: text }).first().click();
    },
    addMenu: async (page) => {
        await page.locator('a:has(> .fa-plus-square)').first().click();
    },
    tab: (text) => async (page) => {
        await page.locator('.nav-tabs a, .nav-tabs button').filter({ hasText: text }).first().click();
    },
    tags: async (page) => {
        await page.locator('[id^="vivace-ba-field-container-"][id$="_tags"]').locator('.select2-selection, .ts-control').first().click();
    },
    listModal: async (page) => {
        await page.locator('a.vivace-ba-action, button.vivace-ba-action').filter({ hasText: /^\s*List\s*$/ }).first().click();
        await page.locator('.modal.show, .modal.in').first().locator('table').first().waitFor();
    },
    sidebar: async (page) => {
        await page.locator('.sidebar-toggle, [data-lte-toggle="sidebar"]').first().click();
    },
    // the autocomplete field "related": Select2 in the original, Tom Select in the theme
    autocomplete: async (page) => {
        const select2 = page.locator('[id$="_related_autocomplete_input"] + .select2 .select2-selection');
        if (await select2.count() > 0) {
            await select2.click();
            await page.locator('.select2-search__field').last().fill('Post number');
            await page.locator('.select2-results__option').first().waitFor();
        } else {
            await page.locator('[id$="_related_autocomplete"] .ts-control input').fill('Post number');
            await page.locator('.ts-dropdown .option').filter({ visible: true }).first().waitFor();
        }
    },
    // the choice field mask "format" set to "link"
    formatLink: async (page) => {
        await page.locator('select[id$="_format"]').evaluate((select) => {
            if (select.tomselect) {
                select.tomselect.setValue('link');
            } else {
                select.value = 'link';
                select.dispatchEvent(new Event('change', { bubbles: true }));
            }
        });
    },
    compareRevision: async (page) => {
        await page.locator('a.revision-compare-link').first().click();
        await page.locator('#revision-detail table').first().waitFor();
    },
    preview: async (page) => {
        await page.locator('button[name="btn_preview"]').click();
        await page.locator('button[name="btn_preview_approve"]').waitFor();
    },
    colorMode: async (page) => {
        await page.locator('.app-header [data-controller="adminlte4-color-mode"] > button').click();
    },
};

// Pages of both variants: [number and name, path, options]
const PAIRS = [
    ['01-dashboard', '/admin/dashboard'],
    ['02-liste', '/admin/tests/app/post/list'],
    ['03-liste-filter-offen', '/admin/tests/app/post/list', { action: open.filters }],
    ['04-liste-sidebar-eingeklappt', '/admin/tests/app/post/list', { collapsed: true }],
    ['05-neu-menue-offen', '/admin/tests/app/post/list', { action: open.addMenu }],
    ['06-neu', '/admin/tests/app/post/create'],
    ['07-bearbeiten', '/admin/tests/app/post/2/edit'],
    ['08-bearbeiten-aktionen-offen', '/admin/tests/app/post/2/edit', { action: open.dropdown('Actions') }],
    ['09-bearbeiten-inline-tabelle', '/admin/tests/app/post/2/edit', { action: open.tab('Comments') }],
    ['10-bearbeiten-auswahl-offen', '/admin/tests/app/post/2/edit', { action: open.tags }],
    ['11-bearbeiten-listen-modal', '/admin/tests/app/post/2/edit', { action: open.listModal }],
    ['12-ansicht', '/admin/tests/app/post/2/show'],
    ['13-ansicht-tab-menue-offen', '/admin/tests/app/post/2/show', { action: open.dropdown('More') }],
    ['14-ansicht-langer-titel', '/admin/tests/app/post/3/show'],
    ['15-loeschen', '/admin/tests/app/post/2/delete'],
    ['16-suche', '/admin/search?q=post'],
    ['17-telefon-liste', '/admin/tests/app/post/list', { viewport: PHONE }],
    ['18-telefon-sidebar-offen', '/admin/tests/app/post/list', { viewport: PHONE, action: open.sidebar }],
    ['19-liste-spaltenfilter', '/admin/tests/app/author/list?filter[name][value]=a'],
    ['30-seite-bearbeiten', '/admin/tests/app/page/1/edit'],
    ['31-seite-autocomplete-offen', '/admin/tests/app/page/1/edit', { action: open.autocomplete }],
    ['32-seite-format-link', '/admin/tests/app/page/1/edit', { action: open.formatLink }],
    ['33-seite-links-tabs-sortierbar', '/admin/tests/app/page/1/edit', { action: open.tab('Links') }],
    ['34-seite-one-to-one-many-to-many', '/admin/tests/app/page/1/edit', { action: open.tab('More') }],
    ['35-seite-liste-autocomplete-filter', '/admin/tests/app/page/list?filter[reviewer][value]=1'],
    ['36-seite-liste-checkbox-radio-filter', '/admin/tests/app/page/list?filter[format][value][]=text&filter[review][value]=reviewed&filter[featured][value]=1'],
    ['40-liste-mosaik', '/admin/tests/app/post/list?_list_mode=mosaic'],
    ['41-neu-unterklasse-waehlen', '/admin/tests/app/media/create'],
    ['42-history', '/admin/tests/app/page/1/history'],
    ['43-history-vergleich', '/admin/tests/app/page/1/history', { action: open.compareRevision }],
    ['44-vorschau', '/admin/tests/app/page/1/edit', { action: open.preview }],
    ['45-eigene-aktion', '/admin/tests/app/page/1/summary'],
    ['46-popup-ohne-header-und-sidebar', '/admin/tests/app/page/1/popup'],
    ['48-dashboard-alle-bloecke', '/admin/dashboard', { fullPage: true }],
];

// Pages of the environment "acl" (login "admin"), only with the theme: [number and name, path]
const ACL = [
    ['47-acl', '/admin/tests/app/post/1/acl'],
];

// Variants of the theme options: [number and name, path, options, THEME_OPTIONS]
const VARIANTS = [
    ['20-liste-dunkel', '/admin/tests/app/post/list', { scheme: 'dark' }, {}],
    ['21-bearbeiten-dunkel', '/admin/tests/app/post/2/edit', { scheme: 'dark' }, {}],
    ['22-farbschema-umschalter-offen', '/admin/tests/app/post/list', { action: open.colorMode }, {}],
    ['23-liste-skin-light-hell', '/admin/tests/app/post/list', {}, { skin: 'light' }],
    ['24-liste-skin-light-dunkel', '/admin/tests/app/post/list', { scheme: 'dark' }, { skin: 'light' }],
    ['25-liste-skin-navy-sky-hell', '/admin/tests/app/post/list', {}, { skin: 'navy-sky' }],
    ['26-liste-skin-navy-sky-dunkel', '/admin/tests/app/post/list', { scheme: 'dark' }, { skin: 'navy-sky' }],
    ['50-bearbeiten-skin-steel', '/admin/tests/app/post/2/edit', {}, { skin: 'steel' }],
    ['51-liste-skin-gradient-indigo', '/admin/tests/app/post/list', {}, { skin: 'gradient-indigo' }],
    ['52-liste-skin-blue-v3', '/admin/tests/app/post/list', {}, { skin: 'blue', palette: 'v3' }],
    ['53-liste-skin-yellow-light-v3', '/admin/tests/app/post/list', {}, { skin: 'yellow-light', palette: 'v3' }],
    ['54-bearbeiten-skin-eigene-farbe', '/admin/tests/app/post/2/edit', {}, {
        colors: { brand: '#0f766e' },
        skins: { brand: { header: { background: 'body' }, sidebar: { background: 'brand' }, primary: 'brand' } },
        skin: 'brand',
    }],
    ['27-liste-sidebar-eingeklappt-ohne-mini', '/admin/tests/app/post/list', { collapsed: true }, { sidebar: { mini: false } }],
    ['28-bearbeiten-select-aus', '/admin/tests/app/post/2/edit', {}, { select: { enabled: false } }],
    ['29-liste-alle-filter-unter-spalten', '/admin/tests/app/post/list', {}, { list: { filter_position: 'column' } }],
];

let port = 8790;

async function server(env, themeOptions = null) {
    const current = port++;
    const child = spawn('php', ['-S', `127.0.0.1:${current}`, '-t', 'tests/App/public', 'tests/App/public/index.php'], {
        env: { ...process.env, APP_ENV: env, ...(themeOptions ? { THEME_OPTIONS: JSON.stringify(themeOptions) } : {}) },
        stdio: 'ignore',
    });
    const base = `http://127.0.0.1:${current}`;
    for (let i = 0; i < 100; i++) {
        try {
            // any answer counts, also 401 of the environment "acl"; the body is read so the connection ends cleanly
            const response = await fetch(`${base}/admin/dashboard`);
            await response.arrayBuffer();
            if (response.status < 500) {
                return { base, stop: () => child.kill() };
            }
        } catch {
            // not listening yet
        }
        await sleep(200);
    }
    child.kill();
    throw new Error(`The test app (${env}) did not start.`);
}

function loadFixtures(env) {
    const options = { stdio: 'ignore', env: { ...process.env, APP_ENV: env } };
    execFileSync('php', ['tests/App/bin/console', 'app:fixtures', '--no-interaction'], options);
    execFileSync('php', ['-r', `(new PDO('sqlite:tests/App/var/data_${env}.db'))->prepare('UPDATE Post SET title = ? WHERE id = 3')->execute([$argv[1]]);`, LONG_TITLE], options);
}

async function shoot(browser, base, file, path, { viewport = DESKTOP, scheme = 'light', collapsed = false, action = null, credentials = undefined, fullPage = false } = {}) {
    const context = await browser.newContext({ viewport, colorScheme: scheme, deviceScaleFactor: 2, httpCredentials: credentials });
    if (collapsed) {
        await context.addCookies([{ name: 'vivace_sidebar_hide', value: '1', url: base }]);
    }
    const page = await context.newPage();
    await page.goto(base + path, { waitUntil: 'networkidle' });
    // pointer away from the sidebar, which opens on hover when collapsed
    await page.mouse.move(viewport.width - 10, viewport.height - 10);
    if (action) {
        await action(page);
    }
    await sleep(500);
    await page.screenshot({ path: `${OUT}/${file}.png`, fullPage });
    await context.close();
    console.log(`${file}.png`);
}

mkdirSync(OUT, { recursive: true });
for (const file of readdirSync(OUT)) {
    rmSync(`${OUT}/${file}`);
}
// symlinks, as the browser tests install them: a later build reaches every running instance
execFileSync('php', ['tests/App/bin/console', 'assets:install', 'tests/App/public', '--symlink', '--relative', '--no-interaction'], { stdio: 'ignore' });
loadFixtures('original');
loadFixtures('screenshots');
loadFixtures('acl');

const browser = await chromium.launch();
const failures = [];
const run = async (base, file, path, options) => {
    try {
        await shoot(browser, base, file, path, options);
    } catch (error) {
        failures.push(`${file}: ${error.message.split('\n')[0]}`);
    }
};

try {
    for (const [env, suffix] of [['original', 'original'], ['screenshots', 'theme']]) {
        const app = await server(env);
        for (const [name, path, options] of PAIRS) {
            await run(app.base, `${name}-${suffix}`, path, options);
        }
        app.stop();
    }
    const acl = await server('acl');
    for (const [name, path] of ACL) {
        await run(acl.base, `${name}-theme`, path, { credentials: { username: 'admin', password: 'admin' } });
    }
    acl.stop();
    for (const [name, path, options, themeOptions] of VARIANTS) {
        const app = await server('screenshots', themeOptions);
        await run(app.base, `${name}-theme`, path, options);
        app.stop();
    }
} finally {
    await browser.close();
}

if (failures.length > 0) {
    console.error(`\n${failures.length} screenshot(s) failed:\n${failures.join('\n')}`);
    process.exitCode = 1;
}
