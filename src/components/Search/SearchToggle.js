import PropTypes from "prop-types";
import React, { useCallback, useEffect, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import useTranslation from "../../utils/useTranslation";
import { setSearchOpen } from "../../model/app/actions";
import { SearchIcon } from "../../img/sbbIcons";
import { focusElement, isFocusable } from "../../utils/focus";
import SearchInfo from "./SearchInfo";

/**
 * On large screens the search input is always visible. On smaller screens
 * (see TrafimageMaps.scss) it is collapsed behind a toggle button.
 *
 * Keyboard accessibility:
 * - on page load, the search input gets the focus (autoFocus, see SearchInput)
 *   or, if the search is collapsed, the toggle button,
 * - opening the search with the toggle button focuses the search input,
 * - Esc closes the collapsed search when the focus is inside it (the first Esc
 *   only closes the suggestions, see react-autosuggest), then the toggle
 *   button gets the focus.
 */
function SearchToggle({ children }) {
  const searchOpen = useSelector((state) => state.app.searchOpen);
  const screenWidth = useSelector((state) => state.app.screenWidth);
  const embedded = useSelector((state) => state.app.embedded);
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const containerRef = useRef(null);
  const toggleButtonRef = useRef(null);
  const previousSearchOpenRef = useRef(searchOpen);
  const initialFocusDoneRef = useRef(false);

  const isFocusInSearchOrLost = useCallback(() => {
    const { activeElement } = document;
    return (
      !activeElement ||
      activeElement === document.body ||
      !!containerRef.current?.contains(activeElement)
    );
  }, []);

  useEffect(() => {
    // The css classes defining if the search is collapsed are set at the same
    // time as the screenWidth, so we wait for it.
    if (!screenWidth || initialFocusDoneRef.current) {
      return;
    }
    initialFocusDoneRef.current = true;
    const isEmbedded = window !== window.parent || embedded;
    if (
      !isEmbedded &&
      isFocusable(toggleButtonRef.current) &&
      isFocusInSearchOrLost()
    ) {
      focusElement(toggleButtonRef.current);
    }
  }, [screenWidth, embedded, isFocusInSearchOrLost]);

  useEffect(() => {
    const wasOpen = previousSearchOpenRef.current;
    previousSearchOpenRef.current = searchOpen;
    if (searchOpen && !wasOpen) {
      focusElement(containerRef.current?.querySelector("input"));
    } else if (
      !searchOpen &&
      wasOpen &&
      isFocusable(toggleButtonRef.current) &&
      isFocusInSearchOrLost()
    ) {
      focusElement(toggleButtonRef.current);
    }
  }, [searchOpen, isFocusInSearchOrLost]);

  const onKeyDown = useCallback(
    (evt) => {
      // react-autosuggest prevents the default behavior when Esc closes the
      // suggestions, SearchInfo when Esc closes its popup.
      if (evt.key === "Escape" && !evt.defaultPrevented && searchOpen) {
        evt.preventDefault();
        dispatch(setSearchOpen(false));
      }
    },
    [dispatch, searchOpen],
  );

  return (
    // The keydown events come from the inputs and buttons of the search.
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions
    <div onKeyDown={onKeyDown}>
      <div
        ref={containerRef}
        className={`wkp-search-toggle-container${searchOpen ? "--open" : ""}`}
      >
        {children}
        <SearchInfo />
      </div>
      {!searchOpen && (
        <button
          ref={toggleButtonRef}
          className="wkp-search-toggle-button"
          type="button"
          onClick={() => dispatch(setSearchOpen(true))}
        >
          <SearchIcon />
          <span>{t("Suchen")}</span>
        </button>
      )}
    </div>
  );
}

SearchToggle.propTypes = {
  children: PropTypes.node,
};

export default SearchToggle;
