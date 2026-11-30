# WWT Skills

Agent Skills by [What was that](https://hkwwt.com/skills). Each Skill lives in `skills/<name>/` and has its own version and release.

[What was that](https://hkwwt.com/skills) 製作的 Agent Skills。每款 Skill 都有自己的資料夾、版本與發佈記錄。

| Skill | Source · 原始碼 | ZIP |
| --- | --- | --- |
| WWT Avatar Maker | [`wwt-avatar-maker`](skills/wwt-avatar-maker) | [v1.0.0](https://github.com/hkJerryLeung/wwt-skills/releases/tag/wwt-avatar-maker-v1.0.0) |

## Install and update · 安裝與更新

Run the install command in your project and select your agent. Run the update command in the same project to update this Skill.

在專案資料夾執行安裝指令，選擇要使用的 Agent。日後在同一個專案資料夾執行更新指令，即可更新這款 Skill。

```sh
npx skills add hkJerryLeung/wwt-skills --skill wwt-avatar-maker
npx skills update wwt-avatar-maker
```

If you installed the ZIP manually, back up any changes you made before switching to the GitHub install command. Each Skill includes its own licence.

如果之前是手動解壓 ZIP 安裝，請先備份自己的修改，再改用 GitHub 指令安裝。授權條款見各 Skill 資料夾。
