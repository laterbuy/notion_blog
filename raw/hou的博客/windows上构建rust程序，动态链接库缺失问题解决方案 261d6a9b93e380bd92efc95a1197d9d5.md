# windows上构建rust程序，动态链接库缺失问题解决方案

date: 2025-09-01
slug: windows上构建rust程序，动态链接库缺失问题解决方案
status: Published
tags: 总结
summary: windows上构建rust程序，动态链接库缺失问题解决方案
type: Post

## 问题描述


在 Windows 系统上运行 Rust 编译的程序时，可能会遇到以下错误：


```text
无法启动此程序，因为计算机中丢失 vcruntime140.dll。尝试重新安装该程序以解决此问题。
```


这是因为程序依赖 Microsoft Visual C++ Redistributable 2015-2022 运行时库，但目标系统上没有安装。


### 可能的缺失动态链接库


程序可能缺失以下动态链接库文件：

- `VCRUNTIME140.dll`
- `api-ms-win-crt-runtime-l1-1-0.dll`
- `api-ms-win-crt-math-l1-1-0.dll`
- `api-ms-win-crt-stdio-l1-1-0.dll`
- `api-ms-win-crt-locale-l1-1-0.dll`
- `api-ms-win-crt-heap-l1-1-0.dll`

## 解决方案


### 方案一：静态链接 CRT（推荐）


通过静态链接 C 运行时库，使程序完全自包含，无需外部依赖。


### 配置静态链接 CRT


**选择以下两种方式之一**：


**方式一：在 Cargo.toml 中配置**


```toml
# 静态链接 CRT，避免动态链接库依赖
[target.'cfg(windows)'.build]
rustflags = ["-C", "target-feature=+crt-static"]
```


**方式二：在 .cargo/config.toml 中配置（推荐）**


```toml
[target.x86_64-pc-windows-msvc]
rustflags = ["-C", "target-feature=+crt-static"]

[target.i686-pc-windows-msvc]
rustflags = ["-C", "target-feature=+crt-static"]
```


**注意**：

- 只需要选择其中一种方式，不要同时使用两种
- 推荐使用 `.cargo/config.toml` 方式，因为它更精确地针对不同架构
- 如果你的项目中已经有其中一种配置

### 方案二：安装 Visual C++ Redistributable


如果不想修改代码，可以安装 Microsoft Visual C++ Redistributable 2015-2022：


### 下载地址

