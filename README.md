# Xu Zi Xuan — Portfolio

Personal portfolio of Xu Zi Xuan, a Media, Arts & Design student at Singapore Polytechnic specialising in Experience & Product Design.

A static site with no frameworks and no dependencies. It is a redesign of the original Figma Site and keeps its content, projects and links.

## Pages
- `index.html`: Home
- `work.html`: Work, shown as an "exhibition in four rooms" (UI/UX & Experience · Product & 3D · Graphic Design & Branding · Photography), with an Index view
- `work/<project>.html`: one page per project. Nudge Nudge and Hello Kitty x PUMA embed their live sites.
- `about.html`, `contact.html`, `404.html`

## Editing
The pages are generated from `build.mjs`, which holds all the copy and project data. Edit it, then run:

```bash
node build.mjs
```

Styles are in `assets/css/site.css` and interactions in `assets/js/site.js`.

## Hosting
GitHub Pages: Settings → Pages → Deploy from branch → `main` / root.
