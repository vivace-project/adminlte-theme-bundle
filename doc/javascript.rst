JavaScript and Stimulus
=======================

The theme ships Bootstrap 5, AdminLTE 4, `Stimulus`_, `Tom Select`_ and
`SortableJS`_ as one built script, ``bundles/vivaceadminltetheme/app.js``. There
is no jQuery: Select2, iCheck, X-editable, jQuery UI and Vivace's
``window.Admin`` are gone. All behavior hangs on data attributes and Stimulus
controllers.

What the Script Provides
------------------------

``window.bootstrap``
    Bootstrap's JavaScript (``Modal``, ``Tab``, ``Dropdown``, ``Tooltip``
    ...). Use it instead of bundling Bootstrap a second time, which would
    create a second instance with a state of its own.

``window.vivaceApplication``
    The theme's Stimulus application. Register controllers of your own on it.

``window.stimulus``
    The Stimulus library itself (``Controller``, ``Application`` ...), for
    scripts that are built without their own copy of Stimulus.

A script of your own, added with ``extra_javascripts``, runs after the theme's
script, so it can register a controller:

.. code-block:: javascript

    // public/js/admin.js
    class ConfirmController extends window.stimulus.Controller {
        ask(event) {
            if (!window.confirm(this.element.dataset.question)) {
                event.preventDefault();
            }
        }
    }

    window.vivaceApplication.register('confirm', ConfirmController);

.. code-block:: yaml

    # config/packages/vivace_admin.yaml
    vivace_admin:
        assets:
            extra_javascripts:
                - js/admin.js

You can also start a Stimulus application of your own; the theme does not
depend on it.

The Script in ``<head>``
------------------------

Besides ``app.js``, the theme loads ``head.js``, a few lines that run in
``<head>`` before the first paint. They set the color mode, so a dark page does
not flash white, and keep the collapsed sidebar open after a click on one of
its links (see :ref:`sidebar-hold`).

A layout of your own that does not extend the theme's layouts loads it the same
way, and also renders Vivace's meta tags ``vivace-config`` and
``vivace-translations`` with the theme's texts for the scripts:

