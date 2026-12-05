import { Controller } from '@hotwired/stimulus';

/*
 * Remembers on wide screens whether the sidebar is collapsed (cookie "vivace_sidebar_hide", read by the server, so
 * the page renders in the right state without flickering). On narrow screens the sidebar is an off-canvas panel
 * and its state is not kept. Wide means from Bootstrap's breakpoint lg on (--bs-breakpoint-lg, the one of AdminLTE's
 * class sidebar-expand-lg on the body), unless the value "breakpoint" gives another width.
 */
export default class extends Controller {
    static values = { breakpoint: Number };

    connect() {
        this.collapsed = document.body.classList.contains('sidebar-collapse');
        this.observer = new MutationObserver(() => this.update());
        this.observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    }

    disconnect() {
        this.observer.disconnect();
    }

    get breakpoint() {
        return this.breakpointValue || parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--bs-breakpoint-lg')) || 992;
    }

    update() {
        const collapsed = document.body.classList.contains('sidebar-collapse');
        if (collapsed === this.collapsed || window.innerWidth < this.breakpoint) {
            return;
        }
        this.collapsed = collapsed;
        document.cookie = `vivace_sidebar_hide=${collapsed ? 1 : 0}; path=/; max-age=31536000; SameSite=Lax`;
    }
}
