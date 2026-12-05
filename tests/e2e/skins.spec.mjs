import { expect, test } from './fixtures.mjs';

/*
 * A skin in the browser (server of playwright.config.mjs with an own skin): header and sidebar in palette colors of
 * AdminLTE (adminlte-colors.css), the primary an own color with a value per color mode (stylesheet of the bundle's
 * route).
 */
const SKIN = `http://127.0.0.1:${process.env.E2E_SKIN_PORT ?? '8776'}`;

const background = (locator) => locator.evaluate((element) => getComputedStyle(element).backgroundColor);

test('own skin: palette colors on header and sidebar, own color as primary', async ({ page }) => {
    await page.goto(`${SKIN}/admin/tests/app/post/list`);
    await expect(page.locator('html')).toHaveAttribute('data-lte-primary', 'brand');

    // sky and navy of AdminLTE's palette, both dark regions (white text)
    await expect(page.locator('.app-header')).toHaveAttribute('data-bs-theme', 'dark');
    expect(await background(page.locator('.app-header'))).toBe('rgb(18, 124, 175)');
    expect(await background(page.locator('.app-sidebar'))).toBe('rgb(29, 45, 76)');

    // the own color on Bootstrap's primary button (rewired by the palette sheet)
    const create = page.locator('.btn-primary').first();
    if (await create.count() === 0) {
        await page.goto(`${SKIN}/admin/tests/app/post/1/edit`);
    }
    expect(await background(page.locator('.btn-primary').first())).toBe('rgb(15, 118, 110)');
});

test('colored sidebar: the current page stands out from the sidebar', async ({ page }) => {
    await page.goto(`${SKIN}/admin/tests/app/post/list`);
    const current = page.locator('.app-sidebar .nav-link.active[aria-current="page"]');
    await expect(current).toBeVisible();
    expect(await background(current)).not.toBe(await background(page.locator('.app-sidebar')));
    expect(await background(current)).not.toBe('rgba(0, 0, 0, 0)');
});

test('dark color mode: header and sidebar keep their colors, the primary takes its dark value', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto(`${SKIN}/admin/tests/app/post/1/edit`);
    await expect(page.locator('html')).toHaveAttribute('data-bs-theme', 'dark');
    expect(await background(page.locator('.app-header'))).toBe('rgb(18, 124, 175)');
    expect(await background(page.locator('.app-sidebar'))).toBe('rgb(29, 45, 76)');
    expect(await background(page.locator('.btn-primary').first())).toBe('rgb(11, 93, 85)');
});

test('breadcrumb in the header bar: colors of the bar, title and actions on one line, hidden on narrow screens', async ({ page }) => {
    await page.goto(`${SKIN}/admin/tests/app/post/2/edit`);
    const breadcrumb = page.locator('.app-header .breadcrumb');
    await expect(breadcrumb).toBeVisible();
    await expect(page.locator('.app-content-header .breadcrumb')).toHaveCount(0);

    // on the sky header (data-bs-theme dark) the links take the bar's light color, not the link color
    const color = await breadcrumb.locator('a').first().evaluate((element) => getComputedStyle(element).color);
    expect(color).toMatch(/^rgba?\(255, 255, 255/);

    // the title and the toolbar (tab menu, actions) share one line
    const [title, toolbar] = await Promise.all([
        page.locator('.adminlte4-page-title').boundingBox(),
        page.locator('.adminlte4-toolbar').boundingBox(),
    ]);
    expect(toolbar.y).toBeLessThan(title.y + title.height);

    await page.setViewportSize({ width: 600, height: 900 });
    await expect(breadcrumb).toBeHidden();
});
