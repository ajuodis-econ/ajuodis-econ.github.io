# ajuodis-econ.github.io

Personal website of Artūras Juodis, built with [Quarto](https://quarto.org) on
[Marvin Schmitt's template](https://github.com/marvinschmitt/quarto-website-template),
with a layout modelled on [mello.github.io](https://mello.github.io).

## Publish

1. Create a public GitHub repository named `ajuodis-econ.github.io` (under the ajuodis-econ account) and push these files to `main`.
2. In the repository, go to **Settings → Pages** and set **Source** to **GitHub Actions**.
3. Every push to `main` renders the site and publishes it at https://ajuodis.github.io (takes about a minute).

To preview locally: install Quarto, then run `quarto preview` in this folder.

## Where things live

| What | File |
|---|---|
| Name, title, photo, icon links (sidebar on every page) | `_profile-sidebar.qmd` |
| Home page: intro, highlights, working papers, 5 most recent publications | `index.qmd` |
| Research page: all paper lists | `research.qmd` |
| Working papers / work in progress / publications / other | `papers/*.yml` |
| How a paper entry looks | `_paper.ejs` |
| Colours, fonts, spacing | `html/styles.scss` |
| Navbar, footer, site settings | `_quarto.yml` |
| Service and CV pages | `service.qmd`, `cv.qmd` |

## Common edits

- **Photo:** replace `img/profile.jpg` with another square photo (same file name).
- **Add a paper:** copy an entry in the right `papers/*.yml` file. Add `abstract: "..."` to show an Abstract toggle; `authors`, `year` and `journal` together add a Cite (BibTeX) toggle.
- **CV PDF:** replace `files/juodis_cv.pdf` with the new version (same file name).

## Colour schemes

All colours are set in the block at the top of `html/styles.scss`. Copy one row into those four lines:

| Scheme | `$accent` | `$navbar-bg` | `$navbar-fg` | `$tint` |
|---|---|---|---|---|
| A. UvA red | `#BC0031` | `#BC0031` | `#FFFFFF` | `#faf2f4` |
| B. Navy (current) | `#1F4E79` | `#1F3A5F` | `#FFFFFF` | `#eef3f8` |
| C. Forest green (closest to Mello) | `#00693E` | `#00693E` | `#FFFFFF` | `#eef6f1` |
| D. Charcoal bar + UvA red accents | `#BC0031` | `#2B2B2B` | `#FFFFFF` | `#faf2f4` |
| E. Minimal white bar + navy | `#1F4E79` | `#FFFFFF` | `#222222` | `#f2f5f9` |
| F. Teal (Marvin Schmitt's default) | `#1A7F86` | `#1A7F86` | `#FFFFFF` | `#edf6f7` |

## Co-author network

The Co-authors section at the bottom of the Research page is built automatically from the `coauthors` field of every entry in `papers/working.yml`, `papers/wip.yml` and `papers/publications.yml`. Write names the same way each time (for example always `V. Sarafidis`) so the same person isn't counted twice. The chart is drawn by `html/coauthors.js` using D3 (`html/d3.min.js`, bundled so the site doesn't depend on an outside server).
