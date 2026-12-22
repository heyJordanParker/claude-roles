# Roles

> [!IMPORTANT]
> [cmod](https://github.com/heyJordanParker/cmod) holds roles now, and this plugin gets no more releases. Write a role in `~/.agents/roles/<role>.md`, or in `.agents/roles/<role>.md` for one project, and list it under `roles` in an agent's `.agents/agents/<agent>/AGENT.md`. An agent can hold several roles at once, and they stay fixed for its whole session. The rest of this page describes Roles 5.0.1.

[![CI](https://github.com/heyJordanParker/claude-roles/actions/workflows/ci.yml/badge.svg)](https://github.com/heyJordanParker/claude-roles/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

Roles you define in plain files. A role says what the agent may do, what it reads while the role lasts, and how the session moves to the next one. Roles draws nothing itself: in Claude Code, [cmod-claude-code](https://github.com/heyJordanParker/cmod-claude-code) draws the role pill, the Roles view, `/role`, and shift+tab from Roles' `roles/Roles` interface, and any other client can draw them from the same interface.

```text
❯ plan the login page
role  architect                                   ← cmod-claude-code's role pill below the prompt
```

- **Roles are Markdown files.** The frontmatter names what the role refuses or asks about. The body is the rules Claude reads when the role starts.
- **Agents and Skills enter roles.** `roles.role: reviewer` in a Skill's `metadata` enters the reviewer role when the Skill loads.
- **A save applies to the next event.** Roles notices the change on the next prompt or tool call.
- **rulebook rules belong to roles.** A rule with `metadata: { role: 'architect' }` runs only for an agent in the architect role.

Roles is a [Claude Mod Manager](https://github.com/heyJordanParker/cmod) mod. The plugin is named `roles`.

## Install

In Claude Code, add the Roles marketplace and install the plugin:

```text
/plugin marketplace add heyJordanParker/claude-roles
/plugin install roles@roles
```

Claude Code installs the cmod plugin with it, and Roles opens its installer, which lists what it asks for. Or, in a terminal:

```sh
npm i -g @cmodjs/cli
cmod install heyJordanParker/claude-roles
```

With cmod-claude-code installed, type `/roles` to open the Roles view.

### What Roles asks for

The installer asks you to accept each of these, and `/mods roles` turns each one off again:

| Permission | Why |
| --- | --- |
| Add text Claude reads and start turns | A role's rules reach Claude. |
| Approve Claude's tool calls for you | An `ask` rule asks you before a call. Roles never allows a call by itself. |

## Define a role

Each role is one Markdown file in `~/.claude/cmods/roles/`, or in a project's `.claude/cmods/roles/` to share it with a team. The file name is the role's name and its command.

`~/.claude/cmods/roles/architect.md`:

```markdown
---
description: design the change before anyone builds it
metadata:
  roles:
    order: 1
    color: blue
    deny:
      - write: ["**", "!docs/**", "!/tmp/**"]
        reason: The architect writes the design in docs/. The developer changes the code.
      - command: git commit
        reason: The developer commits the change.
---
You are the architect. Read the code, research the change, and write the design in docs/.
```

`~/.claude/cmods/roles/developer.md`:

```markdown
---
description: build the approved change
metadata:
  roles:
    order: 2
    color: green
    ask:
      - command: git push
---
You are the developer. Make the approved change, run the tests, and show that it works.
```

[examples/](examples) holds these two and three more classic roles to copy: reviewer, project-manager, and orchestrator.

| Key | What it does |
| --- | --- |
| `order` | The role's place in the cycle. Lower comes first. |
| `description` | One line, shown in the Roles view and in `/<role>`'s help. |
| `color` | The color a client draws the role's name in: `red`, `blue`, `green`, `yellow`, `purple`, `orange`, `pink`, or `cyan`, as an Agent's color. |
| `deny` | Calls the role refuses. Each rule names one target, and may add a `reason`. |
| `ask` | Calls Claude Code asks you about first. Same rules as `deny`. |
| `lasts: turn` | The role ends when the turn ends, and the session returns to the role before it. |
| `after` | Rules that enter another role once a matching call succeeds. |

A rule's target is one of `command`, `read`, `write`, `fetch`, `subagent`, `tool`, or `skill`, with the pattern rules of cmod's permissions. A `deny` rule that names a `tool`, a `subagent`, or a `skill` hides it from Claude as well as refusing it. A pattern that starts with `!` leaves calls out, as `"!docs/plans/**"` does. [docs/roles.md](docs/roles.md) has every rule.

## Enter a role from an Agent or a Skill

```yaml
---
name: review
metadata:
  roles.role: reviewer
---
```

A Skill enters its role when it loads. An Agent sets the role its session, or its subagent, starts in. The key sits under `metadata` with Roles' name in front, cmod's convention for a mod's own keys, so a Skill still uploads to claude.ai and the Skills API, which refuse unknown top-level keys.

## Switch roles

- A Skill or an Agent that names a role enters it (above), and a role's `after` and `lasts` move on by themselves.
- A client calls `enter(role)` or `cycle()` on `roles/Roles`. In Claude Code, cmod-claude-code does it for `/role`, `/role <name>`, `/<name>`, shift+tab, and a press on the role pill.

Claude lists the roles with the `list_roles` tool: each role in order, what it refuses, asks about, and enters, and the role the session and each subagent is in.

## The Roles view

cmod-claude-code's Roles view lists each role with what it refuses and how it ends, every problem in your files, and the role new sessions start in, all read from `roles()`. A mod built on Roles can add a first tab of its own with `showTab`.

## rulebook rules in a role

A [rulebook](https://github.com/heyJordanParker/rulebook) rule that names a role in its `metadata` runs only for an agent in that role, the main agent or a subagent. rulebook runs every check, and Roles answers each one with the rules to turn off:

```ts
export default defineRule({
  description: "Don't change code while designing.",
  metadata: { role: 'architect' },
  files: ['**', '!docs/**'],
  create(context) {
    return { Document(node) { context.report({ node }) } }
  },
})
```

## Choose the starting role

New sessions start in the first role, or in the role an Agent names. To start somewhere else, set the **Starting role** option, `defaultRole`. A team sets it for everyone in a project, in `.claude/cmods/roles/options.json`:

```json
{ "defaultRole": "architect" }
```

## Build on Roles

A mod that draws its own UI for a role lists `"dependencies": ["cmod", { "name": "roles", "version": "^3.0.0" }]` and calls Roles:

```ts
const { role } = await mod.dependencies.roles.current({})
await mod.dependencies.roles.showTab({ title: 'Review', markdown: '# Checklist\n- tests pass' })
```

[docs/api.md](docs/api.md) lists each method.

## Docs

- [Roles](docs/roles.md): every key of a role file
- [The API](docs/api.md): calling Roles from another mod
- [How it works](docs/architecture.md): one mod, rules per role

## License

MIT. See [LICENSE](LICENSE).
