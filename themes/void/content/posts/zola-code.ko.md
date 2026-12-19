+++
title = "코드 블록 옵션"
date = 2026-10-15
description = "코드 블록의 언어 이름 뒤에 쓸 수 있는 것들. 줄 번호, 줄 강조, 줄 숨기기, 파일 이름."

[taxonomies]
tags = ["zola", "markdown"]
series = ["Zola 쓰기"]

[extra]
series_order = 4
+++

코드 블록은 백틱 세 개 뒤에 언어 이름을 씁니다. Zola는 그 뒤에 쉼표로 이어 쓴 옵션도 읽습니다.

코드에 색이 입혀지려면 사이트 설정이 필요합니다. `config.toml`에 `[markdown.highlighting]`이
없으면 아래 블록은 모두 단색으로 나옵니다. 켜는 방법은
[코드, 알림 상자, 목차](@/posts/blocks.ko.md)에 있습니다.

## 줄 번호

`linenos`를 쓰면 줄 번호가 붙습니다. 코드의 일부만 가져왔을 때는 `linenostart`로 시작 번호를
정합니다.

````md
```rust,linenos,linenostart=20
````

```rust,linenos,linenostart=20
impl GCounter {
    fn merge(&mut self, other: &GCounter) {
        for (mine, theirs) in self.slots.iter_mut().zip(&other.slots) {
            *mine = (*mine).max(*theirs);
        }
    }
}
```

## 줄 강조

`hl_lines`로 특정 줄을 강조합니다. 줄 하나나 범위를 쓰고, 여러 개면 공백으로 구분합니다. 줄 수는
`linenostart`와 상관없이 블록의 첫 줄을 1로 셉니다.

````md
```rust,hl_lines=3-5
````

```rust,hl_lines=3-5
impl GCounter {
    fn merge(&mut self, other: &GCounter) {
        for (mine, theirs) in self.slots.iter_mut().zip(&other.slots) {
            *mine = (*mine).max(*theirs);
        }
    }
}
```

## 줄 숨기기

`hide_lines`에 쓴 줄은 화면에 나오지 않습니다. 원본에는 코드가 온전히 남아 있으므로, 그대로
컴파일하거나 테스트할 수 있습니다.

````md
```rust,hide_lines=1-2
````

```rust,hide_lines=1-2
use std::cmp::max;

fn merge(a: u64, b: u64) -> u64 {
    max(a, b)
}
```

## 파일 이름

언어 뒤에 쓴 그 밖의 값은 `data-` 속성으로 블록에 남습니다. void는 `name`을 코드 위에 표시합니다.

````md
```rust,name=counter.rs
````

```rust,name=counter.rs
struct GCounter {
    slots: Vec<u64>,
}
```

노트에는 글과 코드 말고도 넣을 수 있는 것이 있습니다. [다음 노트](@/posts/zola-templates.ko.md)에서는
본문 안에서 값을 계산해 넣는 방법을 다룹니다.
