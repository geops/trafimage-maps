import React from "react";
import PropTypes from "prop-types";
import { SvgIcon } from "@mui/material";
import { styled } from "@mui/material/styles";
import { ReactComponent as ArrowDownSvg } from "@sbb-esta/icons/icons/arrow-down-small.svg";
import { ReactComponent as ArrowLeftSvg } from "@sbb-esta/icons/icons/arrow-left-small.svg";
import { ReactComponent as ArrowRightSvg } from "@sbb-esta/icons/icons/arrow-right-small.svg";
import { ReactComponent as ArrowUpSvg } from "@sbb-esta/icons/icons/arrow-up-small.svg";
import { ReactComponent as ArrowsCircleSvg } from "@sbb-esta/icons/icons/arrows-circle-small.svg";
import { ReactComponent as ChevronDownSvg } from "@sbb-esta/icons/icons/chevron-small-down-small.svg";
import { ReactComponent as ChevronLeftSvg } from "@sbb-esta/icons/icons/chevron-small-left-small.svg";
import { ReactComponent as ChevronUpSvg } from "@sbb-esta/icons/icons/chevron-small-up-small.svg";
import { ReactComponent as InfoSvg } from "@sbb-esta/icons/icons/circle-information-small.svg";
import { ReactComponent as HelpSvg } from "@sbb-esta/icons/icons/circle-question-mark-small.svg";
import { ReactComponent as ClockSvg } from "@sbb-esta/icons/icons/clock-small.svg";
import { ReactComponent as CopySvg } from "@sbb-esta/icons/icons/copy-small.svg";
import { ReactComponent as CloseSvg } from "@sbb-esta/icons/icons/cross-small.svg";
import { ReactComponent as PdfSvg } from "@sbb-esta/icons/icons/document-pdf-small.svg";
import { ReactComponent as DownloadSvg } from "@sbb-esta/icons/icons/download-small.svg";
import { ReactComponent as MailSvg } from "@sbb-esta/icons/icons/envelope-small.svg";
import { ReactComponent as GlobeSvg } from "@sbb-esta/icons/icons/globe-small.svg";
import { ReactComponent as GpsMediumSvg } from "@sbb-esta/icons/icons/gps-medium.svg";
import { ReactComponent as GpsSvg } from "@sbb-esta/icons/icons/gps-small.svg";
import { ReactComponent as MenuSvg } from "@sbb-esta/icons/icons/hamburger-menu-small.svg";
import { ReactComponent as ExternalLinkSvg } from "@sbb-esta/icons/icons/link-external-small.svg";
import { ReactComponent as LinkSvg } from "@sbb-esta/icons/icons/link-small.svg";
import { ReactComponent as ListSvg } from "@sbb-esta/icons/icons/list-small.svg";
import { ReactComponent as LockSvg } from "@sbb-esta/icons/icons/lock-closed-small.svg";
import { ReactComponent as ZoomInSvg } from "@sbb-esta/icons/icons/magnifying-glass-plus-small.svg";
import { ReactComponent as SearchSvg } from "@sbb-esta/icons/icons/magnifying-glass-small.svg";
import { ReactComponent as MinusSvg } from "@sbb-esta/icons/icons/minus-small.svg";
import { ReactComponent as PenSvg } from "@sbb-esta/icons/icons/pen-small.svg";
import { ReactComponent as PictureSvg } from "@sbb-esta/icons/icons/picture-small.svg";
import { ReactComponent as PlusSvg } from "@sbb-esta/icons/icons/plus-small.svg";
import { ReactComponent as PunctualitySvg } from "@sbb-esta/icons/icons/punctuality-small.svg";
import { ReactComponent as ShareSvg } from "@sbb-esta/icons/icons/share-small.svg";
import { ReactComponent as SwitzerlandSvg } from "@sbb-esta/icons/icons/switzerland-small.svg";
import { ReactComponent as PhoneSvg } from "@sbb-esta/icons/icons/telephone-receiver-small.svg";
import { ReactComponent as TickSvg } from "@sbb-esta/icons/icons/tick-small.svg";
import { ReactComponent as TrashSvg } from "@sbb-esta/icons/icons/trash-small.svg";
import { ReactComponent as TwoFingerTapSvg } from "@sbb-esta/icons/icons/two-finger-tap-large.svg";
import { ReactComponent as UserSvg } from "@sbb-esta/icons/icons/user-small.svg";

