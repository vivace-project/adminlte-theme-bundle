import assert from 'node:assert/strict';
import { test } from 'node:test';
import { restoreRequired, suspendRequired } from '../../assets/js/lib/required.js';

/* Fields that are not required for a while (assets/js/lib/required.js), with the properties the helper uses. */
const field = (required) => ({ required, dataset: {} });

test('a field comes back as required when its reason ends', () => {
    const input = field(true);
    suspendRequired(input, 'mask');
    assert.equal(input.required, false);
    assert.equal(input.dataset.required, 'required');

    restoreRequired(input, 'mask');
    assert.equal(input.required, true);
    assert.deepEqual(input.dataset, {});
});

test('a field shown again by its mask stays optional while its row is deleted', () => {
    const input = field(true);
    suspendRequired(input, 'mask');
    suspendRequired(input, 'deleted');

    restoreRequired(input, 'mask');
    assert.equal(input.required, false);

    restoreRequired(input, 'deleted');
    assert.equal(input.required, true);
});

test('a field that was never required stays optional', () => {
    const input = field(false);
    suspendRequired(input, 'deleted');
    restoreRequired(input, 'deleted');
    assert.equal(input.required, false);
    assert.deepEqual(input.dataset, {});
});
