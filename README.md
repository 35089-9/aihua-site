# aihua · PCB / PCBA Starter Lab

「深夜实验室 / Night Lab」风格的纯静态学习网站。全站界面文案为英文，品牌小写 `aihua`；页头、页脚和浏览器图标使用原始 **AH / Since 1982** 红色 logo 导出的图标套装。

**当前线上地址：** <https://35089-9.github.io/aihua-site/>

## 这次扩充了什么

- **24 节完整课程、4 条学习轨道**
  1. `First Contact` — 认识 PCB / PCBA、读 A64 开发板、60 秒读板法、从原理图到生产文件、DFM 与拼板、读板练习
  2. `How It's Made` — 裸板制造、阻焊 / 丝印 / 表面处理、SMT 印刷-贴片-回流、通孔与三防漆、SPI / AOI / X-Ray / ICT / FCT、质量追溯与良率
  3. `Boards by Trade` — 工业控制、通信与物联网、消费音频、功率与散热、刚柔结合 / HDI、三块真实板卡对比
  4. `Inside the Factory` — 工厂动线、认证解读、质量文件、12 个供应商问题、成本与产量、结课实践
- **独立课程页**：每课有固定 URL、学习目标、3–4 个正文小节、图示、关键术语、互动小测和 `Try this` 任务。
- **完整课程库页**：`courses.html`，含四条轨道、24 张课程卡、进度条与下一课入口。
- **Board Atlas 板卡图鉴**：`boards.html`，14 块真实板卡，按工业 / IoT / 音频消费 / PCB 工艺四类筛选。
- **Inside the Factory 工厂页**：`factory.html`，8 个真实工位的图文导览，从来料检验到老化出货。
- **Glossary 术语表**：`glossary.html`，124 个术语，支持输入即时搜索和空结果提示。
- **Contact 咨询 / 报名页**：`contact.html`，首页尾部、课程库、页头与页脚都有入口。表单提交后同时执行两件事：① 通过 FormSubmit 发邮件到 `3508912539@qq.com`；② 以 `source = sxd25-09` 提交到文档指定的班级统一询盘系统，并带 `site_url`、`page`、`_honey` 字段。
- **表单安全**：`contact.js` 用 `e.preventDefault()` 阻止跳页，带隐藏蜜罐 `_honey`，提交期间禁用按钮；成功、重试和网络错误都有 `role="status"` 提示。页面没有 `mailto:` 链接。
- **真正可用的学习进度**：完成按钮、下一课 CTA、课程卡勾选、轨道进度和进度条全部同步；数据仅保存在当前浏览器的 `localStorage`，键为 `aihua.progress.v2`，不需要账号。
- **素材利用**：课程配图、板卡图和工厂页照片来自 `深信大-素材包-20261222`，共新增 24 张优化后的 WebP / 透明底图；所有照片均做体积优化。除询盘表单的两次提交外，页面无外部资源请求。

## 询盘接入说明

- 来源文档：`sxd25-询盘接入.md`。`MY_EMAIL` 已设置为 `3508912539@qq.com`；`SITE_ID` 目前设置为 `sxd25-09`，是根据 GitHub 用户名 `35089-9` 末尾的 `9` 推定的。**若老师给你的编号不是 `sxd25-09`，只需修改 `contact.js` 顶部的 `SITE_ID`，重新部署即可。**
- 提交接口：`https://inquiry-proxy.cpu152650311.workers.dev/inquiry`；邮件接口：`https://formsubmit.co/ajax/3508912539@qq.com`。
- **首次发信激活**：站点首次提交后，QQ 邮箱会收到 FormSubmit 的一封确认邮件，需要在该邮件里点一次「Confirm / Activate」。之后同一邮箱的转交通知才会持续到达。这一步只能由邮箱主人完成。
- 2026-12-23 已在线上页面提交 `Name=TEST-01` / `Message=TEST from sxd25-09`：邮件端 FormSubmit 返回 HTTP 200，并提示该邮箱需要首次 Activation（激活邮件已发到 QQ 邮箱）；当前网络访问 `workers.dev` 为 `ERR_CONNECTION_TIMED_OUT`，所以班级系统端未能在本机完成验证。点击 QQ 邮箱里的 FormSubmit 激活链接后，请再在线上提交一次确认。

