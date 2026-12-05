import { expect, test } from './fixtures.mjs';

/*
 * Filters outside the filter panel (option "adminlte4_position" of a filter): the test app's authors have name, email
 * and category under their columns; the virtual filter "With published posts" stays in the panel and its dropdown.
 */
const LIST = '/admin/tests/app/author/list';

const names = (page) => page.locator('table.vivace-ba-list > tbody > tr > td:nth-child(2)').allTextContents()
    .then((cells) => cells.map((cell) => cell.trim()));
const param = (name, value) => (url) => url.searchParams.get(name) === value;
const row = (page) => page.locator('tr.adminlte4-list-filters');

test('filters under the column headers: Enter and a choice apply them, the sort order stays, each filter clears itself', async ({ page }) => {
    await page.goto(`${LIST}?filter[_sort_by]=email&filter[_sort_order]=DESC`);
    await expect(row(page)).toBeVisible();
    expect(await names(page)).toEqual(['Grace Hopper', 'Alan Turing', 'Ada Lovelace']);

    // Enter submits the filter form, not the batch form around the table
    await row(page).locator('input[name="filter[name][value]"]').fill('Turing');
    await Promise.all([page.waitForURL(param('filter[name][value]', 'Turing')), page.keyboard.press('Enter')]);
    expect(new URL(page.url()).pathname).toBe(LIST);
    expect(new URL(page.url()).searchParams.get('filter[_sort_by]')).toBe('email');
    expect(await names(page)).toEqual(['Alan Turing']);
    await expect(row(page).locator('.adminlte4-list-filter.is-active')).toHaveCount(1);

    // the button of an active filter clears it
    await Promise.all([
        page.waitForURL((url) => !url.searchParams.has('filter[name][value]')),
        row(page).locator('.adminlte4-list-filter.is-active .adminlte4-list-filter-clear').click(),
    ]);
    expect(await names(page)).toEqual(['Grace Hopper', 'Alan Turing', 'Ada Lovelace']);

    // a choice in a select box applies at once
    const category = row(page).locator('select[name="filter[category][value]"]');
    const tutorials = await category.locator('option', { hasText: 'Tutorials' }).getAttribute('value');
    await Promise.all([page.waitForURL(param('filter[category][value]', tutorials)), category.selectOption(tutorials)]);
    expect(await names(page)).toEqual(['Grace Hopper']);
    expect(new URL(page.url()).searchParams.get('filter[_sort_order]')).toBe('DESC');

    // each filter clears itself: no button that resets all of them
    await expect(page.locator('a[href*="filters=reset"]').filter({ visible: true })).toHaveCount(0);
    await Promise.all([
        page.waitForURL((url) => !url.searchParams.get('filter[category][value]')),
        row(page).locator('.adminlte4-list-filter.is-active .adminlte4-list-filter-clear').click(),
    ]);
    expect(await names(page)).toHaveLength(3);
});

test('a filter of the panel goes along with the filters under the column headers', async ({ page }) => {
    await page.goto(`${LIST}?filter[name][value]=a`);
    expect(await names(page)).toEqual(['Ada Lovelace', 'Alan Turing', 'Grace Hopper']);
    await expect(page.locator('.vivace-filters-box')).toBeHidden();

    await page.locator('[id^="filter-list-"] > button').click();
    await page.locator('.vivace-toggle-filter', { hasText: 'With published posts' }).click();
    const panel = page.locator('.vivace-filters-box');
    await expect(panel).toBeVisible();
    await panel.getByLabel('With published posts').selectOption('1');
    await Promise.all([page.waitForURL(param('filter[withPosts][value]', '1')), panel.locator('button[type="submit"]').click()]);

    expect(new URL(page.url()).searchParams.get('filter[name][value]')).toBe('a');
    expect(await names(page)).toEqual(['Ada Lovelace']);
    await expect(row(page).locator('input[name="filter[name][value]"]')).toHaveValue('a');
});

test('a changed text field applies when it is left', async ({ page }) => {
    await page.goto(LIST);
    await row(page).locator('input[name="filter[name][value]"]').fill('Grace');
    await Promise.all([page.waitForURL(param('filter[name][value]', 'Grace')), page.keyboard.press('Tab')]);
    expect(await names(page)).toEqual(['Grace Hopper']);
});

