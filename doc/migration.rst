Migrating a Project
===================

An admin without templates, styles or scripts of its own needs nothing but the
:doc:`installation </index>`. This page is for an admin that has them: layouts,
template overrides, form themes, field templates, a login with two factors,
Stimulus controllers or jQuery code. They were written for Bootstrap 3,
AdminLTE 2 and jQuery, and need to be moved.

The quickest order: install the theme, click through all pages, then search
your code for Bootstrap 3 markup, JavaScript, styles and tests, as listed
below.

Installation and Configuration
------------------------------

* Install the bundle and its assets (see :doc:`/index`).
* Remove ``vivace_admin.options.skin``: the theme sets it to ``null``, and an
  AdminLTE 2 skin of your own would only load its stylesheet for nothing.
  ``use_icheck`` has no effect and can go as well.
* Remove logo blocks of your own from the layout; the logos belong to the option
  ``brand.logo`` (a light and a dark variant, a symbol for the icon bar). See
  :ref:`Logo and Brand <layout-brand>`.
* Choose a skin or create one (see :doc:`/skins-and-colors`). With custom
  colors, import the route and check that the stylesheet is reachable without
  login (see :ref:`security-colors`).

Templates
---------

Layout
~~~~~~

The blocks of the layout stay the same, but their content needs Bootstrap 5
markup (see :doc:`/layout`). Typical places:

* the user menu in the header (``vivace_top_nav_menu_user_block``): an
  ``li.nav-item`` with an ``a.nav-link``;
* the sidebar footer (``side_bar_after_nav_content``): links in the markup of
  the menu (see :doc:`/sidebar`);
* blocks for the AdminLTE 2 skin class (``admin_lte_skin_class`` with
  ``skin-black`` and the like): remove them. The icon bar is the option
  ``sidebar.mini``.

Template Overrides
~~~~~~~~~~~~~~~~~~

Overrides in ``templates/bundles/VivaceAdminBundle/`` win against the theme
(see :doc:`/templates`):

* Many of them are no longer needed with the theme, for example overrides for
  column widths in inline tables, which are now the attribute
  ``data-col-width``.
* Overrides in a wrong directory, for example one level too deep, never applied
  anyway. ``php bin/console debug:twig <name>`` shows which file is used.
* An override that extends ``@!VivaceAdmin/...`` to change a block gets
  Vivace's original with Bootstrap 3 markup. Extend
  ``@VivaceAdminlteTheme/vivace/VivaceAdmin/...`` instead.

Login and Two-Factor Pages
~~~~~~~~~~~~~~~~~~~~~~~~~~

Move them to the theme's login layout (see :doc:`/standalone-pages`). Glyphicons,
``has-feedback``, ``col-xs-*``, ``btn-block`` and ``div.checkbox`` go away.

Field Templates, Form Themes and Pages of Your Own
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

Replace Bootstrap 3 and AdminLTE 2 classes:

+-----------------------------------------------+---------------------------------------------------+
| Old                                           | New                                               |
+===============================================+===================================================+
| ``btn-default``                               | ``btn-outline-secondary``                         |
+-----------------------------------------------+---------------------------------------------------+
| ``span.input-group-btn`` around buttons       | the buttons directly in ``.input-group``          |
+-----------------------------------------------+---------------------------------------------------+
| ``input-group-addon``                         | ``input-group-text``                              |
+-----------------------------------------------+---------------------------------------------------+
| ``form-group``                                | ``mb-3``                                          |
+-----------------------------------------------+---------------------------------------------------+
| ``control-group``, ``has-error``              | Vivace's ``vivace-ba-field-error``, or            |
|                                               | ``is-invalid`` on the field                       |
+-----------------------------------------------+---------------------------------------------------+
| ``help-block``                                | ``form-text``; for errors ``invalid-feedback``    |
+-----------------------------------------------+---------------------------------------------------+
| ``div.checkbox > label > input``              | ``div.form-check > input.form-check-input``       |
+-----------------------------------------------+---------------------------------------------------+
| ``select.form-control``                       | ``select.form-select``                            |
+-----------------------------------------------+---------------------------------------------------+
| ``label label-primary``                       | ``badge text-bg-primary``                         |
+-----------------------------------------------+---------------------------------------------------+
| ``bg-yellow``, ``bg-red``, ``bg-green``       | ``text-bg-warning``, ``text-bg-danger``,          |
|                                               | ``text-bg-success``                               |
+-----------------------------------------------+---------------------------------------------------+
| ``text-muted``                                | ``text-body-secondary``                           |
+-----------------------------------------------+---------------------------------------------------+
| ``sr-only``                                   | ``visually-hidden``                               |
+-----------------------------------------------+---------------------------------------------------+
| ``pull-right``, ``pull-left``                 | ``float-end``, ``float-start``                    |
+-----------------------------------------------+---------------------------------------------------+
| ``col-xs-*``                                  | ``col-*``                                         |
+-----------------------------------------------+---------------------------------------------------+
| ``btn-block``                                 | ``w-100``, or ``d-grid`` around the buttons       |
+-----------------------------------------------+---------------------------------------------------+
| ``table-condensed``                           | ``table-sm``                                      |
+-----------------------------------------------+---------------------------------------------------+
| ``data-toggle``, ``data-target``,             | ``data-bs-toggle``, ``data-bs-target``,           |
| ``data-dismiss``                              | ``data-bs-dismiss``                               |
+-----------------------------------------------+---------------------------------------------------+
| ``glyphicon glyphicon-*``                     | Font Awesome (``fas fa-*``)                       |
+-----------------------------------------------+---------------------------------------------------+
| ``box``, ``box-header``, ``box-title``,       | ``card``, ``card-header``, ``card-title``,        |
| ``box-body``, ``box-tools``, ``btn-box-tool`` | ``card-body``, ``card-tools``, ``btn-tool``       |
+-----------------------------------------------+---------------------------------------------------+
| modal: ``h4.modal-title``, ``button.close``   | ``h5.modal-title``, ``button.btn-close``          |
| with ``&times;``                              |                                                   |
+-----------------------------------------------+---------------------------------------------------+
| ``main-sidebar``, ``content-wrapper``,        | ``app-sidebar``, ``app-main``, ``app-header``     |
| ``main-header``                               |                                                   |
+-----------------------------------------------+---------------------------------------------------+

