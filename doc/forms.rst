Forms and Show Pages
====================

The theme renders Vivace's forms with Bootstrap 5 and its own form theme. The
admin classes stay as they are: groups, tabs, field types and their options
work as before. This page describes what looks or behaves differently, and the
options the theme adds.

Groups and Tabs
---------------

The groups of a form or a show page are AdminLTE cards. The option
``box_class`` of a group may still contain Vivace's AdminLTE 2 classes; the
theme translates them:

=================================  ==================================
``box_class``                      Card
=================================  ==================================
``box box-primary`` (the default)  ``card card-primary card-outline``
``box box-info``                   ``card card-info card-outline``
``box box-solid box-danger``       ``card card-danger``
``box box-default``                ``card card-secondary card-outline``
=================================  ==================================

An outline card has a colored top border, a card without ``card-outline`` a
colored header. Card classes such as ``card card-success card-outline`` work
directly and are kept. Vivace gives every group ``box box-primary`` unless you
set another value; for a uniform look, remove values of your own such as
``box box-info`` and let the default apply.

The option ``class`` of a group sets its column. Bootstrap 3 classes in it are
translated as well: ``col-xs-6`` becomes ``col-6``, ``hidden`` becomes
``d-none``.

The tabs of a form are in the body of an outline card, as in AdminLTE's demo.
AdminLTE's ``card-tabs`` shows inactive tabs on a colored header unreadable in
AdminLTE 4.10, and ``card-outline-tabs`` lacks the documented accent of the
active tab. After a failed validation, the form shows the first tab with an
error; the current tab is kept in the URL, so a reload shows it again. While
the form is sent, its submit buttons are disabled.

Form Layout
-----------

* Required fields are marked with an asterisk after their label.
* Vivace's option ``vivace_admin.options.form_type: horizontal`` puts the
  labels left of the fields.
* With Vivace's option ``vivace_admin.options.use_stickyforms`` (on by
  default), the form actions stay at the bottom of the window while a long form
  scrolls. This does not work together with ``layout.fixed_footer``, whose
  footer would cover them.
* With ``vivace_admin.options.confirm_exit`` (on by default), the browser asks
  before the user leaves a form with unsaved changes.

.. _forms-select:

Select Boxes
------------

Select boxes of the admin's forms become `Tom Select`_ fields, which replace
Vivace's Select2. The option ``select.enabled`` turns this on or off; ``null``,
the default, follows Vivace's option ``vivace_admin.options.use_select2``. In
the filters of a list, only select boxes of several values get Tom Select.

Tom Select reads Vivace's attributes, which you set with the option ``attr`` of
a field:

====================================================  ============================================================
Attribute                                             Effect
====================================================  ============================================================
``data-placeholder``                                  The placeholder; by default the text of the empty option
``data-vivace-select2-allow-clear``                   A button that clears the field; by default for a field that
                                                      is not required and has an empty option
``data-vivace-select2-allow-tags``                    ``true``: the user can type new values
``data-vivace-select2-maximum-selection-length``      The maximum number of choices of a field of several values
``data-vivace-select2-minimum-results-for-search``    From this number of options on, a search field shows in the
                                                      dropdown; the default is 10
``data-vivace-select2="false"``                       No Tom Select for this field
====================================================  ============================================================

For example::

    // src/Admin/PostAdmin.php
    protected function configureFormFields(FormMapper $form): void
    {
        $form
            ->add('status', ChoiceType::class, [
                'choices' => [/* ... */],
                'attr' => ['data-vivace-select2-minimum-results-for-search' => 5],
            ])
            ->add('format', ChoiceType::class, [
                'choices' => [/* ... */],
                'attr' => ['data-vivace-select2' => 'false'],
            ]);
    }

A field of fixed values takes no typing: its search field is in the dropdown,
as with Select2. A field of one value shows its placeholder only while nothing
is chosen; a field of several values also shows it next to its choices, as a
hint that more can be chosen. The same applies to autocomplete fields.

Outside a modal, the dropdown is attached to the body of the page, so a
scrolling table or card does not cut it off. In a modal, it stays with the
field. Changes reach the original select box as native ``change`` events.