test('an autocomplete and a choice of several values under their columns; the filters stay on the next page', async ({ page }) => {
    const posts = page.locator('table.vivace-ba-list > tbody > tr');
    const dropdown = page.locator('.ts-dropdown').filter({ visible: true });
    const tags = (url) => url.searchParams.getAll('filter[tags][value][]').length;

    // the posts' author: a choice applies at once (eleven posts of Alan Turing, ten a page)
    await page.goto('/admin/tests/app/post/list?filter[_per_page]=10');
    await expect(row(page).locator('[data-controller="vivace-autocomplete"] .ts-control')).not.toHaveCSS('background-image', 'none');
    await row(page).locator('[data-controller="vivace-autocomplete"] .ts-control input').fill('Alan');
    // the dropdown hangs at the body, in the small font of the field
    const fontSize = (locator) => locator.evaluate((element) => getComputedStyle(element).fontSize);
    await expect(dropdown.locator('.option', { hasText: 'Alan Turing' })).toBeVisible();
    expect(await fontSize(dropdown.locator('.option').first())).toBe(await fontSize(row(page).locator('[data-controller="vivace-autocomplete"] .ts-control')));
    await Promise.all([
        page.waitForURL((url) => url.searchParams.has('filter[author][value]')),
        dropdown.locator('.option', { hasText: 'Alan Turing' }).click(),
    ]);
    await expect(posts).toHaveCount(10);
    expect(new URL(page.url()).searchParams.get('filter[_per_page]')).toBe('10');

    // one clear button, in the place of the arrow and right of the value: Tom Select's own would be a second one on
    // hover
    const author = row(page).locator('.adminlte4-list-filter.is-active');
    await expect(author.locator('.ts-control')).toHaveCSS('background-image', 'none');
    await author.locator('.ts-control').hover();
    await expect(author.locator('.clear-button')).toBeHidden();
    const clear = await author.locator('.adminlte4-list-filter-clear').boundingBox();
    const item = await author.locator('.ts-control > .item').boundingBox();
    expect(item.x + item.width).toBeLessThanOrEqual(clear.x);

    await Promise.all([page.waitForURL(param('filter[_page]', '2')), page.locator('.pagination a.page-link', { hasText: /^2$/ }).click()]);
    await expect(posts).toHaveCount(1);
    await expect(row(page).locator('.adminlte4-list-filter.is-active')).toContainText('Alan Turing');

    // tags: each choice applies at once, the list starts again on its first page
    // at the start of the field: in its middle may lie the button of a chosen tag that removes it (with few options
    // there is no search input)
    const tagField = row(page).locator('.adminlte4-list-filter-field', { has: page.locator('select[name="filter[tags][value][]"]') });
    const openTags = () => tagField.locator('.ts-control').click({ position: { x: 3, y: 3 } });
    await openTags();
    await Promise.all([page.waitForURL((url) => 1 === tags(url)), dropdown.locator('.option', { hasText: /^vivace$/ }).click()]);
    expect(new URL(page.url()).searchParams.has('filter[_page]')).toBe(false);
    await expect(posts).toHaveCount(3);
    // each tag removes itself; the button in the place of the arrow clears them all
    await expect(tagField.locator('.ts-wrapper')).toHaveCSS('background-image', 'none');
    await expect(tagField.locator('.ts-control > .item .remove')).toHaveCount(1);
    await expect(tagField.locator('.adminlte4-list-filter-clear')).toBeVisible();

    await openTags();
    await Promise.all([page.waitForURL((url) => 2 === tags(url)), dropdown.locator('.option', { hasText: /^php$/ }).click()]);
    await expect(posts).toHaveCount(5);
    expect(new URL(page.url()).searchParams.has('filter[author][value]')).toBe(true);
});

