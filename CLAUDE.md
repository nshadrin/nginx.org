# nginx.org website: notes for Claude Code

This branch replaces the homepage with a new design.
The new page is plain HTML. The build fills in release data from the XML files.
The other pages are unchanged.

## Start here

- Build the site: `make`. Output goes to `libxslt/`. README.md lists the tools.
- Build only the homepage: `make homepage`. It writes `libxslt/index.html` from `home/index.html`.
- Run the site locally: `docker compose up --build --watch`, then open http://localhost:8001/.
  Do not leave a `gzip/` folder behind: the dev image would serve it instead of `libxslt/`.
- `HOMEPAGE.md`: the guide for other devs. Keep it in step when the homepage build or update steps change.
- Next task: check a staging preview (see "Open items").

## How the site works

| Path | What it is |
|---|---|
| `xml/` | Page content. 378 XML files, mostly docs. English and Russian are built (`LANGS = en ru`). |
| `xml/versions.xml` | Release list. Drives the download page, release signing, and homepage versions. |
| `xml/index.xml` | News. Drives `news.html`, the year archives, RSS, and the homepage news (with blog posts). |
| `xml/banner.xml`, `xml/menu.xml` | Banner text and the side menu. Every page shows the banner, the homepage too. |
| `xsls/` | Page templates in XSLScript. `body`, `style`, and `menu` hold the shared layout. |
| `xslt/` | Generated from `xsls/` by `tools/xslscript.pl`. Committed. Do not edit by hand. |
| `dtd/` | Schemas. The build validates every XML file with `xmllint --valid`. |
| `home/` | The homepage template, `home/index.html`. |
| `css/`, `js/`, `img/` | Styles, scripts, images. `css/*.css` and `js/*.js` are copied to `libxslt/`. |
| `text/`, `binary/` | CHANGES files, license, keys, favicon. Copied as they are. |
| `GNUmakefile` | The whole build. `xml/<lang>/GNUmakefile` lists the pages of each language. |

Build flow: `xsls` to `xslt` (Perl, needs Parse::RecDescent), then `xsltproc` writes HTML to `libxslt/`.
`make gzip` makes compressed copies in `gzip/`. `make copy` collects the site for deploy.
The build also writes `xml/*/docs/dirindex.xml` and `varindex.xml`. They are not in `.gitignore`. Do not commit them.

Deploy (`.github/workflows/build.yml`, shared workflow in `nginxinc/docs-actions`):

- Every push to any branch of `nginx/nginx.org` builds a preview at `https://staging.nginx.org/<commit sha>`.
- Production is a manual workflow run on `main`. It copies that preview. Only listed users can run it.
- Both live in an S3 bucket. Previews are deleted after 30 days.
- Previews are served under a `/<sha>/` prefix, so pages should use relative links.
  In `home/index.html`, links to `https://nginx.org/download/` stay absolute: those files are not in the repo.

Repo rules, from README.md:

- XML lines stay under 70 characters, 80 at most. Each sentence starts on a new line.
- Bump `rev=""` in an XML file when its content changes.
- After changing `xsls/`, regenerate `xslt/` and commit it (see "Regenerated" commits).
- Commit subject: 67 characters at most, in the style of existing commits. Example: `Improved GNUMakefile explanation.`
- Review fixes go into the same commit. PRs are rebased and merged.

## The new homepage

| File | What it is |
|---|---|
| `home/index.html` | The whole page. Plain HTML with data markers, about 610 lines. |
| `css/home.css` | All styles, about 710 lines. Sections are marked with comments. |
| `js/home.js` | Theme switch, tabs, copy buttons. About 90 lines. |
| `img/hexagons.svg` | Faint hexagon background for the hero. Holds its own light and dark colors. |
| `img/logo.svg` | Header logo, from the prototype (`redesign/nginx_logo.svg` in commit `d78f8161`). See "Logo license" below. |
| `xsls/home.xsls` | Prints the news items and the banner text for the page. |

`img/nginx_logo.svg` and `img/nginx_logo_dark.svg` are a different logo, used by the inner pages. Keep both.

Logo license, checked on 2026-12-14 at https://commons.wikimedia.org/wiki/File:Nginx_logo.svg:

- `img/logo.svg` is the same file as the current version on Commons (uploaded 2017-03-11, SHA-1 `a0faa1759255a66bc425eec81a71633058f1dc83`, 1520 bytes).
- Commons marks it `{{PD-ineligible}}`: public domain, because it is too simple for copyright. No attribution is required.
- Commons gives the author as Igor Sysoev and the source as https://nginx.org/.
- Public domain is about copyright only. "nginx" is still a trademark. This is the project's own site, so that is fine here.

Page order: announcement bar, header, hero with install tabs, config examples,
feature links, download table, news, other projects, footer.

How it works:

- Tabs are radio buttons. `js/home.js` shows the panel whose `id` equals the radio `value`.
- The theme switch is two radio buttons with sun and moon icons. The choice is saved in `localStorage`.
- Colors are CSS variables that use `light-dark()`. The switch sets `color-scheme` on `:root`.
- `img/hexagons.svg` picks its colors with `prefers-color-scheme`. Chromium passes the page theme to it.
- `js/home.js` loads in the head without `defer`, so a saved theme applies before the first paint.
- Without JavaScript: all panels show, the theme follows the system, and the copy buttons and theme switch stay hidden.
- The theme switch is on the homepage only. Inner pages follow the system theme.

## How the build fills in the homepage

`home/index.html` holds markers instead of release data.
The `$(OUT)/index.html` rule in `GNUmakefile` fills them with `sed`.

