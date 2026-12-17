import React from "react";
import { useSelector } from "react-redux";
import { InfoIcon } from "../../img/sbbIcons";
import useTranslation from "../../utils/useTranslation";
import LayerInfosDialog, {
  NAME as LAYER_INFOS_DIALOG_NAME,
} from "../LayerInfosDialog";
import DrawRemoveDialog, {
  NAME as DRAW_REMOVE_DIALOG_NAME,
} from "../DrawRemoveDialog";
import Dialog from "../Dialog";
import LegalLines from "../LegalLines";

function MainDialog() {
  const { t } = useTranslation();
  const dialogVisible = useSelector((state) => state.app.dialogVisible);
  const language = useSelector((state) => state.app.language);
  const selectedForInfos = useSelector((state) => state.app.selectedForInfos);

  if (selectedForInfos && dialogVisible === LAYER_INFOS_DIALOG_NAME) {
    return <LayerInfosDialog selectedForInfos={selectedForInfos} />;
  }

  if (/(Kontakt|Impressum|Rechtliches)/.test(dialogVisible)) {
    return (
      <Dialog
        isModal
        name="legallines"
        title={
          <span>
            <InfoIcon sx={{ fontSize: 24, verticalAlign: "middle" }} />{" "}
            {t(dialogVisible)}
          </span>
        }
        body={
          <LegalLines doc={dialogVisible.toLowerCase()} language={language} />
        }
      />
    );
  }

  if (dialogVisible === DRAW_REMOVE_DIALOG_NAME) {
    return <DrawRemoveDialog />;
  }

  return null;
}

export default MainDialog;
