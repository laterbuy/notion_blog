+++
title = "코드, 알림 상자, 목차"
date = 2026-11-27
description = "Zola 설정 몇 줄로 노트에 쓸 수 있게 되는 것들."

[taxonomies]
tags = ["안내", "markdown"]
series = ["void 쓰기"]

[extra]
series_order = 6
toc = true
+++

Zola에는 기본으로 꺼져 있는 Markdown 기능이 여럿 있습니다. 아래 기능은 모두 `config.toml`에 한 줄을
추가하면 켜지고, 켜면 테마가 알맞게 그려 줍니다. 이 노트 맨 위에 목차가 있는 것도 front matter에서
목차를 켰기 때문입니다.

## 코드에 색 입히기

밝은 화면용과 어두운 화면용 테마를 하나씩 지정합니다. 코드의 색은 화면을 따라 바뀝니다. 시스템
설정이 바뀌거나 헤더의 전환 버튼을 누르면 코드도 같이 바뀝니다.

```toml
[markdown.highlighting]
light_theme = "github-light"
dark_theme = "github-dark"
```

```rust
/// 증가만 하는 카운터. 복제본마다 칸을 하나씩 가진다.
#[derive(Clone, Default)]
struct GCounter {
    slots: Vec<u64>,
}

impl GCounter {
    fn merge(&mut self, other: &GCounter) {
        for (mine, theirs) in self.slots.iter_mut().zip(&other.slots) {
            *mine = (*mine).max(*theirs);
        }
    }
}
```

코드 블록에 `linenos`를 붙이면 줄 번호가 나옵니다.

```python,linenos
def value(slots: list[int]) -> int:
    """각 복제본이 센 값을 모두 더하면 전체 값이 된다."""
    return sum(slots)
```

## 알림 상자

인용문 첫 줄에 종류를 쓰면 알림 상자가 됩니다.

```toml
[markdown]
github_alerts = true
```

```md
> [!NOTE]
> 복제본은 서로 같아지기 전에도 응답할 수 있습니다.
```

> [!NOTE]
> 복제본은 서로 같아지기 전에도 응답할 수 있습니다.

> [!TIP]
> 병합이 교환법칙을 만족하면 메시지가 도착하는 순서를 신경 쓰지 않아도 됩니다.

> [!IMPORTANT]
> 한 번 병합한 상태는 되돌릴 수 없습니다.

> [!WARNING]
> 시계를 카운터처럼 쓰면 안 됩니다. 두 복제본이 같은 시각을 읽을 수 있습니다.

> [!CAUTION]
> 카운터에서 칸을 지우면 그 복제본이 센 값이 사라집니다.

## 용어 목록

용어를 한 줄에 쓰고, 다음 줄을 쌍점으로 시작해 뜻을 씁니다.

```toml
[markdown]
definition_list = true
```

복제본
: 상태의 사본. 다른 복제본을 기다리지 않고 쓰기를 받는다.

병합
: 두 복제본이 만났을 때 서로의 상태를 합치는 일.

## 목차

front matter의 `[extra]`에 `toc = true`를 쓰면 노트 맨 위에 제목 목록이 접힌 상태로 나옵니다. 모든
노트에 목차를 넣으려면 `config.toml`의 `[extra]`에 `toc = true`를 쓰세요.

### 제목 링크

`insert_anchor_links`를 켜면 제목마다 그 위치로 가는 링크가 생깁니다. 제목에 마우스를 올리면 뒤에
`#`이 보입니다.

```toml
[markdown]
insert_anchor_links = "right"
```

여러 언어, 페이지 나누기, 검색은 [마지막 노트](@/posts/site.ko.md)에서 다룹니다.
