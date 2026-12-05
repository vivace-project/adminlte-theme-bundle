Skins and Colors
================

A skin defines three things, the way AdminLTE describes them in its color
documentation:

* the **header**: its background and its color mode;
* the **sidebar**: its background and its color mode;
* the **primary color**: buttons, links, the active menu entry, focus rings,
  checkboxes and card borders.

The color mode of the page (light or dark) is the user's choice and
independent of the skin. A region of the skin either follows it or keeps a
color mode of its own: a dark sidebar stays dark in the light color mode.

Choose a skin with the option ``skin``:

.. code-block:: yaml

    # config/packages/vivace_adminlte_theme.yaml
    vivace_adminlte_theme:
        skin: navy

Presets
-------

The theme ships the skins of AdminLTE's color documentation. Their names are
slugs of the names there ("Navy & sky" is ``navy-sky``). ``default`` is
AdminLTE's own layout: a header in the color of the page, a dark neutral
sidebar and Bootstrap's blue.

In the table, ``body``, ``body-secondary`` and ``body-tertiary`` are
Bootstrap's surfaces; a region on a surface follows the color mode of the page.
A color mode in parentheses pins the region to that mode. "Bootstrap" as the
primary color is Bootstrap's own blue.

===================  ======================  ===========================  ==============  ===========
Skin                 Header                  Sidebar                      Primary color   Palette
===================  ======================  ===========================  ==============  ===========
**Light**
``light``            ``body``                ``body``                     Bootstrap       any
``light-indigo``     ``indigo`` (dark)       ``body-tertiary``            ``indigo``      ``default``
``light-sky``        ``sky`` (dark)          ``body``                     ``sky``         ``default``
**Semi-dark**
``default``          ``body``                ``body-secondary`` (dark)    Bootstrap       any
``graphite``         ``body``                ``graphite`` (dark)          ``indigo``      ``default``
``navy``             ``body``                ``navy`` (dark)              ``teal``        ``default``
``steel``            ``body``                ``steel`` (dark)             ``sky``         ``default``
``midnight``         ``body``                ``midnight`` (dark)          ``violet``      ``default``
``indigo``           ``body``                ``indigo`` (dark)            ``indigo``      ``default``
**Full dark**
``navy-sky``         ``sky`` (dark)          ``navy`` (dark)              ``sky``         ``default``
``midnight-mono``    ``midnight`` (dark)     ``midnight`` (dark)          ``indigo``      ``default``
``steel-mono``       ``steel`` (dark)        ``steel`` (dark)             ``sky``         ``default``
``slate-teal``       ``teal`` (dark)         ``slate`` (dark)             ``teal``        ``default``
``graphite-orange``  ``orange`` (dark)       ``graphite`` (dark)          ``orange``      ``default``
**Colored**
``violet-mono``      ``violet`` (dark)       ``violet`` (dark)            ``violet``      ``default``
``gradient-indigo``  ``body``                ``gradient-indigo`` (dark)   ``indigo``      ``default``
``gradient-teal``    ``body``                ``gradient-teal`` (dark)     ``teal``        ``default``
**AdminLTE 2 and 3**
``blue``             ``lightblue`` (dark)    ``gray-dark`` (dark)         ``lightblue``   ``v3``
``black``            ``body``                ``gray-dark`` (dark)         ``blue``        ``v3``
``purple``           ``purple`` (dark)       ``gray-dark`` (dark)         ``purple``      ``v3``
``green``            ``green`` (dark)        ``gray-dark`` (dark)         ``green``       ``v3``
``red``              ``red`` (dark)          ``gray-dark`` (dark)         ``red``         ``v3``
``yellow``           ``yellow`` (light)      ``gray-dark`` (dark)         ``yellow``      ``v3``
``blue-light``       ``lightblue`` (dark)    ``body``                     ``lightblue``   ``v3``
``black-light``      ``body``                ``body``                     ``blue``        ``v3``
``purple-light``     ``purple`` (dark)       ``body``                     ``purple``      ``v3``
``green-light``      ``green`` (dark)        ``body``                     ``green``       ``v3``
``red-light``        ``red`` (dark)          ``body``                     ``red``         ``v3``
``yellow-light``     ``yellow`` (light)      ``body``                     ``yellow``      ``v3``
===================  ======================  ===========================  ==============  ===========

A preset uses the colors of one palette (see below). ``blue`` with the palette
``v3`` is the classic look of AdminLTE 2:

.. code-block:: yaml

    # config/packages/vivace_adminlte_theme.yaml
    vivace_adminlte_theme:
        skin: blue
        palette: v3

A preset of the other palette stops the application from starting. With
``palette: none`` every preset is accepted, and your own palette build must
define the colors it uses.

Palettes
--------

The option ``palette`` chooses AdminLTE's color palette, the set of named
colors besides Bootstrap's:

=============  ====================================================  =====================================
``palette``    Colors                                                Contrast
=============  ====================================================  =====================================
``default``    ``orange``, ``amber``, ``olive``, ``teal``, ``sky``,  all at least 4.5:1 with white text
               ``indigo``, ``violet``, ``fuchsia``, ``pink``,        (WCAG AA)
               ``navy``, ``steel``, ``slate``, ``graphite``,
               ``midnight``
