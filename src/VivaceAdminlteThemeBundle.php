<?php

declare(strict_types=1);

/*
 * This file is part of the Vivace project.
 *
 * For the full copyright and license information, please view
 * the LICENSE file that was distributed with this source code.
 */

namespace Vivace\AdminlteThemeBundle;

use Symfony\Component\Config\Definition\Builder\ArrayNodeDefinition;
use Symfony\Component\Config\Definition\Configurator\DefinitionConfigurator;
use Symfony\Component\Config\Definition\Exception\InvalidConfigurationException;
use Symfony\Component\DependencyInjection\ContainerBuilder;
use Symfony\Component\DependencyInjection\Loader\Configurator\ContainerConfigurator;
use Symfony\Component\HttpKernel\Bundle\AbstractBundle;
use Vivace\AdminlteThemeBundle\Controller\ColorsController;
use Vivace\AdminlteThemeBundle\Datagrid\FilterPosition;
use Vivace\AdminlteThemeBundle\DependencyInjection\Compiler\TemplatePathPass;
use Vivace\AdminlteThemeBundle\Skin\ColorCatalog;
use Vivace\AdminlteThemeBundle\Skin\ColorCss;
use Vivace\AdminlteThemeBundle\Skin\SkinResolver;
use Vivace\AdminlteThemeBundle\Twig\ThemeExtension;

use function Symfony\Component\DependencyInjection\Loader\Configurator\service;

/**
 * AdminLTE 4 theme for VivaceAdminBundle: replaces Vivace's templates (by name, see TemplatePathPass) and assets
 * (through the vivace_admin configuration); Vivace's PHP code stays as it is.
 *
 * @phpstan-type ThemeConfig array{
 *     skin: string,
 *     palette: string,
 *     colors: array<string, string|array{light: string, dark?: ?string}>,
 *     skins: array<string, array{header: array{background: string, theme: ?string}, sidebar: array{background: string, theme: ?string}, primary: string}>,
 *     color_mode: array{default: string, toggle: bool},
 *     sidebar: array{mini: bool, collapsed: bool},
 *     brand: array{url: ?string, text: ?string, logo: array{light: ?string, dark: ?string, mini_light: ?string, mini_dark: ?string}},
 *     layout: array{fixed_header: bool, fixed_footer: bool, fullscreen: bool, compact: bool, breadcrumb: string},
 *     select: array{enabled: ?bool},
 *     list: array{filter_position: string},
 * }
 */
final class VivaceAdminlteThemeBundle extends AbstractBundle
{
    /**
     * Public path of the built assets (assets:install).
     */
    public const ASSETS_PATH = 'bundles/vivaceadminltetheme';

    private const ALIAS = 'vivace_adminlte_theme';

    /**
     * Stylesheets of AdminLTE's color palettes, by the option "palette".
     */
    private const PALETTE_STYLESHEETS = [ColorCatalog::PALETTE_DEFAULT => 'colors.css', ColorCatalog::PALETTE_V3 => 'colors-v3.css'];

