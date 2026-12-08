# Booking payment and admin confirmation

## What will change
- Keep the existing 30% advance and manual screenshot review flow, and make one mobile-friendly UPI payment action open the customer's installed UPI app chooser with the correct payee and amount.
- Add a one-click WhatsApp confirmation link on each admin booking, using the existing confirmation message and its readable emojis.
- Add a Booking ID search field to the admin booking list.

## Technical details
- Reuse the existing booking and payment settings; no database schema changes or automatic WhatsApp sending.
- Keep the search inside the signed-in admin view so booking details are not exposed publicly.
