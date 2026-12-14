# Adding the new homepage to the site build

Analysis from 2026-12-01, repo at commit 87b9765. Day counts are rough estimates.
The build was read but not run.

## Recommendation

Keep the page as plain HTML.
Add one small build step that fills in versions, news, and the banner from the XML files the team already edits.
This is option 2 below.

## What the page needs to fit in

- Release data: 23 version strings and 8 news items are typed in by hand.
  A release on 2026-11-23 made the prototype stale once already.
- Links: done. 99 of the 107 `https://nginx.org/...` links are now relative, so staging previews work.
  The 8 links to `/download/` files stay absolute: those files are not in this repo.
- CSS: put it in `css/`. The `css` make target copies `css/*.css` to `libxslt/css/`.
- SVG: put it in `img/`. `img/*.svg` is already in the gzip list.
- JS: there is no rule for it. Add a folder, a copy rule, and a line in the `do_gzip` list.
- Logo: resolved. The page uses `img/logo.png`, the old site logo restored from repo history.
  The existing `img/nginx_logo.svg` and `img/nginx_logo_dark.svg` are not touched.
- Local dev: `docker-compose.yml` watches `xml/`, `xsls/`, and `css/` only. Add any new folder.
- Theme: the switch works on the homepage only. Inner pages follow the system theme.

## Options for the index page

| Option | Convert | Regular upkeep |
|---|---|---|
| 1. Static page, edited by hand or agent | 0.5 to 1 day | Every release: edit versions, news, and banner twice (XML and HTML). About 50 extra edits a year. It can drift. |
| 2. Static page plus a small fill-in step | 1 to 2 days | None for versions and banner. Blog items and "Security" tags stay manual, or need two new attributes in `xml/index.xml`. |
| 3. Full XML and XSLT, as now | 4 to 6 days | None for releases. Layout changes need XSLScript, which few people know. |
| 4. New template engine or site generator | 3 to 5 days | A new tool to keep working in CI, Docker, and local dev. |

How often things change, from one year of history: news 34 times, versions 18, banner 7, homepage once.

## Steps for option 2

1. Done: the page is in the build tree as `home/index.html`, `css/home.css`, `js/home.js`, `img/hexagons.svg`.
   Its own asset paths are relative to the site root.
2. Done: asset paths and 99 nginx.org links are relative. The 8 `/download/` links stay absolute.
3. Done: markers in `home/index.html` show where data goes.
   - `@MAINLINE@` (11 places) and `@STABLE@` (8): the Source tab, the hero line, the download table.
   - `@STABLE_BRANCH@` (2): the stable CHANGES link, for example `1.30`. It is `@STABLE@` without its last part.
   - `@BANNER@`: the text inside the announcement `<aside>`.
   - `@NEWS@`: the `<li>` items inside `<ul class="news">`.
   - Each marker appears only where data goes, not in comments, so a plain `sed` is safe.
   - The hand-written news items and banner text were removed. For the target markup
     (`<li>`, `<time>`, tags, `<details>` for CVE lists), see `home/index.html` at commit `6be50192`.
4. In `GNUmakefile`, replace the `$(OUT)/index.html` rule:
   - Versions: `xsltproc --stringparam VERSION mainline xslt/version.xslt xml/versions.xml` prints mainline.
     Use `VERSION stable` for stable. The parameter is needed: its default, `development`,
     matches no tag in `xml/versions.xml`, so the `dev` target as written prints nothing.
   - Stable branch: strip the last part of the stable version, or read `changes` from the stable `<download>`.
   - News: a short new template that prints the latest events from `xml/index.xml` as list items.
   - Banner: the text of `xml/banner.xml`, with `<link url>` turned into `<a href>`.
     If the banner is empty, drop the whole `<aside>`.
   - Fill the markers with `sed`.
5. Add the JS copy rule and the gzip line.
6. Decide how blog posts and the `Security` tag get into the news list.
   Simplest: add optional `tag` and `url` attributes to `<event>` in `dtd/news.dtd`.
7. Keep `xml/homepage.xml` until the new page is live, then remove it and its rule.
8. Check a staging preview. Every push builds one.

No new tools are needed. `make`, `sed`, and `xsltproc` are already required.

## Inner pages

- Re-skin (recommended): change the shared layout templates `xsls/body.xsls`, `xsls/style.xsls`,
  `xsls/menu.xsls` (about 250 lines) and the CSS. Every page gets the new header, footer, and theme.
  About 1 to 2 weeks. No content changes. No added upkeep.
- Convert content to Markdown: months of work. It would lose the directive and variable indexes,
  `dir.map`, and the "translation is outdated" check. Not recommended.

## Tools considered

- Bash and `sed`: good for option 2. About 30 lines in the makefile.
- Python: CI has it (`make genapi` uses it). The Docker builds do not, so it adds a dependency.
- Hugo, Jekyll, Eleventy: more than this site needs.

## Not known

- What serves the S3 bucket in production.
- Whether the build passes with these changes. `xsltproc` was not available when this was written.