    public function configure(DefinitionConfigurator $definition): void
    {
        $definition->rootNode()
            ->children()
                ->scalarNode('skin')
                    ->info('Colors of header, sidebar and primary: a skin of AdminLTE\'s color documentation as a slug ("default", "navy", "navy-sky", "blue" ...) or an own skin from "skins".')
                    ->defaultValue('default')
                ->end()
                ->enumNode('palette')
                    ->info('AdminLTE color palette: "default" (AdminLTE 4, all colors AA with white text), "v3" (the colors of AdminLTE 3, for the skins in its style) or "none" (the application loads its own palette build).')
                    ->values([ColorCatalog::PALETTE_DEFAULT, ColorCatalog::PALETTE_V3, ColorCatalog::PALETTE_NONE])
                    ->defaultValue(ColorCatalog::PALETTE_DEFAULT)
                ->end()
                ->arrayNode('colors')
                    ->info('Own colors without a Sass build: name => "#rrggbb", or {light: "#rrggbb", dark: "#rrggbb"} for a value per color mode; served by the route of the bundle (config/routes.php).')
                    ->normalizeKeys(false)
                    ->useAttributeAsKey('name')
                    ->arrayPrototype()
                        ->beforeNormalization()->ifString()->then(static fn (string $color): array => ['light' => $color])->end()
                        ->children()
                            ->scalarNode('light')->isRequired()->end()
                            ->scalarNode('dark')->defaultNull()->end()
                        ->end()
                    ->end()
                ->end()
                ->arrayNode('skins')
                    ->info('Own skins. Backgrounds: "body", "body-secondary", "body-tertiary", a color name or "gradient-<color>"; theme: "light", "dark" or "page" (follows the page), by default from the color.')
                    ->normalizeKeys(false)
                    ->useAttributeAsKey('name')
                    ->arrayPrototype()
                        ->children()
                            ->append($this->region('header', 'body'))
                            ->append($this->region('sidebar', 'body-secondary'))
                            ->scalarNode('primary')->info('Primary color: "primary" (Bootstrap\'s) or a color name.')->defaultValue('primary')->end()
                        ->end()
                    ->end()
                ->end()
                ->arrayNode('color_mode')
                    ->addDefaultsIfNotSet()
                    ->children()
                        ->enumNode('default')
                            ->info('Color mode before the user picks one with the toggle; "auto" follows the operating system.')
                            ->values(['light', 'dark', 'auto'])
                            ->defaultValue('auto')
                        ->end()
                        ->booleanNode('toggle')->info('Show the color mode toggle in the header.')->defaultTrue()->end()
                    ->end()
                ->end()
                ->arrayNode('sidebar')
                    ->addDefaultsIfNotSet()
                    ->children()
                        ->booleanNode('mini')->info('A collapsed sidebar stays visible as a bar of icons.')->defaultTrue()->end()
                        ->booleanNode('collapsed')->info('Sidebar collapsed on the first visit.')->defaultFalse()->end()
                    ->end()
                ->end()
                ->arrayNode('brand')
                    ->addDefaultsIfNotSet()
                    ->children()
                        ->scalarNode('url')->info('Link of the brand; defaults to the dashboard.')->defaultNull()->end()
                        ->scalarNode('text')->info('Text next to the logo; defaults to vivace_admin.title.')->defaultNull()->end()
                        ->arrayNode('logo')
                            ->info('Logo variants (asset paths); missing ones fall back to "light", then to vivace_admin.title_logo.')
                            ->addDefaultsIfNotSet()
                            ->children()
                                ->scalarNode('light')->info('Logo on a light background.')->defaultNull()->end()
                                ->scalarNode('dark')->info('Logo on a dark background.')->defaultNull()->end()
                                ->scalarNode('mini_light')->info('Symbol for the collapsed sidebar, light background.')->defaultNull()->end()
                                ->scalarNode('mini_dark')->info('Symbol for the collapsed sidebar, dark background.')->defaultNull()->end()
                            ->end()
                        ->end()
                    ->end()
                ->end()
                ->arrayNode('layout')
                    ->addDefaultsIfNotSet()
                    ->children()
                        ->booleanNode('fixed_header')->defaultTrue()->end()
                        ->booleanNode('fixed_footer')->defaultFalse()->end()
                        ->booleanNode('fullscreen')->info('Show AdminLTE\'s fullscreen toggle in the header, left of the color mode toggle.')->defaultTrue()->end()
                        ->booleanNode('compact')->info('AdminLTE\'s compact mode: lower header and brand, tighter menu entries (text, forms and tables keep their size).')->defaultFalse()->end()
                        ->enumNode('breadcrumb')
                            ->info('Place of the breadcrumb: "content" (AdminLTE: right of the page title) or "header" (Vivace: in the header bar, the page title and its actions then share one line; hidden on narrow screens).')
                            ->values(['content', 'header'])
                            ->defaultValue('content')
                        ->end()
                    ->end()
                ->end()
                ->arrayNode('select')
                    ->addDefaultsIfNotSet()
                    ->children()
                        ->enumNode('enabled')
                            ->info('Enhance select boxes with Tom Select; null follows vivace_admin.options.use_select2.')
                            ->values([null, true, false])
                            ->defaultNull()
                        ->end()
                    ->end()
                ->end()
                ->arrayNode('list')
                    ->addDefaultsIfNotSet()
                    ->children()
                        ->enumNode('filter_position')
                            // the position "toolbar" up to 1.2 is the panel now (with a deprecation)
                            ->beforeNormalization()
                                ->ifTrue(static fn (mixed $value): bool => FilterPosition::Toolbar->value === $value)
                                ->then(static fn (string $value): string => (FilterPosition::fromOption($value) ?? FilterPosition::Panel)->value)
                            ->end()
                            ->info('Default place of the list filters, which a filter\'s option "adminlte4_position" overrides: "panel" (Vivace\'s filter panel) or "column" (the row under the column headers, for a filter with a column of its name; the others stay in the panel).')
                            ->values(FilterPosition::values())
                            ->defaultValue(FilterPosition::Panel->value)
                        ->end()
                    ->end()
                ->end()
            ->end();
    }

