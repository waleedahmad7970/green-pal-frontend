// Delivery for products bought online. One flat fee per order.
// Must match the backend setting in greenpal-backend/src/config/shipping.js,
// which is what Stripe actually charges. This copy is only for showing it.
export const SHIPPING = {
  fee: 50, // CAD, once per order
  label: "Same-day delivery via Canada Post",
};
