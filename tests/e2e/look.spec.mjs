import { expect, test } from './fixtures.mjs';

/*
 * The theme's look on Bootstrap's and AdminLTE's variables (assets/scss/app.scss): tables without stripes and with a
 * quiet header row, bold form labels, a narrower icon bar whose icons stay on their line when the sidebar opens; the
 * checkboxes and radio buttons of the filters.
 */
const style = (locator, property) => locator.evaluate((element, name) => getComputedStyle(element).getPropertyValue(name), property);

test('tables: no stripes, the header row in small capitals and in a list as high as a row', async ({ page }) => {
    await page.goto('/admin/tests/app/post/list');
    const rows = page.locator('table.vivace-ba-list > tbody > tr');
    // Bootstrap paints the stripes as --bs-table-bg-type of the odd rows' cells
    expect(await style(rows.nth(0).locator('td').nth(1), '--bs-table-bg-type')).toMatch(/,\s*0\)$/);
    const head = page.locator('table.vivace-ba-list > thead > tr.vivace-ba-list-field-header');
    expect(await style(head.locator('th').nth(1), 'text-transform')).toBe('uppercase');
    expect(await style(head.locator('th').nth(1), 'font-size')).toBe('13px');
    const [headBox, rowBox] = await Promise.all([head.boundingBox(), rows.nth(1).boundingBox()]);
    expect(Math.abs(headBox.height - rowBox.height)).toBeLessThan(2);
});

test('forms: bold labels', async ({ page }) => {
    await page.goto('/admin/tests/app/post/2/edit');
    expect(await style(page.locator('.form-label').first(), 'font-weight')).toBe('600');
});

test('collapsed sidebar: a narrow icon bar, the selected entry nearly square, icons stay on their line', async ({ page, baseURL }) => {
    await page.context().addCookies([{ name: 'vivace_sidebar_hide', value: '1', url: baseURL }]);
    await page.goto('/admin/tests/app/post/list');
    await page.mouse.move(800, 400);
    const sidebar = page.locator('.app-sidebar');
    await expect(sidebar).toHaveJSProperty('offsetWidth', Math.round(3.6 * 16));

    const current = page.locator('.app-sidebar .nav-link.active[aria-current="page"]');
    const box = await current.boundingBox();
    expect(Math.abs(box.width - box.height)).toBeLessThan(3);

    const icon = current.locator('.nav-icon');
    const center = async () => { const b = await icon.boundingBox(); return b.x + b.width / 2; };
    const collapsed = await center();
    await sidebar.hover();
    await expect.poll(async () => (await sidebar.boundingBox()).width).toBeGreaterThan(200);
    expect(Math.abs(await center() - collapsed)).toBeLessThan(1);
});

