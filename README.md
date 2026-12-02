# 黄钶卿 · 个人作品集与简历

基于 Vue 3 + Vite 的响应式网站，采用浅蓝玻璃卡片、胶囊导航与 AI 概念插画，支持桌面、平板及手机。包括项目经验与详情、AI 工程、专业技能、主修课程、校园经历、教育与服役经历、工作经历、荣誉档案和自我评价。

## 内容维护

所有公开文字及荣誉记录统一维护在 `src/data/content.json`。证书文件位于 `public/honors/`，简历入口为 `public/黄钶卿-个人简历.pdf`。

- 每个内容模块右侧有“新增”按钮，验证管理员身份后可填写表单。
- 页面底部点击“内容管理”，可显示各条目的编辑按钮。进入编辑视图不会授予修改权限，每次新增或编辑均需验证。
- 个人名片、工作单位也可在编辑视图中修改。
- 必填内容和链接会经过校验；课程与其他列表按行输入，自动去重。
- 荣誉可以只添加文字，稍后再补充 HTTPS 证书图片地址。已有证书编辑时留空会保留原件；替换图片会一并更新预览。
- 点击“保存并发布”后直接提交到 `Coisini-K/Introduction` 的 `main` 分支，触发 GitHub Actions 部署。当前页面立即更新，其他访客在部署完成后看到更新。
- 保存前重新读取最新文件，通过条目比对及 Git SHA 检查阻止覆盖并发修改。

## 管理验证

GitHub Pages 为静态托管，不提供普通密码的服务端验证。因此当前使用 GitHub Fine-grained personal access token 作为管理密钥，由 GitHub API 实际校验身份和仓库权限。网页中没有默认密码、可绕过的本地密码开关或公开密钥。

首次使用：

1. 用具有仓库写入权限的账号打开 <https://github.com/settings/personal-access-tokens/new>。
2. Repository access 仅选择 `Coisini-K/Introduction`。
3. 将 Repository permissions 下的 **Contents** 设置为 **Read and write**，设置合理的有效期。
4. 创建后，在网站“新增 / 编辑”的“管理密钥”密码输入框中粘贴该密钥。

密钥仅保存在当前弹窗的内存中，直接经 HTTPS 发送至 GitHub API；不会写入 localStorage、sessionStorage、Cookie、仓库或构建文件，关闭弹窗后清除。普通访客无法通过保存接口写入仓库。密钥过期后需在 GitHub 重新创建；可随时在 GitHub 撤销。

如果需要自己设置的普通管理密码，需要额外部署后端验证服务，将密码哈希和仓库写入凭据保留在服务端，不能将它们配置为公开的 Vite 环境变量或直接放进网页源码。

## 本地开发和验证

```sh
npm ci
npm run dev
npm test
npm run build
npm run preview
```

自动化测试覆盖凭据拒绝、输入与链接校验、中文编码、并发修改、证书保留及替换、提交冲突与网络错误。主部署工作流在构建前运行测试。

字体采用自托管 Noto Sans SC。修改中文文案后可安装 `fonttools[woff]` 并运行 `python scripts/subset-font.py` 更新字符子集；运行时新增的字符会回退到系统中文字体。

## 发布

推送至 `main` 后，`Deploy Vue site to GitHub Pages` 工作流自动构建并发布。仓库 Pages 的 Source 应为 GitHub Actions。资源使用相对路径，可部署于 <https://coisini-k.github.io/Introduction/>。

首页概念插画使用用户提供的视觉参考局部，其他图标和系统示意图由 SVG 与 CSS 构建。
