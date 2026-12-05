<?php

declare(strict_types=1);

/*
 * This file is part of the Vivace project.
 *
 * For the full copyright and license information, please view
 * the LICENSE file that was distributed with this source code.
 */

namespace Vivace\AdminlteThemeBundle\Twig;

use Symfony\Component\Form\FormView;
use Twig\Extension\AbstractExtension;
use Twig\Extension\GlobalsInterface;
use Twig\TwigFilter;
use Twig\TwigFunction;
use Vivace\AdminBundle\Admin\AdminInterface;
use Vivace\AdminBundle\Filter\FilterInterface;
use Vivace\AdminBundle\VivaceConfiguration;
use Vivace\AdminlteThemeBundle\Datagrid\FilterPlacement;
use Vivace\AdminlteThemeBundle\Datagrid\FilterPosition;

/**
 * Theme options as the Twig global "adminlte4", and helpers for Vivace values that carry AdminLTE 2 classes.
 *
 * @internal the API are the Twig global, filters and functions (README), not this class
 *
 * @phpstan-type ThemeOptions array{
 *     skin: array{name: string, palette: string, header: array{class: string, theme: ?string}, sidebar: array{class: string, theme: ?string}, primary: ?string, colors: ?string},
 *     palette: string,
 *     color_mode: array{default: string, toggle: bool},
 *     sidebar: array{mini: bool, collapsed: bool},
 *     brand: array{url: ?string, text: ?string, logo: array{light: ?string, dark: ?string, mini_light: ?string, mini_dark: ?string}},
 *     layout: array{fixed_header: bool, fixed_footer: bool, fullscreen: bool, compact: bool, breadcrumb: string},
 *     select: array{enabled: ?bool},
 *     list: array{filter_position: string},
 * }
 */
final class ThemeExtension extends AbstractExtension implements GlobalsInterface
{
    /**
     * AdminLTE 2 colors without a Bootstrap 5 counterpart of the same name.
     */
    private const COLORS = ['default' => 'secondary', 'aqua' => 'info', 'green' => 'success', 'yellow' => 'warning', 'red' => 'danger', 'blue' => 'primary', 'gray' => 'secondary'];

    /**
     * Bootstrap 3 utility classes and their Bootstrap 5 counterparts.
     */
    private const UTILITY_CLASSES = ['hidden' => 'd-none', 'hide' => 'd-none', 'pull-right' => 'float-end', 'pull-left' => 'float-start', 'sr-only' => 'visually-hidden'];

    /**
     * The options with the values derived from them (see the constructor).
     *
     * @var array<string, mixed>
     */
    private array $options;

    private FilterPosition $defaultFilterPosition;

    /**
     * Values derived from the options are resolved here once, for the templates that need them:
     * - select.enhanced: whether select boxes get Tom Select (the option select.enabled, else Vivace's use_select2);
     * - brand.name: the text of the brand (brand.text, else Vivace's title);
     * - brand.logos: the logo variants light, dark, mini_light and mini_dark, each one falling back to the next one
     *   that is set (light: Vivace's title_logo; dark: light; mini_light: light; mini_dark: mini_light, then dark).
     *
     * @param ThemeOptions $options
     */
    public function __construct(array $options, VivaceConfiguration $vivaceConfiguration)
    {
        $options['select']['enhanced'] = $options['select']['enabled'] ?? true === $vivaceConfiguration->getOption('use_select2');

        // an empty value counts as none (the text as well: logo_content hides it, and the logo needs it as its alt text)
        $set   = static fn (?string $value): ?string => '' === $value ? null : $value;
        $logo  = $options['brand']['logo'];
        $light = $set($logo['light']) ?? $set($vivaceConfiguration->getLogo());
        $dark  = $set($logo['dark']) ?? $light;

        $options['brand']['name']  = $set($options['brand']['text']) ?? $vivaceConfiguration->getTitle();
        $options['brand']['logos'] = [
            'light'      => $light,
            'dark'       => $dark,
            'mini_light' => $set($logo['mini_light']) ?? $light,
            'mini_dark'  => $set($logo['mini_dark']) ?? $set($logo['mini_light']) ?? $dark,
        ];

        $this->defaultFilterPosition = FilterPosition::fromOption($options['list']['filter_position']) ?? FilterPosition::Panel;
        $this->options               = $options;
    }

