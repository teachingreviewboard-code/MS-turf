# Admin booking cancellation

## What will change
- Add a cancel action to active bookings in the admin list.
- Mark cancelled bookings clearly and release their reserved hours so they can be booked again.
- Keep cancellation admin-only and prevent cancelled bookings from showing a confirmation-send action.
- Add a focused test for slot release and update the roadmap.

## Technical details
- Reuse the existing admin-only booking status function and existing status field; no schema change.
- Cancellation does not issue refunds.