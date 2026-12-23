// Days each ad stayed live, one product, read from the public ad library on 6 December 2026.
// Check: 60 ads, 7 past 60 days (talking head 3, cash-on-delivery 2, price anchor 1, testimonial 1).
export const LINE = 60; // days: an ad still paid for after this is one worth studying
export const SCALE_MAX = 420;
export const TICKS = [1, 7, 30, 60, 120, 240, 400];
export const PHONE_TICKS = [7, 60, 240]; // the ones that still fit on a narrow strip

export const STYLES = [
  { name: 'Talking head demo', days: [405, 171, 169, 58, 52, 40, 26, 24, 24, 2] },
  { name: 'Cash-on-delivery banner', days: [232, 185, 39, 26, 21, 18, 11, 4, 2, 1] },
  { name: 'Price anchor', days: [336, 55, 49, 37, 24, 23, 21, 10, 4, 2, 1] },
  { name: 'Customer testimonial', days: [104, 5, 2, 2, 1] },
  { name: 'Myth against fact', days: [53, 14] },
  { name: 'Product still', days: [49, 36, 36, 36, 15, 15, 15, 2, 1, 1] },
  { name: 'Carousel or catalogue', days: [19, 11, 9, 5, 5, 4, 4, 3, 3, 3, 2, 1] },
];
