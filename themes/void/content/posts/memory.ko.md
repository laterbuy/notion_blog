+++
title = "분산 메모리에 대하여"
date = 2026-01-12
description = "복제본들이 결국 같은 상태에 이르는 조건에 관한 노트."

[taxonomies]
tags = ["crdt", "메모리"]

[[extra.references]]
title = "Shapiro 외, Conflict-free Replicated Data Types (2011)"
url = "https://inria.hal.science/inria-00609399"

[[extra.references]]
title = "Kleppmann, Designing Data-Intensive Applications (2017), 5장"
+++

분산 메모리 시스템이라고 해서 "진짜" 상태가 꼭 한 곳에만 있어야 하는 것은 아닙니다.

복제본은 각자 따로 바뀝니다. 그래도 병합이 교환법칙을 만족하면 복제본들은 결국 같은 상태에
이릅니다. 상태 기반 CRDT가 갖춰야 하는 성질 중 하나이고,
[종합 연구](https://inria.hal.science/inria-00555588 "A comprehensive study of Convergent and Commutative Replicated Data Types")와
[CRDT라는 이름을 처음 쓴 논문](https://inria.hal.science/inria-00609399)에 정리되어 있습니다.

<math display="block"><mrow><msub><mi>s</mi><mn>1</mn></msub><mo>⊔</mo><msub><mi>s</mi><mn>2</mn></msub><mo>=</mo><msub><mi>s</mi><mn>2</mn></msub><mo>⊔</mo><msub><mi>s</mi><mn>1</mn></msub></mrow></math>

교환법칙만으로는 부족하고, 결합법칙과 멱등성도 필요합니다. 멱등성이 있으면 상태
<math><msub><mi>s</mi><mn>1</mn></msub></math>은 이미 받은 것을 다시 받아도 변하지 않습니다. 이 세
가지면 충분하다는 것도 [같은 연구](https://inria.hal.science/inria-00555588)에 증명되어
있습니다.[^order]

[^order]: 그래서 메시지가 어떤 순서로 도착하든 상관없습니다.
