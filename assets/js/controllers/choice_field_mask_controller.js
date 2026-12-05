import { Controller } from '@hotwired/stimulus';
import { restoreRequired, suspendRequired } from '../lib/required';

/*
 * Choice field mask (ChoiceFieldMaskType; replaces Vivace's inline script): only the fields mapped to the selected
 * choice are shown. Hidden fields are not required (lib/required.js, marked as in Vivace); in an inline table, the cell
 * and its column header are hidden too.
 */
export default class extends Controller {
    static values = { form: String, allFields: Array, map: Object, inlineTable: Boolean };

    connect() {
        this.update();
    }

    update() {
        const shown = new Set(this.mapValue[this.selected()] ?? []);
        this.allFieldsValue.forEach((field) => this.toggle(field, shown.has(field)));
    }

    selected() {
        const radios = this.element.querySelectorAll('input[type="radio"]');
        if (radios.length > 0) {
            return Array.from(radios).find((radio) => radio.checked)?.value ?? '';
        }

        return this.element.querySelector('select')?.value ?? '';
    }

    /* the container of a field, found as Vivace finds it */
    container(field) {
        const form = this.formValue;
        const ids = [
            `vivace-ba-field-container-${form}_${field}`,
            // keys of an immutable array are joined with a dash
            `vivace-ba-field-container-${form}-${field}`,
            // fields rendered without a row
            `${form}_${field}`,
            `${form}_${field}_autocomplete_input`,
        ];

        return ids.map((id) => document.getElementById(id)).find((element) => null !== element) ?? null;
    }

    toggle(field, visible) {
        const container = this.container(field);
        if (!container) {
            return;
        }
        container.hidden = !visible;

        if (this.inlineTableValue) {
            const cell = container.closest('td');
            const header = cell?.closest('table')?.querySelector('thead tr')?.children[cell.cellIndex];
            [cell, header].forEach((element) => {
                if (element) {
                    element.hidden = !visible;
                }
            });
        }

        if (visible) {
            container.querySelectorAll('[data-adminlte4-required-off]').forEach((input) => restoreRequired(input, 'mask'));
        } else {
            container.querySelectorAll('[required], [data-adminlte4-required-off]').forEach((input) => suspendRequired(input, 'mask'));
        }
    }
}