    public function getGlobals(): array
    {
        return ['adminlte4' => $this->options];
    }

    public function getFilters(): array
    {
        return [
            new TwigFilter('adminlte4_card_class', $this->cardClass(...)),
            new TwigFilter('adminlte4_color', $this->color(...)),
            new TwigFilter('adminlte4_class', $this->utilityClass(...)),
        ];
    }

    public function getFunctions(): array
    {
        return [
            new TwigFunction('adminlte4_filter_placement', $this->filterPlacement(...)),
            new TwigFunction('adminlte4_panel_filters', $this->panelFilters(...)),
        ];
    }

    /**
     * Where the list shows the filters of an admin (see FilterPlacement), with the theme option list.filter_position as
     * the default; in the list of a modal all of them stay in the panel.
     *
     * @param AdminInterface<object> $admin
     *
     * @return array{columns: array<string, FilterInterface>, panel: list<FilterInterface>, toolbar: array{}}
     */
    public function filterPlacement(AdminInterface $admin, bool $modal = false): array
    {
        return FilterPlacement::resolve($admin, $this->defaultFilterPosition, $modal);
    }

    /**
     * The filters of Vivace's panel and of its dropdown: those placed there, and those of a column the list has not
     * rendered (see FilterPlacement::panelFilters()). The placement comes from filterPlacement(), which base_list
     * resolves once for the table, the dropdown and the panel.
     *
     * @param AdminInterface<object>                                                                         $admin
     * @param array{columns: array<string, FilterInterface>, panel: list<FilterInterface>, toolbar: array{}} $placement
     *
     * @return list<FilterInterface>
     */
    public function panelFilters(AdminInterface $admin, FormView $form, array $placement): array
    {
        return FilterPlacement::panelFilters($admin, $placement, $form);
    }

    /**
     * Card classes for a group's box_class: "box box-primary" (Vivace's default, a colored top border) becomes
     * "card card-primary card-outline", "box box-solid box-danger" (a colored header) "card card-danger". Values
     * that already use card classes, and other classes, are kept.
     */
    public function cardClass(?string $boxClass): string
    {
        $classes = preg_split('/\s+/', trim((string) $boxClass), -1, \PREG_SPLIT_NO_EMPTY) ?: ['box'];
        if (\in_array('card', $classes, true)) {
            return implode(' ', $classes);
        }

        $solid  = \in_array('box-solid', $classes, true);
        $result = ['card'];
        foreach ($classes as $class) {
            if ('box' === $class || 'box-solid' === $class) {
                continue;
            }

            if (str_starts_with($class, 'box-')) {
                $result[] = 'card-' . $this->color(substr($class, 4));
                if (!$solid) {
                    $result[] = 'card-outline';
                }

                continue;
            }

            $result[] = $class;
        }

        return implode(' ', array_unique($result));
    }

    /**
     * Bootstrap 5 classes for the Bootstrap 3 utility classes of a class list, e.g. the column class of a form group
     * ("hidden", which admin classes written for Bootstrap 3 set, becomes "d-none"; "col-xs-6" "col-6").
     */
    public function utilityClass(?string $classes): string
    {
        $result = [];
        foreach (preg_split('/\s+/', trim((string) $classes), -1, \PREG_SPLIT_NO_EMPTY) ?: [] as $class) {
            $result[] = self::UTILITY_CLASSES[$class] ?? (preg_replace('/^col-xs-/', 'col-', $class) ?? $class);
        }

        return implode(' ', array_unique($result));
    }

    /**
     * Bootstrap 5 color name for an AdminLTE 2 color ("aqua" → "info", "bg-red" → "danger").
     */
    public function color(?string $color): string
    {
        $color = preg_replace('/^(bg|label|btn|text)-/', '', (string) $color) ?? '';

        return self::COLORS[$color] ?? ('' === $color ? 'secondary' : $color);
    }
}
