# Amasha Samarakoon: Portfolio

A personal portfolio site built with React, TypeScript and Tailwind CSS. All the content comes from one file: `src/data/portfolio.json`.

## Start

```bash
npm install
npm run dev          # opens on http://localhost:5173
npm run build        # checks types, then builds into dist/
npm run lint
npm test             # first time only: npx playwright install chromium
```

## Change the content

1. Open `src/data/portfolio.json` and change what you need.
2. Run `npm test`. It tells you if the file has a mistake or if an image is missing.
3. Publish:

   ```bash
   git add -A
   git commit -m "Update portfolio"
   git push
   ```

   Vercel builds the site again by itself.

| To do this | Do this in `portfolio.json` |
|---|---|
| Hide something | `"visible": false` |
| Change the order | Move the item up or down in its list |
| Add a picture | Put it in `public/`, then write its path, such as `"/uploads/me.jpg"` |
| Add a CV | Put the PDF in `public/uploads/`, then set `profile.cv` to its path |
| Add a certificate link | Set `credentialUrl` and `credentialId` |

Some tests check exact content, such as how many projects there are. If you change that content on purpose, change the number in `tests/site.spec.ts` too.

## Put it on Vercel

1. Push this folder to GitHub.
2. In Vercel, choose **Add New Project** and pick the repository. The settings are already in `vercel.json`.

## Contact form

The form opens the visitor's email app. It does not send messages by itself.

## Folders

```
src/data/portfolio.json   all the content
src/types, src/utils      the shape of the content, and checks for mistakes
src/sections              the parts of the page
src/components, src/hooks shared pieces
public/                   pictures and PDFs
tests/                    Playwright tests
```
