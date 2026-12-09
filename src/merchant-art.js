import merchant00 from "./art-data/merchant-00.js";
import merchant01 from "./art-data/merchant-01.js";

export const MERCHANT_PORTRAIT_BASE64 = merchant00 + merchant01;
export const MERCHANT_PORTRAIT_DATA_URI = "data:image/webp;base64," + MERCHANT_PORTRAIT_BASE64;
