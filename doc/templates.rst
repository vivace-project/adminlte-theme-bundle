Templates and Twig
==================

How the Theme Replaces Templates
--------------------------------

The theme ships its own versions of the templates of the core packages, under
the same names. They are found before the originals in the Twig namespaces
``@VivaceAdmin``, ``@VivaceAdminORM``, ``@VivaceForm``, ``@VivaceTwig`` and
``@VivaceBlock``. Namespaces of packages that are not installed are skipped.

For a name such as ``@VivaceAdmin/CRUD/base_list.html.twig``, Twig looks in
this order:

#. your application's override in ``templates/bundles/VivaceAdminBundle/``;
#. the theme's version;
#. the original of the core package.

``@!VivaceAdmin/CRUD/base_list.html.twig`` still names the original of the
core package, with its Bootstrap 3 markup. Templates the theme does not replace
come from the core package as before. To see which file a name resolves to,
run:

.. code-block:: terminal

    $ php bin/console debug:twig @VivaceAdmin/CRUD/base_list.html.twig

Overriding Templates
--------------------

Your application's templates in ``templates/bundles/VivaceAdminBundle/`` (and
the other ``templates/bundles/`` directories of the core packages) still take
precedence over the theme's. That is intended, but it also means that each such
override must be moved to Bootstrap 5 markup, or removed.

An override that changes only some blocks extends the theme's version under
the theme's namespace, ``@VivaceAdminlteTheme/vivace/<namespace>/<path>``:

.. code-block:: html+twig

    {# templates/bundles/VivaceAdminBundle/CRUD/base_list.html.twig #}
    {% extends '@VivaceAdminlteTheme/vivace/VivaceAdmin/CRUD/base_list.html.twig' %}

    {% block list_footer %}
        {{ parent() }}
        <p class="small text-body-secondary px-3">Prices include VAT.</p>
    {% endblock %}

Extending ``@!VivaceAdmin/...`` instead gives you the core's original with
Bootstrap 3 markup. For a template the theme does not replace, that original
is the right parent.

Templates of your own that extend a ``@VivaceAdmin/...`` name, for example
field templates of an admin class, get the theme's version as their parent.
Their own markup needs Bootstrap 5 as well.

The Theme's Own Templates
-------------------------

Besides the replaced templates, the theme has templates of its own in the
namespace ``@VivaceAdminlteTheme``:

======================================================  =============================================================
Template                                                Purpose
======================================================  =============================================================
``@VivaceAdminlteTheme/security/layout.html.twig``      Layout of login and two-factor pages
``@VivaceAdminlteTheme/error.html.twig``                Error page
``@VivaceAdminlteTheme/standalone_layout.html.twig``    Base of the pages outside the admin
``@VivaceAdminlteTheme/standalone_logo.html.twig``      The logo on the pages outside the admin
``@VivaceAdminlteTheme/form/layout.html.twig``          Form theme for forms outside Vivace
``@VivaceAdminlteTheme/meta.html.twig``                 Vivace's meta tags for the scripts, for a layout of your own
``@VivaceAdminlteTheme/brand.html.twig``                The brand at the top of the sidebar
``@VivaceAdminlteTheme/color_mode_toggle.html.twig``    The color mode toggle of the header
======================================================  =============================================================

See :doc:`Login, Error and Other Pages </standalone-pages>` for the layouts and
:ref:`Forms of Your Own <forms-own>` for the form theme.

The Twig Global ``adminlte4``
-----------------------------

The global ``adminlte4`` holds the theme's options except ``colors`` and
``skins`` (for example ``adminlte4.layout.breadcrumb``), and values resolved
from them:

``adminlte4.skin``
    The resolved skin: ``name``, ``palette``, ``header.class`` and
    ``header.theme``, ``sidebar.class`` and ``sidebar.theme`` (the classes and
    the ``data-bs-theme`` of the regions, ``null`` for a region that follows the
    page), ``primary`` (the value of ``data-lte-primary``, ``null`` for
    Bootstrap's blue) and ``colors`` (the version of the custom colors, ``null``
    without them).

``adminlte4.select.enhanced``
    Whether select boxes get Tom Select: ``select.enabled``, else Vivace's
    ``use_select2``.

``adminlte4.brand.name``
    The text of the brand: ``brand.text``, else Vivace's ``title``.

``adminlte4.brand.logos``
    The logo variants ``light``, ``dark``, ``mini_light`` and ``mini_dark``,
    each with its fallback (see :ref:`Logo and Brand <layout-brand>`).

For example, a template of your own can follow the header of the skin:

.. code-block:: html+twig

    {# templates/admin/toolbar.html.twig #}
    <div class="{{ adminlte4.skin.header.class }}"
        {%- if adminlte4.skin.header.theme %} data-bs-theme="{{ adminlte4.skin.header.theme }}"{% endif %}>
        ...
    </div>

Twig Filters
------------

The filters translate values of Vivace and of admin classes that still carry
AdminLTE 2 or Bootstrap 3 classes. The theme's templates apply them, and you
can use them in templates of your own:

``adminlte4_card_class``
    Vivace's ``box_class`` to card classes: ``'box box-primary'`` becomes
    ``'card card-primary card-outline'``, ``'box box-solid box-danger'``
    becomes ``'card card-danger'``. Card classes and other classes are kept.

``adminlte4_color``
    An AdminLTE 2 color name to a Bootstrap 5 color: ``aqua`` becomes ``info``,
    ``green`` becomes ``success``, ``default`` and ``gray`` become
    ``secondary``. A prefix ``bg-``, ``label-``, ``btn-`` or ``text-`` is
    removed (``bg-red`` becomes ``danger``); other names are kept.

``adminlte4_class``
    Bootstrap 3 utility classes to Bootstrap 5 ones: ``hidden`` and ``hide``
    become ``d-none``, ``pull-right`` ``float-end``, ``pull-left``
    ``float-start``, ``sr-only`` ``visually-hidden``, and ``col-xs-*``
    becomes ``col-*``.

.. code-block:: html+twig

    <span class="badge text-bg-{{ status_color|adminlte4_color }}">{{ status }}</span>

Twig Functions
--------------

``adminlte4_filter_placement(admin, modal = false)``
    Where the list shows the filters of an admin: ``columns`` maps column names
    to the filters under them, ``panel`` lists the filters placed in the panel.
    See :doc:`Lists and Filters </lists>`.

``adminlte4_panel_filters(admin, form, placement)``
    The filters of Vivace's panel and its dropdown: those placed there, and
    those of a column that the list has not rendered. ``placement`` is the
    result of ``adminlte4_filter_placement()``.

Translations
------------

The theme's texts are in the translation domain ``VivaceAdminlteThemeBundle``,
in English and German. To change a text or add a language, add a file of that
domain to your application, for example
``translations/VivaceAdminlteThemeBundle.fr.yaml``. The other texts come from
Vivace's domain ``VivaceAdminBundle``.

New Versions of the Core Packages
---------------------------------

A new version of a core package can change a template that the theme replaces.
The theme's test suite compares each replaced template with the original of the
core package, so that such a change is carried over into the theme.
