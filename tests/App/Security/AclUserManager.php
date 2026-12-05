<?php

declare(strict_types=1);

/*
 * This file is part of the Vivace project.
 *
 * For the full copyright and license information, please view
 * the LICENSE file that was distributed with this source code.
 */

namespace Vivace\AdminlteThemeBundle\Tests\App\Security;

use Vivace\AdminBundle\Util\AdminAclUserManagerInterface;
use Symfony\Component\Security\Core\User\InMemoryUser;

/**
 * The users the form of an object's access control list offers (environment "acl").
 */
final class AclUserManager implements AdminAclUserManagerInterface
{
    public function findUsers(): iterable
    {
        return [new InMemoryUser('admin', null, ['ROLE_SUPER_ADMIN']), new InMemoryUser('editor', null, ['ROLE_EDITOR'])];
    }
}
