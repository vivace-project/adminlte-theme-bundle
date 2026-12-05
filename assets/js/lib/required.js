/*
 * Fields that are not required for a while: hidden by a choice field mask, or in a row of an inline collection marked
 * for deletion (the browser could not report a hidden field, and a deleted row needs no values). Each reason holds the
 * field back on its own: a field its mask shows again stays optional while its row is deleted. Marked with
 * data-required="required" as Vivace's choice field mask did, the reasons in data-adminlte4-required-off.
 */
function reasonsOf(field) {
    return new Set((field.dataset.adminlte4RequiredOff ?? '').split(' ').filter(Boolean));
}

export function suspendRequired(field, reason) {
    const reasons = reasonsOf(field);
    if (0 === reasons.size && !field.required) {
        return;
    }
    reasons.add(reason);
    field.required = false;
    field.dataset.required = 'required';
    field.dataset.adminlte4RequiredOff = [...reasons].join(' ');
}

export function restoreRequired(field, reason) {
    const reasons = reasonsOf(field);
    if (!reasons.delete(reason)) {
        return;
    }
    if (reasons.size > 0) {
        field.dataset.adminlte4RequiredOff = [...reasons].join(' ');

        return;
    }
    delete field.dataset.adminlte4RequiredOff;
    delete field.dataset.required;
    field.required = true;
}
