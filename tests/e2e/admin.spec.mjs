import { execFileSync } from 'node:child_process';
import { expect, field, noJquery, test } from './fixtures.mjs';

const POST_EDIT = '/admin/tests/app/post/1/edit';

test.afterAll(() => {
    execFileSync('php', ['tests/App/bin/console', 'app:fixtures', '--no-interaction'], { stdio: 'ignore', env: { ...process.env, APP_ENV: 'e2e' } });
});

test('layout: menu, color mode toggle and sidebar state', async ({ page, context }) => {
    await page.goto('/admin/dashboard');
    await noJquery(page);
    await expect(page.locator('.app-sidebar .sidebar-menu')).toBeVisible();

    await page.locator('.app-header [data-controller="adminlte4-color-mode"] > button').click();
    await page.locator('[data-mode="dark"]').click();
    await expect(page.locator('html')).toHaveAttribute('data-bs-theme', 'dark');
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-bs-theme', 'dark');
    await page.locator('.app-header [data-controller="adminlte4-color-mode"] > button').click();
    await page.locator('[data-mode="light"]').click();
    await expect(page.locator('html')).toHaveAttribute('data-bs-theme', 'light');

    await page.locator('[data-lte-toggle="sidebar"]').click();
    await expect(page.locator('body')).toHaveClass(/sidebar-collapse/);
    const cookie = (await context.cookies()).find((c) => 'vivace_sidebar_hide' === c.name);
    expect(cookie?.value).toBe('1');
    await page.reload();
    await expect(page.locator('body')).toHaveClass(/sidebar-collapse/);
    await page.locator('[data-lte-toggle="sidebar"]').click();
    await expect(page.locator('body')).not.toHaveClass(/sidebar-collapse/);
});

test('layout: the collapsed icon bar keeps menu and search in place when it opens on hover', async ({ page, context, baseURL }) => {
    await context.addCookies([{ name: 'vivace_sidebar_hide', value: '1', url: baseURL }]);
    await page.goto('/admin/tests/app/post/list');
    const sidebar = page.locator('.app-sidebar');
    const field = page.locator('.adminlte4-sidebar-search-field');
    const input = field.locator('input');
    const box = async (locator) => {
        const { x, y, width, height } = await locator.boundingBox();

        return { x, y, width, height };
    };
    const positions = async () => ({
        searchIcon: await box(field.locator('button i')),
        menuIcon: await box(sidebar.locator('nav .nav-link .nav-icon').first()),
        menuLinkY: (await box(sidebar.locator('nav .nav-link').first())).y,
    });

    await page.mouse.move(900, 500);
    await expect(input).toBeHidden();
    await expect(field.locator('button')).toBeVisible();
    // no frame around the icon in the icon bar (after the color transition)
    await expect.poll(() => field.evaluate((element) => getComputedStyle(element).borderTopColor)).toBe('rgba(0, 0, 0, 0)');
    const collapsed = await positions();

    await sidebar.hover({ position: { x: 20, y: 300 } });
    await expect(input).toBeVisible();
    expect(await positions()).toEqual(collapsed);

    // the search icon looks and sits like a menu icon: same row height, width and center line
    const link = await box(sidebar.locator('nav .nav-link').first());
    expect((await box(field)).height).toBe(link.height);
    const center = (b) => b.x + b.width / 2;
    expect(Math.abs(center(collapsed.searchIcon) - center(collapsed.menuIcon))).toBeLessThanOrEqual(1);
    expect(await field.locator('button i').evaluate((element) => getComputedStyle(element).fontSize))
        .toBe(await sidebar.locator('nav .nav-link .nav-icon').first().evaluate((element) => getComputedStyle(element).fontSize));
});

