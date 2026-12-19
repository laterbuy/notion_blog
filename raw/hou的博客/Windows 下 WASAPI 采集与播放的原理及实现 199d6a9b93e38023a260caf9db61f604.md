# Windows 下 WASAPI 采集与播放的原理及实现

date: 2025-02-13
slug: The principle and implementation of WASAPI collection and playback under Windows
status: Published
tags: 总结
summary: Windows 下 WASAPI 采集与播放的原理及实现
type: Post

## 1. 引言


WASAPI（Windows Audio Session API）是 Windows 操作系统提供的一种低延迟音频 API，用于音频采集和播放。WASAPI 提供了对音频设备的直接访问，允许开发者以较低的延迟和高性能的方式处理音频数据。本文将介绍 WASAPI 的基本原理，并通过 [wasapi-rs](https://github.com/HEnquist/wasapi-rs) 库的实现来展示如何在 Rust 中使用 WASAPI 进行音频采集和播放。


## 2. WASAPI 的基本原理


### 2.1 音频会话（Audio Session）


WASAPI 的核心概念是音频会话（Audio Session）。每个音频会话代表一个独立的音频流，可以是一个应用程序的音频输出或输入。音频会话允许应用程序独立控制音频流的音量、格式等属性。


### 2.2 共享模式和独占模式


WASAPI 支持两种音频模式：

- **共享模式（Shared Mode）**：多个应用程序可以共享同一个音频设备。WASAPI 会自动处理音频数据的混音和格式转换。
- **独占模式（Exclusive Mode）**：应用程序独占音频设备，可以直接控制音频数据的格式和处理流程。独占模式通常用于需要低延迟和高性能的音频应用。

### 2.3 音频客户端（Audio Client）


音频客户端（Audio Client）是 WASAPI 的核心接口，用于管理音频流的创建和控制。通过音频客户端，应用程序可以配置音频流的格式、缓冲区大小等参数，并启动或停止音频流。


### 2.4 音频捕获和渲染


WASAPI 提供了两种主要的音频操作：

- **音频捕获（Audio Capture）**：从音频输入设备（如麦克风）采集音频数据。
- **音频渲染（Audio Render）**：将音频数据发送到音频输出设备（如扬声器）进行播放。

## 3. WASAPI 的工作流程


### 3.1 初始化 WASAPI


在使用 WASAPI 之前，需要初始化 COM 库并获取音频设备的接口。通常，应用程序会使用 `IMMDeviceEnumerator` 接口枚举音频设备，并选择所需的输入或输出设备。


### 3.2 配置音频客户端


获取音频设备后，应用程序需要创建音频客户端并配置音频流的格式、缓冲区大小等参数。WASAPI 支持多种音频格式，包括 PCM、IEEE Float 等。


### 3.3 启动音频流


配置完成后，应用程序可以启动音频流。在共享模式下，WASAPI 会自动处理音频数据的混音和格式转换。在独占模式下，应用程序需要直接处理音频数据的格式转换和缓冲区管理。


### 3.4 处理音频数据


在音频流启动后，应用程序需要定期从音频捕获设备读取数据或向音频渲染设备写入数据。WASAPI 提供了回调机制，允许应用程序在音频数据可用时接收通知。


### 3.5 停止和释放资源


当音频流不再需要时，应用程序应停止音频流并释放相关资源。


## 4. 使用 wasapi-rs 实现音频采集和播放


[wasapi-rs](https://github.com/HEnquist/wasapi-rs) 是一个 Rust 库，提供了对 WASAPI 的封装，使得在 Rust 中使用 WASAPI 进行音频采集和播放变得更加简单。


### 4.1 安装 wasapi-rs


首先，在 `Cargo.toml` 中添加 `wasapi` 依赖：


```toml
[dependencies]
wasapi = "0.1"
```


### 4.2 音频采集示例


以下是一个使用 `wasapi-rs` 进行音频采集的简单示例：


```rust
use wasapi::*;
use std::fs::File;
use std::io::Write;

fn main() -> Result<(), Box<dyn std::error::Error>> {
    // 初始化 COM 库
    initialize_mta()?;

    // 获取默认的音频捕获设备
    let device = get_default_audio_endpoint(&Direction::Capture)?;

    // 创建音频客户端
    let audio_client = device.get_iaudioclient()?;

    // 配置音频格式
    let desired_format = WaveFormat::new(16, 16, &SampleType::Int, 44100, 2);
    let mix_format = audio_client.get_mixformat()?;
    println!("Mix format: {:?}", mix_format);

    // 初始化音频客户端
    audio_client.initialize_client(
        &desired_format,
        10000000, // 100ms 缓冲区
        &Direction::Capture,
        &ShareMode::Shared,
        true,
    )?;

    // 启动音频捕获
    audio_client.start()?;

    // 创建文件以保存捕获的音频数据
    let mut file = File::create("capture.raw")?;

    // 捕获音频数据
    let mut buffer = vec![0; desired_format.get_nblockalign() * 1024];
    loop {
        let packet_size = audio_client.get_next_packet_size()?;
        if packet_size == 0 {
            break;
        }

        let data = audio_client.get_buffer::<i16>(packet_size)?;
        file.write_all(&data)?;
        audio_client.release_buffer(packet_size)?;
    }

    // 停止音频捕获
    audio_client.stop()?;

    Ok(())
}
```


### 4.3 音频播放示例


以下是一个使用 `wasapi-rs` 进行音频播放的简单示例：


```rust
use wasapi::*;
use std::fs::File;
use std::io::Read;

fn main() -> Result<(), Box<dyn std::error::Error>> {
    // 初始化 COM 库
    initialize_mta()?;

    // 获取默认的音频渲染设备
    let device = get_default_audio_endpoint(&Direction::Render)?;

    // 创建音频客户端
    let audio_client = device.get_iaudioclient()?;

    // 配置音频格式
    let desired_format = WaveFormat::new(16, 16, &SampleType::Int, 44100, 2);
    let mix_format = audio_client.get_mixformat()?;
    println!("Mix format: {:?}", mix_format);

    // 初始化音频客户端
    audio_client.initialize_client(
        &desired_format,
        10000000, // 100ms 缓冲区
        &Direction::Render,
        &ShareMode::Shared,
        true,
    )?;

    // 启动音频渲染
    audio_client.start()?;

    // 打开音频文件
    let mut file = File::open("playback.raw")?;

    // 播放音频数据
    let mut buffer = vec![0; desired_format.get_nblockalign() * 1024];
    loop {
        let packet_size = audio_client.get_next_packet_size()?;
        if packet_size == 0 {
            break;
        }

        let mut data = audio_client.get_buffer::<i16>(packet_size)?;
        file.read_exact(&mut data)?;
        audio_client.release_buffer(packet_size)?;
    }

    // 停止音频渲染
    audio_client.stop()?;

    Ok(())
}
```


## 5. 总结


WASAPI 是 Windows 平台上强大的音频 API，提供了低延迟和高性能的音频采集和播放功能。通过 `wasapi-rs` 库，开发者可以方便地在 Rust 中使用 WASAPI 进行音频处理（录制播放）。
