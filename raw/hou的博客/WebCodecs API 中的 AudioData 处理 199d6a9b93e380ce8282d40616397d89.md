# WebCodecs API 中的 AudioData 处理

date: 2025-02-14
slug: AudioData processing in WebCodecs API
status: Published
tags: 总结, web
summary: WebCodecs API 中的 AudioData 处理：数据拷贝与音量调整
type: Post

## 概述


WebCodecs API 提供了对音频和视频数据的底层访问能力，其中 `AudioData` 对象用于表示解码后的音频数据。`AudioData` 支持两种数据存储格式：**交错（Interleaved）** 和 **分离（Planar）**。本文将详细讲解如何在这两种格式下拷贝音频数据、提取左右声道，并实现音量调整。


## 1. `AudioData` 的基本属性


`AudioData` 对象包含以下关键属性：

- **format**: 音频样本的格式（如 `"u8"`, `"s16"`, `"s32"`, `"f32"`，`"f32-planar"` 等）。
- **sampleRate**: 音频的采样率（如 44100 Hz）。
- **numberOfChannels**: 音频的声道数（如 2 表示立体声）。
- **numberOfFrames**: 音频帧的数量。
- **duration**: 音频的持续时间（以微秒为单位）。
- **allocationSize**: 音频数据的总大小（以字节为单位）。

---


## 2. 数据存储格式


`AudioData` 支持两种数据存储格式：


### 2.1 交错格式（Interleaved）


在交错格式中，所有声道的数据是交错存储的。例如，对于立体声（双声道）音频，数据存储方式如下：


复制


```text
[L0, R0, L1, R1, L2, R2, ..., Ln, Rn]
```

- `L0` 是左声道的第一个样本。
- `R0` 是右声道的第一个样本。
- `Ln` 和 `Rn` 分别是左声道和右声道的第 n 个样本。

### 2.2 分离格式（Planar）


在分离格式中，每个声道的数据存储在不同的平面中。例如，对于立体声音频，数据存储方式如下：


复制


```text
左声道: [L0, L1, L2, ..., Ln]
右声道: [R0, R1, R2, ..., Rn]
```

- `planeIndex = 0` 表示左声道。
- `planeIndex = 1` 表示右声道。

---


## 3. 数据拷贝与声道提取


### 3.1 交错格式的数据拷贝与声道提取


对于交错格式，可以通过遍历数组并分离左右声道的数据：


```javascript
function copyInterleavedChannels(audioData) {
    // 检查音频格式
    if (audioData.format !== 'f32') {
        throw new Error('Only f32 format is supported in this example.');
    }

    // 创建缓冲区来存储音频数据
    const numberOfChannels = audioData.numberOfChannels;
    const numberOfFrames = audioData.numberOfFrames;
    const buffer = new Float32Array(numberOfChannels * numberOfFrames);

    // 拷贝数据到缓冲区
    audioData.copyTo(buffer, 0); // 假设是 Interleaved 格式

    // 分离左右声道
    const leftChannel = new Float32Array(numberOfFrames);
    const rightChannel = new Float32Array(numberOfFrames);

    for (let i = 0; i < numberOfFrames; i++) {
        leftChannel[i] = buffer[i * numberOfChannels]; // 左声道
        rightChannel[i] = buffer[i * numberOfChannels + 1]; // 右声道
    }

    return { leftChannel, rightChannel };
}
```


### 3.2 分离格式的数据拷贝与声道提取


对于分离格式，可以通过 `copyTo()` 方法分别拷贝每个平面的数据：


```javascript
function copyPlanarChannels(audioData) {
    // 检查音频格式
    if (audioData.format !== 'f32') {
        throw new Error('Only f32 format is supported in this example.');
    }

    const numberOfFrames = audioData.numberOfFrames;

    // 创建缓冲区来存储左声道数据
    const leftChannel = new Float32Array(numberOfFrames);
    audioData.copyTo(leftChannel, 0); // planeIndex = 0（左声道）

    // 创建缓冲区来存储右声道数据
    const rightChannel = new Float32Array(numberOfFrames);
    audioData.copyTo(rightChannel, 1); // planeIndex = 1（右声道）

    return { leftChannel, rightChannel };
}
```


---


## 4. 音量调整


音量调整的核心思想是对每个音频样本乘以一个增益因子（gain）。以下是实现步骤：


### 4.1 音量调整的基本原理

- 如果 `gain > 1`，音量增大。
- 如果 `gain < 1`，音量减小。
- 对于浮点格式（如 `"f32"`），通常不需要裁剪。
- 对于整数格式（如 `"s16"`），需要确保样本值在有效范围内。

### 4.2 音量调整的实现


以下是一个完整的示例，展示如何调整分离格式音频的音量：


```javascript
function adjustPlanarVolume(audioData, gain) {
    // 检查音频格式
    if (audioData.format !== 'f32') {
        throw new Error('Only f32 format is supported in this example.');
    }

    const numberOfFrames = audioData.numberOfFrames;

    // 拷贝左声道数据并调整音量
    const leftChannel = new Float32Array(numberOfFrames);
    audioData.copyTo(leftChannel, 0); // planeIndex = 0（左声道）
    for (let i = 0; i < leftChannel.length; i++) {
        leftChannel[i] *= gain;
    }

    // 拷贝右声道数据并调整音量
    const rightChannel = new Float32Array(numberOfFrames);
    audioData.copyTo(rightChannel, 1); // planeIndex = 1（右声道）
    for (let i = 0; i < rightChannel.length; i++) {
        rightChannel[i] *= gain;
    }

    return { leftChannel, rightChannel };
}
```


---


## 5. 总结


### 5.1 交错格式（Interleaved）

- 数据存储方式：`[L0, R0, L1, R1, ..., Ln, Rn]`。
- 提取左右声道：通过遍历数组，分离左右声道的数据。
- 示例代码：

    ```javascript
    const { leftChannel, rightChannel } = copyInterleavedChannels(audioData);
    ```


### 5.2 分离格式（Planar）

- 数据存储方式：左声道和右声道分别存储在不同的平面中。
- 提取左右声道：通过 `copyTo()` 方法分别拷贝每个平面的数据。
- 示例代码：

    ```javascript
    const { leftChannel, rightChannel } = copyPlanarChannels(audioData);
    ```


### 5.3 音量调整

- 对每个声道的样本乘以增益因子 `gain`。
- 对于浮点格式（如 `"f32"`），通常不需要裁剪。
- 示例代码：

    ```javascript
    const { leftChannel, rightChannel } = adjustPlanarVolume(audioData, 0.5);
    ```


通过以上方法，你可以根据音频数据的存储格式（交错或分离），提取左右声道并调整音量。这些技术点对于音频处理、混音、滤波等场景非常重要。


## 参考： 

1. [AudioData](https://developer.mozilla.org/en-US/docs/Web/API/AudioData)
