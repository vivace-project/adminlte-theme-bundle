<?php

declare(strict_types=1);

/*
 * This file is part of the Vivace project.
 *
 * For the full copyright and license information, please view
 * the LICENSE file that was distributed with this source code.
 */

namespace Vivace\AdminlteThemeBundle\DependencyInjection\Compiler;

use Symfony\Component\DependencyInjection\Compiler\CompilerPassInterface;
use Symfony\Component\DependencyInjection\ContainerBuilder;

/**
 * Puts the theme's templates in front of Vivace's own, per Twig namespace, but behind the application's overrides.
 *
 * TwigBundle registers the paths of a namespace in this order: paths from twig.paths, the application's override
 * directory (templates/bundles/<Bundle>/), the bundle's own directory; then the same bundle directory once more as
 * "!<Namespace>". The theme's directory goes right before the bundle's own directory, so "@VivaceAdmin/x" finds the
 * theme's template unless the application overrides it, and "@!VivaceAdmin/x" still finds Vivace's original.
 * Namespaces of bundles that are not installed are skipped. For an installed bundle without such a path (TwigBundle
 * registered it differently), the pass fails: the theme would not apply, without any other sign.
 *
 * @internal
 */
final class TemplatePathPass implements CompilerPassInterface
{
    public const NAMESPACES = ['VivaceAdmin', 'VivaceAdminORM', 'VivaceForm', 'VivaceTwig', 'VivaceBlock'];

    public function __construct(
        private string $templateDir,
    ) {
    }

    public function process(ContainerBuilder $container): void
    {
        if (!$container->hasDefinition('twig.loader.native_filesystem')) {
            return;
        }

        $loader = $container->getDefinition('twig.loader.native_filesystem');
        $calls  = array_values($loader->getMethodCalls());

        foreach (self::NAMESPACES as $namespace) {
            $directory = $this->templateDir . '/' . $namespace;
            if (!is_dir($directory)) {
                continue;
            }

            $bundleDirectoryCall = null;
            foreach ($calls as $index => $call) {
                if (\is_array($call) && 'addPath' === ($call[0] ?? null) && \is_array($call[1] ?? null) && $namespace === ($call[1][1] ?? null)) {
                    $bundleDirectoryCall = $index;
                }
            }

            if (null === $bundleDirectoryCall) {
                $bundles = $container->hasParameter('kernel.bundles') ? $container->getParameter('kernel.bundles') : [];
                if (\is_array($bundles) && isset($bundles[$namespace . 'Bundle'])) {
                    throw new \LogicException(\sprintf('The theme cannot put its templates before those of %sBundle: TwigBundle registered no path of the namespace "@%s" (a version of TwigBundle the theme does not know?).', $namespace, $namespace));
                }

                continue;
            }

            array_splice($calls, $bundleDirectoryCall, 0, [['addPath', [$directory, $namespace]]]);
        }

        $loader->setMethodCalls($calls);
    }
}
