export const apiConfig = {
  usesFixtures: process.env.NEXT_PUBLIC_USE_FIXTURES !== "false",
  sessionPath: process.env.NEXT_PUBLIC_SESSION_PATH ?? "REPLACE_ME",
  finalPricePath: process.env.NEXT_PUBLIC_FINAL_PRICE_PATH ?? "REPLACE_ME",
  shippingEstimatePath: process.env.NEXT_PUBLIC_SHIPPING_ESTIMATE_PATH ?? "REPLACE_ME",
  artworkUploadPath: process.env.NEXT_PUBLIC_ARTWORK_UPLOAD_PATH ?? "REPLACE_ME",
  addToCartPath: process.env.NEXT_PUBLIC_ADD_TO_CART_PATH ?? "REPLACE_ME",
};
