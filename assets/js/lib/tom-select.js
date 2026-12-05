import TomSelect from 'tom-select';

/*
 * What the theme's Tom Select fields share: the select boxes (controller vivace-select) and the autocompletes
 * (vivace-autocomplete).
 */

/**
 * The options both start from: a button on each chosen item that removes it (several values) or one that clears the
 * field (a single value that may stay empty), every option shown. A field of one value shows its placeholder only
 * while nothing is chosen, as Tom Select does by default: next to the choice it would be cut off or take a second
 * line. A field of several values keeps it next to its choices, as a hint to search for more.
 * Outside a modal the dropdown hangs at the body, so a scrolling table or card does not cut it off; in a modal it
 * stays with the field (Bootstrap keeps the focus inside the modal). Plugins given come first.
 */
export function tomSelectOptions(select, { multiple, allowClear, plugins = {} }) {
    if (multiple) {
        plugins.remove_button = { title: '' };
    } else if (allowClear) {
        plugins.clear_button = { title: '' };
    }

    return {
        plugins,
        maxOptions: null,
        hidePlaceholder: !multiple,
        dropdownParent: select.closest('.modal') ? null : 'body',
    };
}

/**
 * Tom Select on the field. At the body its dropdown would take the body's font size: it takes the field's, as inside
 * it (e.g. a small field in the row of filters of a list).
 */
export function createTomSelect(select, options) {
    const tomSelect = new TomSelect(select, options);
    tomSelect.on('dropdown_open', (dropdown) => {
        dropdown.style.fontSize = getComputedStyle(tomSelect.wrapper).fontSize;
    });

    return tomSelect;
}

/**
 * For disconnect(): destroys the Tom Select only when the controller's element left the document, and tells whether
 * it did. Stimulus also disconnects and connects again when an element moves (a sortable row), and destroy() would
 * put back the options as the page delivered them: the user's choice would be lost. Connected again, the controller
 * (Stimulus keeps it) finds the Tom Select still there.
 */
export function destroyTomSelect(element, tomSelect) {
    if (element.isConnected) {
        return false;
    }
    tomSelect?.destroy();

    return true;
}
