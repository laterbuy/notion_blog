+++
title = "Code, line by line"
date = 2026-10-15
description = "What can follow the language of a code block: numbers, marked lines, hidden lines, a name."

[taxonomies]
tags = ["zola", "markdown"]
series = ["using Zola"]

[extra]
series_order = 4
+++

A code block names its language after the three backticks. Zola reads more than the language
there: options follow it, separated by commas.

Colours come from the site. Without `[markdown.highlighting]` in `config.toml` the blocks below
would be plain. [Code, alerts and contents](@/posts/blocks.md) shows how to turn it on.

## Numbered lines

`linenos` numbers the lines. `linenostart` says where the count begins, for an excerpt.

````md
```rust,linenos,linenostart=20
````

```rust,linenos,linenostart=20
impl GCounter {
    fn merge(&mut self, other: &GCounter) {
        for (mine, theirs) in self.slots.iter_mut().zip(&other.slots) {
            *mine = (*mine).max(*theirs);
        }
    }
}
```

## Marked lines

`hl_lines` marks lines: single ones and ranges, separated by spaces. The lines are counted from
the first of the block, whatever `linenostart` says.

````md
```rust,hl_lines=3-5
````

```rust,hl_lines=3-5
impl GCounter {
    fn merge(&mut self, other: &GCounter) {
        for (mine, theirs) in self.slots.iter_mut().zip(&other.slots) {
            *mine = (*mine).max(*theirs);
        }
    }
}
```

## Hidden lines

`hide_lines` leaves lines out of the page. The file stays whole, and can still be compiled or
tested as it is.

````md
```rust,hide_lines=1-2
````

```rust,hide_lines=1-2
use std::cmp::max;

fn merge(a: u64, b: u64) -> u64 {
    max(a, b)
}
```

## A name

Anything else after the language is kept on the block as a `data-` attribute. The theme prints
`name` above the code.

````md
```rust,name=counter.rs
````

```rust,name=counter.rs
struct GCounter {
    slots: Vec<u64>,
}
```

A note can hold more than text and code: [it can compute](@/posts/zola-templates.md).
