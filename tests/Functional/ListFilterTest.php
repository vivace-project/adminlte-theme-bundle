<?php

declare(strict_types=1);

/*
 * This file is part of the Vivace project.
 *
 * For the full copyright and license information, please view
 * the LICENSE file that was distributed with this source code.
 */

namespace Vivace\AdminlteThemeBundle\Tests\Functional;

use Vivace\AdminlteThemeBundle\Tests\App\Entity\Author;
use Vivace\AdminlteThemeBundle\Tests\App\Entity\Tag;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;
use Symfony\Component\DomCrawler\Crawler;

/**
 * Filters outside the filter panel (option "adminlte4_position" of a filter, theme option list.filter_position): a row
 * under the column headers. Their fields belong to the filter form through the attribute "form", the panel and its
 * dropdown leave them out; the dropdown goes only when no filter is left for the panel. The test app's authors have
 * three filters under their columns and a virtual one in the panel; its posts an autocomplete (author) and a choice of
 * several values (tags) under their columns, the other filters in the panel. The pages have a choice of several values
 * as checkboxes (format), one of one value as radio buttons (review) and a checkbox of its own (with a featured tag) in
 * the panel.
 */
final class ListFilterTest extends WebTestCase
{
    protected function tearDown(): void
    {
        unset($_SERVER['THEME_OPTIONS']);
        parent::tearDown();
    }

    public function testFiltersUnderTheColumnHeaders(): void
    {
        $page = $this->list('/admin/tests/app/author/list');
        $form = $this->filterFormId($page);

        $row = $page->filter('table.vivace-ba-list > thead > tr.adminlte4-list-filters');
        self::assertCount(1, $row);
        self::assertSame($page->filter('thead > tr.vivace-ba-list-field-header > th')->count(), $row->filter('td')->count(), 'a cell per column');
        self::assertSame(['name', 'email', 'category'], $row->filter('td [name$="[value]"]')->each(
            static fn (Crawler $field): string => (string) preg_replace('/^filter\[(\w+)\]\[value\]$/', '$1', (string) $field->attr('name'))
        ));
        foreach ($row->filter('[name^="filter["]') as $field) {
            self::assertSame($form, $field->getAttribute('form'), $field->getAttribute('name').' belongs to the filter form');
        }
        // the operator goes along as it is, the column header names the field
        self::assertSame('hidden', $row->filter('[name="filter[name][type]"]')->attr('type'));
        self::assertSame('Name', $row->filter('[name="filter[name][value]"]')->attr('aria-label'));
        // Enter or a choice applies the filters: no filter button
        self::assertCount(0, $page->filter(\sprintf('button[type="submit"][form="%s"]', $form)));

        // the panel and its dropdown keep the filter without a position, as before; the panel is hidden until it is
        // chosen
        self::assertCount(0, $page->filter('.vivace-filters-box [name^="filter[name]"], .vivace-filters-box [name^="filter[category]"]'));
        self::assertCount(1, $page->filter('.vivace-filters-box [name="filter[withPosts][value]"]'));
        self::assertNotNull($page->filter('.vivace-filters-box')->attr('hidden'));
        self::assertSame(['With published posts'], $page->filter('[id^="filter-list-"] .vivace-toggle-filter')->each(static fn (Crawler $item): string => trim($item->text())));
        self::assertSame([], array_keys(array_filter(array_count_values($page->filter('[id]')->each(static fn (Crawler $element): string => (string) $element->attr('id'))), static fn (int $count): bool => $count > 1)), 'no id twice');
    }

    public function testAnActiveFilterIsMarkedAndCanBeCleared(): void
    {
        $page = $this->list('/admin/tests/app/author/list?filter[name][value]=Grace');

        self::assertSame(['Grace Hopper'], $this->names($page));
        $filter = $page->filter('tr.adminlte4-list-filters .adminlte4-list-filter.is-active');
        self::assertCount(1, $filter);
        self::assertSame('Grace', $filter->filter('input[name="filter[name][value]"]')->attr('value'));
        self::assertCount(1, $filter->filter('button.adminlte4-list-filter-clear[data-action="adminlte4-list-filter#clear"]'));
        // each filter clears itself: no button in the row that resets all of them
        self::assertCount(0, $page->filter('tr.adminlte4-list-filters a[href*="filters=reset"]'));
    }

    public function testTheVirtualFilterInThePanelFilters(): void
    {
        $client = self::createClient();

        self::assertSame(['Ada Lovelace'], $this->names($client->request('GET', '/admin/tests/app/author/list?filter[withPosts][value]=1')));
        self::assertSame(['Alan Turing', 'Grace Hopper'], $this->names($client->request('GET', '/admin/tests/app/author/list?filter[withPosts][value]=2')));
    }

