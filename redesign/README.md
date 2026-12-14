# Homepage redesign prototype

A new nginx.org homepage as static files. They have moved into the build tree.

It is a prototype. The site build does not use it yet.
`../CLAUDE.md` describes the page and its rules. `INTEGRATION.md` describes how to add it to the build.

## Files

- `home/index.html`, `css/home.css`, `js/home.js`: the page.
- `img/hexagons.svg`: hero background.
- `img/logo.png`: header logo, the old site logo from repo history.

This folder now holds only these notes.

## How this was imported

The files came as one archive, `nginx-org-redesign.tar.gz`, unpacked at the repo root:

```sh
git clone https://github.com/nginx/nginx.org.git
cd nginx.org
git checkout -b homepage-redesign
tar -xzf /path/to/nginx-org-redesign.tar.gz
git status            # expect only: CLAUDE.md and redesign/, both new
git add CLAUDE.md redesign
git commit -m "Added homepage redesign prototype."
```

The archive adds files only. It changes no existing file.
