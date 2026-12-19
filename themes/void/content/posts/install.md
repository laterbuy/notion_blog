+++
title = "Install void"
date = 2026-11-21
description = "Add the theme to a Zola site and declare its two taxonomies."

[taxonomies]
tags = ["guide"]
series = ["using void"]

[extra]
series_order = 1
+++

For a new site, the shortest way is the
[starter](https://github.com/1eedaegon/zola-void-starter "zola-void-starter, a template repository"):
make a repository from it and you have this theme, two sample notes and a workflow that publishes
on GitHub Pages. The rest of this note is for a site that already exists.

void needs Zola 0.23 or later. Add it to your site as a submodule.

```sh
git submodule add https://github.com/1eedaegon/zola-theme-void themes/void
```

Select it in `config.toml`, turn the feed on and declare the taxonomies the theme lists. Declare
both, even if you never group notes into a series.

```toml
theme = "void"

generate_feeds = true
feed_filenames = ["atom.xml"]

taxonomies = [
    { name = "tags" },
    { name = "series" },
]
```

The homepage lists one section, newest note first. Create it as `content/posts/_index.md`.

```toml
+++
title = "notes"
sort_by = "date"
+++
```

That is all the theme asks for. The next note shows [what goes in a note](@/posts/writing.md).
