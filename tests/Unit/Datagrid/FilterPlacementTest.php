<?php

declare(strict_types=1);

/*
 * This file is part of the Vivace project.
 *
 * For the full copyright and license information, please view
 * the LICENSE file that was distributed with this source code.
 */

namespace Vivace\AdminlteThemeBundle\Tests\Unit\Datagrid;

use Vivace\AdminlteThemeBundle\Datagrid\FilterPlacement;
use Vivace\AdminlteThemeBundle\Datagrid\FilterPosition;
use PHPUnit\Framework\Attributes\IgnoreDeprecations;
use PHPUnit\Framework\TestCase;
use Vivace\AdminBundle\Admin\AdminInterface;
use Vivace\AdminBundle\Datagrid\DatagridInterface;
use Vivace\AdminBundle\Datagrid\ListMapper;
use Vivace\AdminBundle\FieldDescription\FieldDescriptionCollection;
use Vivace\AdminBundle\FieldDescription\FieldDescriptionInterface;
use Vivace\AdminBundle\Filter\FilterInterface;
use Vivace\AdminBundle\Filter\Model\FilterData;
use Vivace\AdminORMBundle\Datagrid\ProxyQueryInterface;
use Vivace\AdminORMBundle\Filter\Filter;
use Vivace\AdminORMBundle\Filter\StringFilter;
use Symfony\Component\Form\FormView;

/**
 * Where the list shows each filter: the option "position" (default: the theme option), "column" for a column of another
 * name, and the cases that keep a filter in the panel.
 */
final class FilterPlacementTest extends TestCase
{
    public function testFiltersStayInThePanelByDefault(): void
    {
        $placement = FilterPlacement::resolve($this->admin(['title', ListMapper::NAME_ACTIONS], [$this->filter('title')]), FilterPosition::Panel, false);

        self::assertSame([[], ['title']], $this->names($placement));
    }

    public function testTheOptionsPlaceAFilter(): void
    {
        $placement = FilterPlacement::resolve($this->admin([ListMapper::NAME_BATCH, 'title', 'author', ListMapper::NAME_ACTIONS], [
            $this->filter('title', [FilterPosition::OPTION => 'column']),
            $this->filter('author.name', [FilterPosition::OPTION => 'column', FilterPosition::COLUMN_OPTION => 'author']),
            $this->filter('search', [FilterPosition::OPTION => 'panel']),
            $this->filter('legacyId'),
        ]), FilterPosition::Panel, false);

        self::assertSame([['title' => 'title', 'author' => 'author.name'], ['search', 'legacyId']], $this->names($placement));
    }

    public function testThePositionIsACaseOrItsValue(): void
    {
        $placement = FilterPlacement::resolve($this->admin(['title', ListMapper::NAME_ACTIONS], [
            $this->filter('title', [FilterPosition::OPTION => FilterPosition::Column]),
            $this->filter('search', [FilterPosition::OPTION => 'panel']),
        ]), FilterPosition::Column, false);

        self::assertSame([['title' => 'title'], ['search']], $this->names($placement));
    }

    public function testTheThemeOptionPutsFiltersUnderTheColumnsOfTheirNames(): void
    {
        $placement = FilterPlacement::resolve($this->admin(['title', 'author', ListMapper::NAME_ACTIONS], [
            $this->filter('title'),
            $this->filter('author', [FilterPosition::OPTION => 'panel']),
            $this->filter('publishedAt'),
        ]), FilterPosition::Column, false);

        self::assertSame([['title' => 'title'], ['author', 'publishedAt']], $this->names($placement));
    }

