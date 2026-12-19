# The API

Another mod calls Roles through cmod's `mod.dependencies`. List Roles in your mod's `.claude-plugin/plugin.json` with the versions you tested, and Claude Code installs it with your mod and turns your mod off with a clear error if an update breaks the range:

```json
"dependencies": ["cmod", { "name": "roles", "version": "^1.0.0" }]
```

Claude Code then lays Roles' types beside your mod's, so each call is typed.

## Methods

| Method | Input | Answer |
| --- | --- | --- |
| `current` | `{ agentId? }` | `{ role }`: the agent's role, else the session's, or `null` |
| `enter` | `{ role, agentId?, by }` | `{ role }`. `by` names your mod in the session's role entries. |
| `roles` | `{}` | `{ roles }`: each role's `name`, `description`, and `order` |
| `entries` | `{}` | `{ entries }`: every role the session entered, with its cause and time |
| `showTab` | `{ title, markdown }` | `{}`. Sets the role tab a client draws first in its Roles view. Markdown past 10000 characters is cut. |
| `hideTab` | `{}` | `{}`. Removes the tab. |

`enter` rejects a role no file defines, naming the roles there are.

## Example

A mod that draws a checklist while the session is in the reviewer role:

```ts
import { defineMod } from '../node_modules/@cmodjs/core/mod.js'

export const review = defineMod({
  name: 'review-checklist',
  setup(mod) {
    mod.on('UserPromptSubmit', async () => {
      const { role } = await mod.dependencies.roles.current({})
      if (role === 'reviewer') await mod.dependencies.roles.showTab({ title: 'Review', markdown: '# Checklist\n- [ ] tests pass\n- [ ] docs updated' })
      else await mod.dependencies.roles.hideTab({})
    })
  },
})
```

A UI that needs more than Markdown, such as its own view or a widget, belongs in your mod, which reads the role through `current`.

## roles/Roles, for an app that draws Roles

Roles draws nothing. cmod-claude-code draws the role pill, the Roles view and its Settings tab, `/role`, `/roles`, one `/<role>` per role, and shift+tab in Claude Code from the `roles/Roles` interface, and a browser client can draw the same from it. The Roles mod provides it from its session code, so a caller reaches only the Roles of its own session, and Roles' `types/index.d.ts` types it:

| Method | Answer |
| --- | --- |
| `roles()` | each role's `name`, `description`, `color`, `order`, and `facts`, the problems, the folders, and the role new sessions start in |
| `current()` | `{ role, agents, tab }`: the session's role, or `null`, each subagent's role by its id, and the tab `showTab` set, or `null` |
| `enter(role)` | enters the role and rejects with the reason when it cannot |
| `cycle()` | enters the next role in order |

`Change {}` is told when the session's role or tab changes, and when a read of the role files changes the roles.
