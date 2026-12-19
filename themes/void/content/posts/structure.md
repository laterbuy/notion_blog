+++
title = "Series, tags and nearby notes"
date = 2026-11-23
description = "Three ways a note is tied to the others."

[taxonomies]
tags = ["guide"]
series = ["using void"]

[extra]
series_order = 3
+++

A list of titles says little about how notes relate. void shows three relations, and asks you to
maintain only two of them.

## Series

A series is an ordered run of notes. Name it in the taxonomies of each note and give the note
its place.

```toml
[taxonomies]
series = ["using void"]

[extra]
series_order = 3
```

The name of the series sits above the title with one square per note, the current one lit.
Under the note, the whole series is listed on a dotted line, with links to the previous and the
next note. You are reading the third of eight.

A note belongs to one series at most. The `series` link of the header lists them all.

## Tags

Tags cut across series. [Locality and coordination](@/posts/locality.md) and
[On distributed memory](@/posts/memory.md) are in the same series, but only the second is
tagged `memory`.

```toml
[taxonomies]
tags = ["crdt", "memory", "distributed"]
```

## See also

The last relation is the one you do not maintain. Under *see also*, a note lists up to five
others, each at the end of a line of dots: the shorter the line, the nearer the note. The notes
you picked with `related` come first. The theme finds the rest: a note is near when it links to
this one, or when it shares its tags, and a tag carried by few notes counts more than a tag
carried by many. The notes of the same series are left to the list of the series.

A link is recorded by Zola when a note points to another one with an internal link.

```md
Replicas that accept writes [on their own](@/posts/locality.md) diverge.
```

That line is in [The nature of convergence](@/posts/convergence.md). The two notes are in the
same series, so the list of the series already ties them. A link from elsewhere is what brings a
note in: this one links to four others, and each of them can now show it under *see also*.
The fourth is [What Markdown looks like](@/posts/markdown/index.md), which comes next.
