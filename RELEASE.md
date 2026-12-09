# 发布到 DSH 插件市场 — dsh-show-hidden-session

安装来源：**GitHub**（不使用 npm）。
- 仓库：https://github.com/SangonomiyaSomi/dsh-show-hidden-session
- 预构建包：`v0.1.0` Release 的 `dsh-show-hidden-session-0.1.0.tgz`

市场不托管代码。它读 [awesome-dsh-plugin](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin)
列表（默认索引 `https://awesome-dsh-plugin.com/plugins.json`），所以「发布到市场」= 列表收录。

## 仓库状态（已完成）

- GitHub 仓库 `SangonomiyaSomi/dsh-show-hidden-session` 公开，已推送 `main`，含 topic `dsh-plugin`；
- `package.json` 声明 `dsh.bundle.patch`，可从源码安装；
- Release `v0.1.0` 附有预构建 tgz（列表条目用 `tarball:` 指向它）。

## 提交 awesome 列表条目

1. Fork `awesome-dsh-plugin/awesome-dsh-plugin`。
2. 新建一个文件：`data/plugins/SangonomiyaSomi__dsh-show-hidden-session.yml`，
   内容用本仓库的 `docs/awesome-entry.yml`（已填好 owner、icon、tarball）。
3. 开 PR，正文参考：

```
- [x] I added **one file** at `data/plugins/SangonomiyaSomi__dsh-show-hidden-session.yml` — that single file is the whole submission.
- [x] My repo's `package.json` declares **`dsh.bundle`**.
- [x] My repo has the `dsh-plugin` topic.
- [x] `category: session`.
- [x] Description states what the plugin does, no superlatives.
- [x] The prebuilt tarball for `v0.1.0` is attached to the GitHub Release.
```

4. CI 通过后由维护者合并，站点与市场自动重建（通常一天内）。

## 用户安装方式

- 源码安装（已在本机验证）：`dsh plugin add <克隆目录>`
- 预构建包：Release 的 `.tgz`（市场条目通过 `tarball:` 提供）
- 市场收录后：DSH Web UI → **Plugins → Discover**

## 本地检查

```sh
npm run check                 # 语法检查
npm pack --dry-run            # 查看包内容
```

## 后续发版

1. 改 `package.json` 版本号；
2. `npm pack` 生成新 tgz，在 GitHub 建新 Release（tag `vX.Y.Z`）并上传；
3. 若 awesome 条目的 `tarball` 用固定 tag（当前是 `v0.1.0`），需同步改链接；若改为
   `latest/download/` 则资产名不能带版本号，否则旧链接会 404。
