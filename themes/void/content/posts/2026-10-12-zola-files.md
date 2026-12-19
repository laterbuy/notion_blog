+++
title = "Files become pages"
description = "How Zola turns the files of a folder into the addresses of a site."
aliases = ["posts/files-become-pages"]

[taxonomies]
tags = ["zola"]
series = ["using Zola"]

[extra]
series_order = 1
+++

Zola has no database and no list of routes. The `content` folder is the site: each Markdown file
is a page, and its place in the folder is its address.

```
content/
├── about.md                  /about/
└── posts/
    ├── _index.md             /posts/
    ├── writing.md            /posts/writing/
    └── markdown/
        ├── index.md          /posts/markdown/
        └── replicas.svg      /posts/markdown/replicas.svg
```

## A page with its files

A page can be a folder. Name the Markdown file `index.md`, and whatever else is in the folder is
published beside the page. The text reaches these files by their name alone.

```md
![Three replicas exchanging their states](replicas.svg)
```

[What Markdown looks like](@/posts/markdown/index.md) is such a folder, and its figure is the
file next to it.

## The date in the name

A file whose name starts with a date takes that date, and loses it in its address. This note is
`2026-10-12-zola-files.md`. It has no `date` in its front matter, it is dated 12 October, and
its address ends in `/zola-files/`.

## Another address

Two keys of the front matter change where a page is published.

`slug`
: Replaces the name of the file. The folders above it still count.

`path`
: Replaces the whole address, folders included.

```toml
slug = "files"                 # /posts/files/
path = "guides/zola/files"     # /guides/zola/files/
```

## A page that moved {#aliases}

When a page changes address, the old one should keep working. `aliases` lists the addresses a
page used to have, and Zola writes at each of them a small page that sends the reader on.

```toml
aliases = ["posts/files-become-pages"]
```

This note declares that alias, so `/posts/files-become-pages/` on this site leads here.

## Not yet

`draft = true` keeps a page out of the site. `zola serve --drafts` and `zola build --drafts`
bring the drafts back, to read them before they are published.

Folders are more than containers: [the next note](@/posts/zola-sections.md) is about sections.
