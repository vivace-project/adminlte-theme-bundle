Login, Error and Other Pages
============================

Pages outside the admin, such as the login page, can look like the admin with
the theme's layouts. They load the admin's stylesheets and scripts, set the
color mode before the first paint and use the primary color of the skin.

Login and Two-Factor Pages
--------------------------

Extend the login layout and fill the block ``login_content``:

.. code-block:: html+twig

    {# templates/security/login.html.twig #}
    {% extends '@VivaceAdminlteTheme/security/layout.html.twig' %}

    {% block title %}Log in{% endblock %}

    {% block login_content %}
        <h1 class="login-box-msg h5">Log in</h1>

        {% if error %}
            <div class="alert alert-danger" role="alert">{{ error.messageKey|trans(error.messageData, 'security') }}</div>
        {% endif %}

        <form method="post" action="{{ path('app_login') }}">
            <div class="mb-3">
                <input type="text" class="form-control" name="_username" value="{{ last_username }}"
                       placeholder="Username" aria-label="Username" autocomplete="username" required autofocus>
            </div>
            <div class="mb-3">
                <input type="password" class="form-control" name="_password"
                       placeholder="Password" aria-label="Password" autocomplete="current-password" required>
            </div>
            <input type="hidden" name="_csrf_token" value="{{ csrf_token('authenticate') }}">
            <div class="d-grid">
                <button type="submit" class="btn btn-primary">Log in</button>
            </div>
        </form>
    {% endblock %}

The layout is AdminLTE's login page: a card with the brand in its header,
linked to the brand's URL. The brand shows the logo in the variant for the
color mode of the page and the text, as Vivace's option ``logo_content``
decides; without a logo, it shows the text. The blocks are ``title``,
``meta_tags``, ``stylesheets``, ``javascripts``, ``login_logo``,
``login_content`` and ``login_footer``, which renders below the card.

A two-factor page or a page to reset a password extends the same layout.
Render a Symfony form there with the theme's form theme for forms outside
Vivace (see :ref:`Forms of Your Own <forms-own>`):

.. code-block:: html+twig

    {# templates/security/reset_password.html.twig #}
    {% extends '@VivaceAdminlteTheme/security/layout.html.twig' %}

    {% form_theme form '@VivaceAdminlteTheme/form/layout.html.twig' %}

    {% block login_content %}
        {{ form(form) }}
    {% endblock %}

.. note::

    With custom colors, the login page loads their stylesheet as well, so it
    must be reachable without login. See :ref:`security-colors`.

Error Pages
-----------

The theme has an error page in the look of the admin, after AdminLTE's error
pages: the logo, the status code, a title and a sentence for it. It replaces
Symfony's error pages (404, 403, 500 and all other codes) when your application
adds this template:

.. code-block:: html+twig

    {# templates/bundles/TwigBundle/Exception/error.html.twig #}
    {% extends '@VivaceAdminlteTheme/error.html.twig' %}

The page offers two ways on:

* "Go to the start page" leads where the logo leads: ``brand.url``, else the
  dashboard. A visitor who is not logged in gets to the login page from there.
* "Back" shows only when the previous page is one of the application (a
  referrer of the same origin), not for a page opened from a bookmark, an email
  or another site. The Stimulus controller ``adminlte4-back`` decides that.

The texts are translated for the codes 400, 401, 403, 404, 405, 410, 429, 500
and 503; other server errors get the texts of 500, other client errors general
ones. The page shows no details of the error, since anyone can see it. It also
cannot show who is logged in: on a 404, Symfony does not know the user yet,
because routing comes before the firewall.

Its blocks are ``title``, ``meta_tags``, ``stylesheets``, ``javascripts``,
``error_logo``, ``error_content``, ``error_actions`` and ``error_footer``.

Symfony shows these pages only without debug. In the ``dev`` environment, it
shows its exception page instead; the error pages are then at ``/_error/404``,
``/_error/500`` and so on (the route ``_errors`` of FrameworkBundle, which the
Flex recipe of FrameworkBundle imports). Errors that occur before Twig can
render, for example while the container is built, still get Symfony's plain
page.

Other Pages Outside the Admin
-----------------------------

Other pages can build on the base of both layouts,
``@VivaceAdminlteTheme/standalone_layout.html.twig``, with the blocks
``title``, ``meta_tags``, ``stylesheets``, ``javascripts``, ``body_class`` and
``body``. ``@VivaceAdminlteTheme/standalone_logo.html.twig`` renders the logo:

.. code-block:: html+twig

    {# templates/maintenance.html.twig #}
    {% extends '@VivaceAdminlteTheme/standalone_layout.html.twig' %}

    {% block title %}Maintenance{% endblock %}

    {% block body %}
        <main class="container py-5 text-center">
            {{ include('@VivaceAdminlteTheme/standalone_logo.html.twig') }}
            <p class="mt-4">The application is being updated.</p>
        </main>
    {% endblock %}

For a page of your own *inside* the admin, with the header and the sidebar,
extend the admin's layout instead (``get_global_template('layout')``), as for
any Vivace page.
