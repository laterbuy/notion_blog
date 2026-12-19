+++
title = "On distributed memory"
date = 2026-01-12
description = "A note on convergent replicated states."

[taxonomies]
tags = ["crdt", "memory", "distributed"]
series = ["distributed systems"]

[extra]
series_order = 3
related = ["posts/locality.md"]

[[extra.references]]
title = "Shapiro et al., Conflict-free Replicated Data Types (2011)"
url = "https://inria.hal.science/inria-00609399"
+++

A distributed memory system does not necessarily require a single authoritative representation
of its state.

Each replica evolves independently. As discussed in
[The nature of convergence](@/posts/convergence.md), a commutative merge is one property of a
state-based CRDT, as the
[comprehensive study](https://inria.hal.science/inria-00555588 "A comprehensive study of Convergent and Commutative Replicated Data Types")
of them and the [paper that named them](https://inria.hal.science/inria-00609399) show.

<math display="block"><mrow><msub><mi>s</mi><mn>1</mn></msub><mo>⊔</mo><msub><mi>s</mi><mn>2</mn></msub><mo>=</mo><msub><mi>s</mi><mn>2</mn></msub><mo>⊔</mo><msub><mi>s</mi><mn>1</mn></msub></mrow></math>

Associativity and idempotence are also required for a join-semilattice merge: the state
<math><msub><mi>s</mi><mn>1</mn></msub></math> absorbs anything it has already seen, which the
[same study](https://inria.hal.science/inria-00555588) proves.[^order]

[^order]: Which is why the order of delivery does not have to be controlled.
