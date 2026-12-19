+++
title = "Locality and coordination"
date = 2025-11-03
description = "Why a replica should be able to decide alone."

[taxonomies]
tags = ["distributed"]
series = ["distributed systems"]

[extra]
series_order = 1
+++

A replica that has to ask before it writes is only as available as the slowest node it asks.

Coordination is the price of a single, shared order of events. Locality is the refusal to pay
it: every replica accepts writes on its own and reconciles afterwards.

> The question is not whether replicas diverge, but whether they can always come back together.

That question is the subject of [the next note](@/posts/convergence.md).