test('layout: a click in the collapsed icon bar opened on hover keeps it open on the next page', async ({ page, context, baseURL }) => {
    await context.addCookies([{ name: 'vivace_sidebar_hide', value: '1', url: baseURL }]);
    // the state of every page in its first frame, before the browser notices the pointer over the sidebar
    await page.addInitScript(() => document.addEventListener('DOMContentLoaded', () => {
        window.firstFrame = {
            held: document.documentElement.classList.contains('adminlte4-sidebar-hold'),
            width: document.querySelector('.app-sidebar').getBoundingClientRect().width,
        };
    }));
    // the pointer starts at 0,0, over the sidebar, and Chromium sometimes applies :hover there before
    // DOMContentLoaded, so the first page would be open on hover in its first frame. Moved on about:blank, the
    // pointer does not carry over to the first page of the app; from one of its pages to the next, it does.
    await page.goto('/admin/dashboard');
    await page.mouse.move(900, 500);
    await page.goto('/admin/tests/app/post/list');
    const sidebar = page.locator('.app-sidebar');
    const width = async () => (await sidebar.boundingBox()).width;
    await expect.poll(width).toBeLessThan(100);
    const collapsed = await width();
    expect(await page.evaluate(() => window.firstFrame)).toEqual({ held: false, width: collapsed });

    await sidebar.hover({ position: { x: 20, y: 300 } });
    await expect.poll(width).toBeGreaterThan(collapsed + 100);
    const open = await width();
    const link = sidebar.locator('nav a.nav-link:not([href="#"]):not(.active)').filter({ visible: true }).first();
    const target = await link.getAttribute('href');
    await Promise.all([page.waitForURL((url) => url.pathname === new URL(target, baseURL).pathname), link.click()]);

    // open from the first frame, still collapsed for the server: the toggle and its cookie stay as they were
    expect(await page.evaluate(() => window.firstFrame)).toEqual({ held: true, width: open });
    await expect(page.locator('body')).toHaveClass(/sidebar-collapse/);
    expect((await context.cookies()).find((c) => 'vivace_sidebar_hide' === c.name)?.value).toBe('1');

    // the first movement hands over to :hover: leaving the sidebar closes it as before
    await page.mouse.move(900, 500);
    await expect(page.locator('html')).not.toHaveClass(/adminlte4-sidebar-hold/);
    await expect.poll(width).toBe(collapsed);

    // once only: the next page without a click in the sidebar renders it collapsed again
    await page.reload();
    expect(await page.evaluate(() => window.firstFrame)).toEqual({ held: false, width: collapsed });
});

test('layout: the collapsed icon bar is held only after a mouse click while it is open on hover', async ({ page, context, baseURL }) => {
    await context.addCookies([{ name: 'vivace_sidebar_hide', value: '1', url: baseURL }]);
    await page.goto('/admin/tests/app/post/list');
    const sidebar = page.locator('.app-sidebar');
    const link = sidebar.locator('nav a.nav-link:not([href="#"]):not(.active)').filter({ visible: true }).first();
    const held = () => page.evaluate(() => document.documentElement.classList.contains('adminlte4-sidebar-hold'));
    // the page of the link loaded (the state "domcontentloaded" of the page still open would not wait for it)
    const follow = async (action) => {
        const href = await link.getAttribute('href');
        await Promise.all([page.waitForURL((url) => url.pathname === new URL(href, url).pathname), action()]);
    };

    // with the keyboard
    await link.focus();
    await follow(() => page.keyboard.press('Enter'));
    expect(await held()).toBe(false);

    // with the sidebar expanded (not collapsed)
    await page.locator('[data-lte-toggle="sidebar"]').click();
    await expect(page.locator('body')).not.toHaveClass(/sidebar-collapse/);
    await follow(() => link.click());
    expect(await held()).toBe(false);
});

