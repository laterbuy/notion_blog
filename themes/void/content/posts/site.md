+++
title = "Languages, pages and search"
date = 2026-11-29
description = "A second language, lists cut in pages, a feed for each tag and a page that searches."

[taxonomies]
tags = ["guide"]
series = ["using void"]

[extra]
series_order = 8
+++

A site grows in three directions: more languages, more notes, more to look for. Each is a
feature of Zola that the theme follows.

## A second language

The theme is written in English, and it also speaks Korean. This site has both: the `ko` of the
header leads to [this note in Korean](@/posts/site.ko.md).

Declare the language in `config.toml`, with its taxonomies. They keep the names `tags` and
`series`.

```toml
default_language = "en"

[languages.ko]
title = "void"
description = "점으로 그린 노트용 Zola 테마."
generate_feeds = true
taxonomies = [
    { name = "tags" },
    { name = "series" },
]
```

A note in that language is a file beside the original, with the code before the extension.
The section of the notes needs its own file too.

```
content/posts/_index.md        content/posts/_index.ko.md
content/posts/writing.md       content/posts/writing.ko.md
```

The theme does the rest. The words it prints are in the language of the page, the header links
each page to its translations, and search engines are told which page is which. A link of the
header takes its name in a language under the code of that language:

```toml
nav = [
    { name = "tags", url = "tags", ko = "태그" },
]
```

A language the theme does not know reads its English words.

## Lists cut in pages

By default every list is whole. To cut the list of a section, give its `_index.md` a size:

```toml
+++
title = "notes"
sort_by = "date"
paginate_by = 6
+++
```

The lists of a taxonomy are cut where the taxonomy is declared. On this site, a tag lists five
notes at a time, and the tag `guide` has more than that.

```toml
taxonomies = [
    { name = "tags", paginate_by = 5 },
]
```

The homepage lists another section than its own, so Zola cannot cut it. `home_limit`, in the
`[extra]` of `config.toml`, keeps it to the latest notes and adds a link to the section, where
the rest is. The homepage of this site does that.

## A feed for each tag

`feed = true` on a taxonomy gives each of its terms a feed, linked at the bottom of its page.

```toml
taxonomies = [
    { name = "tags", feed = true },
]
```

## Search

Zola writes an index of the notes, and the page that reads it is a template of the theme.

```toml
build_search_index = true

[search]
index_format = "fuse_json"
```

Create the page, as `content/search.md`, and link it from the header.

```toml
+++
title = "search"
template = "search.html"
+++
```

With `search_page = "search.md"` in the `[extra]` of `config.toml`, the homepage also asks for
words, above its list, and hands them to that page.

A note is found when it holds every word you type, anywhere in a word. That is what finds a
Korean noun under its particle. [Try it](@/search.md).

Once the index exists, the page of a tag and the page of a series get a field too. It looks in
the notes of that tag or series only, on whichever page of the list it is. The lists of all the
tags and of all the series have a field that narrows the list as you type.

### Keeping search light

The index holds the text of every note. On this site that is nineteen notes in 9 kB once
compressed, about half a kilobyte for a short note. It is fetched once, when the reader first
comes to a search field, and not at all by the pages that have none. Typing then searches what
is already there: no request is made, and no service is paid.

When the notes become many or long, cut the index rather than the search. Zola can keep the
beginning of each note only, and the description beside it.

```toml
[search]
index_format = "fuse_json"
include_description = true
truncate_content_length = 2000
```

A word that only comes late in a long note is then no longer found. Words of the title and of
the description always are.

A second language has its own index. Set `build_search_index = true` under `[languages.ko]`, and
create `content/search.ko.md`.
