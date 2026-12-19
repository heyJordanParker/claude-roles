import { agents, fs, sessions, skills, type Mod } from '../node_modules/@cmodjs/core/mod.js'
import { definitionsOf } from './definitions.js'
import type { RolesState } from './state.js'

export type Reader = {
  read(): Promise<boolean>
  onChange(listener: () => unknown): void
}

export function reader(mod: Mod<RolesState>): Reader {
  const folders = () => ['~/.claude/cmods/roles', `${sessions.current.project}/.claude/cmods/roles`]
  return {
    async read() {
      const [files, agentTypes, skillFiles] = await Promise.all([fs.find(folders().map((folder) => `${folder}/*.md`)), agents.list(), skills.list()])
      const definitions = definitionsOf(folders(), files, agentTypes, skillFiles)
      if (JSON.stringify(definitions) === JSON.stringify(mod.state.project.definitions)) return false
      mod.state.project.definitions = definitions
      return true
    },
    onChange(listener) {
      let watch = fs.onChange({ path: folders() }, listener)
      sessions.current.onCwdChange(() => {
        watch.remove()
        watch = fs.onChange({ path: folders() }, listener)
        return listener()
      })
      agents.onChange(listener)
      skills.onChange(listener)
    },
  }
}
