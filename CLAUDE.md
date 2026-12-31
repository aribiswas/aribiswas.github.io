# CLAUDE.md

## Overview

This is a Jekyll-based personal blog and portfolio website for Ari Biswas, hosted on GitHub Pages. The site is called "Notes on AI, Robotics and Software Engineering". It uses a custom theme kept in this repo (no remote theme) and focuses on content related to artificial intelligence, robotics, reinforcement learning, and software engineering.

## Voice & style guideline

Write like a person, not like a publication. Use plain words. Vary sentence length aggressively.

1. **Cut throat-clearing and meta-commentary.**
   Skip sentences that announce what you’re about to explain (_"The easiest way to understand this is..."_) or tell the reader why an example is good (_"I like this example because..."_). Start directly with the example or fact.

2. **Break up symmetrical contrasts.**
   AI prose leans heavily on neat, balanced pairs (_"I expected X. I didn't expect Y."_ or _"It's not A, it's B."_). Keep one when it actually lands a point; rewrite the rest as plain statements.

3. **Delete paragraph wrap-up sentences.**
   If the last sentence of a paragraph just summarizes what the paragraph already showed, cut it. Let the concrete detail do the work.

4. **Vary paragraph openings and cadence.**
   Watch for repetitive connectors (_"So..."_, _"It also..."_, _"Then..."_) and paragraphs that all follow the exact same `[claim → explanation → takeaway]` rhythm. Mix short, blunt sentences with longer explanations.

5. **Use an analogy once, then drop it.**
   If a metaphor works (like _"editing the answer key"_), use it in one sharp spot. Repeating it across multiple sections makes the structure feel synthetic.

6. **Skip basic explanations for your target reader.**
   Over-explaining familiar concepts (_"deleting a failing test makes a problem look solved"_) makes prose feel padded. Assume your reader knows the basics and spend words on the non-obvious details instead.

7. **Prefer concrete specifics over abstract framing.**
   Replace filler transitions (_"There is also a less obvious problem"_) and vague qualifiers (_"crucial"_, _"significant"_) with the actual thing (_"Repeating the same 30 questions creates an overfitting risk"_ or _"+21 KB over a 10 KB budget"_).

## Development Commands

### Local Development

```bash
# Install dependencies
bundle install

# Serve the site locally with live reload
bundle exec jekyll serve

# Serve with drafts visible
bundle exec jekyll serve --drafts

# Build the site to _site/ directory
bundle exec jekyll build
```

## Architecture

### Site Structure

- `_config.yml` - Site metadata, plugins, analytics ID and defaults. It still holds unused Beautiful Jekyll settings (navbar and footer colors, share links, `post_search`)
- `_layouts/` - `base.html` (page shell), `home.html`, `post.html`, `page.html`
- `_includes/seo.html` - Page titles, descriptions, link previews and structured data
- `_includes/mermaid.html` - Unused; `post.html` loads Mermaid itself
- `_posts/` - Published posts, named `YYYY-MM-DD-title.markdown`
- `_drafts/` - Unpublished posts, shown only with `--drafts`
- `assets/css/site.css` - All styles, including light and dark colors
- `assets/js/loop.js` - Interactive feedback controller on the homepage
- `assets/js/post.js` - Contents sidebar for posts
- `assets/YYYY-MM-DD-title/` - Images and media for each post
- `index.html` - Homepage. Must stay `.html`, because `jekyll-paginate` ignores `index.markdown`
- `about.md`, `tags.html`, `404.html` - About, Topics and not-found pages
- `googledcfcec4841be4e20.html` - Google Search Console verification. Do not delete
- `_site/` - Generated output, excluded from git

### Content Organization

Front matter fields the theme reads:

- `layout: post`
- `title`, `subtitle` - Shown on the post and in the homepage list
- `excerpt` - Shown on the homepage if there is no subtitle, and used as the search description if there is no `seo_description`
- `seo_title` - Browser tab, search result and link-preview title. Falls back to `title`. Aim for under 60 characters
- `seo_description` - Search and link-preview description. Aim for under 160 characters. Also works on pages
- `tags` - Shown at the end of the post, linking to the Topics page (`/tags/`), which is deliberately not in the top menu
- `thumbnail-img` - Homepage image, cropped to 3:2. Also the link-preview image if there is no `share-img`
- `share-img` - Link-preview image, ideally 1200x630. Pages with neither image use `/assets/common/share.png`
- `gh-repo` - Adds a "Code on GitHub" link
- `ext-js` - URL of an extra script, such as MathJax
- `canonical_url` - Set to the original URL if the post was first published elsewhere, such as Substack. Also add `sitemap: false`
- `last_modified_at` - Optional modified date for structured data
- `date` - `YYYY-MM-DD HH:MM:SS -OFFSET`

### Theme

- Colors are CSS variables at the top of `site.css`, written as `light-dark(light, dark)`. The site follows the reader's system setting, so check both modes after a style change
- Fonts load from Google Fonts: Archivo (headings), STIX Two Text (body), JetBrains Mono (code)
- Posts with three or more `##` headings get a contents sidebar on wide screens. A hand-written `## Contents` list is hidden when the sidebar shows
- Google Analytics (G-KDT2BM43QG) loads only in production builds
- The homepage shows 5 posts per page
- There is no post search, share buttons or comments

### Jekyll Plugins

GitHub Pages only runs plugins it supports. Keep a single `plugins:` list in `_config.yml`, because a second one silently replaces the first.

- `jekyll-paginate` - Homepage pagination
- `jekyll-sitemap` - `/sitemap.xml`
- `jekyll-feed` - `/feed.xml`

`jekyll-seo-tag` is left out on purpose. `_includes/seo.html` replaces it, and using both would duplicate tags.

## Creating New Blog Posts

1. Create a new file in `_posts/` following the naming pattern: `YYYY-MM-DD-title.markdown`

2. Add front matter with required fields:

```yaml
---
layout: post
title: "Your Post Title"
subtitle: Optional subtitle
excerpt: Brief description for previews
seo_title: "SEO-optimized title"
seo_description: SEO description
tags: [tag1, tag2, tag3]
thumbnail-img: assets/YYYY-MM-DD-title/image.png
date: YYYY-MM-DD HH:MM:SS -0500
---
```

3. Create corresponding assets directory: `assets/YYYY-MM-DD-title/` for images, videos, and other media

4. Use markdown for content. The theme supports:
   - Box notes: `{: .box-note}` on line before text
   - Code blocks with syntax highlighting
   - Embedded videos: `<video>` tags with local paths
   - Math with MathJax: add `ext-js: "https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-mml-chtml.js"` to the front matter, then write `\\( ... \\)` inline or `\\[ ... \\]` for display
   - Diagrams: ` ```mermaid ` code blocks

5. Write alt text that describes what each image shows

## Important Notes

- The site is configured for timezone `America/Toronto`
- Permalink structure: `/:year-:month-:day-:title/`
- The `_site/` directory is generated and should not be edited directly
- When referencing assets in posts, use absolute paths from site root: `/assets/...`
- Markdown files in the repo root get published as pages. Add private notes to `exclude` in `_config.yml`, as with `progress.md`
- Keep existing post URLs, including the dates, so links do not break

## Deployment

This site is designed for GitHub Pages deployment. Changes pushed to the `main` branch are automatically built and deployed by GitHub Pages using the github-pages gem.
