Security
========

Content Security Policy
-----------------------

The theme is built so that a strict `Content Security Policy`_ is possible:

* Its templates contain no inline scripts and no inline event handlers. All
  behavior comes from the scripts ``app.js`` and ``head.js`` of the bundle,
  through data attributes and Stimulus controllers. Vivace's options and texts
  for the scripts are in ``<meta>`` tags.
* Its markup has no ``style`` attributes. Only Vivace's field options
  ``header_style`` and ``row_align`` render them, if your admin classes use
  them. Column widths of inline tables are set by a script.
* The stylesheet of custom colors is a file served by a route, not an inline
  style.
* Scripts, stylesheets and fonts all come from your application's
  ``bundles/vivaceadminltetheme/`` directory; the theme loads nothing from other
  hosts.
* Bootstrap's stylesheet embeds some icons of form controls as ``data:`` SVG
  images, so a policy that restricts images needs ``img-src 'self' data:``.

Templates, scripts and styles of your own, and of other bundles, need to follow
the same rules for a strict policy to work.

.. _security-colors:

The Stylesheet of Custom Colors
-------------------------------

With custom colors, every page of the admin and the login page load the
stylesheet of the route ``vivace_adminlte_theme_colors``. It must be reachable
without login. Check your ``access_control`` rules: a rule such as
``{ path: ^/, roles: ROLE_USER }`` covers its path as well. Allow the path
explicitly, before such a rule:

.. code-block:: yaml

    # config/packages/security.yaml
    security:
        # ...
        access_control:
            - { path: ^/login$, roles: PUBLIC_ACCESS }
            # the stylesheet of custom colors, also needed by the login page
            - { path: '^/bundles/vivaceadminltetheme/custom-colors\.css$', roles: PUBLIC_ACCESS }
            - { path: ^/, roles: ROLE_USER }

If you serve the stylesheet at a path of your own (see
:ref:`skins-colors-route`), allow that path instead. The stylesheet contains
nothing but the configured colors.

.. tip::

    A functional test that fetches the stylesheet without login guards this
    configuration.

Error Pages
-----------

The theme's error page shows the status code and a general text for it, never
details of the error, since anyone can see it. See :doc:`Login, Error and Other
Pages </standalone-pages>`.

Cookies and Browser Storage
---------------------------

The theme keeps a few settings of the user's interface in the browser. None of
them identifies the user:

==================================  ===============  ===================================================
Name                                Kind             Content
==================================  ===============  ===================================================
``vivace_sidebar_hide``             cookie           Whether the sidebar is collapsed (wide screens)
``vivace_sidebar_open``             cookie           The menu groups the user opened
``vivace_sidebar_closed``           cookie           The menu groups the user closed
``vivace-theme-color-mode``         local storage    The chosen color mode
``vivace-theme-sidebar-hold``       session storage  For one page load: the collapsed sidebar stays open
                                                     after a click on one of its links
==================================  ===============  ===================================================

The cookies are read by the server, so that a page renders the sidebar and the
menu in the right state without a jump.

.. _`Content Security Policy`: https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP
