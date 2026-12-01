# WWT Skills

Agent Skills by [What was that](https://hkwwt.com/skills). Each Skill lives in `skills/<name>/` and has its own version and release.

[What was that](https://hkwwt.com/skills) 製作的 Agent Skills。每款 Skill 都有自己的資料夾、版本與發佈記錄。

| Skill | Source · 原始碼 | ZIP |
| --- | --- | --- |
| WWT Avatar Maker | [`wwt-avatar-maker`](skills/wwt-avatar-maker) | [v1.0.0](https://github.com/hkwwt/wwt-skills/releases/tag/wwt-avatar-maker-v1.0.0) |
| WWT Title Studio · 動態標題工作室 | [`bs-creatormotion-type-title-takeover`](skills/bs-creatormotion-type-title-takeover) | [v2.1.0](https://github.com/hkwwt/wwt-skills/releases/tag/bs-creatormotion-type-title-takeover-v2.1.0) |
| WWT 3D Character Studio · 3D 角色工作室 | [`bs-dot-avatar-maker`](skills/bs-dot-avatar-maker) | [v2.1.0](https://github.com/hkwwt/wwt-skills/releases/tag/bs-dot-avatar-maker-v2.1.0) |
| WWT Field Deck · 觀察筆記簡報 | [`bs-field-notes-deck`](skills/bs-field-notes-deck) | [v2.1.0](https://github.com/hkwwt/wwt-skills/releases/tag/bs-field-notes-deck-v2.1.0) |
| WWT Mascot Brief · 吉祥物設計指南 | [`bs-grokbot-avatar`](skills/bs-grokbot-avatar) | [v2.1.0](https://github.com/hkwwt/wwt-skills/releases/tag/bs-grokbot-avatar-v2.1.0) |

The [catalog](catalog.json) links to the creators of the external Skills and prompts curated by WWT. Their releases are available from their publishers.

[目錄](catalog.json)收錄 WWT 精選的外部 Skill 和 Prompt，以及原作者的連結。外部版本由各自的發佈者提供。

The four v2 WWT editions use their earlier Skill IDs, with newly authored WWT source, instructions and examples. The catalog retains the Skillry reference links.

四款 WWT v2 沿用之前的 Skill ID，並採用 WWT 自製的程式、操作指引和示範。目錄保留 Skillry 參考來源。

## Install and update · 安裝與更新

Run the install command in your project and select your agent. Run the update command in the same project to update this Skill.

在專案資料夾執行安裝指令，選擇要使用的 Agent。日後在同一個專案資料夾執行更新指令，即可更新這款 Skill。

```sh
npx skills add hkwwt/wwt-skills --skill wwt-avatar-maker
npx skills update wwt-avatar-maker
```

If you installed the ZIP manually, back up any changes you made before switching to the GitHub install command. Each Skill includes its own licence.

如果之前是手動解壓 ZIP 安裝，請先備份自己的修改，再改用 GitHub 指令安裝。授權條款見各 Skill 資料夾。

## Publish a WWT version · 發佈 WWT 版本

For a studio with bundled artwork, update its `art/` files and run `node scripts/embed-studios.mjs` to rebuild the standalone HTML. The release checks the embedded copies.

更新工作室的內建素材後，執行 `node scripts/embed-studios.mjs` 把 `art/` 的內容寫入離線 HTML。發佈時會核對內嵌版本。

1. Add or update `skills/<slug>/`, including its `SKILL.md` and licence. Set `name` to the folder name and increment the version in the `metadata` block. Add `website/<slug>.json` for editions that will appear on the WWT website.
2. Merge the reviewed update to `main`. In [Actions → Publish Skill](https://github.com/hkwwt/wwt-skills/actions/workflows/publish-skill.yml), run the workflow with that slug to create a `<slug>-v<version>` release with the ZIP and checksums. Keep previous releases available.
3. For the website, import that release with `node scripts/stage-skill-version.mjs --github <slug> <version> --stage` from the Website checkout. An editor can preview it and choose **Use on website**. The website can select an earlier imported edition through the same menu.

1. 在 `skills/<slug>/` 新增或更新 `SKILL.md`、授權條款和所需檔案。`name` 必須與資料夾同名，並更新 `metadata` 內的版本號。要在 WWT 網站展示的版本需加上 `website/<slug>.json`。
2. 把審查過的變更合併到 `main`，在 [Actions → Publish Skill](https://github.com/hkwwt/wwt-skills/actions/workflows/publish-skill.yml) 填入該 Skill 的 slug，發佈帶有 ZIP 和校驗資料的 `<slug>-v<version>`。保留過往版本。
3. 在 Website 專案執行 `node scripts/stage-skill-version.mjs --github <slug> <version> --stage` 匯入該版本。編輯可先預覽，再用 **Use on website** 上架，同一個選單亦可恢復先前匯入的版本。

For an original prompt edition, use `website/<slug>.json` with `skill.kind` set to `prompt` and `skill.version` set to its release number. For an external source, add its official link to `catalog.json`.

原創 Prompt 版本使用 `website/<slug>.json`，把 `skill.kind` 設為 `prompt` 並填寫 `skill.version`。外部來源則把官方連結加到 `catalog.json`。
