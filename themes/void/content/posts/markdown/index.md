+++
title = "What Markdown looks like"
date = 2026-11-24
description = "Every element a note can hold, as the theme draws it."

[taxonomies]
tags = ["guide", "markdown"]
series = ["using void"]

[extra]
series_order = 4
+++

Text is set in the sans-serif font of the system, everything around it in its monospace font. A
paragraph can hold **strong** and *emphasised* words, `inline code`, a
[link](https://www.getzola.org) and a footnote.[^fonts]

## Lists

- A list item
- Another one, long enough to wrap onto a second line so that the indentation of the text under
  the marker can be seen
  - A nested item
  - And its sibling

1. An ordered item
2. A second one
3. A third one

## Quotes

> The question is not whether replicas diverge, but whether they can always come back together.

## Code

```rust
/// Merges two counters that only grow.
fn merge(a: u64, b: u64) -> u64 {
    a.max(b)
}
```

## Tables

| property | meaning |
| --- | --- |
| commutative | the order of two merges does not matter |
| associative | the grouping of merges does not matter |
| idempotent | merging the same state twice changes nothing |

## Figures

An image alone in its paragraph is laid on a grid of dots, between two corner marks.

![Three replicas exchanging their states until they agree](replicas.svg)

An equation on its own gets the same field. [Math](@/posts/math.md) has more of them.

<math display="block"><mrow><mrow><mspace/><mi>Attention</mi></mrow><mo>&ApplyFunction;</mo><mrow><mo stretchy="false">(</mo><mi>Q</mi><mo>,</mo><mi>K</mi><mo>,</mo><mi>V</mi><mo stretchy="false">)</mo></mrow></mrow><mo>=</mo><mrow><mrow><mspace/><mi>softmax</mi></mrow><mo lspace="0.1667em">&ApplyFunction;</mo><mrow><mo>(</mo><mfrac><mrow><mi>Q</mi><msup><mi>K</mi><mi>T</mi></msup></mrow><msqrt><msub><mi>d</mi><mi>k</mi></msub></msqrt></mfrac><mo rspace="0.1667em">)</mo></mrow></mrow><mi>V</mi></math>

## Rules

A rule is a line of dots.

---

## Headings

### A third level heading

Headings go down to the fourth level. Below that, a note is probably two notes.

#### A fourth level heading

[^fonts]: No font is downloaded: the theme uses `system-ui` and `ui-monospace`.
