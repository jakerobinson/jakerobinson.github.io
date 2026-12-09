# Geek After Five

This is the source for [geekafterfive.com](https://geekafterfive.com). GitHub Pages serves the generated files at the root of `master`. The custom domain is set in `CNAME`.

## Edit and preview

The essay Markdown and bio are in `_blog`. Shared styles and client-side code are in `assets`. Use Node.js 20 or newer.

```sh
npm --prefix _blog install
npm --prefix _blog run build
python3 -m http.server 3000 --directory _blog/dist
```

Open `http://localhost:3000` to preview. New posts use the same filename and front matter format as the existing files. The `date` field determines the permalink date and posting order.

## Publish

Run `npm --prefix _blog run build -- --publish`, review the generated changes, and commit them along with the source edits. When retiring a post, remove its source file and generated page in the same commit.
