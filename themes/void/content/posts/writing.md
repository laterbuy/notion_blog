+++
title = "Write a note"
date = 2026-11-22
updated = 2026-12-01
description = "The front matter of a note, from a bare title to its references."

[taxonomies]
tags = ["guide", "markdown"]
series = ["using void"]

[extra]
series_order = 2
related = ["posts/markdown/index.md"]
+++

A note is a Markdown file in `content/posts`. Its front matter needs a title and nothing else.

```toml
+++
title = "On distributed memory"
+++
```

A date puts the note in the list of the homepage, under its year, and `updated` adds the day it
last changed next to it. A description is printed under the title, and is what search engines
and link previews show. A note without one is described by its first words.

```toml
date = 2026-01-12
updated = 2026-02-03
description = "A note on convergent replicated states."
```

## Drafts

A note with `draft = true` is left out of the site until you remove the line. `zola serve --drafts`
shows it while you write.

## References

A source is a link. Write it where you rely on it, like any link that leaves the site.

```md
A commutative merge is one property of a state-based CRDT, as the
[comprehensive study](https://inria.hal.science/inria-00555588) of them and the
[paper that named them](https://inria.hal.science/inria-00609399) show.
```

That is all there is to write. The theme puts a number after each of these links, and lists
them under the note, in the order they come: here `[1]` and `[2]`. The address is what tells two
sources apart, so linking the first one again later gives `[1]` again. Nothing is numbered by
hand, and nothing has to be kept in step when the text moves.

In the list, a source goes by the text of its link. Give the link a title when the text is not a
name for it:

```md
the [comprehensive study](https://inria.hal.science/inria-00555588 "A comprehensive study of
Convergent and Commutative Replicated Data Types")
```

The front matter is only for what the text cannot say. An entry with the address of a link names
that source, which keeps a long title out of the sentence. An entry with another address, or
with no address, is a source the text does not link: it is listed after the others.

```toml
[[extra.references]]
title = "Shapiro et al., Conflict-free Replicated Data Types (2011)"
url = "https://inria.hal.science/inria-00609399"

[[extra.references]]
title = "A book that is not on the web"
```

[On distributed memory](@/posts/memory.md) cites two sources, one of them twice.

## Links to notes, links to elsewhere

| to | written | what happens |
| --- | --- | --- |
| another note | `[text](@/posts/other.md)` | Zola fails the build when the note is missing, and the other note counts yours as near under *see also* |
| a page elsewhere | `[text](https://example.org)` | a number after the link, and the page in the references under the note |

The path after `@/` starts at the content directory. That form is how Zola itself links pages,
and the only one it can check: use it for every note of the site rather than its address, which
nothing checks.

## See also

The list under *see also*, at the end of a note, is worked out by the theme: there is nothing to
write for it. It takes the notes that link to this one and the notes that share its tags, and
puts the nearest first. The next note tells how near is measured.

`related` is for the notes you want there whatever the theme finds. They are paths from the
content directory, they come first, and the theme fills what is left of the five places. This
note picks one.

```toml
[extra]
related = ["posts/markdown/index.md"]
```

Grouping notes is the subject of [the next note](@/posts/structure.md).
