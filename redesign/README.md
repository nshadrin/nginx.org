# Homepage redesign prototype

A new nginx.org homepage as static files. Open `index.html` in a browser to see it.

It is a prototype. The site build does not use it yet.
`../CLAUDE.md` describes the page and its rules. `INTEGRATION.md` describes how to add it to the build.

## Files

- `index.html`, `style.css`, `script.js`: the page.
- `hexagons.svg`: hero background.
- `nginx_logo.svg`: header logo, from Wikimedia Commons (`File:Nginx_logo.svg`).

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
