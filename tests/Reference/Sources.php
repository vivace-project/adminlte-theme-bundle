<?php

declare(strict_types=1);

/*
 * This file is part of the Vivace project.
 *
 * For the full copyright and license information, please view
 * the LICENSE file that was distributed with this source code.
 */

namespace Vivace\AdminlteThemeBundle\Tests\Reference;

use Composer\InstalledVersions;

/**
 * The vendor files the theme replaces or takes over, with their reference copies in reference/: every template of
 * the Vivace namespaces (also the ones the theme leaves as they are, they could change upstream) and Vivace's
 * Stimulus controllers the theme took over. A change upstream shows as a difference between the vendor file and its
 * copy; bin/sync-reference updates the copies once the theme follows the change.
 */
final class Sources
{
    /**
     * Reference directory => [package, directory in the package, file pattern, only these files (relative paths)].
     *
     * @return array<string, array{string, string, string, list<string>|null}>
     */
    public static function all(): array
    {
        return [
            'VivaceAdmin' => ['vivace-project/admin-bundle', 'src/Resources/views', '*.twig', null],
            'VivaceAdminORM' => ['vivace-project/admin-orm-bundle', 'src/Resources/views', '*.twig', null],
            'VivaceForm' => ['vivace-project/form-extensions', 'src/Bridge/Symfony/Resources/views', '*.twig', null],
            'VivaceTwig' => ['vivace-project/twig-extensions', 'src/Bridge/Symfony/Resources/views', '*.twig', null],
            'VivaceBlock' => ['vivace-project/block-bundle', 'src/Resources/views', '*.twig', null],
            'js/VivaceAdmin' => ['vivace-project/admin-bundle', 'assets/js', '*.js', [
                'controllers/collection_controller.js',
                'controllers/confirm_exit_controller.js',
                'controllers/edit_controller.js',
                'controllers/filter_controller.js',
                'controllers/filter_list_controller.js',
                'controllers/per_page_controller.js',
                'controllers/readmore_controller.js',
                'controllers/revision_controller.js',
                'core/config.js',
                'core/translation.js',
                'core/utils.js',
            ]],
        ];
    }

    public static function root(): string
    {
        return \dirname(__DIR__, 2);
    }

    public static function vendorDirectory(string $package, string $directory): string
    {
        return rtrim((string) InstalledVersions::getInstallPath($package), '/').'/'.$directory;
    }

    /**
     * Relative paths of the matching files below a directory, sorted.
     *
     * @return list<string>
     */
    public static function files(string $directory, string $pattern): array
    {
        if (!is_dir($directory)) {
            return [];
        }

        $files = [];
        $iterator = new \RecursiveIteratorIterator(new \RecursiveDirectoryIterator($directory, \FilesystemIterator::SKIP_DOTS));
        foreach ($iterator as $file) {
            \assert($file instanceof \SplFileInfo);
            if ($file->isFile() && fnmatch($pattern, $file->getFilename())) {
                $files[] = substr($file->getPathname(), \strlen($directory) + 1);
            }
        }
        sort($files);

        return $files;
    }

    /**
     * @return list<string>
     */
    public static function vendorFiles(string $name): array
    {
        [$package, $directory, $pattern, $only] = self::all()[$name];
        $files = self::files(self::vendorDirectory($package, $directory), $pattern);

        return null === $only ? $files : array_values(array_intersect($files, $only));
    }

    /**
     * @return array<string, string> package => version
     */
    public static function versions(): array
    {
        $versions = [];
        foreach (self::all() as [$package]) {
            $versions[$package] = (string) InstalledVersions::getPrettyVersion($package);
        }
        ksort($versions);

        return $versions;
    }
}
