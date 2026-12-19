+++
title = "Links that are checked"
date = 2026-10-14
description = "Links between pages, links to a heading, and how Zola finds the broken ones."

[taxonomies]
tags = ["zola"]
series = ["using Zola"]

[extra]
series_order = 3
+++

A link written as an address breaks the day the address changes, and nobody is told. Zola has a
form of link it can follow at build time.

## To a page

Start the link with `@/` and give the path of the file from the `content` folder.

```md
[Files become pages](@/posts/2026-10-12-zola-files.md)
```

It becomes [Files become pages](@/posts/2026-10-12-zola-files.md), at the address the page has
today. Rename the file without fixing the link, and the build stops and names the link.

## To a heading

Each heading gets an id made from its text: this one is `to-a-heading`. Two headings with the
same text in one page get `example` and `example-1`.

Add the id after `#` to link to a heading. Zola checks that the heading exists.

```md
[what an alias is](@/posts/2026-10-12-zola-files.md#aliases)
```

That is a link to [what an alias is](@/posts/2026-10-12-zola-files.md#aliases).

The id of that heading is not made from its text, which is "A page that moved". It was given by
hand, so that the text can change without breaking the links.

```md
## A page that moved {#aliases}
```

## Checking

`zola build` fails on a broken link to a page or a heading of the site. Links that leave the
site are checked by another command, because it has to fetch each of them.

```sh
zola check
zola check --skip-external-links
```

Sites that refuse robots or answer slowly can be passed over.

```toml
[link_checker]
skip_prefixes = ["https://www.linkedin.com/"]
skip_anchor_prefixes = ["https://github.com/"]
external_level = "warn"
```

## Links that leave

Three settings of `[markdown]` decide how links to other sites are written.

| setting | effect |
| --- | --- |
| `external_links_target_blank` | they open in a new tab |
| `external_links_no_follow` | search engines are told not to follow them |
| `external_links_no_referrer` | the other site is not told where the reader comes from |

Code deserves a note of its own: [it comes next](@/posts/zola-code.md).
