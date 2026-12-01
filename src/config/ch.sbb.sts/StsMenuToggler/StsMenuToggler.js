import React from "react";
import { useSelector } from "react-redux";
import useTranslation from "../../../utils/useTranslation";
import MenuToggler from "../../../components/MapControls/MenuToggler";
import useHasScreenSize from "../../../utils/useHasScreenSize";
import { MenuIcon, SearchIcon } from "../../../img/sbbIcons";

function StsMenuToggler() {
  const { t } = useTranslation();
  const isMobile = useHasScreenSize(["xs"]);
  const displayMenu = useSelector((state) => state.app.displayMenu);

  return (
    <MenuToggler
      {...(isMobile
        ? {
            children: !displayMenu ? <MenuIcon /> : <SearchIcon />,
            title: !displayMenu ? t("Menü") : t("Suchen"),
            style: { padding: 8 },
          }
        : {})}
    />
  );
}

export default StsMenuToggler;
