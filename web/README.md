# Shop website

Custom online shop that will feed orders into Zarivo. Needs Node 22.18 or newer.

```bash
npm install
npm test
npm run dev   # http://localhost:3000
```

- Shop name: `lib/shop.ts`. Products and prices: `lib/products.ts` (sample data).
- Orders are saved in `data/shop.db`. Host on a server with a permanent disk, and back that file up.
- Zarivo downloads orders with `GET /api/orders?after=<cursor>` and `Authorization: Bearer <SYNC_API_KEY>`. Put the key in `.env.local`.

Not done yet: online payment, product photos, stock, spam protection on checkout, and the download screen inside Zarivo.
