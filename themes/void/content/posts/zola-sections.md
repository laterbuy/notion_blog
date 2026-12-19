+++
title = "Sections put pages in order"
date = 2026-10-13
description = "What the _index.md of a folder decides: the order of its pages, and how they are listed."

[taxonomies]
tags = ["zola"]
series = ["using Zola"]

[extra]
series_order = 2
+++

A folder of `content` is a section, and the file `_index.md` in it speaks for the section. It
has a front matter like a page, and it can have a text. Without that file the folder still
holds pages, but nothing lists them.

```toml
+++
title = "notes"
sort_by = "date"
paginate_by = 6
+++
```

That is the `_index.md` of the notes of this site.

## Order

`sort_by` says how the pages of the section are ordered.

| value | order |
| --- | --- |
| `date` | newest first |
| `update_date` | the same, counting the `updated` of a page |
| `title` | by title, numbers and accents sorted as a reader expects |
| `weight` | by the `weight` of each page, lightest first |
| `slug` | by the address |
| `none` | no order, the default |

> [!WARNING]
> A page that lacks what its section sorts by is left out of the site. With `sort_by = "date"`,
> a page without a date is not published, and Zola says so when it builds.

`weight` is the order to use when no date makes sense, as in a manual.

```toml
+++
title = "Installation"
weight = 10
+++
```

## Cut in pages

`paginate_by` cuts the list of a section in pages of that many. Zola writes the first at the
address of the section and the others under `page/2/`, `page/3/`. `paginate_reversed = true`
turns the order around.

## A section inside a section

Sections nest, and each lists its own pages only. `transparent = true` hands the pages of a
section to its parent, which is how notes filed by year still make one list.

```
content/posts/
├── _index.md             sort_by = "date"
├── 2025/
│   ├── _index.md         transparent = true
│   └── a-note.md
└── 2026/
    ├── _index.md         transparent = true
    └── another-note.md
```

## A section with no page of its own

Some folders only group pages. `render = false` writes no page for the section, and
`redirect_to` sends whoever lands on it somewhere else.

```toml
+++
redirect_to = "docs/install"
+++
```

Pages point to each other more often than their folders tell:
[the next note](@/posts/zola-links.md) is about links.
