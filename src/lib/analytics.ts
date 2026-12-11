/**
 * Privacy-safe analytics wrapper supporting GA4 / GTM events (Section 49).
 * Strictly strips any personal or health-sensitive fields before dispatching.
 */
export type HakasiAnalyticsEvent =
  | 'view_item'
  | 'view_item_list'
  | 'select_item'
  | 'search'
  | 'apply_filter'
  | 'compare_product'
  | 'start_mobility_finder'
  | 'complete_mobility_finder'
  | 'click_call'
  | 'click_zalo'
  | 'click_email'
  | 'start_quote_form'
  | 'generate_lead'
  | 'quote_form_error'
  | 'add_to_cart'
  | 'begin_checkout'
  | 'purchase'
  | 'view_video'
  | 'view_technical_specs'
  | 'warranty_lookup'
  | 'service_request'
  | 'dealer_request';

const BLOCKED_KEYS = new Set([
  'name',
  'fullName',
  'customerName',
  'phone',
  'email',
  'address',
  'shippingAddress',
  'message',
  'description',
  'note',
  'condition',
  'diagnosis',
  'serial',
  'serialNumber',
]);

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
  }
}

export function trackEvent(
  event: HakasiAnalyticsEvent,
  params: Record<string, string | number | boolean | undefined> = {},
): void {
  if (typeof window === 'undefined') return;
  const sanitized: Record<string, string | number | boolean> = {};
  for (const [k, v] of Object.entries(params)) {
    if (BLOCKED_KEYS.has(k) || v === undefined) continue;
    sanitized[k] = typeof v === 'string' ? v.slice(0, 100) : v;
  }
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event, ...sanitized, timestamp: Date.now() });
}
