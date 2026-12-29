import { execFileSync } from 'node:child_process';
import { expect, field, test } from './fixtures.mjs';

/*
 * Form widgets of the page admin: autocomplete, choice field mask, sortable choices and collections, inline tabs,
 * one-to-one and inline many-to-many. Every test starts from the fixtures.
 */
const PAGE_EDIT = '/admin/tests/app/page/1/edit';

const loadFixtures = () => execFileSync('php', ['tests/App/bin/console', 'app:fixtures', '--no-interaction'], {
    stdio: 'ignore',
    env: { ...process.env, APP_ENV: 'e2e' },
});

// the row of a field of the page form itself, not of a nested form (the form's name is the prefix of the title's id)
const row = (page, suffix) => page.locator(
    `xpath=//*[@id=concat("vivace-ba-field-container-", substring-before(//input[substring(@id, string-length(@id) - 5) = "_title"]/@id, "_title"), "_${suffix}")]`,
);

const tab = (page, name) => page.getByRole('tab', { name, exact: true });

// the open dropdown of Tom Select (it hangs at the body)
const dropdown = (page) => page.locator('.ts-dropdown').filter({ visible: true });

const values = (items) => items.evaluateAll((elements) => elements.map((element) => element.dataset.value));

async function save(page) {
    await page.locator('button[name="btn_update_and_edit"]').click();
    await expect(page.locator('.alert-success')).toBeVisible();
}

test.beforeEach(() => loadFixtures());
test.afterAll(() => loadFixtures());

test('autocomplete: a hint before the minimum length, search, pick and save', async ({ page }) => {
    await page.goto(PAGE_EDIT);
    const reviewer = page.locator('[id$="_reviewer_autocomplete"]');
    const hidden = page.locator('[id$="_reviewer_hidden_inputs_wrap"] input');
    await expect(reviewer.locator('.ts-control')).toContainText('Ada Lovelace');
    await expect(hidden).toHaveValue('1');

    await reviewer.locator('.ts-control').click();
    await reviewer.locator('.ts-control input').fill('');
    await expect(dropdown(page)).toContainText('Please enter 1 or more characters');
    await reviewer.locator('.ts-control input').fill('Gra');
    await dropdown(page).locator('.option', { hasText: 'Grace Hopper' }).click();
    await expect(hidden).toHaveValue('3');

    await save(page);
    await expect(page.locator('[id$="_reviewer_autocomplete"] .ts-control')).toContainText('Grace Hopper');
});

test('autocomplete: several values, the next page while scrolling', async ({ page }) => {
    await page.goto(PAGE_EDIT);
    const related = page.locator('[id$="_related_autocomplete"]');
    const hidden = page.locator('[id$="_related_hidden_inputs_wrap"] input');
    await expect(hidden).toHaveCount(2);

    await related.locator('.ts-control input').fill('Post number');
    const options = dropdown(page).locator('.option');
    await expect(options.first()).toBeVisible();
    // five items a page; the selected ones are not offered again, so the next page loads by itself or on scrolling
    await dropdown(page).locator('.ts-dropdown-content').evaluate((element) => {
        element.scrollTop = element.scrollHeight;
    });
    await expect.poll(() => options.count()).toBeGreaterThan(5);

    await dropdown(page).locator('.option', { hasText: /^Post number 4$/ }).click();
    await expect(hidden).toHaveCount(3);
    expect(await hidden.evaluateAll((inputs) => inputs.map((input) => input.value))).toEqual(['1', '2', '4']);
    expect(await hidden.first().getAttribute('name')).toMatch(/\[related\]\[\]$/);
});

test('autocomplete: an object created in the modal is selected', async ({ page }) => {
    await page.goto(PAGE_EDIT);
    await page.locator('[id^="field_actions_"][id$="_reviewer"] [data-action="vivace-association#openAdd"]').click();
    const modal = page.locator('.adminlte4-modal.show');
    await modal.locator('input[name$="[name]"]').fill('Margaret Hamilton');
    await modal.locator('input[name$="[email]"]').fill('margaret@example.org');
    await modal.locator('button[name="btn_create"]').click();
    await expect(page.locator('.adminlte4-modal')).toHaveCount(0);

    await expect(page.locator('[id$="_reviewer_autocomplete"] .ts-control')).toContainText('Margaret Hamilton');
    await expect(page.locator('[id$="_reviewer_hidden_inputs_wrap"] input')).toHaveValue('4');
});

test('choice field mask: shows the mapped fields, only they are required', async ({ page }) => {
    await page.goto(PAGE_EDIT);
    await expect(row(page, 'body')).toBeVisible();
    await expect(row(page, 'url')).toBeHidden();
    await expect(row(page, 'url').locator('input')).not.toHaveAttribute('required', /.*/);

    await row(page, 'format').locator('.ts-control').click();
    await page.locator('.ts-dropdown .option', { hasText: 'Link' }).click();
    await expect(row(page, 'body')).toBeHidden();
    await expect(row(page, 'url')).toBeVisible();
    await expect(row(page, 'url').locator('input')).toHaveJSProperty('required', true);
});

