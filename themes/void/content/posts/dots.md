+++
title = "Two gradients"
date = 2026-11-28
description = "Every dot of the theme comes from one of two CSS gradients."

[taxonomies]
tags = ["design", "css"]
+++

There is no image in this theme. The grid behind an equation, the line under the header and the
leaders that run from a title to its date are two background gradients, declared once.

```css
:root {
  --grid: radial-gradient(var(--dot) 0.8px, transparent 1.2px) 0 0 / 12px 12px;
  --line: radial-gradient(var(--dot-strong) 0.8px, transparent 1.2px) 0 50% / 6px 6px repeat-x;
}
```

A radial gradient that goes from a colour to transparent within a little more than a pixel is a
dot. Repeated every twelve pixels in both directions, it is a grid. Repeated every six pixels
along one line, it is a dotted line.

## The grid

A field is an element with the grid as its background and two corner marks. The marks are its
`::before` and `::after`, each a nine pixel box showing two of its borders.

```css
.field {
  position: relative;
  background: var(--grid);
}

.field::before {
  top: 0;
  left: 0;
  border-width: 1px 0 0 1px;
}
```

A figure or an equation gets a field without any markup, when it is alone in its paragraph.

```css
.prose p:has(> img:only-child) {
  background: var(--grid);
}
```

## The line

A row of a list is a flex container: the title, then a pseudo-element that takes the room left,
then the date. The pseudo-element is six pixels tall and has the line as its background.

```css
.row::after {
  content: "";
  flex: 1;
  height: 6px;
  background: var(--line);
}
```

The same line closes the header and separates what follows a note. At the bottom of every page
the grid returns once more and fades out behind a mask.

```css
footer::before {
  background: var(--grid);
  mask-image: linear-gradient(to bottom, #000, transparent);
}
```

## The square

The only solid shape is a five pixel square. It leads home from the header, marks each note of a
series, and counts them above a title. The settings behind all of this are in
[Configure the theme](@/posts/configure.md).