test('long list cell: one line cut with an ellipsis, the full content on hover and focus over the cell', async ({ page }) => {
    await page.goto('/admin/tests/app/author/list');
    const clamp = page.locator('.adminlte4-clamp').first();
    const content = clamp.locator('.adminlte4-clamp-content');
    await expect(clamp).toHaveClass(/is-clamped/);
    await expect(clamp).toHaveAttribute('tabindex', '0');
    // the row keeps the height of a list row
    const rows = page.locator('table.vivace-ba-list > tbody > tr');
    const head = page.locator('table.vivace-ba-list > thead > tr.vivace-ba-list-field-header');
    expect(Math.abs((await rows.first().boundingBox()).height - (await head.boundingBox()).height)).toBeLessThan(2);
    expect(await content.evaluate((element) => element.scrollWidth > element.clientWidth)).toBe(true);

    await clamp.hover();
    expect(await style(content, 'position')).toBe('fixed');
    // the whole list shows, not cut by the table's scrolling container
    await expect(content.locator('.badge', { hasText: /^Topic 12$/ })).toBeInViewport();
    expect(await content.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true);
    const [cell, layer] = await Promise.all([clamp.boundingBox(), content.boundingBox()]);
    expect(Math.abs(layer.x - cell.x)).toBeLessThan(12);

    await page.mouse.move(5, 5);
    expect(await style(content, 'position')).not.toBe('fixed');

    // a column wider than the cut (here by the field's header_style) is used in full
    const header = page.locator('table.vivace-ba-list > thead th').filter({ hasText: /topics/i });
    const td = clamp.locator('xpath=ancestor::td[1]');
    const inner = async () => (await td.boundingBox()).width - await td.evaluate((element) => parseFloat(getComputedStyle(element).paddingLeft) + parseFloat(getComputedStyle(element).paddingRight));
    expect(await inner()).toBeGreaterThan(24 * 16 + 50);
    expect(Math.abs((await clamp.boundingBox()).width - await inner())).toBeLessThan(1);

    // The width the cut cell counts with in the table layout is the same whether the content sits in the cell or
    // floats over it; otherwise the browser spreads the table's width again on hover and the columns jump. Measured on a
    // copy in a container that takes the width of its content.
    const contribution = (floating) => clamp.evaluate((element, floating) => {
        const probe = document.createElement('div');
        probe.style.cssText = 'position: absolute; top: 0; left: 0; width: max-content; visibility: hidden';
        const copy = element.cloneNode(true);
        copy.removeAttribute('data-controller');
        copy.querySelector('.adminlte4-clamp-content').style.position = floating ? 'fixed' : '';
        probe.append(copy);
        document.body.append(probe);
        const width = probe.getBoundingClientRect().width;
        probe.remove();

        return width;
    }, floating);
    expect(await contribution(false)).toBe(24 * 16);
    expect(await contribution(true)).toBe(24 * 16);

    // and so the header stays where it is on click
    const before = await header.boundingBox();
    await clamp.click();
    expect(await style(content, 'position')).toBe('fixed');
    const after = await header.boundingBox();
    expect(Math.abs(after.x - before.x) + Math.abs(after.width - before.width)).toBeLessThan(1);
});

test('show page: a long value does not narrow the label column (the columns line up across cards)', async ({ page }) => {
    await page.goto('/admin/tests/app/post/2/show');
    const table = page.locator('.tab-pane.active .vivace-ba-view-table').first();
    const label = table.locator('tbody > tr > th').first();
    const before = (await label.boundingBox()).width;
    await table.locator('tbody > tr > td').first().evaluate((cell) => {
        cell.textContent = 'https://example.org/'.concat('x'.repeat(400));
    });
    expect(Math.abs((await label.boundingBox()).width - before)).toBeLessThan(1);
    // the long value wraps inside its cell instead of widening the table
    const [cell, card] = await Promise.all([table.locator('tbody > tr > td').first().boundingBox(), table.locator('xpath=ancestor::div[contains(@class, "card")][1]').boundingBox()]);
    expect(cell.x + cell.width).toBeLessThanOrEqual(card.x + card.width + 1);
});

test('show page: a table in a value keeps the padding of its own cells, not the indent of the card', async ({ page }) => {
    await page.goto('/admin/tests/app/post/2/show');
    const table = page.locator('.tab-pane.active .vivace-ba-view-table').first();
    const cell = table.locator('tbody > tr > td').first();
    const padding = (locator, side) => locator.evaluate((element, property) => getComputedStyle(element)[property], side);
    const textLeft = (locator) => locator.evaluate((element) => {
        const range = document.createRange();
        range.selectNodeContents(element);
        return range.getBoundingClientRect().left;
    });

    // a table as the audit bundle shows the fields of an entry: a name per row and its value, small or regular
    for (const [classes, expected] of [['table table-sm mb-0', '4px'], ['table mb-0', '8px']]) {
        await cell.evaluate((td, tableClasses) => {
            td.innerHTML = `<table class="${tableClasses}"><thead><tr><th>Field</th><th>After</th></tr></thead>`
                + '<tbody><tr><th>status</th><td>shipped</td></tr></tbody></table>';
        }, classes);
        const nested = cell.locator('table');
        for (const element of [nested.locator('thead th').first(), nested.locator('tbody th'), nested.locator('tbody td')]) {
            expect(await padding(element, 'paddingLeft')).toBe(expected);
        }
        expect(await padding(nested.locator('tbody td'), 'paddingRight')).toBe(expected);
        // so a value starts where its header does
        expect(Math.abs(await textLeft(nested.locator('thead th').nth(1)) - await textLeft(nested.locator('tbody td')))).toBeLessThan(.5);
    }

    // the table of the card keeps the indent of the card
    expect(await padding(table.locator('tbody > tr > th').first(), 'paddingLeft')).toBe('24px');
});

