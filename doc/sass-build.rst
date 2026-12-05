The Look and Custom Sass Builds
===============================

The theme's built stylesheet sets a calm look: neutral grays, anthracite in the
dark color mode, tables without stripes, bold form labels. Almost all of it
comes from Bootstrap's and AdminLTE's Sass variables, set in the theme's
``assets/scss/app.scss``. Without a build of your own, change colors through
:doc:`skins and custom colors </skins-and-colors>`, not through CSS overrides.

The Theme's Variables
---------------------

All variables are set with ``!default``, so a build of your own can give them
other values:

+---------------------------------------------+---------------------------------------------------+
| Area                                        | Variables                                         |
+=============================================+===================================================+
| Neutral grays, anthracite in the dark color | ``$body-tertiary-bg``, ``$body-secondary-bg``,    |
| mode                                        | ``$border-color``, ``$border-color-translucent``, |
|                                             | ``$body-bg-dark``, ``$body-tertiary-bg-dark``,    |
|                                             | ``$body-secondary-bg-dark``,                      |
|                                             | ``$border-color-dark``,                           |
|                                             | ``$border-color-translucent-dark``,               |
|                                             | ``$body-color-dark``                              |
+---------------------------------------------+---------------------------------------------------+
| A dark sidebar a shade darker than the page | ``$adminlte4-sidebar-bg-dark``                    |
| (sidebars of a colored skin keep their      |                                                   |
| color)                                      |                                                   |
+---------------------------------------------+---------------------------------------------------+
| Cards: a header without a fill, a soft      | ``$card-cap-bg``, ``$lte-card-shadow``            |
| shadow                                      |                                                   |
+---------------------------------------------+---------------------------------------------------+
| Tables without stripes, fine lines          | ``$table-striped-bg-factor``,                     |
|                                             | ``$table-border-color``                           |
+---------------------------------------------+---------------------------------------------------+
| The font size of table headers, the height  | ``$adminlte4-table-head-font-size``,              |
| of the rows of a list                       | ``$adminlte4-list-row-height``                    |
+---------------------------------------------+---------------------------------------------------+
| Bold form labels, placeholders in a lighter | ``$form-label-font-weight``,                      |
| color than entered values                   | ``$input-placeholder-color``                      |
+---------------------------------------------+---------------------------------------------------+
| ``<code>`` in the text color of the primary | ``$code-color``, ``$code-color-dark``             |
| color instead of pink                       |                                                   |
+---------------------------------------------+---------------------------------------------------+
| A narrow icon bar (3.6rem) whose icons stay | ``$adminlte4-sidebar-link-padding-x``,            |
| in place when the sidebar opens             | ``$lte-sidebar-mini-width``                       |
+---------------------------------------------+---------------------------------------------------+

Building the Stylesheet Yourself
--------------------------------

The Sass sources ship with the bundle in
``vendor/vivace-project/adminlte-theme-bundle/assets/``. A build of your own
sets other values before it imports the theme's ``app.scss``. That file imports
Bootstrap and AdminLTE from the npm packages ``bootstrap`` and ``admin-lte``,
so your build needs them; the theme's ``package.json`` names the versions it is
built with:

.. code-block:: scss

    // assets/admin.scss
    $form-label-font-weight: 500;
    $adminlte4-list-row-height: 2.5rem;

    @import "../vendor/vivace-project/adminlte-theme-bundle/assets/scss/app";

The theme's ``app.css`` contains more than ``app.scss``; your build needs the
same parts, which the theme's ``assets/js/app.js`` imports:

* Font Awesome (``@fortawesome/fontawesome-free``, with its version 4 shims)
  and the font Source Sans 3 (``@fontsource/source-sans-3``);
* Tom Select's Bootstrap 5 stylesheet, followed by the theme's
  ``assets/scss/tom-select.scss``.

The theme's build also runs its PostCSS plugin ``assets/postcss/sidebar-hold.mjs``.
It generates the rules that keep the collapsed sidebar open across a page load
(see :ref:`sidebar-hold`) from the sidebar's ``:hover`` rules. Add it to your
build as well.

Load your result instead of the theme's ``app.css``:

.. code-block:: yaml

    # config/packages/vivace_admin.yaml
    vivace_admin:
        assets:
            remove_stylesheets: ['bundles/vivaceadminltetheme/app.css']
            extra_stylesheets: ['build/admin.css']

Use ``remove_stylesheets`` and ``extra_stylesheets``: a list in
``assets.stylesheets`` would be added to the theme's files and load both
builds (see :ref:`configuration-assets`).

.. caution::

    Do not bundle Bootstrap's JavaScript in your build. The theme's script
    provides it as ``window.bootstrap``; a second copy would be a second
    instance with a state of its own. See :doc:`JavaScript and Stimulus
    </javascript>`.

.. _sass-build-palette:

A Palette of Your Own
---------------------

With ``palette: none``, the theme loads no color palette. Build one with
AdminLTE's mechanism and add it through ``extra_stylesheets``:

.. code-block:: scss

    // assets/palette.scss
    $lte-palette-custom: ("brand": #0f766e);
    @import "admin-lte/src/scss/adminlte-colors";

.. code-block:: yaml

    # config/packages/vivace_admin.yaml
    vivace_admin:
        assets:
            extra_stylesheets: ['build/palette.css']

The theme does not know the colors of such a palette. A skin of your own that
uses one of them as a background therefore needs an explicit ``theme``:

.. code-block:: yaml

    # config/packages/vivace_adminlte_theme.yaml
    vivace_adminlte_theme:
        palette: none
        skin: company
        skins:
            company:
                sidebar: { background: brand, theme: dark }
                primary: brand
