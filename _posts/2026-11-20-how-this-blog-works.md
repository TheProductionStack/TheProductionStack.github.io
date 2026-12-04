---
layout: post
title: How this blog works, and how to write your first post
date: 2026-11-20 09:00:00 +0000
author: your-name
description: A short tour of the folder layout, front matter, code blocks, and the features that come built in.
tags: [meta, jekyll]
---
This site is a [Jekyll](https://jekyllrb.com) blog that GitHub Pages builds for you. You write Markdown, push to GitHub, and the site updates a minute later. There is nothing to install unless you want to preview posts on your own machine.

## Writing a post

Create a file in `_posts/` named `YYYY-MM-DD-your-title.md`. Start it with front matter:

```yaml
---
layout: post
title: Your post title
description: One sentence shown on the home page, in search, and in link previews.
date: 2026-12-01 09:00:00 +0000
author: armstrong-asenavi            # a key from _data/authors.yml
tags: [python, performance]
image: /assets/images/posts/my-cover.png   # optional cover and social card
image_alt: Short description of the cover   # optional
---
```

Everything below the second `---` is regular Markdown. Posts dated in the future stay hidden until that date.

## Code blocks

Fenced blocks get syntax highlighting, a language label, and a copy button. Name the language after the opening fence:

```python
from functools import lru_cache

@lru_cache(maxsize=None)
def fib(n: int) -> int:
    return n if n < 2 else fib(n - 1) + fib(n - 2)

print(fib(40))  # returns instantly thanks to caching
```

Inline code such as `bundle exec jekyll serve` is styled too.

## What's built in

- **Search.** Press `/` anywhere to search titles, tags, and post text.
- **Light and dark themes.** The site opens in dark mode and remembers your choice if you switch.
- **Table of contents.** Posts with three or more headings get one beside the text.
- **Topics, archive, RSS, and sitemap.** The Blog page filters posts by topic, and everything is generated from your posts.
- **Author pages.** Every post links to its author's bio and a page listing all their articles.
- **Notes.** Add `{: .note}` under a paragraph to turn it into a callout.

Tip: use `<!--more-->` or the `description` field to control the summary shown on the home page.
{: .note}

## Previewing locally

```bash
bundle install
bundle exec jekyll serve --livereload
```

Open `http://localhost:4000` and the page reloads whenever you save.