test('list: filters, batch selection with shift range, inline editing', async ({ page }) => {
    await page.goto('/admin/tests/app/post/list');

    await page.locator('#filter-list-' + await page.locator('[id^="filter-list-"]').getAttribute('id').then((id) => id.replace('filter-list-', '')) + ' > button').click();
    await page.locator('.vivace-toggle-filter', { hasText: 'Title' }).first().click();
    await expect(page.locator('.vivace-filters-box')).toBeVisible();

    const boxes = page.locator('td.vivace-ba-list-field-batch input[type="checkbox"]');
    await boxes.nth(1).click();
    await boxes.nth(4).click({ modifiers: ['Shift'] });
    for (const index of [1, 2, 3, 4]) {
        await expect(boxes.nth(index)).toBeChecked();
    }
    await expect(boxes.nth(5)).not.toBeChecked();
    await expect(page.locator('#list_batch_checkbox')).toHaveJSProperty('indeterminate', true);
    await page.locator('#list_batch_checkbox').check();
    await expect(boxes.nth(9)).toBeChecked();

    const cell = page.locator('tbody tr').first().locator('.x-editable');
    await expect(cell).toContainText('no');
    await cell.click();
    await page.locator('.adminlte4-inline-edit-form select').selectOption('1');
    // the buttons named in the texts of the layout (assets/js/lib/label.js)
    await expect(page.locator('.adminlte4-inline-edit-form button[type="submit"]')).toHaveAttribute('aria-label', 'Save');
    await page.locator('.adminlte4-inline-edit-form button[type="submit"]').click();
    await expect(page.locator('tbody tr').first().locator('.x-editable')).toContainText('yes');
});

test('form: append a row to an inline collection and mark one for deletion', async ({ page }) => {
    await page.goto(POST_EDIT);
    await page.getByRole('tab', { name: 'Comments', exact: true }).click();
    const comments = field(page, 'comments');
    await expect(comments.locator('tbody tr')).toHaveCount(2);
    await comments.locator('[data-action="vivace-association#append"]').click();
    await expect(field(page, 'comments').locator('tbody tr')).toHaveCount(3);

    const firstRow = field(page, 'comments').locator('tbody tr').first();
    await firstRow.locator('input[id$="__delete"]').check();
    await expect(firstRow).toHaveClass(/adminlte4-row-deleted/);
    await expect(firstRow.locator('input[id$="_author"]')).not.toHaveAttribute('required', /.*/);
});

test('form: pick an object from the list in a modal', async ({ page }) => {
    await page.goto(POST_EDIT);
    const category = field(page, 'category');
    await category.locator('[data-action="vivace-association#openList"]').click();
    const modal = page.locator('.adminlte4-modal.show');
    await expect(modal.locator('table.vivace-ba-list')).toBeVisible();
    await modal.locator('td[objectid] a', { hasText: 'Events' }).first().click();
    await expect(modal).toHaveCount(0);
    await expect(category.locator('.field-short-description')).toContainText('Events');
});

test.describe(() => {
    // the form with errors is answered with status 400
    test.use({ allowedErrors: [/status of 400/] });

test('form: create an object in a modal, with a list modal stacked on top, then errors', async ({ page }) => {
    await page.goto(POST_EDIT);
    const author = field(page, 'author');
    await author.locator('[data-action="vivace-association#openAdd"]').click();
    const first = page.locator('.adminlte4-modal.show').first();
    await expect(first.locator('form')).toBeVisible();

    // invalid: no name
    await first.locator('input[name$="[email]"]').fill('someone@example.org');
    await first.locator('input[name$="[name]"]').evaluate((input) => input.removeAttribute('required'));
    await first.locator('button[name="btn_create"]').click();
    await expect(first.locator('.adminlte4-violations')).toBeVisible();
    await expect(first.locator('input[name$="[name]"]')).toHaveClass(/is-invalid/);

    // a list modal on top of the form modal
    await first.locator('[data-action="vivace-association#openList"]').click();
    await expect(page.locator('.adminlte4-modal.show')).toHaveCount(2);
    const second = page.locator('.adminlte4-modal.show').nth(1);
    await second.locator('td[objectid] a', { hasText: 'Tutorials' }).first().click();
    await expect(page.locator('.adminlte4-modal.show')).toHaveCount(1);
    await expect(first.locator('.field-short-description')).toContainText('Tutorials');

    await first.locator('input[name$="[name]"]').fill('Margaret Hamilton');
    await first.locator('input[name$="[email]"]').fill('margaret@example.org');
    await first.locator('button[name="btn_create"]').click();
    await expect(page.locator('.adminlte4-modal')).toHaveCount(0);
    await expect(field(page, 'author').locator('select option:checked')).toHaveText('Margaret Hamilton');
    await expect(field(page, 'author').locator('.ts-control')).toContainText('Margaret Hamilton');
});
});

