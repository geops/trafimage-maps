# Keyboard accessibility

The application must be usable with the keyboard only and with a screen
reader. This page describes the rules used in the code, so new features don't
break them.

## Initial focus

When a topic is opened, the focus is in the search input (`autoFocus`, see
[SearchInput](../src/components/Search/SearchInput.js)). On smaller
screens (≤ 1200px) the search is collapsed, so the `Suchen` toggle button gets
the focus instead (see
[SearchToggle](../src/components/Search/SearchToggle.js)). Opening the search
with the toggle button moves the focus into the search input.

No initial focus is set when the application is embedded (iframe or
`embedded` property), to not steal the focus of the host page.

## Tab order

The Tab order is the DOM order, so the elements in
[TopicElements](../src/components/TopicElements/TopicElements.js) are rendered
in the visual reading order:

1. menu (top left)
2. search
3. header (login, language) and telephone infos
4. map (and its attributions)
5. map controls (zoom, geolocation, fit extent, …)
6. sidebar (when open)
7. base layer switcher
8. footer

Overlapping elements are stacked with `z-index` in the CSS (e.g. the menu is
above the header, see [Menu.scss](../src/components/Menu/Menu.scss)). Never
reorder the elements in the DOM to fix a visual overlap, and never use a
positive `tabIndex`.

Content that is hidden must not be focusable: the
[Collapsible](../src/components/Collapsible/Collapsible.js) component removes
its children from the DOM once it is collapsed (e.g. the topics menu).

## Sidebar

The sidebar ([Overlay](../src/components/Overlay/Overlay.js)) is a persistent,
non-modal drawer: the rest of the application stays usable and visible to
screen readers. Its focus is managed in the `Overlay` component:

- when it opens, the focus moves to the title of the feature information
  (`.wkp-feature-information-title`, a level 2 heading), so a screen reader
  reads it and Tab continues inside the sidebar,
- when it closes, the focus goes back to the element focused before (e.g. the
  search input) or, if this element is not visible anymore, to the map.

Static content in the sidebar can be read with the reading commands of the
screen reader. If the content should also be reachable with Tab, make a
container focusable with `tabIndex={0}` and an accessible name, e.g. the
fieldsets of the
[StopPlacePopup](../src/popups/StopPlacePopup/StopPlacePopup.js)
(`InfoFieldset`) used in the topic `ch.sbb.handicap` (Barrierfreies Reisen).

## Esc key

Esc closes the element containing the focus and the focus goes to the
element that opened it:

| Element              | Implementation                                                    | Focus after Esc     |
| -------------------- | ----------------------------------------------------------------- | ------------------- |
| Search suggestions   | react-autosuggest                                                 | search input        |
| Collapsed search     | [SearchToggle](../src/components/Search/SearchToggle.js)          | `Suchen` button     |
| Search info          | [SearchInfo](../src/components/Search/SearchInfo.js)              | `Suche-Info` button |
| Topics menu          | [TopicsMenu](../src/components/TopicsMenu/TopicsMenu.js)          | `Menü` button       |
| Sidebar              | [Overlay](../src/components/Overlay/Overlay.js)                   | previous element    |
| Base layer switcher  | [TopicElements](../src/components/TopicElements/TopicElements.js) | opener button       |
| MUI dialogs, menus … | MUI                                                               | opener              |

The handlers ignore events whose default behavior has already been prevented,
so only the innermost element is closed (e.g. Esc in the search info doesn't
close the collapsed search too). Each Esc press closes one level.

Use the helpers of [focus.js](../src/utils/focus.js) to move the focus:
`focusElement` doesn't scroll the (`overflow: hidden`) containers and
`isFocusable` checks that an element is still visible.

## Browsers

- Safari doesn't move the focus to links with Tab by default. Enable "Press
  Tab to highlight each item" in Safari > Settings > Advanced, or use
  Option+Tab.
- On macOS, the system setting "Keyboard navigation" (System Settings >
  Keyboard) also defines whether Tab focuses buttons and links in Safari and
  Firefox.
- Firefox also moves the focus to scrollable containers with Tab (e.g. the
  content of the topics menu), so they can be scrolled with the arrow keys.
  Esc handlers must therefore be registered on an element that contains the
  scrollable container.

## Tests

- Unit tests (Jest): `Collapsible.test.js`, `Overlay.test.js`,
  `SearchToggle.test.js`, `TopicsMenu.test.js` and `StopPlacePopup.test.js`.
- End-to-end tests (Cypress):
  [Keyboard.cy.js](../cypress/e2e/Keyboard.cy.js), run in Chrome, Edge and
  Firefox by the CI:

  ```bash
  yarn start:http
  npx cypress run --browser chrome --spec cypress/e2e/Keyboard.cy.js
  ```

  The tests use `cy.press()`, which sends real key events, so the browser
  moves the focus itself. It only sends `keydown` and `keyup` events: activate
  native buttons with `Keys.SPACE` and elements listening to `keypress`
  events with `type("{enter}")`.
