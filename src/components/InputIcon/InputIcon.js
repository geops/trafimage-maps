import React from "react";
import PropTypes from "prop-types";
import { makeStyles } from "@mui/styles";
import { TickIcon } from "../../img/sbbIcons";

const useStyles = makeStyles((theme) => {
  return {
    box: {
      position: "relative",
      width: 16,
      height: 16,
      border: `1px solid lightgray`,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 2,
      "&:hover": {
        backgroundColor: "rgba(0, 0, 0, 0.1)",
      },
      "& svg": {
        margin: 2,
      },
    },
    radio: {
      borderRadius: "50%",
    },
    innerCircle: {
      position: "absolute",
      borderRadius: "50%",
      width: 12,
      height: 12,
      backgroundColor: theme.palette.secondary.main,
    },
  };
});

function InputIcon({ checked = false, type = "checkbox", "data-cy": dataCy }) {
  const classes = useStyles();
  return (
    <div
      className={`${classes.box}${type === "radio" ? ` ${classes.radio}` : ""}`}
      data-cy={dataCy}
    >
      {checked && type === "checkbox" && (
        <TickIcon
          color="secondary"
          sx={{ fontSize: 14 }}
          data-testid="input-icon-tick"
        />
      )}
      {checked && type === "radio" && (
        <div className={classes.innerCircle} data-testid="input-icon-radio" />
      )}
    </div>
  );
}

InputIcon.propTypes = {
  checked: PropTypes.bool,
  type: PropTypes.oneOf(["checkbox", "radio"]),
  "data-cy": PropTypes.string,
};

export default InputIcon;
