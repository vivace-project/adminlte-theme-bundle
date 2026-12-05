<?php

declare(strict_types=1);

/*
 * This file is part of the Vivace project.
 *
 * For the full copyright and license information, please view
 * the LICENSE file that was distributed with this source code.
 */

use Vivace\AdminlteThemeBundle\Tests\App\Kernel;
use Symfony\Bundle\FrameworkBundle\Console\Application;
use Symfony\Component\Console\Input\ArrayInput;
use Symfony\Component\Console\Output\BufferedOutput;

require dirname(__DIR__).'/vendor/autoload.php';

// Databases of the test application (environments "test" and "acl"), once per run: schema and fixtures.
// No error handler is active yet (PHPUnit sets its own per test, the kernel leaves Symfony's to symfony/runtime, see
// phpunit.xml.dist): PHP would print the deprecations of vendors (e.g. of the audit bundle from PHP 8.6 on), which the
// tests ignore as well (ignoreIndirectDeprecations). The handler goes again before the tests.
set_error_handler(static fn (): bool => true, \E_DEPRECATED | \E_USER_DEPRECATED);
try {
    foreach (['test', 'acl'] as $environment) {
        $kernel = new Kernel($environment, true);
        $application = new Application($kernel);
        $application->setAutoExit(false);
        $output = new BufferedOutput();
        if (0 !== $application->run(new ArrayInput(['command' => 'app:fixtures']), $output)) {
            throw new RuntimeException(sprintf("Loading the fixtures (%s) failed:\n%s", $environment, $output->fetch()));
        }
        $kernel->shutdown();
    }
} finally {
    restore_error_handler();
}
