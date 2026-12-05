Lists and Filters
=================

The theme renders Vivace's lists as AdminLTE cards with a table: the toolbar of
the page holds the actions and the switch between list modes (list, mosaic),
the footer of the card the batch actions, the export and the pager. Lists in
the modals of association fields look the same.

Filters Under the Column Headers
--------------------------------

Besides Vivace's filter panel, a filter can show in a row under the column
headers, in the cell of its column. The admin class chooses with two options
of the filter. Vivace passes options it does not know on to the filter and
ignores them, so without the theme these filters simply stay in the panel::

    // src/Admin/PostAdmin.php
    namespace App\Admin;

    use Vivace\AdminBundle\Admin\AbstractAdmin;
    use Vivace\AdminBundle\Datagrid\DatagridMapper;
    use Vivace\AdminlteThemeBundle\Datagrid\FilterPosition;
    use Vivace\AdminORMBundle\Filter\CallbackFilter;

    final class PostAdmin extends AbstractAdmin
    {
        // ...

        protected function configureDatagridFilters(DatagridMapper $filter): void
        {
            $filter
                // under the column "title"
                ->add('title', null, [FilterPosition::OPTION => FilterPosition::Column])
                // under a column of another name
                ->add('author.name', null, [
                    FilterPosition::OPTION => FilterPosition::Column,
                    FilterPosition::COLUMN_OPTION => 'author',
                ])
                // in the panel, as before
                ->add('withComments', CallbackFilter::class, [
                    // ...
                ]);
        }
    }

``adminlte4_position`` (``FilterPosition::OPTION``)
    ``FilterPosition::Panel`` or ``FilterPosition::Column``. The default is the
    theme's option ``list.filter_position`` (``panel``). Any other value stops
    the list with an error.

``adminlte4_column`` (``FilterPosition::COLUMN_OPTION``)
    The column under which the filter shows. By default, it is the column of
    the filter's name.

The options also take plain strings:
``['adminlte4_position' => 'column', 'adminlte4_column' => 'author']``. They
keep the admin class free of the theme's classes, for a class that has to run
without the theme's package. The prefix ``adminlte4_`` keeps the options apart
from options of your own filter classes, since Vivace's filters share one set
of options.

With ``list.filter_position: column``, every filter that has a column of its
name moves under it, and the others stay in the panel. A filter with the
position ``panel`` stays there in any case:

.. code-block:: yaml

    # config/packages/vivace_adminlte_theme.yaml
    vivace_adminlte_theme:
        list:
            filter_position: column

The Panel
~~~~~~~~~

Vivace's filter panel and its dropdown stay for the filters that are left in
it, for example filters without a column of their own. The dropdown goes away
only when no filter is left. A filter stays in the panel, even with the
position ``column``, when:

* the list has no column of its name, for example a column that only some roles
  see;
* another filter already shows under that column;
* the column is the batch, select or actions column;
* it has ``show_filter: false``;
* the list is shown in the modal of an association field.

Applying Filters
~~~~~~~~~~~~~~~~

The row under the column headers has no filter button and no reset button:

* A choice in a select box applies the filters at once, also a choice in a field
  of several values (Tom Select) or in an autocomplete.
* A changed text or date field applies when the user leaves it or presses
  Enter.
* A boolean filter keeps Vivace's select box (yes, no or both), since a checkbox
  could not choose "no".
* An active filter has a border in the primary color and a button over the end
  of its field that clears it. In a select box, the button takes the place of
  the arrow. Chosen tags keep their own buttons that remove one of them.
* Each filter clears itself; the panel keeps Vivace's button that resets all of
  them.

The sort order, the page size and the operator of a filter (as chosen in the
panel or given in the URL) are kept; the row shows the value field only. The
filters stay on the other pages of the list, and a changed filter starts again
on the first page.

Under a column header, a Tom Select field has a fixed width and fills the
column, so the columns keep their widths when a filter is set.

How the Row Works
~~~~~~~~~~~~~~~~~

The fields of the row belong to Vivace's filter form through the HTML
attribute ``form``: the table sits inside the form of the batch actions, and
forms cannot be nested. The list renders the row in the block
``adminlte4_list_filter_row`` of ``table_header``, before the panel, which
takes the filters that are left. A project that overrides ``table_header``
without this block gets these filters back in the panel and its dropdown. The
behavior comes from the Stimulus controller ``adminlte4-list-filter``.

The Twig functions ``adminlte4_filter_placement()`` and
``adminlte4_panel_filters()`` tell your templates where each filter is placed
(see :doc:`Templates and Twig </templates>`).

Empty Lists
-----------

An empty list keeps its table header, and one row over all columns says why it
is empty and what to do next:

* when the filters leave nothing: a button that resets the filters;
* when there is no entry at all: the "create" button (Vivace's template
  ``button_create``);
* on a page after the last one: a link to the first page.

The content of the row is Vivace's block ``no_result_content`` of the list
template, which you can override.

Long Cells
----------

Long content of a list cell, for example many badges, can be cut to one line.
On hover and keyboard focus, the full content shows over the cell, in the same
design. Wrap the content of a field template in the class ``adminlte4-clamp``
and the Stimulus controller of the same name:

.. code-block:: html+twig

    {# templates/admin/user/list_roles.html.twig #}
    {% extends '@VivaceAdmin/CRUD/base_list_field.html.twig' %}

    {% block field %}
        <div class="adminlte4-clamp" {{ stimulus_controller('adminlte4-clamp') }}>
            <div class="adminlte4-clamp-content">
                {%- for role in value %}<span class="badge text-bg-primary">{{ role }}</span> {% endfor -%}
            </div>
        </div>
    {% endblock %}

The content is cut at the width of the CSS variable ``--adminlte4-clamp-width``
(a length, ``24rem`` by default); set it on the table or a parent element. A
column that is wider, for example through the field's option
``header_style``, is used in full. The layer with the full content is placed in
the window, so the scrolling container of the table does not cut it off.

Batch Actions
-------------

The checkbox in the header row selects all rows, and a selected row is
highlighted. A click with the Shift key selects the range from the last clicked
row. The Stimulus controller ``vivace-batch`` replaces the inline script of
Vivace's template.

Inline Editing
--------------

Fields with Vivace's option ``editable`` are edited in the list, as with
Vivace's X-editable, and with the same attributes: the types ``text``,
``textarea``, ``email``, ``number``, ``url``, ``select``, ``checklist`` and
``date``. The value goes to Vivace, which answers with the new cell. The
Stimulus controller is ``vivace-inline-edit``.

.. seealso::

    The height of the rows and the font size of the header row are Sass
    variables, see :doc:`The Look and Custom Sass Builds </sass-build>`.
