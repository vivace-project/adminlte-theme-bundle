Sidebar and Menu
================

The sidebar shows Vivace's menu as an AdminLTE treeview: the groups of the
dashboard with their admins and items. The menu itself comes from Vivace as
before; the theme only renders it.

Icons of Menu Items
-------------------

Vivace sets the icons of the menu. A group gets its icon from
``vivace_admin.dashboard.groups.<group>.icon``; an item gets it from the
attribute ``item_icon`` of the admin's service tag, or from the option ``icon``
of an item of a dashboard group:

.. code-block:: yaml

    # config/services.yaml
    services:
        admin.post:
            class: App\Admin\PostAdmin
            tags:
                - name: vivace.admin
                  model_class: App\Entity\Post
                  manager_type: orm
                  group: blog
                  label: Posts
                  # the icon of the menu item; "icon" would be the icon of the group
                  item_icon: 'fas fa-pen-to-square'

The values are the same as for the icons of groups: CSS classes or HTML
(``'<i class="fas fa-photo-film"></i>'``). For an item without an icon, the
theme shows AdminLTE's circle.

Open Groups
-----------

The group that contains the current page opens by itself, unless the user
closed it. Groups with Vivace's option ``keep_open`` are always open. Beyond
that, the theme remembers which groups the user opened and closed, in the
cookies ``vivace_sidebar_open`` and ``vivace_sidebar_closed``. The server reads
them, so the menu renders open without a jump.

Nested Groups
-------------

Vivace's menu has two levels: groups and their items. If you want a third one,
for example a section "Data" with a group per module, rebuild the menu in a
listener on Vivace's sidebar event (``ConfigureMenuEvent::SIDEBAR``) and move
group items under a new item::

    // src/EventListener/SidebarMenuListener.php
    namespace App\EventListener;

    use Symfony\Component\EventDispatcher\Attribute\AsEventListener;
    use Vivace\AdminBundle\Event\ConfigureMenuEvent;

    #[AsEventListener(event: ConfigureMenuEvent::SIDEBAR)]
    final class SidebarMenuListener
    {
        public function __invoke(ConfigureMenuEvent $event): void
        {
            $menu = $event->getMenu();
            $data = $menu->addChild('data', [
                'label' => 'Data',
                'extras' => ['icon' => 'fas fa-database'],
            ]);

            // the groups of the dashboard, by their keys in vivace_admin.dashboard.groups
            foreach (['course', 'location'] as $name) {
                $group = $menu->getChild($name);
                if (null !== $group) {
                    $menu->removeChild($group);
                    $data->addChild($group);
                }
            }
        }
    }

The theme renders a menu of any depth. A nested group is indented below its
group and spaced like a group of the top level. It opens by itself when it
contains the current page and is remembered like the groups of the top level,
keyed by the path of names (``data/course``).

Sidebar Search
--------------

With Vivace's option ``vivace_admin.search`` (on by default), the sidebar
starts with a search field for Vivace's global search. It looks like a menu
entry, and its icon stays in the icon bar of the collapsed sidebar. Override
the block ``vivace_sidebar_search`` of the layout to change it.

Sidebar Footer
--------------

The block ``side_bar_after_nav_content`` of the layout fills a footer at the
bottom of the sidebar; a line separates its sections. Links in the markup of
the menu look like menu entries and keep their icon in the icon bar:

.. code-block:: html+twig

    {# templates/admin/layout.html.twig #}
    {% extends '@VivaceAdmin/standard_layout.html.twig' %}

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
            <span class="adminlte4-sidebar-mini" title="Version 1.2.0, &copy; 2026 Example Inc.">
                <i class="nav-icon fa-regular fa-copyright"></i>
            </span>
        </div>
    {% endblock %}

Text that has no room in the icon bar goes into an element with the class
``adminlte4-sidebar-swap``. Its child ``.adminlte4-sidebar-full`` shows in the
open sidebar; ``.adminlte4-sidebar-mini`` is a stand-in for the icon bar, for
example an icon with the text as tooltip. Both take their place all the time
and only one is visible, so nothing moves when the sidebar opens or closes.

.. _sidebar-hold:

Following a Link from the Icon Bar
----------------------------------

The collapsed sidebar opens while the pointer is over it. When the user clicks
one of its links then, the next page shows the sidebar open from the start,
instead of rendering it collapsed and opening it again a moment later. The
first movement of the pointer hands over to the usual behavior: over the
sidebar it stays open, elsewhere it closes. The theme keeps this in the
session storage of the browser tab.
