/*
 * Theme entry point: Bootstrap 5, AdminLTE 4 and one Stimulus application for Vivace's and the theme's controllers.
 * Exposes window.bootstrap (applications must not bundle Bootstrap a second time) and window.vivaceApplication
 * (other scripts register their controllers on it, e.g. the datepicker of the form extensions), plus window.stimulus.
 */
import '../scss/app.scss';
import '@fortawesome/fontawesome-free/css/all.css';
import '@fortawesome/fontawesome-free/css/v4-shims.css';
import '@fontsource/source-sans-3/300.css';
import '@fontsource/source-sans-3/400.css';
import '@fontsource/source-sans-3/400-italic.css';
import '@fontsource/source-sans-3/600.css';
import '@fontsource/source-sans-3/700.css';
import 'tom-select/dist/css/tom-select.bootstrap5.css';
import '../scss/tom-select.scss';

import * as bootstrap from 'bootstrap';
import 'admin-lte';
import * as stimulus from '@hotwired/stimulus';

import CollectionController from './admin/collection_controller';
import ConfirmExitController from './admin/confirm_exit_controller';
import FilterController from './admin/filter_controller';
import FilterListController from './admin/filter_list_controller';
import PerPageController from './admin/per_page_controller';
import ReadmoreController from './admin/readmore_controller';
import RevisionController from './admin/revision_controller';

import AssociationController from './controllers/association_controller';
import AutocompleteController from './controllers/autocomplete_controller';
import BackController from './controllers/back_controller';
import BatchController from './controllers/batch_controller';
import ChoiceFieldMaskController from './controllers/choice_field_mask_controller';
import ColorModeController from './controllers/color_mode_controller';
import EditController from './controllers/edit_controller';
import InlineEditController from './controllers/inline_edit_controller';
import SelectController from './controllers/select_controller';
import SidebarController from './controllers/sidebar_controller';
import SidebarMenuController from './controllers/sidebar_menu_controller';
import ClampController from './controllers/clamp_controller';
import ListFilterController from './controllers/list_filter_controller';
import SortableController from './controllers/sortable_controller';

window.bootstrap = bootstrap;

const application = stimulus.Application.start();
// global.stimulus: scripts built against Vivace's app.js (e.g. the form extensions) take Stimulus from there; set
// before the controllers, so these scripts work whatever happens below
window.stimulus = stimulus;
window.vivaceApplication = application;

// A controller that fails to load must not keep the others from loading. Stimulus asks a controller's shouldLoad
// when it is registered, and Vivace's vivace-confirm-exit reads the meta tag "vivace-config" of the layout there,
// which throws on a page without it (e.g. a project's own layout).
function register(identifier, controller) {
    try {
        application.register(identifier, controller);
    } catch (error) {
        application.handleError(error, `Error loading controller "${identifier}"`, { identifier });
    }
}

register('vivace-collection', CollectionController);
register('vivace-confirm-exit', ConfirmExitController);
register('vivace-filter', FilterController);
register('vivace-filter-list', FilterListController);
register('vivace-per-page', PerPageController);
register('vivace-readmore', ReadmoreController);
register('vivace-revision', RevisionController);

register('vivace-association', AssociationController);
register('vivace-autocomplete', AutocompleteController);
register('vivace-batch', BatchController);
register('vivace-choice-field-mask', ChoiceFieldMaskController);
register('vivace-edit', EditController);
register('vivace-inline-edit', InlineEditController);
register('vivace-select', SelectController);
register('vivace-sortable', SortableController);

register('adminlte4-back', BackController);
register('adminlte4-color-mode', ColorModeController);
register('adminlte4-sidebar', SidebarController);
register('adminlte4-sidebar-menu', SidebarMenuController);
register('adminlte4-clamp', ClampController);
register('adminlte4-list-filter', ListFilterController);