    public function testFiltersWithoutTheirColumnOrNeverShownStayInThePanel(): void
    {
        $placement = FilterPlacement::resolve($this->admin(['title', ListMapper::NAME_ACTIONS], [
            $this->filter('author', [FilterPosition::OPTION => 'column']),
            $this->filter('title', [FilterPosition::OPTION => 'column']),
            $this->filter('subtitle', [FilterPosition::OPTION => 'column', FilterPosition::COLUMN_OPTION => 'title']),
            $this->filter('parent', [FilterPosition::OPTION => 'column', FilterPosition::COLUMN_OPTION => 'title', 'show_filter' => false]),
            $this->filter('actions', [FilterPosition::OPTION => 'column', FilterPosition::COLUMN_OPTION => ListMapper::NAME_ACTIONS]),
        ]), FilterPosition::Panel, false);

        self::assertSame([['title' => 'title'], ['author', 'subtitle', 'parent', 'actions']], $this->names($placement));
    }

    public function testTheListOfAModalKeepsAllFiltersInThePanel(): void
    {
        $placement = FilterPlacement::resolve($this->admin(['title', 'search'], [
            $this->filter('title', [FilterPosition::OPTION => 'column']),
            $this->filter('search'),
        ]), FilterPosition::Column, true);

        self::assertSame([[], ['title', 'search']], $this->names($placement));
    }

    public function testThePanelAndItsDropdownTakeTheirFiltersAndTheOnesTheListDidNotRender(): void
    {
        $admin = $this->admin(['title', 'author'], [
            $this->filter('title', [FilterPosition::OPTION => 'column']),
            $this->filter('search'),
            $this->filter('author', [FilterPosition::OPTION => 'column']),
        ]);
        $placement = FilterPlacement::resolve($admin, FilterPosition::Panel, false);
        $names = static fn (array $filters): array => array_map(static fn (FilterInterface $filter): string => $filter->getName(), $filters);

        // the table rendered "title" only ("author" e.g. sits in a project's own table_header): in the datagrid's order
        self::assertSame(['search', 'author'], $names(FilterPlacement::panelFilters($admin, $placement, $this->form(['title', 'search', 'author'], ['title']))));
        // a filter of the panel stays when the panel has rendered it already
        self::assertSame(['search'], $names(FilterPlacement::panelFilters($admin, $placement, $this->form(['title', 'search', 'author'], ['title', 'search', 'author']))));
    }

    #[IgnoreDeprecations]
    public function testTheRemovedPositionToolbarIsThePanel(): void
    {
        $this->expectUserDeprecationMessage('Since vivace-project/adminlte-theme-bundle 1.0: The filter position "toolbar" is gone, such a filter shows in the panel; use "panel" or "column" instead.');

        // the value and the case of 1.2 (its README showed the case), and the key of the placement, always empty
        $placement = FilterPlacement::resolve($this->admin(['search', 'tags'], [
            $this->filter('search', [FilterPosition::OPTION => 'toolbar']),
            $this->filter('tags', [FilterPosition::OPTION => FilterPosition::Toolbar]),
        ]), FilterPosition::Column, false);

        self::assertSame([[], ['search', 'tags']], $this->names($placement));
        self::assertSame([], $placement['toolbar']);
        self::assertSame(['panel', 'column'], FilterPosition::values());
    }

    #[IgnoreDeprecations]
    public function testTheNamesOfTheOptionsUpTo12StillCount(): void
    {
        $this->expectUserDeprecationMessage('Since vivace-project/adminlte-theme-bundle 1.0: The option "position" of the filter "author.name" of the admin "admin.post" is called "adminlte4_position" now (FilterPosition::OPTION).');
        $this->expectUserDeprecationMessage('Since vivace-project/adminlte-theme-bundle 1.0: The option "column" of the filter "author.name" of the admin "admin.post" is called "adminlte4_column" now (FilterPosition::COLUMN_OPTION).');

        $placement = FilterPlacement::resolve($this->admin(['title', 'author'], [
            $this->filter('author.name', ['position' => 'column', 'column' => 'author']),
        ]), FilterPosition::Panel, false);

        self::assertSame([['author' => 'author.name'], []], $this->names($placement));
    }

