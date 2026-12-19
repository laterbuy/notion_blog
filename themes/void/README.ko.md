# void

노트용 Zola 테마입니다. 다크·라이트 화면, 시리즈, 태그, 자동 참고문헌과 관련 노트, 검색을 지원하고, 화면 문구는 영어와 한국어로 제공합니다. 외부 스크립트와 웹폰트를 불러오지 않습니다.

기본 언어는 영어입니다. 이 문서는 [영어 README](https://github.com/1eedaegon/zola-theme-void/blob/main/README.md)와 같은 내용입니다.

[데모](https://1eedaegon.github.io/zola-theme-void/ko/) · [스타터 템플릿](https://github.com/1eedaegon/zola-void-starter/blob/main/README.ko.md) · [설치](https://github.com/1eedaegon/zola-theme-void/blob/main/README.ko.md#설치) · [노트 쓰기](https://github.com/1eedaegon/zola-theme-void/blob/main/README.ko.md#노트-쓰기) · [설정](https://github.com/1eedaegon/zola-theme-void/blob/main/README.ko.md#설정) · [선택 기능](https://github.com/1eedaegon/zola-theme-void/blob/main/README.ko.md#선택-기능) · [한국어 사이트](https://github.com/1eedaegon/zola-theme-void/blob/main/README.ko.md#한국어-사이트) · [English](https://github.com/1eedaegon/zola-theme-void/blob/main/README.md)

![void 테마의 홈 화면](screenshot.png)

## 설치

새 사이트는 [스타터 템플릿](https://github.com/1eedaegon/zola-void-starter/blob/main/README.ko.md)으로 저장소를 만드세요. 테마, 예시 노트 두 편, GitHub Pages 워크플로가 들어 있습니다.

기존 사이트에는 submodule로 추가합니다. Zola 0.23 이상이 필요합니다.

```sh
git submodule add https://github.com/1eedaegon/zola-theme-void themes/void
```

`config.toml`에서 테마를 지정하고 taxonomy 두 개를 선언합니다. 시리즈를 쓰지 않아도 둘 다 필요합니다.

```toml
theme = "void"

generate_feeds = true
feed_filenames = ["atom.xml"]

taxonomies = [
    { name = "tags" },
    { name = "series" },
]
```

홈은 `content/posts`의 노트를 최신순으로 보여 줍니다. front matter에 `sort_by = "date"`를 쓴 `content/posts/_index.md`를 만드세요.

## 노트 쓰기

필수 항목은 `title`뿐입니다.

```toml
+++
title = "분산 메모리에 대하여"
date = 2026-11-30
updated = 2026-12-01
description = "수렴하는 복제 상태에 관한 노트."

[taxonomies]
tags = ["crdt", "메모리"]
series = ["분산 시스템"]

[extra]
series_order = 3
related = ["posts/locality.md"]
+++
```

| 항목 | 효과 |
| --- | --- |
| `date`, `updated` | 제목 아래에 표시됩니다. `date`가 있어야 홈 목록에 나옵니다 |
| `description` | 제목 아래에 표시되고 meta description으로 쓰입니다. 없으면 본문 앞 160자를 씁니다 |
| `tags`, `series` | taxonomy 항목. 노트는 시리즈 하나에만 속할 수 있습니다 |
| `series_order` | 시리즈 안의 순번 |
| `related` | *함께 보기* 맨 앞에 넣을 노트 |
| `toc` | `true`면 접힌 목차를 넣습니다 |
| `image` | 이 노트의 링크 미리보기 그림 |

### 참고문헌

본문의 외부 링크가 참고문헌이 됩니다. 테마가 외부 링크마다 번호를 붙이고, 처음 나온 순서대로 노트 아래에 나열합니다. 같은 주소는 같은 번호를 씁니다.

```md
교환법칙을 만족하는 병합은 상태 기반 CRDT의 성질 중 하나입니다. 이 성질들은
[종합 연구](https://inria.hal.science/inria-00555588 "A comprehensive study of Convergent and Commutative Replicated Data Types")와
[CRDT라는 이름을 처음 쓴 논문](https://inria.hal.science/inria-00609399)에 정리되어 있습니다.
```

목록에는 링크의 제목이 나오고, 제목이 없으면 링크 글자가 나옵니다.

front matter의 `[[extra.references]]`는 선택 사항입니다.

- 본문 링크와 `url`이 같은 항목은 그 링크의 표시 이름(`title`)을 정합니다. 번호는 바뀌지 않습니다.
- 그 밖의 항목은 본문 링크 뒤에, front matter에 쓴 순서대로 추가됩니다. `url`은 생략할 수 있습니다.

### 링크

| 대상 | 문법 | 결과 |
| --- | --- | --- |
| 다른 노트 | `[글](@/posts/other.md)` | 파일이 없으면 빌드가 실패합니다. 대상 노트의 *함께 보기* 계산에 반영됩니다 |
| 외부 페이지 | `[글](https://example.org)` | 번호가 붙고 참고문헌에 들어갑니다 |

### 함께 보기

자동으로 만들어지는 목록입니다. 최대 다섯 편을 보여 줍니다.

1. `related`에 쓴 노트. 쓴 순서대로 나옵니다.
2. 이 노트를 링크한 노트와 태그가 겹치는 노트. 점수순이고, 적은 노트에 쓰인 태그일수록 점수가 높습니다.

같은 시리즈의 노트는 시리즈 목록에 이미 나오므로 제외합니다.

### 그림과 수식

문단에 그림이나 MathML 블록만 있으면 점 격자 위에 표시됩니다.

```html
<math display="block"><msup><mi>e</mi><mrow><mi>i</mi><mi>π</mi></mrow></msup><mo>+</mo><mn>1</mn><mo>=</mo><mn>0</mn></math>
```

[렌더링 예시](https://1eedaegon.github.io/zola-theme-void/ko/posts/writing/) · [참고문헌과 수식이 있는 노트](https://github.com/1eedaegon/zola-theme-void/blob/main/content/posts/memory.ko.md) · [데모 원본](https://github.com/1eedaegon/zola-theme-void/tree/main/content)

## 설정

`config.toml`의 `[extra]`에 씁니다.

| 설정 | 기본값 | 용도 |
| --- | --- | --- |
| `posts_section` | `"posts/_index.md"` | 홈에 나열할 섹션 |
| `nav` | series, tags, about | 헤더 링크. 항목마다 `name`과 `url`(사이트 경로 또는 전체 주소)을 씁니다. 다른 언어의 이름은 언어 코드로 추가합니다: `ko = "태그"` |
| `eyebrow` | `"notes"` | 홈 제목 위의 라벨 |
| `author` | `""` | `authors`가 없는 페이지의 저자. 비어 있고 사이트가 `name.github.io`에서 서비스되면 `name`을 씁니다 |
| `author_url` | `""` | 저자 프로필 주소. 비어 있으면 위와 같은 경우 `https://github.com/name`을 씁니다 |
| `image` | `""` | 링크 미리보기 그림. 사이트의 파일 또는 전체 주소. 비어 있으면 테마의 `void-card.png`를 씁니다 |
| `google_site_verification`, `naver_site_verification` | `""` | Google Search Console과 네이버 서치어드바이저의 확인 코드 |
| `search_page` | `""` | 검색 페이지 경로(예: `"search.md"`). 지정하면 홈에 검색창이 생기고 그 페이지로 검색어를 보냅니다 |
| `home_limit` | `0` | 홈에 보여 줄 노트 수. 나머지는 섹션 페이지 링크로 대신합니다. `0`이면 전부 보여 줍니다 |
| `toc` | `false` | `true`면 모든 노트에 목차를 넣습니다 |

두 화면의 색, 본문 너비, 점 무늬는 [`static/void.css`](https://github.com/1eedaegon/zola-theme-void/blob/main/static/void.css) 맨 위의 사용자 정의 속성입니다. 바꾸려면 이 파일을 사이트의 `static/void.css`로 복사해 수정하세요.

## 검색엔진

아래 항목은 설정 없이 테마가 생성합니다.

| 출력 | 값의 출처 |
| --- | --- |
| 제목, meta description, canonical 주소 | front matter. 없으면 본문 앞부분 |
| 저자와 프로필 주소 | `author`와 `author_url`. 없으면 `name.github.io` 사이트의 GitHub 계정 |
| 링크 미리보기 그림 | `image`. 없으면 `void-card.png` |
| JSON-LD | 노트는 `BlogPosting`(날짜, 태그, 글자 수, 시리즈, 순번, 출처). 홈은 검색 동작을 포함한 `WebSite`. 모든 페이지에 `BreadcrumbList` |
| `sitemap.xml` | 쪽 번호가 붙은 목록 페이지와 검색 페이지를 뺀 모든 페이지 |
| `noindex` | 검색 페이지와 404 페이지 |
| `hreflang` | 페이지의 번역본 |

검색엔진 등록은 직접 해야 합니다. 등록할 때 받는 코드를 `google_site_verification`, `naver_site_verification`에 넣으세요.

## 선택 기능

Zola의 기능입니다. `config.toml`에서 켜기 전에는 꺼져 있습니다.

| 기능 | 설정 |
| --- | --- |
| 두 화면용 코드 하이라이트 | `[markdown.highlighting]`의 `light_theme`, `dark_theme` |
| 알림 상자(`> [!NOTE]`) | `[markdown]`의 `github_alerts = true` |
| 용어 목록 | `[markdown]`의 `definition_list = true` |
| 제목 앵커 링크 | `[markdown]`의 `insert_anchor_links = "right"` |
| 섹션·태그·시리즈 목록 페이지 나누기 | 섹션의 `_index.md` 또는 taxonomy의 `paginate_by` |
| 태그별 피드 | taxonomy의 `feed = true` |
| 검색 | `build_search_index = true`, `[search]`의 `index_format = "fuse_json"`, `template = "search.html"`인 페이지 |
| 두 번째 언어 | taxonomy를 포함한 `[languages.ko]`, `note.ko.md` 형식의 파일 |

### 검색

- 부분 문자열로 찾습니다. 입력한 낱말이 모두 들어 있는 노트가 결과로 나옵니다. 조사가 붙은 명사도 찾습니다.
- 태그 페이지와 시리즈 페이지에는 그 안의 노트만 찾는 검색창이 생깁니다. 태그·시리즈 전체 목록에는 목록을 걸러 주는 입력창이 생깁니다.
- 색인은 검색창에 처음 포커스할 때 한 번만 내려받습니다. 입력 중에는 요청이 나가지 않습니다.
- 색인 크기를 줄이려면 `[search]`의 `truncate_content_length`를 설정하세요.

[코드, 알림 상자, 목차](https://1eedaegon.github.io/zola-theme-void/ko/posts/blocks/) · [여러 언어, 페이지 나누기, 검색](https://1eedaegon.github.io/zola-theme-void/ko/posts/site/) · [Zola 사용법 시리즈](https://1eedaegon.github.io/zola-theme-void/ko/series/zola-sseugi/) · [데모 설정 파일](https://github.com/1eedaegon/zola-theme-void/blob/main/config.toml)

## 한국어 사이트

화면 문구는 영어와 한국어를 지원합니다. 그 밖의 언어에서는 영어로 표시됩니다.

한국어만 쓰는 사이트는 기본 언어를 바꿉니다.

```toml
default_language = "ko"

[extra]
eyebrow = "노트"
nav = [
    { name = "시리즈", url = "series" },
    { name = "태그", url = "tags" },
    { name = "소개", url = "about" },
]
```

영어와 한국어를 함께 쓰는 사이트는 한국어를 두 번째 언어로 추가합니다.

```toml
default_language = "en"

[languages.ko]
title = "void"
description = "점으로 그린 노트용 Zola 테마."
generate_feeds = true
build_search_index = true
taxonomies = [
    { name = "tags" },
    { name = "series" },
]

[extra]
nav = [
    { name = "series", url = "series", ko = "시리즈" },
    { name = "tags", url = "tags", ko = "태그" },
    { name = "about", url = "about", ko = "소개" },
]
```

- taxonomy 이름은 언어와 관계없이 `tags`, `series`로 선언합니다. 화면에는 `태그`, `시리즈`로 표시됩니다.
- 한국어 노트는 원본과 같은 폴더에 `writing.ko.md` 형식으로 둡니다. 섹션에도 `_index.ko.md`가 필요합니다.
- 한국어 페이지의 주소는 `/ko/`로 시작합니다. 헤더에 번역본 링크가 생깁니다.
- 한국어 노트의 내부 링크는 한국어 파일을 가리켜야 합니다: `[글](@/posts/other.ko.md)`.
- 한국어 검색 색인은 `[languages.ko]`의 `build_search_index = true`와 `content/search.ko.md`가 있어야 만들어집니다.

[한국어 데모](https://1eedaegon.github.io/zola-theme-void/ko/) · [데모의 한국어 파일](https://github.com/1eedaegon/zola-theme-void/tree/main/content/posts)

## 스크립트

모든 페이지에 화면 전환용 인라인 스크립트가 두 개 있습니다. 검색·태그·시리즈 페이지에는 검색용 인라인 스크립트가 하나 더 있습니다. 스크립트 파일은 불러오지 않습니다. 스크립트를 끄면 화면은 시스템 설정을 따르고 검색창은 숨겨집니다.

## 검증 범위

| 확인 항목 | 범위 |
| --- | --- |
| 빌드 | 데모 사이트(영어·한국어)를 Zola 0.23.6과 Zola 개발 브랜치로 빌드. 두 결과의 파일이 동일 |
| 갤러리 | getzola/themes의 `generate_docs.py`가 오류 없이 처리 |
| 화면 | 코드·알림 상자·목차가 있는 노트의 두 화면, 한국어 홈, 한국어 노트, 페이지가 나뉜 태그를 Chrome 158, 820px에서 확인 |
| 화면 전환 | Chrome 158을 DevTools 프로토콜로 조작해 확인: 시스템 설정 추종, 클릭 시 전환, 페이지 이동 후 유지, 시스템과 같은 쪽 선택 시 추종으로 복귀, 코드 색 전환 |
| 검색 | 같은 방법으로 확인: 여러 낱말 검색, 한국어 검색, 결과 없음, 태그 안 검색, 목록 거르기 |
| 메타데이터 | 데모의 모든 페이지에 고유한 설명이 있고 JSON-LD가 파싱되는지 스크립트로 검사. 리치 결과 검사기는 실행하지 않음 |

확인하지 않은 것: 다른 브라우저, 휴대전화, 스크린 리더.

알려진 제약:

- 수식은 브라우저가 시스템 수식 글꼴로 MathML을 그리므로 기기에 따라 모양이 다릅니다.
- Zola 0.23.6은 LaTeX이나 Typst를 MathML로 변환하지 않습니다. MathML을 직접 쓰거나 다른 도구로 만들어야 합니다.
- Typst 코드 블록은 두 Zola 버전이 다르게 색칠합니다. 데모의 Typst 블록 하나는 색을 입히지 않았습니다.

## 라이선스

MIT.
