# The new nginx.org homepage

This guide is for people and for coding agents.
It covers what changed, how to run the site, and how to update the homepage.

Agents: also read `CLAUDE.md`. It has the full details and the rules from the site owner.

## What changed

The homepage has a new design. The other pages are unchanged.

- **Layout.** From top to bottom: announcement bar, header, a hero with install commands,
  config examples, links to features in the docs, download table, news, other projects, footer.
- **Install tabs.** One-line install, Debian / Ubuntu, RHEL / Fedora, macOS, Docker, Kubernetes,
  Source, and NGINX Plus (a paid product). Each command has a Copy button.
- **Light and dark theme.** The page follows the system setting.
  A sun and moon switch in the header changes it, and the browser remembers the choice.
- **News.** The latest 8 items. Releases and blog posts are mixed,
  with `Security` and `Blog` labels.
- **Simple code.** One HTML file, one CSS file, one small JS file. No libraries, no frameworks.
  Without JavaScript, the page still works: all tabs show at once.
- **No hand-typed release data.** The build fills in the versions, news, and banner
  from the XML files the team already edits. A release updates the homepage by itself.

Files:

| File | What it is |
|---|---|
| `home/index.html` | The page. Plain HTML with a few markers that the build fills in. |
| `css/home.css` | All styles. |
| `js/home.js` | Theme switch, tabs, Copy buttons. |
| `img/logo.svg`, `img/hexagons.svg` | Logo and the faint background in the hero. |
| `xsls/home.xsls` | Turns the news and banner XML into HTML for the page. |

## Run the site

### 1. Get the code

```sh
git clone -b homepage-redesign https://github.com/nshadrin/nginx.org.git
cd nginx.org
```

### 2. Install the build tools

You need `make`, `xsltproc`, `xmllint`, `rsync`, and Perl with the `Parse::RecDescent` module.

| System | Command |
|---|---|
| Fedora, RHEL | `sudo dnf install make libxslt libxml2 rsync perl-Parse-RecDescent` |
| Debian, Ubuntu | `sudo apt install make xsltproc libxml2-utils rsync libparse-recdescent-perl` |
| macOS | `xsltproc` and `xmllint` come with the system. Then: `cpan Parse::RecDescent` |

On RHEL, `perl-Parse-RecDescent` may need the EPEL repository.
If your system has no package for it, use `cpan Parse::RecDescent`.

### 3. Build

```sh
make
```

This writes the site to `libxslt/`. It takes a few seconds.
The build also creates `xml/*/docs/dirindex.xml` and `varindex.xml`. Do not commit them.

### 4. Open it in a browser

Copy the site into one folder, in the same layout as production, and serve it:

```sh
rsync -a --delete libxslt/ text/ img binary/favicon.ico ../nginx.org-preview/
python3 -m http.server -d ../nginx.org-preview 5080
```

Then open http://localhost:5080/.
After a change, run `make` and the `rsync` line again, then reload the page.

Python's server offers files with no extension, such as `en/CHANGES`, as a download.
The real site shows them as text.

### Or: run it with Docker

```sh
docker compose up --build --watch
```

Then open http://localhost:8001/.
It rebuilds when you save a change in `xml/`, `xsls/`, `css/`, `js/`, `home/`, or `img/`.
This setup was not tested with the new homepage.
If you ran `make gzip`, delete the `gzip/` folder first: the container would serve it instead of new builds.

## Update the homepage

Most updates are edits to XML files. The build copies the data into the homepage.
Do not type versions or news into `home/index.html`.

### A new release

Add the version at the top of its list in `xml/versions.xml`:

```xml
<download tag="mainline" changes="">

<item ver="1.31.12" />
<item ver="1.31.11" />
```

The homepage picks up the newest mainline and stable versions:
in the hero, the Source tab, and the download table.

For a new stable branch, for example 1.32, also set `changes="1.32"` on the stable list,
and make sure `text/en/CHANGES-1.32` exists. The homepage links to it.

Then add a news item for the release (next section).

### A news item

Add an `<event>` at the top of `xml/index.xml`, newest first:

```xml
<event date="2026-12-20" tag="security">
<para>
<link doc="en/download.xml">nginx-1.31.12</link>
mainline version has been released,
with a fix for the
<link doc="en/security_advisories.xml">buffer overflow</link>
in the resolver (CVE-2026-150001).
</para>
</event>
```

- `tag="security"`: use it for every release that fixes a vulnerability, njs too.
  The homepage shows a `Security` label.
- No `tag`: a normal release or announcement.
- The item also appears on `news.html`, the year page, and the RSS feed, as before.

### A blog post

Blog posts appear on the homepage only. They do not appear on `news.html` or in RSS.

```xml
<event date="2026-12-18" tag="blog"
       url="https://blog.nginx.org/blog/your-post-address">
<para>
The title of the blog post
</para>
</event>
```

The whole title becomes a link to `url`.
To mention two posts in one item, leave out `url` and put links in the text:
`<link url="https://blog.nginx.org/blog/...">Post title</link>`.

### The banner

Edit the text in `xml/banner.xml`.
Every page shows it: in the announcement bar on the homepage, and at the top of the inner pages.
To hide it, leave nothing between `<banner>` and `</banner>`.
The homepage then drops the announcement bar.

### A new year

On the first news item of a new year, add the year in two places:

- `xml/index.xml`: `<year href="2027.html" year="2027" />` at the top of `<years>`.
- `GNUmakefile`: `2027` at the end of `YEARS`.

### Page text and layout

Edit `home/index.html`, `css/home.css`, or `js/home.js` directly.

- Keep links relative, for example `en/docs/`, not `https://nginx.org/en/docs/`.
  Staging serves the site under a `/<commit>/` prefix.
  Links to `https://nginx.org/download/` stay absolute: those files are not in this repo.
- The markers `@MAINLINE@`, `@STABLE@`, `@STABLE_BRANCH@`, `@BANNER@`, and `@NEWS@`
  mark where the build puts data. Do not write them anywhere else, not even in a comment.
- Keep it simple: plain HTML, no libraries, native elements such as radio buttons and `<details>`.
  `CLAUDE.md` lists the rules from the site owner.

### Check before you commit

- `make` finishes without errors. It checks every XML file against its schema.
- In the browser: light and dark theme, every tab, the Copy buttons, a 390px wide window,
  and the page with JavaScript turned off.

### Commit, staging, and production

- XML lines stay under 70 characters, 80 at most. Each sentence starts on a new line.
- After a change in `xsls/`, commit the regenerated file in `xslt/` too.
- Commit subjects are short and in the past tense, for example `Updated nginx.org banner.`
- **Staging:** every push to a branch of `nginx/nginx.org` builds a preview at
  `https://staging.nginx.org/<commit sha>`. Previews are deleted after 30 days.
  A push to a fork, such as `nshadrin/nginx.org`, does not make a preview.
- **Production:** a manual run of the "Deploy nginx.org" workflow on `main`.
  It publishes the staging build of that commit. Only listed people can run it.

## Status

This branch is in review. Before it goes live:

- The site has not been checked on staging yet.
- Only Chromium was tested. Firefox and Safari were not.
- The install commands and config examples need a review by the nginx team.

`CLAUDE.md` has the full list under "Open items" and "Not verified".
