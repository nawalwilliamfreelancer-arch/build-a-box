# Shopify Bundle Builder

A "build your own box" section: the customer picks N products from a collection, sees the price update as they go, and adds the whole box to the cart in one click.

Every item goes into the cart as a normal line, tagged with a shared `_bundle` property so you can see in the order which items were packed together. Properties that start with `_` are hidden from the customer at checkout.

## Setup

1. Copy `sections/bundle-builder.liquid`, `assets/bundle-builder.js` and `assets/bundle-builder.css`
2. Add the section to any page template in the theme editor
3. Pick a collection, set the box size (e.g. 3 or 6) and an optional discount label

## The discount

The section doesn't change prices by itself. Shopify only lets prices change at checkout through discounts or Functions. Two options that work well:

- **Automatic discount**: "Buy X get Y" or "Amount off products" with a minimum quantity of the box size, limited to the bundle collection
- **Discount code**: set `discount_code` in the section and the script sends the customer to `/discount/CODE?redirect=/cart` after adding to cart

The label you type in the section ("Save 15%") is only text, so keep it in sync with the real discount.

## Options

| Setting | |
|---|---|
| Collection | Products to choose from (first 50 available products are shown) |
| Box size | How many items make a full box |
| Allow repeats | Whether the customer can pick the same product twice |
| Discount code | Optional, applied after add to cart |

Products with several variants use their first available variant. If you need variant picking inside the box, use a collection of single-variant products for now.

## License

MIT
