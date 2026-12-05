Layout
======

The theme places Vivace's layout into the regions of AdminLTE 4:

* the **header** with the sidebar toggle, the entries of your application, the
  fullscreen and color mode toggles, the "add" menu and the user menu;
* the **sidebar** with the brand, the search field, the menu and an optional
  footer;
* the **content header** with the page title, the breadcrumb and a toolbar
  with the tabs of the page, its actions and the switch between list modes;
* the **content**, with flash messages above it;
* the **footer**, when your layout fills the block ``footer``.

A page with one action shows it as a button; with two or more, they are in a
dropdown menu "Actions".

.. _layout-color-mode:

Color Mode
----------

The admin has a light and a dark color mode. The toggle in the header offers
both and "auto", which follows the operating system. The user's choice is kept
in the browser (in its local storage); without one, the option
``color_mode.default`` applies:

.. code-block:: yaml

    # config/packages/vivace_adminlte_theme.yaml
    vivace_adminlte_theme:
        color_mode:
            default: light
            toggle: false

A small script in the ``<head>`` of each page sets the color mode before the
browser paints, so a dark page does not flash white while it loads. With
``auto``, the page also follows when the operating system switches its mode.

.. _layout-sidebar:

Sidebar
-------

On wide screens (from Bootstrap's breakpoint ``lg`` on), the sidebar is beside
the page; on narrow screens, it opens over the page. The toggle in the header
collapses and opens it.

With ``sidebar.mini: true`` (the default), the collapsed sidebar stays visible
as a narrow bar of icons and opens while the pointer is over it. With ``false``,
it hides completely. ``sidebar.collapsed: true`` collapses it on a user's first
visit:

.. code-block:: yaml

    # config/packages/vivace_adminlte_theme.yaml
    vivace_adminlte_theme:
        sidebar:
            mini: true
            collapsed: true

On wide screens, the theme remembers whether the user collapsed the sidebar,
in the cookie ``vivace_sidebar_hide``. The server reads it, so the next page
renders in the same state without a jump. On narrow screens the state is not
kept.

The menu, the search field and the footer of the sidebar are described in
:doc:`Sidebar and Menu </sidebar>`.

Header and Footer
-----------------

``layout.fixed_header`` (on by default) keeps the header in place while the
page scrolls; ``layout.fixed_footer`` does the same for the footer.
``layout.fullscreen`` shows AdminLTE's fullscreen toggle, and
``layout.compact`` turns on AdminLTE's compact mode: a lower header and brand
and tighter menu entries, while text, forms and tables keep their size:

.. code-block:: yaml

    # config/packages/vivace_adminlte_theme.yaml
    vivace_adminlte_theme:
        layout:
            fixed_footer: true
            fullscreen: false
            compact: true

The footer exists only when your layout fills the block ``footer`` (see
`Extending the Layout`_).

.. _layout-breadcrumb:

Breadcrumb
----------

The option ``layout.breadcrumb`` chooses the place of the breadcrumb:

``content`` (default)
    AdminLTE's place: right of the page title, below it on narrow screens.

``header``
    As in Vivace's own layout: in the header bar after the sidebar toggle, in
    the colors of the bar, on one line with an ellipsis at a long last entry,
    and hidden on narrow screens. The page title, its tabs and its actions then
    share one line, which saves height.

.. _layout-brand:

Logo and Brand
--------------

The brand at the top of the sidebar shows a logo and a text and links to the
dashboard. The options ``brand.*`` change them:

.. code-block:: yaml

    # config/packages/vivace_adminlte_theme.yaml
    vivace_adminlte_theme:
        brand:
            url: /
            text: Example
            logo:
                light: images/logo.svg
                dark: images/logo-on-dark.svg
                mini_light: images/symbol.svg
                mini_dark: images/symbol-on-dark.svg

* ``url`` is the link of the brand; the default is the dashboard.
* ``text`` is the text next to the logo; the default is ``vivace_admin.title``.
* ``logo.light`` and ``logo.dark`` are the logo on a light and on a dark
  background, as asset paths. ``mini_light`` and ``mini_dark`` are the symbol
  that the collapsed sidebar shows.

Missing values fall back: ``light`` to ``vivace_admin.title_logo``, ``dark`` and
``mini_light`` to ``light``, ``mini_dark`` to ``mini_light`` and then to
``dark``. An empty value counts as missing.

Vivace's option ``vivace_admin.options.logo_content`` (``text``, ``icon`` or
``all``) still decides whether the brand shows the text, the logo or both. The
text is also the alternative text of the logo.

In the sidebar, the variant follows the color mode of the sidebar, not of the
page: a dark sidebar shows the dark logo in the light color mode as well. The
login and error pages show the variant for the color mode of the page.

Extending the Layout
--------------------

A layout of your own extends Vivace's layout as before and overrides its
blocks. Configure it as usual:

.. code-block:: yaml

    # config/packages/vivace_admin.yaml
    vivace_admin:
        templates:
            layout: admin/layout.html.twig

The template extends ``@VivaceAdmin/standard_layout.html.twig``, which resolves
to the theme's layout. The content of your blocks needs Bootstrap 5 markup:

.. code-block:: html+twig

    {# templates/admin/layout.html.twig #}
    {% extends '@VivaceAdmin/standard_layout.html.twig' %}

    {% block adminlte4_navbar_items %}
        {# entries of your own in the header, left of the fullscreen and color mode toggles #}
        <li class="nav-item">
            <a class="nav-link" href="{{ path('help') }}" title="Help">
                <i class="fas fa-circle-question" aria-hidden="true"></i>
            </a>
        </li>
    {% endblock %}

    {% block vivace_top_nav_menu_user_block %}
        <li class="nav-item dropdown user-menu">
            <a class="nav-link" data-bs-toggle="dropdown" href="#" role="button" aria-expanded="false">
                <i class="fas fa-user" aria-hidden="true"></i> {{ app.user.userIdentifier }}
            </a>
            <ul class="dropdown-menu dropdown-menu-end">
                <li><a class="dropdown-item" href="{{ path('app_logout') }}">Log out</a></li>
            </ul>
        </li>
    {% endblock %}

The header is a Bootstrap navbar: entries are ``li.nav-item`` elements with an
``a.nav-link`` inside, in a ``ul.navbar-nav``.

Vivace's block names stay the same, among them ``vivace_nav``,
``vivace_top_nav_menu``, ``vivace_top_nav_menu_add_block``,
``vivace_top_nav_menu_user_block``, ``vivace_left_side``, ``logo``,
``vivace_side_nav``, ``vivace_sidebar_search``, ``side_bar_before_nav``,
``side_bar_nav``, ``side_bar_after_nav``, ``side_bar_after_nav_content``,
``vivace_page_content``, ``vivace_page_content_header``,
``vivace_page_content_nav``, ``vivace_breadcrumb``, ``vivace_admin_content``,
``notice``, ``footer``, ``meta_tags``, ``stylesheets`` and ``javascripts``.

The theme adds three blocks to the header:

``adminlte4_navbar_items``
    Empty; entries of your application, left of the toggles.

``adminlte4_fullscreen_toggle``
    The fullscreen toggle (option ``layout.fullscreen``).

``adminlte4_color_mode_toggle``
    The color mode toggle (option ``color_mode.toggle``).

.. note::

    The block ``admin_lte_skin_class`` no longer holds an AdminLTE 2 skin
    class: the theme puts the class ``sidebar-mini`` there (option
    ``sidebar.mini``). A layout that overrides the block with a skin class
    turns the icon bar off.
