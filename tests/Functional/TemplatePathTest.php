<?php

declare(strict_types=1);

/*
 * This file is part of the Vivace project.
 *
 * For the full copyright and license information, please view
 * the LICENSE file that was distributed with this source code.
 */

namespace Vivace\AdminlteThemeBundle\Tests\Functional;

use Vivace\AdminlteThemeBundle\DependencyInjection\Compiler\TemplatePathPass;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Twig\Environment;
use Twig\Loader\FilesystemLoader;

/**
 * The theme's templates come before Vivace's own in the Vivace namespaces; "@!Namespace" still finds the original.
 */
final class TemplatePathTest extends KernelTestCase
{
    public function testThemeTemplatesComeBeforeTheCoreTemplates(): void
    {
        $twig = self::getContainer()->get('twig');
        \assert($twig instanceof Environment);
        $loader = self::getContainer()->get('twig.loader.native_filesystem');
        \assert($loader instanceof FilesystemLoader);

        $bundle = \dirname(__DIR__, 2);
        // The bundle's own directory comes last: the src/ of its package, in vendor/vivace-project/<package> or
        // wherever a path repository puts it.
        $packages = ['VivaceAdmin' => 'admin-bundle', 'VivaceAdminORM' => 'admin-orm-bundle', 'VivaceForm' => 'form-extensions', 'VivaceTwig' => 'twig-extensions', 'VivaceBlock' => 'block-bundle'];
        // the test app has the bundles of all the theme's namespaces
        foreach (TemplatePathPass::NAMESPACES as $namespace) {
            $paths = array_map('realpath', $loader->getPaths($namespace));
            self::assertSame(realpath($bundle.'/templates/vivace/'.$namespace), $paths[0], $namespace);
            self::assertStringContainsString('/'.$packages[$namespace].'/src/', (string) end($paths), $namespace);
        }

        self::assertStringStartsWith(realpath($bundle.'/templates/vivace/VivaceAdmin'), $twig->load('@VivaceAdmin/standard_layout.html.twig')->getSourceContext()->getPath());
        self::assertStringContainsString('/admin-bundle/src/Resources/views/', $twig->load('@!VivaceAdmin/standard_layout.html.twig')->getSourceContext()->getPath());
    }

    public function testAProjectOverrideExtendsTheThemesVersionUnderTheThemesNamespace(): void
    {
        $twig = self::getContainer()->get('twig');
        \assert($twig instanceof Environment);
        $bundle = \dirname(__DIR__, 2);

        // "@!VivaceAdmin/..." is Vivace's original; the theme's version has a name of its own (doc/layout.rst,
        // "Extending the Layout")
        $theme = $twig->load('@VivaceAdminlteTheme/vivace/VivaceAdmin/CRUD/base_list.html.twig')->getSourceContext()->getPath();
        self::assertSame(realpath($bundle.'/templates/vivace/VivaceAdmin/CRUD/base_list.html.twig'), realpath($theme));
    }

    public function testSkinStylesheetIsRemoved(): void
    {
        $configuration = self::getContainer()->get('vivace.admin.configuration');
        $stylesheets = $configuration->getOption('stylesheets');
        $paths = array_column($stylesheets, 'path');

        // no AdminLTE 2 skin (Vivace's option "skin" set to null by the theme)
        self::assertNull($configuration->getOption('skin'));
        self::assertContains('bundles/vivaceadminltetheme/app.css', $paths);
        self::assertSame([], array_filter($paths, static fn (string $path): bool => str_contains($path, 'admin-lte-skins') || str_contains($path, 'vivaceadmin/app.css')));
    }
}
