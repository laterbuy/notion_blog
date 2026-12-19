+++
title = "여러 언어, 페이지 나누기, 검색"
date = 2026-11-29
description = "두 번째 언어 추가, 목록 페이지 나누기, 태그별 피드, 검색 페이지."

[taxonomies]
tags = ["안내"]
series = ["void 쓰기"]

[extra]
series_order = 7
+++

사이트가 커지면 필요한 것이 세 가지 생깁니다. 다른 언어, 길어진 목록을 나누는 방법, 그리고
검색입니다. 셋 다 Zola가 지원하는 기능이고, 테마는 거기에 맞춰져 있습니다.

## 두 번째 언어

테마의 기본 언어는 영어이고, 한국어도 지원합니다. 이 사이트는 두 언어를 다 씁니다. 헤더의 `en`을
누르면 [이 노트의 영어판](@/posts/site.md)으로 갑니다.

먼저 `config.toml`에 언어를 선언하고, 그 언어의 taxonomy도 같이 선언합니다. taxonomy 이름은
한국어에서도 `tags`, `series` 그대로 씁니다.

```toml
default_language = "en"

[languages.ko]
title = "void"
description = "점으로 그린 노트용 Zola 테마."
generate_feeds = true
taxonomies = [
    { name = "tags" },
    { name = "series" },
]
```

번역한 노트는 원본과 같은 폴더에 두고, 확장자 앞에 언어 코드를 붙입니다. 노트가 들어 있는
섹션에도 번역 파일이 있어야 합니다.

```
content/posts/_index.md        content/posts/_index.ko.md
content/posts/writing.md       content/posts/writing.ko.md
```

여기까지 하면 나머지는 테마가 처리합니다. 참고문헌이나 목차 같은 테마의 문구가 페이지 언어로
나오고, 헤더에 번역본으로 가는 링크가 생기고, 검색엔진에도 어느 페이지가 어느 언어인지
전달됩니다. 헤더 링크의 이름은 언어 코드로 따로 지정할 수 있습니다.

```toml
nav = [
    { name = "tags", url = "tags", ko = "태그" },
]
```

테마가 지원하지 않는 언어에서는 테마의 문구가 영어로 나옵니다.

한국어만 쓰는 사이트라면 더 간단합니다. `default_language = "ko"` 한 줄이면 테마의 문구가
한국어로 나옵니다.

## 목록 페이지 나누기

기본 설정에서는 목록이 한 페이지에 전부 나옵니다. 섹션의 목록을 나누려면 `_index.md`에 한
페이지에 넣을 노트 수를 씁니다.

```toml
+++
title = "노트"
sort_by = "date"
paginate_by = 6
+++
```

태그 목록은 taxonomy를 선언하는 곳에서 나눕니다. 이 사이트는 태그 페이지에 노트를 다섯 편씩
보여 주는데, `안내` 태그에는 그보다 많은 노트가 있어서 두 페이지로 나뉩니다.

```toml
taxonomies = [
    { name = "tags", paginate_by = 5 },
]
```

홈은 이 방법으로 나눌 수 없습니다. 홈이 보여 주는 것은 홈 자신의 노트가 아니라 다른 섹션의
노트이기 때문입니다. 대신 `[extra]`에 `home_limit`를 쓰면 홈에는 최근 노트만 나오고, 전체 목록으로
가는 링크가 붙습니다. 이 사이트의 홈이 그렇게 되어 있습니다.

## 태그별 피드

taxonomy에 `feed = true`를 쓰면 태그마다 피드가 따로 생기고, 태그 페이지 아래에 링크가 붙습니다.

```toml
taxonomies = [
    { name = "tags", feed = true },
]
```

## 검색

검색 색인은 Zola가 만들고, 그 색인을 읽어 결과를 보여 주는 페이지는 테마에 들어 있습니다.

```toml
build_search_index = true

[search]
index_format = "fuse_json"
```

`content/search.md`를 만들고 헤더에 링크를 추가합니다.

```toml
+++
title = "검색"
template = "search.html"
+++
```

`[extra]`에 `search_page = "search.md"`를 쓰면 홈의 목록 위에도 검색창이 생깁니다.

입력한 낱말이 모두 들어 있는 노트를 찾습니다. 낱말의 일부만 맞아도 찾기 때문에 조사가 붙은
말도 찾을 수 있습니다. 예를 들어 `복제본`으로 검색하면 `복제본은`, `복제본이`가 들어 있는 노트가
나옵니다. [직접 해 보세요](@/search.ko.md).

색인을 켜면 태그 페이지와 시리즈 페이지에도 검색창이 생깁니다. 이 검색창은 그 태그나 시리즈에
속한 노트만 찾고, 목록이 여러 페이지로 나뉘어 있어도 전체에서 찾습니다. 태그 전체 목록과 시리즈
전체 목록에 있는 검색창은 입력하는 대로 목록을 좁혀 줍니다.

### 검색을 가볍게 유지하기

색인에는 모든 노트의 본문이 들어갑니다. 이 사이트의 영어 색인은 노트 19편에 압축 후 9 kB이고,
짧은 노트 한 편에 0.5 kB 정도입니다. 색인은 검색창에 처음 들어갈 때 한 번만 내려받고, 검색창이
없는 페이지에서는 아예 받지 않습니다. 그 뒤로는 이미 받은 색인 안에서 찾기 때문에 입력할 때마다
요청이 나가지 않고, 돈을 내야 하는 검색 서비스도 필요 없습니다.

노트가 많아지거나 길어지면 검색 기능을 빼는 대신 색인을 줄이세요. Zola는 노트마다 본문의
앞부분만 색인에 넣고, 설명을 함께 넣을 수 있습니다.

```toml
[search]
index_format = "fuse_json"
include_description = true
truncate_content_length = 2000
```

이렇게 하면 긴 노트의 뒷부분에만 나오는 낱말은 찾지 못합니다. 제목과 설명에 있는 낱말은 항상
찾습니다.

두 번째 언어는 색인을 따로 씁니다. `[languages.ko]` 아래에 `build_search_index = true`를 쓰고
`content/search.ko.md`를 만드세요.
