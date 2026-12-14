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
- JS: done. `js/*.js` has a copy rule and a line in the `do_gzip` list.
- Logo: resolved. The page uses `img/logo.png`, the old site logo restored from repo history.
  The existing `img/nginx_logo.svg` and `img/nginx_logo_dark.svg` are not touched.
- Local dev: done. `docker-compose.yml` also watches `js/`, `home/`, and `img/`.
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
4. Done: the `$(OUT)/index.html` rule in `GNUmakefile` builds the page from `home/index.html`.
   - Versions: `xslt/version.xslt` with `VERSION mainline` and `VERSION stable`.
     `@STABLE_BRANCH@` is the stable version without its last part.
   - News and banner: the new template `xsls/home.xsls` (generated: `xslt/home.xslt`).
     With `xml/index.xml` it prints the latest 6 events as `<li>` items.
     With `xml/banner.xml` it prints the banner text, links included.
   - `sed` fills the markers. An empty banner removes the whole `<aside>`.
5. Done: `GNUmakefile` copies `js/*.js` to `libxslt/js/` (`js` target, part of `all`) and gzips it.
   Local dev: `docker-compose.yml` also syncs `js/`, `home/`, and `img/`, and `tools/entrypoint.sh`
   rebuilds when `home/` changes.
6. Done: `<event>` in `dtd/news.dtd` has two optional attributes.
   - `tag="security"` or `tag="blog"` puts a label on the homepage item.
     35 security releases in `xml/index.xml` have `tag="security"` (they link to the advisories).
   - `url="..."` links the first paragraph of the item, for a blog post title.
   - Blog events show on the homepage only. `xsls/news.xsls` and `xsls/rss.xsls` skip them,
     so `news.html`, the year archives, and RSS are unchanged.
   - Four blog posts from the prototype were added to `xml/index.xml`.
   - The homepage shows the latest 8 events (`COUNT` in `xsls/home.xsls`).
   - Not done: the prototype folded long CVE lists into `<details>`. News items show their full text.
7. Done: the old homepage is removed.
   - `xml/homepage.xml`, and `xsls/projects.xsls` with `xslt/projects.xslt` (the `<topnews>` and `<projects>` templates).
   - Their entries in `dtd/content.dtd`, `xsls/article.xsls` (and `xslt/article.xslt`), and `GNUmakefile`.
   - `img/njs_icon.png`, `img/ingress_icon.png`, `img/gateway_fabric_icon.png`. Only the old homepage used them.
   - Kept: `img/nginx_logo.svg` and `img/nginx_logo_dark.svg`. Inner pages use them.
   - A clean build gives the same 325 files, byte for byte, as before the removal.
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
