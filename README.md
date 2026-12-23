# yunsuenpai.com

[![Build and deploy](https://github.com/PaiYS/paiys.github.io/actions/workflows/jekyll.yml/badge.svg)](https://github.com/PaiYS/paiys.github.io/actions/workflows/jekyll.yml)

Personal website of Yun Suen Pai, HCI researcher, Senior Lecturer at the University of Auckland and director of the [Inclusive Reality Lab](https://inclusiverealitylab.org/).

Live at **https://yunsuenpai.com**

![The homepage in light mode](.github/images/home-light.png)

## What is on it

Everything lives on one interactive page, in light and dark mode.

### Reality to virtuality

The portrait slides from a photo to a virtual avatar. The world changes first, the face last.

![Dragging the slider from the photo to the avatar](.github/images/portrait.gif)

### Publications

Pick topic bubbles to filter the papers, and combine them to narrow things down. There is also search, a year filter and selected papers.

![Picking the Haptics bubble, then adding Emotion and Empathy](.github/images/topics.gif)

### People

A network of co-authors. Pick someone to see the papers written together and who else they worked with, or drag the circles around.

![Picking co-authors in the network and dragging a circle](.github/images/people.gif)

### Places

A map of where the papers were presented. Drag it to spin the world, pick a city to see its papers, or press "Follow the papers" for a tour in order. The house marks where I work, in Auckland, New Zealand. On phones, cities close together share a pin with a double ring: tap it to zoom in, or pinch the map.

![Spinning the world map and picking the house on New Zealand](.github/images/places.gif)

### Bambi

The resident corgi. She accepts pats and treats, and complains when ignored.

![Bambi asking for food, being patted and chasing treats](.github/images/bambi.gif)

### And the rest

Projects with their videos and papers, news, the full CV and an AI chat bubble (Botpress). It all works in dark mode and on phones.

![The map in dark mode](.github/images/places-dark.png)

![Topics, people and places on a phone](.github/images/mobile.png)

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
| Portrait and avatar | `portrait.webp` and `avatar.webp` in `assets/home/thumbs/`. Keep them square, with the face in the same spot |
| What Bambi says | `SAYS` in `assets/home/app.js` |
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
| `.github/images/` | Pictures for this README. Not published |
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