| Marker | Where | Filled from |
|---|---|---|
| `@MAINLINE@` | Source tab, hero line, download table | `xsltproc --stringparam VERSION mainline xslt/version.xslt xml/versions.xml` |
| `@STABLE@` | Hero line, download table | The same, with `VERSION stable` |
| `@STABLE_BRANCH@` | Stable CHANGES link, for example `1.30` | `@STABLE@` without its last part |
| `@BANNER@` | Inside the announcement `<aside>` | `xml/banner.xml` through `xslt/home.xslt` |
| `@NEWS@` | Inside `<ul class="news">` | The latest 8 events of `xml/index.xml` through `xslt/home.xslt` |

- Write a marker only where data goes. Never in a comment: the build fills every copy.
- An empty banner removes the whole announcement block.
- The build stops if a version comes out empty.
- `xslt/version.xslt` needs `VERSION`. Its default, `development`, matches no tag in `xml/versions.xml`.
  So `make dev` prints nothing. This was broken before the redesign.
- The number of news items is `COUNT` in `xsls/home.xsls`.

News items in `xml/index.xml`:

- `<event tag="security">` or `<event tag="blog">` gives a label on the homepage.
  Tag every release that fixes a vulnerability, njs too.
- `url="..."` on an event links its first paragraph. Use it for a blog post title.
- Blog post: an event with `tag="blog"`, `url="<post address>"`, and the post title as its only `<para>`.
  For two posts in one item, leave out `url` and use `<link url>` in the text.
- Blog events show on the homepage only. `xsls/news.xsls` and `xsls/rss.xsls` skip them,
  so news.html, the year archives, and RSS do not change.
- The prototype's hand-written news items show the intended markup, with `<details>` for CVE lists:
  `home/index.html` at commit `6be50192`.

## Why the page is built this way

Choices made on 2026-12-01. Upkeep counts come from one year of history:
news changed 34 times, versions 18, the banner 7, the homepage once.

- Chosen: plain HTML plus a small fill-in step in `GNUmakefile`. No new tools: `make`, `sed`, and `xsltproc` were already needed.
- Not chosen: a static page edited by hand. Every release would need the same edit in XML and HTML, about 50 extra edits a year, and the page would drift.
- Not chosen: the page in XML and XSLT like the other pages. Layout changes would need XSLScript, which few people know.
- Not chosen: a new template engine or site generator (Hugo, Jekyll, Eleventy). It is more than the site needs, and one more tool for CI, Docker, and local dev.
- Avoid Python in the build. CI has it, but the Docker builds do not.

## Next: inner pages

- Recommended: re-skin. Change the shared layout in `xsls/body.xsls`, `xsls/style.xsls`, and `xsls/menu.xsls`
  (about 250 lines) and the CSS. Every page gets the new header, footer, and theme. About 1 to 2 weeks. No content changes.
- Not recommended: converting the content to Markdown. It is months of work. It would lose the directive
  and variable indexes, `dir.map`, and the "translation is outdated" check.

## Rules from the site owner

These came from review of the prototype. Keep them unless told otherwise.

- Plain, well-structured HTML. One CSS file. One JS file with very simple functions.
- No libraries, no frameworks, no build step for the page itself.
- Prefer native HTML and CSS: radio buttons for tabs, `<details>` for folding.
- Simple English. Short sentences. Few words.
- The `<h1>` starts with `NGINX: `, because the logo is an image.
- Use `&nbsp;` in "reverse proxy", "API gateway", and "AI gateway".
- The "is also" sentence lists, in order: API gateway, AI gateway, content cache, TCP/UDP proxy, mail proxy.
- Header: no Russian language link. The theme switch is the sun and moon icons, far right.
- Install tabs, in order: One-line install, Debian / Ubuntu, RHEL / Fedora, macOS, Docker, Kubernetes, Source, NGINX Plus.
- No "Read the script" tab. The Kubernetes tab shows the full `https://kubernetes.nginx.org` link.
- The NGINX Plus tab must say clearly that it is a paid product.
- Command panels are dark text on light in the light theme.
- Features: grouped lists of links to docs. No descriptions.
- News: 6 to 8 items. Releases and blog posts are mixed, with `Security` and `Blog` tags.
- Other projects: one compact grid. Free and maintained projects only. No intro sentences, no icons.
- The hexagon background stays very faint and fades to nothing.

## Open items

- Check a staging preview: links, CSS, JS, and images under the `/<sha>/` prefix. Not done yet.
- The changes to `docker-compose.yml` and `tools/entrypoint.sh` were not tested. Docker was not available.
- Long CVE lists in news are not folded into `<details>` as in the prototype. News items show their full text.
- The homepage is English only. It is not decided what the Russian site links to.
- Not known: what serves the S3 bucket in production.

## Not verified

- The install script at `https://get.nginx.org/nginx.sh` could not be opened. The page does not say which systems it supports.
- Config examples and package commands were written for the prototype. They are not from nginx.org.
- The 51 feature links were copied from `https://nginx.org/en/` but not click-tested.
- NGINX Plus wording, the Kubernetes tab text, and the project descriptions need a review.
- Only Chromium was tested. Firefox and Safari were not.
- `light-dark()` needs a browser from 2024 or later. Older ones fall back to black on white.

## Check before you finish a change

- Run `make`. It must finish without errors.
- Open the page in light and in dark theme, and use the theme switch both ways.
- Click every install tab and config tab. Use both kinds of Copy button.
- Check a 390px wide window. There must be no sideways scroll.
- Turn JavaScript off and reload. The page must still read well.
- Reload after choosing a theme. The choice must stay.
