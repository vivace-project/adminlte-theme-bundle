<?php

declare(strict_types=1);

/*
 * This file is part of the Vivace project.
 *
 * For the full copyright and license information, please view
 * the LICENSE file that was distributed with this source code.
 */

namespace Vivace\AdminlteThemeBundle\Tests\App\Http;

use Symfony\Component\HttpClient\Response\MockResponse;

/**
 * Answers the requests of the test application's http_client: the RSS blocks of the dashboard get the feed of the
 * project from feed.xml instead of the network. Vivace's RSS block fetches only http(s) URLs since core 1.1.
 */
final class FeedResponseFactory
{
    public const URL = 'https://example.org/feed.xml';

    public function __construct(private readonly string $file)
    {
    }

    public function __invoke(string $method, string $url): MockResponse
    {
        if (self::URL !== $url) {
            return new MockResponse('', ['http_code' => 404]);
        }

        return new MockResponse((string) file_get_contents($this->file), [
            'response_headers' => ['Content-Type' => 'application/rss+xml'],
        ]);
    }
}
