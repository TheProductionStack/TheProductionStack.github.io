# Signal & Source: a Jekyll blog for GitHub Pages

A fast, dependency-free blog with search, dark mode, tags, archive, RSS, SEO tags, syntax highlighting, and optional comments.

## Deploy in five steps

1. Create a GitHub repo. For a personal site name it `YOUR-USERNAME.github.io`; any other name makes a project site.
2. Upload everything in this folder to the repo's `main` branch.
3. Open `_config.yml` and set `title`, `description`, `author`, `social`, and `url`.
   For a project site (repo not named `USERNAME.github.io`) also set `baseurl: "/repo-name"`.
4. In the repo go to **Settings → Pages**, choose **Deploy from a branch**, pick `main` and `/ (root)`, then save.
5. Wait a minute, then visit `https://YOUR-USERNAME.github.io`.

## Write a post

Add `_posts/YYYY-MM-DD-title.md` with this front matter:

```yaml
---
title: My post
description: One sentence summary.
tags: [topic]
---
```

## Preview locally (optional)

```bash
bundle install
bundle exec jekyll serve --livereload
```

## Customize

| What | Where |
| --- | --- |
| Colors, fonts, spacing | `assets/css/style.css` (variables at the top) |
| Navigation and footer | `_layouts/default.html` |
| Comments | Fill in `giscus` in `_config.yml` after setting up [giscus](https://giscus.app) |
| Custom domain | Add a `CNAME` file containing your domain |

## Front matter reference

```yaml
---
layout: post                     # optional: set automatically for posts
title: Post title
description: One-sentence summary (home page, search, link previews)
date: 2026-12-01 09:00:00 +0000  # optional: the filename date is used otherwise
author: your-name                # key from _data/authors.yml (defaults to default_author)
tags: [topic-one, topic-two]
image: /assets/images/posts/cover.png   # optional cover and social card
image_alt: What the cover shows         # optional
---
```

## Authors

Each post ends with an author card (photo and bio). Clicking it opens `/authors/<id>/`, which lists all of that author's articles.

To add an author:

1. Add an entry to `_data/authors.yml` (copy the `your-name` block and change the key).
2. Create `_authors/<id>.md` containing `author_id: <id>` and `title: Full Name` (copy `_authors/your-name.md`).
3. Put a square photo in `assets/images/` and point `avatar:` at it.
4. Set `author: <id>` in that author's posts.

To rename yourself, change the key in `authors.yml`, rename the file in `_authors/`, update `author_id` inside it, and update `default_author` in `_config.yml`.
