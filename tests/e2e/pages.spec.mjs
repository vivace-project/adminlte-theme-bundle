import { expect, test } from './fixtures.mjs';

/*
 * Pages with their own scripts: the history loads a revision or a comparison next to the table; the mosaic list
 * mode selects objects for batch actions; the error page offers "back" only after a page of the application.
 */
test('history: a revision and a comparison load next to the revisions', async ({ page }) => {
    await page.goto('/admin/tests/app/page/1/history');
    await expect(page.locator('#revisions tbody tr')).toHaveCount(2);
    await expect(page.locator('#revisions tbody tr.current-revision')).toHaveCount(1);

    await page.locator('a.revision-link').last().click();
    await expect(page.locator('#revision-detail .vivace-ba-view-table')).toContainText('Who we are.');

    await page.locator('a.revision-compare-link').click();
    await expect(page.locator('#revision-detail .history-audit-compare th.diff')).toContainText('Body');
});

test('mosaic: cards are selected for a batch action, also all at once', async ({ page }) => {
    await page.goto('/admin/tests/app/post/list?_list_mode=mosaic');
    const cards = page.locator('.mosaic-box');
    await expect(cards).toHaveCount(25);
    const box = await cards.first().boundingBox();
    expect(box.width).toBeGreaterThan(150);

    await cards.nth(1).locator('input[name="idx[]"]').check();
    await expect(cards.nth(1)).toHaveClass(/vivace-ba-list-row-selected/);
    await page.locator('#list_batch_checkbox').check();
    await expect(page.locator('.mosaic-box.vivace-ba-list-row-selected')).toHaveCount(25);
});

test('mosaic: the picture fills its card whatever its shape', async ({ page }) => {
    // the posts have no picture of their own: the core's default background, 600 x 250, in cards of 4:3
    await page.goto('/admin/tests/app/post/list?_list_mode=mosaic');
    const card = page.locator('.mosaic-box .mosaic-inner-box').first();
    const picture = card.locator('img');
    await expect(picture).toHaveJSProperty('complete', true);

    const [cardBox, pictureBox] = [await card.boundingBox(), await picture.boundingBox()];
    expect(pictureBox.width).toBeCloseTo(cardBox.width, 0);
    expect(pictureBox.height).toBeCloseTo(cardBox.height, 0);
});

test('dashboard: the audit log opens a revision, "add" asks for the subclass', async ({ page }) => {
    await page.goto('/admin/dashboard');
    await expect(page.locator('.small-box')).toHaveCount(4);
    const audit = page.locator('.accordion');
    await expect(audit.locator('.accordion-collapse.show')).toHaveCount(1);
    await audit.locator('.accordion-button').nth(1).click();
    await expect(audit.locator('.accordion-collapse').nth(1)).toHaveClass(/show/);
    await expect(audit.locator('.accordion-collapse').first()).not.toHaveClass(/show/);
    await expect(page.locator('.card-title', { hasText: 'Audit log' })).toBeVisible();

    const media = page.locator('tr', { has: page.locator('td.vivace-ba-list-label', { hasText: 'Media' }) });
    await media.locator('.dropdown-toggle').click();
    await media.locator('.dropdown-menu a', { hasText: 'video' }).click();
    await expect(page).toHaveURL(/media\/create\?.*subclass=video/);
    await expect(page.locator('input[name$="[duration]"]')).toBeVisible();
});

test('sidebar: the current page stands out from its group and from other open groups', async ({ page }) => {
    await page.goto('/admin/tests/app/post/list');
    const menu = page.locator('.app-sidebar .sidebar-menu');
    const background = (locator) => locator.evaluate((element) => getComputedStyle(element).backgroundColor);
    const current = menu.locator('.nav-link[aria-current="page"]');
    await expect(current).toHaveText(/Posts/);
    const group = menu.locator('.nav-item.menu-open > .nav-link.active');
    await expect(group).toHaveText(/Blog/);

    // another group, opened by hand
    await menu.locator('.nav-item > .nav-link', { hasText: 'Taxonomy' }).click();
    const other = menu.locator('.nav-item.menu-open > .nav-link', { hasText: 'Taxonomy' });
    await expect(other).toBeVisible();
    await page.mouse.move(1000, 600);

    const [currentBackground, groupBackground, otherBackground] = await Promise.all([background(current), background(group), background(other)]);
    expect(otherBackground).toBe('rgba(0, 0, 0, 0)');
    expect(groupBackground).not.toBe('rgba(0, 0, 0, 0)');
    expect(currentBackground).not.toBe(groupBackground);
    expect(currentBackground).toBe(await page.evaluate(() => {
        const probe = document.createElement('div');
        probe.style.backgroundColor = 'var(--bs-primary)';
        document.body.append(probe);
        const color = getComputedStyle(probe).backgroundColor;
        probe.remove();

        return color;
    }));
});