test('sortable choice: the order set by drag and drop is saved', async ({ page }) => {
    await page.goto(PAGE_EDIT);
    const items = row(page, 'sections').locator('.ts-control .item');
    expect(await values(items)).toEqual(['intro', 'gallery', 'footer']);

    await items.nth(2).dragTo(items.nth(0), { targetPosition: { x: 2, y: 5 } });
    expect(await values(items)).toEqual(['footer', 'intro', 'gallery']);

    await save(page);
    expect(await values(row(page, 'sections').locator('.ts-control .item'))).toEqual(['footer', 'intro', 'gallery']);
});

test('inline tabs: sortable with the keyboard, positions saved', async ({ page }) => {
    await page.goto(PAGE_EDIT);
    await tab(page, 'Links').click();
    const items = field(page, 'links').locator('.adminlte4-inline-item');
    const labels = () => items.locator('input[name$="[label]"]').evaluateAll((inputs) => inputs.map((input) => input.value));
    const positions = () => items.locator('input[name$="[position]"]').evaluateAll((inputs) => inputs.map((input) => input.value));
    expect(await labels()).toEqual(['Home', 'Documentation', 'Contact']);

    const handle = items.nth(2).locator('.vivace-ba-sortable-handler');
    await handle.focus();
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('ArrowUp');
    expect(await labels()).toEqual(['Contact', 'Home', 'Documentation']);
    expect(await positions()).toEqual(['1', '2', '3']);
    await expect(items.nth(0).locator('.vivace-ba-sortable-handler')).toBeFocused();

    await save(page);
    await tab(page, 'Links').click();
    expect(await labels()).toEqual(['Contact', 'Home', 'Documentation']);
});

test('sortable table: rows moved by drag and drop get new positions', async ({ page }) => {
    await page.goto('/admin/tests/app/post/1/edit');
    await tab(page, 'Comments').click();
    const rows = field(page, 'comments').locator('tbody tr');
    const authors = () => rows.locator('input[name$="[author]"]').evaluateAll((inputs) => inputs.map((input) => input.value));
    expect(await authors()).toEqual(['Reader 1', 'Reader 2']);
    await expect(rows.first().locator('input[name$="[position]"]')).toBeHidden();

    await rows.nth(1).locator('.vivace-ba-sortable-handler').dragTo(rows.nth(0).locator('.vivace-ba-sortable-handler'));
    expect(await authors()).toEqual(['Reader 2', 'Reader 1']);
    expect(await rows.locator('input[name$="[position]"]').evaluateAll((inputs) => inputs.map((input) => input.value))).toEqual(['1', '2']);

    // a new row is numbered as well
    await field(page, 'comments').locator('[data-action="vivace-association#append"]').click();
    await expect(field(page, 'comments').locator('tbody tr')).toHaveCount(3);
    expect(await field(page, 'comments').locator('tbody tr input[name$="[position]"]').evaluateAll((inputs) => inputs.map((input) => input.value))).toEqual(['1', '2', '3']);
});

test('sortable table: a changed select keeps its choice when its row moves', async ({ page }) => {
    await page.goto('/admin/tests/app/post/1/edit');
    await tab(page, 'Comments').click();
    const rows = field(page, 'comments').locator('tbody tr');
    const visibility = (index) => rows.nth(index).locator('select[name$="[visibility]"]');
    await expect(visibility(1)).toHaveValue('public');

    // the second comment internal only (Tom Select), then its row on top: Stimulus connects the moved select again
    await rows.nth(1).locator('.ts-control').click();
    await dropdown(page).locator('.option', { hasText: 'Internal only' }).click();
    await expect(visibility(1)).toHaveValue('internal');
    await rows.nth(1).locator('.vivace-ba-sortable-handler').dragTo(rows.nth(0).locator('.vivace-ba-sortable-handler'));
    await expect(rows.nth(0).locator('input[name$="[author]"]')).toHaveValue('Reader 2');
    await expect(visibility(0)).toHaveValue('internal');
    await expect(rows.nth(0).locator('.ts-control .item')).toHaveText('Internal only');

    // with the arrow keys as well
    await rows.nth(0).locator('.vivace-ba-sortable-handler').press('ArrowDown');
    await expect(visibility(1)).toHaveValue('internal');
    await rows.nth(1).locator('.vivace-ba-sortable-handler').press('ArrowUp');

    await save(page);
    await tab(page, 'Comments').click();
    await expect(rows.nth(0).locator('input[name$="[author]"]')).toHaveValue('Reader 2');
    await expect(visibility(0)).toHaveValue('internal');
});

