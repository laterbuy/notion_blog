+++
title = "본문에서 템플릿 쓰기"
date = 2026-10-16
description = "Zola 0.23부터는 본문에서 값을 계산할 수 있습니다. 설정 읽기, 파일 불러오기, 그림 크기 줄이기."

[taxonomies]
tags = ["zola"]
series = ["Zola 쓰기"]

[extra]
series_order = 5
+++

Zola 0.23부터는 Markdown 파일을 Markdown으로 읽기 전에 템플릿 엔진 Tera로 먼저 처리합니다. 중괄호
두 쌍 사이에 쓴 것은 계산되어 그 결과가 본문에 들어갑니다.

## 사이트 정보 읽기

```
{% raw %}이 사이트의 이름은 {{ config.title }}이고, 이 페이지의 언어는 `{{ lang }}`입니다.{% endraw %}
```

이 사이트의 이름은 {{ config.title }}이고, 이 페이지의 언어는 `{{ lang }}`입니다.

Zola의 함수도 쓸 수 있습니다. `get_url`은 페이지나 파일의 주소를 돌려줍니다.

```
{% raw %}[노트 목록]({{ get_url(path="@/posts/_index.md", lang=lang) }}){% endraw %}
```

[노트 목록]({{ get_url(path="@/posts/_index.md", lang=lang) }})으로 가는 링크가 됩니다.

## 파일 불러오기

`load_data`는 TOML, JSON, YAML, CSV, BibTeX 파일을 읽어 그 내용을 넘겨줍니다. 아래는 이 테마의
`theme.toml`을 읽어서 쓰는 문장입니다. 파일에서 직접 읽으니 버전이 바뀌어도 문서를 고칠 필요가
없습니다.

```
{% raw %}{% set theme = load_data(path="theme.toml") %}
void는 Zola {{ theme.min_version }} 이상에서 동작합니다.{% endraw %}
```

{% set theme = load_data(path="theme.toml") %}
void는 Zola {{ theme.min_version }} 이상에서 동작합니다.

## 그림 크기 줄이기

`resize_image`는 빌드할 때 그림의 작은 사본을 만들고, 그 주소와 크기를 돌려줍니다. 원본은
그대로 둡니다.

```
{% raw %}{% set small = resize_image(path="screenshot.png", width=640, op="fit_width") %}
![void의 홈 화면]({{ small.url }}){% endraw %}
```

{% set small = resize_image(path="screenshot.png", width=640, op="fit_width") %}
![void의 홈 화면]({{ small.url }})

위 그림의 너비는 {{ small.width }}픽셀이고, 원본은 {{ small.orig_width }}픽셀입니다. 사본은
`static/processed_images`에 저장되고, 같은 요청이면 다시 만들지 않습니다.

## 중괄호를 그냥 중괄호로 쓰고 싶을 때

편리해진 만큼 주의할 점도 생겼습니다. 이제 본문의 중괄호가 템플릿 문법으로 읽히기 때문에, 템플릿
코드를 예시로 보여 주는 글이나 중괄호가 많은 수식이 들어간 글은 빌드에 실패할 수 있습니다. 해결
방법은 두 가지입니다.

첫째, 해당 부분을 raw 블록으로 감쌉니다. 이 노트의 예시도 원본에서는 모두 이렇게 감싸져 있습니다.

```
{{ "{% raw %}" }}{% raw %}{{ config.title }}{% endraw %}{{ "{% endraw %}" }}
```

둘째, 템플릿이 필요 없는 파일은 `config.toml`에서 처리 대상에서 뺍니다.

```toml
skip_content_templating = ["posts/math/**/*.md"]
```

> [!NOTE]
> 페이지를 계산하는 시점에는 사이트 전체가 있어야 알 수 있는 값이 아직 비어 있습니다. 다른
> 페이지의 내용, 목차, 페이지 사이의 링크 관계가 그렇습니다.

마지막 노트에서는 [사이트를 만들어 올리는 과정](@/posts/zola-publish.ko.md)을 다룹니다.
