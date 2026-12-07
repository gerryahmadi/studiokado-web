// English dictionary: the source of truth for the dictionary's shape.
// Every other locale must provide exactly these keys (checked by the `satisfies Dictionary` in its index.ts).
import about from "./about.json";
import brief from "./brief.json";
import account from "./account.json";
import careers from "./careers.json";
import cart from "./cart.json";
import checkout from "./checkout.json";
import common from "./common.json";
import corporate from "./corporate.json";
import corporateCategories from "./corporate-categories.json";
import hamper from "./hamper.json";
import home from "./home.json";
import inquiry from "./inquiry.json";
import legal from "./legal.json";
import { privacy, terms } from "./legal-documents";
import merch from "./merch.json";
import product from "./product.json";
import returns from "./returns.json";
import shipping from "./shipping.json";
import shop from "./shop.json";
import tracking from "./tracking.json";
import vendor from "./vendor.json";

const dictionary = {
  common,
  home,
  corporate,
  corporateCategories,
  brief,
  inquiry,
  tracking,
  shop,
  product,
  cart,
  checkout,
  hamper,
  about,
  vendor,
  shipping,
  returns,
  careers,
  merch,
  account,
  legal: {
    terms: { ...legal.terms, html: terms },
    privacy: { ...legal.privacy, html: privacy },
  },
};

export type Dictionary = typeof dictionary;

export default dictionary;