test('inline tabs: a new item, errors marked on its tab', async ({ page }) => {
    await page.goto(PAGE_EDIT);
    await tab(page, 'Links').click();
    await field(page, 'links').locator('[data-action="vivace-association#append"]').click();
    const items = field(page, 'links').locator('.adminlte4-inline-item');
    await expect(items).toHaveCount(4);
    await items.nth(3).locator('[data-bs-toggle="tab"]', { hasText: 'Details' }).click();
    await expect(items.nth(3).locator('input[name$="[note]"]')).toBeVisible();

    // send it empty, past the browser's validation
    await page.locator('form [required]').evaluateAll((inputs) => inputs.forEach((input) => input.removeAttribute('required')));
    await page.locator('button[name="btn_update_and_edit"]').click();
    const invalid = page.locator('.adminlte4-inline-item.border-danger');
    await expect(invalid).toHaveCount(1);
    await expect(invalid.locator('.nav-link.active.text-danger')).toContainText('Link');
    await expect(invalid.locator('input[name$="[label]"]')).toBeVisible();
});

test('one-to-one inline and with a list, many-to-many inline', async ({ page }) => {
    await page.goto(PAGE_EDIT);
    await tab(page, 'More').click();
    await expect(page.locator('input[name$="[seo][metaTitle]"]')).toHaveValue('About us | Example');

    await tab(page, 'Content').click();
    const featured = field(page, 'featuredTag');
    await expect(featured.locator('.field-short-description')).toContainText('symfony');
    await featured.locator('[data-action="vivace-association#openList"]').click();
    const modal = page.locator('.adminlte4-modal.show');
    await modal.locator('td[objectid] a', { hasText: 'php' }).first().click();
    await expect(modal).toHaveCount(0);
    await expect(featured.locator('.field-short-description')).toContainText('php');

    await tab(page, 'More').click();
    const labels = field(page, 'labels');
    await expect(labels.locator('.adminlte4-inline-item')).toHaveCount(1);
    await labels.locator('[data-action="vivace-association#append"]').click();
    await expect(field(page, 'labels').locator('.adminlte4-inline-item')).toHaveCount(2);
    const first = field(page, 'labels').locator('.adminlte4-inline-item').first();
    await first.locator('input[id$="__delete"]').check();
    await expect(first).toHaveClass(/adminlte4-row-deleted/);
});

test('autocomplete filter: the list shows the pages of the chosen reviewer', async ({ page }) => {
    await page.goto('/admin/tests/app/page/list');
    await expect(page.locator('table.vivace-ba-list tbody tr')).toHaveCount(2);
    const filters = page.locator('button.dropdown-toggle', { hasText: 'Filters' });
    await filters.click();
    await page.locator('.vivace-toggle-filter', { hasText: 'Reviewer' }).click();
    // the dropdown stays open for more filters
    await filters.click();
    const reviewer = page.locator('.vivace-filters-box [id$="_autocomplete"]');
    await reviewer.locator('.ts-control input').fill('Ada');
    await dropdown(page).locator('.option', { hasText: 'Ada Lovelace' }).click();
    await page.locator('.vivace-filters-box button[type="submit"]').click();
    await expect(page.locator('table.vivace-ba-list tbody tr')).toHaveCount(1);
    await expect(page.locator('table.vivace-ba-list tbody')).toContainText('About us');
});

test('checkbox filter: each choice has its label, the checked ones filter the list', async ({ page }) => {
    await page.goto('/admin/tests/app/page/list');
    await expect(page.locator('table.vivace-ba-list tbody tr')).toHaveCount(2);
    const filters = page.locator('button.dropdown-toggle', { hasText: 'Filters' });
    await filters.click();
    await page.locator('.vivace-toggle-filter', { hasText: 'Format' }).click();
    await filters.click();
    const panel = page.locator('.vivace-filters-box');
    await panel.getByLabel('Link', { exact: true }).check();
    await panel.locator('button[type="submit"]').click();
    await expect(page.locator('table.vivace-ba-list tbody tr')).toHaveCount(1);
    await expect(page.locator('table.vivace-ba-list tbody')).toContainText('External documentation');
    await expect(panel.getByLabel('Link', { exact: true })).toBeChecked();
    await expect(panel.getByLabel('Text', { exact: true })).not.toBeChecked();
});

