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
 * The names up to 1.2, "position" and "column", still count, with a deprecation, but only with a value the theme can
 * take: a position, and a column of the list. Vivace's filter options are shared, so a filter class of a project may
 * use these names for something of its own.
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
     * The key "toolbar" (the bar of 1.2, which is gone) stays, always empty, until 2.0.
     *
     * @param AdminInterface<object> $admin
     *
     * @return array{columns: array<string, FilterInterface>, panel: list<FilterInterface>, toolbar: array{}}
     */
    public static function resolve(AdminInterface $admin, FilterPosition $default, bool $modal): array
    {
        $placement = ['columns' => [], 'panel' => [], 'toolbar' => []];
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
            $position = null === $option ? self::legacyPosition($admin, $filter) ?? $default : FilterPosition::fromOption($option);
            if (null === $position) {
                throw new \InvalidArgumentException(\sprintf('The option "%s" of the filter "%s" of the admin "%s" must be a %s or one of "%s"; %s given.', FilterPosition::OPTION, $filter->getName(), $admin->getCode(), FilterPosition::class, implode('", "', FilterPosition::values()), \is_string($option) ? '"' . $option . '"' : get_debug_type($option)));
            }

            // a filter that is never shown (show_filter false, e.g. the filter on the parent of a child admin) stays in
            // the panel, hidden as before
            if (FilterPosition::Column === $position && false !== $filter->getOption('show_filter')) {
                $column = $filter->getOption(FilterPosition::COLUMN_OPTION) ?? self::legacyColumn($admin, $filter, $columns) ?? $filter->getName();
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
     * The position of the option "position" up to 1.2; null when the filter has none, one that is no position, or one
     * of its own (see ownOption()).
     *
     * @param AdminInterface<object> $admin
     */
    private static function legacyPosition(AdminInterface $admin, FilterInterface $filter): ?FilterPosition
    {
        if (self::ownOption($filter, FilterPosition::LEGACY_OPTION)) {
            return null;
        }
        $position = FilterPosition::fromOption($filter->getOption(FilterPosition::LEGACY_OPTION));
        if (null !== $position) {
            trigger_deprecation('vivace-project/adminlte-theme-bundle', '1.0', 'The option "%s" of the filter "%s" of the admin "%s" is called "%s" now (FilterPosition::OPTION).', FilterPosition::LEGACY_OPTION, $filter->getName(), $admin->getCode(), FilterPosition::OPTION);
        }

        return $position;
    }

    /**
     * The column of the option "column" up to 1.2; null when the filter has none, one the list does not have, or one of
     * its own (see ownOption()).
     *
     * @param AdminInterface<object> $admin
     * @param list<string>           $columns
     */
    private static function legacyColumn(AdminInterface $admin, FilterInterface $filter, array $columns): ?string
    {
        $column = $filter->getOption(FilterPosition::LEGACY_COLUMN_OPTION);
        if (!\is_string($column) || !\in_array($column, $columns, true) || self::ownOption($filter, FilterPosition::LEGACY_COLUMN_OPTION)) {
            return null;
        }
        trigger_deprecation('vivace-project/adminlte-theme-bundle', '1.0', 'The option "%s" of the filter "%s" of the admin "%s" is called "%s" now (FilterPosition::COLUMN_OPTION).', FilterPosition::LEGACY_COLUMN_OPTION, $filter->getName(), $admin->getCode(), FilterPosition::COLUMN_OPTION);

        return $column;
    }

    /**
     * Whether the filter's class has an option of this name of its own (a project's filter class with an option
     * "column" that names a database column, say, whose value is often the name of a list column as well).
     */
    private static function ownOption(FilterInterface $filter, string $name): bool
    {
        return \array_key_exists($name, $filter->getDefaultOptions());
    }

    /**
     * The filters of Vivace's panel and of its dropdown, in the order of the datagrid: those placed there, and those of
     * a column whose field the list has not rendered (e.g. a project's table_header without the row of filters), so
     * none is lost. The panel and the dropdown both ask after the table has rendered the others.
     *
     * @param AdminInterface<object>                                                                         $admin
     * @param array{columns: array<string, FilterInterface>, panel: list<FilterInterface>, toolbar: array{}} $placement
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
