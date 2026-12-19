# LEGO 3D

**一本可以转动的乐高拼搭说明书。**

用套装编号找到模型，按清单备齐零件，再从任意角度看清这一步要装哪几块、装到哪里。支持彩色和线稿，用到一半也可以关掉页面，下次从原来的步骤接着拼。

**[打开在线拼搭](https://lambenthan.github.io/lego-3d/)** · [跟着示例拼 10349](https://lambenthan.github.io/lego-3d/?model=10349-1) · [看 33 秒操作演示](docs/media/walkthrough.mp4?raw=1)

[![由 LEGO 3D 实时渲染的树屋 21318，可见枝叶、树上的小屋与楼梯](docs/media/tree-house.webp)](https://lambenthan.github.io/lego-3d/?model=21318-1)

*树屋 21318 · 2,952 块教程零件 · 1,397 步。点击封面打开拼搭指南。*

完整目录收录 **1,451 个套号、1,819 个社区模型**。其中 1,364 个模型有分步指南，455 个可查看成品和零件。另有一套 [原创林间小屋](https://lambenthan.github.io/lego-3d/?model=little-cabin)，47 块积木、12 步，适合第一次试用。

## 33 秒看完一次操作

这段实录用「欢乐植物 10349」走一遍从首页找套装、核对零件、跳到指定步骤，再切换线稿和成品对照的过程。

[![操作动图，在第 73 步慢速重播，切到线稿，再查看两盆欢乐植物的完整成品](docs/media/preview.gif)](docs/media/walkthrough.mp4?raw=1)

## 第一次打开怎么用

### 1. 找到你的套装

在 [套装目录](https://lambenthan.github.io/lego-3d/#models) 右上角输入套号 `10349` 或名称「欢乐植物」，回车后点 **查看拼搭指南**。还没选定套装时，可以用主题、发行年份和零件数缩小范围。卡片会显示教程步数，或者标为「成品预览」。

![套装目录实拍，左侧是主题、年份和零件数筛选，右侧卡片显示套号、零件数和教程步数](docs/media/catalog.jpg)

### 2. 对照清单备零件

打开模型后，点 **准备零件，开始拼搭**。左侧按页平铺零件，右侧列出名称、编号和所需数量。可以输入零件编号 `3795` 试搜。点清单里的零件可标记缺件，再点一次取消。核对完后点 **全部备齐，开始拼搭**。

![欢乐植物的准备零件页面，左侧平铺本页 12 种零件，右侧可按零件编号或名称检索](docs/media/parts.jpg)

### 3. 跟着步骤拼

- **看清要加哪几块。** 彩色模式会保留新增零件的颜色，并淡化已拼好的部分。线稿模式用黄色提示新增零件。图中的标号对应右侧「本步需要」清单。
- **看清从哪边装。** 拖动模型旋转，滚轮或双指缩放。有动画的步骤可以暂停、慢放或重播。点 **看成品** 可对照整个模型，再点 **返回本步**。
- **按自己的节奏往下拼。** 点右下角进入下一步，或打开 **全部步骤** 跳到指定步。退出后，进度和缺件标记保存在当前浏览器。再次打开同一模型，点 **继续第 N 步**。

![欢乐植物第 82 步的工作台，左侧彩色枝叶标为本步新增，右侧列出对应零件及数量](docs/media/step.jpg)

<details>
<summary>桌面快捷键</summary>

| 按键 | 分步拼搭中的操作 |
| --- | --- |
| <kbd>←</kbd> / <kbd>→</kbd> | 上一步 / 下一步 |
| <kbd>Space</kbd> | 下一步 |
| <kbd>R</kbd> | 重播本步 |
| <kbd>O</kbd> | 打开全部步骤 |
| <kbd>?</kbd> | 打开使用指南 |

</details>

## 在本地运行

下载并解压 [LEGO-3D-Start.zip](https://github.com/Lambenthan/lego-3d/releases/download/models-v1/LEGO-3D-Start.zip)。用 Node.js 22.22 或更新版本，在包含 `start.mjs` 的目录运行以下命令。

```sh
node start.mjs
```

打开 [127.0.0.1:4174](http://127.0.0.1:4174/)。启动包已预构建，无需安装 npm 依赖。轻量版内含树屋、欢乐植物等 5 款套装和原创小屋，可在目录点 **只看已安装**。要使用完整模型库，下载同一 Release 的 [library.brk](https://github.com/Lambenthan/lego-3d/releases/download/models-v1/library.brk)，放入解压目录的 `release/`，然后重启。

## 开发与部署

项目用 **Next.js** 构建静态页面，**Three.js** 在浏览器渲染三维模型。社区模型按需加载，拼搭进度保存在浏览器。仓库自带预构建的轻量包，克隆后也可直接运行 `node start.mjs`。[源码构建、模型包校验与 GitHub Pages 部署](docs/build-and-publish.md)

## 来源与许可

这是基于 Bygga 和 LDraw 社区数据的独立学习项目，与 LEGO 集团无隶属关系。拼搭步骤来自社区，未经实体装配认证。应用代码采用 [MIT 许可](LICENSE)，CAD 模型和零件各自适用其来源许可，衍生的连接、运动及装配视角数据采用 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)。

展示图和录屏采自本项目。封面与教程所用模型分别见 [LDraw 树屋 21318](https://library.ldraw.org/omr/sets/1286) 和 [LDraw 欢乐植物 10349](https://library.ldraw.org/omr/sets/4513)。本项目使用的模型版本、作者及零件署名见 [模型与零件清单](https://lambenthan.github.io/lego-3d/ldraw/ATTRIBUTION.html) 和 [NOTICE](NOTICE)。
