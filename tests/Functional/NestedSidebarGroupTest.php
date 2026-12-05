<?php

declare(strict_types=1);

/*
 * This file is part of the Vivace project.
 *
 * For the full copyright and license information, please view
 * the LICENSE file that was distributed with this source code.
 */

namespace Vivace\AdminlteThemeBundle\Tests\Functional;

use Knp\Menu\FactoryInterface;
use Knp\Menu\ItemInterface;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Symfony\Component\DomCrawler\Crawler;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\RequestStack;
use Twig\Environment;

/**
 * A sidebar menu with a group inside a group, as a project builds it in a listener on Vivace's sidebar event: nested
 * groups carry their path as key, open by themselves around the current page unless the user closed them, and
 * remember being opened, like the groups of the top level.
 */
final class NestedSidebarGroupTest extends KernelTestCase
{
    public function testEveryGroupCarriesItsPathAsKey(): void
    {
        $page = $this->render($this->menu());

        self::assertSame(['data', 'data/course', 'data/location', 'log'], $page->filter('li[data-adminlte4-group]')->each(static fn (Crawler $item): string => (string) $item->attr('data-adminlte4-group')));
        self::assertCount(0, $page->filter('li.menu-open'), 'nothing is current, nothing remembered');
    }

    public function testANestedGroupAroundTheCurrentPageOpensUnlessTheUserClosedIt(): void
    {
        $menu = $this->menu();
        $menu->getChild('data')?->getChild('course')?->getChild('topics')?->setCurrent(true);

        $open = $this->render($menu);
        self::assertTrue($this->isOpen($open, 'data'));
        self::assertTrue($this->isOpen($open, 'data/course'));
        self::assertFalse($this->isOpen($open, 'data/location'));

        $closed = $this->render($menu, ['vivace_sidebar_closed' => 'data/course']);
        self::assertTrue($this->isOpen($closed, 'data'));
        self::assertFalse($this->isOpen($closed, 'data/course'), 'closed by the user');
    }

    public function testANestedGroupTheUserOpenedStaysOpen(): void
    {
        $page = $this->render($this->menu(), ['vivace_sidebar_open' => 'data,data/location']);

        self::assertTrue($this->isOpen($page, 'data'));
        self::assertTrue($this->isOpen($page, 'data/location'));
        self::assertFalse($this->isOpen($page, 'data/course'));
    }

    /** Data › Course › Topics, Data › Location › Places, Log › Runs. */
    private function menu(): ItemInterface
    {
        self::bootKernel();
        $factory = static::getContainer()->get('knp_menu.factory');
        self::assertInstanceOf(FactoryInterface::class, $factory);

        $menu = $factory->createItem('root');
        $data = $menu->addChild('data', ['label' => 'Data']);
        $data->addChild('course', ['label' => 'Course'])->addChild('topics', ['label' => 'Topics', 'uri' => '/admin/topics']);
        $data->addChild('location', ['label' => 'Location'])->addChild('places', ['label' => 'Places', 'uri' => '/admin/places']);
        $menu->addChild('log', ['label' => 'Log'])->addChild('runs', ['label' => 'Runs', 'uri' => '/admin/runs']);

        return $menu;
    }

    /**
     * @param array<string, string> $cookies
     */
    private function render(ItemInterface $menu, array $cookies = []): Crawler
    {
        $requests = static::getContainer()->get(RequestStack::class);
        $requests->push(Request::create('/admin/dashboard', 'GET', [], $cookies));
        $twig = static::getContainer()->get(Environment::class);
        self::assertInstanceOf(Environment::class, $twig);
        $html = $twig->createTemplate("{{ knp_menu_render(menu, {template: '@VivaceAdmin/Menu/vivace_menu.html.twig'}) }}")->render(['menu' => $menu]);
        $requests->pop();

        return new Crawler($html);
    }

    private function isOpen(Crawler $page, string $group): bool
    {
        $item = $page->filter(\sprintf('li[data-adminlte4-group="%s"]', $group));
        self::assertCount(1, $item, $group);

        return str_contains(' ' . $item->attr('class') . ' ', ' menu-open ');
    }
}
