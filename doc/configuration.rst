Configuration Reference
=======================

The theme works without any configuration. To change it, create the file
``config/packages/vivace_adminlte_theme.yaml``. These are all options with
their default values:

.. code-block:: yaml

    # config/packages/vivace_adminlte_theme.yaml
    vivace_adminlte_theme:
        # colors of header, sidebar and primary color: a preset or a skin of your own
        skin: default
        # AdminLTE's color palette: default (AdminLTE 4), v3 (the colors of AdminLTE 3)
        # or none (your own Sass build)
        palette: default
        # colors of your own: name: '#rrggbb' or { light: '#rrggbb', dark: '#rrggbb' }
        colors: {}
        # skins of your own
        skins: {}

        color_mode:
            # light, dark or auto (follows the operating system), until the user switches
            default: auto
            # the color mode toggle in the header
            toggle: true

        sidebar:
            # a collapsed sidebar stays visible as a bar of icons instead of hiding
            mini: true
            # the sidebar is collapsed on the first visit
            collapsed: false

        brand:
            # the link of the logo; default: the dashboard
            url: ~
            # the text next to the logo; default: vivace_admin.title
            text: ~
            logo:
                # logo on a light background (an asset path)
                light: ~
                # logo on a dark background
                dark: ~
                # symbol of the collapsed sidebar, light background
                mini_light: ~
                # symbol of the collapsed sidebar, dark background
                mini_dark: ~

        layout:
            fixed_header: true
            fixed_footer: false
            # the fullscreen toggle in the header, left of the color mode toggle
            fullscreen: true
            # AdminLTE's compact mode: a lower header, tighter menu entries
            compact: false
            # content (right of the page title) or header (in the header bar)
            breadcrumb: content

        select:
            # Tom Select for select boxes; null follows vivace_admin.options.use_select2
            enabled: ~

        list:
            # panel (Vivace's filter panel) or column (under the column of the filter's name)
            filter_position: panel

You can also list the options with their descriptions in your application:

.. code-block:: terminal

    $ php bin/console config:dump-reference vivace_adminlte_theme

Invalid values stop the application from starting: an unknown skin or color, a
color that is no hex value of the form ``#rrggbb``, a preset that needs the
other palette. The message names the valid values where there is a list of
them.

Options
-------

``skin``, ``palette``, ``colors`` and ``skins``
    The colors of the header, the sidebar and the primary color. See
    :doc:`Skins and Colors </skins-and-colors>`.

``color_mode.default``
    The color mode a user sees before choosing one with the toggle: ``light``,
    ``dark`` or ``auto``, which follows the operating system. The user's choice
    is kept in the browser. See :ref:`Color Mode <layout-color-mode>`.

``color_mode.toggle``
    Shows the color mode toggle in the header.

``sidebar.mini``
    A collapsed sidebar stays visible as a narrow bar of icons. With ``false``,
    it hides completely.

``sidebar.collapsed``
    The sidebar is collapsed on a user's first visit. After that, the theme
    remembers what the user chose. See :ref:`Sidebar <layout-sidebar>`.

``brand.url``, ``brand.text`` and ``brand.logo``
    The link, the text and the logo variants of the brand at the top of the
    sidebar, also used on the login and error pages. See :ref:`Logo and Brand
    <layout-brand>`.

``layout.fixed_header`` and ``layout.fixed_footer``
    The header and the footer stay in place while the page scrolls. The footer
    only exists when your layout fills the block ``footer``.

``layout.fullscreen``
    Shows AdminLTE's fullscreen toggle in the header.

``layout.compact``
    AdminLTE's compact mode: a lower header and brand, tighter menu entries.
    Text, forms and tables keep their size.

``layout.breadcrumb``
    Where the breadcrumb shows: ``content`` (right of the page title) or
    ``header`` (in the header bar). See :ref:`Breadcrumb <layout-breadcrumb>`.

``select.enabled``
    Turns select boxes into Tom Select fields. ``null`` follows Vivace's option
    ``vivace_admin.options.use_select2``. See :ref:`Select Boxes
    <forms-select>`.

``list.filter_position``
    The default position of the list filters: ``panel`` or ``column``. A filter
    overrides it with its own option. See :doc:`Lists and Filters </lists>`.

Vivace's Options
----------------

The theme honors the options of ``vivace_admin`` that concern the interface:

* ``title`` and ``title_logo``: the default text and logo of the brand;
* ``search``: the search field at the top of the sidebar;
* ``options.logo_content``: whether the brand shows the text, the logo or both;
* ``options.confirm_exit``: the warning before leaving a form with unsaved
  changes;
* ``options.use_stickyforms``: the form actions stay at the bottom of the
  window while a long form scrolls (not together with ``layout.fixed_footer``,
  whose footer would cover them);
* ``options.html5_validate``, ``options.form_type`` (``horizontal`` as well),
  ``options.js_debug``, ``options.list_action_button_content``,
  ``options.dropdown_number_groups_per_colums``, ``options.pager_links``,
  ``options.lock_protection`` and ``options.mosaic_background``;
* ``options.use_select2``: the default of ``select.enabled``.

These options have no effect with the theme:

* ``options.skin``: the theme sets it to ``null``, so the admin loads no
  AdminLTE 2 skin. Use ``skin`` of the theme instead;
* ``options.use_icheck`` and ``options.use_bootlint``: the theme ships neither
  iCheck nor Bootlint.

.. _configuration-assets:

Assets
------

The theme sets the stylesheets and scripts of the admin
(``vivace_admin.assets.stylesheets`` and ``javascripts``) to its own files:

* ``bundles/vivaceadminltetheme/app.css`` and ``app.js``: the theme;
* ``bundles/vivaceadminltetheme/colors.css`` or ``colors-v3.css``: the color
  palette chosen with ``palette`` (none with ``palette: none``);
* ``bundles/vivaceform/app.css`` and ``app.js``: the date picker of
  ``vivace-project/form-extensions``, which needs no jQuery and stays.

The admin's own ``bundles/vivaceadmin/app.css`` and ``app.js`` are removed,
even if your configuration still lists them.

To add files of your own, use ``extra_stylesheets`` and ``extra_javascripts``
as usual. To replace a file of the theme, remove it with ``remove_stylesheets``
or ``remove_javascripts`` and add yours:

.. code-block:: yaml

    # config/packages/vivace_admin.yaml
    vivace_admin:
        assets:
            extra_stylesheets:
                - css/admin.css

.. caution::

    A list of your own in ``assets.stylesheets`` or ``assets.javascripts`` does
    not replace the theme's files: Symfony merges it with the list the theme
    sets, so both are loaded.
