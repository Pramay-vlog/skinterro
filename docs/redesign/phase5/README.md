# Phase 5 — Collection and search results

- `sections/sk-collection.liquid` on all 6 collection templates (banner and old collection section switched off; FAQs kept).
  Breadcrumb, title ("All products" for /collections/all; the browser title is unchanged), category chips (empty collections hidden),
  toolbar with count, Filter and Sort, product grid (2 / 3 / 4 columns), "Load more" (a normal link without JavaScript),
  and "Pair it with" when a collection has fewer than 4 products (every category has 1 today).
- `snippets/sk-facets.liquid` + `sk-active-filters.liquid` + `assets/sk-facets.js`: bottom sheet on phones, side panel on desktop;
  filters re-render in place (Section Rendering API), URL updates, Back works, result count is announced to screen readers.
- `sections/sk-search-results.liquid` on `templates/search.json`: search box, same toolbar, product cards, pages/articles list,
  empty state with up to 5 popular searches and product suggestions.

Tested at 390 and 1440: price filter (3 of 5 under Rs 400), chip removal, sort by price, browser Back, no console errors,
no horizontal scroll. "Load more" could not be exercised on real data (largest collection has 5 products, page size 12).

Mobile Lighthouse (preview link): collection Accessibility 92 (the remaining flag is the old FAQ heading colour), SEO 100, CLS 0;
search Accessibility 95. Performance 50–54, the same third-party limits as Phase 4.
Filters available today: Availability and Price only (admin item D7).
