import PropTypes from "prop-types";
import { IconButton } from "@mui/material";
import React from "react";
import { CloseIcon } from "../../img/sbbIcons";
import useTranslation from "../../utils/useTranslation";

function CloseButton({ children, ...props }) {
  const { t } = useTranslation();
  return (
    <IconButton
      size="medium"
      sx={{
        height: 50,
        width: 50,
        zIndex: 1002,
      }}
      title={t("Schliessen")}
      {...props}
    >
      {children || <CloseIcon />}
    </IconButton>
  );
}

CloseButton.propTypes = {
  children: PropTypes.node,
};

export default CloseButton;
