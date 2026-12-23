# yunsuenpai.com

[![Build and deploy](https://github.com/PaiYS/paiys.github.io/actions/workflows/jekyll.yml/badge.svg)](https://github.com/PaiYS/paiys.github.io/actions/workflows/jekyll.yml)

Personal website of Yun Suen Pai, HCI researcher, Senior Lecturer at the University of Auckland and director of the [Inclusive Reality Lab](https://inclusiverealitylab.org/).

Live at **https://yunsuenpai.com**

## What is on it

Everything lives on one interactive page, in light and dark mode:

- **Publications**: topic bubbles that filter the list, plus search, year and selected papers
- **Projects**: every project with its video and paper
- **People**: a network of co-authors
- **Places**: a map of the conferences where the papers were presented
- **News**, **CV** and an AI chat bubble (Botpress)

## Updating the content

The page is generated from these files. Edit them, push to `master`, and the graphs, map and lists update themselves.

| To change | Edit |
| --- | --- |
| Publications, topics, co-authors and map | `_bibliography/papers.bib` |
| Projects | add a file to `_projects/` |
| News | add a file to `_news/` |
| CV sections | `_data/cv.yml` |
| CV PDF | put it in `assets/pdf/` and set `cv_pdf` in `_pages/cv.md` |
| Intro, bio and address | `_pages/about.md` |
| Site title, description, contact note | `_config.yml` |
| Social links | the footer of `_layouts/home.html` |
| Links for search engines (`sameAs`) | `_includes/person.json` |

PDFs go in `assets/pdf/` and project images in `assets/img/`. For a faster page, also save a small WebP copy of a project image with the same name in `assets/home/thumbs/`. Without one, the original is used.

### Conferences on the map

The host city for each conference and year is listed under `EDITIONS` in `_plugins/home_data.rb`. When a paper is at a new conference or a new year, add its city there. Otherwise the paper is listed under "Location not confirmed". A city that has not been used before also needs its coordinates in the same file.

`ALIASES` in that file joins different spellings of a co-author's name, and `TOPICS` decides which bubbles a paper belongs to.

## How it fits together

| File | Purpose |
| --- | --- |
| `_plugins/home_data.rb` | Turns the content files into the data behind the page |
| `_layouts/home.html` | The homepage |
| `assets/home/style.css` | Colours for both themes (at the top) and all styling |
| `assets/home/app.js` | Bubbles, network, map, filters and the rest of the interactions |
| `_includes/chatbot.html` | Chat bubble for pages using the old theme layout (none at the moment). The homepage has its own copy in `_layouts/home.html` |
| `_layouts/redirect.html` | Sends old addresses such as `/publications/` to the right part of the homepage |
| `prototype/` | The design prototype, kept for reference. Not published |

## Running it locally

Needs Ruby 3.2 or newer and Bundler.

```bash
bundle install
bundle exec jekyll serve
```

Then open http://localhost:4000. Messages about `convert` or `mmdc` not being found can be ignored.

## Deployment

Pushing to `master` runs `.github/workflows/jekyll.yml`, which builds the site and publishes it to GitHub Pages.

## Credits

Built with [Jekyll](https://jekyllrb.com/) on top of the [al-folio](https://github.com/alshedivat/al-folio) theme by Maruan Al-Shedivat and contributors, released under the [MIT License](LICENSE). Theme documentation is in the al-folio repository. The graphs and map use [D3](https://d3js.org/).
