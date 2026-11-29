// GA4 / GTM events through window.dataLayer (a no-op array until a GTM container reads it).
// Event names follow the journal handoff: article_share, whatsapp_lead_click, b2b_catalog_download_submit.

type DataLayerWindow = Window & { dataLayer?: Record<string, unknown>[] };

export function track(event: string, params: Record<string, unknown> = {}) {
  if (typeof window === "undefined") return;
  const w = window as DataLayerWindow;
  (w.dataLayer ??= []).push({ event, ...params });
}