test('sidebar: groups the user leaves open stay open on the next page', async ({ page, context }) => {
    await page.goto('/admin/tests/app/post/list');
    const group = (name) => page.locator('.sidebar-menu > .nav-item', { has: page.locator(':scope > .nav-link', { hasText: name }) });
    await expect(group('Taxonomy')).not.toHaveClass(/menu-open/);

    await group('Taxonomy').locator(':scope > .nav-link').click();
    await expect(group('Taxonomy')).toHaveClass(/menu-open/);
    await expect.poll(async () => (await context.cookies()).find((cookie) => 'vivace_sidebar_open' === cookie.name)?.value).toContain('taxonomy');

    await page.goto('/admin/dashboard');
    // rendered open by the server
    await expect(group('Taxonomy')).toHaveClass(/menu-open/);
    await expect(group('Taxonomy').locator('.nav-treeview')).toBeVisible();

    await group('Taxonomy').locator(':scope > .nav-link').click();
    await expect(group('Taxonomy')).not.toHaveClass(/menu-open/);
    // the cookie follows the event of the treeview
    await expect.poll(async () => (await context.cookies()).find((cookie) => 'vivace_sidebar_open' === cookie.name)?.value ?? '').not.toContain('taxonomy');
    await page.reload();
    await expect(group('Taxonomy')).not.toHaveClass(/menu-open/);
});

test('sidebar: the group of the current page stays closed when the user closes it', async ({ page, context }) => {
    await page.goto('/admin/tests/app/post/list');
    const group = (name) => page.locator('.sidebar-menu > .nav-item', { has: page.locator(':scope > .nav-link', { hasText: name }) });
    const closed = async () => (await context.cookies()).find((cookie) => 'vivace_sidebar_closed' === cookie.name)?.value ?? '';
    // open by itself: it contains the current page
    await expect(group('Blog')).toHaveClass(/menu-open/);

    await group('Blog').locator(':scope > .nav-link').click();
    await expect(group('Blog')).not.toHaveClass(/menu-open/);
    await expect.poll(closed).toContain('blog');
    await page.reload();
    await expect(group('Blog')).not.toHaveClass(/menu-open/);

    // opened again, it is the group of the current page as before
    await group('Blog').locator(':scope > .nav-link').click();
    await expect(group('Blog')).toHaveClass(/menu-open/);
    await expect.poll(closed).not.toContain('blog');
    await page.reload();
    await expect(group('Blog')).toHaveClass(/menu-open/);
});

test('add menu: groups in their order, in columns, subclasses below their admin', async ({ page }) => {
    await page.goto('/admin/dashboard');
    await page.locator('.app-header a:has(> .fa-plus-square)').click();
    const menu = page.locator('.adminlte4-dropdown-add.show');
    await expect(menu).toBeVisible();
    expect((await menu.locator('.dropdown-header').allTextContents()).map((text) => text.trim())).toEqual(['Blog', 'Taxonomy', 'Content']);
    const columns = menu.locator('.adminlte4-dropdown-add-column');
    await expect(columns).toHaveCount(2);
    const [first, second] = [await columns.nth(0).boundingBox(), await columns.nth(1).boundingBox()];
    expect(second.x).toBeGreaterThan(first.x + first.width - 1);
    await expect(menu.locator('.dropdown-item-text', { hasText: 'Media' })).toBeVisible();
    await expect(menu.locator('a.dropdown-item.ps-4', { hasText: 'video' })).toHaveAttribute('href', /subclass=video/);
});

test('form: the actions stick to the bottom of the window while a long form scrolls', async ({ page }) => {
    // wider than the breakpoint lg, where AdminLTE's fixed layout makes .app-main a scroll container
    await page.setViewportSize({ width: 1280, height: 500 });
    await page.goto('/admin/tests/app/post/1/edit');
    expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeGreaterThan(700);

    const actions = page.locator('.vivace-ba-form-actions');
    await expect(actions).toBeInViewport();
    const box = await actions.boundingBox();
    expect(box.y + box.height).toBeLessThanOrEqual(500.5);
});