Where you cannot change a value yourself, for example a class that an admin
class passes to a template, the theme's Twig filters ``adminlte4_class``,
``adminlte4_color`` and ``adminlte4_card_class`` translate the common ones (see
:doc:`/templates`).

Forms of Your Own
~~~~~~~~~~~~~~~~~

Forms outside Vivace's admin forms get the form themes of your application
(``twig.form_themes``), and Vivace's jQuery no longer turns their select boxes
into Select2: it did so for every select box of a page. Render them with
``@VivaceAdminlteTheme/form/layout.html.twig`` (see :ref:`Forms of Your Own
<forms-own>`).

When you move such a form to Bootstrap 5:

* A class in ``row_attr`` replaces the ``mb-3`` of the row in Bootstrap 5's form
  layout (Bootstrap 4's layout appended ``form-group`` to it).
* Column classes such as ``col-md-6`` need a ``.row`` around them; Bootstrap 3
  floated them without one. Put them on a wrapper and keep ``mb-3`` on the
  field's row (``form_row(child, {row_class: 'mb-3'})``). A column that carries
  the field's own frame, such as the frame the theme draws around expanded
  choices, would stick out to the left, since columns start in the gutter.
  Corrections such as ``padding-left: 0`` on the first column can go.

Other Details
~~~~~~~~~~~~~

* ``<code>`` shows in the text color of the primary color; corrections of your
  own against Bootstrap's pink are no longer needed.
* Check the translation keys of the templates you touch anyway: a wrong key
  shows as the key itself, which is easy to overlook in pages that are rarely
  visited.

Admin Classes
-------------

* ``box_class`` with AdminLTE 2 classes keeps working (see :doc:`/forms`). For
  a uniform look, remove values of your own such as ``box box-info`` and let
  Vivace's default apply.
* A field whose label only repeats the title of its card, for example a table
  of rules in a card of the same name: set ``'label' => false`` and use a field
  template that takes the whole width.
* A sortable multiple choice needs ``by_reference: false``.

JavaScript
----------

* **There is no jQuery.** ``$``, ``jQuery``, ``window.Admin``
  (``Admin.setup_select2``, ``Admin.get_select2_width`` ...), Select2, iCheck,
  X-editable and jQuery UI are gone. Move code of your own that uses them,
  preferably to Stimulus controllers (see :doc:`/javascript`).
* **Bootstrap's API:** ``$(modal).modal('show')`` becomes
  ``window.bootstrap.Modal.getOrCreateInstance(modal).show()``, and
  ``$(tab).tab('show')`` becomes
  ``window.bootstrap.Tab.getOrCreateInstance(tab).show()``.
* **Select boxes:** instead of calling ``select2()`` on a new select box, set
  ``data-controller="vivace-select"`` on it; Tom Select starts by itself.
  Changes arrive as native ``change`` events.
* **Selectors against Vivace's markup:** "Add new" in a collection is a button
  with ``data-action="vivace-association#append"`` (formerly
  ``a[onclick*="start_field_retrieve"]``); its URL is in
  ``data-vivace-association-append-url-value`` on the field container. Tabs are
  ``[data-bs-toggle="tab"]``. Field containers are
  ``[id^="vivace-ba-field-container-"]`` instead of ``.form-group``.
* **Tom Select's dropdowns** are attached to the body of the page, not to the
  field (except in a modal). Code or tests that look for ``.ts-dropdown`` inside
  the field do not find them there.
* **Blocks of Vivace's templates that carried JavaScript are gone**, so
  overrides of them have no effect: ``batch_javascript`` (the batch actions are
  the controller ``vivace-batch``), and the autocomplete's
  ``vivace_type_model_autocomplete_ajax_request_parameters``,
  ``vivace_type_model_autocomplete_dropdown_item_format``,
  ``vivace_type_model_autocomplete_selection_format`` and
  ``vivace_type_model_autocomplete_select2_options_js``. The event
  ``vivace-autocomplete:options`` replaces them (see :doc:`/javascript`).
* **A build of your own,** for example with Webpack Encore, bundles neither
  Bootstrap nor jQuery; it uses ``window.bootstrap``.

Styles
------

* Remove the CSS of your project for AdminLTE 2 and Bootstrap 3: the login box,
  the logo in the header, ``skin-*``, ``main-sidebar``, the sidebar footer,
  corrections of grid gutters and inline tables. In practice, this is a large
  part of an admin stylesheet of your own.
* Replace fixed colors with Bootstrap's CSS variables (``var(--bs-body-bg)``,
  ``var(--bs-border-color)``, ``var(--bs-primary)``, ``var(--bs-tertiary-bg)``,
  ``var(--bs-secondary-color)``, ``var(--bs-danger)`` ...); only then is the dark
  color mode right.
