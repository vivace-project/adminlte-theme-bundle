<?php

declare(strict_types=1);

/*
 * This file is part of the Vivace project.
 *
 * For the full copyright and license information, please view
 * the LICENSE file that was distributed with this source code.
 */

namespace Vivace\AdminlteThemeBundle\Tests\Functional;

use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

/**
 * The actions of a page in its toolbar (the block vivace_admin_content_actions_wrappers of the layout): shown as
 * Vivace does for any action, a menu from two links on.
 */
final class ActionsTest extends WebTestCase
{
    public function testAnActionWithoutALinkIsShown(): void
    {
        // the only action of the tag's show page is a form (tests/App/templates/admin/tag_archive_button.html.twig)
        $client = self::createClient();
        $page = $client->request('GET', '/admin/tests/app/tag/1/show');

        self::assertResponseIsSuccessful();
        self::assertSame('Archive', trim($page->filter('.adminlte4-toolbar ul.adminlte4-actions-single form button')->text()));
        self::assertCount(0, $page->filter('.adminlte4-toolbar .adminlte4-actions .dropdown-toggle'));
    }

    public function testActionsWithSeveralLinksAreAMenu(): void
    {
        $client = self::createClient();
        $page = $client->request('GET', '/admin/tests/app/post/1/edit');

        self::assertResponseIsSuccessful();
        $menu = $page->filter('.adminlte4-toolbar .dropdown.adminlte4-actions');
        self::assertCount(1, $menu);
        self::assertGreaterThan(1, $menu->filter('.dropdown-menu a.vivace-action-element')->count());
    }
}