test('show page: a table that ends a cell leaves the line under its last row to the cell', async ({ page }) => {
    await page.goto('/admin/tests/app/post/2/show');
    const table = page.locator('.tab-pane.active .vivace-ba-view-table').first();
    const cell = table.locator('tbody > tr > td').first();
    const line = (row) => cell.locator(`table > tbody > tr:${row} > td`).evaluate((td) => getComputedStyle(td).borderBottomWidth);
    const fill = (html) => cell.evaluate((td, content) => {
        td.innerHTML = content;
    }, html);
    const nested = (classes) => `<table class="${classes}"><tbody><tr><th>id</th><td>42</td></tr><tr><th>status</th><td>shipped</td></tr></tbody></table>`;

    // as the audit bundle shows the fields of an entry: the line of the cell follows the last row, the rows above keep theirs
    await fill(nested('table table-sm mb-0'));
    expect(await line('last-child')).toBe('0px');
    expect(await line('first-child')).toBe('1px');

    // more in the cell after the table: the line separates them
    await fill(nested('table table-sm mb-0') + '<button type="button" class="btn btn-link">Add</button>');
    expect(await line('last-child')).toBe('1px');

    // a table with a frame keeps it (Bootstrap draws it on the rows)
    await fill(nested('table table-bordered table-sm mb-0'));
    expect(await cell.locator('table > tbody > tr:last-child').evaluate((tr) => getComputedStyle(tr).borderBottomWidth)).toBe('1px');

    // in a table without lines, the line of the nested table is its only end
    await fill(nested('table table-sm mb-0'));
    await table.evaluate((element) => element.classList.add('table-borderless'));
    expect(await line('last-child')).toBe('1px');
});

test('show page: a table that fills a cell starts on the line of the label and ends like a value', async ({ page }) => {
    await page.goto('/admin/tests/app/post/2/show');
    const row = page.locator('.tab-pane.active .vivace-ba-view-table').first().locator(':scope > tbody > tr').first();
    const cell = row.locator(':scope > td');
    const padding = () => cell.evaluate((td) => [getComputedStyle(td).paddingTop, getComputedStyle(td).paddingBottom]);
    const textTop = (locator) => locator.evaluate((element) => {
        const range = document.createRange();
        range.selectNodeContents(element);
        return range.getBoundingClientRect().top;
    });
    const fill = (html) => cell.evaluate((td, content) => {
        td.innerHTML = content;
    }, html);
    const body = '<tbody><tr><th>command</th><td>app:demo:reset</td></tr></tbody>';

    // a cell of a show page has 8px; the rows of a small table 4px, which the cell leaves out
    await fill(`<table class="table table-sm mb-0">${body}</table>`);
    expect(await padding()).toEqual(['4px', '4px']);
    expect(Math.abs(await textTop(cell.locator('td')) - await textTop(row.locator(':scope > th')))).toBeLessThan(.5);

    // the rows of a regular table have 8px themselves
    await fill(`<table class="table mb-0">${body}</table>`);
    expect(await padding()).toEqual(['0px', '0px']);

    // a table with a header keeps the space above it
    await fill(`<table class="table table-sm mb-0"><thead><tr><th>Field</th><th>After</th></tr></thead>${body}</table>`);
    expect(await padding()).toEqual(['8px', '4px']);

    // more after the table keeps the space below it
    await fill(`<table class="table table-sm mb-0">${body}</table><button type="button" class="btn btn-link">Add</button>`);
    expect(await padding()).toEqual(['4px', '8px']);
});

