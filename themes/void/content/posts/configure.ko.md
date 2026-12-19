+++
title = "테마 설정하기"
date = 2026-11-26
description = "헤더와 홈, 색을 바꾸는 방법."

[taxonomies]
tags = ["안내"]
series = ["void 쓰기"]

[extra]
series_order = 5
+++

테마 설정은 `config.toml`의 `[extra]`에 씁니다. 기본값은 다음과 같습니다.

```toml
[extra]
posts_section = "posts/_index.md"
nav = [
    { name = "series", url = "series" },
    { name = "tags", url = "tags" },
    { name = "about", url = "about" },
]
eyebrow = "notes"
author = ""
image = ""
search_page = ""
home_limit = 0
toc = false
```

| 설정 | 설명 |
| --- | --- |
| `posts_section` | 홈에 보여 줄 섹션 |
| `nav` | 헤더 링크. `url`에는 사이트 안의 경로나 전체 주소를 씁니다. 다른 언어에서 쓸 이름은 언어 코드로 추가합니다: `ko = "태그"` |
| `eyebrow` | 홈 제목 위의 작은 글자 |
| `author` | `authors`를 쓰지 않은 노트의 저자. 비워 두면 `name.github.io` 사이트에서는 `name`이 됩니다 |
| `author_url` | 저자의 프로필 주소. 비워 두면 그런 사이트에서는 `https://github.com/name`이 됩니다 |
| `image` | 링크 미리보기에 쓸 그림. 사이트의 파일이나 전체 주소. 비워 두면 테마의 기본 그림을 씁니다 |
| `google_site_verification`, `naver_site_verification` | 두 검색엔진이 사이트 소유를 확인하려고 주는 코드 |
| `search_page` | 검색 페이지의 경로(`"search.md"`). 쓰면 홈의 목록 위에 검색창이 생깁니다 |
| `home_limit` | 홈에 보여 줄 노트 수. 나머지는 섹션 페이지로 가는 링크로 대신합니다. `0`이면 전부 보여 줍니다 |
| `toc` | 모든 노트에 목차를 넣을지 여부 |

홈의 제목과 설명은 사이트의 `title`과 `description`을 그대로 씁니다. 노트의 front matter에서
`[extra]`에 `image`를 쓰면 그 노트만 다른 미리보기 그림을 씁니다.

## 색

색과 크기는 `void.css` 맨 위에 사용자 정의 속성으로 모아 두었습니다. 화면은 읽는 사람의 시스템
설정에 따라 어둡게 또는 밝게 나옵니다. 헤더 끝의 원을 누르면 반대로 바뀌고, 그 선택은 다음에
방문해도 유지됩니다. 아래는 어두운 화면의 색이고, 밝은 화면의 색은 파일에서 바로 뒤에 나옵니다.

```css
:root {
  --bg: #111;
  --fg: #d7d7d7;
  --ink: #f5f5f5;
  --muted: #a8a8a8;
  --accent: #b5cfbd;
  --width: 640px;
}
```

색을 바꾸려면 `themes/void/static/void.css`를 사이트의 `static/void.css`로 복사해서 고치세요.
같은 이름의 파일이 사이트에 있으면 Zola는 테마의 파일 대신 그것을 씁니다.

코드에 색을 입히거나 두 번째 언어를 추가하는 것처럼 Zola 쪽에서 켜는 기능은 다음 두 노트에서
다룹니다.