test('form: tags with Tom Select, datepicker, tab with errors after saving', async ({ page }) => {
    await page.goto(POST_EDIT);
    const tags = field(page, 'tags');
    await tags.locator('.ts-control').click();
    await page.locator('.ts-dropdown .option', { hasText: 'php' }).click();
    await expect(tags.locator('select option:checked')).toHaveCount(2);

    await page.getByRole('tab', { name: 'Settings', exact: true }).click();
    await page.locator('[data-td-toggle="datetimepicker"]').click();
    await expect(page.locator('.tempus-dominus-widget.show')).toBeVisible();
    await page.keyboard.press('Escape');

    await page.getByRole('tab', { name: 'Content', exact: true }).click();
    await page.locator('input[name$="[title]"]').evaluate((input) => {
        input.removeAttribute('required');
        input.value = '';
    });
    await page.getByRole('tab', { name: 'Settings', exact: true }).click();
    await page.locator('button[name="btn_update_and_edit"]').click();
    await expect(page.locator('.vivace-ba-field-error-messages')).toBeVisible();
    await expect(page.locator('a[role="tab"].active')).toContainText('Content');
    await expect(page.getByRole('tab', { name: 'Content', exact: true }).locator('.has-errors')).toBeVisible();
});

test.describe('a request of a form field that fails', () => {
    // the browser reports the answer 500 itself
    test.use({ allowedErrors: [/status of 500/] });

    test('the field stays as it was and shows that the request failed', async ({ page }) => {
        const error = (route) => route.fulfill({ status: 500, contentType: 'text/html', body: '<!DOCTYPE html><html><body><h1>Error</h1></body></html>' });
        // as once the session ended: the request goes on to another page (the login page), which answers 200
        const login = (route) => route.fulfill({ status: 302, headers: { location: '/admin/dashboard' } });
        await page.route('**/core/append-form-field-element*', error);
        await page.route('**/tests/app/category/list*', login);
        await page.route('**/core/set-object-field-value*', login);
        await page.goto(POST_EDIT);

        // a new row of an inline table: the error page does not take the field's place
        await page.getByRole('tab', { name: 'Comments', exact: true }).click();
        const comments = field(page, 'comments');
        const rows = await comments.locator('tbody tr').count();
        await comments.locator('[data-action="vivace-association#append"]').click();
        await expect(comments.locator('.adminlte4-request-failed')).toBeVisible();
        await expect(comments.locator('tbody tr')).toHaveCount(rows);

        // the list in a modal: the other page does not take its place
        await page.getByRole('tab', { name: 'Content', exact: true }).click();
        await field(page, 'category').locator('[data-action="vivace-association#openList"]').click();
        await expect(page.locator('.adminlte4-modal.show .adminlte4-request-failed')).toBeVisible();
        await expect(page.locator('.adminlte4-modal.show .app-sidebar')).toHaveCount(0);

        // inline editing in the list: the form stays and says so, it does not close as if it had saved
        await page.goto('/admin/tests/app/post/list');
        await page.locator('tbody tr').first().locator('.x-editable').click();
        await page.locator('.adminlte4-inline-edit-form select').selectOption('1');
        await page.locator('.adminlte4-inline-edit-form button[type="submit"]').click();
        await expect(page.locator('.adminlte4-inline-edit-form .invalid-feedback')).toHaveText('The request failed. Please try again.');
    });
});
