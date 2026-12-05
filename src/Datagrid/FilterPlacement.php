<?php

declare(strict_types=1);

/*
 * This file is part of the Vivace project.
 *
 * For the full copyright and license information, please view
 * the LICENSE file that was distributed with this source code.
 */

namespace Vivace\AdminlteThemeBundle\Datagrid;

use Symfony\Component\Form\FormView;
use Vivace\AdminBundle\Admin\AdminInterface;
use Vivace\AdminBundle\Datagrid\ListMapper;
use Vivace\AdminBundle\Filter\FilterInterface;

/**
 * Where the list shows each filter of an admin: in the row under the column headers or in Vivace's filter panel
 * (FilterPosition). A filter chooses with its option "adminlte4_position" (default: the theme option
 * list.filter_position) and, under a column of another name, with "adminlte4_column". Vivace passes options it does not
 * know on to the filter and ignores them, so an admin class with these options works unchanged without the theme.
 *
 * @internal
 */
final class FilterPlacement
{
    /**
     * Columns that cannot hold a filter.
     */
    private const SPECIAL_COLUMNS = [ListMapper::NAME_BATCH, ListMapper::NAME_SELECT, ListMapper::NAME_ACTIONS];

    /**
     * The filters under the column headers, by the name of their column, and those of the panel.
     *
     * @param AdminInterface<object> $admin
     *
     * @return array{columns: array<string, FilterInterface>, panel: list<FilterInterface>}
     */
    public static function resolve(AdminInterface $admin, FilterPosition $default, bool $modal): array
    {
        $placement = ['columns' => [], 'panel' => []];
        $filters   = array_values($admin->getDatagrid()->getFilters());

        // In the list of a modal (association fields) the filters stay in the panel: the modal submits that form
        // itself, and its list leaves out columns.
        if ($modal) {
            $placement['panel'] = $filters;

            return $placement;
        }

        $columns = [];
        foreach ($admin->getList()->getElements() as $fieldDescription) {
            $columns[] = $fieldDescription->getName();
        }

        foreach ($filters as $filter) {
            $option   = $filter->getOption(FilterPosition::OPTION);
            $position = null === $option ? $default : FilterPosition::fromOption($option);
            if (null === $position) {
                throw new \InvalidArgumentException(\sprintf('The option "%s" of the filter "%s" of the admin "%s" must be a %s or one of "%s"; %s given.', FilterPosition::OPTION, $filter->getName(), $admin->getCode(), FilterPosition::class, implode('", "', FilterPosition::values()), \is_string($option) ? '"' . $option . '"' : get_debug_type($option)));
            }

            // a filter that is never shown (show_filter false, e.g. the filter on the parent of a child admin) stays in
            // the panel, hidden as before
            if (FilterPosition::Column === $position && false !== $filter->getOption('show_filter')) {
                $column = $filter->getOption(FilterPosition::COLUMN_OPTION) ?? $filter->getName();
                if (\is_string($column) && \in_array($column, $columns, true) && !\in_array($column, self::SPECIAL_COLUMNS, true) && !isset($placement['columns'][$column])) {
                    $placement['columns'][$column] = $filter;

                    continue;
                }
            }

            // the panel: by its position, never shown, or without its column in the list (e.g. a column the list shows
            // to some roles only)
            $placement['panel'][] = $filter;
        }

        return $placement;
    }

    /**
     * The filters of Vivace's panel and of its dropdown, in the order of the datagrid: those placed there, and those of
     * a column whose field the list has not rendered (e.g. a project's table_header without the row of filters), so
     * none is lost. The panel and the dropdown both ask after the table has rendered the others.
     *
     * @param AdminInterface<object>                                                       $admin
     * @param array{columns: array<string, FilterInterface>, panel: list<FilterInterface>} $placement
     *
     * @return list<FilterInterface>
     */
    public static function panelFilters(AdminInterface $admin, array $placement, FormView $form): array
    {
        $panel = [];
        foreach ($placement['panel'] as $filter) {
            $panel[spl_object_id($filter)] = true;
        }

        $filters = [];
        foreach ($admin->getDatagrid()->getFilters() as $filter) {
            $value = $form->children[$filter->getFormName()]->children['value'] ?? null;
            if (isset($panel[spl_object_id($filter)]) || null === $value || !$value->isRendered()) {
                $filters[] = $filter;
            }
        }

        return $filters;
    }
}
