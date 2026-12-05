# vivace-project/adminlte-theme-bundle

A complete theme for the **Vivace admin** (`vivace-project/admin-bundle` 1.x) on **AdminLTE 4** (Bootstrap 5.3),
without jQuery.

`vivace-project/adminlte-theme-bundle` is part of [Vivace](https://vivace-project.org/), a lean, independent open-source
ecosystem for Symfony, built from selected Sonata components and maintained for the long term. It is not one of the core
packages: it has its own repository, its own issues and its own releases. It continues `byteworks/sonata-theme-bundle`
1.2, the same theme for SonataAdminBundle 4.x, which is no longer developed; [CHANGELOG.md](CHANGELOG.md) lists what
changes when moving from it.

Vivace Admin renders its interface with AdminLTE 2.4, Bootstrap 3 and jQuery plus plugins (Select2, iCheck,
X-editable, jQuery UI, slimScroll). This bundle replaces templates, form themes and assets with an implementation on
AdminLTE 4: layout, menu, all CRUD pages, forms, blocks and the whole frontend. Vivace's PHP code, a project's admin
classes, block names, routes and AJAX contracts stay as they are.

- [Features](#features)
- [Requirements](#requirements)
- [Installation](#installation)
- [Configuration](#configuration)
- [Skins and colors](#skins-and-colors)
- [The look and custom Sass builds](#the-look-and-custom-sass-builds)
- [Customizing in a project](#customizing-in-a-project)
- [JavaScript](#javascript)
- [Migrating an existing project](#migrating-an-existing-project)
- [Limitations](#limitations)
- [Development](#development)
- [Contributing and security](#contributing-and-security)

---

## Features

- **AdminLTE 4 and Bootstrap 5.3**: light and dark color mode with a toggle (light, dark, automatic from the operating
  system), fullscreen toggle, collapsible sidebar with an icon bar.
- **No jQuery, no inline scripts, no inline event handlers.** All behavior hangs on data attributes and Stimulus
  controllers; a strict Content Security Policy is possible. The theme's markup has no `style` attributes either; only
  Vivace's field options `header_style` and `row_align` render them, if a project uses them.
- **All templates of Vivace 4.x** ported, plus those of the companion bundles whose parts Vivace's interface renders:
  `doctrine-orm-admin-bundle`, `form-extensions` (date picker), `twig-extensions` (flash messages), `block-bundle`
  (dashboard).
- **All features of Vivace Admin:** association widgets with modals (list, create, edit), autocomplete, sortable
  collections, inline tables and tabs, inline editing in lists, batch actions, filters, export, mosaic view, ACL,
  history with revision compare, preview mode, global search.
- **Tom Select instead of Select2:** reads Vivace's `data-vivace-select2-*` attributes; the dropdown is attached to
  the body, so scrolling tables do not cut it off.
- **Filters under the column headers**, per filter or for all, besides Vivace's filter panel; options in the admin
  class that Vivace ignores without the theme.
- **Skins:** the color sets of AdminLTE's documentation (29 presets) on AdminLTE's color palette, custom skins and
  custom colors, also with a value per color mode, without a Sass build of your own.
- **A calm look** on Bootstrap's and AdminLTE's variables: neutral grays, anthracite in the dark color mode, tables
  without stripes, bold form labels; adjustable with your own build.
- **Login layout** for a project's login and two-factor pages, **error pages** in place of Symfony's.
- **Translations** of the theme's texts in English and German (domain `VivaceAdminlteThemeBundle`).

## Requirements

| | Version |
|---|---|
| PHP | `^8.4` |
| Symfony | `^7.4` or `^8.1` (the form theme builds on the block `form_row_render` of Symfony 7.4) |
| `vivace-project/admin-bundle` | `^1.0` |
| Twig | `^3.15` |
| `vivace-project/admin-orm-bundle` | optional; the theme covers its templates as well |

The built assets ship with the bundle (`public/`); a project needs neither Node nor a build of its own for the theme.
The changes of each release, with deprecations and what to adapt, are in [CHANGELOG.md](CHANGELOG.md).

## Installation

```bash
composer require vivace-project/adminlte-theme-bundle
```

1. Register the bundle unless Symfony Flex does it (`config/bundles.php`):

   ```php
   Vivace\AdminlteThemeBundle\VivaceAdminlteThemeBundle::class => ['all' => true],
   ```

2. Install the assets:

   ```bash
   php bin/console assets:install --symlink --relative
   ```

3. Only for custom colors (option `colors`, see [Skins and colors](#skins-and-colors)): import the bundle's route, e.g.
   `config/routes/vivace_adminlte_theme.yaml`:

   ```yaml
   vivace_adminlte_theme:
       resource: '@VivaceAdminlteThemeBundle/config/routes.php'
   ```

   The route serves the stylesheet at `/bundles/vivaceadminltetheme/custom-colors.css`, next to the theme's other
   files, but from a controller: the web server must hand a missing file under `/bundles/` to the front controller
   (Symfony's usual `try_files $uri /index.php…`), not answer it with 404 itself. The stylesheet must be reachable
   **without login**, since the login page loads it too. To put it elsewhere, define a route named
   `vivace_adminlte_theme_colors` with the controller `Vivace\AdminlteThemeBundle\Controller\ColorsController`
   instead of importing the bundle's routes; the templates link it by that name.

4. In the prod environment, clear the cache (`php bin/console cache:clear`).

The bundle sets Vivace's `assets.stylesheets` and `assets.javascripts` to its own files and removes the stylesheet of
the configured AdminLTE 2 skin. With `extra_stylesheets` and `extra_javascripts` a project adds its own files as
usual. Lists of a project's own in `assets.stylesheets` or `assets.javascripts` are added to the theme's (Symfony merges
them), they do not replace them; Vivace's own `app.css` and `app.js` stay out even if a project's configuration still
names them. To replace a file of the theme, a project removes it with `remove_stylesheets` or `remove_javascripts`.

## Configuration

All options with their defaults (`config/packages/vivace_adminlte_theme.yaml`):

```yaml
vivace_adminlte_theme:
    # colors of header, sidebar and primary: a preset of AdminLTE's documentation or a custom skin
    skin: default
    # AdminLTE color palette: default (AdminLTE 4) | v3 (the colors of AdminLTE 3) | none (your own Sass build)
    palette: default
    # custom colors without a build: name: '#rrggbb' or { light: '#rrggbb', dark: '#rrggbb' }
    colors: {}
    # custom skins
    skins: {}

    color_mode:
        default: auto            # light | dark | auto (follows the operating system), until the user switches
        toggle: true             # color mode toggle in the header

    sidebar:                     # beside the page from Bootstrap's breakpoint lg on, below it over the page
        mini: true               # collapsed as an icon bar instead of hidden
        collapsed: false         # collapsed on the first visit

    brand:
        url: ~                   # link of the logo; default: the dashboard
        text: ~                  # text next to the logo; default: vivace_admin.title
        logo:
            light: ~             # logo on a light background (asset path)
            dark: ~              # logo on a dark background
            mini_light: ~        # symbol of the collapsed sidebar, light background
            mini_dark: ~         # symbol of the collapsed sidebar, dark background

    layout:
        fixed_header: true
        fixed_footer: false
        fullscreen: true         # fullscreen toggle in the header, left of the color mode toggle
        compact: false           # AdminLTE's compact mode: lower header, tighter menu entries
        breadcrumb: content      # content (AdminLTE: right of the page title) | header (like Vivace: in the header bar)

    select:
        enabled: ~               # Tom Select for select boxes; null follows vivace_admin.options.use_select2

    list:
        filter_position: panel   # panel | column (under the column of the filter's name)
```

Invalid values (an unknown skin or color, an invalid hex value, a skin from the other palette) stop the application
from starting, with a message that lists the valid values.

### Logo and brand

If a logo variant is missing, `dark` falls back to `light`, `mini_*` to the corresponding full variant, all of them to
Vivace's `title_logo`; a missing `text` falls back to Vivace's `title` (an empty value counts as missing). Vivace's
`logo_content` (`text`, `icon`, `all`) still decides whether text, image or both are shown; the text stays the logo's
alternative text. The variant follows the color mode of the sidebar, not of the page: a dark sidebar shows the dark
logo in the light color mode as well.

### Breadcrumb

- `content`: AdminLTE's place, right of the page title; below it on narrow screens.
- `header`: like Vivace, in the header bar after the sidebar toggle, in the colors of the bar, on one line with an
  ellipsis at a long last entry, hidden on narrow screens. The page title, the tab menu and the actions then share one
  line, which saves a line of height.

### Vivace's options

The theme honors `title`, `title_logo`, `logo_content`, `confirm_exit`, `use_stickyforms` (form actions sticky via
CSS `position: sticky`), `html5_validate`, `js_debug`, `form_type` (`horizontal` as well), `list_action_button_content`,
`dropdown_number_groups_per_colums`, `pager_links`, `lock_protection`, `mosaic_background` and `search`.
`use_select2` is the default of `select.enabled`. Without effect: `skin` (its stylesheet is removed), `use_icheck` and
`use_bootlint`.

## Skins and colors

A skin defines three things, the way AdminLTE describes them in its color documentation:

- the **header**: background and color mode (`data-bs-theme`),
- the **sidebar**: background and color mode,
- the **primary color** (`data-lte-primary` on `<html>`): buttons, links, the active menu entry, focus, checkboxes,
  card borders.

The color mode of the page (light, dark) is the user's choice, independent of the skin.

### Presets

The names are slugs of the names in AdminLTE's documentation ("Navy & sky" is `navy-sky`).

| Group | Skins | Palette |
|---|---|---|
| Light | `light`, `light-indigo`, `light-sky` | `default` (`light` works with any) |
| Semi-dark | `default`, `graphite`, `navy`, `steel`, `midnight`, `indigo` | `default` (`default` works with any) |
| Full dark | `navy-sky`, `midnight-mono`, `steel-mono`, `slate-teal`, `graphite-orange` | `default` |
| Colored | `violet-mono`, `gradient-indigo`, `gradient-teal` | `default` |
| AdminLTE 2/3 | `blue`, `black`, `purple`, `green`, `red`, `yellow`, and the same with `-light` | `v3` |

`default` is AdminLTE's own layout: white header, dark neutral sidebar, Bootstrap's blue. `blue` (palette `v3`) is
the classic look of AdminLTE 2.

```yaml
vivace_adminlte_theme:
    skin: blue
    palette: v3
```

### Palettes

| `palette` | Colors | Contrast |
|---|---|---|
| `default` | orange, amber, olive, teal, sky, indigo, violet, fuchsia, pink, navy, steel, slate, graphite, midnight | all at least 4.5:1 with white text (WCAG AA) |
| `v3` | lightblue, navy, olive, lime, fuchsia, maroon, blue, indigo, purple, pink, red, orange, yellow, green, teal, cyan, gray, gray-dark | eight colors miss AA with white text |
| `none` | none; the project loads its own palette (see below) | |

Bootstrap's colors `primary`, `secondary`, `success`, `info`, `warning`, `danger`, `light` and `dark` are always
available. The palette brings the classes `.bg-*`, `.text-bg-*`, `.text-*`, `.border-*`, `.link-*`, `.bg-gradient-*`,
`.card-*` and `.callout-*` for each color; they are available in your own templates as well.

### Custom colors and skins

```yaml
vivace_adminlte_theme:
    skin: brand
    colors:
        # one value for both color modes
        accent: '#0f766e'
        # or a value per color mode: a little lighter in the light mode, the stronger green in the dark one
        logo: { light: '#168666', dark: '#0f6e56' }
    skins:
        brand:
            header:  { background: body }                     # follows the color mode of the page
            sidebar: { background: body-secondary, theme: dark }
            primary: logo
```

- `background`: `body`, `body-secondary`, `body-tertiary` (Bootstrap's surfaces), a color name (Bootstrap, palette,
  custom color) or `gradient-<color>`.
- `theme`: `light`, `dark` or `page` (follows the page). Without it: `page` on a surface, on a color derived from its
  contrast (white text gives `dark`).
- `primary`: `primary` (Bootstrap's blue) or a color name.
- The bundle generates custom colors the way AdminLTE's palette does: variables for both color modes, all classes, the
  tones for hover, active, links and subtle backgrounds (computed like Bootstrap's `tint-color` and `shade-color`).
  They are served by the bundle's route (see [Installation](#installation)), not as an inline style.
- With a value per color mode, both values must carry the same text color (both white or both black), so a colored
  region is right in both modes.
- White text on the primary color needs at least 4.5:1; otherwise Bootstrap puts black text on the buttons. Any WCAG
  contrast checker tells.

### Palette from your own Sass build

With `palette: none` the bundle loads no palette. The project builds it with AdminLTE's mechanism and adds it through
`vivace_admin.assets.extra_stylesheets`:

```scss
$lte-palette-custom: ("brand": #0f766e);
@import "admin-lte/src/scss/adminlte-colors";
```

Colors the bundle does not know then need an explicit `theme` in a custom skin.

## The look and custom Sass builds

The bundle's built CSS sets a calm look, almost entirely through Bootstrap's and AdminLTE's variables in
`assets/scss/app.scss` (all with `!default`):

| Area | Variables |
|---|---|
| Neutral grays, anthracite in the dark color mode | `$body-tertiary-bg`, `$body-secondary-bg`, `$border-color`, `$border-color-translucent`, `$body-bg-dark`, `$body-tertiary-bg-dark`, `$body-secondary-bg-dark`, `$border-color-dark`, `$border-color-translucent-dark`, `$body-color-dark` |
| A dark sidebar a shade darker than the page | `$adminlte4-sidebar-bg-dark` (colored skin sidebars keep their color) |
| Cards | `$card-cap-bg`, `$lte-card-shadow` |
| Tables without stripes, fine lines | `$table-striped-bg-factor`, `$table-border-color`; header row: `$adminlte4-table-head-font-size`; row height of lists: `$adminlte4-list-row-height` |
| Bold form labels | `$form-label-font-weight` |
| `<code>` in the primary's text color instead of pink | `$code-color`, `$code-color-dark` |
| A narrow icon bar (3.6rem), icons that stay in place when the sidebar opens | `$adminlte4-sidebar-link-padding-x`, `$lte-sidebar-mini-width` |

A project with its own build sets other values before importing the theme's stylesheet and loads the result instead
of `app.css`:

```yaml
vivace_admin:
    assets:
        remove_stylesheets: ['bundles/vivaceadminltetheme/app.css']
        extra_stylesheets: ['build/admin.css']
```

A list in `assets.stylesheets` would be added to the theme's files and load both builds. Without a build of its own, a
project changes colors through skins and `colors`, not through CSS overrides.

## Customizing in a project

### Extending the layout

A project layout extends Vivace's layout as before (`vivace_admin.templates.layout`) and overrides blocks:

```twig
{% extends '@VivaceAdmin/standard_layout.html.twig' %}

{% block adminlte4_navbar_items %}
    {# own entries in the header, left of the fullscreen and color mode toggles #}
    <li class="nav-item">
        <a class="nav-link" href="{{ path('help') }}" title="Help"><i class="fas fa-circle-question"></i></a>
    </li>
{% endblock %}

{% block vivace_top_nav_menu_user_block %}
    {# the user menu, Bootstrap 5 markup: ul.navbar-nav > li.nav-item > a.nav-link #}
{% endblock %}
```

Vivace's block names stay (`vivace_nav`, `vivace_top_nav_menu`, `vivace_top_nav_menu_add_block`,
`vivace_top_nav_menu_user_block`, `vivace_left_side`, `vivace_side_nav`, `side_bar_before_nav`, `side_bar_nav`,
`side_bar_after_nav`, `side_bar_after_nav_content`, `vivace_sidebar_search`, `vivace_page_content`,
`vivace_page_content_header`, `vivace_page_content_nav`, `vivace_breadcrumb`, `vivace_admin_content`, `notice`,
`footer`, `stylesheets`, `javascripts`, `meta_tags` …). The theme adds `adminlte4_navbar_items`,
`adminlte4_fullscreen_toggle` and `adminlte4_color_mode_toggle`.

A project's templates in `templates/bundles/VivaceAdminBundle/` still take precedence over the theme's. That is
intended, but means: each such override must be moved to Bootstrap 5 or removed. An override that changes only some
blocks extends the theme's version under the theme's namespace, e.g.
`{% extends '@VivaceAdminlteTheme/vivace/VivaceAdmin/CRUD/base_list.html.twig' %}`; `@!VivaceAdmin/…` is Vivace's
original with Bootstrap 3 markup.

### Icons of menu items

Vivace sets the icons of the menu: a group's with `vivace_admin.dashboard.groups.<group>.icon`, an item's with the
attribute `item_icon` of the admin's tag or the option `icon` of an item of a dashboard group. The theme shows the
circle of AdminLTE for an item without an icon.

```yaml
services:
    admin.blog.post:
        class: App\Admin\PostAdmin
        tags:
            - name: vivace.admin
              model_class: App\Entity\Post
              manager_type: orm
              group: blog
              label: Posts
              item_icon: 'fas fa-pen-to-square'   # the icon of the menu item; "icon" is the one of the group
```

- The values are those of the group icons: CSS classes or HTML (`'<i class="fas fa-photo-film"></i>'`).
- Up to version 1.0.6 of `byteworks/sonata-theme-bundle`, the theme had the option `sidebar.icons` for this. It is gone;
  move its icons to `item_icon`.

### Nested groups

Vivace's menu has two levels, groups and their items. A project that wants a third one (a section of groups, e.g.
"Data" with a group per module) rebuilds the menu in a listener on Vivace's sidebar event
(`Vivace\AdminBundle\Event\ConfigureMenuEvent::SIDEBAR`): it moves the group items under a new item. The theme renders
any depth: a nested group is indented below its group and spaced like a group of the top level (without a band of its
own), opens by itself when it contains the current page and remembers whether the user opened or closed it, like the
groups of the top level (keyed by the path of names, e.g. `data/course`).

### Sidebar footer

The block `side_bar_after_nav_content` fills the footer at the bottom of the sidebar; a line separates its sections.
Links in the menu's markup look like menu entries and keep their icon in the icon bar. Text that has no room in the
icon bar gets a stand-in on the same spot with `.adminlte4-sidebar-swap`, so nothing moves when the sidebar opens or
closes:

```twig
{% block side_bar_after_nav_content %}
    <ul class="nav sidebar-menu flex-column">
        <li class="nav-item">
            <a class="nav-link" href="{{ path('api_doc') }}" target="_blank" rel="noopener">
                <i class="nav-icon fas fa-book"></i>
                <p>API documentation</p>
            </a>
        </li>
    </ul>
    <div class="small adminlte4-sidebar-swap">
        <div class="adminlte4-sidebar-full">Version 1.2.0<br>&copy; 2026 Example Inc.</div>
        <span class="adminlte4-sidebar-mini" title="Version 1.2.0 · © 2026 Example Inc.">
            <i class="nav-icon fa-regular fa-copyright"></i>
        </span>
    </div>
{% endblock %}
```

### Login and two-factor pages

```twig
{% extends '@VivaceAdminlteTheme/security/layout.html.twig' %}

{% block title %}Sign in{% endblock %}

{% block login_content %}
    <h1 class="login-box-msg h5">Sign in</h1>
    <form method="post">…</form>
{% endblock %}
```

The layout shows the logo from `brand` matching the color mode, loads Vivace's stylesheets and scripts, sets the color
mode before the first paint and the skin's primary color. Blocks: `title`, `meta_tags`, `stylesheets`,
`javascripts`, `login_logo`, `login_content`, `login_footer`. A form of your own there (e.g. a password reset) renders
with the theme's form theme for forms outside Vivace, as on the admin pages (see
[Forms of your own](#forms-of-your-own)).

Other pages outside the admin can build on the same base, `@VivaceAdminlteTheme/standalone_layout.html.twig` (blocks
`title`, `meta_tags`, `stylesheets`, `javascripts`, `body_class`, `body`);
`@VivaceAdminlteTheme/standalone_logo.html.twig` renders the logo.

### Error pages

The theme's error page replaces Symfony's (404, 403, 500 and all other codes) when the project adds
`templates/bundles/TwigBundle/Exception/error.html.twig`:

```twig
{% extends '@VivaceAdminlteTheme/error.html.twig' %}
```

As AdminLTE's error pages: the logo, the status code, a title and a sentence for it. "Go to the start page" leads where
the logo leads (`brand.url`, else the dashboard; a visitor who is not signed in gets to the login). "Back" shows only
when the previous page is one of the application (a referrer of the same origin; Stimulus controller `adminlte4-back`),
not for a page opened from a bookmark, a mail or another site. Which user is signed in the page cannot tell: on a 404
Symfony does not know the user yet (routing comes before the firewall). The texts are translated for 400, 401, 403, 404,
405, 410, 429, 500 and 503; other server errors get those of 500, other client errors general ones. The page shows no
details of the error. Blocks as in the login layout, plus `error_logo`, `error_content`, `error_actions`,
`error_footer`.

Symfony shows these pages only without debug; in the `dev` environment it shows its exception page, the error pages
are at `/_error/404`, `/_error/500` etc. (route `_errors` of FrameworkBundle, part of the Flex recipe). Errors that
occur before Twig can render (e.g. while the container is built) still get Symfony's plain page.

### Forms, show pages and lists

- **Group frames:** `box_class` may still contain Vivace's classes (`box box-primary` becomes a card with a colored
  border, `box box-solid box-danger` a card with a colored header); card classes (`card card-success card-outline`)
  work directly. Vivace's mapper gives every group `box box-primary` (`BaseGroupedMapper::with()`), a default a theme
  cannot change; so the theme's templates translate the value with the filter `adminlte4_card_class`.
- **Column widths in inline tables:** `attr: {'data-col-width': '22%'}` on a field of a collection sets the width of
  its column; the table then gets a fixed layout.
- **Select boxes:** Tom Select reads Vivace's attributes `data-vivace-select2-allow-clear`, `-allow-tags`,
  `-maximum-selection-length`, `-minimum-results-for-search` (from this number of options on, a search shows in the
  dropdown; default 10) and `data-placeholder`; `data-vivace-select2="false"` turns it off for a field. With fixed
  values nobody types into the field; the search sits in the dropdown.
- **Sortable multiple choice** (`sortable: true`): the field needs `by_reference: false`, otherwise the order is lost
  on saving (Symfony's MergeCollectionListener).
- **Autocomplete:** Vivace's options apply; `dropdown_auto_width: true` makes the dropdown as wide as its longest
  option.
- **Show pages:** the label column has the same width in every card, also in cards of different widths (a half and a
  whole one), so the values line up: 14rem, adjustable with the CSS variable `--adminlte4-show-label-width`; on phones,
  where the cards stack, 40% of the card. Long values wrap. A field with `'label' => false` still gets an empty label cell from Vivace's template; a field
  template of your own can render `<td colspan="2">` instead and use the whole width (see the pitfalls below).
- **Empty lists:** the table keeps its header, and one row over all columns says why it is empty and what to do:
  reset the filters when they leave nothing, create an entry (Vivace's `button_create` template) when there is none, go
  to the first page after the last one. The row's content is Vivace's block `no_result_content`.
- **Long list cells** (e.g. many badges): cut to one line; on hover and keyboard focus the full content shows in the
  same design over the cell:

  ```twig
  {% extends '@VivaceAdmin/CRUD/base_list_field.html.twig' %}
  {% block field %}
      <div class="adminlte4-clamp" {{ stimulus_controller('adminlte4-clamp') }}>
          <div class="adminlte4-clamp-content">
              {%- for role in value %}<span class="badge text-bg-primary">{{ role }}</span> {% endfor -%}
          </div>
      </div>
  {% endblock %}
  ```

  The cell takes a share of the table's width and shows what fits into it: CSS variable `--adminlte4-clamp-width`
  (default 40%), set on the table or a parent.

### Forms of your own

Forms that are not Vivace's (built with the form factory and rendered in a page of your own or in a block of an admin
template, e.g. a report form or a workflow form on a show page) do not get the theme's form theme; the project-wide
`twig.form_themes` applies to them (often Bootstrap 4 for a frontend). Render them with the theme's form theme for
forms outside Vivace:

```twig
{% form_theme form '@VivaceAdminlteTheme/form/layout.html.twig' %}
```

It is Symfony's `bootstrap_5_layout.html.twig` plus the select enhancement of the admin's forms: select boxes get Tom
Select (`data-controller="vivace-select"`, the placeholder as `data-placeholder`, off with
`data-vivace-select2="false"` or `select.enabled: false`).

### Filters in the list

Besides Vivace's filter panel, a filter can show in a row under the column headers, in the cell of its column. The
admin class chooses with two options of the filter, which Vivace passes on to the filter and
ignores without the theme (the filter then stays in the panel):

```php
use Vivace\AdminlteThemeBundle\Datagrid\FilterPosition;

protected function configureDatagridFilters(DatagridMapper $filter): void
{
    $filter
        // under the column "title"
        ->add('title', null, [FilterPosition::OPTION => FilterPosition::Column])
        // under a column of another name
        ->add('author.name', null, [FilterPosition::OPTION => FilterPosition::Column, FilterPosition::COLUMN_OPTION => 'author'])
        // in the panel, as before
        ->add('withPosts', CallbackFilter::class, [/* … */]);
}
```

- `adminlte4_position` (`FilterPosition::OPTION`): `FilterPosition::Panel` or `::Column`. The default is the theme
  option `list.filter_position` (`panel`). With `column` as the default, every filter with a column of its name moves
  under it and the others stay in the panel; a filter with the position `panel` stays there in any case. Another value
  stops the list with an error. The position `toolbar` of `byteworks/sonata-theme-bundle` 1.2 (a bar above the list) is
  gone: such a filter, with `FilterPosition::Toolbar` or the value `toolbar`, and the theme option with this value,
  means the panel, with a deprecation.
- `adminlte4_column` (`FilterPosition::COLUMN_OPTION`): the column under which the filter shows, by default the one of
  its name.
- Plain strings work as well: `['adminlte4_position' => 'column', 'adminlte4_column' => 'author']`. They keep the admin
  class free of the theme's classes, for a class that has to run without the theme's package.
- The prefix keeps the options apart from those of a project's filter classes (Vivace's filter options are shared).
  `byteworks/sonata-theme-bundle` 1.2 called them `position` and `column`: these names still count, with a deprecation,
  as long as their value is a position and a column of the list and the filter's class does not declare such an option
  itself (in `getDefaultOptions()`).
- **The panel and its filter dropdown stay** for the filters that are left in it (e.g. virtual filters, or ones that
  should not be under a column), as Vivace shows them; the dropdown goes only when no filter is left. A filter also
  stays in the panel without a column of the name (e.g. a column only some roles see), with `show_filter: false` and
  in the list of a modal (association fields).
- **Applying:** there is no filter button and no reset button. A choice in a select box applies the filters at once,
  also one of several values (Tom Select) or of an autocomplete; a changed text or date field applies when it is left,
  or with Enter. A boolean filter keeps Vivace's select box (yes, no or both; a checkbox could not choose "no"). An
  active filter has a border in the primary color and a button over the end of its field that clears it; in a select box
  it takes the place of the arrow, so a field shows one of them. Chosen tags keep their own buttons that remove one of
  them, while Tom Select's clear button is hidden. Under a column header, Tom Select has a fixed width and fills the
  column, so the columns keep their widths when a filter is set or a value chosen. Each filter clears itself; the panel
  keeps Vivace's button that resets all of them.
- **Kept:** the sort order, the page size and the operator of a filter (as chosen in the panel or given in the URL;
  the row shows the value field only). The filters stay on the other pages of the list, as Vivace's pager links carry
  them; a changed filter starts again on the first page.
- The fields belong to Vivace's filter form through the HTML attribute `form` (the table sits in the batch form, and
  forms cannot be nested). The list renders them before the panel, which takes the filters that are left, as its
  dropdown does; a project that overrides `table_header` without the theme's block `adminlte4_list_filter_row` gets
  these filters back in the panel and its dropdown. Stimulus controller `adminlte4-list-filter`.

### Twig

- Global `adminlte4`: the options, plus the resolved skin (`adminlte4.skin.header.class`,
  `adminlte4.skin.sidebar.theme`, `adminlte4.skin.primary` …) and values resolved from the options:
  `adminlte4.select.enhanced` (whether select boxes get Tom Select: `select.enabled`, else Vivace's `use_select2`),
  `adminlte4.brand.name` (`brand.text`, else Vivace's `title`) and `adminlte4.brand.logos` (the variants `light`,
  `dark`, `mini_light`, `mini_dark`, each with its fallback; see [Logo and brand](#logo-and-brand)).
- Filters `adminlte4_card_class` (Vivace's `box_class` to card classes), `adminlte4_color` (an AdminLTE 2 color name
  to a Bootstrap 5 color, e.g. `aqua` to `info`) and `adminlte4_class` (Bootstrap 3 utility classes to Bootstrap 5
  ones, e.g. `hidden` to `d-none`, `col-xs-6` to `col-6`; the theme applies it to the column class of form and show
  groups).
- Function `adminlte4_filter_placement(admin, modal)`: where the list shows the filters of an admin (`columns`: column
  name to filter, `panel`; `toolbar`, the bar of `byteworks/sonata-theme-bundle` 1.2, stays empty until 2.0), see
  [Filters in the list](#filters-in-the-list); `adminlte4_panel_filters(admin, form, placement)`: the filters of
  Vivace's panel and its dropdown (those placed there, and those of a column the list has not rendered), for the
  placement of `adminlte4_filter_placement()`.

## JavaScript

The theme ships Bootstrap 5, AdminLTE 4, Stimulus, Tom Select and SortableJS as one built script. It provides:

- `window.bootstrap`: Bootstrap's JavaScript (Modal, Tab, Dropdown, Tooltip …). Do not bundle Bootstrap a second time
  in a project, or there are two instances with separate state.
- `window.vivaceApplication` and `window.stimulus`: the theme's Stimulus application; projects can register their own
  controllers there or start an application of their own.

Besides `app.js`, the theme loads `head.js`, a few lines that run blocking in `<head>` before the first paint: they set
the color mode (a dark page does not flash white) and keep the collapsed sidebar open when one of its links was clicked
while it was open on hover (otherwise the next page shows it collapsed and opens it again a moment later; the first
pointer movement hands over to hovering again). A project that replaces the layout templates loads it the same way; in
`byteworks/sonata-theme-bundle` up to 1.0.3 it was called `color-mode.js`. Such a layout also renders Vivace's meta tags
`vivace-config` and `vivace-translations` with the theme's texts for its scripts, as the theme's layouts do:
`{{ include('@VivaceAdminlteTheme/meta.html.twig') }}` in `<head>`. `vivace-confirm-exit` reads them and does not
load without them (with an error in the console); the other controllers load regardless, with English texts.

Registered controllers: `vivace-association`, `vivace-autocomplete`, `vivace-batch`, `vivace-choice-field-mask`,
`vivace-collection`, `vivace-confirm-exit`, `vivace-edit`, `vivace-filter`, `vivace-filter-list`,
`vivace-inline-edit`, `vivace-per-page`, `vivace-readmore`, `vivace-revision`, `vivace-select`, `vivace-sortable`,
`adminlte4-back`, `adminlte4-color-mode`, `adminlte4-sidebar`, `adminlte4-sidebar-menu`, `adminlte4-clamp`,
`adminlte4-list-filter`.

`assets/package.json` and `assets/controllers.json` describe these controllers for tools, such as the Symfony language
tools (`symfony lsp:check`) and IDEs, so `stimulus_controller('adminlte4-clamp')` in a project's template counts as
known. They only describe: the theme's script registers the controllers, not the project. The bundle is no Symfony UX
package (no Composer keyword `symfony-ux`), so Symfony Flex does not add the controllers to the project's
`package.json` or `controllers.json`. A test compares both files with the registrations in `assets/js/app.js`.

Events, as DOM events (not jQuery events) that bubble:

| Event | Target, `detail` | When |
|---|---|---|
| `vivace-admin-append-form-element` | the new item (`detail.item`) of a collection, or the field container of an association | an item was added to a collection, an inline form or association field was rendered anew |
| `vivace-collection-item-added`, `vivace-collection-item-deleted`, `vivace-collection-item-deleted-successful` | the collection (`detail.item`) | Vivace's collection: an item was added, is about to be removed, was removed |
| `vivace.add_element` | the field container of an association | the field was rendered anew (Vivace's older name) |
| `vivace-autocomplete:options` | the autocomplete (`detail.options`, `detail.params`) | before Tom Select starts on it, synchronously while its controller connects: a listener changes Tom Select's options and the parameters of the requests |
| `vivace-autocomplete:created` | the autocomplete's select box (`detail.id`, `detail.label`) | an object was created in the modal of its "add" button; the autocomplete selects it |

AdminLTE's own events (e.g. `expand.lte.treeview`) contain dots; Stimulus cannot use them as action names, they need
`addEventListener`.

## Migrating an existing project

This list sums up what had to be done to move a Vivace project in production (admins with their own templates, form
themes, Stimulus controllers, login with two factors) to the theme, completed by further known places. The quickest
order: install, click through all pages, search for Bootstrap 3 markup, JavaScript, styles, tests.

### 1. Installation and configuration

- Install and register the bundle, `assets:install` (see [Installation](#installation)).
- `vivace_admin.options.skin` can go: the theme sets it to `null`, an AdminLTE 2 skin of the project's own would only
  load its stylesheet for nothing. `use_icheck` has no effect and can go as well.
- Remove logo blocks of your own from the layout; the logos belong to `brand.logo` (light and dark variant, symbol
  for the icon bar). `vivace_admin.options.logo_content` still decides about text and image.
- Choose a skin or create one; with custom colors, import the route and check that it is reachable without login.

### 2. The project's templates

- **Layout:** the blocks stay the same, their content needs Bootstrap 5 markup. Typical places:
  - the user menu in the header (`vivace_top_nav_menu`): `ul.navbar-nav > li.nav-item > a.nav-link`;
  - the sidebar footer: in `side_bar_after_nav_content`, links in the menu's markup (see above);
  - blocks for the AdminLTE 2 skin class (`admin_lte_skin_class` with `skin-black` etc.): remove them; the icon bar
    is the option `sidebar.mini`.
- **Overrides in `templates/bundles/VivaceAdminBundle/`:** they win against the theme. Many become unnecessary with
  the theme (e.g. column widths in inline tables, now `data-col-width`). Overrides in a wrong directory (e.g. one level
  too deep) never applied anyway; `bin/console debug:twig` shows which file is used. One that extends
  `@!VivaceAdmin/…` to change a block gets Vivace's Bootstrap 3 original; it extends
  `@VivaceAdminlteTheme/vivace/VivaceAdmin/…` instead (see [Extending the layout](#extending-the-layout)).
- **Login and two-factor pages:** move them to the theme's login layout; glyphicons, `has-feedback`, `col-xs-*`,
  `btn-block` and `div.checkbox` go away.
- **Field templates, form themes and pages of your own:** replace Bootstrap 3 and AdminLTE 2 classes:

  | Old | New |
  |---|---|
  | `btn-default` | `btn-outline-secondary` |
  | `span.input-group-btn` around buttons | buttons directly in `.input-group` |
  | `input-group-addon` | `input-group-text` |
  | `form-group` | `mb-3` |
  | `control-group`, `has-error` | Vivace's `vivace-ba-field-error`, or `is-invalid` on the field |
  | `help-block` | `form-text`; errors: `invalid-feedback` |
  | `div.checkbox > label > input` | `div.form-check > input.form-check-input` |
  | `select.form-control` | `select.form-select` |
  | `label label-primary` | `badge text-bg-primary` |
  | `bg-yellow`, `bg-red`, `bg-green` | `text-bg-warning`, `text-bg-danger`, `text-bg-success` |
  | `text-muted` | `text-body-secondary` |
  | `sr-only` | `visually-hidden` |
  | `pull-right`, `pull-left` | `float-end`, `float-start` |
  | `col-xs-*` | `col-*` |
  | `btn-block` | `w-100` (or `d-grid` around the buttons) |
  | `table-condensed` | `table-sm` |
  | `data-toggle`, `data-target`, `data-dismiss` | `data-bs-toggle`, `data-bs-target`, `data-bs-dismiss` |
  | `glyphicon glyphicon-*` | Font Awesome (`fas fa-*`) |
  | `box`, `box-header`, `box-title`, `box-body`, `box-tools`, `btn-box-tool` | `card`, `card-header`, `card-title`, `card-body`, `card-tools`, `btn-tool` |
  | modal: `h4.modal-title`, `button.close` with `&times;` | `h5.modal-title`, `button.btn-close` |
  | `main-sidebar`, `content-wrapper`, `main-header` | `app-sidebar`, `app-main`, `app-header` |

- **Forms of your own outside Vivace:** the project-wide `twig.form_themes` applies to them, and Vivace's jQuery no
  longer turns their select boxes into Select2 (it did so for every select of a page). Render them with
  `@VivaceAdminlteTheme/form/layout.html.twig` (see [Forms of your own](#forms-of-your-own)).
- **`row_attr` with a class:** Bootstrap 4's form layout appends `form-group` to it, Bootstrap 5's uses it instead of
  `mb-3`. Column classes (`col-md-6`) need a `.row` around them (Bootstrap 3 floated them without one); put them on a
  wrapper and keep `mb-3` on the field's row (`form_row(child, {row_class: 'mb-3'})`): a column that carries the
  field's own frame (the theme frames fieldsets, e.g. expanded choices) sticks out to the left, as columns start in
  the gutter. Hacks like `padding-left: 0` on the first column go.
- **`<code>`** shows in the primary's text color; corrections of your own against Bootstrap's pink are no longer
  needed.
- **Translation keys** in templates you touch anyway: a wrong key shows as the key itself in the page, which is easy
  to overlook in rarely visited views.

### 3. Admin classes

- `box_class` with AdminLTE 2 classes keeps working. For one look everywhere, remove values of your own such as
  `box box-info` and let Vivace's default apply.
- Fields whose label only repeats the card title (e.g. a table of rules in a card of the same name): `'label' => false`
  and a field template that uses the whole width.
- Sortable multiple choice: add `by_reference: false`.

### 4. JavaScript

- **There is no jQuery any more.** `$`, `jQuery`, `window.Admin` (`Admin.setup_select2`, `Admin.get_select2_width` …),
  Select2, iCheck, X-editable and jQuery UI are gone. Code of your own that uses them must be moved, preferably to
  Stimulus.
- **Bootstrap's API:** `$(modal).modal('show')` becomes `window.bootstrap.Modal.getOrCreateInstance(modal).show()`,
  `$(tab).tab('show')` becomes `window.bootstrap.Tab.getOrCreateInstance(tab).show()`.
- **Select boxes:** instead of calling `select2()` on new selects, set `data-controller="vivace-select"`; Tom Select
  starts by itself. Changes arrive as native `change` events.
- **Selectors against Vivace's markup:** "Add new" in collections is a button with
  `data-action="vivace-association#append"` (formerly `a[onclick*="start_field_retrieve"]`), its URL is in
  `data-vivace-association-append-url-value` on the field container. Tabs: `[data-bs-toggle="tab"]`. Field containers:
  `[id^="vivace-ba-field-container-"]` instead of `.form-group`.
- **Tom Select's dropdowns** are attached to the body, not to the field; code or tests that look for `.ts-dropdown`
  inside the field do not find them there.
- **Blocks of Vivace's templates that carried JavaScript are gone**, so overrides of them have no effect:
  `batch_javascript` (the batch actions are the controller `vivace-batch`), and the autocomplete's
  `vivace_type_model_autocomplete_ajax_request_parameters`, `vivace_type_model_autocomplete_dropdown_item_format`,
  `vivace_type_model_autocomplete_selection_format` and `vivace_type_model_autocomplete_select2_options_js`: their
  replacement is the event `vivace-autocomplete:options` (see [JavaScript](#javascript)).
- **Your own build** (e.g. Webpack Encore): do not bundle Bootstrap or jQuery; use `window.bootstrap`.

### 5. Styles

- Remove project CSS for AdminLTE 2 and Bootstrap 3: login box, header logo, `skin-*`, `main-sidebar`, sidebar footer,
  hacks for grid gutters and inline tables. In practice this is a large part of an admin stylesheet of your own.
- **Fixed colors:** replace them with Bootstrap's CSS variables (`var(--bs-body-bg)`, `var(--bs-border-color)`,
  `var(--bs-primary)`, `var(--bs-tertiary-bg)`, `var(--bs-secondary-color)`, `var(--bs-danger)` …); only then is the
  dark color mode right.
- **Striped tables of your own:** adapt them to the look (the theme does not stripe).
- **Standalone pages** outside Vivace's layout (e.g. a Swagger UI) with built-in AdminLTE 2 colors: move them to the
  new values.

### 6. Tests

- Adapt selectors: `.box-title` to `.card-title`, `.nav-tabs a[data-toggle="tab"]` to
  `.nav-tabs [data-bs-toggle="tab"]`, `.label-primary` to `.badge.text-bg-primary`, the markup of the sidebar footer.
- Tests that imitate adding a row to a collection read the append URL from the data attribute instead of an inline
  script.
- JavaScript tests without a real Bootstrap need a stand-in for `window.bootstrap.Modal` and `Tab`.
- A test that fetches the stylesheet of custom colors without login guards the firewall configuration.

### 7. Operation

- After configuration changes in the prod environment: `cache:clear`.
- `assets:install` belongs to the deployment (the theme serves its files from `bundles/vivaceadminltetheme/`).

### Pitfalls

- **`^/admin` in `access_control`** matches every path that starts with `/admin`; do not call routes outside the
  admin area `/admin…`.
- **Tables in card bodies without padding:** AdminLTE gives the first and last cell of a table 1.5rem; its descendant
  selector reaches the cells of a nested table as well, so the indentation doubles. Nested tables should reset the
  padding of their own first and last cells with a more specific rule.
- **Scrolling containers** (`.table-responsive`, which Vivace puts around lists and show pages) cut off anything of
  your own that leaves its cell, e.g. CSS tooltips. The theme places its dropdowns and layers in the window for that
  reason; solutions of your own need the same or `overflow: visible` on the container.
- **Browser cache:** after an update of the bundle the browser loads the theme's files again as soon as Vivace's asset
  version changes; while testing on a running system, a hard reload helps.

## Limitations

- **Sonata bundles that Vivace does not take over** (SonataUserBundle, MediaBundle, PageBundle, ClassificationBundle)
  require Sonata's own admin-bundle, so they do not run next to Vivace; the theme does not cover them. There is
  deliberately no jQuery compatibility layer.
- **New versions of the core** may change templates that the theme replaces; the bundle's tests check every replaced
  file against the core's original (`tests/Reference`).
- **AdminLTE 4.10:** `card-tabs` shows inactive tabs on a colored header unreadable, `card-outline-tabs` lacks the
  documented accent on the active tab; the theme therefore puts tabs into the body of an outline card, as AdminLTE's
  demo does.
- **Palette `v3`:** eight colors miss WCAG AA with white text; AdminLTE's `data-lte-contrast="aa"` is no option of the
  theme.

## Development

```bash
composer install
npm ci
npm run build            # builds public/ (app.css, app.js, colors.css, colors-v3.css, head.js)
npm run lint             # ESLint over the theme's scripts and the tooling (eslint.config.mjs)
npm run test:js          # unit tests of the scripts' helpers (tests/js, node:test)
vendor/bin/phpunit       # unit and functional tests against the test app
vendor/bin/phpstan analyse  # static analysis of src/ at level 10
php-cs-fixer fix --dry-run --diff  # code style and file headers of src/ (a global tool)
bin/sync-reference --check  # did the core change a template the theme replaces? (see below)
npx playwright test      # browser tests against the test app (starts its own servers)
node bin/screenshots.mjs # screenshots: the admin as it ships and with the theme, variants of the options
```

The test app (`tests/App`) is a Vivace admin with Doctrine ORM on SQLite and admins for every feature the theme
covers. Environments: `dev` for looking around, `test` and `e2e` for the tests (own databases; the tests load the
fixtures themselves), `original` without the theme for comparison, `acl` with security and ACL. Theme options for a
run come as JSON from the environment variable `THEME_OPTIONS`.

```bash
php tests/App/bin/console assets:install tests/App/public --symlink --relative
php tests/App/bin/console app:fixtures           # schema and the fixed data set of the tests
php tests/App/bin/console app:fixtures --demo    # or demo content: an outdoor magazine (posts, comments, pages, media)
php -S 127.0.0.1:8000 -t tests/App/public tests/App/public/index.php
```

`APP_ENV` selects the environment and so the database (`dev` without it). The dates of the demo content count back
from the day of loading.

The built assets are committed, so `composer require` works without Node.

`reference/` holds copies of the templates and scripts of the core the theme replaces or takes over, from the versions
in `reference/VERSIONS`. When the core changes one of them, `bin/sync-reference --check` and the tests of the group
`reference` name it: carry the change over into the theme, then run `bin/sync-reference` and commit `reference/`.

The GitHub Actions workflow (`.github/workflows/ci.yml`) checks composer.json, the code style and the file headers (PHP
CS Fixer) and the Twig, YAML and container of the test app, analyses `src/` with PHPStan, runs the tests with the
lowest and with the newest versions composer.json allows, compares the core's templates with `reference/`, lints the
scripts with ESLint, checks that `public/` is the build of `assets/`, runs the browser tests in Chromium and scans the
JavaScript libraries shipped in `public/` with Trivy (with an SBOM). A daily run checks the same against new upstream
releases. Packagist picks up releases through its GitHub hook.

## Contributing and security

Issues and pull requests are welcome in this repository, see [CONTRIBUTING.md](CONTRIBUTING.md). Please report security
issues privately, see [.github/SECURITY.md](.github/SECURITY.md).

## License

MIT, see [LICENSE](LICENSE). Parts of the theme are derived from the packages of Vivace core, which are derived from
the Sonata Project (MIT, Thomas Rabaix): the license file names them and contains that license.
