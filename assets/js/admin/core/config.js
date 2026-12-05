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

import { getMetaContent } from './utils';

class Config {
  params = null;

  param(key) {
    if (this.params === null) {
      try {
        this.params = JSON.parse(getMetaContent('vivace-config'));
      } catch (e) {
        throw new Error(
          `An error has occurred resolving the "vivace-config" meta tag: ${e.message}.`
        );
      }
    }

    if (key in this.params) {
      return this.params[key];
    }

    return null;
  }
}

export default new Config();
