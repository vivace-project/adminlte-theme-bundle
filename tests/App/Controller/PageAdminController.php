<?php

declare(strict_types=1);

/*
 * This file is part of the Vivace project.
 *
 * For the full copyright and license information, please view
 * the LICENSE file that was distributed with this source code.
 */

namespace Vivace\AdminlteThemeBundle\Tests\App\Controller;

use Vivace\AdminlteThemeBundle\Tests\App\Entity\Page;
use Vivace\AdminBundle\Controller\CRUDController;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Custom actions of the page admin: one with Vivace's base template for actions, one in the layout without header
 * and sidebar (e.g. for a popup window).
 *
 * @extends CRUDController<Page>
 */
final class PageAdminController extends CRUDController
{
    public function summaryAction(Request $request): Response
    {
        $object = $this->assertObjectExists($request, true);
        \assert($object instanceof Page);
        $this->admin->checkAccess('show', $object);
        $this->admin->setSubject($object);

        return $this->renderWithExtraParams('page/summary.html.twig', ['object' => $object, 'action' => 'summary']);
    }

    public function popupAction(Request $request): Response
    {
        $object = $this->assertObjectExists($request, true);
        \assert($object instanceof Page);
        $this->admin->checkAccess('show', $object);

        return $this->renderWithExtraParams('page/popup.html.twig', ['object' => $object, 'action' => 'popup']);
    }
}