Sortable Multiple Choice
~~~~~~~~~~~~~~~~~~~~~~~~

A choice field with ``multiple: true`` and Vivace's option ``sortable: true``
lets the user order the chosen values by drag and drop. It always uses Tom
Select, also when ``select.enabled`` is off, since the order cannot be set
otherwise. The field needs ``by_reference: false``; without it, the order is
lost on saving, because Symfony merges the values of a multiple choice into
the existing ones::

    // src/Admin/PostAdmin.php
    $form->add('tags', ChoiceType::class, [
        'choices' => [/* ... */],
        'multiple' => true,
        'sortable' => true,
        'by_reference' => false,
    ]);

Autocomplete
------------

Autocomplete fields (``ModelAutocompleteType``) load their options from the
admin with Tom Select, the next page while the user scrolls. Vivace's options
apply as before. ``dropdown_auto_width: true`` makes the dropdown as wide as its
longest option.

An object created with the "add" button of an autocomplete field is selected in
the field. To change Tom Select's options or the parameters of the requests,
listen to the event ``vivace-autocomplete:options`` (see :doc:`JavaScript and
Stimulus </javascript>`).

Association Fields
------------------

The association fields keep Vivace's features without jQuery: the list in a
modal to pick an object, the modals to create and edit one, inline tables and
tabs, and sortable collections. The rows of a sortable collection are moved by
their handle, by drag and drop or with the arrow keys on the focused handle.

Column Widths in Inline Tables
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

In an inline table (``edit: inline``, ``inline: table``), the attribute
``data-col-width`` of a field sets the width of its column, as a percentage or
a length. When a field of the table sets it, the table gets a fixed layout and
the fields fill their columns. This example is taken from the order items of
the Vivace demo::

    // src/Admin/OrderItemAdmin.php
    protected function configureFormFields(FormMapper $form): void
    {
        $form
            ->add('product', ModelAutocompleteType::class, [
                'property' => ['sku', 'name'],
                'attr' => ['data-col-width' => '48%'],
            ])
            ->add('quantity', IntegerType::class, ['attr' => ['data-col-width' => '16%']])
            ->add('unitPrice', MoneyType::class, ['attr' => ['data-col-width' => '26%']]);
    }

The widths are set by a script, not by a ``style`` attribute, so they need no
Content Security Policy that allows inline styles.

Choice Field Mask
-----------------

A ``ChoiceFieldMaskType`` shows only the fields mapped to the selected choice.
Hidden fields are not required. In an inline table, the cell and the header of
a hidden column are hidden too.

Show Pages
----------

The label column has the same width in every card of a show page, also in cards
of different widths, so the values line up. The width is ``14rem``; change it
with the CSS variable ``--adminlte4-show-label-width``. On phones, where the
cards stack, the label column takes 40% of the card. Long values wrap.

A field with ``'label' => false`` still gets an empty label cell from Vivace's
field template. A field template of your own can render a cell over both columns
instead (``<td colspan="2">``) and use the whole width, for example for a table
in a card whose title already names it.

.. _forms-own:

Forms of Your Own
-----------------

Forms that are not Vivace's, built with the form factory and rendered in a page
of your own or in a block of an admin template, do not get the theme's form
theme. The form themes of your application (``twig.form_themes``) apply to
them. Render them with the theme's form theme for forms outside Vivace:

.. code-block:: html+twig

    {# templates/admin/report.html.twig #}
    {% form_theme form '@VivaceAdminlteTheme/form/layout.html.twig' %}

    {{ form(form) }}

It is Symfony's ``bootstrap_5_layout.html.twig`` plus the select enhancement
of the admin's forms: select boxes get Tom Select (the Stimulus controller
``vivace-select``, the placeholder as ``data-placeholder``), unless
``select.enabled`` is off or the field has ``data-vivace-select2="false"``.

.. note::

    Vivace's own jQuery turned every select box of a page into Select2. The
    theme's Tom Select only reaches the fields that its form themes render, or
    select boxes that have ``data-controller="vivace-select"``.

.. _`Tom Select`: https://tom-select.js.org/
