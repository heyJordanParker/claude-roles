---
name: write-roles
description: Write or change a Roles role file. Use when the person asks for a new role, a rule a role should enforce, or a Skill or Agent that enters a role.
---

# Write roles

Roles reads plain files and applies a saved change on the next event. Nothing needs a build or a restart.

## Where the files go

- A personal role: `~/.claude/cmods/roles/<role>.md`. A team's: `<project>/.claude/cmods/roles/<role>.md`.
- The file name is the role's name and its `/<name>` command: 1 to 64 letters, digits, `_`, or `-`.

## A role file

```markdown
---
description: one line for the Roles view
metadata:
  roles:
    order: 2
    deny:
      - write: ["**", "!docs/**"]
        reason: why the role refuses it
    ask:
      - command: git push
    lasts: turn
    after:
      - command: git commit
        enter: propose
---
The rules Claude reads while the role lasts, in plain sentences.
```

- Every key is optional. `description` sits at the top of the frontmatter. `order`, `color`, `deny`, `ask`, `lasts`, and `after` sit under `metadata: roles:`, and no other key does there. `color` is one of an Agent's colors: `red`, `blue`, `green`, `yellow`, `purple`, `orange`, `pink`, or `cyan`.
- Each rule names exactly one target: `command`, `read`, `write`, `fetch`, `subagent`, `tool`, or `skill`. A pattern is a string or a list. Only `deny` names a `skill`.
- A `deny` rule that names a `tool`, a `subagent`, or a `skill` hides it from Claude.
- A pattern that starts with `!` leaves calls out, and a rule needs one pattern without `!`.
- `after` rules name one target and `enter`, a role that a file defines.

## Enter a role from a Skill or an Agent

Add the role under `metadata` in the Skill's or Agent's frontmatter:

```yaml
metadata:
  roles:
    role: build
```

## Check the work

Call the `list_roles` tool. It reads the files again first, and lists each role and every problem with its fix. Fix each problem before you report the change as done.
