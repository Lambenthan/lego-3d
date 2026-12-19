# LBricks

**简体中文** · [English](README.md) · [日本語](README.ja.md)

**一本可以转动的积木拼搭说明书。**

用 LEGO® 套装编号找到模型，按清单备齐零件，再从任意角度看清这一步要装哪几块、装到哪里。支持彩色和线稿，用到一半也可以关掉页面，下次从原来的步骤接着拼。

**[打开在线拼搭](https://lambenthan.github.io/lbricks/?lang=zh-CN)** · [试拼树屋 21318](https://lambenthan.github.io/lbricks/?model=21318-1&lang=zh-CN) · [欢乐植物操作演示（英文）](docs/media/walkthrough.mp4?raw=1)

## 大型模型

[![LBricks 里的泰坦尼克号模型，可见船体、甲板和四座烟囱](docs/media/titanic.webp)](https://lambenthan.github.io/lbricks/?model=10294-1&lang=zh-CN)

**[泰坦尼克号 10294](https://lambenthan.github.io/lbricks/?model=10294-1&lang=zh-CN)** · 9,114 块教程零件 · 2,583 步

| [罗马斗兽场 10276](https://lambenthan.github.io/lbricks/?model=10276-1&lang=zh-CN) | [树屋 21318](https://lambenthan.github.io/lbricks/?model=21318-1&lang=zh-CN) |
| --- | --- |
| [![罗马斗兽场的拱门和环形看台](docs/media/colosseum.webp)](https://lambenthan.github.io/lbricks/?model=10276-1&lang=zh-CN) | [![树屋的枝叶、小屋与楼梯](docs/media/tree-house.webp)](https://lambenthan.github.io/lbricks/?model=21318-1&lang=zh-CN) |
| 9,060 块教程零件 · 3,631 步 | 2,952 块教程零件 · 1,397 步 |

完整目录收录 **1,451 个套号、1,819 个社区模型**。其中 1,364 个模型有分步指南，455 个可查看成品和零件。另有一套 [原创林间小屋](https://lambenthan.github.io/lbricks/?model=little-cabin&lang=zh-CN)，47 块积木、12 步，适合第一次试用。

## 第一次打开怎么用

LBricks 默认使用英语。目录和拼搭工作台的页眉都可以切换 **简体中文、English、日本語**。浏览器会记住界面语言，切换时可以继续当前的拼搭步骤。社区套装名和零件名可能沿用 LDraw 的原文。

### 1. 找到你的套装

在 [套装目录](https://lambenthan.github.io/lbricks/?lang=zh-CN#models) 右上角输入套号 `21318` 或名称「树屋」，回车后点 **查看拼搭指南**。还没选定套装时，可以用主题、发行年份和零件数缩小范围。卡片会显示教程步数，或者标为「成品预览」。

![LBricks 首页展示泰坦尼克号模型，右上角可以搜索套装](docs/media/catalog.jpg)

### 2. 对照清单备零件

打开模型后，点 **准备零件，开始拼搭**。左侧按页平铺零件，右侧列出名称、编号和所需数量。可以输入零件编号 `3023` 试搜。点清单里的零件可标记缺件，再点一次取消。核对完后点 **全部备齐，开始拼搭**。

![树屋的准备零件页面，左侧平铺本页 12 种零件，右侧可按零件编号或名称检索](docs/media/parts.jpg)

### 3. 跟着步骤拼

- **看清要加哪几块。** 彩色模式会保留新增零件的颜色，并淡化已拼好的部分。线稿模式用黄色提示新增零件。图中的标号对应右侧「本步需要」清单。
- **看清从哪边装。** 拖动模型旋转，滚轮或双指缩放。有动画的步骤可以暂停、慢放或重播。点 **看成品** 可对照整个模型，再点 **返回本步**。
- **按自己的节奏往下拼。** 点右下角进入下一步，或打开 **全部步骤** 跳到指定步。退出后，进度和缺件标记保存在当前浏览器。再次打开同一模型，点 **继续第 N 步**。

![树屋第 1373 步工作台，左侧显示供对照的完整模型，右侧保留本步说明](docs/media/step.jpg)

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

用 Node.js 22.22 或更新版本运行。仓库和 [轻量启动包](https://github.com/Lambenthan/lbricks/releases/download/models-v1/LBricks-Start.zip) 都包含预构建版本，无需安装 npm 依赖。

```sh
git clone https://github.com/Lambenthan/lbricks.git
cd lbricks
node start.mjs
```

打开 [127.0.0.1:4174](http://127.0.0.1:4174/)。轻量版内含树屋、欢乐植物等 5 款套装和原创小屋，可在目录点 **只看已安装**。要使用完整模型库，下载 [models-v1 的 library.brk](https://github.com/Lambenthan/lbricks/releases/download/models-v1/library.brk)，放入仓库的 `release/`，然后重启。

## 开发与部署

项目用 **Next.js** 构建静态页面，**Three.js** 在浏览器渲染三维模型。社区模型按需加载，拼搭进度保存在浏览器。[源码构建、模型包校验与 GitHub Pages 部署](docs/build-and-publish.md)

## 来源与许可

这是基于 Bygga 和 LDraw 社区数据的独立学习项目，与 LEGO 集团无隶属关系。拼搭步骤来自社区，未经实体装配认证。应用代码采用 [MIT 许可](LICENSE)，CAD 模型和零件各自适用其来源许可，衍生的连接、运动及装配视角数据采用 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)。

展示图和录屏采自 LBricks。展示模型为 Jens Brühl 的 [泰坦尼克号 10294](https://library.ldraw.org/omr/sets/1444)，以及 Orion Pobursky 的 [罗马斗兽场 10276](https://library.ldraw.org/omr/sets/1381) 和 [树屋 21318](https://library.ldraw.org/omr/sets/1286)，本项目使用的版本采用 CC BY 2.0。启动包中的 [欢乐植物 10349](https://library.ldraw.org/omr/sets/4513) 由 **Chris Böhnke（KnightOfTarenta）** 创作，采用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。各模型的固定来源、作者和许可见 [模型与零件清单](https://lambenthan.github.io/lbricks/ldraw/ATTRIBUTION.html) 和 [NOTICE](NOTICE)。
