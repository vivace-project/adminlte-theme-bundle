<?php

declare(strict_types=1);

/*
 * This file is part of the Vivace project.
 *
 * For the full copyright and license information, please view
 * the LICENSE file that was distributed with this source code.
 */

namespace Vivace\AdminlteThemeBundle\Tests\App\Admin;

use Vivace\AdminlteThemeBundle\Tests\App\Entity\Post;
use Vivace\AdminBundle\Admin\AbstractAdmin;
use Vivace\AdminBundle\Datagrid\DatagridMapper;
use Vivace\AdminBundle\Datagrid\ListMapper;

/**
 * The posts with a filter of several tags that has a default value, the tag "symfony" (the first of the fixtures),
 * with the choices as checkboxes.
 *
 * @extends AbstractAdmin<Post>
 */
final class PostWithDefaultTagsAsCheckboxesAdmin extends AbstractAdmin
{
    protected function generateBaseRouteName(bool $isChildAdmin = false): string
    {
        return 'post_with_default_tags_as_checkboxes';
    }

    protected function generateBaseRoutePattern(bool $isChildAdmin = false): string
    {
        return 'post-with-default-tags-as-checkboxes';
    }

    protected function configureDefaultFilterValues(array &$filterValues): void
    {
        $filterValues['tags'] = ['value' => [1]];
    }

    protected function configureListFields(ListMapper $list): void
    {
        $list->addIdentifier('title');
    }

    protected function configureDatagridFilters(DatagridMapper $filter): void
    {
        $filter->add('tags', null, ['field_options' => ['multiple' => true, 'expanded' => true]]);
    }
}