test('inline table with fixed column widths: a select stays inside its narrow column', async ({ page }) => {
    await page.setViewportSize({ width: 1100, height: 800 });
    await page.goto('/admin/tests/app/post/1/edit');
    await tab(page, 'Comments').click();
    const cell = field(page, 'comments').locator('tbody tr').first().locator('td[class*="-visibility"]');
    const select = cell.locator('.ts-wrapper');
    await expect(select).toBeVisible();
    const [cellBox, selectBox] = [await cell.boundingBox(), await select.boundingBox()];
    expect(selectBox.x + selectBox.width).toBeLessThanOrEqual(cellBox.x + cellBox.width + 0.5);
    await expect(select.locator('.item')).toHaveText('Public');
});

test('select of fixed values: no typing in the field, a search in the dropdown of a long list', async ({ page }) => {
    await page.goto(PAGE_EDIT);
    // two formats, five sections: no search at all
    await expect(row(page, 'format').locator('.ts-control input')).toHaveCount(0);
    await expect(row(page, 'sections').locator('.ts-control input')).toHaveCount(0);

    // from the number of options given by data-vivace-select2-minimum-results-for-search on, the dropdown searches
    // (in the field only the placeholder, which takes no focus)
    await page.goto('/admin/tests/app/post/1/edit');
    const author = field(page, 'author');
    await expect(author.locator('.ts-control input:not(.items-placeholder)')).toHaveCount(0);
    await author.locator('.ts-control').click();
    const search = dropdown(page).locator('.dropdown-input');
    await expect(search).toBeFocused();
    await search.fill('Grace');
    await expect(dropdown(page).locator('.option')).toHaveText(['Grace Hopper']);
});

test('autocomplete: a field of one value shows its placeholder only while empty, one of several values also next to its choices', async ({ page }) => {
    await page.goto(PAGE_EDIT);
    // Tom Select moves the text field with the placeholder out of sight (class input-hidden of its wrapper)
    const inputHidden = (locator) => locator.evaluate((element) => (element.closest('.ts-wrapper') ?? element.querySelector('.ts-wrapper')).classList.contains('input-hidden'));
    const reviewer = page.locator('[id$="_reviewer_autocomplete"]');
    const related = page.locator('[id$="_related_autocomplete"]');
    await expect(reviewer.locator('.ts-control')).toContainText('Ada Lovelace');
    await expect(related.locator('.ts-control .item')).toHaveCount(2);

    // next to the choice it would be cut off or take a second line
    await expect.poll(() => inputHidden(reviewer)).toBe(true);
    await expect.poll(() => inputHidden(related)).toBe(false);
});

test('multiple select of fixed values in a narrow column: one line, no text field that wraps', async ({ page }) => {
    await page.setViewportSize({ width: 800, height: 900 });
    await page.goto('/admin/tests/app/post/1/edit');
    const tags = row(page, 'tags');
    await expect(tags.locator('.ts-control .item')).not.toHaveCount(0);
    await expect(tags.locator('.ts-control input')).toHaveCount(0);
    const [control, single] = await Promise.all([
        tags.locator('.ts-control').boundingBox(),
        field(page, 'author').locator('.ts-control').boundingBox(),
    ]);
    expect(control.height).toBeLessThanOrEqual(single.height + 1);
});

test('inline table in a scrolling container: the dropdown hangs at the body and is not cut off', async ({ page }) => {
    await page.goto('/admin/tests/app/post/1/edit');
    await tab(page, 'Comments').click();
    const cell = field(page, 'comments').locator('tbody tr').last().locator('td[class$="-visibility"]');
    await cell.locator('.ts-control').click();
    const open = dropdown(page);
    await expect(open.locator('.option', { hasText: 'Internal only' })).toBeVisible();
    expect(await open.evaluate((element) => element.parentElement === document.body)).toBe(true);
    // right below the field (Bootstrap's gap of .25rem)
    const [control, list] = await Promise.all([cell.locator('.ts-control').boundingBox(), open.boundingBox()]);
    expect(Math.abs(list.y - (control.y + control.height))).toBeLessThanOrEqual(5);
    expect(Math.abs(list.x - control.x)).toBeLessThan(1);
});

test('dark color mode: the options of the dropdown and the selected items read light on dark', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/admin/tests/app/post/1/edit');
    await expect(page.locator('html')).toHaveAttribute('data-bs-theme', 'dark');
    const luminance = (locator, property) => locator.evaluate((element, name) => {
        const [r, g, b] = getComputedStyle(element)[name].match(/[\d.]+/g).map(Number);
        return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
    }, property);

    const item = row(page, 'tags').locator('.ts-control .item').first();
    expect(await luminance(item, 'color')).toBeGreaterThan(0.6);
    expect(await luminance(item, 'backgroundColor')).toBeLessThan(0.4);

    await field(page, 'author').locator('.ts-control').click();
    const option = dropdown(page).locator('.option').first();
    await expect(option).toBeVisible();
    expect(await luminance(option, 'color')).toBeGreaterThan(0.6);
    expect(await luminance(dropdown(page), 'backgroundColor')).toBeLessThan(0.4);
});
