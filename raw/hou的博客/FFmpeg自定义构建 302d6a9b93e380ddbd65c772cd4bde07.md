# FFmpeg自定义构建

date: 2026-02-09
slug: FFmpeg自定义构建
status: Draft
tags: 总结
summary: FFmpeg自定义构建
type: Post

# 背景


FFmpeg构建的难度在不同平台上差异显著，主要取决于**包管理工具的成熟度**、**编译工具链的复杂性**以及**依赖项的处理方式**。所以在github上搜索关键字 **ffmpeg build** 会有多个主流的高赞仓库来处理这个流程。


主流的构建仓库可以满足日常的使用，但是如果需要精简构建参数的话，需要使用一些小小的技巧，如果在本地构建的话可能会陷入绝望的无止尽的和环境斗争的过程中去。最终一事无成，筋疲力尽。


# 解决方式


可以使用github上成熟的构建仓库，修改构建参数和构建配置文件来处理。


## windows和linux


这两个系统可以参考 [https://github.com/BtbN/FFmpeg-Builds](https://github.com/BtbN/FFmpeg-Builds)：

1. 从[https://github.com/BtbN/FFmpeg-Builds](https://github.com/BtbN/FFmpeg-Builds) Fork一份代码到本地
2. 修改 build.yml，参考： [https://github.com/laterbuy/FFmpeg-Builds/commit/25a5e08fac3ec5504d56a926934905ea553c6f56](https://github.com/laterbuy/FFmpeg-Builds/commit/25a5e08fac3ec5504d56a926934905ea553c6f56)
3. 修改构建参数，参考：[https://github.com/laterbuy/FFmpeg-Builds/commit/79c9658e09ee553ab76f5c75ac500306523a1000](https://github.com/laterbuy/FFmpeg-Builds/commit/79c9658e09ee553ab76f5c75ac500306523a1000)

| 参数                                       | 功能 / 分类   | 说明                             |
| ---------------------------------------- | --------- | ------------------------------ |
| `--prefix=/ffbuild/prefix`               | 安装路径      | 编译安装后文件的根目录                    |
| `--pkg-config-flags=--static`            | 构建选项      | 强制 pkg-config 查找静态库            |
| `--pkg-config=pkg-config`                | 构建选项      | 指定 pkg-config 命令               |
| `--cross-prefix=x86_64-w64-mingw32-`     | 架构 / 交叉编译 | 交叉编译工具前缀                       |
| `--arch=x86_64`                          | 架构        | 目标架构 64 位                      |
| `--target-os=mingw32`                    | 架构 / 平台   | 目标系统 Windows (MinGW)           |
| `--enable-gpl`                           | 授权        | 启用 GPL 代码（如 libx264）           |
| `--enable-version3`                      | 授权        | 启用 GPLv3 / LGPLv3 功能           |
| `--disable-everything`                   | 基础        | 先禁用所有模块，只启用需要的功能               |
| `--enable-shared`                        | 构建类型      | 构建动态库                          |
| `--disable-static`                       | 构建类型      | 禁止构建静态库                        |
| `--enable-avcodec`                       | 模块        | 核心编码解码模块                       |
| `--enable-avformat`                      | 模块        | 封装 / 解封装模块                     |
| `--enable-avutil`                        | 模块        | 公共工具函数库                        |
| `--enable-swscale`                       | 模块        | 软件缩放 / 像素格式转换                  |
| `--enable-libx264`                       | 编码器       | 软件 H.264 编码                    |
| `--enable-libx265`                       | 编码器       | 软件 H.265 编码                    |
| `--enable-encoder=libx264`               | 编码器       | 显式 H.264 软件编码器                 |
| `--enable-encoder=libx265`               | 编码器       | 显式 H.265 软件编码器                 |
| `--enable-decoder=h264`                  | 解码器       | H.264 软件解码                     |
| `--enable-decoder=hevc`                  | 解码器       | H.265 软件解码                     |
| `--enable-libvpl`                        | 硬件加速库     | Intel oneVPL / QSV 支持          |
| `--enable-encoder=h264_qsv`              | 编码器       | Intel QSV H.264 硬编码            |
| `--enable-encoder=hevc_qsv`              | 编码器       | Intel QSV H.265 硬编码            |
| `--enable-decoder=h264_qsv`              | 解码器       | Intel QSV H.264 硬解码            |
| `--enable-decoder=hevc_qsv`              | 解码器       | Intel QSV H.265 硬解码            |
| `--enable-nvenc`                         | 硬件加速库     | NVIDIA NVENC 支持                |
| `--enable-encoder=h264_nvenc`            | 编码器       | NVIDIA H.264 硬编码               |
| `--enable-encoder=hevc_nvenc`            | 编码器       | NVIDIA H.265 硬编码               |
| `--enable-decoder=h264_cuvid`            | 解码器       | NVIDIA H.264 硬解码 (NVDEC/cuvid) |
| `--enable-decoder=hevc_cuvid`            | 解码器       | NVIDIA H.265 硬解码 (NVDEC/cuvid) |
| `--enable-amf`                           | 硬件加速库     | AMD AMF 编码 / 解码（Windows）       |
| `--enable-encoder=h264_amf`              | 编码器       | AMD H.264 硬编码                  |
| `--enable-encoder=hevc_amf`              | 编码器       | AMD H.265 硬编码                  |
| `--enable-decoder=h264_amf`              | 解码器       | AMD H.264 硬解码                  |
| `--enable-decoder=hevc_amf`              | 解码器       | AMD H.265 硬解码                  |
| `--enable-encoder=aac`                   | 编码器       | 内置 AAC 编码                      |
| `--enable-decoder=aac`                   | 解码器       | 内置 AAC 解码                      |
| `--extra-cflags=-DLIBTWOLAME_STATIC`     | 编译器选项     | 定义宏 LIBTWOLAME_STATIC          |
| `--extra-cxxflags=`                      | 编译器选项     | 暂无额外 C++ 标志                    |
| `--extra-libs=-lgomp`                    | 链接选项      | 链接 OpenMP 库                    |
| `--extra-ldflags=-pthread`               | 链接选项      | 链接 pthread 库                   |
| `--extra-ldexeflags=`                    | 链接选项      | 暂无额外 exe 链接标志                  |
| `--cc=x86_64-w64-mingw32-gcc`            | 编译器       | C 编译器                          |
| `--cxx=x86_64-w64-mingw32-g++`           | 编译器       | C++ 编译器                        |
| `--ar=x86_64-w64-mingw32-gcc-ar`         | 工具        | 静态库打包工具                        |
| `--ranlib=x86_64-w64-mingw32-gcc-ranlib` | 工具        | ranlib 工具                      |
| `--nm=x86_64-w64-mingw32-gcc-nm`         | 工具        | nm 工具                          |
| `--extra-version=20260209`               | 版本号       | 自定义构建版本                        |


| 平台 / GPU     | H.264 编码   | H.265 编码   | H.264 解码   | H.265 解码   |
| ------------ | ---------- | ---------- | ---------- | ---------- |
| CPU (软件)     | libx264    | libx265    | h264       | hevc       |
| Intel QSV    | h264_qsv   | hevc_qsv   | h264_qsv   | hevc_qsv   |
| NVIDIA NVENC | h264_nvenc | hevc_nvenc | h264_cuvid | hevc_cuvid |
| AMD AMF      | h264_amf   | hevc_amf   | h264_amf   | hevc_amf   |


## Mac


暂未在流水线上研究，可以参考：[https://github.com/markus-perl/ffmpeg-build-script](https://github.com/markus-perl/ffmpeg-build-script)


[Search | DeepWiki](https://deepwiki.com/search/_f78cbeee-f90a-41e8-8d81-76c6cbe4cba7?mode=fast)  之后魔改下 [https://github.com/markus-perl/ffmpeg-build-script](https://github.com/markus-perl/ffmpeg-build-script)
