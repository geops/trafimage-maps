import React, { useCallback, useEffect, useMemo } from "react";
import { useSelector, useDispatch } from "react-redux";
import PropTypes from "prop-types";
import { unByKey } from "ol/Observable";
import getLayersAsFlatArray from "../../utils/getLayersAsFlatArray";
import TopicMenu from "../TopicMenu";
import TopicsMenuHeader from "../TopicsMenuHeader";
import Collapsible from "../Collapsible";
import withResizing from "../withResizing";
import {
  setMenuOpen,
  setSearchOpen,
  updateDrawEditLink,
} from "../../model/app/actions";
import DrawLayerMenu from "../DrawLayerMenu";
import { ONLY_WHEN_NOT_LOGGED_IN } from "../../utils/constants";
import { focusElement } from "../../utils/focus";

const propTypes = {
  menuHeight: PropTypes.number,
  bodyElementRef: PropTypes.shape({
    current: PropTypes.instanceOf(Collapsible),
  }),
  children: PropTypes.oneOfType([
    PropTypes.arrayOf(PropTypes.node),
    PropTypes.node,
  ]),
};

function TopicsMenu({
  children = null,
  menuHeight = null,
  bodyElementRef = null,
}) {
  const permissionInfos = useSelector((state) => state.app.permissionInfos);
  const menuOpen = useSelector((state) => state.app.menuOpen);
  const layers = useSelector((state) => state.map.layers || []);
  const topics = useSelector((state) => state.app.topics);
  const activeTopic = useSelector((state) => state.app.activeTopic);
  const dispatch = useDispatch();

  useEffect(() => {
    let timeout;
    const cb = () => {
      // Update link after permalink has been updated.
      timeout = setTimeout(() => {
        dispatch(updateDrawEditLink());
      }, 50);
    };

    const keys = getLayersAsFlatArray(layers).map((layer) =>
      layer.on("change:visible", cb),
    );

    return () => {
      unByKey(keys);
      clearTimeout(timeout);
    };
  }, [layers, dispatch]);

  const topicsToDisplay = useMemo(() => {
    if (activeTopic?.only) {
      return [activeTopic];
    }
    return topics.filter((t) => {
      return (
        t.key === activeTopic?.key ||
        ((!t.hideInLayerTree ||
          (t.hideInLayerTree === ONLY_WHEN_NOT_LOGGED_IN &&
            permissionInfos?.user)) &&
          !t.only)
      );
    });
  }, [activeTopic, topics, permissionInfos]);

  const onKeyDown = useCallback(
    (evt) => {
      // Keyboard accessibility: Esc closes the menu when the focus is inside
      // it, then the menu header (toggle button) gets the focus. Elements
      // rendered in a portal (dialogs, ...) handle their own Esc key.
      if (
        evt.key === "Escape" &&
        menuOpen &&
        !evt.defaultPrevented &&
        evt.currentTarget.contains(evt.target)
      ) {
        evt.preventDefault();
        dispatch(setMenuOpen(false));
        focusElement(evt.currentTarget.querySelector(".wkp-menu-header"));
      }
    },
    [dispatch, menuOpen],
  );

  if (!topics || !topics.length) {
    return null;
  }

  return (
    // The keydown events come from the menu header and the menu content.
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions
    <div className="wkp-topics-menu" onKeyDown={onKeyDown}>
      <TopicsMenuHeader
        isOpen={menuOpen}
        onToggle={() => {
          dispatch(setMenuOpen(!menuOpen));
          dispatch(setSearchOpen(false));
        }}
      />
      <Collapsible
        isCollapsed={!menuOpen}
        maxHeight={menuHeight}
        ref={bodyElementRef}
      >
        <div className="wkp-topics-menu-body">
          <DrawLayerMenu />
          {topicsToDisplay.map((topic) => (
            <TopicMenu key={topic.key} topic={topic} />
          ))}
        </div>
        {children}
      </Collapsible>
    </div>
  );
}

TopicsMenu.propTypes = propTypes;

export default React.memo(withResizing(TopicsMenu));