* Adapt striped tables of your own to the look; the theme does not stripe
  tables.
* Move pages outside Vivace's layout that have AdminLTE 2 colors built in, for
  example an API documentation page, to the new colors.

Tests
-----

* Adapt selectors: ``.box-title`` to ``.card-title``,
  ``.nav-tabs a[data-toggle="tab"]`` to ``.nav-tabs [data-bs-toggle="tab"]``,
  ``.label-primary`` to ``.badge.text-bg-primary``, and the markup of your
  sidebar footer.
* Tests that imitate adding a row to a collection read the URL from the data
  attribute instead of an inline script.
* JavaScript tests without a real Bootstrap need a stand-in for
  ``window.bootstrap.Modal`` and ``Tab``.
* A test that fetches the stylesheet of custom colors without login guards the
  firewall configuration.

Operation
---------

* After a change of the configuration in the ``prod`` environment, clear the
  cache.
* ``assets:install`` belongs to the deployment; the theme serves its files from
  ``bundles/vivaceadminltetheme/``.
* Vivace's asset package adds the modification time of each file to its URL,
  so browsers load the theme's files again after an update. While testing on a
  running system, a hard reload helps.

Pitfalls
--------

* **Tables in card bodies without padding** (``.card-body.p-0``): AdminLTE gives
  the first and the last cell of such a table a padding of 1.5rem. Its selector
  also reaches the cells of a table nested in a cell; the theme gives a nested
  ``.table`` (also ``.table-sm``) the padding of its own cells back. A nested
  table without the class ``table`` keeps AdminLTE's padding: reset it with a
  more specific rule of your own.
* **A table at the end of a table cell**: a ``.table`` that is the last element
  in a cell of a table with lines has no line under its last row; the line of
  the cell closes it, so the two do not stand one above the other. A nested
  table followed by more content in its cell, one in a ``.table-borderless``
  and a ``.table-bordered`` one keep their line.
* **A table that fills a table cell**: the cell leaves out as much of its own
  padding as the rows of the table have, above a table without a header that
  begins it and below a table that ends it. The first row then stands on the
  line of the label beside it, and the row is not higher than one with a
  value. Another element before or after the table keeps the padding of the
  cell.
* **Scrolling containers** (``.table-responsive``, which Vivace puts around
  lists and show pages) cut off anything of your own that leaves its cell, for
  example a CSS tooltip. The theme places its dropdowns and layers in the
  window for this reason; solutions of your own need the same, or
  ``overflow: visible`` on the container.

Limitations
-----------

* SonataUserBundle, SonataMediaBundle, SonataPageBundle and
  SonataClassificationBundle, which Vivace does not take over, require Sonata's
  own admin bundle and do not run next to Vivace. The theme does not cover
  them.
* There is deliberately no jQuery compatibility layer.
