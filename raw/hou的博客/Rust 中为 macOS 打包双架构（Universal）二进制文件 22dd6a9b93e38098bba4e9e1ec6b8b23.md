# Rust 中为 macOS 打包双架构（Universal）二进制文件

date: 2025-07-11
slug: Rust 中为 macOS 打包双架构（Universal）二进制文件
status: Published
tags: 学习
summary: Rust 中为 macOS 打包双架构（Universal）二进制文件
type: Post

macOS 的通用二进制文件（Universal Binaries）包含针对多种 CPU 架构的代码，使其能够在 Apple Silicon 和 Intel-based Mac 电脑上原生运行。


## **添加目标架构**


首先，您需要使用 `rustup` 添加 `aarch64-apple-darwin` 目标，以便能够为 Apple Silicon 构建：


```shell
rustup target add aarch64-apple-darwin
```


## **构建不同架构的二进制文件**


接下来，分别构建 x86_64 和 arm64 架构的二进制文件：


```shell
cargo build --target x86_64-apple-darwin --release
cargo build --target aarch64-apple-darwin --release
```


## **合并二进制文件**


使用 `lipo` 工具将两个二进制文件合并成一个通用二进制文件：


```shell
lipo -create -output universalbinary target/x86_64-apple-darwin/release/your_project target/aarch64-apple-darwin/release/your_project
```


请将 `universalbinary` 替换为您希望生成的通用二进制文件的名称，并将 `your_project` 替换为您的项目名称。


## **验证通用二进制文件**


您可以使用 `file` 命令验证生成的二进制文件是否为通用二进制文件：


```shell
file universalbinary
```


如果一切顺利，您应该会看到类似以下的输出：


```shell
universalbinary: Mach-O universal binary with 2 architectures: [x86_64:Mach-O 64-bit executable x86_64] [arm64:Mach-O 64-bit executable arm64]
universalbinary (for architecture x86_64): Mach-O 64-bit executable x86_64
universalbinary (for architecture arm64): Mach-O 64-bit executable arm64
```


## **自动化构建过程**


为了简化构建过程，您可以创建一个脚本来自动执行这些步骤。以下是一个示例 `build.sh` 脚本：


```shell
#!/bin/bash

# 设置项目名称
PROJECT_NAME="your_project"
# 清理之前构建的二进制文件
rm -rf target/x86_64-apple-darwin/release/$PROJECT_NAME
rm -rf target/aarch64-apple-darwin/release/$PROJECT_NAME

# 构建 x86_64 架构的二进制文件
cargo build --target x86_64-apple-darwin --release

# 构建 aarch64 架构的二进制文件
cargo build --target aarch64-apple-darwin --release

# 创建通用二进制文件
lipo -create -output target/release/$PROJECT_NAME target/x86_64-apple-darwin/release/$PROJECT_NAME target/aarch64-apple-darwin/release/$PROJECT_NAME

echo "Universal binary created at target/release/$PROJECT_NAME"
```


请确保将 `your_project` 替换为您的项目名称，并授予脚本执行权限：


```shell
chmod +x build.sh
```


然后，您可以运行该脚本来构建通用二进制文件：


```shell
./build.sh
```


**Cargo 支持**


目前，Cargo 还没有内置的通用二进制文件构建支持 。但是，有一些关于在 Cargo 中实现此功能的[讨论](https://github.com/rust-lang/cargo/issues/8875) 。
