# 【webcodecs】视频编码相关概念及接口

date: 2025-04-21
slug: 视频编码相关概念及接口
status: Published
tags: 学习, web
summary: 视频编码相关概念及接口
type: Post

# 颜色空间


## **RGB**


RGB相对比较简单。顾名思义，它就是指图像的每一个像素都有R、G、B三个值。RGB是我们平常遇到最多的一种图像颜色空间，比如摄像头采集的原始图像就是RGB图像，且显示器显示的图像也是RGB图像。


一般来说，**我们的RGB图像，每一个像素都是分别存储R、G、B三个值，且三个值依次排列存储**。比如对于一张8bit位深的RGB图，每个值占用一个字节。但是，需要注意的是RGB图像像素中R、G、B三个值并不一定是按R、G、B顺序排列的，也有可能是B、G、R顺序排列。


比如OpenCV就经常使用BGR的排列方式来存储图像，一般桌面采集的原始数据是BGR。


![image.png](%E3%80%90webcodecs%E3%80%91%E8%A7%86%E9%A2%91%E7%BC%96%E7%A0%81%E7%9B%B8%E5%85%B3%E6%A6%82%E5%BF%B5%E5%8F%8A%E6%8E%A5%E5%8F%A3/image.png)


虽然RGB比较简单，同时在图像处理的时候也经常会用到。但是在视频领域，我们更多地是使用YUV颜色空间来表示图像的。这是因为R、G、B三个颜色是有相关性的，所以不太方便做图像压缩编码。


## **YUV**


YUV跟RGB类似，也是一种颜色空间，最早主要是用于电视系统与模拟视频领域。现在视频领域基本都是使用YUV颜色空间。


跟RGB图像中R、G、B三个通道都跟色彩信息相关这种特点不同，**YUV图像将亮度信息Y与色彩信息U、V分离开来。Y表示亮度，是图像的总体轮廓，称之为Y分量。U、V表示色度，主要描绘图像的色彩等信息，分别称为U分量和V分量**。这样一张图像如果没有了色度信息U、V，只剩下亮度Y，则依旧是一张图像，只不过是一张黑白图像。



在以前，世界上只有黑白电视机，每一帧电视画面都是黑白的，没有色彩信息。当然黑白电视机也不支持显示彩色图像。后来随着技术的发展，出现了彩色电视机，每一帧画面都是有颜色信息的，那当然我们可以使用RGB、YUV等颜色空间来表示一帧图像。


但是考虑到兼容老的黑白电视机，如果使用RGB表示图像，那么黑白电视机就没办法播放。这是因为R、G、B三个通道都是彩色的，而Y、U、V就可以。因为黑白电视机可以使用Y分量，Y分量就是黑白图像，而且包含了图像的总体轮廓信息，只是没有色彩信息而已。


**YUV主要分为YUV 4:4:4、YUV 4:2:2、YUV 4:2:0这几种常用的类型**。其中最常用的又是YUV 4:2:0。这三种类型的YUV主要的区别就是U、V分量像素点的个数和采集方式。

YUV 4:4:4就是每一个Y就对应一个U和一个V；而YUV 4:2:2则是每两个Y共用一个U、一个V；YUV 4:2:0则是每四个Y共用一个U、V。可以通过图片来清晰地看一下三种YUV类型的区别。具体如下图所示：


![image.png](%E3%80%90webcodecs%E3%80%91%E8%A7%86%E9%A2%91%E7%BC%96%E7%A0%81%E7%9B%B8%E5%85%B3%E6%A6%82%E5%BF%B5%E5%8F%8A%E6%8E%A5%E5%8F%A3/image%201.png)


![image.png](%E3%80%90webcodecs%E3%80%91%E8%A7%86%E9%A2%91%E7%BC%96%E7%A0%81%E7%9B%B8%E5%85%B3%E6%A6%82%E5%BF%B5%E5%8F%8A%E6%8E%A5%E5%8F%A3/image%202.png)


![image.png](%E3%80%90webcodecs%E3%80%91%E8%A7%86%E9%A2%91%E7%BC%96%E7%A0%81%E7%9B%B8%E5%85%B3%E6%A6%82%E5%BF%B5%E5%8F%8A%E6%8E%A5%E5%8F%A3/image%203.png)


总的来说：

1. YUV 4:4:4，每一个Y对应一组UV。
2. YUV 4:2:2，每两个Y共用一组UV。
3. YUV 4:2:0，每四个Y共用一组UV。

4 x 4像素的YUV 4:2:0只需要24个字节相比RGB图像需要48个字节，存储的大小少了一半。也就是说，如果是8bit图像，RGB每一个像素需要3个字节。而YUV 4:2:0只需要1.5个字节。