    public function testOptionsOfAFilterNamedLikeThoseUpTo12AreItsOwnWithoutAPositionOrColumn(): void
    {
        // e.g. a filter class of a project with options "position" and "column" of its own: no deprecation, no error
        $placement = FilterPlacement::resolve($this->admin(['title'], [
            $this->filter('title', ['position' => 3, 'column' => 'created_at']),
        ]), FilterPosition::Column, false);

        self::assertSame([['title' => 'title'], []], $this->names($placement));
    }

    public function testOptionsOfAFilterClassNamedLikeThoseUpTo12AreItsOwn(): void
    {
        // its option "column" names a list column as well, but the class declares it: no deprecation, not moved
        $filter = new class extends Filter {
            public function filter(ProxyQueryInterface $query, string $alias, string $field, FilterData $data): void
            {
            }

            public function getDefaultOptions(): array
            {
                return ['column' => null, 'position' => null];
            }

            public function getFormOptions(): array
            {
                return [];
            }
        };
        $filter->initialize('author.name', ['position' => 'column', 'column' => 'author']);

        $placement = FilterPlacement::resolve($this->admin(['title', 'author'], [$filter]), FilterPosition::Panel, false);

        self::assertSame([[], ['author.name']], $this->names($placement));
    }

    public function testAnUnknownPositionFails(): void
    {
        $this->expectException(\InvalidArgumentException::class);
        $this->expectExceptionMessage('The option "adminlte4_position" of the filter "title" of the admin "admin.post" must be a Vivace\\AdminlteThemeBundle\\Datagrid\\FilterPosition or one of "panel", "column"; "colum" given.');

        FilterPlacement::resolve($this->admin(['title'], [$this->filter('title', [FilterPosition::OPTION => 'colum'])]), FilterPosition::Panel, false);
    }

    /**
     * @param list<string>          $columns
     * @param list<FilterInterface> $filters
     *
     * @return AdminInterface<object>
     */
    private function admin(array $columns, array $filters): AdminInterface
    {
        $list = new FieldDescriptionCollection();
        foreach ($columns as $column) {
            $fieldDescription = $this->createStub(FieldDescriptionInterface::class);
            $fieldDescription->method('getName')->willReturn($column);
            $list->add($fieldDescription);
        }

        $datagrid = $this->createStub(DatagridInterface::class);
        $datagrid->method('getFilters')->willReturn(array_combine(array_map(static fn (FilterInterface $filter): string => $filter->getName(), $filters), $filters));

        $admin = $this->createStub(AdminInterface::class);
        $admin->method('getList')->willReturn($list);
        $admin->method('getDatagrid')->willReturn($datagrid);
        $admin->method('getCode')->willReturn('admin.post');

        return $admin;
    }

    /**
     * The filter form with a value field per filter, some of them rendered already.
     *
     * @param list<string> $filters
     * @param list<string> $rendered
     */
    private function form(array $filters, array $rendered): FormView
    {
        $form = new FormView();
        foreach ($filters as $name) {
            $filter = new FormView($form);
            $filter->children['value'] = new FormView($filter);
            if (\in_array($name, $rendered, true)) {
                $filter->children['value']->setRendered();
            }
            $form->children[$name] = $filter;
        }

        return $form;
    }

    /**
     * @param array<string, mixed> $options
     */
    private function filter(string $name, array $options = []): FilterInterface
    {
        $filter = new StringFilter();
        $filter->initialize($name, $options);

        return $filter;
    }

    /**
     * The placement with filter names instead of filters.
     *
     * @param array{columns: array<string, FilterInterface>, panel: list<FilterInterface>} $placement
     *
     * @return array{array<string, string>, list<string>}
     */
    private function names(array $placement): array
    {
        $name = static fn (FilterInterface $filter): string => $filter->getName();

        return [array_map($name, $placement['columns']), array_map($name, $placement['panel'])];
    }
}
