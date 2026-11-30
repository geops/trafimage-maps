import React from "react";
import PropTypes from "prop-types";
import { makeStyles } from "@mui/styles";
import { Typography } from "@mui/material";
import { useSelector } from "react-redux";
import useTranslation from "../../utils/useTranslation";
import getSharePermalink from "../../utils/getSharePermalink";
import DrawEditLinkInput from "../DrawEditLinkInput";
import PermalinkInput from "../PermalinkInput";
import PermalinkButton from "../PermalinkButton";

const useStyles = makeStyles((theme) => ({
  margin: {
    marginTop: theme.spacing(2),
  },
}));

function SharePermalinkButton({ buttonProps }) {
  const classes = useStyles();
  const { t } = useTranslation();
  const drawIds = useSelector((state) => state.app.drawIds);

  return (
    <PermalinkButton buttonProps={buttonProps || {}}>
      {/* We use a function to be able to get the proper window.location value. */}
      {(locationHref) => {
        const shareLink = getSharePermalink(locationHref, drawIds);

        if (drawIds?.file_id || drawIds?.admin_id) {
          return (
            <>
              <Typography variant="h4" gutterBottom>
                {`${t("Link zum Teilen")}:`}
              </Typography>
              <PermalinkInput value={shareLink} />
              {drawIds.admin_id && (
                <div className={classes.margin}>
                  <Typography variant="h4" gutterBottom>
                    {`${t("Link zum Editieren")}:`}
                  </Typography>
                  <Typography gutterBottom>
                    {t(
                      "Damit sie ihre Zeichnung erneut bearbeiten können, müssen sie diesen Link speichern.",
                    )}
                  </Typography>
                  <DrawEditLinkInput />
                </div>
              )}
            </>
          );
        }

        return (
          <>
            <PermalinkInput value={shareLink} />
            <Typography className={classes.margin}>
              {t(
                "Sie können auch den Link aus der Adresszeile des Browsers kopieren.",
              )}
            </Typography>
          </>
        );
      }}
    </PermalinkButton>
  );
}

SharePermalinkButton.propTypes = {
  buttonProps: PropTypes.object,
};

export default React.memo(SharePermalinkButton);
