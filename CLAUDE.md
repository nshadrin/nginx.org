# nginx.org website: notes for Claude Code

This branch adds a homepage redesign. Its files are in the build tree (see below),
but the build does not use them yet. The live site is unchanged.

## Start here

- Build the new homepage: `make homepage`. It writes `libxslt/index.html` from `home/index.html`.
  Preview it with Docker (below). Do not leave a `gzip/` folder behind: the dev image would serve it.
- Build the existing site: `make`. Output goes to `libxslt/`. README.md lists the tools.
- Run the existing site locally: `docker compose up --build --watch`, then open http://localhost:8001/.
- Next task: wire the prototype into the build. The plan is in `redesign/INTEGRATION.md`.

## How the existing site works

| Path | What it is |
|---|---|
| `xml/` | Page content. 378 XML files, mostly docs. English and Russian are built (`LANGS = en ru`). |
| `xml/homepage.xml` | The old homepage. No longer built. To be removed (step 7). |
| `xml/versions.xml` | Release list. Drives the download page and release signing. |
| `xml/index.xml` | News. Drives `news.html`, the year archives, RSS, and the homepage news (with blog posts). |
| `xml/banner.xml`, `xml/menu.xml` | Banner text and the side menu, shared by every page. |
| `xsls/` | Page templates in XSLScript. `body`, `style`, and `menu` hold the shared layout. |
| `xslt/` | Generated from `xsls/` by `tools/xslscript.pl`. Committed. Do not edit by hand. |
| `dtd/` | Schemas. The build validates every XML file with `xmllint --valid`. |
| `css/`, `js/`, `img/` | Styles, scripts, images. `css/*.css` and `js/*.js` are copied to `libxslt/`. |
| `text/`, `binary/` | CHANGES files, license, keys, favicon. Copied as they are. |
| `GNUmakefile` | The whole build. `xml/<lang>/GNUmakefile` lists the pages of each language. |

Build flow: `xsls` to `xslt` (Perl, needs Parse::RecDescent), then `xsltproc` writes HTML to `libxslt/`.
`make gzip` makes compressed copies in `gzip/`. `make copy` collects the site for deploy.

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
| `img/logo.png` | Header logo. The 2014–2024 site logo (`binary/nginx.png`), restored from repo history (commit `dcf1feb8`). |
| `redesign/INTEGRATION.md` | Options and steps for adding the page to the build. |
| `redesign/README.md` | What this folder is and how it was imported. |

Page order: announcement bar, header, hero with install tabs, config examples,
feature links, download table, news, other projects, footer.

How it works:

- Tabs are radio buttons. `js/home.js` shows the panel whose `id` equals the radio `value`.
- The theme switch is two radio buttons with sun and moon icons. The choice is saved in `localStorage`.
- Colors are CSS variables that use `light-dark()`. The switch sets `color-scheme` on `:root`.
- `img/hexagons.svg` picks its colors with `prefers-color-scheme`. Chromium passes the page theme to it.
- `js/home.js` loads in the head without `defer`, so a saved theme applies before the first paint.
- Without JavaScript: all panels show, the theme follows the system, and the copy buttons and theme switch stay hidden.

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

## Data filled in by the build

`home/index.html` holds markers instead of release data:
`@MAINLINE@`, `@STABLE@`, `@STABLE_BRANCH@`, `@BANNER@`, `@NEWS@`.
The `$(OUT)/index.html` rule in `GNUmakefile` fills them:
versions from `xml/versions.xml`, news and banner from `xml/index.xml` and `xml/banner.xml`
through `xsls/home.xsls`. An empty banner removes the announcement block.

- Write a marker only where data goes. Never in a comment: the build fills every copy.
- News labels: `<event tag="security">` or `<event tag="blog">` in `xml/index.xml`.
  Tag every release that fixes a vulnerability.
- Blog post: an event with `tag="blog"`, `url="<post address>"`, and the post title as its only `<para>`.
  Blog events show on the homepage only: news.html, the year archives, and RSS skip them.
- The removed hand-written news items show the target markup: `home/index.html` at commit `6be50192`.

## Not verified

- The install script at `https://get.nginx.org/nginx.sh` could not be opened. The page does not say which systems it supports.
- Config examples and package commands were written for the prototype. They are not from nginx.org.
- The 51 feature links were copied from `https://nginx.org/en/` but not click-tested.
- NGINX Plus wording, the Kubernetes tab text, and the project descriptions need a review.
- Only Chromium was tested. Firefox and Safari were not.
- `light-dark()` needs a browser from 2024 or later. Older ones fall back to black on white.

## Check before you finish a change

- Open the page in light and in dark theme, and use the theme switch both ways.
- Click every install tab and config tab. Use both kinds of Copy button.
- Check a 390px wide window. There must be no sideways scroll.
- Turn JavaScript off and reload. The page must still read well.
- Reload after choosing a theme. The choice must stay.
