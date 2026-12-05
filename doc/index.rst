VivaceAdminlteThemeBundle
=========================

VivaceAdminlteThemeBundle is a theme for the admin of `Vivace`_
(``vivace-project/admin-bundle``) on AdminLTE 4 and Bootstrap 5.3, without
jQuery. It replaces the templates, form themes and assets of the admin: the
layout, the menu, every CRUD page, the forms, the dashboard blocks and the
whole frontend. Vivace's PHP code, your admin classes, block names, routes and
AJAX contracts stay as they are.

The admin itself renders its interface with AdminLTE 2.4, Bootstrap 3 and
jQuery plugins (Select2, iCheck, X-editable, jQuery UI). The theme brings a
light and a dark color mode, skins with custom colors, a collapsible sidebar
with an icon bar, Tom Select for select boxes, filters under the column headers
of a list, a login layout and error pages. All behavior hangs on data attributes
and Stimulus controllers, with no inline scripts, so a strict Content Security
Policy is possible.

Table of Contents
-----------------

* :doc:`Configuration Reference </configuration>` (all options and their
  defaults, Vivace's options the theme honors, assets)
* :doc:`Skins and Colors </skins-and-colors>` (presets, palettes, custom
  colors and skins, the stylesheet of custom colors)
* :doc:`The Look and Custom Sass Builds </sass-build>` (the theme's variables,
  building the stylesheet yourself, a palette of your own)
* :doc:`Layout </layout>` (color mode, sidebar, header, breadcrumb, logo and
  brand, extending the layout)
* :doc:`Sidebar and Menu </sidebar>` (menu icons, open groups, nested groups,
  sidebar search, sidebar footer)
* :doc:`Lists and Filters </lists>` (filters under the column headers, empty
  lists, long cells, batch actions, inline editing)
* :doc:`Forms and Show Pages </forms>` (group frames, select boxes,
  autocomplete, association fields, inline tables, show pages, forms of your
  own)
* :doc:`Login, Error and Other Pages </standalone-pages>` (login and two-factor
  pages, error pages, pages outside the admin)
* :doc:`Templates and Twig </templates>` (how the theme replaces templates,
  overriding them, the Twig global, filters and functions, translations)
* :doc:`JavaScript and Stimulus </javascript>` (the shipped script, Stimulus
  controllers, events, Bootstrap's API)
* :doc:`Security </security>` (Content Security Policy, the public stylesheet,
  cookies and browser storage)
* :doc:`Migrating a Project </migration>` (moving an admin with templates,
  styles and scripts of its own to the theme, limitations)

Technical Requirements
----------------------

VivaceAdminlteThemeBundle requires the following:

* PHP 8.4 or higher;
* Symfony 7.4, or 8.1 or a later 8.x version (the theme's form theme builds
  on the block ``form_row_render`` of Symfony 7.4);
* Twig 3.15 or higher;
* `VivaceAdminBundle`_ (``vivace-project/admin-bundle``) 1.x.

`VivaceAdminORMBundle`_ (``vivace-project/admin-orm-bundle``) is optional;
when it is installed, the theme covers its templates as well.

The built assets ship with the bundle. Your application needs neither Node.js
nor a build of its own for the theme.

Installation
------------

Run the following command to install the theme in your application:

.. code-block:: terminal

    $ composer require vivace-project/adminlte-theme-bundle

Then install the assets of the bundle. The theme serves its files from
``public/bundles/vivaceadminltetheme/``:

.. code-block:: terminal

    $ php bin/console assets:install --symlink --relative

In the ``prod`` environment, clear the cache afterwards:

.. code-block:: terminal

    $ php bin/console cache:clear

The theme now applies to every page of the admin. It needs no configuration;
the :doc:`configuration reference </configuration>` lists what you can change.
To use custom colors, your application also imports the route of the bundle, as
explained in :ref:`Serving the Stylesheet of Custom Colors
<skins-colors-route>`.

.. tip::

    ``assets:install`` belongs to your deployment, as for any bundle with public
    files.

Manual Configuration for Applications Not Using Symfony Flex
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

If your application does not use `Symfony Flex`_, register the bundle in the
``config/bundles.php`` file::

    // config/bundles.php
    return [
        // ...
        Vivace\AdminlteThemeBundle\VivaceAdminlteThemeBundle::class => ['all' => true],
    ];

The theme's templates use the Twig functions of Symfony's ``StimulusBundle``
(``symfony/stimulus-bundle``). VivaceAdminBundle requires it as well, so it is
usually registered already. If it is not, add
``Symfony\UX\StimulusBundle\StimulusBundle::class => ['all' => true]`` to the
same file.

Next Steps
----------

* Choose a look in :doc:`Skins and Colors </skins-and-colors>` and set your
  logo in :ref:`Logo and Brand <layout-brand>`.
* If your admin has templates, styles or scripts of its own, read
  :doc:`Migrating a Project </migration>`: they were written for Bootstrap 3 and
  jQuery and need to be moved.

.. _`Vivace`: https://vivace-project.org/
.. _`VivaceAdminBundle`: https://github.com/vivace-project/admin-bundle
.. _`VivaceAdminORMBundle`: https://github.com/vivace-project/admin-orm-bundle
.. _`Symfony Flex`: https://symfony.com/doc/current/setup/flex.html
