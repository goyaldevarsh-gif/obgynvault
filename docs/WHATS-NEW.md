# What's new: app updates

Any pull request that readers will notice (new feature, figure, table, calculator, topic, or a fix) adds an entry at the **top of
`APP_UPDATES` in `src/data/appUpdates.ts`**, in the same pull request. It then shows on What's new → App updates under its day, and on the Home bell.

- `date`: the India date it goes live. `id`: new and unique; never change an old one (it tracks what each reader has seen).
- `tag`: `feature`, `content` (figures, tables, text), `improved` or `fixed`.
- `title` / `body`: short and plain, for a doctor using the app. No PR numbers, file names or admin-only changes.
- `where`: how to get there, e.g. `Menu › Calculators`. `to`: the link.
- `places`: exact spots when topics changed: `at('topic-slug', 'section-id', 'Figure: what it shows')`. Each opens that section.
- Clinical content that nobody has checked yet ends with "Not yet verified."

Several small changes on one day to one kind of thing: add `places` to that day's entry instead of a new entry.
Guideline changes go in `WATCH_FEED` in `src/data/watch.ts` instead (see GUIDELINE-WATCH.md).
`npx vitest run src/__tests__/appUpdates.test.ts` checks the links, sections and topic counts.