test('a highlighted table row (table-info) reads light on dark in the dark color mode, dark on light in the light one', async ({ page }) => {
    const luminance = (locator, property) => locator.evaluate((element, name) => {
        const [r, g, b] = getComputedStyle(element)[name].match(/[\d.]+/g).map(Number);
        return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
    }, property);

    for (const mode of ['dark', 'light']) {
        await page.emulateMedia({ colorScheme: mode });
        await page.goto('/admin/tests/app/post/2/show');
        await expect(page.locator('html')).toHaveAttribute('data-bs-theme', mode);
        // as the audit bundle marks a changed field, with a muted value in it
        await page.locator('.tab-pane.active .vivace-ba-view-table').first().locator('tbody > tr > td').first().evaluate((td) => {
            td.innerHTML = '<table class="table table-sm mb-0"><tbody><tr class="info table-info"><th>shippedAt</th>'
                + '<td><span class="text-muted">empty</span></td></tr></tbody></table>';
        });
        const cell = page.locator('.table-info > td');
        const text = page.locator('.table-info .text-muted');

        if ('dark' === mode) {
            expect(await luminance(cell, 'backgroundColor')).toBeLessThan(0.3);
            expect(await luminance(text, 'color')).toBeGreaterThan(0.6);
        } else {
            expect(await luminance(cell, 'backgroundColor')).toBeGreaterThan(0.8);
            expect(await luminance(text, 'color')).toBeLessThan(0.5);
        }
    }
});

test('list: the icons of the action buttons are equally wide (icon-only buttons too)', async ({ page }) => {
    await page.goto('/admin/tests/app/post/list');
    // eye, pencil and the narrow cross of "delete"
    const icons = page.locator('table.vivace-ba-list > tbody > tr').first().locator('td.vivace-ba-list-field-actions .btn > i');
    expect(await icons.count()).toBeGreaterThan(2);
    const widths = await icons.evaluateAll((elements) => elements.map((element) => element.getBoundingClientRect().width));
    expect(Math.max(...widths) - Math.min(...widths)).toBeLessThan(.5);
});

test('show page: the label column has the same fixed width in cards of different widths', async ({ page }) => {
    // the tab "content" has a card over two thirds and one over a third of the width
    await page.goto('/admin/tests/app/post/2/show');
    const tables = page.locator('.tab-pane.active .vivace-ba-view-table');
    const measure = () => tables.evaluateAll((elements) => elements.map((table) => {
        const card = table.closest('.card').getBoundingClientRect();
        const label = table.querySelector(':scope > tbody > tr > th').getBoundingClientRect();
        const value = table.querySelector(':scope > tbody > tr > td').getBoundingClientRect();
        return { card: card.width, label: label.width, value: value.left - card.left };
    }));
    const cards = await measure();
    expect(cards.length).toBeGreaterThan(1);
    expect(Math.max(...cards.map((card) => card.card)) - Math.min(...cards.map((card) => card.card))).toBeGreaterThan(100);
    for (const card of cards) {
        // 14rem, and the values start at the same place in every card
        expect(Math.abs(card.label - 14 * 16)).toBeLessThan(.5);
        expect(Math.abs(card.value - cards[0].value)).toBeLessThan(.5);
    }

    // on a phone the cards stack: the label column is a share of the card
    await page.setViewportSize({ width: 400, height: 800 });
    for (const card of await measure()) {
        expect(Math.abs(card.label - card.card * .4)).toBeLessThan(2);
    }
});

test('cards: a table that ends a card leaves its rounded corners visible', async ({ page }) => {
    // the dashboard's admin lists end their cards with a table
    await page.goto('/admin/dashboard');
    const cell = page.locator('.card > .card-body.p-0:last-child > .table > tbody > tr:last-child > td').first();
    await expect(cell).toBeVisible();
    // no square background over the corners of the card, and no line of its own over the border of the card
    expect(await style(cell, 'background-color')).toBe('rgba(0, 0, 0, 0)');
    expect(await style(cell, 'border-bottom-width')).toBe('0px');
});

