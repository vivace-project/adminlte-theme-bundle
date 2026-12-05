<?php

declare(strict_types=1);

/*
 * This file is part of the Vivace project.
 *
 * For the full copyright and license information, please view
 * the LICENSE file that was distributed with this source code.
 */

namespace Vivace\AdminlteThemeBundle\Tests\Unit;

use Vivace\AdminlteThemeBundle\Twig\ThemeExtension;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use Vivace\AdminBundle\VivaceConfiguration;

final class ThemeExtensionTest extends TestCase
{
    /**
     * The options as the bundle passes them with the defaults of its configuration (the skin resolved).
     */
    private const OPTIONS = [
        'skin' => ['name' => 'default', 'palette' => 'default', 'header' => ['class' => 'bg-body', 'theme' => null], 'sidebar' => ['class' => 'bg-body-secondary', 'theme' => 'dark'], 'primary' => null, 'colors' => null],
        'palette' => 'default',
        'color_mode' => ['default' => 'auto', 'toggle' => true],
        'sidebar' => ['mini' => true, 'collapsed' => false],
        'brand' => ['url' => null, 'text' => null, 'logo' => ['light' => null, 'dark' => null, 'mini_light' => null, 'mini_dark' => null]],
        'layout' => ['fixed_header' => true, 'fixed_footer' => false, 'fullscreen' => true, 'compact' => false, 'breadcrumb' => 'content'],
        'select' => ['enabled' => null],
        'list' => ['filter_position' => 'panel'],
    ];

    /**
     * @return iterable<array{?string, string}>
     */
    public static function provideCardClassCases(): iterable
    {
        yield 'Vivace default' => ['box box-primary', 'card card-primary card-outline'];
        yield 'AdminLTE 2 color' => ['box box-info', 'card card-info card-outline'];
        yield 'solid header' => ['box box-solid box-danger', 'card card-danger'];
        yield 'AdminLTE 2 name' => ['box box-default', 'card card-secondary card-outline'];
        yield 'other classes stay' => ['box box-success my-class', 'card card-success card-outline my-class'];
        yield 'card classes stay' => ['card card-warning', 'card card-warning'];
        yield 'empty' => [null, 'card'];
    }

    #[DataProvider('provideCardClassCases')]
    public function testCardClass(?string $boxClass, string $expected): void
    {
        self::assertSame($expected, self::extension()->cardClass($boxClass));
    }

    public function testUtilityClass(): void
    {
        $extension = self::extension();

        self::assertSame('d-none', $extension->utilityClass('hidden'));
        self::assertSame('col-6 col-md-4 float-end', $extension->utilityClass(' col-xs-6  col-md-4 pull-right'));
        self::assertSame('', $extension->utilityClass(null));
    }

    public function testColor(): void
    {
        $extension = self::extension();

        self::assertSame('info', $extension->color('bg-aqua'));
        self::assertSame('danger', $extension->color('danger'));
        self::assertSame('secondary', $extension->color('default'));
        self::assertSame('secondary', $extension->color(null));
    }

    public function testWhetherSelectBoxesAreEnhancedIsResolvedOnce(): void
    {
        $enhanced = static fn (ThemeExtension $extension): mixed => $extension->getGlobals()['adminlte4']['select']['enhanced'] ?? null;

        // the theme option wins, else Vivace's use_select2
        self::assertTrue($enhanced(self::extension(['select' => ['enabled' => null]], ['use_select2' => true])));
        self::assertFalse($enhanced(self::extension(['select' => ['enabled' => null]], ['use_select2' => false])));
        self::assertFalse($enhanced(self::extension(['select' => ['enabled' => false]], ['use_select2' => true])));
        self::assertTrue($enhanced(self::extension(['select' => ['enabled' => true]], ['use_select2' => false])));
        // the configured value stays as it is
        self::assertNull(self::extension(['select' => ['enabled' => null]])->getGlobals()['adminlte4']['select']['enabled']);
    }

    public function testTheBrandIsResolvedOnce(): void
    {
        $brand = static fn (ThemeExtension $extension): mixed => $extension->getGlobals()['adminlte4']['brand'] ?? null;

        // Vivace's title and logo without options of the theme
        $resolved = $brand(self::extension());
        self::assertIsArray($resolved);
        self::assertSame('Admin', $resolved['name']);
        self::assertSame(['light' => 'logo.png', 'dark' => 'logo.png', 'mini_light' => 'logo.png', 'mini_dark' => 'logo.png'], $resolved['logos']);

        // each variant falls back to the next one that is set
        $resolved = $brand(self::extension(['brand' => ['text' => 'Shop', 'logo' => ['light' => 'l.svg', 'dark' => 'd.svg', 'mini_light' => 'ml.svg', 'mini_dark' => null]]]));
        self::assertIsArray($resolved);
        self::assertSame('Shop', $resolved['name']);
        self::assertSame(['light' => 'l.svg', 'dark' => 'd.svg', 'mini_light' => 'ml.svg', 'mini_dark' => 'ml.svg'], $resolved['logos']);
        $resolved = $brand(self::extension(['brand' => ['text' => '', 'logo' => ['dark' => 'd.svg']]]));
        self::assertIsArray($resolved);
        // an empty text counts as none, as an empty logo does
        self::assertSame('Admin', $resolved['name']);
        self::assertSame(['light' => 'logo.png', 'dark' => 'd.svg', 'mini_light' => 'logo.png', 'mini_dark' => 'd.svg'], $resolved['logos']);
    }

    /**
     * @param array<string, mixed> $options
     * @param array<string, mixed> $vivaceOptions
     */
    private static function extension(array $options = [], array $vivaceOptions = []): ThemeExtension
    {
        $options = array_replace_recursive(self::OPTIONS, $options);

        return new ThemeExtension($options, new VivaceConfiguration('Admin', 'logo.png', $vivaceOptions));
    }
}
