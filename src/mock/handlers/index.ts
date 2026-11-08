import { http, passthrough } from "msw";
import { userHandlers } from "./user.handlers";
import { cartsHandlers } from "./carts.handler";
import { productHandlers } from "./product.handlers";

export const handlers = [
  ...userHandlers,
  ...cartsHandlers,
  ...productHandlers,

  http.get("https://api.dicebear.com/*", () => passthrough()),
  http.get("https://images.unsplash.com/*", () => passthrough()),
];
