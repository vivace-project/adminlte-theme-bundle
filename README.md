# vivace-project/adminlte-theme-bundle

A complete theme for the **Vivace admin** (`vivace-project/admin-bundle` 1.1 or later) on **AdminLTE 4** (Bootstrap
5.3), without jQuery. It replaces the admin's templates, form themes and assets: layout, menu, all CRUD pages, forms,
blocks and the whole frontend, with a light and a dark color mode, skins and custom colors, Tom Select, filters under
the column headers, a login layout and error pages. Vivace's PHP code, a project's admin classes, block names, routes
and AJAX contracts stay as they are.

`vivace-project/adminlte-theme-bundle` is part of [Vivace](https://vivace-project.org/), a lean, independent open-source
ecosystem for Symfony, built from selected Sonata components and maintained for the long term. It is not one of the core
packages: it has its own repository, its own issues and its own releases.

## Requirements

- PHP 8.4 or higher
- Symfony 7.4, or 8.1 or a later 8.x version
- Twig 3.15 or higher
- `vivace-project/admin-bundle` and `vivace-project/block-bundle` 1.1 or later (`vivace-project/admin-orm-bundle` is
  optional; the theme covers its templates as well)

The built assets ship with the bundle; a project needs neither Node.js nor a build of its own for the theme.

## Installation

```bash
composer require vivace-project/adminlte-theme-bundle
php bin/console assets:install --symlink --relative
```

Without Symfony Flex, register the bundle in `config/bundles.php`:

```php
Vivace\AdminlteThemeBundle\VivaceAdminlteThemeBundle::class => ['all' => true],
```

## Example

The theme applies to the admin as soon as the bundle is enabled. To choose a skin and a logo:

```yaml
# config/packages/vivace_adminlte_theme.yaml
vivace_adminlte_theme:
    skin: navy
    brand:
        logo:
            light: images/logo.svg
            dark: images/logo-on-dark.svg
```

## Documentation

The documentation covers the configuration, skins and colors, the layout, lists and forms, Twig and JavaScript, and
migrating a project's templates. Read it at [docs.vivace-project.org](https://docs.vivace-project.org/adminlte-theme-bundle/) or in
[`doc/`](doc/index.rst).

## Contributing and security

Issues and pull requests are welcome in this repository, see [CONTRIBUTING.md](CONTRIBUTING.md). Please report security
issues privately, see [.github/SECURITY.md](.github/SECURITY.md).

## License

MIT, see [LICENSE](LICENSE): Copyright (c) 2026 [Byteworks GmbH](https://byteworks.ch). Parts of the theme are derived from the packages of Vivace core, which are derived from
the Sonata Project (MIT, Thomas Rabaix): the license file names them and contains that license.
