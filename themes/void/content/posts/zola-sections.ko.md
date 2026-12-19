+++
title = "섹션: 페이지를 정렬하고 나열하기"
date = 2026-10-13
description = "폴더의 _index.md가 정하는 것들. 페이지의 순서와 목록을 보여 주는 방식."

[taxonomies]
tags = ["zola"]
series = ["Zola 쓰기"]

[extra]
series_order = 2
+++

`content` 안의 폴더를 섹션이라고 부릅니다. 섹션의 설정은 그 폴더의 `_index.md`에 씁니다. 이 파일도
페이지처럼 front matter와 본문을 가질 수 있습니다. `_index.md`가 없어도 폴더 안의 페이지는
만들어지지만, 그 페이지들을 모아 보여 주는 목록 페이지는 생기지 않습니다.

```toml
+++
title = "notes"
sort_by = "date"
paginate_by = 6
+++
```

이 사이트의 노트 섹션에 실제로 들어 있는 `_index.md`입니다.

## 정렬

`sort_by`로 섹션 안의 페이지를 어떤 순서로 놓을지 정합니다.

| 값 | 순서 |
| --- | --- |
| `date` | 최신 글부터 |
| `update_date` | `date`와 같지만 `updated`가 있으면 그 날짜를 기준으로 |
| `title` | 제목순. 숫자와 악센트 문자도 자연스러운 순서로 정렬합니다 |
| `weight` | 페이지마다 쓴 `weight`가 작은 것부터 |
| `slug` | 주소순 |
| `none` | 정렬하지 않음. 기본값입니다 |

> [!WARNING]
> 정렬 기준이 되는 값이 없는 페이지는 사이트에서 빠집니다. `sort_by = "date"`인 섹션에 날짜 없는
> 페이지를 넣으면 그 페이지는 만들어지지 않고, 빌드할 때 경고가 나옵니다.

매뉴얼처럼 날짜가 의미 없는 글에는 `weight`를 씁니다.

```toml
+++
title = "설치"
weight = 10
+++
```

## 목록을 여러 페이지로 나누기

`paginate_by`에 숫자를 쓰면 목록이 그 개수씩 나뉩니다. 첫 페이지는 섹션 주소에, 나머지는 그 아래
`page/2/`, `page/3/`에 만들어집니다. `paginate_reversed = true`를 쓰면 순서가 뒤집힙니다.

## 섹션 안의 섹션

섹션 안에 섹션을 둘 수 있고, 각 섹션은 자기 폴더의 페이지만 나열합니다. 하위 섹션에
`transparent = true`를 쓰면 그 섹션의 페이지가 상위 섹션 목록에도 들어갑니다. 글을 연도별
폴더에 나눠 두면서 목록은 하나로 보여 주고 싶을 때 씁니다.

```
content/posts/
├── _index.md             sort_by = "date"
├── 2025/
│   ├── _index.md         transparent = true
│   └── a-note.md
└── 2026/
    ├── _index.md         transparent = true
    └── another-note.md
```

## 목록 페이지가 필요 없는 섹션

페이지를 묶는 용도로만 쓰는 폴더도 있습니다. `render = false`를 쓰면 섹션의 목록 페이지를 만들지
않습니다. `redirect_to`를 쓰면 섹션 주소로 들어온 사람을 다른 페이지로 보냅니다.

```toml
+++
redirect_to = "docs/install"
+++
```

페이지끼리는 폴더 구조와 상관없이 서로를 가리키기도 합니다. [다음 노트](@/posts/zola-links.ko.md)는
링크를 다룹니다.
