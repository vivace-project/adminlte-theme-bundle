import { test as base, expect } from '@playwright/test';

/*
 * Every page of a test must load without JavaScript errors; a test can allow expected ones (option allowedErrors,
 * e.g. the answer 400 of a form with validation errors).
 */
export const test = base.extend({
    allowedErrors: [[], { option: true }],
    page: async ({ page, allowedErrors }, use) => {
        const errors = [];
        page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
        page.on('console', (message) => {
            if ('error' === message.type()) {
                errors.push(`console.error: ${message.text()}`);
            }
        });
        await use(page);
        expect(errors.filter((error) => !allowedErrors.some((pattern) => pattern.test(error))), 'JavaScript errors').toEqual([]);
    },
});

export { expect };

export const field = (page, suffix) => page.locator(`[id^="field_container_"][id$="_${suffix}"]`);

export async function noJquery(page) {
    expect(await page.evaluate(() => typeof window.jQuery)).toBe('undefined');
}
