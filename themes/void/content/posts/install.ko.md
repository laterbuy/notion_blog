+++
title = "void 설치하기"
date = 2026-11-21
description = "Zola 사이트에 테마를 추가하고 taxonomy 두 개를 선언합니다."

[taxonomies]
tags = ["안내"]
series = ["void 쓰기"]

[extra]
series_order = 1
+++

사이트를 새로 만든다면
[스타터](https://github.com/1eedaegon/zola-void-starter/blob/main/README.ko.md "zola-void-starter, 템플릿 저장소")가
가장 빠릅니다. 스타터로 저장소를 만들면 이 테마와 예시 노트 두 편, GitHub Pages에 발행하는
워크플로가 함께 들어옵니다. 아래는 이미 있는 사이트에 테마를 추가하는 방법입니다.

void를 쓰려면 Zola 0.23 이상이 필요합니다. 사이트에 submodule로 추가하세요.

```sh
git submodule add https://github.com/1eedaegon/zola-theme-void themes/void
```

`config.toml`에서 테마를 지정하고 피드를 켠 다음, taxonomy 두 개를 선언합니다. 시리즈를 쓰지
않더라도 둘 다 있어야 합니다.

```toml
theme = "void"

generate_feeds = true
feed_filenames = ["atom.xml"]

taxonomies = [
    { name = "tags" },
    { name = "series" },
]
```

홈에는 섹션 하나의 노트가 최신순으로 나옵니다. 이 섹션은 `content/posts/_index.md`로 만듭니다.

```toml
+++
title = "notes"
sort_by = "date"
+++
```

설치는 이게 전부입니다. 다음 노트에서는 [노트를 쓰는 방법](@/posts/writing.ko.md)을 다룹니다.
