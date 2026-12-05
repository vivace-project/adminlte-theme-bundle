<?php

declare(strict_types=1);

/*
 * This file is part of the Vivace project.
 *
 * For the full copyright and license information, please view
 * the LICENSE file that was distributed with this source code.
 */

namespace Vivace\AdminlteThemeBundle\Tests\App\Admin;

use Vivace\AdminlteThemeBundle\Tests\App\Entity\PageSeo;
use Vivace\AdminBundle\Admin\AbstractAdmin;
use Vivace\AdminBundle\Form\FormMapper;

/**
 * Search engine data of a page, edited inline (one-to-one).
 *
 * @extends AbstractAdmin<PageSeo>
 */
final class PageSeoAdmin extends AbstractAdmin
{
    protected function configureFormFields(FormMapper $form): void
    {
        $form
            ->add('metaTitle', null, ['required' => false])
            ->add('metaDescription', null, ['required' => false]);
    }
}