// The monochrome SBB SVGs hard-code black; inherit the control's state color.
const MonochromeIcon = styled(SvgIcon)({
  "& path[fill='#000']": {
    fill: "currentColor",
  },
});

const PenAddSvg = React.forwardRef(({ children, ...props }, ref) => {
  return (
    <svg viewBox="0 0 24 24" {...props} ref={ref}>
      <PenSvg width={24} height={24} />
      <PlusSvg
        x={13}
        y={13}
        width={10}
        height={10}
        stroke="currentColor"
        strokeWidth={1.2}
      />
      {children}
    </svg>
  );
});

PenAddSvg.displayName = "PenAddSvg";
PenAddSvg.propTypes = {
  children: PropTypes.node,
};

function createIcon(Svg, fontSize = "inherit") {
  function SbbIcon({
    alt,
    focusable = false,
    "aria-label": ariaLabel = alt,
    ...props
  }) {
    return (
      <MonochromeIcon
        component={Svg}
        inheritViewBox
        fontSize={fontSize}
        focusable={focusable}
        {...(ariaLabel
          ? { role: "img", "aria-label": ariaLabel, "aria-hidden": undefined }
          : {})}
        {...props}
      />
    );
  }

  SbbIcon.propTypes = {
    alt: PropTypes.string,
    focusable: PropTypes.oneOf([true, false, "true", "false", "auto"]),
    "aria-label": PropTypes.string,
  };

  return SbbIcon;
}

export const ArrowDownIcon = createIcon(ArrowDownSvg);
export const ArrowLeftIcon = createIcon(ArrowLeftSvg);
export const ArrowRightIcon = createIcon(ArrowRightSvg);
export const ArrowUpIcon = createIcon(ArrowUpSvg);
export const ArrowsCircleIcon = createIcon(ArrowsCircleSvg);
export const ChevronDownIcon = createIcon(ChevronDownSvg);
export const ChevronLeftIcon = createIcon(ChevronLeftSvg, "medium");
export const ChevronUpIcon = createIcon(ChevronUpSvg);
export const ClockIcon = createIcon(ClockSvg, "medium");
export const CopyIcon = createIcon(CopySvg);
export const CloseIcon = createIcon(CloseSvg);
export const DownloadIcon = createIcon(DownloadSvg);
export const ExternalLinkIcon = createIcon(ExternalLinkSvg);
export const GlobeIcon = createIcon(GlobeSvg);
export const GpsIcon = createIcon(GpsSvg);
export const GpsMediumIcon = createIcon(GpsMediumSvg);
export const HelpIcon = createIcon(HelpSvg, "medium");
export const InfoIcon = createIcon(InfoSvg);
export const LinkIcon = createIcon(LinkSvg);
export const ListIcon = createIcon(ListSvg);
export const LockIcon = createIcon(LockSvg);
export const MailIcon = createIcon(MailSvg);
export const MenuIcon = createIcon(MenuSvg, "medium");
export const MinusIcon = createIcon(MinusSvg, "medium");
export const PdfIcon = createIcon(PdfSvg);
export const PenAddIcon = createIcon(PenAddSvg);
export const PenIcon = createIcon(PenSvg);
export const PhoneIcon = createIcon(PhoneSvg);
export const PictureIcon = createIcon(PictureSvg);
export const PlusIcon = createIcon(PlusSvg, "medium");
export const PunctualityIcon = createIcon(PunctualitySvg);
export const SearchIcon = createIcon(SearchSvg, "medium");
export const ShareIcon = createIcon(ShareSvg);
export const SwitzerlandIcon = createIcon(SwitzerlandSvg);
export const TickIcon = createIcon(TickSvg);
export const TrashIcon = createIcon(TrashSvg);
export const TwoFingerTapIcon = createIcon(TwoFingerTapSvg);
export const UserIcon = createIcon(UserSvg);
export const ZoomInIcon = createIcon(ZoomInSvg, "medium");