    public function testAnAutocompleteAndAChoiceOfSeveralValuesUnderTheirColumns(): void
    {
        $page = $this->list('/admin/tests/app/post/list');
        $form = $this->filterFormId($page);

        $row = $page->filter('tr.adminlte4-list-filters');
        self::assertCount(1, $row->filter('td [data-controller="vivace-autocomplete"] input[type="hidden"][name="filter[author][value]"]'));
        $tags = $row->filter('select[name="filter[tags][value][]"]');
        self::assertSame('multiple', $tags->attr('multiple'));
        self::assertSame($form, $tags->attr('form'));
        self::assertStringContainsString('vivace-select', (string) $tags->attr('data-controller'));
        // the other filters stay in the panel and its dropdown
        self::assertSame(['Title', 'Category', 'Published At'], $page->filter('[id^="filter-list-"] .vivace-toggle-filter')->each(static fn (Crawler $item): string => trim($item->text())));
    }

    public function testTheChoiceOfSeveralValuesFilters(): void
    {
        $client = self::createClient();
        $tag = self::getContainer()->get(EntityManagerInterface::class)->getRepository(Tag::class)->findOneBy(['name' => 'symfony']);
        self::assertInstanceOf(Tag::class, $tag);

        $page = $client->request('GET', '/admin/tests/app/post/list?filter[tags][value][]='.$tag->id);
        self::assertResponseIsSuccessful();

        // every fifth of the 32 posts has the tag "symfony"
        self::assertCount(6, $page->filter('table.vivace-ba-list > tbody > tr'));
        self::assertSame((string) $tag->id, $page->filter('tr.adminlte4-list-filters .adminlte4-list-filter.is-active select[name="filter[tags][value][]"] option[selected]')->attr('value'));
    }

    public function testABooleanUnderItsColumn(): void
    {
        // yes, no or both: Vivace's select box (a checkbox could not choose "no")
        $client = self::createClient();
        $page = $client->request('GET', '/admin/tests/app/post/list');
        self::assertResponseIsSuccessful();
        $published = $page->filter('tr.adminlte4-list-filters select[name="filter[published][value]"]');
        self::assertSame($this->filterFormId($page), $published->attr('form'));
        self::assertSame(['', '1', '2'], $published->filter('option')->each(static fn (Crawler $option): string => (string) $option->attr('value')));

        // every third of the 32 posts is published: the 22 others
        $page = $client->request('GET', '/admin/tests/app/post/list?filter[published][value]=2');
        self::assertResponseIsSuccessful();
        self::assertCount(22, $page->filter('table.vivace-ba-list > tbody > tr'));
        $filter = $page->filter('tr.adminlte4-list-filters .adminlte4-list-filter.is-active');
        self::assertSame('2', $filter->filter('select[name="filter[published][value]"] option[selected]')->attr('value'));
        self::assertCount(1, $filter->filter('.adminlte4-list-filter-clear'));
    }

    public function testTheFiltersStayOnTheNextPage(): void
    {
        $client = self::createClient();
        $author = self::getContainer()->get(EntityManagerInterface::class)->getRepository(Author::class)->findOneBy(['name' => 'Alan Turing']);
        self::assertInstanceOf(Author::class, $author);

        // eleven posts of Alan Turing, ten a page
        $page = $client->request('GET', \sprintf('/admin/tests/app/post/list?filter[author][value]=%d&filter[_per_page]=10', $author->id));
        self::assertResponseIsSuccessful();
        self::assertCount(10, $page->filter('table.vivace-ba-list > tbody > tr'));
        $next = $page->filter('.pagination a.page-link')->reduce(static fn (Crawler $link): bool => '2' === trim($link->text()));
        self::assertCount(1, $next);
        parse_str((string) parse_url((string) $next->attr('href'), \PHP_URL_QUERY), $query);
        self::assertSame((string) $author->id, $query['filter']['author']['value'] ?? null);

        $page = $client->click($next->link());
        self::assertResponseIsSuccessful();
        self::assertCount(1, $page->filter('table.vivace-ba-list > tbody > tr'));
        $filter = $page->filter('tr.adminlte4-list-filters .adminlte4-list-filter.is-active');
        self::assertSame((string) $author->id, $filter->filter('input[type="hidden"][name="filter[author][value]"]')->attr('value'));
        self::assertStringContainsString('Alan Turing', $filter->filter('select option[selected]')->text());
    }

    public function testAListWithoutResultsKeepsTheRowOfFilters(): void
    {
        $page = $this->list('/admin/tests/app/author/list?filter[name][value]=nobody');

        self::assertCount(1, $page->filter('table.adminlte4-list-empty > thead > tr.adminlte4-list-filters input[name="filter[name][value]"]'));
    }

    public function testTheListOfAModalKeepsTheFiltersInThePanel(): void
    {
        $page = self::createClient()->xmlHttpRequest('GET', '/admin/tests/app/author/list');
        self::assertResponseIsSuccessful();

        self::assertCount(0, $page->filter('.adminlte4-list-filters'));
        self::assertCount(4, $page->filter('.vivace-filters-box [name$="[value]"]'));
    }

