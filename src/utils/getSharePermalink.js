import { DRAW_OLD_PARAM, DRAW_PARAM } from "./constants";

export default function getSharePermalink(href, drawIds) {
  if (!drawIds?.admin_id) {
    return href;
  }

  const url = new URL(href);
  [DRAW_PARAM, DRAW_OLD_PARAM].forEach((param) => {
    if (url.searchParams.getAll(param).includes(drawIds.admin_id)) {
      if (drawIds.file_id) {
        url.searchParams.set(param, drawIds.file_id);
      } else {
        url.searchParams.delete(param);
      }
    }
  });
  return url.href;
}
