+++
title = "빌드하고 올리기"
date = 2026-10-17
description = "Zola의 명령 네 가지, 빌드하면 만들어지는 파일, 호스팅에 필요한 것."

[taxonomies]
tags = ["zola"]
series = ["Zola 쓰기"]

[extra]
series_order = 6
+++

Zola는 실행 파일 하나이고, 명령은 네 가지입니다.

| 명령 | 하는 일 |
| --- | --- |
| `zola init` | 몇 가지를 묻고 새 사이트의 폴더를 만듭니다 |
| `zola serve` | 사이트를 빌드해 내 컴퓨터에서 띄우고, 파일이 바뀌면 다시 빌드합니다 |
| `zola build` | 사이트를 `public` 폴더에 만듭니다 |
| `zola check` | 파일을 쓰지 않고 빌드만 해 보고, 외부 링크에 실제로 접속해 검사합니다 |

## 글을 쓰는 동안

```sh
zola serve
zola serve --drafts --open
```

`http://127.0.0.1:1111`에서 사이트를 볼 수 있습니다. `base_url`에 무엇을 썼든 모든 주소가 내
컴퓨터를 가리키고, 파일을 저장하면 페이지가 새로 고쳐집니다. 템플릿 오류나 깨진 링크는 터미널에
표시되고, 화면에는 마지막으로 성공한 페이지가 남아 있습니다.

## 빌드

```sh
zola build
```

`public`에 사이트 전체가 만들어집니다. 지금 보고 있는 이 사이트는 이렇게 생겼습니다.

```
public/
├── index.html              홈
├── posts/…                 노트마다 폴더 하나, 함께 둔 파일 포함
├── tags/… series/…         taxonomy
├── ko/…                    같은 구조의 한국어판
├── 404.html
├── atom.xml                피드
├── sitemap.xml
├── robots.txt
├── search_index.en.json    검색 페이지가 읽는 색인
├── processed_images/…      크기를 줄인 그림
└── void.css                `static`의 파일은 그대로 복사
```

이 중에는 설정을 켜야 만들어지는 파일도 있고, 끄지 않으면 항상 만들어지는 파일도 있습니다.

| 파일 | 설정 |
| --- | --- |
| `atom.xml` | `generate_feeds = true`. `feed_limit`로 최근 글 몇 개만 넣을 수 있습니다 |
| `search_index.en.json` | `build_search_index = true` |
| `sitemap.xml` | `generate_sitemap = false`로 끄지 않으면 만들어집니다 |
| `robots.txt` | `generate_robots_txt = false`로 끄지 않으면 만들어집니다 |

빌드 결과의 모든 주소는 `base_url`로 시작합니다. 미리보기용처럼 다른 주소로 같은 사이트를
빌드하려면 명령줄에서 주소를 지정합니다.

```sh
zola build --base-url https://preview.example.org
zola build --output-dir /var/www/site --force
zola build --minify
```

## 호스팅

`public`에는 정적 파일만 들어 있습니다. 정적 파일을 올릴 수 있는 곳이면 어디든 되고, 서버에서
따로 실행할 것이 없습니다. 폴더를 그대로 복사해 올리면 끝입니다.

이 사이트는 노트북에서 빌드한 결과를 GitHub Pages가 서비스하는 브랜치에 push합니다.
[배포 스크립트](https://github.com/1eedaegon/zola-theme-void/blob/main/scripts/deploy-demo.sh)는
서른 줄 남짓이고, 빌드하고 `public`을 커밋해서 push하는 것이 전부입니다.

호스팅 쪽에서 빌드하게 할 수도 있습니다. 그러려면 그쪽에 Zola를 원하는 버전으로 설치해야 하고,
내 컴퓨터에서 확인한 결과와 실제로 올라가는 결과가 완전히 같다고 보장할 수 없습니다.

Zola에 관한 노트는 여기까지입니다. 테마 사용법은 [void 설치하기](@/posts/install.ko.md)부터
보세요.
