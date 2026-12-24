# Claude Code adapter

`create-verification-skill` and `maintain-verification-skill` come from `cursor/plugins` and use Cursor names. They link to this file, which is written for this repo: a short replacement for the upstream adapter, holding only what these two skills need.

| In the skill | In this repo |
| --- | --- |
| `.cursor/skills/verify-<app>/` | `.claude/skills/verify-<app>/`, as a real directory. `.agents/skills/` holds the skills installed from other repos. |
| A read-only subagent | The `Agent` tool with `subagent_type: "Explore"`. It keeps `Bash`, so also tell it not to edit files, and check `git status` afterward. |
| Ship one PR | Leave the corrections staged. The user ships them with `/open-pr`. |