# **WebCodecs 核心 API**


![image.png](%E3%80%90webcodecs%E3%80%91%E8%A7%86%E9%A2%91%E7%BC%96%E7%A0%81%E7%9B%B8%E5%85%B3%E6%A6%82%E5%BF%B5%E5%8F%8A%E6%8E%A5%E5%8F%A3/image%204.png)


**视频**

- 原始图像数据： [**VideoFrame(opens new window)**](https://developer.mozilla.org/en-US/docs/Web/API/VideoFrame)
- 图像编码器： [**VideoEncoder(opens new window)**](https://developer.mozilla.org/en-US/docs/Web/API/VideoEncoder)
- 压缩图像数据： [**EncodedVideoChunk(opens new window)**](https://developer.mozilla.org/en-US/docs/Web/API/EncodedVideoChunk)
- 图像解码器： [**VideoDecoder(opens new window)**](https://developer.mozilla.org/en-US/docs/Web/API/VideoDecoder)

数据转换关系：


```text
VideoFrame -> VideoEncoder => EncodedVideoChunk -> VideoDecoder => VideoFrame
```


![image.png](%E3%80%90webcodecs%E3%80%91%E8%A7%86%E9%A2%91%E7%BC%96%E7%A0%81%E7%9B%B8%E5%85%B3%E6%A6%82%E5%BF%B5%E5%8F%8A%E6%8E%A5%E5%8F%A3/image%205.png)


![image.png](%E3%80%90webcodecs%E3%80%91%E8%A7%86%E9%A2%91%E7%BC%96%E7%A0%81%E7%9B%B8%E5%85%B3%E6%A6%82%E5%BF%B5%E5%8F%8A%E6%8E%A5%E5%8F%A3/image%206.png)


# web视频编码


`WebCodecs` 的首次发布在 **2020年**。这个版本的目标是通过浏览器直接访问硬件加速的编码和解码功能，尤其是在低延迟视频应用（如 WebRTC）和媒体编辑应用中使用。


### 主要特性：

- 提供了 `VideoDecoder` 和 `VideoEncoder`，用于低延迟的视频解码和编码，支持视频帧大小、编码质量、比特率、关键帧间隔等配置。
- 提供了 `AudioDecoder` 和 `AudioEncoder`，用于音频流的解码和编码。
- 支持对常见的视频格式（如H.264、VP8、VP9、AV1）的编解码，对多个平台（Windows、macOS、Linux）硬件加速的全面支持。

**对于视频的编码的配置项：**


```javascript
interface VideoEncoderConfig {
    alpha?: AlphaOption | undefined;  // "discard" | "keep"
    avc?: AvcEncoderConfig | undefined; // "annexb" | "avc"
    bitrate?: number | undefined;
    bitrateMode?: VideoEncoderBitrateMode | undefined;  //  "constant" | "quantizer" | "variable"  // 建议用 "variable"
    codec: string; // 'h264' | 'vp8' | 'vp9'
    displayHeight?: number | undefined;
    displayWidth?: number | undefined;
    framerate?: number | undefined;
    hardwareAcceleration?: HardwarePreference | undefined;  // "no-preference" | "prefer-hardware" | "prefer-software"
    height: number;
    latencyMode?: LatencyMode | undefined;  //  "quality" | "realtime"   建议用 "realtime" 
    scalabilityMode?: string | undefined;
    width: number;
}
// 实际测试 10 -50, 小于10会报错, 且quantizer设置大小产生的帧数据大小差异很大（有效）
encoder.encode(frame, { keyFrame: insert_keyframe, avc: {quantizer: 0-50} });
```


# **视频帧处理**


在浏览器中一般配合使用 `canvas` 对 `VideoFrame` 进行处理，如：

- 降低视频分辨率
    1. 绘制 `VideoFrame` 到一个低分辨率 `canvas`， `ctx.draw(videoFrame, 0, 0)`
    2. 再创建新的 `VideoFrame`， `new VideoFrame(canvas, {...})`
- 裁剪视频画面；使用 `ctx.draw` 后面的定位参数，绘制 `VideoFrame` 指定区域
- 叠加视频、图片、文字等；先绘制 `VideoFrame` 再绘制其他元素
- 降低帧率，平均抽取丢掉多余帧；如 60FPS -> 30FPS，大概每两帧丢掉一帧不绘制
- 滤镜、抠图、特效等复杂图形处理；使用 WebGL 或 WebGPU

[getH264.html](%E3%80%90webcodecs%E3%80%91%E8%A7%86%E9%A2%91%E7%BC%96%E7%A0%81%E7%9B%B8%E5%85%B3%E6%A6%82%E5%BF%B5%E5%8F%8A%E6%8E%A5%E5%8F%A3/getH264.html)
