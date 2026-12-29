<?php

declare(strict_types=1);

/*
 * This file is part of the Vivace project.
 *
 * For the full copyright and license information, please view
 * the LICENSE file that was distributed with this source code.
 */

namespace Vivace\AdminlteThemeBundle\Tests\App\Admin;

use Vivace\AdminlteThemeBundle\Tests\App\Entity\Page;
use Vivace\AdminBundle\Admin\AbstractAdmin;
use Vivace\AdminBundle\Datagrid\DatagridMapper;
use Vivace\AdminBundle\Datagrid\ListMapper;
use Vivace\AdminBundle\Datagrid\ProxyQueryInterface;
use Vivace\AdminBundle\Filter\Model\FilterData;
use Vivace\AdminBundle\Form\FormMapper;
use Vivace\AdminBundle\Form\Type\AdminType;
use Vivace\AdminBundle\Form\Type\ChoiceFieldMaskType;
use Vivace\AdminBundle\Form\Type\ModelAutocompleteType;
use Vivace\AdminBundle\Form\Type\ModelListType;
use Vivace\AdminBundle\Route\RouteCollectionInterface;
use Vivace\AdminBundle\Show\ShowMapper;
use Vivace\AdminORMBundle\Datagrid\ProxyQueryInterface as OrmProxyQueryInterface;
use Vivace\AdminORMBundle\Filter\CallbackFilter;
use Vivace\AdminORMBundle\Filter\ChoiceFilter;
use Vivace\AdminORMBundle\Filter\ModelFilter;
use Vivace\Form\Type\CollectionType;
use Symfony\Component\Form\Extension\Core\Type\CheckboxType;
use Symfony\Component\Form\Extension\Core\Type\ChoiceType;
use Symfony\Component\Form\Extension\Core\Type\TextareaType;

/**
 * @extends AbstractAdmin<Page>
 */
final class PageAdmin extends AbstractAdmin
{
    public const SECTIONS = ['Header' => 'header', 'Introduction' => 'intro', 'Gallery' => 'gallery', 'Comments' => 'comments', 'Footer' => 'footer'];

    public const FORMATS = ['Text' => 'text', 'Link' => 'link'];

    /** the form has a "preview" button */
    protected $supportsPreviewMode = true;

    protected function configureRoutes(RouteCollectionInterface $collection): void
    {
        $collection->add('summary', $this->getRouterIdParameter().'/summary');
        $collection->add('popup', $this->getRouterIdParameter().'/popup');
    }

    protected function configureListFields(ListMapper $list): void
    {
        $list
            ->addIdentifier('title')
            ->add('format')
            ->add('reviewer')
            ->add(ListMapper::NAME_ACTIONS, null, ['actions' => ['edit' => [], 'history' => [], 'delete' => []]]);
    }

    protected function configureDatagridFilters(DatagridMapper $filter): void
    {
        $filter
            ->add('title')
            ->add('reviewer', ModelFilter::class, [
                'field_type' => ModelAutocompleteType::class,
                'field_options' => ['property' => 'name'],
            ])
            // a choice of several values as checkboxes, one of one value as radio buttons and a checkbox of its own
            ->add('format', ChoiceFilter::class, [
                'field_type' => ChoiceType::class,
                'field_options' => ['choices' => self::FORMATS, 'multiple' => true, 'expanded' => true],
            ])
            ->add('review', CallbackFilter::class, [
                'field_type' => ChoiceType::class,
                'field_options' => ['choices' => ['Reviewed' => 'reviewed', 'Not reviewed' => 'open'], 'expanded' => true],
                'callback' => static function (ProxyQueryInterface $query, string $alias, string $field, FilterData $data): bool {
                    if (!$data->hasValue() || !$query instanceof OrmProxyQueryInterface) {
                        return false;
                    }
                    $query->getQueryBuilder()->andWhere(\sprintf('%s.reviewer IS %sNULL', $alias, 'reviewed' === $data->getValue() ? 'NOT ' : ''));

                    return true;
                },
            ])
            ->add('featured', CallbackFilter::class, [
                'label' => 'With a featured tag',
                'field_type' => CheckboxType::class,
                'callback' => static function (ProxyQueryInterface $query, string $alias, string $field, FilterData $data): bool {
                    if (true !== $data->getValue() || !$query instanceof OrmProxyQueryInterface) {
                        return false;
                    }
                    $query->getQueryBuilder()->andWhere(\sprintf('%s.featuredTag IS NOT NULL', $alias));

                    return true;
                },
            ]);
    }

    protected function configureFormFields(FormMapper $form): void
    {
        $form
            ->tab('content')
                ->with('page', ['class' => 'col-md-8'])
                    ->add('title')
                    ->add('format', ChoiceFieldMaskType::class, [
                        'choices' => self::FORMATS,
                        'map' => ['text' => ['body'], 'link' => ['url']],
                    ])
                    ->add('body', TextareaType::class, ['required' => false, 'attr' => ['rows' => 4]])
                    ->add('url', null, ['required' => true])
                    ->add('sections', ChoiceType::class, [
                        'choices' => self::SECTIONS,
                        'multiple' => true,
                        'sortable' => true,
                        // otherwise Symfony merges the submitted values into the old ones and keeps their order
                        'by_reference' => false,
                        'required' => false,
                        'help' => 'Drag the sections into the order of the page.',
                    ])
                ->end()
                ->with('relations', ['class' => 'col-md-4', 'box_class' => 'box box-success'])
                    ->add('reviewer', ModelAutocompleteType::class, [
                        'property' => 'name',
                        'required' => false,
                        'btn_add' => 'Add author',
                        'minimum_input_length' => 1,
                    ])
                    ->add('related', ModelAutocompleteType::class, [
                        'property' => 'title',
                        'multiple' => true,
                        'required' => false,
                        'items_per_page' => 5,
                    ])
                    ->add('featuredTag', ModelListType::class, ['required' => false])
                ->end()
            ->end()
            ->tab('links')
                ->with('links')
                    ->add('links', CollectionType::class, ['by_reference' => false], [
                        'edit' => 'inline',
                        'inline' => 'tabs',
                        'sortable' => 'position',
                    ])
                ->end()
            ->end()
            ->tab('more')
                ->with('seo', ['class' => 'col-md-6'])
                    ->add('seo', AdminType::class, ['required' => false, 'delete' => false], ['edit' => 'inline'])
                ->end()
                ->with('labels', ['class' => 'col-md-6'])
                    ->add('labels', CollectionType::class, ['by_reference' => false, 'required' => false], [
                        'edit' => 'inline',
                        'inline' => 'standard',
                    ])
                ->end()
            ->end();
    }

    protected function configureShowFields(ShowMapper $show): void
    {
        $show
            ->add('title')
            ->add('format')
            ->add('body')
            ->add('url')
            ->add('reviewer')
            ->add('related')
            ->add('featuredTag')
            ->add('labels');
    }
}
