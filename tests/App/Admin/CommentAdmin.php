<?php

declare(strict_types=1);

/*
 * This file is part of the Vivace project.
 *
 * For the full copyright and license information, please view
 * the LICENSE file that was distributed with this source code.
 */

namespace Vivace\AdminlteThemeBundle\Tests\App\Admin;

use Vivace\AdminlteThemeBundle\Tests\App\Entity\Comment;
use Vivace\AdminBundle\Admin\AbstractAdmin;
use Vivace\AdminBundle\Form\FormMapper;
use Symfony\Component\Form\Extension\Core\Type\ChoiceType;

/**
 * Rows of the comments table in the post form.
 *
 * @extends AbstractAdmin<Comment>
 */
final class CommentAdmin extends AbstractAdmin
{
    protected function configureFormFields(FormMapper $form): void
    {
        $form
            ->add('author', null, ['attr' => ['data-col-width' => '22%']])
            ->add('message')
            ->add('visibility', ChoiceType::class, [
                'choices' => ['Public' => 'public', 'Internal only' => 'internal'],
                'attr' => ['data-col-width' => '10%'],
            ])
            ->add('approved', null, ['required' => false])
            ->add('position');
    }
}
