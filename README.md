# Forma — Assignment 5: Online Shopping Cart

A responsive React storefront built with Vite. Global cart state and all cart actions are managed through `CartContext` and `cartReducer`.

## Get started

```sh
npm install
npm run dev
```

## Features

- Browse eight products and filter by category.
- Add, remove, and update cart item quantities.
- Apply `SAVE10`, `SAVE20`, or `WELCOME50` to receive the corresponding subtotal discount.
- Review subtotal, coupon discount, 18% GST on the discounted subtotal, and grand total.
- Run the focused reducer tests with `npm test`.

## Production build

```sh
npm run build
npm run preview
```

The project includes [Netlify](./netlify.toml) and [Vercel](./vercel.json) configuration for deployment.
