import Translation from '../admin/core/translation';

/*
 * A text of the theme from the meta tag "vivace-translations" of the layout (the theme's layouts add their keys to
 * Vivace's); the English one on a page without it (e.g. a project's own layout).
 */
export default function label(key, english) {
    try {
        return Translation.trans(key) ?? english;
    } catch {
        return english;
    }
}
