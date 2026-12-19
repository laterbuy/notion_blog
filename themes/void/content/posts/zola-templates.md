+++
title = "A note is a template"
date = 2026-10-16
description = "Since Zola 0.23 the text of a page can compute: read the configuration, load a file, resize a picture."

[taxonomies]
tags = ["zola"]
series = ["using Zola"]

[extra]
series_order = 5
+++

Since version 0.23, Zola runs each Markdown file through its template engine, Tera, before
reading it as Markdown. What is between two pairs of braces is computed, and the result is put
in the text.

## Reading the site

```
{% raw %}This site is called {{ config.title }}, and this page is written in `{{ lang }}`.{% endraw %}
```

This site is called {{ config.title }}, and this page is written in `{{ lang }}`.

The functions of Zola work too. `get_url` gives the address of a page or of a file, in the
language asked for.

```
{% raw %}[the notes]({{ get_url(path="@/posts/_index.md") }}){% endraw %}
```

Here are [the notes]({{ get_url(path="@/posts/_index.md") }}).

## Loading a file

`load_data` reads a TOML, JSON, YAML, CSV or BibTeX file and hands its content over. The line
below reads the `theme.toml` of this theme, so it cannot go out of date.

```
{% raw %}{% set theme = load_data(path="theme.toml") %}
void needs Zola {{ theme.min_version }} or later.{% endraw %}
```

{% set theme = load_data(path="theme.toml") %}
void needs Zola {{ theme.min_version }} or later.

## Resizing a picture

`resize_image` makes a smaller copy of a picture when the site is built, and returns its address
and its size. The original stays as it is.

```
{% raw %}{% set small = resize_image(path="screenshot.png", width=640, op="fit_width") %}
![The homepage of void]({{ small.url }}){% endraw %}
```

{% set small = resize_image(path="screenshot.png", width=640, op="fit_width") %}
![The homepage of void]({{ small.url }})

The picture above is {{ small.width }} pixels wide, made from one of {{ small.orig_width }}.
Zola keeps the copies in `static/processed_images`, named after what was asked, and makes each
of them once.

## When braces are only braces

The price is that braces now mean something. A page that shows template code, or math full of
braces, fails to build. There are two ways out.

Wrap the lines in a raw block, as every example of this note is in its source:

```
{{ "{% raw %}" }}{% raw %}{{ config.title }}{% endraw %}{{ "{% endraw %}" }}
```

Or turn templating off for the files that do not need it, in `config.toml`:

```toml
skip_content_templating = ["posts/math/**/*.md"]
```

> [!NOTE]
> What depends on the whole site is not there yet when a page is computed. The content of
> other pages, the table of contents and the links between pages are empty at that point.

The last note is about [getting the site out](@/posts/zola-publish.md).
