# electron鼠标穿透兼容linux方案

date: 2024-12-30
slug: electron-setIgnoreMouseEvents-linux
status: Published
tags: Electron, 总结
summary: electron鼠标穿透兼容linux方案
type: Post

# 背景


electron中有一个处理鼠标穿透的API: **`win.setIgnoreMouseEvents(ignore[, options])`** **,** 可以忽略窗口内的所有鼠标事件；在设置已经忽略鼠标事件时，可是使用第二个参数`forward` 设置为 true时，把鼠标移动消息给 Chromium，这样Chromium就可以监听到鼠标事件，并根据条件判断何时禁止鼠标穿透。


# 问题


**`win.setIgnoreMouseEvents(ignore[, options])`** 的第二个参数只支持在_**macOS和Windows**_；在Linux上不支持，相当于在linux上设置鼠标穿透后，无法再根据鼠标的事件让鼠标回到Chromium上。


# 解决思路


## 根据坐标位置判断


前置条件：鼠标移动到一个位置固定的矩形区域内回到Chromium上，移动到其他地方穿透；


原理：使用主进程监听鼠标的坐标位置，判断是否移动到特定的区域内。


```typescript
  let timer: NodeJS.Timeout | null = null;
  ipcMain.handle('setIgnoreMouseEvents', (_event: IpcMainInvokeEvent, ignore: boolean) => {
    log.info('electron:setIgnoreMouseEvents', ignore);
    if (ignore) {
      mainWindow?.setIgnoreMouseEvents(true, { forward: true });
      if (process.platform === 'linux') {
        if (timer) {
          clearInterval(timer);
          timer = null;
        }
        timer = setInterval(() => {
          const point = screen.getCursorScreenPoint();
          const [x, y] = [100, 100];  // 特定矩形区域的位置
          const [w, h ] = [100, 100]; // 特定矩形区域的大小
          if (point.x > x && point.x < x + w && point.y > y && point.y < y + h) {
            mainWindow.setIgnoreMouseEvents(true)
          }
        }, 500);
      }
    } else {
      mainWindow?.setIgnoreMouseEvents(false);
      if (process.platform === 'linux') {
        if (timer) {
          clearInterval(timer);
          timer = null;
        }
      }
    }
  });
```


## 根据透明度判断


前置条件：只有不穿透的Chromium区域内是不透明的，其他需要穿透的区域都是透明的；


原理：使用主进程监听鼠标的坐标位置，判断当前位置是否透明，如果非透明，则让鼠标回到Chromium上。


```typescript
let timer: NodeJS.Timeout | null = null;
// 事件穿透
ipcMain.handle('setIgnoreMouseEvents', (_event: IpcMainInvokeEvent, ignore: boolean) => {
  log.info('electron:setIgnoreMouseEvents', ignore);
  if (ignore) {
    mainWindow?.setIgnoreMouseEvents(true, { forward: true });
    if (process.platform === 'linux') {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
      timer = setInterval(() => {
        const point = screen.getCursorScreenPoint();
        const [x, y] = mainWindow.getPosition();
        const [w, h ] = mainWindow.getSize();
        if (point.x > x && point.x < x + w && point.y > y && point.y < y + h) {
          updateIgnoreMouseEvents(point.x - x, point.y - y);
        }
      }, 500);
    }
  } else {
    mainWindow?.setIgnoreMouseEvents(false);
    if (process.platform === 'linux') {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
    }
  }
});

const updateIgnoreMouseEvents = async (x: number, y: number) => {
  const image = await mainWindow.webContents.capturePage({
    x, y, width: 1, height: 1,
  });
  const buffer = image.getBitmap();

  mainWindow.setIgnoreMouseEvents(!buffer[3])
}
```


# 总结


还有一种web的穿透方案，禁用硬件加速，使用纯web端的css属性`pointer-events` 做事件穿透。
