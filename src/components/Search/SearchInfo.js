/* eslint-disable react/jsx-props-no-spreading */
import React, { useEffect, useCallback, useRef } from "react";
import PropTypes from "prop-types";
import { useSelector, useDispatch } from "react-redux";
import { makeStyles } from "@mui/styles";
import {
  IconButton,
  Popper,
  Paper,
  Fade,
  List,
  ListItem,
  ListItemText,
  ClickAwayListener,
  Typography,
} from "@mui/material";
import useTranslation from "../../utils/useTranslation";
import { HelpIcon } from "../../img/sbbIcons";
import { setSearchInfoOpen } from "../../model/app/actions";
import CloseButton from "../CloseButton";
import { trackEvent } from "../../utils/trackingUtils";
import { focusElement } from "../../utils/focus";

const useStyles = makeStyles((theme) => {
  return {
    searchInfoOuterWrapper: {
      position: "absolute",
      right: 2,
      top: 0,
      height: 48,
      width: 48,
      display: "flex",
      alignItems: "center",
      backgroundColor: "white",
    },
    searchInfoInnerWrapper: {
      position: "relative",
    },
    searchInfoBtn: {
      padding: 10,
      color: theme.palette.text.secondary,
      "&:hover": {
        color: theme.palette.secondary.main,
      },
    },
    popupHeader: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      paddingLeft: 10,
    },
    closeBtn: {
      zIndex: 1500,
      padding: "4px 8px",
    },
    searchInfoBox: {
      zIndex: 1500,
      left: "10px !important",
      top: "-44px !important",
      width: "32vw",
      maxWidth: (props) => (props.screenWidth !== "xl" ? 258 : 420),
    },
    searchInfoContent: {
      padding: "5px 0",
      position: "relative",
      maxHeight: "90vh",
      "&::before": {
        content: '""',
        height: 0,
        width: 0,
        top: 13,
        left: -18,
        position: "absolute",
        border: "10px solid transparent",
        borderRight: "8px solid white",
        filter: "drop-shadow(-8px 2px 5px rgba(130,130,130,1))",
      },
    },
    searchInfoList: {
      maxHeight: "50vh",
      padding: "0 10px",
      overflow: "auto",
    },
  };
});

const propTypes = {
  anchorEl: PropTypes.instanceOf(Element),
};

