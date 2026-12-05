import { Controller } from '@hotwired/stimulus';
import { controlReset } from '../admin/core/utils';

/*
 * The row of filters under the column headers, outside Vivace's filter panel (option "adminlte4_position" of a
 * filter). Their fields belong to the filter form through the attribute "form", since the table sits in the batch form
 * and forms cannot be nested; the template sets it on each widget, this controller on the fields of compound widgets (e.g. the
 * two dates of a range) and on those that scripts add (the hidden inputs of an autocomplete).
 *
 * There is no filter button: a choice in a select box (also one of several values, also an autocomplete) applies the
 * filters at once, a changed text or date field when it is left or with Enter (a date field reports a change while
 * the year is still being typed). Submitting goes through the form, so Vivace's filter controller leaves out unchanged
 * values as for the panel.
 */
export default class extends Controller {
    static values = { form: String };

    connect() {
        this.changed = new Set();
        this.assignForm();
    }

    change(event) {
        const field = event.target;
        if (field.matches('select, input[type="checkbox"], input[type="radio"], [data-vivace-autocomplete-target~="inputs"]')) {
            this.submit();
        } else if (field.name) {
            this.changed.add(field);
        }
    }

    // a changed field applies when the focus leaves it, unless it moves within the same filter (e.g. from the first
    // date of a range to the second)
    leave(event) {
        if (!this.changed.has(event.target)) {
            return;
        }
        if (event.target.closest('.adminlte4-list-filter-field')?.contains(event.relatedTarget)) {
            return;
        }
        this.submit();
    }

    // Enter in a field: without this, it would submit the batch form around the table. Enter that the field used itself
    // (Tom Select picks an option with it) stays there, as does Enter on a button or link (clear, reset).
    enter(event) {
        if (event.defaultPrevented || event.isComposing || !event.target.matches('input:not([type="button"], [type="submit"], [type="reset"]), select')) {
            return;
        }
        event.preventDefault();
        this.submit();
    }

    clear(event) {
        this.fields(event.currentTarget.closest('.adminlte4-list-filter')).forEach((field) => {
            field.tomselect?.clear(true);
            controlReset(field);
        });
        this.submit();
    }

    // After the other handlers of the event: an autocomplete writes its hidden inputs only then. Several events of one
    // action (a select and the autocomplete's inputs) submit once.
    submit() {
        if (this.pending) {
            return;
        }
        this.pending = true;
        setTimeout(() => {
            this.pending = false;
            this.assignForm();
            document.getElementById(this.formValue)?.requestSubmit();
        });
    }

    assignForm() {
        this.fields(this.element).forEach((field) => {
            if (!field.hasAttribute('form')) {
                field.setAttribute('form', this.formValue);
            }
        });
    }

    fields(element) {
        return element.querySelectorAll('input[name], select[name], textarea[name]');
    }
}
