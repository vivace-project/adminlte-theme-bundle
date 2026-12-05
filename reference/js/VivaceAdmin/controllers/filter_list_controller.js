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

import { Controller } from '@hotwired/stimulus';

export default class extends Controller {
  static targets = ['counter', 'field'];
  static outlets = ['vivace-filter'];
  static classes = ['active'];

  connect() {
    this.updateCounter();
  }

  updateCounter() {
    this.counterTarget.innerHTML = this.enabledFields.length;
  }

  disable(id) {
    const field = this.fieldTargets.find((el) => id === el.dataset.filter);
    if (field) {
      field.classList.remove(this.activeClass);
      this.updateCounter();
    }
  }

  toggle(event) {
    const field = event.currentTarget;
    const state = field.classList.contains(this.activeClass);
    field.classList.toggle(this.activeClass, !state);

    this.vivaceFilterOutlet.toggleFilter(field.dataset.filter, !state);
    this.updateCounter();
  }

  get enabledFields() {
    return this.fieldTargets.filter((field) => {
      return field.classList.contains(this.activeClass);
    });
  }
}
