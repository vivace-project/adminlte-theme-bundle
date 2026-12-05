<?php

declare(strict_types=1);

/*
 * This file is part of the Vivace project.
 *
 * For the full copyright and license information, please view
 * the LICENSE file that was distributed with this source code.
 */

namespace Vivace\AdminlteThemeBundle\Tests\App\Admin;

use Vivace\AdminlteThemeBundle\Datagrid\FilterPosition;
use Vivace\AdminlteThemeBundle\Tests\App\Entity\Author;
use Vivace\AdminlteThemeBundle\Tests\App\Entity\Post;
use Vivace\AdminBundle\Admin\AbstractAdmin;
use Vivace\AdminBundle\Datagrid\DatagridMapper;
use Vivace\AdminBundle\Datagrid\ListMapper;
use Vivace\AdminBundle\Datagrid\ProxyQueryInterface;
use Vivace\AdminBundle\Filter\Model\FilterData;
use Vivace\AdminBundle\FieldDescription\FieldDescriptionInterface;
use Vivace\AdminBundle\Form\FormMapper;
use Vivace\AdminBundle\Form\Type\ModelListType;
use Vivace\AdminBundle\Show\ShowMapper;
use Vivace\AdminORMBundle\Datagrid\ProxyQueryInterface as OrmProxyQueryInterface;
use Vivace\AdminORMBundle\Filter\CallbackFilter;
use Vivace\Form\Type\BooleanType;

/**
 * @extends AbstractAdmin<Author>
 */
final class AuthorAdmin extends AbstractAdmin
{
    protected function configureListFields(ListMapper $list): void
    {
        $list->addIdentifier('name')->add('email')->add('category')
            // a long cell: one line, the full content on hover (class adminlte4-clamp of the theme), in a column with a
            // width of its own
            ->add('topics', FieldDescriptionInterface::TYPE_STRING, ['virtual_field' => true, 'label' => 'Topics', 'template' => 'admin/author_topics.html.twig', 'header_style' => 'width: 50%']);
    }

    protected function configureDatagridFilters(DatagridMapper $filter): void
    {
        // the theme's filters under the column headers (the buttons go to the last column without a filter, as the list
        // has no actions); the virtual filter without the option "adminlte4_position" stays in Vivace's panel, and so
        // does the filter dropdown
        $filter
            ->add('name', null, [FilterPosition::OPTION => FilterPosition::Column])
            ->add('email', null, [FilterPosition::OPTION => FilterPosition::Column])
            ->add('category', null, [FilterPosition::OPTION => FilterPosition::Column])
            ->add('withPosts', CallbackFilter::class, [
                'label' => 'With published posts',
                'field_type' => BooleanType::class,
                'callback' => static function (ProxyQueryInterface $query, string $alias, string $field, FilterData $data): bool {
                    if (!$data->hasValue() || !$query instanceof OrmProxyQueryInterface) {
                        return false;
                    }
                    $exists = \sprintf('EXISTS (SELECT p.id FROM %s p WHERE p.author = %s AND p.published = true)', Post::class, $alias);
                    $query->getQueryBuilder()->andWhere(BooleanType::TYPE_YES === (int) $data->getValue() ? $exists : 'NOT '.$exists);

                    return true;
                },
            ]);
    }

    protected function configureFormFields(FormMapper $form): void
    {
        $form
            ->add('name')
            ->add('email')
            ->add('category', ModelListType::class, ['required' => false]);
    }

    protected function configureShowFields(ShowMapper $show): void
    {
        $show->add('name')->add('email')->add('category');
    }
}
