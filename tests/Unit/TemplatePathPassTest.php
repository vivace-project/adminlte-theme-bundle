<?php

declare(strict_types=1);

/*
 * This file is part of the Vivace project.
 *
 * For the full copyright and license information, please view
 * the LICENSE file that was distributed with this source code.
 */

namespace Vivace\AdminlteThemeBundle\Tests\Unit;

use Vivace\AdminlteThemeBundle\DependencyInjection\Compiler\TemplatePathPass;
use PHPUnit\Framework\TestCase;
use Symfony\Component\DependencyInjection\ContainerBuilder;
use Symfony\Component\DependencyInjection\Definition;

final class TemplatePathPassTest extends TestCase
{
    public function testInsertsTheThemeBetweenTheApplicationOverrideAndTheBundle(): void
    {
        $container = new ContainerBuilder();
        $loader = new Definition();
        $loader->addMethodCall('addPath', ['/app/templates/bundles/VivaceAdminBundle', 'VivaceAdmin']);
        $loader->addMethodCall('addPath', ['/vendor/vivace/views', 'VivaceAdmin']);
        $loader->addMethodCall('addPath', ['/vendor/vivace/views', '!VivaceAdmin']);
        $loader->addMethodCall('addPath', ['/vendor/other/views', 'Other']);
        $container->setDefinition('twig.loader.native_filesystem', $loader);

        (new TemplatePathPass(\dirname(__DIR__, 2).'/templates/vivace'))->process($container);

        $paths = array_map(static fn (array $call): string => $call[1][1].' '.$call[1][0], $loader->getMethodCalls());
        self::assertSame([
            'VivaceAdmin /app/templates/bundles/VivaceAdminBundle',
            'VivaceAdmin '.\dirname(__DIR__, 2).'/templates/vivace/VivaceAdmin',
            'VivaceAdmin /vendor/vivace/views',
            '!VivaceAdmin /vendor/vivace/views',
            'Other /vendor/other/views',
        ], $paths);
    }

    public function testSkipsNamespacesOfBundlesThatAreNotInstalled(): void
    {
        $container = new ContainerBuilder();
        $loader = new Definition();
        $loader->addMethodCall('addPath', ['/vendor/vivace/views', 'VivaceAdmin']);
        $container->setDefinition('twig.loader.native_filesystem', $loader);

        (new TemplatePathPass(\dirname(__DIR__, 2).'/templates/vivace'))->process($container);

        $namespaces = array_map(static fn (array $call): string => $call[1][1], $loader->getMethodCalls());
        self::assertSame(['VivaceAdmin', 'VivaceAdmin'], $namespaces);
    }

    public function testAnInstalledBundleWithoutItsPathFailsLoudly(): void
    {
        $container = new ContainerBuilder();
        $container->setParameter('kernel.bundles', ['VivaceAdminBundle' => 'Vivace\\AdminBundle\\VivaceAdminBundle']);
        // TwigBundle registered the paths in another way: the theme would not apply
        $container->setDefinition('twig.loader.native_filesystem', new Definition());

        $this->expectException(\LogicException::class);
        $this->expectExceptionMessage('The theme cannot put its templates before those of VivaceAdminBundle: TwigBundle registered no path of the namespace "@VivaceAdmin"');

        (new TemplatePathPass(\dirname(__DIR__, 2).'/templates/vivace'))->process($container);
    }
}