test('sidebar groups: every group on a band of its own, open or closed; no icon moves when the collapsed sidebar opens', async ({ page }) => {
    await page.goto('/admin/tests/app/post/list');
    const groups = page.locator('.app-sidebar .sidebar-menu > .nav-item:has(> .nav-treeview)');
    const count = await groups.count();
    expect(count).toBeGreaterThan(1);

    // closed groups lie on the same band as open ones
    const closed = page.locator('.app-sidebar .sidebar-menu > .nav-item:has(> .nav-treeview):not(.menu-open)');
    const openBefore = page.locator('.app-sidebar .sidebar-menu > .nav-item.menu-open');
    expect(await closed.count()).toBeGreaterThan(0);
    const band = await style(openBefore.first(), 'background-color');
    expect(band).not.toBe('rgba(0, 0, 0, 0)');
    for (const group of await closed.all()) {
        expect(await style(group, 'background-color')).toBe(band);
    }

    for (let index = 0; index < count; index++) {
        const group = groups.nth(index);
        if (!await group.evaluate((element) => element.classList.contains('menu-open'))) {
            await group.locator(':scope > .nav-link').click();
        }
    }
    const open = page.locator('.app-sidebar .sidebar-menu > .nav-item.menu-open');
    await expect(open).toHaveCount(count);
    for (const group of await open.all()) {
        expect(await style(group, 'background-color')).toBe(band);
    }

    // collapsed to the icon bar, then opened on hover: every icon of the menu keeps its place
    const sidebar = page.locator('.app-sidebar');
    await page.locator('[data-lte-toggle="sidebar"]').first().click();
    await page.mouse.move(800, 400);
    await expect.poll(async () => (await sidebar.boundingBox()).width).toBeLessThan(80);
    const centers = () => page.locator('.app-sidebar .sidebar-menu .nav-icon').evaluateAll((icons) => icons.map((icon) => {
        const box = icon.getBoundingClientRect();
        return [box.left + box.width / 2, box.top + box.height / 2];
    }));
    await expect.poll(async () => JSON.stringify(await centers())).toBe(JSON.stringify(await centers()));
    const collapsed = await centers();
    await sidebar.hover();
    await expect.poll(async () => (await sidebar.boundingBox()).width).toBeGreaterThan(200);
    await expect.poll(async () => {
        const expanded = await centers();
        return expanded.every(([x, y], index) => Math.abs(x - collapsed[index][0]) < 1 && Math.abs(y - collapsed[index][1]) < 1);
    }).toBe(true);
});

test('sidebar groups: a group clicked open and closed again keeps no highlight', async ({ page }) => {
    await page.goto('/admin/tests/app/post/list');
    // two closed groups, held by a mark of their own (a locator for "closed" would move on to the next one)
    const closed = page.locator('.app-sidebar .sidebar-menu > .nav-item:has(> .nav-treeview):not(.menu-open)');
    await closed.first().evaluate((element) => { element.dataset.test = 'clicked'; });
    await closed.last().evaluate((element) => { element.dataset.test = 'untouched'; });
    const link = page.locator('[data-test="clicked"] > .nav-link');
    const untouched = await style(page.locator('[data-test="untouched"] > .nav-link'), 'background-color');
    await link.click();
    await expect(link.locator('xpath=..')).toHaveClass(/menu-open/);
    await link.click();
    await expect(link.locator('xpath=..')).not.toHaveClass(/menu-open/);
    await page.mouse.move(800, 400);

    // the link keeps the focus of the click, but shows like the other closed groups
    expect(await link.evaluate((element) => document.activeElement === element)).toBe(true);
    expect(await style(link, 'background-color')).toBe(untouched);
});

test('placeholders are grayer than an entered value, in both color modes', async ({ page }) => {
    for (const mode of ['light', 'dark']) {
        await page.emulateMedia({ colorScheme: mode });
        await page.goto('/admin/tests/app/post/create');
        const colors = await page.locator('.app-main').evaluate((main) => {
            const field = Object.assign(document.createElement('input'), { className: 'form-control', placeholder: 'placeholder' });
            const probe = Object.assign(document.createElement('span'), { className: 'text-body-tertiary' });
            main.append(field, probe);

            return {
                placeholder: getComputedStyle(field, '::placeholder').color,
                value: getComputedStyle(field).color,
                tertiary: getComputedStyle(probe).color,
            };
        });

        // Bootstrap's tertiary color (half of the body color), not its secondary one, which hardly differs from a value
        expect(colors.placeholder, mode).toBe(colors.tertiary);
        expect(colors.placeholder, mode).not.toBe(colors.value);
    }
});

