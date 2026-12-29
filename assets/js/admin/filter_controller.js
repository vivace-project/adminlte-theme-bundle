/*!
 * This file is part of the Vivace project.
 *
 * For the full copyright and license information, please view
 * the LICENSE file that was distributed with this source code.
 *
 * ---------------------------------------------------------------
 *
 * Originally part of the Sonata Project package.
 * (c) Thomas Rabaix <thomas.rabaix@sonata-project.org>
 */

import qs from 'qs';
import { Controller } from '@hotwired/stimulus';
import {
  controlReset,
  controlValue,
  controlValues,
  convertQueryStringToObject,
} from './core/utils';

export default class extends Controller {
  static targets = ['form', 'group', 'advanced', 'submitter'];
  static outlets = ['vivace-filter-list'];
  static values = {
    defaultValues: Object,
  };

  initialize() {
    // Theme: see undoSubmit()
    this.undoSubmit = this.undoSubmit.bind(this);
  }

  connect() {
    const withAdvanced = this.advancedTargets.find((advanced) => !advanced.hidden) !== undefined;
    this.advancedTargets.forEach((advanced) => {
      advanced.hidden = !withAdvanced;
    });
    window.addEventListener('pageshow', this.undoSubmit);
  }

  disconnect() {
    window.removeEventListener('pageshow', this.undoSubmit);
  }

  // Theme: back on the list from the page its filters led to, the browser may restore the list from its back/forward
  // cache as it was left, prepared for that submit (fields without their names, hidden fields added, the button
  // disabled); the next filter would send it so. The preparation is undone. Vivace does the same since 1.1, with an
  // action on the filter form of its base_list.html.twig; the theme's list has none, so the controller listens here.
  undoSubmit(event) {
    if (!event.persisted || !this.prepared) {
      return;
    }
    this.prepared.names.forEach(([element, name]) => element.setAttribute('name', name));
    this.prepared.inputs.forEach((input) => input.remove());
    this.prepared = null;
    this.submitterTarget.disabled = false;
  }

  prepareSubmit() {
    // Theme: what undoSubmit() undoes
    this.prepared = { names: [], inputs: [] };

    // Theme: Vivace resets every field inside a hidden element, meant for the filters and operators that are hidden.
    // The panel itself is hidden when none of its filters shows, but the filters under the column headers (see the
    // theme's base_list.html.twig) still submit this form; its own hidden fields (page, sort, per page) then keep their
    // values.
    this.formElements
      .filter((element) => {
        const hidden = element.closest('[hidden]');
        return hidden !== null && hidden !== this.element;
      })
      .forEach((element) => controlReset(element));

    // The keys of multiple values end with [], like the names of their fields.
    const defaults = convertQueryStringToObject(
      qs.stringify({ filter: this.defaultValuesValue }, { arrayFormat: 'brackets' })
    );

    const changed = [];
    const multipleValues = new Map();
    this.formElements.forEach((element) => {
      if (element.name.endsWith('[]')) {
        // Compared below as a whole: a select, checkboxes or the hidden inputs of an autocomplete.
        multipleValues.set(element.name, [...(multipleValues.get(element.name) || []), element]);

        return;
      }

      const defaultValue = element.multiple ? [] : '';
      const defaultElementValue = defaults[element.name] || defaultValue;
      const elementValue = controlValue(element) || defaultValue;

      if (JSON.stringify(defaultElementValue) === JSON.stringify(elementValue)) {
        this.removeName(element);
      } else {
        changed.push(element);
      }
    });

    multipleValues.forEach((elements, name) => {
      const defaultValue = defaults[name] || [];
      const value = elements.flatMap((element) => controlValues(element));

      if (JSON.stringify([...defaultValue].sort()) === JSON.stringify([...value].sort())) {
        elements.forEach((element) => this.removeName(element));
      } else if (value.length === 0) {
        // Empty values are not submitted, but they have to override the default value provided by
        // `AdminInterface::getDefaultFilterParameters()`. So an empty input with the name without
        // `[]` takes the place of the fields, in order to have a submitted value.
        // @see https://github.com/sonata-project/SonataAdminBundle/issues/7547
        const input = document.createElement('input');
        input.type = 'hidden';
        input.name = name.substring(0, name.length - 2);
        input.value = '';

        this.formTarget.appendChild(input);
        this.prepared.inputs.push(input);
        elements.forEach((element) => this.removeName(element));
      } else {
        changed.push(...elements);
      }
    });

    if (changed.length === 0) {
      const input = document.createElement('input');
      input.type = 'hidden';
      input.name = 'filters';
      input.value = 'reset';

      this.formTarget.appendChild(input);
      this.prepared.inputs.push(input);
    }

    this.submitterTarget.disabled = true;
  }

  removeName(element) {
    this.prepared.names.push([element, element.name]);
    element.removeAttribute('name');
  }

  toggleAdvanced() {
    this.advancedTargets.forEach((advanced) => {
      advanced.hidden = !advanced.hidden;
    });
  }

  toggleFilter(id, state) {
    const group = this.groupTargets.find((el) => id === el.id);
    if (group) {
      group.hidden = !state;
      this.element.hidden = !this.visibleGroups.length;
    }
  }

  hideFilter({ params }) {
    this.toggleFilter(params.id, false);
    this.vivaceFilterListOutlet.disable(params.id);
  }

  get visibleGroups() {
    return this.groupTargets.filter((group) => !group.hidden);
  }

  get formElements() {
    return Array.from(this.formTarget.elements)
      .filter((tag) => ['select', 'textarea', 'input'].includes(tag.tagName.toLowerCase()))
      .filter((element) => element.name.includes('filter'));
  }
}
