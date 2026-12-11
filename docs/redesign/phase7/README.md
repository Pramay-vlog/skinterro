# Phase 7: cart page, checkout-adjacent UX, address question

Screenshots: `cart-{390,1440}.jpg` (2 items, Buy 1 Get 1 applied), `cart-empty-{390,1440}.jpg`, `pdp-delivery-{390,1440}.jpg`, `drawer-{390,1440}.jpg`.

## Theme changes
- **Cart page:** new `sections/sk-cart-page.liquid`, with `assets/sk-cart-page.css` and `assets/sk-cart-page.js`. It replaces Avone's `breadcrumb` and `main-cart` (disabled; the original template is in `_legacy/templates/cart.json`).
  - Same line-item design as the drawer. Quantity and remove update instantly; there is no Update button. The header count and the drawer stay in sync.
  - Summary card:
    - Free-delivery bar, automatic discounts and "You save", subtotal and tax note.
    - **One Checkout button**, with "Cash on delivery available" and "Have a code? Add it at checkout."
    - Pincode estimate and payment icons.
  - Removed:
    - The "Please, hurry! These products are limited" countdown (fake urgency).
    - Gift wrap (no gift product was ever set).
    - The order note, which is off by default, as it was before.
  - Checkout keeps the original contract: form `#cart`, `button#cartCheckout[name="checkout"]`. Razorpay Magic's script hooks every `button[name="checkout"]`, so Checkout still opens Magic.
  - Below the bag: "Complete your routine" (the same 5 products as before, as new cards) and "Explore our combos" (hidden while the combo collection has no published products). The old product rows and recommendations are disabled.
- **Pincode delivery estimate** (your choice: date estimate, no courier API):
  - Files: `snippets/sk-delivery.liquid` and `assets/sk-delivery.js`, with styles in `sk-shell.css`.
  - Shown on the product page (under Add to bag), the cart page summary, and the cart drawer (collapsed behind "Check delivery date").
  - It validates a 6-digit Indian pincode and shows "Estimated delivery to 400001: Mon, 14 Dec – Sat, 19 Dec", counting 2–7 business days and skipping Sundays. It never claims the pincode is serviceable; the note says delivery is confirmed at checkout.
  - The pincode is remembered on the device (localStorage only, never in a URL) and prefills on every page.
  - Settings: Theme settings › Delivery estimate (on/off, fastest and slowest days).
- **COD reassurance:** a "Cash on delivery available" line under Checkout in the drawer and on the cart page (editable; see D11 for a fee).

## Admin and checkout (documented, not applied)
- See `admin-checklist.md` D10, D11 and section E (E1–E9).
- Address autofill already comes from Razorpay Magic (phone-based lookup). The remaining work is configuration: guest checkout, prepaid offer inside Magic, recovery flows. Shopify's hosted checkout itself cannot be restyled or given autofill from theme code.
- Buy 1 Get 1 is already an automatic discount. The proposal is only to move PREPAID5 into Magic's payment step (B4/E5).

## Checks
- `shopify theme check`: clean in all touched files (only the old gift-card template warnings remain).
- Tested by hand at 390 and 1440:
  - Plus updates quantity, subtotal, header count and live-region text, and focus stays on the button.
  - Remove re-renders the lines.
  - Pincode: invalid input shows an error; valid input shows the range and prefills the product page and drawer.
  - Drawer estimate opens inside the scrolling area.
- No console errors from our code (script runs on cart, product and drawer).
- Lighthouse (mobile, cart): Accessibility 100. Best practices 57, which comes from the local HTTP dev server and third-party cookies.

## Not done
- The Checkout button was not clicked end to end, to avoid starting a real Razorpay session. The hand-off was verified from Magic's selector list. Please do one test checkout on the preview link from your phone before launch.
