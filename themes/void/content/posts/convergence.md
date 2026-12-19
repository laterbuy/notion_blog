+++
title = "The nature of convergence"
date = 2025-11-18
description = "What it takes for replicas that diverged to agree again."

[taxonomies]
tags = ["crdt", "distributed"]
series = ["distributed systems"]

[extra]
series_order = 2
+++

Replicas that accept writes [on their own](@/posts/locality.md) diverge. They converge again if
merging their states does not depend on the order in which the states arrive.

Three properties of the merge are enough:

| property | meaning |
| --- | --- |
| commutative | the order of two merges does not matter |
| associative | the grouping of merges does not matter |
| idempotent | merging the same state twice changes nothing |

A merge with these properties is the join of a semilattice. A counter that only grows is the
smallest useful example:

```rust
fn merge(a: u64, b: u64) -> u64 {
    a.max(b)
}
```

[On distributed memory](@/posts/memory.md) builds on this.
