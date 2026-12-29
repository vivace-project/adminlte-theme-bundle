import { expect, test } from './fixtures.mjs';

/*
 * A filter of several values with a default, the tag "symfony" of six of the 32 posts: Vivace's filter controller
 * leaves it out of the request while it is unchanged, and sends it empty once every value is deselected, so that the
 * default does not come back. As a select box (Tom Select) and as checkboxes, in the filter panel.
 */
const variants = [
    ['select box', '/admin/post-with-default-tags-as-select/list', (panel) => panel.locator('select[name="filter[tags][value][]"]').evaluate((select) => select.tomselect.clear())],
    ['checkboxes', '/admin/post-with-default-tags-as-checkboxes/list', (panel) => panel.locator('input[name="filter[tags][value][]"][value="1"]').uncheck()],
];

const results = (page, count) => page.getByText(`${count} results`, { exact: false });
const panel = (page) => page.locator('.vivace-filters-box');

async function filter(page) {
    await Promise.all([
        page.waitForURL((url) => '' !== url.search),
        panel(page).locator('button[type="submit"]').click(),
    ]);
}

for (const [variant, list, deselect] of variants) {
    test(`a default of several values applies until it is deselected, as ${variant}`, async ({ page }) => {
        await page.goto(list);
        await expect(results(page, 6)).toBeVisible();

        await deselect(panel(page));
        await filter(page);

        expect(new URL(page.url()).searchParams.get('filter[tags][value]')).toBe('');
        await expect(results(page, 32)).toBeVisible();
    });

    test(`an unchanged default of several values is not sent, as ${variant}`, async ({ page }) => {
        await page.goto(list);

        await filter(page);

        expect([...new URL(page.url()).searchParams.keys()].filter((name) => name.includes('tags'))).toEqual([]);
        await expect(results(page, 6)).toBeVisible();
    });
}
