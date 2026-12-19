+++
title = "깨지면 알려 주는 링크"
date = 2026-10-14
description = "페이지와 제목으로 가는 링크를 쓰는 법, 그리고 Zola가 깨진 링크를 찾는 방법."

[taxonomies]
tags = ["zola"]
series = ["Zola 쓰기"]

[extra]
series_order = 3
+++

링크를 주소로 적어 두면 주소가 바뀌는 날 조용히 깨지고, 아무도 알려 주지 않습니다. Zola에는 빌드할
때 검사할 수 있는 링크 형식이 따로 있습니다.

## 페이지로 가는 링크

링크를 `@/`로 시작하고, 그 뒤에 `content` 폴더 기준의 파일 경로를 씁니다.

```md
[파일이 곧 페이지](@/posts/2026-10-12-zola-files.ko.md)
```

이렇게 쓰면 [파일이 곧 페이지](@/posts/2026-10-12-zola-files.ko.md)처럼 그 페이지의 현재 주소로
바뀝니다. 파일 이름을 바꾸고 링크를 고치지 않으면 빌드가 실패하고, 어느 링크가 문제인지 알려
줍니다.

## 제목으로 가는 링크

제목에는 그 글자로 만든 id가 자동으로 붙습니다. 영어 제목 `To a heading`의 id는
`to-a-heading`입니다. 한 페이지에 같은 제목이 두 번 나오면 `example`, `example-1`처럼 번호가
붙습니다.

링크 끝에 `#`과 id를 붙이면 그 제목으로 갑니다. 그런 제목이 실제로 있는지도 Zola가 검사합니다.

```md
[alias가 무엇인지](@/posts/2026-10-12-zola-files.ko.md#aliases)
```

위 링크는 [alias가 무엇인지](@/posts/2026-10-12-zola-files.ko.md#aliases) 설명한 부분으로 갑니다.

그 제목은 "주소를 옮긴 페이지"인데 id는 `aliases`입니다. id를 직접 지정했기 때문입니다. 이렇게
해 두면 나중에 제목을 고쳐도 링크가 깨지지 않습니다. 한글 제목은 자동으로 만든 id가 로마자로
바뀌어 알아보기 어려우니, 링크할 제목에는 id를 직접 주는 편이 좋습니다.

```md
## 주소를 옮긴 페이지 {#aliases}
```

## 링크 검사

사이트 안의 페이지나 제목으로 가는 링크가 깨져 있으면 `zola build`가 실패합니다. 사이트 밖으로
나가는 링크는 하나하나 접속해 봐야 하므로 별도 명령으로 검사합니다.

```sh
zola check
zola check --skip-external-links
```

로봇의 접속을 막거나 응답이 느린 사이트는 검사에서 뺄 수 있습니다.

```toml
[link_checker]
skip_prefixes = ["https://www.linkedin.com/"]
skip_anchor_prefixes = ["https://github.com/"]
external_level = "warn"
```

## 밖으로 나가는 링크

`[markdown]`의 설정 세 가지로 외부 링크를 어떻게 만들지 정합니다.

| 설정 | 효과 |
| --- | --- |
| `external_links_target_blank` | 새 탭에서 엽니다 |
| `external_links_no_follow` | 검색엔진이 링크를 따라가지 않게 합니다 |
| `external_links_no_referrer` | 상대 사이트에 어디서 왔는지 알리지 않습니다 |

코드 블록은 따로 다룰 만큼 내용이 많습니다. [다음 노트](@/posts/zola-code.ko.md)에서 봅니다.
