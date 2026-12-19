+++
title = "노트 쓰기"
date = 2026-11-22
updated = 2026-12-01
description = "front matter에 무엇을 쓰는지, 제목부터 참고문헌까지."

[taxonomies]
tags = ["안내", "markdown"]
series = ["void 쓰기"]

[extra]
series_order = 2
related = ["posts/markdown/index.ko.md"]
+++

노트는 `content/posts`에 두는 Markdown 파일입니다. front matter에는 제목만 있어도 됩니다.

```toml
+++
title = "분산 메모리에 대하여"
+++
```

날짜를 쓰면 홈 목록에서 해당 연도 아래에 들어갑니다. `updated`를 쓰면 수정한 날짜가 그 옆에
표시됩니다. 설명은 제목 아래에 나오고, 검색엔진과 링크 미리보기에도 쓰입니다. 설명을 쓰지 않으면
본문 앞부분이 대신 들어갑니다.

```toml
date = 2026-01-12
updated = 2026-02-03
description = "수렴하는 복제 상태에 관한 노트."
```

## 초안

`draft = true`를 쓴 노트는 사이트에 나오지 않습니다. 쓰는 동안에는 `zola serve --drafts`로
미리 볼 수 있습니다.

## 참고문헌

출처는 따로 적지 않습니다. 본문에서 근거로 삼는 자리에 링크를 걸면 그것이 출처가 됩니다.

```md
교환법칙을 만족하는 병합은 상태 기반 CRDT의 성질 중 하나입니다. 이 성질들은
[종합 연구](https://inria.hal.science/inria-00555588)와
[CRDT라는 이름을 처음 쓴 논문](https://inria.hal.science/inria-00609399)에 정리되어 있습니다.
```

이렇게만 쓰면 테마가 링크 뒤에 번호를 붙이고, 노트 아래에 등장한 순서대로 목록을 만듭니다. 위
예시에서는 `[1]`, `[2]`가 됩니다. 출처는 주소로 구분하므로 같은 주소를 뒤에서 다시 링크하면
다시 `[1]`이 붙습니다. 번호를 직접 쓰지 않으니, 글의 순서를 바꿔도 번호를 고칠 일이 없습니다.

목록에는 링크에 쓴 글자가 출처 이름으로 나옵니다. 그 글자가 이름으로 적당하지 않으면 링크에
제목을 붙이세요.

```md
[종합 연구](https://inria.hal.science/inria-00555588 "A comprehensive study of
Convergent and Commutative Replicated Data Types")
```

front matter의 `references`는 필요할 때만 씁니다. 쓰임은 두 가지입니다.

- 본문 링크와 주소가 같은 항목을 쓰면 그 출처의 이름이 됩니다. 긴 제목을 문장에 넣고 싶지 않을
  때 씁니다. 번호는 본문에 나온 순서 그대로입니다.
- 본문에 링크하지 않은 출처를 쓰면 목록 끝에 추가됩니다. 번호는 본문 링크에 붙은 번호 다음부터
  이어지고, front matter에 쓴 순서를 따릅니다. 주소가 없는 책도 쓸 수 있습니다.

```toml
[[extra.references]]
title = "Shapiro 외, Conflict-free Replicated Data Types (2011)"
url = "https://inria.hal.science/inria-00609399"

[[extra.references]]
title = "웹에 없는 책"
```

[분산 메모리에 대하여](@/posts/memory.ko.md)에서 실제로 볼 수 있습니다. 출처가 두 개이고, 그중
하나는 두 번 인용했습니다.

## 내부 링크와 외부 링크

| 대상 | 쓰는 법 | 결과 |
| --- | --- | --- |
| 다른 노트 | `[글](@/posts/other.ko.md)` | 대상 노트가 없으면 빌드가 실패합니다. 대상 노트의 *함께 보기* 계산에 반영됩니다 |
| 외부 페이지 | `[글](https://example.org)` | 링크 뒤에 번호가 붙고, 노트 아래 참고문헌에 들어갑니다 |

`@/` 뒤에는 content 디렉터리 기준 경로를 씁니다. Zola의 내부 링크 문법이고, 이렇게 써야 Zola가
링크가 깨졌는지 검사할 수 있습니다. 전체 주소로 링크하면 대상이 사라져도 알 수 없으니,
사이트 안의 노트는 이 형식으로 링크하세요.

## 함께 보기

노트 끝의 *함께 보기*는 테마가 자동으로 만듭니다. 따로 쓸 것이 없습니다. 이 노트를 링크한 노트와
태그가 겹치는 노트를 찾아 관련이 깊은 순서로 보여 줍니다. 순서를 정하는 방법은 다음 노트에서
설명합니다.

꼭 넣고 싶은 노트가 있으면 `related`에 씁니다. content 디렉터리 기준 경로로 쓰고, 여기 쓴 노트가
맨 앞에 나옵니다. 최대 다섯 편 중 남는 자리는 테마가 채웁니다. 이 노트는 하나를 지정했습니다.

```toml
[extra]
related = ["posts/markdown/index.ko.md"]
```

노트를 묶는 방법은 [다음 노트](@/posts/structure.ko.md)에서 다룹니다.
