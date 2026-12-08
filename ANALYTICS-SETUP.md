# Haulin Assets public website analytics
Staged only; configuration IDs are empty. No analytics scripts are loaded and no data is sent until real IDs are configured, the code is deployed, and a visitor opts in. Scope: homepage and public quote wizard, not the internal DS Digital dashboard.

## Activation checklist
- Create a business-owned GA4 property and web data stream for https://haulinassetsmafia.com/; add the real G- measurement ID to analytics.js. Disable enhanced measurement (manual page and event tracking already exists, and automatic form tracking is not desired), advertising features and user-provided data collection. Register custom event parameters (page_type, material, section, step, depth, placement) as appropriate.
- Create Microsoft Clarity project and enter its project ID only after strict masking and privacy disclosure have been configured. Clarity is deliberately limited to the homepage without query parameters; never on the quote wizard.
- Verify privacy notice and consent behavior, including decline and withdrawal, before deployment. No trackers on non-production hostnames. Do not use customer names, email, phone, addresses, photo contents, quote reference, or form values in analytics.
- Test opt-in and decline in real browsers, inspect all network payloads for PII, check GA4 Realtime/DebugView and Clarity, verify mobile layout and quote submission using approved fictional data. Confirm server duplicate response behavior before relying on quote counts.
- Mark quote_complete as GA4 key event. A phone click is an intent signal, not proof of a call.
- Plan campaign attribution: safe allowlisted campaign parameters, channel-specific QR links, Google Business Profile and social links. Current implementation strips query strings from manually sent GA4 page URLs; campaign attribution is not yet implemented.
- Separately verify Google Search Console and Bing Webmaster Tools for search performance; consider Cloudflare Web Analytics for aggregate baseline metrics.
- Build private shared reporting only after verified data collection; no visitor-level contact or jobsite data in analytics.

Events: page_view, call_click, quote_cta_click, material_view, navigation_click, section_view, video_start, video_complete, scroll_depth, quote_start (first progression beyond step 1), quote_step_view (unique steps per page), quote_complete (HTTP success, skips duplicate=true, once per page), quote_submit_error. No event is proof of revenue or booked hauling work. Quote delivery code and endpoints otherwise unchanged.
