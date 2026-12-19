+++
title = "Math"
date = 2026-11-25
description = "Equations are MathML, drawn by the browser."

[taxonomies]
tags = ["guide", "math"]
series = ["using void"]

[extra]
series_order = 5

+++

Equations on this site are [MathML](https://www.w3.org/TR/mathml-core/ "MathML Core"). The browser lays them out itself,
with the math font of the system: there is no script to run and no font to download.

In a sentence, an equation such as <math><msub><mi>s</mi><mn>1</mn></msub><mo>⊔</mo><msub><mi>s</mi><mn>2</mn></msub><mo>=</mo><msub><mi>s</mi><mn>2</mn></msub><mo>⊔</mo><msub><mi>s</mi><mn>1</mn></msub></math> follows the size and the colour of the text around
it. On its own, it is laid on a field.

<math display="block"><mrow><mrow><mspace/><mi>Attention</mi></mrow><mo>&ApplyFunction;</mo><mrow><mo stretchy="false">(</mo><mi>Q</mi><mo>,</mo><mi>K</mi><mo>,</mo><mi>V</mi><mo stretchy="false">)</mo></mrow></mrow><mo>=</mo><mrow><mrow><mspace/><mi>softmax</mi></mrow><mo lspace="0.1667em">&ApplyFunction;</mo><mrow><mo>(</mo><mfrac><mrow><mi>Q</mi><msup><mi>K</mi><mi>T</mi></msup></mrow><msqrt><msub><mi>d</mi><mi>k</mi></msub></msqrt></mfrac><mo rspace="0.1667em">)</mo></mrow></mrow><mi>V</mi></math>

## Where the MathML comes from

Zola does not turn LaTeX or Typst into MathML yet, so a note holds the MathML itself. Nobody
writes that by hand. The equations of this page were written in LaTeX and in Typst, converted
once, and pasted in.

This LaTeX, converted with [math-core](https://github.com/tmke8/math-core "math-core: LaTeX to MathML Core"):

```latex
\begin{pmatrix} a & b \\ c & d \end{pmatrix}
\begin{pmatrix} x \\ y \end{pmatrix}
= \begin{pmatrix} ax + by \\ cx + dy \end{pmatrix}
```

<math display="block"><mrow><mo>(</mo><mtable displaystyle="false" scriptlevel="0"><mtr><mtd><mi>a</mi></mtd><mtd><mi>b</mi></mtd></mtr><mtr><mtd><mi>c</mi></mtd><mtd><mi>d</mi></mtd></mtr></mtable><mo rspace="0.1667em">)</mo></mrow><mrow><mo>(</mo><mtable displaystyle="false" scriptlevel="0"><mtr><mtd><mi>x</mi></mtd></mtr><mtr><mtd><mi>y</mi></mtd></mtr></mtable><mo>)</mo></mrow><mo>=</mo><mrow><mo>(</mo><mtable displaystyle="false" scriptlevel="0"><mtr><mtd><mi>a</mi><mi>x</mi><mo>+</mo><mi>b</mi><mi>y</mi></mtd></mtr><mtr><mtd><mi>c</mi><mi>x</mi><mo>+</mo><mi>d</mi><mi>y</mi></mtd></mtr></mtable><mo>)</mo></mrow></math>

And this Typst, converted with the [HTML export](https://typst.app/docs/reference/html/ "Typst: HTML export") of its compiler:

```
(a + b)^2 &= a^2 + 2 a b + b^2 \
(a - b)^2 &= a^2 - 2 a b + b^2
```

<math display="block"><mtable class="multiline-equation aligned"><mtr><mtd><msup><mrow><mo>(</mo><mrow><mi>𝑎</mi><mo>+</mo><mi>𝑏</mi></mrow><mo>)</mo></mrow><mn>2</mn></msup></mtd><mtd><mo form="infix">=</mo><msup><mi>𝑎</mi><mn>2</mn></msup><mo>+</mo><mn>2</mn><mi>𝑎</mi><mi>𝑏</mi><mo>+</mo><msup><mi>𝑏</mi><mn>2</mn></msup></mtd></mtr><mtr><mtd><msup><mrow><mo>(</mo><mrow><mi>𝑎</mi><mo>−</mo><mi>𝑏</mi></mrow><mo>)</mo></mrow><mn>2</mn></msup></mtd><mtd><mo form="infix">=</mo><msup><mi>𝑎</mi><mn>2</mn></msup><mo>−</mo><mn>2</mn><mi>𝑎</mi><mi>𝑏</mi><mo>+</mo><msup><mi>𝑏</mi><mn>2</mn></msup></mtd></mtr></mtable></math>

The theme carries the few CSS rules that MathML written by Typst needs to align its rows, as
above, or the branches of a function defined by cases.

<math display="block"><mi>𝑓</mi><mrow><mo>(</mo><mi>𝑥</mi><mo>)</mo></mrow><mo>=</mo><mrow><mo>{</mo><mtable class="cases"><mtr><mtd><msup><mi>𝑥</mi><mn>2</mn></msup><mspace width="0.2222em"/></mtd><mtd><mtext>if</mtext><mspace width="0.2222em"/><mi>𝑥</mi><mo>≥</mo><mn>0</mn></mtd></mtr><mtr><mtd><mo>−</mo><mi>𝑥</mi><mspace width="0.2222em"/></mtd><mtd><mtext>if</mtext><mspace width="0.2222em"/><mi>𝑥</mi><mo>&lt;</mo><mn>0</mn></mtd></mtr></mtable></mrow></math>

## Numbers and references

An equation can carry a number, and the text can point at it: the Gaussian integral is
<math><mtext><a href="#gauss">(1)</a></mtext></math>.

<math display="block"><mtable displaystyle="true" scriptlevel="0" style="width: 100%"><mtr><mtd style="width: 50%"></mtd><mtd><msubsup><mo lspace="0">∫</mo><mrow><mo lspace="0" rspace="0">−</mo><mi>∞</mi></mrow><mi>∞</mi></msubsup><msup><mi>e</mi><mrow><mo lspace="0" rspace="0">−</mo><msup><mi>x</mi><mn>2</mn></msup></mrow></msup><mspace width="0.16666667em"/><mi>d</mi><mi>x</mi><mo>=</mo><msqrt><mi>π</mi></msqrt></mtd><mtd style="width: 50%;text-align: right;justify-items: end;" id="gauss"><mtext>(1)</mtext></mtd></mtr></mtable></math>

## Wide equations

A field scrolls sideways when an equation is wider than the column, so the page never does.

<math display="block"><msub><mi>𝐷</mi><mtext>KL</mtext></msub><mrow><mo>(</mo><mrow><mi>𝑃</mi><mspace width="0.2222em"/><mo stretchy="false">‖</mo><mspace width="0.2222em"/><mi>𝑄</mi></mrow><mo>)</mo></mrow><mo>=</mo><munder><mo form="prefix" lspace="0em">∑</mo><mrow><mi>𝑥</mi><mo lspace="0em" rspace="0em">∈</mo><mi>𝒳︀</mi></mrow></munder><mi>𝑃</mi><mrow><mo>(</mo><mi>𝑥</mi><mo>)</mo></mrow><mo form="prefix" lspace="0.16666666666666666em" rspace="0.16666666666666666em">log</mo><mfrac><mrow><mi>𝑃</mi><mrow><mo>(</mo><mi>𝑥</mi><mo>)</mo></mrow></mrow><mrow><mi>𝑄</mi><mrow><mo>(</mo><mi>𝑥</mi><mo>)</mo></mrow></mrow></mfrac></math>

Inline equations wrap with the text. A key has <math><msub><mi>d</mi><mi>k</mi></msub></math> dimensions, sorting takes <math><mi>O</mi><mo stretchy="false">(</mo><mi>n</mi><mspace width="0.1667em"/><mrow><mrow><mspace/><mi>log</mi></mrow><mo lspace="0.1667em">&ApplyFunction;</mo><mi>n</mi></mrow><mo stretchy="false">)</mo></math>, and
<math><msubsup><mo lspace="0em">∫</mo><mrow><mo>−</mo><mi>∞</mi></mrow><mi>∞</mi></msubsup><msup><mi>𝑒</mi><mrow><mo>−</mo><msup><mi>𝑥</mi><mn>2</mn></msup></mrow></msup><mspace width="0.1667em"/><mo form="prefix" lspace="0em" rspace="0em">d</mo><mi>𝑥</mi><mo>=</mo><msqrt><mi>𝜋</mi></msqrt></math> is the integral above, written in a sentence.