test('the fields have one height; a chosen value changes neither its field nor the widths of the columns', async ({ page }) => {
    const fields = '.adminlte4-list-filter-field > :is(input:not([type="hidden"]), select:not(.tomselected)), .adminlte4-list-filter-field .ts-wrapper';
    const heights = () => row(page).locator(fields)
        .evaluateAll((boxes) => boxes.map((box) => Math.round(box.getBoundingClientRect().height)));
    const widths = () => page.locator('table.vivace-ba-list > thead > tr.vivace-ba-list-field-header > th')
        .evaluateAll((cells) => cells.map((cell) => Math.round(cell.getBoundingClientRect().width)));

    // name, email, category
    await page.goto(LIST);
    const [height] = await heights();
    expect(await heights()).toEqual([height, height, height]);

    // author (autocomplete), tags (Tom Select), published (select box)
    await page.goto('/admin/tests/app/post/list');
    expect(await heights()).toEqual([height, height, height]);
    const before = await widths();

    // as after a choice, before the list reloads (silent: without the events that apply the filters)
    const author = row(page).locator('[data-controller="vivace-autocomplete"]');
    await author.locator('select').evaluate((select) => {
        select.tomselect.addOption({ id: '1', label: 'A rather long name of an author' });
        select.tomselect.addItem('1', true);
    });
    const tags = row(page).locator('select[name="filter[tags][value][]"]');
    await tags.evaluate((select) => select.tomselect.addItem(Object.keys(select.tomselect.options)[0], true));
    await expect(row(page).locator('.ts-control > .item')).toHaveCount(2);
    expect(await heights()).toEqual([height, height, height]);
    expect(await widths()).toEqual(before);

    // the search input next to the value, with the focus
    await author.locator('.ts-control').click();
    await expect(author.locator('.ts-wrapper')).toHaveClass(/\bfocus\b/);
    expect(await heights()).toEqual([height, height, height]);
    expect(await widths()).toEqual(before);

    // more tags may take more lines, not more width
    await tags.evaluate((select) => select.tomselect.addItems(Object.keys(select.tomselect.options), true));
    await expect(row(page).locator('.ts-control > .item')).toHaveCount(6);
    expect(await widths()).toEqual(before);
});

test('a boolean under its column: yes, no or both; the arrow gives way to the clear button', async ({ page }) => {
    const posts = page.locator('table.vivace-ba-list > tbody > tr');
    const published = () => row(page).locator('select[name="filter[published][value]"]');

    await page.goto('/admin/tests/app/post/list');
    await expect(published()).not.toHaveCSS('background-image', 'none');

    // every third of the 32 posts is published: the 22 others, then the ten
    await Promise.all([page.waitForURL(param('filter[published][value]', '2')), published().selectOption('2')]);
    await expect(posts).toHaveCount(22);
    await expect(published()).toHaveCSS('background-image', 'none');
    const [select, clear] = await Promise.all([published().boundingBox(), row(page).locator('.adminlte4-list-filter.is-active .adminlte4-list-filter-clear').boundingBox()]);
    expect(clear.x + clear.width).toBeLessThanOrEqual(select.x + select.width);
    expect(clear.x).toBeGreaterThan(select.x + select.width - 40);

    await Promise.all([page.waitForURL(param('filter[published][value]', '1')), published().selectOption('1')]);
    await expect(posts).toHaveCount(10);

    await Promise.all([
        page.waitForURL((url) => !url.searchParams.get('filter[published][value]')),
        row(page).locator('.adminlte4-list-filter.is-active .adminlte4-list-filter-clear').click(),
    ]);
    await expect(published()).toHaveValue('');
    await expect(published()).not.toHaveCSS('background-image', 'none');
});

test('a list the browser restores from its back/forward cache after a filter is as before the filter', async ({ page }) => {
    await page.goto(LIST);
    const form = page.locator('.vivace-filter-form');
    const button = form.locator('button[type="submit"]');
    const named = () => form.evaluate((element) => [...element.querySelectorAll('[name]')].map((field) => field.name).join(' '));
    await expect(button).toBeEnabled();
    const before = await named();

    // the form as Vivace's filter controller prepares it for the submit (here held back), then the page shown again
    // from the cache
    await form.evaluate((element) => {
        element.addEventListener('submit', (event) => event.preventDefault());
        element.requestSubmit();
    });
    await expect(button).toBeDisabled();
    expect(await named()).not.toBe(before);
    await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })));

    await expect(button).toBeEnabled();
    expect(await named()).toBe(before);
});
