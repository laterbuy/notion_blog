+++
title = "파일이 곧 페이지"
description = "Zola가 폴더의 파일을 사이트의 주소로 바꾸는 규칙."
aliases = ["ko/posts/files-become-pages"]

[taxonomies]
tags = ["zola"]
series = ["Zola 쓰기"]

[extra]
series_order = 1
+++

Zola에는 데이터베이스도, 주소를 등록하는 설정도 없습니다. `content` 폴더가 곧 사이트입니다.
Markdown 파일 하나가 페이지 하나이고, 폴더 안에서의 위치가 그대로 주소가 됩니다.

```
content/
├── about.md                  /about/
└── posts/
    ├── _index.md             /posts/
    ├── writing.md            /posts/writing/
    └── markdown/
        ├── index.md          /posts/markdown/
        └── replicas.svg      /posts/markdown/replicas.svg
```

## 파일을 함께 두는 페이지

페이지를 폴더로 만들 수도 있습니다. 폴더 안의 Markdown 파일 이름을 `index.md`로 하면, 같은
폴더에 있는 다른 파일이 페이지 옆에 함께 올라갑니다. 본문에서는 파일 이름만 쓰면 됩니다.

```md
![복제본 세 개가 상태를 주고받는 모습](replicas.svg)
```

[Markdown이 어떻게 보이는지](@/posts/markdown/index.ko.md)가 이렇게 만든 페이지입니다. 그 노트의
그림은 같은 폴더에 있는 파일입니다.

## 파일 이름에 쓴 날짜

파일 이름이 날짜로 시작하면 그 날짜가 페이지의 날짜가 되고, 주소에서는 날짜가 빠집니다. 이 노트의
파일 이름은 `2026-10-12-zola-files.ko.md`입니다. front matter에 `date`를 쓰지 않았는데도 10월
12일로 표시되고, 주소는 `/zola-files/`로 끝납니다.

## 주소 바꾸기

front matter의 두 항목으로 페이지가 올라갈 주소를 바꿀 수 있습니다.

`slug`
: 파일 이름 부분만 바꿉니다. 위쪽 폴더 경로는 그대로 붙습니다.

`path`
: 폴더 경로까지 포함해서 주소 전체를 바꿉니다.

```toml
slug = "files"                 # /posts/files/
path = "guides/zola/files"     # /guides/zola/files/
```

## 주소를 옮긴 페이지 {#aliases}

페이지 주소를 바꾸더라도 예전 주소로 들어오는 사람이 있습니다. `aliases`에 예전 주소를 적어 두면,
Zola가 그 주소마다 새 주소로 보내 주는 작은 페이지를 만들어 둡니다.

```toml
aliases = ["ko/posts/files-become-pages"]
```

이 노트에 실제로 이렇게 적혀 있어서, 이 사이트의 `/ko/posts/files-become-pages/`로 들어가면
여기로 옵니다.

## 아직 공개하지 않을 글

`draft = true`를 쓰면 페이지가 사이트에서 빠집니다. 공개하기 전에 확인하고 싶을 때는
`zola serve --drafts`나 `zola build --drafts`로 초안까지 포함해서 볼 수 있습니다.

폴더는 파일을 담는 것 말고도 하는 일이 있습니다. [다음 노트](@/posts/zola-sections.ko.md)에서
섹션을 다룹니다.