## 域名与部署

- 站点实际的 GitHub Pages 地址为 <https://35089-9.github.io/aihua-site/>。现在 `canonical`、Open Graph、`robots.txt`、`sitemap.xml` 和 manifest 都指向这个地址。
- **已移除** 之前指向 `AH666.com` 的 `CNAME`、可见域名文案和社交封面文字；`AH666.com` 不是本项目的已注册域名，保留它会让 GitHub Pages 尝试跳转到一个不可控的主机。
- 部署：把 `aihua-site/` 内的内容上传到 GitHub Pages 仓库根目录即可。仓库根目录应为 `index.html`，不是再套一层 `aihua-site/`。
- 若以后真正购买并解析了自定义域名，再把 canonical / OG / sitemap 换到新域名，并添加正确的 `CNAME`。

## 目录

```text
aihua-site/
├── index.html                    # 首页：Hero + Board lab + 4 条轨道 + 资料入口
├── courses.html                  # 课程库
├── lesson-01-… .html             # 24 个独立课程页
├── boards.html                   # Board Atlas
├── factory.html                  # 工厂导览
├── glossary.html                 # 术语表
├── contact.html                  # 咨询 / 报名表单页
├── curriculum.js                 # 供进度逻辑使用的课程清单（自动生成）
├── contact.js                    # 询盘双通道提交脚本
├── app.js                        # HUD、进度、小测、筛选、搜索全部交互
├── styles.css                    # 原首页设计系统与响应式样式
├── learn.css                     # 课程 / 图谱 / 工厂 / 术语及首页扩展区样式
├── 404.html
├── robots.txt
├── sitemap.xml
├── site.webmanifest
├── assets/
│   ├── aihua-icon*.png, favicon*, apple-touch-icon.png
│   ├── og-cover.png
│   ├── board-a64-1400.webp / board-a64-800.webp
│   ├── factory-smt-lines.webp
│   └── course/                   # 课程、板卡、工厂照片（WebP；产品图已裁边透明化）
├── fonts/aihua-sans.woff2        # Noto Sans SC 子集，覆盖全站当前英文字符
└── preview/                      # 仅用于本地验收的截图，不参与站点部署
```

## 本地预览与重新生成

- 预览目录：`python -m http.server 8765 --bind 127.0.0.1 --directory aihua-site`，然后打开 `http://127.0.0.1:8765/`。
- 课程的结构化内容源在同级 `.build-tools/curriculum.py`；修改后运行 `python .build-tools/build_site.py` 生成 24 个课程页、课程库、图谱、工厂页、术语表、`curriculum.js`、`sitemap.xml`、`robots.txt` 和 manifest。
- 首页 `index.html` 是单独维护的设计母版；轨道卡片的标题、顺序和颜色来自同一份课程数据（由 `.build-tools/update_home.py` 首次生成），日常改课只需重新运行 `build_site.py` 不会改动首页。
- `.build-tools/audit_site.mjs` 是完整验收脚本（30 页、交互、响应式、控制台 / 网络错误）。

## 内容与准确性说明

- 课程中的工程知识使用通用、可核查的表述；没有照抄素材包里的产线数量、铜厚等营销参数。具体器件额定值、层数、认证范围请以实物图纸、datasheet 和有效证书为准。
- 配图来自提供的华兴 PCBA 学生素材包。板卡名称与可观察特征来自对应文件名及图像；无法从照片确定的内容不写成事实。
- 图标来自 `aihua-brand/` 中的原始 logo 导出套装；详情见 `aihua-brand/README.md`。

## 交互与可访问性

- 桌面 / 平板 / 手机响应式；320–1600px 宽度无横向页面溢出。
- 课程小测即时反馈；答对后锁定选项并显示解释；标记完成后可撤销。
- 语义化标题层级、跳至正文链接、可见的 `:focus-visible` 样式、`prefers-reduced-motion` 支持。
- 图像均有描述性 `alt`（纯装饰的品牌图标除外）。