test('list: sortable columns show it, the sorted column shows the direction', async ({ page }) => {
    await page.goto('/admin/tests/app/post/list');
    const icon = (header) => header.locator('a').evaluate((link) => {
        const style = getComputedStyle(link, '::after');

        return { content: style.content, color: style.color };
    });
    const title = page.locator('th', { hasText: 'Title' });
    const category = page.locator('th', { hasText: 'Category' });
    // sortable, not sorted: the neutral icon; not sortable: none
    expect((await icon(title)).content).toBe('"\uf0dc"');
    await expect(category.locator('a')).toHaveCount(0);

    await title.locator('a').click();
    await expect(page.locator('th[aria-sort="ascending"]')).toHaveText(/Title/);
    const ascending = await icon(page.locator('th', { hasText: 'Title' }));
    expect(ascending.content).toBe('"\uf0d8"');
    const primary = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--bs-primary-rgb').trim());
    expect(ascending.color).toBe(`rgb(${primary.split(',').map((part) => part.trim()).join(', ')})`);

    await page.locator('th', { hasText: 'Title' }).locator('a').click();
    await expect(page.locator('th[aria-sort="descending"]')).toHaveText(/Title/);
    expect((await icon(page.locator('th', { hasText: 'Title' }))).content).toBe('"\uf0d7"');
    // the other sortable columns keep the neutral icon
    expect((await icon(page.locator('th', { hasText: 'Published At' }))).content).toBe('"\uf0dc"');
});

test(`header: the theme's fullscreen toggle (AdminLTE plugin) between the project's entries and the color mode`, async ({ page }) => {
    await page.goto('/admin/dashboard');
    const order = await page.locator('.app-header .navbar-nav.ms-auto > li').evaluateAll((items) => items.map((item) => {
        if (item.querySelector('.adminlte4-test-help')) return 'project';
        if (item.querySelector('[data-lte-toggle="fullscreen"]')) return 'fullscreen';
        if (item.matches('[data-controller~="adminlte4-color-mode"]') || item.querySelector('[data-controller~="adminlte4-color-mode"]')) return 'color mode';
        return null;
    }).filter(Boolean));
    expect(order).toEqual(['project', 'fullscreen', 'color mode']);

    const toggle = page.locator('.app-header [data-lte-toggle="fullscreen"]');
    await expect(toggle.locator('[data-lte-icon="maximize"]')).toBeVisible();
    await expect(toggle.locator('[data-lte-icon="minimize"]')).toBeHidden();

    await toggle.click();
    await expect.poll(() => page.evaluate(() => null !== document.fullscreenElement)).toBe(true);
    await expect(toggle.locator('[data-lte-icon="minimize"]')).toBeVisible();
    await expect(toggle.locator('[data-lte-icon="maximize"]')).toBeHidden();

    await toggle.click();
    await expect.poll(() => page.evaluate(() => null === document.fullscreenElement)).toBe(true);
    await expect(toggle.locator('[data-lte-icon="maximize"]')).toBeVisible();
});

test.describe('error page', () => {
    // the browser reports the answer 404 of the page itself
    test.use({ allowedErrors: [/status of 404/] });

    test('"back" only after a page of the application and back to it, the start page always', async ({ page }) => {
        const back = page.locator('main button[data-controller="adminlte4-back"]');
        const home = page.locator('main a.btn-primary');

        // opened directly (a bookmark, a mail): no page to go back to
        await page.goto('/_error/404');
        await expect(page.locator('main h1')).toHaveText('Page not found');
        await expect(back).toBeAttached();
        await expect(back).toBeHidden();
        await expect(home).toHaveText('Go to the start page');
        await expect(home).toHaveAttribute('href', '/admin/dashboard');

        // reached from a page of the application
        await page.goto('/admin/dashboard');
        await page.evaluate(() => window.location.assign('/_error/404'));
        await page.waitForURL('**/_error/404');
        await expect(back).toBeVisible();
        await back.click();
        await expect(page).toHaveURL(/\/admin\/dashboard$/);
    });
});

test.describe('a page without the meta tags of Vivace (e.g. a project\'s own layout)', () => {
    // only vivace-confirm-exit needs them; it reports that it cannot load. One pattern: test.use() takes an array of
    // two values as [value, options].
    test.use({ allowedErrors: [/status of 404|Error loading controller "vivace-confirm-exit"/] });

    test('the other controllers and the globals for other scripts still work', async ({ page }) => {
        await page.route('**/_error/404', async (route) => {
            const response = await route.fetch();
            const body = (await response.text()).replace(/<meta name="vivace-(config|translations)"[^>]*>/g, '');
            await route.fulfill({ response, body });
        });

        await page.goto('/admin/dashboard');
        await page.evaluate(() => window.location.assign('/_error/404'));
        await page.waitForURL('**/_error/404');
        expect(await page.locator('meta[name="vivace-config"]').count()).toBe(0);
        await expect(page.locator('main button[data-controller="adminlte4-back"]')).toBeVisible();
        expect(await page.evaluate(() => typeof window.stimulus?.Controller)).toBe('function');
        expect(await page.evaluate(() => typeof window.vivaceApplication?.register)).toBe('function');
    });
});
