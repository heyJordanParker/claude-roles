import { mkdtempSync, realpathSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

export function temporaryFolder(): string {
  return realpathSync(mkdtempSync(join(tmpdir(), 'claude-roles-')))
}


export const roleFiles = {
  'cmods/roles/propose.md': `---
description: plan before you build
metadata:
  roles:
    order: 1
    deny:
      - write: ["**", "!docs/plans/**"]
        reason: Write plans only.
      - command: git commit
      - tool: WebSearch
        reason: Proposals cite the code.
---
You are proposing.
`,
  'cmods/roles/build.md': `---
metadata:
  roles:
    order: 2
    deny:
      - subagent: "*"
      - skill: ["deliver*", "!deliver-notes"]
        reason: Building ships nothing.
---
You are building.
`,
  'cmods/roles/commit.md': `---
metadata:
  roles:
    order: 3
    lasts: turn
    after:
      - command: git commit
        enter: propose
---
Commit, then stop.
`,
}
