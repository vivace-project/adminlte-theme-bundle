<?php

declare(strict_types=1);

/*
 * This file is part of the Vivace project.
 *
 * For the full copyright and license information, please view
 * the LICENSE file that was distributed with this source code.
 */

namespace Vivace\AdminlteThemeBundle\Tests\App\Admin;

use Vivace\AdminlteThemeBundle\Tests\App\Entity\Image;
use Vivace\AdminlteThemeBundle\Tests\App\Entity\Media;
use Vivace\AdminlteThemeBundle\Tests\App\Entity\Video;
use Vivace\AdminBundle\Admin\AbstractAdmin;
use Vivace\AdminBundle\Datagrid\ListMapper;
use Vivace\AdminBundle\Form\FormMapper;

/**
 * Media with the subclasses "image" and "video" (set in the kernel): "add" first asks for the subclass.
 *
 * @extends AbstractAdmin<Media>
 */
final class MediaAdmin extends AbstractAdmin
{
    protected function configureListFields(ListMapper $list): void
    {
        $list->addIdentifier('name');
    }

    protected function configureFormFields(FormMapper $form): void
    {
        $form->add('name');
        $subject = $this->getSubject();
        if ($subject instanceof Image) {
            $form->add('width')->add('height');
        } elseif ($subject instanceof Video) {
            $form->add('duration', null, ['help' => 'In seconds.']);
        }
    }
}
