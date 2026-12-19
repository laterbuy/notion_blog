# koffi调用windows系统接口总结

date: 2024-11-28
slug: summary-of-Koffi-calling-Windows-system-API
status: Published
tags: 开发, 总结
summary: koffi调用windows系统api总结
type: Post

# 简介：


[Koffi](https://koffi.dev/) 是一个**快速且易于使用的 Node.js C FFI 模块，也可以直接调用系统的c++接口。**


# 屏幕扩展模式

1. Windows上可以使用`Win+P` 快捷键设置屏幕的扩展模式。
2. 也可以使用命令设置屏幕扩展模式

```bash
DisplaySwitch /extend
DisplaySwitch /clone
```


这两种方式都会弹出系统的投影弹框.


直接调用系统的[SetDisplayConfig](https://learn.microsoft.com/en-us/windows/win32/api/winuser/nf-winuser-setdisplayconfig)设置屏幕扩展模式可以避免出现系统投影弹框:


```javascript
import koffi from 'koffi';

const user32 = koffi.load('user32.dll');
// 设置屏幕的扩展模式和复制模式
export const SetDisplayConfig = user32.func('__stdcall', 'SetDisplayConfig', 'int32', ['int32', 'void*', 'int32', 'void*', 'uint32']);

// 设置扩展模式
SetDisplayConfig(0, null, 0, null, 132) 

// 设置复制模
SetDisplayConfig(0, null, 0, null, 130)
```


# 设置窗口置顶


Windows上设置窗口置顶是一个比较麻烦的操作，直接使用[SetWindowPos](https://learn.microsoft.com/en-us/windows/win32/api/winuser/nf-winuser-setwindowpos) 接口设置`Z-order` 会导致窗口一直置顶，其他窗口不能覆盖上来，比较难以理解。


可以换个思路，使用激活窗口来处理，一般来说，窗口激活就相当于置顶了，类似鼠标点击的窗口：


```typescript
import koffi from 'koffi';

const user32 = koffi.load('user32.dll');

// 判断窗口是否最小化
export const IsIconic = user32?.func('__stdcall', 'IsIconic', 'bool', ['int32']);

// 设置指定窗口的显示状态
export const ShowWindow = user32?.func('__stdcall', 'ShowWindow', 'bool', ['int32', 'int']);

// 判断窗口是否最大化
export const IsZoomed = user32?.func('__stdcall', 'IsZoomed', 'bool', ['int32']);

const activeWindow = (windowID: number) => {
    // 窗口如果最大化，则激活窗口最大化
    if (typeof windowID === 'number' && IsZoomed?.(windowID)) {
      ShowWindow?.(windowID, 0);
      ShowWindow?.(windowID, 3);
      return;
    }
    // 窗口如果最小化，则激活窗口并还原
    if (typeof windowID === 'number' && IsIconic?.(windowID)) {
      ShowWindow?.(windowID, 9);
      return;
    }
    // 窗口正常显示，激活窗口
    ShowWindow?.(windowID, 0);
    ShowWindow?.(windowID, 5);
 };
```


## 解释：


核心使用了[ShowWindow](https://learn.microsoft.com/en-us/windows/win32/api/winuser/nf-winuser-showwindow) 接口做处理，正常显示的窗口和最大化的窗口都需要做一下隐藏然后重新激活一下才可以置顶，没有逻辑可言，具体的参数含义参考接口文档。


## 问题：


使用[ShowWindow](https://learn.microsoft.com/en-us/windows/win32/api/winuser/nf-winuser-showwindow) 接口还原窗口时，如果系统的任务管理器窗口则会不生效，也不会报错，系统级别的窗口需要管理员权限才可以从最小化还原。理论上应该还有其他的未识别到的系统级别窗口。
