<?php

declare(strict_types=1);

/*
 * This file is part of the Vivace project.
 *
 * For the full copyright and license information, please view
 * the LICENSE file that was distributed with this source code.
 */

namespace Vivace\AdminlteThemeBundle\Tests\Functional;

use PHPUnit\Framework\Attributes\DataProvider;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Symfony\Component\DomCrawler\Crawler;
use Twig\Environment;
use Vivace\BlockBundle\Model\Block;

/**
 * The templates of the RSS block, the card of the block bundle and the list of the dashboard: a feed is third-party
 * content, so they render its description as text and link an item only to an http(s) URL, as the core does.
 */
final class RssBlockTest extends KernelTestCase
{
    #[DataProvider('provideTemplates')]
    public function testFeedContentIsText(string $template): void
    {
        $crawler = $this->render($template, [
            [
                'title' => 'Release <i>1.1</i>',
                'link' => ' https://example.org/news/release-1-1 ',
                'description' => '<p>The <b>second</b> release.</p><script>document.title = "x"</script>',
            ],
        ]);

        self::assertCount(0, $crawler->filter('.cms-block p, .cms-block b, .cms-block i:not(.fas), .cms-block script'));
        self::assertStringContainsString('The second release.', $crawler->text());
        self::assertStringContainsString('Release <i>1.1</i>', $crawler->text());

        $links = $crawler->filter('a[href]');
        self::assertCount(1, $links);
        self::assertSame('https://example.org/news/release-1-1', $links->attr('href'));
    }

    #[DataProvider('provideTemplates')]
    public function testOnlyHttpLinks(string $template): void
    {
        $crawler = $this->render($template, [
            ['title' => 'Script', 'link' => 'javascript:alert(1)', 'description' => 'One'],
            ['title' => 'File', 'link' => 'file:///etc/passwd', 'description' => 'Two'],
            ['title' => 'Plain', 'link' => 'http://example.org/plain', 'description' => 'Three'],
        ]);

        $links = $crawler->filter('a[href]');
        self::assertCount(1, $links);
        self::assertSame('http://example.org/plain', $links->attr('href'));
        self::assertStringContainsString('Script', $crawler->text());
        self::assertStringContainsString('File', $crawler->text());
    }

    /**
     * @return iterable<string, array{string}>
     */
    public static function provideTemplates(): iterable
    {
        yield 'card' => ['@VivaceBlock/Block/block_core_rss.html.twig'];
        yield 'dashboard' => ['@VivaceAdmin/Block/block_rss_dashboard.html.twig'];
    }

    /**
     * @param list<array{title: string, link: string, description: string}> $feeds
     */
    private function render(string $template, array $feeds): Crawler
    {
        $twig = self::getContainer()->get('twig');
        \assert($twig instanceof Environment);

        return new Crawler($twig->render($template, [
            'block' => new Block(),
            'settings' => ['title' => 'Project news', 'translation_domain' => null, 'icon' => null, 'class' => null],
            'feeds' => $feeds,
        ]));
    }
}