``v3``         ``lightblue``, ``navy``, ``olive``, ``lime``,         eight colors carry white text below
               ``fuchsia``, ``maroon``, ``blue``, ``indigo``,        4.5:1 (they miss WCAG AA)
               ``purple``, ``pink``, ``red``, ``orange``,
               ``yellow``, ``green``, ``teal``, ``cyan``,
               ``gray``, ``gray-dark``
``none``       none; your application loads a palette of its own
               (see :ref:`sass-build-palette`)
=============  ====================================================  =====================================

``default`` is AdminLTE 4's palette, ``v3`` has the colors of AdminLTE 3 for
the skins in its style. AdminLTE's attribute ``data-lte-contrast="aa"`` is not
an option of the theme.

Bootstrap's colors ``primary``, ``secondary``, ``success``, ``info``,
``warning``, ``danger``, ``light`` and ``dark`` are always available. For each
color of the palette, the palette's stylesheet brings the classes ``.bg-*``,
``.text-bg-*``, ``.text-*``, ``.border-*``, ``.link-*``, ``.bg-gradient-*``,
``.card-*`` and ``.callout-*``. You can use them in your own templates, and in
settings that take a color name, such as the ``color`` of Vivace's stats block
(``vivace.admin.block.stats``):

.. code-block:: yaml

    # config/packages/vivace_admin.yaml
    vivace_admin:
        dashboard:
            blocks:
                - type: vivace.admin.block.stats
                  settings:
                      code: admin.order
                      text: Open orders
                      icon: 'fas fa-receipt'
                      color: teal

.. _skins-custom-colors:

Custom Colors and Skins
-----------------------

You can define colors and skins of your own without a Sass build. This example
is taken from the Vivace demo: a dark sidebar, a header in the color of the page
and a green primary color that is a little lighter in the dark color mode:

.. code-block:: yaml

    # config/packages/vivace_adminlte_theme.yaml
    vivace_adminlte_theme:
        skin: vivace
        colors:
            # a value per color mode; both carry white text
            brand: { light: '#08705F', dark: '#0A7A68' }
            # one value for both color modes
            ink: '#16171D'
            pending: '#F2C46D'
        skins:
            vivace:
                header: { background: body }
                sidebar: { background: ink, theme: dark }
                primary: brand

Colors
~~~~~~

Each entry of ``colors`` is a name and either one value or a value per color
mode (``light`` and ``dark``):

* The name consists of lowercase letters, digits and ``-`` and starts with a
  letter. It must not be the name of a color of Bootstrap or of the palette.
* A value is a hex color of the form ``#rrggbb``.
* With a value per color mode, both values must carry the same text color (both
  white or both black text), so that a colored region is right in both modes.
* A custom color gets everything a color of the palette has: the CSS variables
  for both color modes, all the classes listed above, and the tones for hover,
  active, links and subtle backgrounds, computed as Bootstrap computes them.

The theme puts white text on a color when white has a contrast of at least 4.5:1
on it, and black text otherwise. For a primary color, this decides the text of
the buttons: check your color with a WCAG contrast checker if you want white
text.

Skins
~~~~~

Each entry of ``skins`` defines a skin with three keys:

``header`` and ``sidebar``
    ``background``: ``body``, ``body-secondary`` or ``body-tertiary`` (Bootstrap's
    surfaces), a color name (Bootstrap, the palette or a custom color) or
    ``gradient-<color>``. The default is ``body`` for the header and
    ``body-secondary`` for the sidebar.

    ``theme``: ``light``, ``dark`` or ``page`` (follows the color mode of the
    page). Without it, a region on a surface follows the page, and a region on a
    color gets the mode its text needs (white text gives ``dark``).

``primary``
    ``primary`` (Bootstrap's blue, the default) or a color name.

A skin of your own must not have the name of a preset.

.. _skins-colors-route:

Serving the Stylesheet of Custom Colors
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

The theme generates the stylesheet of your custom colors when the container is
built and serves it from a controller, not as an inline style. Import the route
of the bundle for it:

.. code-block:: yaml

    # config/routes/vivace_adminlte_theme.yaml
    vivace_adminlte_theme:
        resource: '@VivaceAdminlteThemeBundle/config/routes.php'

The route ``vivace_adminlte_theme_colors`` serves the stylesheet at
``/bundles/vivaceadminltetheme/custom-colors.css``, next to the theme's other
files. The layouts link it with a version of the colors in the URL, so browsers
keep it until the colors change. Two things are required:

* Your web server hands a request for a missing file below ``/bundles/`` to the
  front controller, as Symfony's usual configuration does (``try_files $uri
  /index.php...``), instead of answering it with a 404 itself.
* The stylesheet is reachable **without login**, because the login page loads
  it too. See :ref:`security-colors`.

To serve the stylesheet at another path, define a route of the same name with
the controller ``Vivace\AdminlteThemeBundle\Controller\ColorsController``
instead of importing the bundle's routes; the templates link it by the name.
The Vivace demo does so, because PHP's built-in web server answers a request
for a missing file in an existing directory itself:

.. code-block:: yaml

    # config/routes/vivace_adminlte_theme.yaml
    vivace_adminlte_theme_colors:
        path: /theme/custom-colors.css
        controller: Vivace\AdminlteThemeBundle\Controller\ColorsController
        methods: [GET, HEAD]

Without custom colors, the route answers with a 404 and the layouts do not link
it.

.. seealso::

    To change the look beyond colors, or to load a palette of your own, see
    :doc:`The Look and Custom Sass Builds </sass-build>`.