test('a modal opened by mouse shows no focus ring on its close button, one opened by keyboard does', async ({ page }) => {
    await page.goto('/admin/tests/app/post/list');
    await page.locator('.app-main').evaluate((main) => {
        main.insertAdjacentHTML('beforeend', `<button type="button" id="open-test-modal" class="btn btn-secondary">open</button>
            <div class="modal fade" id="test-modal" tabindex="-1"><div class="modal-dialog"><div class="modal-content">
                <div class="modal-header"><h5 class="modal-title">Test</h5><button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button></div>
                <div class="modal-body">Body</div>
            </div></div></div>`);
        document.getElementById('open-test-modal').addEventListener('click', () => window.bootstrap.Modal.getOrCreateInstance(document.getElementById('test-modal')).show());
    });
    const modal = page.locator('#test-modal');
    const close = modal.locator('.btn-close');
    const open = async (how) => {
        await how();
        await expect(modal).toHaveClass(/\bshow\b/);
        // AdminLTE moves the focus to the close button once the modal is shown
        await expect.poll(() => close.evaluate((element) => document.activeElement === element)).toBe(true);
    };
    const hide = async () => {
        await page.keyboard.press('Escape');
        await expect(modal).toBeHidden();
    };

    await open(() => page.locator('#open-test-modal').click());
    await page.mouse.move(5, 5);
    expect(await style(close, 'box-shadow')).toBe('none');
    await hide();

    await open(async () => {
        await page.locator('#open-test-modal').focus();
        await page.keyboard.press('Enter');
    });
    expect(await style(close, 'box-shadow')).not.toBe('none');
});

test('sidebar groups: the band of an open group ends with its last entry, as it starts with the group', async ({ page }) => {
    // the group "Blog" with its last entry active: no strip of the band below the highlighted entry
    await page.goto('/admin/tests/app/author/list');
    const group = page.locator('.app-sidebar .sidebar-menu > .nav-item.menu-open').first();
    const edges = await group.evaluate((item) => {
        const band = item.getBoundingClientRect();
        const first = item.querySelector(':scope > .nav-link').getBoundingClientRect();
        const last = item.querySelector(':scope > .nav-treeview > .nav-item:last-child > .nav-link').getBoundingClientRect();
        return { top: first.top - band.top, bottom: band.bottom - last.bottom, lastIsActive: item.querySelector(':scope > .nav-treeview > .nav-item:last-child > .nav-link').classList.contains('active') };
    });

    expect(edges.lastIsActive).toBe(true);
    expect(edges.top).toBe(0);
    expect(Math.abs(edges.bottom)).toBeLessThan(.5);
});

test('filters in the panel: checkboxes and radio buttons on the line of their label, the choices without space between them', async ({ page }) => {
    // the pages' format as checkboxes, their review as radio buttons and "With a featured tag" as a checkbox of its own
    await page.goto('/admin/tests/app/page/list?filter[format][value][]=text&filter[review][value]=reviewed&filter[featured][value]=1');
    const groups = await page.locator('.vivace-filters-box [data-vivace-filter-target="group"]:not([hidden])').evaluateAll((elements) => elements.map((group) => {
        const middle = (box) => box.y + box.height / 2;
        const label = group.querySelector('label.col-form-label');
        const text = document.createRange();
        text.selectNodeContents(label);
        const controls = [...group.querySelectorAll('input[type="checkbox"], input[type="radio"]')].map((input) => input.getBoundingClientRect());
        const rows = [...group.querySelectorAll('.form-check')].map((row) => row.getBoundingClientRect());

        return {
            filter: label.textContent.trim(),
            offset: Math.round(middle(controls[0]) - middle(text.getBoundingClientRect())),
            gaps: rows.slice(1).map((row, index) => Math.round(row.y - (rows[index].y + rows[index].height))),
        };
    }));

    expect(groups).toEqual([
        { filter: 'Format', offset: 0, gaps: [0] },
        { filter: 'Review', offset: 0, gaps: [0, 0] },
        { filter: 'With a featured tag', offset: 0, gaps: [] },
    ]);
});
