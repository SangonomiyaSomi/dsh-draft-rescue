# 发布到 DSH 插件市场 — dsh-show-hidden-session

目标：让插件出现在 [awesome-dsh-plugin](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin) 精选列表，
从而被 DSH Web UI 的 **插件市场（Plugins → Discover）** 收录。

发布分三件事，缺一不可：

1. 代码上传到一个公开 GitHub 仓库；
2. 提供可安装来源 —— npm 包（推荐）或 GitHub Release 里的 `.tgz`；
3. 向 awesome-dsh-plugin 仓库提交一个条目文件 `data/plugins/<owner>__dsh-show-hidden-session.yml` 的 PR。

> 插件市场本身不托管代码。它按需读取 awesome 列表（默认索引
> `https://awesome-dsh-plugin.com/plugins.json`），所以「发布到市场」= 被这个列表收录。

---

## 0. 准备

- GitHub 账号（设为 `<owner>`）
- npm 账号（只有走 npm 路线才需要）
- 已安装 git；本目录就是一个可直接推送的 npm 包

把本目录内容作为仓库根，仓库名建议 `dsh-show-hidden-session`：

```sh
cd dsh-show-hidden-session
git init
git add .
git commit -m "Initial release"
git remote add origin https://github.com/<owner>/dsh-show-hidden-session.git
git push -u origin main
```

到仓库 **Settings → Topics** 添加 topic：`dsh-plugin`（列表要求，CI 会查）。

注意事项（awesome 列表的硬性要求）：

- 仓库创建必须满 **1 天** 才能收录；
- `package.json` 必须声明 `dsh.bundle`（本包已声明 `dsh.bundle.patch`）；
- 描述必须与代码真实一致，不要写营销词。

## 1. 选安装来源

### 选项 A：npm（推荐，安装最顺）

1. 先确认包名没被占用：`npm view dsh-show-hidden-session version`。
   被占用就改成带 scoped 的名字，例如 `@<owner>/dsh-show-hidden-session`，
   同时改 `package.json` 的 `name`（安装命令与条目一并更新）。
2. 登录并发布：

   ```sh
   npm login
   npm publish --access public
   ```

3. **按产物验收**，不要只看 `npm publish` 的回显：
   - 打开 `https://registry.npmjs.org/<name>`，确认 `dist-tags.latest` 等于 `0.1.0`；
   - 确认 `dist.tarball` 能下载；
   - 国内镜像可能滞后，必要时刷新：`curl -X PUT https://registry.npmmirror.com/<name>/sync`，
     然后在干净环境验证 `dsh plugin --profile test add <name>`。

### 选项 B：GitHub Release 里的预构建 tarball（不发布 npm 时必需）

```sh
npm pack            # 生成 dsh-show-hidden-session-0.1.0.tgz
```

把 tgz 上传到 GitHub **Releases**（tag 建议 `v0.1.0`），并在条目里加：

```yaml
tarball: https://github.com/<owner>/dsh-show-hidden-session/releases/download/v0.1.0/dsh-show-hidden-session-0.1.0.tgz
```

> 固定 tag 的链接不会腐烂；用 `latest/download/` 时文件名不要带版本号。

## 2. 提交 awesome 列表条目

1. Fork `https://github.com/awesome-dsh-plugin/awesome-dsh-plugin`。
2. 新建 **一个文件**：`data/plugins/<owner>__dsh-show-hidden-session.yml`
   （模板见 `docs/awesome-entry.yml`，把 `<owner>` 换成你的 GitHub 用户名）。
   文件名必须与 `url` 的 slug 完全一致。
3. 提交并开 PR，PR 正文可参考仓库的 `pr-body.md` 模板：

```
- [x] I added **one file** at `data/plugins/<owner>__dsh-show-hidden-session.yml` — that single file is the whole submission.
- [x] My repo's `package.json` declares **`dsh.bundle`**.
- [x] My repo is at least **1 day old**.
- [x] `category: session`.
- [x] Description states what the plugin does, no superlatives.
- [x] My repo has the `dsh-plugin` topic.
```

4. 等 CI：通过后由维护者评审合并；之后站点与市场自动重建（通常一天内）。

## 3. 验证市场可见

- 列表：`https://awesome-dsh-plugin.com/`（或 `https://awesome-dsh-plugin.com/p/<owner>/dsh-show-hidden-session/`）
- DSH Web UI：**Plugins → Discover**，找到 `dsh-show-hidden-session` 并安装。
- 私有索引也可直接指向你的包：`DSHM_REGISTRY_URL` 指向自建 JSON 时，格式见
  awesome 仓库 `data/` 与 `dsh-plugin-catalog` 的 `index.json`（format 1）。

## 常见打回原因

- 只声明了 `dsh.client` 而没有 `dsh.bundle` —— 不可安装；
- 条目文件名与 `url` 不匹配；
- `description.en` 不是单行、或含营销词 / 与代码不符；
- 仓库未满 1 天、或缺 `dsh-plugin` topic；
- 一个 PR 超过 3 条条目。

## 本地检查

```sh
npm run check                 # 语法检查
npm pack --dry-run            # 看 npm 包会带哪些文件
```

安装自测（本机）：

```sh
dsh plugin add <本目录绝对路径>
```

安装后刷新 Web UI，在输入框底部应出现「隐藏会话」按钮。
