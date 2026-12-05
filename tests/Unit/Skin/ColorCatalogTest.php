<?php

declare(strict_types=1);

/*
 * This file is part of the Vivace project.
 *
 * For the full copyright and license information, please view
 * the LICENSE file that was distributed with this source code.
 */

namespace Vivace\AdminlteThemeBundle\Tests\Unit\Skin;

use Vivace\AdminlteThemeBundle\Skin\ColorCatalog;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

/**
 * The colors of AdminLTE's palettes in ColorCatalog (they decide the theme of a region on a color, light or dark text)
 * are those of the palette stylesheets the theme builds, public/colors.css and public/colors-v3.css. A newer AdminLTE
 * that changes a color shows here.
 */
final class ColorCatalogTest extends TestCase
{
    /**
     * @return iterable<string, array{string, string}>
     */
    public static function providePaletteCases(): iterable
    {
        yield 'default' => [ColorCatalog::PALETTE_DEFAULT, 'colors.css'];
        yield 'v3' => [ColorCatalog::PALETTE_V3, 'colors-v3.css'];
    }

    #[DataProvider('providePaletteCases')]
    public function testThePaletteHasTheColorsOfItsStylesheet(string $palette, string $stylesheet): void
    {
        $css = (string) file_get_contents(\dirname(__DIR__, 3).'/public/'.$stylesheet);
        $palettes = (new \ReflectionClassConstant(ColorCatalog::class, 'PALETTES'))->getValue();
        self::assertIsArray($palettes);
        $colors = $palettes[$palette];
        self::assertIsArray($colors);
        self::assertNotEmpty($colors);

        foreach ($colors as $name => $color) {
            self::assertIsString($color);
            self::assertMatchesRegularExpression(\sprintf('/--bs-%s:\s*%s\b/i', preg_quote((string) $name, '/'), preg_quote($color, '/')), $css, \sprintf('The color "%s" of the palette "%s" is not %s in %s.', $name, $palette, $color, $stylesheet));
        }
    }
}
