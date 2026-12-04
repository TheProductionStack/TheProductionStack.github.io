# The Production Stack: a Jekyll blog for GitHub Pages

A multi-page technical blog with a landing page, blog index with topic filters, about page, newsletter page, author pages, search, light/dark themes, syntax highlighting with copy buttons, table of contents, RSS, and SEO tags.

## Pages

| Page | File |
| --- | --- |
| Home (landing) | `index.html` |
| Blog (filterable grid of articles) | `blog.html` |
| AI News (briefings) | `news.html` |
| About | `about.html` |
| Subscribe | `subscribe.html` |
| Archive and Topics | `archive.html`, `tags.html` |
| Author pages | `_authors/<id>.md` |

## Deploy

1. Push this folder's contents to your repo's `main` branch.
2. Set `url` and `baseurl` in `_config.yml`.
3. In the repo go to **Settings → Pages**, choose **Deploy from a branch**, then `main` and `/ (root)`.

## Newsletter setup

The Subscribe page and the signup band shown above the footer on every page read the `subscribe` block in `_config.yml`. Until you fill it in, visitors see an RSS button instead of a form.

**Kit (recommended).** In Kit, create a form (Grow → Landing Pages & Forms → Form), open it, choose **Embed**, then the **HTML** tab. Find the `<form action="...">` URL in that code and paste it below. Kit's email input is named `email_address`:

```yaml
subscribe:
  form_action: "https://app.kit.com/forms/1234567/subscriptions"   # use the URL from YOUR embed code
  email_field: "email_address"
  hidden_fields: {}
  embed_url: ""
```

**Option A: HTML form (best look, fully styled by this theme).** Create an account with a provider, find its "embed" or "form" settings, and copy the form's action URL into `form_action`. Set `email_field` to the input name the provider expects and add any required hidden fields. For example, Buttondown's embed form looks like this (check it against the code your own dashboard shows):

```yaml
subscribe:
  form_action: "https://buttondown.com/api/emails/embed-subscribe/YOUR-USERNAME"
  email_field: "email"
  hidden_fields: { embed: "1" }
```

**Option B: hosted form in an iframe.** If the provider only gives you an embeddable page (Substack, beehiiv, and others do), put its URL in `embed_url` and leave `form_action` empty.

Always confirm the provider's current free-plan limits on its pricing page before committing, as several providers changed them in 2026.

## Customizing

| What | Where |
| --- | --- |
| Landing page headline | `hero` block in `_config.yml` |
| Colors and fonts | variables at the top of `assets/css/style.css` |
| Navigation, footer | `_layouts/default.html` |
| Post cards | `_includes/card.html` |
| Featured post | add `featured: true` to a post's front matter (otherwise the newest post is used) |

## AI News

News briefings are normal posts with one extra line in the front matter:

```yaml
category: news
```

They appear on the News page, the home page "AI news" section, and a separate feed at `/feed/news.xml`. They stay out of the Blog page grid. Copy `_drafts/news-brief-template.md` into `_posts/` (rename it to `YYYY-MM-DD-title.md`) to start a new briefing. Optional news fields:

```yaml
updated: 2026-12-04 15:30:00 +0000   # shows "Updated ..." in the post header
sources:                             # shows a Sources list at the end
  - title: "Original announcement"
    url: "https://example.com/announcement"
```

## Authors

Each post shows the author's name and job title (`role`) under the headline. Clicking the author opens `/authors/<id>/`, which shows their photo, role, one-line `byline`, bio, links, and every article and news briefing they wrote. Edit these in `_data/authors.yml`.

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
