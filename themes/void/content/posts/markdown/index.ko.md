+++
title = "Markdown이 어떻게 보이는지"
date = 2026-11-24
description = "노트에 쓸 수 있는 요소를 테마가 그린 모습 그대로 모았습니다."

[taxonomies]
tags = ["안내", "markdown"]
series = ["void 쓰기"]

[extra]
series_order = 4
+++

본문은 시스템의 산세리프 글꼴로, 그 밖의 부분은 고정폭 글꼴로 표시됩니다. 문단 안에는 **굵은
글씨**, *기울인 글씨*, `인라인 코드`, [링크](https://www.getzola.org), 각주를 쓸 수 있습니다.[^fonts]

## 목록

- 목록 항목
- 조금 긴 항목입니다. 줄이 넘어갔을 때 둘째 줄이 어디서 시작하는지 보려고 일부러 길게
  썼습니다
  - 한 단계 안쪽 항목
  - 같은 단계의 다른 항목

1. 번호가 있는 항목
2. 두 번째 항목
3. 세 번째 항목

## 인용

> 중요한 것은 복제본이 갈라지느냐가 아니라, 갈라진 뒤에 언제든 다시 합칠 수 있느냐다.

## 코드

```rust
/// 증가만 하는 두 카운터를 합친다.
fn merge(a: u64, b: u64) -> u64 {
    a.max(b)
}
```

## 표

| 성질 | 뜻 |
| --- | --- |
| 교환법칙 | 어느 쪽을 먼저 병합해도 결과가 같다 |
| 결합법칙 | 어떻게 묶어서 병합해도 결과가 같다 |
| 멱등성 | 같은 상태를 다시 병합해도 변하지 않는다 |

## 그림

그림만 있는 문단은 점 격자 위에 놓이고, 두 귀퉁이에 모서리 표시가 붙습니다.

![복제본 세 개가 상태를 주고받으며 같아지는 과정](replicas.svg)

수식만 있는 문단도 같은 모양으로 나옵니다.

<math display="block"><mrow><mrow><mspace/><mi>Attention</mi></mrow><mo>&ApplyFunction;</mo><mrow><mo stretchy="false">(</mo><mi>Q</mi><mo>,</mo><mi>K</mi><mo>,</mo><mi>V</mi><mo stretchy="false">)</mo></mrow></mrow><mo>=</mo><mrow><mrow><mspace/><mi>softmax</mi></mrow><mo lspace="0.1667em">&ApplyFunction;</mo><mrow><mo>(</mo><mfrac><mrow><mi>Q</mi><msup><mi>K</mi><mi>T</mi></msup></mrow><msqrt><msub><mi>d</mi><mi>k</mi></msub></msqrt></mfrac><mo rspace="0.1667em">)</mo></mrow></mrow><mi>V</mi></math>

## 가로줄

가로줄은 점선으로 나옵니다.

---

## 제목

### 3단계 제목

제목은 4단계까지 쓸 수 있습니다. 그보다 깊이 들어가야 한다면 노트를 둘로 나누는 편이 낫습니다.

#### 4단계 제목

[^fonts]: 글꼴 파일은 내려받지 않습니다. 테마는 `system-ui`와 `ui-monospace`만 씁니다.
