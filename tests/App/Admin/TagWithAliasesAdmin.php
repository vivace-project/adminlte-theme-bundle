<?php

declare(strict_types=1);

/*
 * This file is part of the Vivace project.
 *
 * For the full copyright and license information, please view
 * the LICENSE file that was distributed with this source code.
 */

namespace Vivace\AdminlteThemeBundle\Tests\App\Admin;

use Vivace\AdminlteThemeBundle\Tests\App\Entity\Tag;
use Vivace\AdminBundle\Admin\AbstractAdmin;
use Vivace\AdminBundle\Form\FormMapper;
use Vivace\AdminBundle\Form\Type\CollectionType;
use Symfony\Component\Form\Extension\Core\Type\TextType;

/**
 * The tags with Vivace's own collection type (not the one of the associations): aliases whose keys have a gap, as
 * after an item in between was removed. The aliases are not mapped.
 *
 * @extends AbstractAdmin<Tag>
 */
final class TagWithAliasesAdmin extends AbstractAdmin
{
    protected function generateBaseRouteName(bool $isChildAdmin = false): string
    {
        return 'tag_with_aliases';
    }

    protected function generateBaseRoutePattern(bool $isChildAdmin = false): string
    {
        return 'tag-with-aliases';
    }

    protected function configureFormFields(FormMapper $form): void
    {
        $form
            ->add('name')
            ->add('aliases', CollectionType::class, [
                'mapped' => false,
                'required' => false,
                'entry_type' => TextType::class,
                'allow_add' => true,
                'allow_delete' => true,
                'data' => [0 => 'First', 2 => 'Third'],
            ]);
    }
}
