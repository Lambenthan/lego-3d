# LEGO 3D

[打开交互拼搭指南](https://lambenthan.github.io/lego-3d/) · [树屋 21318](https://lambenthan.github.io/lego-3d/?model=21318-1) · [模型与零件署名](https://lambenthan.github.io/lego-3d/ldraw/ATTRIBUTION.html)

支持 1,451 个套号和 1,819 个社区模型，另有原创小屋。可以按年份、主题、零件数筛选套装，拖动旋转模型，在彩色与线稿之间切换，核对零件并逐步拼搭。

这是基于 Bygga 及 LDraw 社区数据的独立学习项目，与 LEGO 集团没有隶属关系。保留原作 MIT 许可、字体许可及模型和零件的独立署名。模型步骤来自社区，未经过实体装配认证。应用代码保留 MIT 许可，CAD 数据依各自许可使用，衍生的连接、运动及装配视角数据采用 CC BY-SA 4.0。

## 直接运行

解压后，在包含 `start.mjs` 的目录打开终端，使用 Node.js 22.22 或更新版本。

```sh
node start.mjs
```

打开 [本机首页](http://127.0.0.1:4174/)。无需运行 npm install。默认只监听本机。轻量版能搜索全部 1,451 个套号，内含树屋 21318、欢乐植物 10349、7808、4837、4838 及原创小屋。目录的「只看已安装」可以筛选可直接拼搭的套装。

从 [GitHub Release](https://github.com/Lambenthan/lego-3d/releases/tag/models-v1) 下载同版本的 `library.brk` 后放在 `release/` 目录，与 `web.brk` 和 `starter.brk` 并列。重启即可使用 1,819 个社区模型，其中 1,364 个有社区步骤，455 个仅支持成品预览和零件查看。首次进入指定模型时才读取它需要的资源。进度保存在当前浏览器。

打开社区模型时，支持 WebGL 2 的浏览器会优先展示可转动的三维预览，后台继续载入精细模型和步骤。拖动时保留当前视角，松开后切换到拼搭工作台。预览按原零件的实际位置和颜色生成，简化了表面细节。首页空闲时会预取树屋预览，光标移到其他套装链接时会按需预取对应预览。启用浏览器省流量模式时跳过预取。

较大模型在成品视图拖动或缩放时会暂时简化曲面、印花、透明效果和线稿，停止操作后恢复原始精度。浏览器不支持简化时继续使用完整模型。分步拼搭、零件查看和静态导出使用完整数据。

## 在 GitHub Pages 发布

使用 LEGO-3D-GitHub 源码包。将解压后含 package.json 的目录内容放在仓库根目录，保留隐藏的 `.github/workflows/pages.yml` 和 `.gitignore`。不要把压缩包本身或整个开发目录当作网站上传。源码包包含预构建的轻量运行文件，不含旧 Git 历史、原始 CAD 或离线装配计算工具。

1. 在仓库 Settings > Pages 中选择 GitHub Actions。
2. 如需完整站，创建标签为 `models-v1` 的 Release，并在该 Release 附加 `library.brk`。不要把该文件提交到 Git。仓库根目录的 `library.sha256` 固定了这一版模型包的内容。
3. 进入 Actions > LEGO 3D Pages > Run workflow。完整站保留勾选，轻量站取消勾选。工作流按 Pages 实际路径生成网站，并在完整模式校验模型包。只支持手动触发，推送代码不会自行发布。
4. 访问部署任务返回的页面地址。访问者只需要浏览器。发布前核对仓库可见性和授权范围。

[Pages 用量限制](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) 和 [Release 附件说明](https://docs.github.com/en/repositories/releasing-projects-on-github/about-releases)。

## 修改源码后构建

只在源码包中运行。以下命令适用于 macOS 或 Linux，示例站点对应仓库名 lego-3d。用户根站点不设置 NEXT_PUBLIC_BASE_PATH。

```sh
npm ci
npm run build
npm start
```

`npm run build` 只重建本地启动用的 `release/web.brk`。构建完整静态站时需要模型包，命令如下。

```sh
NEXT_PUBLIC_BASE_PATH=/lego-3d npm run pages
node scripts/share/verify-pages.mjs
```

轻量站使用 `npm run pages:lite`，校验时添加 `--lite`。两个命令都生成 `release/pages/`，会替换先前自动生成的站点。请将输出放在与编译路径匹配的 HTTP 服务下，不能直接双击 index.html。站点内保留 LICENSE.txt、NOTICE.txt、字体许可、ldraw/ATTRIBUTION.md、ldraw/dependencies.json、omr/import-report.json 及 LDraw 许可文本。原始几何源文件保留在制作端，发布版只包含运行所需模型数据、缩略图和来源记录。
