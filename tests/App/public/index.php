<?php

declare(strict_types=1);

/*
 * This file is part of the Vivace project.
 *
 * For the full copyright and license information, please view
 * the LICENSE file that was distributed with this source code.
 */

use Vivace\AdminlteThemeBundle\Tests\App\Kernel;
use Symfony\Component\ErrorHandler\ErrorHandler;
use Symfony\Component\HttpFoundation\Request;

// PHP's built-in web server: serve existing files (assets) directly.
if ('cli-server' === \PHP_SAPI && is_file(__DIR__.parse_url($_SERVER['REQUEST_URI'], \PHP_URL_PATH))) {
    return false;
}

require dirname(__DIR__, 3).'/vendor/autoload.php';

// Symfony's error handler, as symfony/runtime registers it in an application; FrameworkBundle leaves that to the
// runtime when it is installed (a dev dependency, see phpunit.xml.dist) and configures the handler when the kernel
// boots. Without it, PHP prints notices and deprecations (e.g. of a vendor) into the response, and a JSON answer breaks.
ErrorHandler::register();

// APP_ENV "e2e": the browser tests, with their own database
$kernel = new Kernel($_SERVER['APP_ENV'] ?? getenv('APP_ENV') ?: 'dev', true);
$request = Request::createFromGlobals();
$response = $kernel->handle($request);
$response->send();
$kernel->terminate($request, $response);