    public function testTheThemeOptionPutsFiltersUnderTheColumnsOfTheirNames(): void
    {
        $_SERVER['THEME_OPTIONS'] = json_encode(['list' => ['filter_position' => 'column']], \JSON_THROW_ON_ERROR);
        $page = $this->list('/admin/tests/app/post/list?filter[title][value]=number');

        $row = $page->filter('tr.adminlte4-list-filters');
        $cells = $row->filter('td')->each(static function (Crawler $cell): string {
            $fields = $cell->filter('[name$="[value]"], [name*="[value]["]');

            return $fields->count() > 0 ? (string) $fields->attr('name') : '';
        });
        self::assertSame(['', 'filter[title][value]', 'filter[category][value]', 'filter[author][value]', 'filter[tags][value][]', 'filter[published][value]', 'filter[publishedAt][value][start]', ''], $cells);
        // the actions column stays empty
        self::assertSame('', trim($row->filter('td')->last()->html()));
        // no filter is left for the panel: its dropdown goes
        self::assertCount(0, $page->filter('.vivace-filters-box [name^="filter[title]"]'));
        self::assertCount(0, $page->filter('[id^="filter-list-"]'));
    }

    public function testAFilterWhoseColumnTheListDoesNotRenderStaysInThePanelAndItsDropdown(): void
    {
        // the tag list leaves out the row of filters (tests/App/templates/admin/tag_list.html.twig)
        $_SERVER['THEME_OPTIONS'] = json_encode(['list' => ['filter_position' => 'column']], \JSON_THROW_ON_ERROR);
        $page = $this->list('/admin/tests/app/tag/list');

        self::assertCount(0, $page->filter('tr.adminlte4-list-filters'));
        self::assertCount(1, $page->filter('.vivace-filters-box [name="filter[name][value]"]'));
        self::assertSame(['Name'], $page->filter('[id^="filter-list-"] .vivace-toggle-filter')->each(static fn (Crawler $item): string => trim($item->text())));
    }

    public function testWithoutTheOptionsTheFiltersStayInThePanel(): void
    {
        $page = $this->list('/admin/tests/app/tag/list');

        self::assertCount(0, $page->filter('.adminlte4-list-filters'));
        self::assertCount(1, $page->filter('.vivace-filters-box input[name="filter[name][value]"]'));
        self::assertCount(1, $page->filter('[id^="filter-list-"]'));
    }

    public function testTheCheckboxesOfAChoiceOfSeveralValuesHaveTheLabelsOfTheirChoices(): void
    {
        $page = $this->list('/admin/tests/app/page/list?filter[format][value][]=link');

        self::assertSame(['External documentation'], $this->names($page));
        $checkboxes = $page->filter('.vivace-filters-box input[type="checkbox"][name="filter[format][value][]"]');
        self::assertSame(['text' => 'Text', 'link' => 'Link'], array_combine(
            $checkboxes->each(static fn (Crawler $checkbox): string => (string) $checkbox->attr('value')),
            $checkboxes->each(static fn (Crawler $checkbox): string => implode('|', $page->filter(\sprintf('label[for="%s"]', $checkbox->attr('id')))->each(static fn (Crawler $label): string => trim($label->text())))),
        ));
        self::assertSame(['link'], $page->filter('.vivace-filters-box input[name="filter[format][value][]"][checked]')->each(static fn (Crawler $checkbox): string => (string) $checkbox->attr('value')));
    }

    public function testTheRadioButtonsOfAChoiceOfOneValueHaveTheLabelsOfTheirChoices(): void
    {
        $page = $this->list('/admin/tests/app/page/list?filter[review][value]=open');

        self::assertSame(['External documentation'], $this->names($page));
        $labels = $page->filter('.vivace-filters-box input[type="radio"][name="filter[review][value]"]')->each(
            static fn (Crawler $radio): string => implode('|', $page->filter(\sprintf('label[for="%s"]', $radio->attr('id')))->each(static fn (Crawler $label): string => trim($label->text())))
        );
        self::assertSame(['None', 'Reviewed', 'Not reviewed'], $labels);
    }

    public function testACheckboxOfItsOwnHasTheLabelOfTheFilter(): void
    {
        $page = $this->list('/admin/tests/app/page/list?filter[featured][value]=1');

        self::assertSame(['About us'], $this->names($page));
        // the label of the filter is its only one
        $checkbox = $page->filter('.vivace-filters-box input[type="checkbox"][name="filter[featured][value]"]');
        self::assertSame('checked', $checkbox->attr('checked'));
        self::assertSame(['With a featured tag'], $page->filter(\sprintf('label[for="%s"]', $checkbox->attr('id')))->each(static fn (Crawler $label): string => trim($label->text())));
        self::assertSame('col-form-label', $page->filter(\sprintf('label[for="%s"]', $checkbox->attr('id')))->attr('class'));
    }

    private function list(string $url): Crawler
    {
        $page = self::createClient()->request('GET', $url);
        self::assertResponseIsSuccessful();

        return $page;
    }

    private function filterFormId(Crawler $page): string
    {
        $id = (string) $page->filter('.vivace-filters-box form.vivace-filter-form')->attr('id');
        self::assertNotSame('', $id);

        return $id;
    }

    /**
     * @return list<string>
     */
    private function names(Crawler $page): array
    {
        return $page->filter('table.vivace-ba-list > tbody > tr')->each(static fn (Crawler $row): string => trim($row->filter('td')->eq(1)->text()));
    }
}
