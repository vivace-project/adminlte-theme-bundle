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
import { activateScriptElement, createDocumentFragment } from './core/utils';

export default class extends Controller {
  static targets = ['item'];
  static values = {
    numItems: Number,
  };

  connect() {
    // the next key after the highest one of the rendered items, which need not be 0 to n - 1
    this.numItemsValue = Math.max(this.itemTargets.length, this.nextIndex);
  }

  add(event) {
    const button = event.currentTarget;
    const item = this.createItem();
    const scripts = item.querySelectorAll('script');

    scripts.forEach((script) => {
      script.replaceWith(activateScriptElement(script));
    });

    this.element.insertBefore(item, button);
    this.numItemsValue += 1;
    this.dispatch('vivace-admin-append-form-element', {
      prefix: '',
      detail: {
        item,
      },
    });

    this.dispatch('vivace-collection-item-added', {
      prefix: '',
      detail: {
        item,
      },
    });
  }

  delete(event) {
    const button = event.currentTarget;
    const item = this.itemTargets.find((el) => {
      return el.contains(button);
    });

    this.dispatch('vivace-collection-item-deleted', {
      prefix: '',
      detail: {
        item,
      },
    });

    item.remove();
    this.dispatch('vivace-collection-item-deleted-successful', {
      prefix: '',
    });
  }

  createItem() {
    const id = this.element.getAttribute('id');
    const parts = id.split('_');

    const idRegexp = new RegExp(`${id}_${this.prototypeName}`, 'g');
    const nameRegexp = new RegExp(`${parts[parts.length - 1]}\\]\\[${this.prototypeName}`, 'g');
    const prototype = this.prototype
      .replace(idRegexp, `${id}_${this.numItemsValue}`)
      .replace(nameRegexp, `${parts[parts.length - 1]}][${this.numItemsValue}`);

    const fragment = createDocumentFragment(prototype);
    return fragment.firstElementChild;
  }

  get nextIndex() {
    const id = this.element.getAttribute('id');
    const idRegexp = new RegExp(`^${id}_(\\d+)(_|$)`);

    return Array.from(this.element.querySelectorAll('[id]')).reduce((next, element) => {
      const match = element.id.match(idRegexp);

      return match ? Math.max(next, Number(match[1]) + 1) : next;
    }, 0);
  }

  get prototype() {
    return this.element.getAttribute('data-prototype') || '';
  }

  get prototypeName() {
    return this.element.getAttribute('data-prototype-name') || '__name__';
  }
}