- **x64 版本**：[https://aka.ms/vs/17/release/vc_redist.x64.exe](https://aka.ms/vs/17/release/vc_redist.x64.exe)
- **x86 版本**：[https://aka.ms/vs/17/release/vc_redist.x86.exe](https://aka.ms/vs/17/release/vc_redist.x86.exe)

### 安装步骤

1. 下载对应架构的安装程序
2. 以管理员身份运行安装程序
3. 按照提示完成安装
4. 重启计算机（推荐）

### 方案三：将动态链接库放在程序同级目录


将所需的动态链接库文件直接放在程序运行目录下，程序会优先从当前目录加载 DLL 文件：


### 需要的 DLL 文件


从安装了 Visual C++ Redistributable 的系统中复制以下文件到程序目录：


**x64 程序需要的文件：**

- `VCRUNTIME140.dll`
- `msvcp140.dll`
- `vcruntime140_1.dll` (如果存在)
- `api-ms-win-crt-runtime-l1-1-0.dll`
- `api-ms-win-crt-math-l1-1-0.dll`
- `api-ms-win-crt-stdio-l1-1-0.dll`
- `api-ms-win-crt-locale-l1-1-0.dll`
- `api-ms-win-crt-heap-l1-1-0.dll`

**x86 程序需要的文件：**

- `VCRUNTIME140.dll`
- `msvcp140.dll`
- `vcruntime140_1.dll` (如果存在)
- `api-ms-win-crt-runtime-l1-1-0.dll`
- `api-ms-win-crt-math-l1-1-0.dll`
- `api-ms-win-crt-stdio-l1-1-0.dll`
- `api-ms-win-crt-locale-l1-1-0.dll`
- `api-ms-win-crt-heap-l1-1-0.dll`

### 文件位置


这些 DLL 文件通常位于：

- **x64**: `C:\\Windows\\System32\\`
- **x86**: `C:\\Windows\\SysWOW64\\`

### 分发结构


```text
YourApp/
├── YourApp.exe
├── VCRUNTIME140.dll
├── msvcp140.dll
├── vcruntime140_1.dll (可选)
├── api-ms-win-crt-runtime-l1-1-0.dll
├── api-ms-win-crt-math-l1-1-0.dll
├── api-ms-win-crt-stdio-l1-1-0.dll
├── api-ms-win-crt-locale-l1-1-0.dll
└── api-ms-win-crt-heap-l1-1-0.dll
```


### 复制命令


```bash
# 复制 x64 版本的 DLL 文件
copy C:\\Windows\\System32\\VCRUNTIME140.dll release\\
copy C:\\Windows\\System32\\msvcp140.dll release\\
copy C:\\Windows\\System32\\vcruntime140_1.dll release\\
copy C:\\Windows\\System32\\api-ms-win-crt-runtime-l1-1-0.dll release\\
copy C:\\Windows\\System32\\api-ms-win-crt-math-l1-1-0.dll release\\
copy C:\\Windows\\System32\\api-ms-win-crt-stdio-l1-1-0.dll release\\
copy C:\\Windows\\System32\\api-ms-win-crt-locale-l1-1-0.dll release\\
copy C:\Windows\System32\api-ms-win-crt-heap-l1-1-0.dll release\

# 或者复制 x86 版本的 DLL 文件
copy C:\Windows\SysWOW64\VCRUNTIME140.dll release\
copy C:\Windows\SysWOW64\msvcp140.dll release\
copy C:\Windows\SysWOW64\vcruntime140_1.dll release\
copy C:\Windows\SysWOW64\api-ms-win-crt-runtime-l1-1-0.dll release\
copy C:\Windows\SysWOW64\api-ms-win-crt-math-l1-1-0.dll release\
copy C:\Windows\SysWOW64\api-ms-win-crt-stdio-l1-1-0.dll release\
copy C:\Windows\SysWOW64\api-ms-win-crt-locale-l1-1-0.dll release\
copy C:\Windows\SysWOW64\api-ms-win-crt-heap-l1-1-0.dll release\
```


## 验证解决方案


### 检查依赖项


使用 `dumpbin` 工具检查程序是否还有外部 DLL 依赖：


```bash
dumpbin /dependents YourApp.exe
```


如果输出中没有 `VCRUNTIME140.dll` 等动态链接库，说明静态链接成功。


### 测试运行


在没有安装 Visual C++ Redistributable 的干净系统上测试程序是否能正常运行。


## 技术说明


### 静态链接 vs 动态链接

- **动态链接**：程序运行时需要外部 DLL 文件
- **静态链接**：所有依赖都编译进可执行文件，程序完全自包含

### 优缺点对比


| 方案     | 优点           | 缺点         |
| ------ | ------------ | ---------- |
| 静态链接   | 完全自包含，无需外部依赖 | 文件体积较大     |
| 安装运行时库 | 文件体积小        | 需要用户安装额外组件 |
| 打包分发   | 用户友好         | 分发包体积大     |


## 常见问题


### Q: 静态链接后程序体积变大了怎么办？


A: 这是正常现象，因为运行时库被编译进了可执行文件。可以通过以下方式优化：

- 使用 `opt-level = "z"` 进行大小优化
- 启用 `strip = "symbols"` 移除调试信息
- 使用 `panic = "abort"` 减少 panic 处理代码

### Q: 静态链接后程序启动变慢了？


A: 静态链接通常不会显著影响启动速度。如果确实变慢，可能是由于：

- 文件体积增大导致加载时间增加
- 系统 I/O 性能影响

### Q: 如何判断程序是否静态链接成功？


A: 使用以下命令检查：


```bash
dumpbin /dependents YourApp.exe | findstr -i "vcruntime\\|api-ms-win-crt"
```


如果没有输出，说明静态链接成功。


## 总结


推荐使用**方案一（静态链接）**，因为：

1. 程序完全自包含，无需用户安装额外组件
2. 避免了依赖问题，提高用户体验
3. 简化了分发流程
4. 虽然文件体积稍大，但现代存储空间通常不是问题

通过以上配置，你的 Rust 程序将不再依赖 `VCRUNTIME140.dll` 等动态链接库，可以在任何 Windows 系统上直接运行。


[dumpbin下载地址](https://github.com/Delphier/dumpbin/releases)
