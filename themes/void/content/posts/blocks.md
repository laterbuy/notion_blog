+++
title = "Code, alerts and contents"
date = 2026-11-27
description = "What a note can hold once the site turns a few switches of Zola on."

[taxonomies]
tags = ["guide", "markdown"]
series = ["using void"]

[extra]
series_order = 7
toc = true
+++

Zola can do more with Markdown than it does by default. Each of the blocks below is one line of
`config.toml` away, and the theme draws them all. This note opens with its contents because its
front matter asks for them.

## Coloured code

Name two themes, one for each scheme. The code follows the page: the system of the reader, or
the switch of the header.

```toml
[markdown.highlighting]
light_theme = "github-light"
dark_theme = "github-dark"
```

```rust
/// A counter that only grows, one slot for each replica.
#[derive(Clone, Default)]
struct GCounter {
    slots: Vec<u64>,
}

impl GCounter {
    fn merge(&mut self, other: &GCounter) {
        for (mine, theirs) in self.slots.iter_mut().zip(&other.slots) {
            *mine = (*mine).max(*theirs);
        }
    }
}
```

Lines are numbered when the block asks for it with `linenos`.

```python,linenos
def value(slots: list[int]) -> int:
    """The count is the sum of what every replica saw."""
    return sum(slots)
```

## Alerts

An alert is a quote that starts with its kind.

```toml
[markdown]
github_alerts = true
```

```md
> [!NOTE]
> Replicas may answer before they agree.
```

> [!NOTE]
> Replicas may answer before they agree.

> [!TIP]
> Keep the merge commutative, and the order of delivery stops mattering.

> [!IMPORTANT]
> A state that was merged is never taken back.

> [!WARNING]
> A clock is not a counter: two replicas can read the same time.

> [!CAUTION]
> Deleting a slot of a counter loses what its replica counted.

## Terms

A term on a line, then a colon and what it means.

```toml
[markdown]
definition_list = true
```

Replica
: A copy of the state that accepts writes on its own.

Merge
: What two replicas do to their states when they meet.

## Contents

The headings of a note are listed at its top, folded, when its front matter says `toc = true`
under `[extra]`. Set `toc = true` in the `[extra]` of `config.toml` to give every note its
contents.

### Links to a heading

With `insert_anchor_links`, each heading carries a link to itself. It shows as a `#` after the
heading, under the pointer.

```toml
[markdown]
insert_anchor_links = "right"
```

Languages, lists cut in pages and search are the subject of
[the last note](@/posts/site.md).
