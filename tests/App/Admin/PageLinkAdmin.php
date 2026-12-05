<?php

declare(strict_types=1);

/*
 * This file is part of the Vivace project.
 *
 * For the full copyright and license information, please view
 * the LICENSE file that was distributed with this source code.
 */

namespace Vivace\AdminlteThemeBundle\Tests\App\Admin;

use Vivace\AdminlteThemeBundle\Tests\App\Entity\PageLink;
use Vivace\AdminBundle\Admin\AbstractAdmin;
use Vivace\AdminBundle\Form\FormMapper;
use Symfony\Component\Form\Extension\Core\Type\HiddenType;

/**
 * Links of a page, edited inline as tabs (one tab per form group).
 *
 * @extends AbstractAdmin<PageLink>
 */
final class PageLinkAdmin extends AbstractAdmin
{
    protected function configureFormFields(FormMapper $form): void
    {
        $form
            ->with('link')
                ->add('label')
                ->add('url')
                ->add('position', HiddenType::class)
            ->end()
            ->with('details')
                ->add('note', null, ['required' => false])
            ->end();
    }
}