function SearchInfo() {
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const screenWidth = useSelector((state) => state.app.screenWidth);
  const classes = useStyles({ screenWidth });
  const searchOpen = useSelector((state) => state.app.searchOpen);
  const searchInfoOpen = useSelector((state) => state.app.searchInfoOpen);
  const activeTopic = useSelector((state) => state.app.activeTopic);
  const anchorEl = useRef(null);

  const togglePopup = useCallback(() => {
    if (!searchInfoOpen) {
      trackEvent(
        {
          eventType: "action",
          componentName: "search info button",
          label: t("Suche-Info"),
          location: t(activeTopic?.name, { lng: "de" }),
          variant: "Suche-Info",
        },
        activeTopic,
      );
    }
    dispatch(setSearchInfoOpen(!searchInfoOpen));
  }, [dispatch, searchInfoOpen, activeTopic, t]);

  useEffect(() => {
    // Ensure the popup is always closed on mount
    if (screenWidth !== "xl" && !searchOpen) {
      dispatch(setSearchInfoOpen(false));
    }
  }, [searchOpen, screenWidth, dispatch]);

  const onKeyDown = useCallback(
    (evt) => {
      // Keyboard accessibility: Esc closes the popup (and only the popup, not
      // the search, see SearchToggle) and the focus goes back to the button.
      if (evt.key === "Escape" && searchInfoOpen) {
        evt.preventDefault();
        dispatch(setSearchInfoOpen(false));
        focusElement(anchorEl.current);
      }
    },
    [dispatch, searchInfoOpen],
  );

  if (["s", "xs"].includes(screenWidth)) {
    return null;
  }

  return (
    // The keydown events come from the button and the popup.
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions
    <div className={classes.searchInfoOuterWrapper} onKeyDown={onKeyDown}>
      <div className={classes.searchInfoInnerWrapper}>
        <IconButton
          className={classes.searchInfoBtn}
          onClick={togglePopup}
          title={t("Suche-Info")}
          aria-expanded={searchInfoOpen}
          ref={anchorEl}
        >
          <HelpIcon />
        </IconButton>
        {anchorEl && (
          <Popper
            open={searchInfoOpen}
            anchorEl={anchorEl?.current}
            transition
            placement="top-start"
            className={classes.searchInfoBox}
          >
            {({ TransitionProps }) => (
              <ClickAwayListener
                mouseEvent="onMouseDown"
                touchEvent="onTouchStart"
                onClickAway={() => dispatch(setSearchInfoOpen(false))}
              >
                <Fade
                  {...TransitionProps}
                  timeout={searchOpen || screenWidth === "xl" ? 350 : 0}
                >
                  <Paper
                    square
                    elevation={4}
                    className={classes.searchInfoContent}
                  >
                    <div className={classes.popupHeader}>
                      <Typography variant="h4">{t("Suche")}</Typography>
                      <CloseButton
                        onClick={togglePopup}
                        className={classes.closeBtn}
                      />
                    </div>
                    <List
                      dense
                      disablePadding
                      className={classes.searchInfoList}
                    >
                      <ListItem disableGutters>
                        <ListItemText
                          primary={
                            <span>
                              <Typography component="span" variant="h4">
                                {t("Stationen")}
                              </Typography>
                              :{" "}
                              <Typography component="span">
                                {t("search.info.stations.desc")}
                              </Typography>
                            </span>
                          }
                          secondary={`${t("z.B.")} ${t(
                            "search.info.stations.example",
                          )}`}
                        />
                      </ListItem>
                      <ListItem disableGutters>
                        <ListItemText
                          primary={
                            <span>
                              <Typography component="span" variant="h4">
                                {t("Gemeinden")}
                              </Typography>
                              :{" "}
                              <Typography component="span">
                                {t("search.info.municipalities.desc")}
                              </Typography>
                            </span>
                          }
                          secondary={`${t("z.B.")} "Eriz", "Mesocco"`}
                        />
                      </ListItem>
                      <ListItem disableGutters>
                        <ListItemText
                          primary={
                            <span>
                              <Typography component="span" variant="h4">
                                {t("Orte")}
                              </Typography>
                              :{" "}
                              <Typography component="span">
                                {t("search.info.places.desc")}
                              </Typography>
                            </span>
                          }
                          secondary={`${t(
                            "z.B.",
                          )} "Le Chasseron", "Passo del San Bernardino", "Louwibach"`}
                        />
                      </ListItem>
                      <ListItem disableGutters>
                        <ListItemText
                          primary={
                            <span>
                              <Typography component="span" variant="h4">
                                {t("Adressen")}
                              </Typography>
                              :{" "}
                              <Typography component="span">
                                {t("search.info.addresses.desc")}
                              </Typography>
                            </span>
                          }
                          secondary={`${t(
                            "z.B.",
                          )} "Trüsselstrasse 2 3014 Bern"`}
                        />
                      </ListItem>
                      <ListItem disableGutters>
                        <ListItemText
                          primary={
                            <span>
                              <Typography component="span" variant="h4">
                                {t("Betriebspunkte")}
                              </Typography>
                              :{" "}
                              <Typography component="span">
                                {t("search.info.operatingpoints.desc")}
                              </Typography>
                            </span>
                          }
                          secondary={`${t("z.B.")} "Aespli" ${t(
                            "oder",
                          )} "AESP"`}
                        />
                      </ListItem>
                      <ListItem disableGutters>
                        <ListItemText
                          primary={
                            <span>
                              <Typography component="span" variant="h4">
                                {t("Linien")}
                              </Typography>
                              :{" "}
                              <Typography component="span">
                                {t("search.info.lines.desc")}
                              </Typography>
                            </span>
                          }
                          secondary={`${t("z.B.")} "210"`}
                        />
                      </ListItem>
                      <ListItem disableGutters>
                        <ListItemText
                          primary={
                            <span>
                              <Typography component="span" variant="h4">
                                {t("Kilometerpunkt auf Linie")}
                              </Typography>
                              :{" "}
                              <Typography component="span">
                                {t("search.info.lineskilometer.desc")}
                              </Typography>
                            </span>
                          }
                          secondary={`${t("z.B.")} "210 +35.74"`}
                        />
                      </ListItem>
                      <ListItem disableGutters>
                        <ListItemText
                          primary={
                            <span>
                              <Typography component="span" variant="h4">
                                {t("Liniensegment")}
                              </Typography>
                              :{" "}
                              <Typography component="span">
                                {t("search.info.linessegment.desc")}
                              </Typography>
                            </span>
                          }
                          secondary={`${t("z.B.")} "210 29.5-35.7"`}
                        />
                      </ListItem>
                    </List>
                  </Paper>
                </Fade>
              </ClickAwayListener>
            )}
          </Popper>
        )}
      </div>
    </div>
  );
}

SearchInfo.propTypes = propTypes;

export default SearchInfo;
