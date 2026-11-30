---
layout: page
title: About
permalink: /about/
---
{% assign a = site.data.authors[site.default_author] %}
Hi, I'm {{ a.name }}. {{ a.bio }}

This blog is where I write up what I learn: how things work, what went wrong, and what I'd do differently. Posts are short on theory and long on working examples.

[Read all my articles]({{ '/authors/' | append: site.default_author | append: '/' | relative_url }}), find me on [GitHub](https://github.com/{{ a.github }}), or write to [{{ a.email }}](mailto:{{ a.email }}). The [RSS feed]({{ '/feed.xml' | relative_url }}) works with any feed reader.
