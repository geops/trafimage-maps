import React, { PureComponent } from "react";
import PropTypes from "prop-types";

import "./Collapsible.scss";

const propTypes = {
  children: PropTypes.node,
  className: PropTypes.string,
  transitionDuration: PropTypes.number,
  isCollapsed: PropTypes.bool.isRequired,
  maxHeight: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  maxWidth: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  type: PropTypes.oneOf(["vertical", "horizontal"]),
  hideScrollbar: PropTypes.bool,
};

const defaultProps = {
  children: null,
  className: "",
  transitionDuration: 300,
  maxHeight: 2500,
  maxWidth: 1000,
  type: "vertical",
  hideScrollbar: false,
};

class Collapsible extends PureComponent {
  constructor(props) {
    super(props);
    this.ref = React.createRef();
    this.state = {
      isHidden: props.isCollapsed,
    };
  }

  componentDidUpdate() {
    this.updateHidden();
  }

  componentWillUnmount() {
    window.clearTimeout(this.timeout);
  }

  // Keyboard accessibility: the children are removed once the collapse
  // transition is finished, so they can't be focused while invisible.
  // Re-renders during the transition must not postpone it.
  updateHidden() {
    const { isCollapsed, transitionDuration } = this.props;
    const { isHidden } = this.state;
    if (this.pendingIsHidden === isCollapsed) {
      return;
    }
    window.clearTimeout(this.timeout);
    this.pendingIsHidden = undefined;
    if (isHidden === isCollapsed) {
      return;
    }
    this.pendingIsHidden = isCollapsed;
    this.timeout = window.setTimeout(
      () => {
        this.pendingIsHidden = undefined;
        this.setState({ isHidden: isCollapsed });
      },
      isCollapsed ? transitionDuration : 0,
    );
  }

  render() {
    const {
      children,
      className,
      isCollapsed,
      maxHeight,
      maxWidth,
      type,
      hideScrollbar,
    } = this.props;
    const { isHidden } = this.state;
    const style = {};

    if (type === "horizontal") {
      style.maxWidth = isCollapsed ? 0 : maxWidth;
    } else {
      style.maxHeight = isCollapsed ? 0 : maxHeight;
      style.height = isCollapsed ? 0 : undefined;
    }

    return (
      <div
        ref={this.ref}
        style={style}
        className={`${className} wkp-collapsible-${type}${
          hideScrollbar ? " wkp-collapsible-hide-scrollbar" : ""
        }`}
      >
        {isHidden ? null : children}
      </div>
    );
  }
}

Collapsible.propTypes = propTypes;
Collapsible.defaultProps = defaultProps;

export default Collapsible;
