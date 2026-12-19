# window系统设置推拉流环境

date: 2024-12-19
slug: window-system-sets-push-and-pull-stream-environment
status: Published
tags: 开发
summary: window系统设置推拉流环境
type: Post

## 前言


最近做web编解码相关的工作比较多，想要整体研究下web端的编解码能力，需要搭建一个本地的流媒体服务器，并且能推拉流，做开发验证。


## 流媒体服务器


使用 [node-media-server ](https://www.npmjs.com/package/node-media-server)做一个简单的流媒体服务器


### 安装


```bash
npm install node-media-server -g
```


### 启动


```bash
node-media-server
```


## windows包管理工具


先装一个windows的包管理工具[Chocolatey](https://chocolatey.org/)


### 安装


```bash
@"%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe" -NoProfile -InputFormat None -ExecutionPolicy Bypass -Command "iex ((New-Object System.Net.WebClient).DownloadString('https://chocolatey.org/install.ps1'))" && SET "PATH=%PATH%;%ALLUSERSPROFILE%\chocolatey\bin"
```


### 验证


```bash
choco -v
```


## 推流/播放工具


推流工具可以使用ffmpeg，播放使用ffplay。


### 安装


```bash
choco install ffmpeg
```


### 测试推流


**前置条件**，启动流媒体服务器


```bash
ffmpeg -re -i 4k.mp4 -c copy -f flv http://localhost:8000/live/test_av1.flv
```


### 推桌面流(windows)


```bash
ffmpeg -f gdigrab -framerate 30 -i desktop -c:v libx264 -preset ultrafast -tune zerolatency -x264opts "no-scenecut:keyint=30:min-keyint=30" -c:a aac -ar 44100 -f flv rtmp://localhost/live/desktop
```


### 测试播放


```bash
ffplay http://localhost:8000/live/test_av1.flv
```


## 结语


至此，整个流媒体的本地环境已经搭建完成，可以用来测试web端的推拉流。
