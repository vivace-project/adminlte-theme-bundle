<?php

declare(strict_types=1);

/*
 * This file is part of the Vivace project.
 *
 * For the full copyright and license information, please view
 * the LICENSE file that was distributed with this source code.
 */

namespace Vivace\AdminlteThemeBundle\Tests\Functional;

use Vivace\BlockBundle\Model\Block;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Symfony\Component\DomCrawler\Crawler;
use Twig\Environment;

/**
 * A block that failed, rendered inline (VivaceBlockBundle's exception renderer "inline"): an alert with the block's
 * name, or its type when it has none, and the message.
 */
final class BlockExceptionTest extends KernelTestCase
{
    public function testFailedBlockIsAnAlert(): void
    {
        $twig = self::getContainer()->get('twig');
        \assert($twig instanceof Environment);

        $block = new Block();
        $block->setType('vivace.block.service.rss');
        $crawler = new Crawler($twig->render('@VivaceBlock/Block/block_exception.html.twig', [
            'block' => $block,
            'exception' => new \RuntimeException('The feed cannot be loaded.'),
        ]));

        $alert = $crawler->filter('.alert.alert-danger.cms-block-exception[role="alert"]');
        self::assertCount(1, $alert);
        self::assertSame('vivace.block.service.rss', trim($alert->filter('.fw-semibold')->text()));
        self::assertSame('The feed cannot be loaded.', trim($alert->filter('.small')->text()));
        self::assertCount(0, $crawler->filter('h2, h3'));
    }

    /**
     * The core passes "debug" since 1.1: outside debug mode, the message of the exception may contain internal details
     * and stays hidden.
     */
    public function testMessageOnlyInDebugMode(): void
    {
        $twig = self::getContainer()->get('twig');
        \assert($twig instanceof Environment);

        $block = new Block();
        $block->setName('News');
        $exception = new \RuntimeException('SQLSTATE[42S02]: Base table or view not found');

        $production = new Crawler($twig->render('@VivaceBlock/Block/block_exception.html.twig', [
            'block' => $block,
            'exception' => $exception,
            'debug' => false,
        ]));
        self::assertSame('News', trim($production->filter('.fw-semibold')->text()));
        self::assertSame('An error occurred while rendering this block.', trim($production->filter('.small')->text()));

        $debug = new Crawler($twig->render('@VivaceBlock/Block/block_exception.html.twig', [
            'block' => $block,
            'exception' => $exception,
            'debug' => true,
        ]));
        self::assertSame('SQLSTATE[42S02]: Base table or view not found', trim($debug->filter('.small')->text()));
    }
}
