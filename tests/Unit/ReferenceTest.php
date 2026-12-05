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
use Vivace\AdminlteThemeBundle\Tests\Reference\Sources;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\Attributes\Group;
use PHPUnit\Framework\TestCase;

/**
 * The vendor files the theme is built against are unchanged (reference copies in reference/). A failure means that
 * Vivace changed a template or script: compare the copy with the vendor file (diff -u), carry the change over into
 * the theme, then run bin/sync-reference. The comparison is in the group "reference" (in the pipeline a job of its own,
 * against the newest versions of Vivace).
 */
final class ReferenceTest extends TestCase
{
    /**
     * @return iterable<string, array{string}>
     */
    public static function provideSourceCases(): iterable
    {
        foreach (array_keys(Sources::all()) as $name) {
            yield $name => [$name];
        }
    }

    #[DataProvider('provideSourceCases')]
    #[Group('reference')]
    public function testReferenceCopiesMatchTheVendorFiles(string $name): void
    {
        [$package, $directory, $pattern] = Sources::all()[$name];
        $vendor = Sources::vendorDirectory($package, $directory);
        $reference = Sources::root().'/reference/'.$name;
        $files = Sources::vendorFiles($name);

        self::assertNotEmpty($files, $name);
        self::assertSame($files, Sources::files($reference, $pattern), \sprintf('Files added to or removed from %s upstream.', $name));
        foreach ($files as $file) {
            self::assertSame(
                file_get_contents($reference.'/'.$file),
                file_get_contents($vendor.'/'.$file),
                \sprintf('%s/%s changed upstream: diff -u reference/%1$s/%2$s %3$s/%2$s', $name, $file, $vendor),
            );
        }
    }

    public function testEveryThemeTemplateReplacesAnExistingOne(): void
    {
        foreach (TemplatePathPass::NAMESPACES as $namespace) {
            $theme = Sources::files(Sources::root().'/templates/vivace/'.$namespace, '*.twig');
            $unknown = array_diff($theme, Sources::vendorFiles($namespace));
            self::assertSame([], array_values($unknown), \sprintf('Templates without a counterpart in @%s (wrong path?).', $namespace));
        }
    }
}
