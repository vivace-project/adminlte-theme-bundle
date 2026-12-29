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

export function wrap(el, wrapper = document.createElement('div')) {
  el.parentNode.insertBefore(wrapper, el);
  wrapper.appendChild(el);

  return wrapper;
}

export function activateScriptElement(el) {
  const script = document.createElement('script');
  script.textContent = el.textContent;
  script.async = false;

  [...el.attributes].forEach(({ name, value }) => {
    script.setAttribute(name, value);
  });

  return script;
}

export function createDocumentFragment(html) {
  const template = document.createElement('template');
  template.innerHTML = html;
  return template.content;
}

export function getMetaContent(name) {
  const element = document.querySelector(`meta[name="${name}"]`);
  return element?.content;
}

export function controlReset(el) {
  switch (el.tagName.toLowerCase()) {
    case 'select':
      el.selectedIndex = -1;
      break;

    case 'textarea':
    case 'input':
      if (['radio', 'checkbox'].includes(el.type.toLowerCase())) {
        if (el.checked) {
          el.checked = false;
        }
      } else {
        el.value = '';
      }
      break;

    default:
      break;
  }
}

export function controlValue(el) {
  if (el.options && el.multiple) {
    return Array.from(el.options)
      .filter((option) => option.selected)
      .map((option) => option.value);
  }

  return el.value;
}

// The values a field adds to a multiple value: the selected options of a select, a checkbox or
// a radio button only when it is checked, any other field only when it is not empty.
export function controlValues(el) {
  let values;
  if (el.options) {
    values = Array.from(el.options)
      .filter((option) => option.selected)
      .map((option) => option.value);
  } else if (['radio', 'checkbox'].includes(el.type.toLowerCase())) {
    values = el.checked ? [el.value] : [];
  } else {
    values = [el.value];
  }

  return values.filter((value) => value !== '');
}

export function convertQueryStringToObject(str) {
  return str.split('&').reduce((accumulator, keyValue) => {
    const key = decodeURIComponent(keyValue.split('=')[0]);
    const val = decodeURIComponent(keyValue.split('=')[1] || '');

    if (key.endsWith('[]')) {
      if (!Object.prototype.hasOwnProperty.call(accumulator, key)) {
        accumulator[key] = [];
      }
      accumulator[key].push(val);
    } else {
      accumulator[key] = val;
    }

    return accumulator;
  }, {});
}