    private function region(string $name, string $background): ArrayNodeDefinition
    {
        return (new ArrayNodeDefinition($name))
            ->addDefaultsIfNotSet()
            ->children()
                ->scalarNode('background')->defaultValue($background)->end()
                ->enumNode('theme')->values([null, 'light', 'dark', 'page'])->defaultNull()->end()
            ->end();
    }

    public function prependExtension(ContainerConfigurator $container, ContainerBuilder $builder): void
    {
        // The theme's assets replace Vivace's (jQuery, Bootstrap 3, AdminLTE 2); the datepicker of the form
        // extensions is no jQuery code and stays. The stylesheet of AdminLTE's color palette follows the theme's.
        // Symfony adds a project's own lists of assets to these instead of replacing them, so Vivace's own files are
        // removed as well, in case a project's configuration still names them.
        $stylesheets = [self::ASSETS_PATH . '/app.css'];
        $palette     = $this->configuredPalette($builder);
        if (isset(self::PALETTE_STYLESHEETS[$palette])) {
            $stylesheets[] = self::ASSETS_PATH . '/' . self::PALETTE_STYLESHEETS[$palette];
        }
        $stylesheets[] = 'bundles/vivaceform/app.css';

        $builder->prependExtensionConfig('vivace_admin', [
            // no AdminLTE 2 skin: Vivace loads neither its stylesheet nor its class
            'options' => ['skin' => null],
            'assets'  => [
                'stylesheets'        => $stylesheets,
                'javascripts'        => [self::ASSETS_PATH . '/app.js', 'bundles/vivaceform/app.js'],
                'remove_stylesheets' => ['bundles/vivaceadmin/app.css'],
                'remove_javascripts' => ['bundles/vivaceadmin/app.js'],
            ],
        ]);
    }

    /**
     * @param array<string, mixed> $config
     */
    public function loadExtension(array $config, ContainerConfigurator $container, ContainerBuilder $builder): void
    {
        // processed by the tree of configure(), so of this shape
        /** @var ThemeConfig $theme */
        $theme = $config;
        try {
            $skin = SkinResolver::resolve($theme);
        }
        catch (\InvalidArgumentException $exception) {
            throw new InvalidConfigurationException(self::ALIAS . ': ' . $exception->getMessage(), 0, $exception);
        }

        // the Twig global "adminlte4": the options, with the skin resolved into classes and attributes
        $options         = $theme;
        $options['skin'] = $skin;
        unset($options['skins'], $options['colors']);

        $container->services()
            ->set('vivace_adminlte_theme.twig.theme_extension', ThemeExtension::class)
                ->args([$options, service('vivace.admin.configuration')])
                ->tag('twig.extension')
            ->set(ColorsController::class)
                ->args([ColorCss::generate($theme['colors'])])
                ->tag('controller.service_arguments')
                ->public();
    }

    public function build(ContainerBuilder $container): void
    {
        $container->addCompilerPass(new TemplatePathPass($this->getPath() . '/templates/vivace'));
    }

    /**
     * The palette as the application configures it (the last value wins); the configuration is not processed yet.
     */
    private function configuredPalette(ContainerBuilder $builder): string
    {
        // Symfony (from 8.2 on) types each configuration as any value the root of a tree may take, not as an array;
        // array_column() skips one that is no array.
        $palettes = array_filter(array_column($builder->getExtensionConfig(self::ALIAS), 'palette'), \is_string(...));

        return [] === $palettes ? ColorCatalog::PALETTE_DEFAULT : $palettes[array_key_last($palettes)];
    }
}