.. code-block:: html+twig

    {# templates/admin/own_layout.html.twig #}
    <head>
        {# ... #}
        {{ include('@VivaceAdminlteTheme/meta.html.twig') }}
        <script src="{{ asset('bundles/vivaceadminltetheme/head.js', 'vivace_admin') }}"></script>
    </head>

The controller ``vivace-confirm-exit`` reads these meta tags and does not load
without them, with an error in the browser console. The other controllers load
anyway, with English texts.

Stimulus Controllers
--------------------

The theme's script registers these controllers. The ``vivace-*`` controllers
keep the names of Vivace's own controllers, or replace Vivace's jQuery code;
the ``adminlte4-*`` controllers belong to the theme.

============================  ==================================================================
Controller                    Purpose
============================  ==================================================================
``vivace-association``        Association fields: the modals to list, create and edit objects,
                              new rows of inline collections
``vivace-autocomplete``       Autocomplete fields (``ModelAutocompleteType``) with Tom Select
``vivace-batch``              Selecting rows for batch actions
``vivace-choice-field-mask``  ``ChoiceFieldMaskType``: shows the fields of the chosen value
``vivace-collection``         Vivace's collections: adding and removing items
``vivace-confirm-exit``       The warning before leaving a changed form (``confirm_exit``)
``vivace-edit``               Edit forms: the tab with errors, the current tab, the submit
                              buttons while the form is sent
``vivace-filter``             Vivace's filter panel
``vivace-filter-list``        The dropdown that chooses the filters of the panel
``vivace-inline-edit``        Inline editing in lists (option ``editable``)
``vivace-per-page``           The number of entries per page of a list
``vivace-readmore``           Long values of show pages that collapse (option ``collapse``)
``vivace-revision``           The preview of a revision in the history
``vivace-select``             Tom Select on a select box
``vivace-sortable``           Sortable inline collections
``adminlte4-back``            The "Back" button of the error pages
``adminlte4-clamp``           Long content of list cells (see :doc:`/lists`)
``adminlte4-color-mode``      The color mode toggle
``adminlte4-list-filter``     The row of filters under the column headers
``adminlte4-sidebar``         Remembers whether the sidebar is collapsed
``adminlte4-sidebar-menu``    Remembers the open groups of the menu
============================  ==================================================================

To give a select box of your own markup Tom Select, set the controller on it;
it starts by itself, also on markup added later:

.. code-block:: html

    <select name="country" data-controller="vivace-select" data-placeholder="Choose a country">
        <option value=""></option>
        <option value="ch">Switzerland</option>
    </select>

Controllers for Tools
~~~~~~~~~~~~~~~~~~~~~

The files ``assets/package.json`` and ``assets/controllers.json`` of the bundle
describe these controllers for tools such as the Symfony language tools
(``symfony lsp:check``) and IDEs, so that
``stimulus_controller('adminlte4-clamp')`` in a template of yours counts as
known. They only describe: the theme's script registers the controllers, not
your application. The bundle is no Symfony UX package, so Symfony Flex does not
add the controllers to your ``package.json`` or ``controllers.json``.

Events
------

The theme's scripts dispatch native DOM events, not jQuery events. They all
bubble, so you can listen on ``document``:

+-----------------------------------------------+--------------------------------------------+----------------------------------------+
| Event                                         | Target and ``detail``                      | When                                   |
+===============================================+============================================+========================================+
| ``vivace-admin-append-form-element``          | the collection, ``detail.item`` the new    | an item was added to a collection      |
|                                               | item                                       |                                        |
+-----------------------------------------------+--------------------------------------------+----------------------------------------+
| ``vivace-admin-append-form-element``          | the field container of an association      | an association field was rendered anew |
|                                               | field                                      |                                        |
+-----------------------------------------------+--------------------------------------------+----------------------------------------+
| ``vivace-collection-item-added``              | the collection, ``detail.item``            | an item was added to a collection      |
+-----------------------------------------------+--------------------------------------------+----------------------------------------+
| ``vivace-collection-item-deleted``            | the collection, ``detail.item``            | an item is about to be removed         |
+-----------------------------------------------+--------------------------------------------+----------------------------------------+
| ``vivace-collection-item-deleted-successful`` | the collection                             | an item was removed                    |
+-----------------------------------------------+--------------------------------------------+----------------------------------------+
| ``vivace.add_element``                        | the field container of an association      | the field was rendered anew (Vivace's  |
|                                               | field                                      | older name)                            |
+-----------------------------------------------+--------------------------------------------+----------------------------------------+
| ``vivace-autocomplete:options``               | the autocomplete field, ``detail.options`` | before Tom Select starts on the field  |
|                                               | and ``detail.params``                      |                                        |
+-----------------------------------------------+--------------------------------------------+----------------------------------------+
| ``vivace-autocomplete:created``               | the select box of the autocomplete field,  | an object was created with the "add"   |
|                                               | ``detail.id`` and ``detail.label``         | button; the field selects it           |
+-----------------------------------------------+--------------------------------------------+----------------------------------------+

Changing an Autocomplete
~~~~~~~~~~~~~~~~~~~~~~~~

The event ``vivace-autocomplete:options`` replaces the blocks of Vivace's
autocomplete template that carried JavaScript. ``detail.options`` are the
options for Tom Select, ``detail.params`` the parameters of the requests to the
admin; a listener changes them:

.. code-block:: javascript

    // public/js/autocomplete.js
    document.addEventListener('vivace-autocomplete:options', (event) => {
        const { options, params } = event.detail;
        // params.field is the name of the form field
        if ('customer' !== params.field) {
            return;
        }
        // an additional request parameter, for example for the callback of the field
        params.active = 1;
        // at most 20 options in the dropdown
        options.maxOptions = 20;
    });

The event is dispatched synchronously while the field's controller connects,
and the controllers of a page connect right after the theme's script has run.
Load the listener before the theme's script, for example at the start of the
block ``vivace_javascript_pool`` of your layout:

.. code-block:: html+twig

    {# templates/admin/layout.html.twig #}
    {% extends '@VivaceAdmin/standard_layout.html.twig' %}

    {% block vivace_javascript_pool %}
        <script src="{{ asset('js/autocomplete.js') }}" defer></script>
        {{ parent() }}
    {% endblock %}

Bootstrap's API
---------------

Use Bootstrap's components through ``window.bootstrap``:

.. code-block:: javascript

    window.bootstrap.Modal.getOrCreateInstance(document.getElementById('help-modal')).show();
    window.bootstrap.Tab.getOrCreateInstance(document.querySelector('[data-bs-target="#tab-2"]')).show();

AdminLTE's own events, such as ``expand.lte.treeview``, contain dots. Stimulus
cannot use them as action names; listen to them with ``addEventListener``.

.. _`Stimulus`: https://stimulus.hotwired.dev/
.. _`Tom Select`: https://tom-select.js.org/
.. _`SortableJS`: https://sortablejs.github.io/Sortable/
