<?php

declare(strict_types=1);

/*
 * This file is part of the Vivace project.
 *
 * For the full copyright and license information, please view
 * the LICENSE file that was distributed with this source code.
 */

namespace Vivace\AdminlteThemeBundle\Datagrid;

/**
 * Where the list shows a filter: the option "adminlte4_position" of a filter and the theme option
 * list.filter_position. An admin class may give the case or its value; the value keeps the class free of the theme's
 * classes, so it also runs without the theme's package. The options carry the theme's prefix because Vivace's filter
 * options are shared: a filter class of a project may have options named "position" or "column" of its own.
 */
enum FilterPosition: string
{
    /**
     * Name of the filter option that holds the position.
     */
    public const OPTION = 'adminlte4_position';

    /**
     * Name of the filter option with the column under which the filter shows, when it is not the one of its name.
     */
    public const COLUMN_OPTION = 'adminlte4_column';

    /** Vivace's filter panel, its filters chosen in the dropdown */
    case Panel = 'panel';

    /** the row under the column headers, in the cell of the filter's column */
    case Column = 'column';

    /**
     * The position an option gives (a case or its value), null for anything else.
     */
    public static function fromOption(mixed $option): ?self
    {
        return $option instanceof self ? $option : (\is_string($option) ? self::tryFrom($option) : null);
    }

    /**
     * The values a position may have.
     *
     * @return list<string>
     */
    public static function values(): array
    {
        return array_map(static fn (self $position): string => $position->value, self::cases());
    }
}
