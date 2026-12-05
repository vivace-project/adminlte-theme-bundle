import { Controller } from '@hotwired/stimulus';
import { createTomSelect, destroyTomSelect, tomSelectOptions } from '../lib/tom-select';

/*
 * Select enhancement (Tom Select; Vivace used Select2). Reads Vivace's attributes: data-placeholder,
 * data-vivace-select2-allow-clear, -allow-tags, -maximum-selection-length and -minimum-results-for-search (no
 * search box below this number of options, default 10). The search box sits in the dropdown, as with Select2: a
 * select of fixed values is no text field (only one that allows new values, "allow tags", takes typing in the
 * field). Outside a modal the dropdown hangs at the body, so a scrolling table or card does not cut it off; in a
 * modal it stays with the field (Bootstrap keeps the focus inside the modal). Changes reach the original select as
 * native events. With
 * data-vivace-sortable="true" (sortable multiple choice), the selected items are ordered by drag and drop, and the
 * options of the select follow that order (the browser sends the selected options in the order of the document).
 */
export default class extends Controller {
    connect() {
        const select = this.element;
        // connected again after a move within the document (see disconnect()): Stimulus keeps this controller, and
        // its Tom Select is still there
        if (select.tomselect) {
            return;
        }

        const { dataset } = select;
        const emptyOption = select.querySelector('option[value=""]');
        const placeholder = dataset.placeholder ?? emptyOption?.textContent.trim() ?? undefined;
        const allowClear = undefined !== dataset.vivaceSelect2AllowClear
            ? 'false' !== dataset.vivaceSelect2AllowClear
            : !select.required && null !== emptyOption;
        const minimumForSearch = Number(dataset.vivaceSelect2MinimumResultsForSearch ?? 10);

        const create = 'true' === dataset.vivaceSelect2AllowTags;
        const options = {
            ...tomSelectOptions(select, { multiple: select.multiple, allowClear }),
            placeholder,
            create,
        };
        if (select.multiple) {
            if ('true' === dataset.vivaceSortable) {
                options.plugins.drag_drop = {};
            }
            options.maxItems = Number(dataset.vivaceSelect2MaximumSelectionLength) || null;
        }
        if (!create) {
            if (select.options.length >= minimumForSearch) {
                options.plugins.dropdown_input = {};
            } else {
                options.controlInput = null;
            }
        }

        this.tomSelect = createTomSelect(select, options);
        if ('true' === dataset.vivaceSortable) {
            this.tomSelect.on('change', () => this.followOrder());
        }
    }

    /* the selected options last, in the order of the items */
    followOrder() {
        const select = this.element;
        this.tomSelect.items.forEach((value) => {
            const option = Array.from(select.options).find((candidate) => candidate.value === value);
            if (option) {
                select.append(option);
            }
        });
    }

    disconnect() {
        if (destroyTomSelect(this.element, this.tomSelect)) {
            this.tomSelect = undefined;
        }
    }
}
