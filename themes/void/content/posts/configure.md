+++
title = "Configure the theme"
date = 2026-11-26
description = "The header, the homepage and the colours."

[taxonomies]
tags = ["guide"]
series = ["using void"]

[extra]
series_order = 6
related = ["posts/dots.md"]
+++

The settings of the theme go in the `[extra]` section of your `config.toml`. These are their
defaults.

```toml
[extra]
posts_section = "posts/_index.md"
nav = [
    { name = "series", url = "series" },
    { name = "tags", url = "tags" },
    { name = "about", url = "about" },
]
eyebrow = "notes"
author = ""
image = ""
search_page = ""
home_limit = 0
toc = false
```

| setting | use |
| --- | --- |
| `posts_section` | the section listed on the homepage |
| `nav` | the links of the header: a path of the site, or a full URL. A link takes its name in another language under the code of that language, as in `ko = "태그"` |
| `eyebrow` | the small label above the title of the homepage |
| `author` | the author of the notes that do not set `authors`. Left empty on a site served at `name.github.io`, it is `name` |
| `author_url` | where the author can be found. Left empty on such a site, it is `https://github.com/name` |
| `image` | the picture of link previews: a file of the site, or a full URL. Left empty, it is a card of the theme |
| `google_site_verification`, `naver_site_verification` | the codes the two search engines give to prove the site is yours |
| `search_page` | the page that searches, as `"search.md"`: with it, the homepage asks for words above its list |
| `home_limit` | how many notes the homepage lists before it sends to the section for the rest: `0` lists them all |
| `toc` | whether every note opens with the list of its headings |

The title and the description of the homepage are the `title` and the `description` of the site.
A note shows its own picture in previews when its front matter sets `image` under `[extra]`.

## Colours

Colours and sizes are custom properties, declared once at the top of `void.css`. The page is dark
or light as the system of the reader asks, and the disc at the end of the header switches to the
other one and remembers it. The colours below are the dark ones, and the light ones follow them
in the file.

```css
:root {
  --bg: #111;
  --fg: #d7d7d7;
  --ink: #f5f5f5;
  --muted: #a8a8a8;
  --accent: #b5cfbd;
  --width: 640px;
}
```

To change them, copy `themes/void/static/void.css` to `static/void.css` in your site and edit the
copy: Zola serves yours instead of the one of the theme.

How the dots themselves are drawn is told in [Two gradients](@/posts/dots.md). What Zola itself
can be asked for, from coloured code to a second language, is in the two notes that follow.
