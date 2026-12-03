/**
 * The visit counter, only where the deployer configured one. The image names no
 * counter, so someone else's copy of the atlas never reports to this one's.
 */
import type { Meta } from "./api";

const SCRIPT_ID = "atlas-analytics";

type Page = Pick<Document, "getElementById" | "createElement" | "head">;

/** Umami follows the app's own address changes, so loading it once is all it needs. */
export function loadAnalytics(meta: Meta, doc: Page = document): void {
  const counter = meta.site.analytics;
  if (!counter || doc.getElementById(SCRIPT_ID)) return;
  const script = doc.createElement("script");
  script.id = SCRIPT_ID;
  script.src = counter.src;
  script.dataset.websiteId = counter.website_id;
  // Paths say which view was opened; a query string is never needed for that.
  script.dataset.excludeSearch = "true";
  doc.head.appendChild(script);
}

/** A new key where visits are counted, so an earlier dismissal does not hide the change. */
export function noticeKey(meta: Meta): string {
  return meta.site.analytics ? "atlas.notice.v2" : "atlas.notice.v1";
}

export function noticeText(meta: Meta): string {
  const questions = "Questions you submit are sent to LLM services.";
  return meta.site.analytics ? `${questions} Visits are counted without cookies.` : questions;
}
