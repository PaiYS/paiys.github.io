# Website redesign prototype

A separate redesign of yunsuenpai.com. It does not change any file of the live Jekyll site.

**Before you push:** this folder is not in the `exclude` list of `_config.yml`, so committing and pushing it would publish it at `yunsuenpai.com/prototype/`.

## View it

Run this from the root of the repo, so the PDFs resolve:

```bash
python3 -m http.server 8778
```

Then open <http://127.0.0.1:8778/prototype/>. It needs an internet connection for the fonts, D3, the map outline, the videos and the chatbot.

## Files

| File | Purpose |
|------|---------|
| `index.html` | Page structure |
| `style.css` | Styling. All colours for both themes are at the top |
| `app.js` | Interactions |
| `data.js` | Generated from the site content. Do not edit by hand |
| `build_data.rb` | Generates `data.js` from the bib, CV, news, projects and about page |
| `thumbs/` | Small WebP copies of the images in `assets/img` |

## Update the data

```bash
ruby prototype/build_data.rb
```

A new image without a file in `thumbs/` falls back to the full size original.

## Things to check in `build_data.rb`

- `EDITIONS`: the host city of each conference and year.
- `ALIASES`: names that are spelled in different ways in the bibliography and are treated as one person.
- `TOPICS`: the keywords that put a paper in a topic bubble.
