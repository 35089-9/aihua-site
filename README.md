# aihua · AH666.com 首页

用 C 方向「深夜实验室」做的简化版官网首页。全站文案为英文，品牌为小写 `aihua`，页头与页脚使用 `AH666.com`，图标使用你提供的 logo 图片处理后生成的图标套装。

## 直接查看

双击打开 `index.html` 即可，不需要构建、服务器或网络连接。
部署到虚拟主机 / 静态托管时，把本文件夹内的全部内容上传到网站根目录即可。

## 当前上线状态

- GitHub Pages 预览地址：https://35089-9.github.io/aihua-site/
- 预览部署已将 canonical、Open Graph、robots、sitemap 以及 Web App manifest 的地址改为上面的预览地址，确保在 github.io 子路径下正常工作。
- 原始 `aihua-site/` 素材仍以 `https://ah666.com/` 为正式域名，并保留 `CNAME`（`ah666.com`）。经检查，`ah666.com` 当前的 DNS 并未指向 GitHub Pages，因此这次预览部署没有上传 CNAME，也没有在 GitHub 绑定该自定义域名，避免 github.io 地址被重定向到无法访问的站点。
- 如需让 `https://ah666.com/` 正式上线：先将域名 DNS 按 GitHub Pages 要求解析并完成域名验证，再启用自定义域名和 HTTPS，最后用原始正式素材重新部署。
## 已实现的内容

- 响应式首页：桌面、平板、手机三档布局。
- **Board lab**：点击开发板上的 4 个编号热区，可查看对应部件说明。
- **六节微课**：点击底部课程路线中的任意课程，会打开该课的简短内容。
- 标记“学完”后会更新学习进度、按钮文字和课程状态，并把进度保存在当前浏览器（`localStorage`）。
- 对话框支持关闭、Esc、点击背景关闭；支持 `prefers-reduced-motion` 与键盘焦点样式。
- 内置本地可变字体、webp 板卡图与工厂背景图，无外部请求。

## 文件结构

```
aihua-site/
├── index.html
├── styles.css
├── app.js
├── 404.html                    # 404 页面
├── CNAME                       # ah666.com
├── robots.txt
├── sitemap.xml
├── site.webmanifest            # 可安装到主屏幕的 Web App 配置
├── assets/
│   ├── aihua-icon.png          # 页头 / 页脚图标（128 px 完整 logo）
│   ├── aihua-icon-192.png      # Web App / PWA 图标
│   ├── aihua-icon-512.png      # Web App / PWA 图标
│   ├── favicon.ico             # 浏览器图标（AH 标记）
│   ├── favicon-32.png
│   ├── favicon-48.png
│   ├── apple-touch-icon.png
│   ├── og-cover.png            # 社交分享封面（1200 × 630）
│   ├── board-a64-1400.webp     # 交互板卡原图
│   ├── board-a64-800.webp      # 小屏板卡图
│   └── factory-smt-lines.webp  # 右侧 SMT 车间背景
├── fonts/
│   └── aihua-sans.woff2        # 从 Noto Sans SC 裁出的英文字符子集
└── preview/
    ├── home-desktop.png
    └── home-mobile.png
```

完整图标套装与用法说明在旁边的 `aihua-brand/` 文件夹。
