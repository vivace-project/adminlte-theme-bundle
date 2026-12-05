<?php

declare(strict_types=1);

/*
 * This file is part of the Vivace project.
 *
 * For the full copyright and license information, please view
 * the LICENSE file that was distributed with this source code.
 */

namespace Vivace\AdminlteThemeBundle\Tests\Functional;

use Vivace\AdminlteThemeBundle\Tests\App\Admin\CommentAdmin;
use PHPUnit\Framework\Attributes\DataProvider;
use Vivace\AdminBundle\Admin\AdminInterface;
use Vivace\AdminBundle\FieldDescription\FieldDescriptionInterface;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Symfony\Component\DomCrawler\Crawler;
use Symfony\Component\Form\Extension\Core\Type\ChoiceType;
use Symfony\Component\Form\Extension\Core\Type\FormType;
use Symfony\Component\Form\FormFactoryInterface;
use Symfony\Component\Form\FormRenderer;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\RequestStack;
use Symfony\Component\HttpFoundation\Session\Session;
use Symfony\Component\HttpFoundation\Session\Storage\MockArraySessionStorage;
use Twig\Environment;

/**
 * The form theme for forms outside Vivace (@VivaceAdminlteTheme/form/layout.html.twig): Symfony's Bootstrap 5 layout
 * plus the select enhancement of the admin's forms, which Vivace's form theme takes from it.
 */
final class FormLayoutTest extends KernelTestCase
{
    private const CHOICES = ['Public' => 'public', 'Internal only' => 'internal'];

    protected function tearDown(): void
    {
        unset($_SERVER['THEME_OPTIONS']);
        parent::tearDown();
    }

    /**
     * @return iterable<string, array{bool}>
     */
    public static function provideMultiple(): iterable
    {
        yield 'single' => [false];
        yield 'multiple' => [true];
    }

    #[DataProvider('provideMultiple')]
    public function testASelectBoxGetsTomSelect(bool $multiple): void
    {
        $select = $this->renderChoice(['multiple' => $multiple])->filter('select');

        self::assertSame('vivace-select', $select->attr('data-controller'));
        self::assertSame('form-select', $select->attr('class'));
    }

    public function testTheControllerJoinsTheFieldsOwn(): void
    {
        $select = $this->renderChoice(['attr' => ['data-controller' => 'app-report']])->filter('select');

        self::assertSame('app-report vivace-select', $select->attr('data-controller'));
    }

    public function testThePlaceholderGoesTranslatedToTomSelect(): void
    {
        $select = $this->renderChoice(['required' => false, 'placeholder' => 'link_add', 'translation_domain' => 'VivaceAdminBundle'])->filter('select');

        self::assertSame('Add new', $select->attr('data-placeholder'));
    }

    public function testAFieldOptsOut(): void
    {
        $select = $this->renderChoice(['attr' => ['data-vivace-select2' => 'false']])->filter('select');

        self::assertNull($select->attr('data-controller'));
    }

    public function testTheThemeOptionTurnsItOff(): void
    {
        $_SERVER['THEME_OPTIONS'] = json_encode(['select' => ['enabled' => false]], \JSON_THROW_ON_ERROR);
        $select = $this->renderChoice(['required' => false, 'placeholder' => 'link_add'])->filter('select');

        self::assertNull($select->attr('data-controller'));
        self::assertNull($select->attr('data-placeholder'));
    }

    public function testExpandedChoicesStayBootstrapsChecks(): void
    {
        $row = $this->renderChoice(['expanded' => true, 'multiple' => true]);

        self::assertCount(0, $row->filter('select, [data-controller]'));
        self::assertCount(2, $row->filter('fieldset .form-check > input.form-check-input[type="checkbox"]'));
    }

    public function testTheCoresFormThemeTranslatesThePlaceholderInTheDomainOfItsField(): void
    {
        $container = self::getContainer();
        $requestStack = $container->get('request_stack');
        \assert($requestStack instanceof RequestStack);
        // the form of the create page, with a session for its CSRF token
        $request = Request::create('/admin/tests/app/comment/create');
        $request->setSession(new Session(new MockArraySessionStorage()));
        $requestStack->push($request);

        $admin = $container->get(CommentAdmin::class);
        \assert($admin instanceof AdminInterface);
        $admin->setSubject($admin->getNewInstance());
        $builder = $admin->getFormBuilder();
        // the field's domain differs from the form's, which the theme for forms outside Vivace takes
        $fieldDescription = $builder->get('visibility')->getOption('vivace_field_description');
        \assert($fieldDescription instanceof FieldDescriptionInterface);
        $fieldDescription->setOption('translation_domain', 'VivaceAdminBundle');
        $builder->add('visibility', ChoiceType::class, [
            'choices' => self::CHOICES,
            'required' => false,
            'placeholder' => 'link_add',
            'translation_domain' => 'messages',
            'vivace_field_description' => $fieldDescription,
        ]);
        $form = $builder->getForm()->createView();

        $twig = $container->get('twig');
        \assert($twig instanceof Environment);
        $twig->getRuntime(FormRenderer::class)->setTheme($form, $admin->getFormTheme());
        $select = (new Crawler($twig->createTemplate('{{ form_widget(form.visibility) }}')->render(['form' => $form])))->filter('select');

        self::assertSame('vivace-select', $select->attr('data-controller'));
        self::assertSame('Add new', $select->attr('data-placeholder'));
    }

    /**
     * The row of a choice field in a form of its own, rendered with the theme for forms outside Vivace.
     *
     * @param array<string, mixed> $options
     */
    private function renderChoice(array $options): Crawler
    {
        $container = self::getContainer();
        $factory = $container->get('form.factory');
        \assert($factory instanceof FormFactoryInterface);
        $form = $factory->createBuilder(FormType::class, null, ['csrf_protection' => false])
            ->add('visibility', ChoiceType::class, $options + ['choices' => self::CHOICES])
            ->getForm()
            ->createView();

        $twig = $container->get('twig');
        \assert($twig instanceof Environment);
        $template = $twig->createTemplate("{% form_theme form '@VivaceAdminlteTheme/form/layout.html.twig' %}{{ form_row(form.visibility) }}");

        return new Crawler($template->render(['form' => $form]));
    }
}
