/* eslint-disable no-undef */
// Keyboard accessibility, see docs/accessibility.md.
// cy.press() sends native key events, so the browser moves the focus itself
// (unlike cypress-plugin-tab which simulates it). It only sends keydown and
// keyup events (no keypress), so native buttons are activated with Space and
// the elements listening to keypress events with type("{enter}").
const { Keys } = Cypress.Keyboard;

// UI regions in their visual reading order.
const REGIONS = [
  ".wkp-menu-wrapper",
  ".wkp-search",
  ".wkp-header",
  ".wkp-tel-infos",
  ".rs-map",
  ".wkp-map-controls",
  ".rs-base-layer-switcher",
  ".wkp-footer",
];

const visit = (path, width = 1440, height = 900) => {
  cy.viewport(width, height);
  cy.consent();
  cy.visit(path, {
    onBeforeLoad(win) {
      // Cypress runs the app in an iframe, so the app behaves as if embedded
      // in another website and doesn't set the initial focus.
      // eslint-disable-next-line no-param-reassign
      win.parent = win;
    },
  });
  // Wait for the initial focus, otherwise it could be set after the test
  // moved the focus.
  cy.get(
    width > 1200 ? ".wkp-search-input input" : ".wkp-search-toggle-button",
  ).should("be.focused");
};

const activeElement = () => cy.document().its("activeElement");

describe("Keyboard accessibility", () => {
  it("focuses the search input when a topic is opened.", () => {
    visit("/ch.sbb.handicap");
    cy.get(".wkp-search-input input").should("be.focused");
  });

  it("focuses the search toggle button when the search is collapsed, opens and closes (Esc) the search.", () => {
    visit("/ch.sbb.handicap", 800, 800);
    cy.get(".wkp-search-toggle-button").should("be.focused");
    cy.press(Keys.SPACE);

    cy.get(".wkp-search-toggle-container--open").should("be.visible");
    cy.get(".wkp-search-input input").should("be.focused");

    cy.press(Keys.ESC);
    cy.get(".wkp-search-toggle-container--open").should("not.exist");
    cy.get(".wkp-search-toggle-button").should("be.focused");
  });

  it("follows the visual order with Tab.", () => {
    visit("/ch.sbb.handicap");
    cy.get(".wkp-menu-header").focus();

    const visited = [];
    const tabUntilFooter = (remaining) => {
      activeElement().then((el) => {
        visited.push({
          region: REGIONS.findIndex((sel) => el.closest(sel)),
          desc: `${el.tagName}.${el.className}`.slice(0, 60),
        });
        if (!el.closest(".wkp-footer") && remaining > 0) {
          cy.press(Keys.TAB);
          tabUntilFooter(remaining - 1);
        }
      });
    };
    tabUntilFooter(30);

    cy.wrap(visited).then(() => {
      const regions = visited
        .map(({ region }) => region)
        .filter((idx) => idx !== -1);
      const msg = visited.map(({ desc }) => desc).join(" > ");
      expect(regions, `regions in reading order: ${msg}`).to.deep.equal(
        [...regions].sort((a, b) => a - b),
      );
      [".wkp-menu-wrapper", ".wkp-search", ".wkp-header", ".rs-map"]
        .concat([".wkp-map-controls", ".wkp-footer"])
        .forEach((sel) => {
          expect(regions, `${sel}: ${msg}`).to.include(REGIONS.indexOf(sel));
        });
    });
  });

  it("moves the focus into the sidebar, Esc closes it and restores the focus.", () => {
    cy.intercept(
      { method: "GET", pathname: /stops\/v1/, path: /q=Bern/ },
      { fixture: "search-stops-bern.json" },
    ).as("search");
    visit("/ch.sbb.handicap");
    cy.get(".wkp-search-input input").type("Bern");
    cy.wait("@search");
    cy.get(".react-autosuggest__suggestion").should("be.visible");
    cy.press(Keys.DOWN);
    cy.press(Keys.ENTER);

    cy.get(".wkp-feature-information", { timeout: 40000 }).should("be.visible");
    cy.get(".wkp-feature-information-title").should("be.focused");
    // The content of the sidebar is loaded asynchronously.
    cy.get(".wkp-feature-information-body fieldset").should("exist");
    // The sidebar is not modal, the rest of the app stays accessible.
    cy.get(".tm-barrier-free")
      .parents("[aria-hidden='true']")
      .should("not.exist");

    cy.press(Keys.TAB);
    cy.get(".wkp-feature-information-header button").should("be.focused");
    cy.press(Keys.TAB);
    activeElement().should((el) => {
      expect(
        !!el.closest(".wkp-feature-information-body fieldset"),
        `${el.tagName}.${el.className} in a fieldset of the sidebar`,
      ).to.equal(true);
    });

    cy.press(Keys.ESC);
    cy.get(".wkp-feature-information").should("not.exist");
    cy.get(".wkp-search-input input").should("be.focused");
  });

  it("closes the menu with Esc.", () => {
    visit("/ch.sbb.handicap");
    cy.get(".wkp-menu-header").focus().type("{enter}");
    cy.get(".wkp-topics-menu-body").should("be.visible");
    cy.press(Keys.TAB);
    // Firefox focuses the scrollable container of the menu content first
    // (keyboard scrolling), the other browsers its first focusable element.
    activeElement().should((el) => {
      expect(
        !!el.closest(".wkp-topics-menu .wkp-collapsible-vertical"),
        `${el.tagName}.${el.className} in the menu`,
      ).to.equal(true);
    });

    cy.press(Keys.ESC);
    cy.get(".wkp-topics-menu-body").should("not.be.visible");
    cy.get(".wkp-menu-header").should("be.focused");
  });

  it("closes the search info with Esc without closing the search.", () => {
    visit("/ch.sbb.handicap");
    cy.get("button[title='Suche-Info']").focus();
    cy.press(Keys.SPACE);
    cy.get("button[title='Suche-Info']").should(
      "have.attr",
      "aria-expanded",
      "true",
    );

    cy.press(Keys.ESC);
    cy.get("button[title='Suche-Info']")
      .should("have.attr", "aria-expanded", "false")
      .and("be.focused");
    cy.get(".wkp-search-input input").should("be.visible");
  });

  it("closes the base layer switcher with Esc.", () => {
    visit("/ch.sbb.netzkarte");
    cy.get(".rs-base-layer-switcher .rs-opener").focus().type("{enter}");
    cy.get(".rs-base-layer-switcher.rs-open").should("exist");
    cy.press(Keys.TAB);

    cy.press(Keys.ESC);
    cy.get(".rs-base-layer-switcher.rs-open").should("not.exist");
    cy.get(".rs-base-layer-switcher .rs-opener").should("be.focused");
  });
});
