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
use Vivace\AdminBundle\Datagrid\DatagridMapper;
use Vivace\AdminBundle\Datagrid\ListMapper;
use Vivace\AdminBundle\Form\FormMapper;
use Vivace\AdminBundle\Show\ShowMapper;

/**
 * @extends AbstractAdmin<Tag>
 */
final class TagAdmin extends AbstractAdmin
{
    /**
     * A list template without the row of filters under the column headers (tests/App/templates/admin/tag_list.html.twig).
     */
    protected function configure(): void
    {
        $this->getTemplateRegistry()->setTemplate('list', 'admin/tag_list.html.twig');
    }

    protected function configureListFields(ListMapper $list): void
    {
        $list->addIdentifier('name');
    }

    protected function configureDatagridFilters(DatagridMapper $filter): void
    {
        $filter->add('name');
    }

    protected function configureFormFields(FormMapper $form): void
    {
        $form->add('name');
    }

    protected function configureShowFields(ShowMapper $show): void
    {
        $show->add('name');
    }

    /**
     * The show page has a single action of an own template without a link (a form that posts).
     */
    protected function configureActionButtons(array $buttonList, string $action, ?object $object = null): array
    {
        return 'show' === $action ? ['archive' => ['template' => 'admin/tag_archive_button.html.twig']] : $buttonList;
    }
}
