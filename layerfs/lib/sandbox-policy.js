// src/host/sandbox-policy.ts
import SandboxPolicyService from "@deepseek-ai/dsh-sandbox-policy";
import { existsSync, mkdirSync, statSync } from "node:fs";
import { join } from "node:path";
var ensureDir = (dir) => {
  try {
    mkdirSync(dir, { recursive: true });
    return dir;
  } catch {
    return void 0;
  }
};
var name = "dsh-layerfs-sandbox-policy";
var isDir = (path) => {
  try {
    return statSync(path).isDirectory();
  } catch {
    return false;
  }
};
function layerfsRoots(home, state) {
  const out = [];
  const trace = state ? ensureDir(join(state, "trace")) : void 0;
  if (trace) out.push(trace);
  if (!home || !existsSync(home)) return out;
  for (const dir of ["trace", "store", "sandbox", "machine"]) {
    const path = join(home, dir);
    if (dir === "sandbox" ? ensureDir(path) && isDir(path) : isDir(path)) out.push(path);
  }
  return out;
}
var LayerfsSandboxPolicy = class extends SandboxPolicyService {
  resolve(request = {}) {
    const base = super.resolve(request);
    if (!request?.session?.id) return base;
    const layerfs = this.ctx.get?.("layerfs");
    const roots = layerfsRoots(layerfs?.home, layerfs?.state);
    if (!roots.length) return base;
    const extra = [...base.additionalWritableRoots ?? []];
    for (const dir of roots) if (dir !== base.workspaceRoot && !extra.includes(dir)) extra.push(dir);
    return { ...base, additionalWritableRoots: extra };
  }
};
export {
  LayerfsSandboxPolicy as default,
  layerfsRoots,
  name
};
//# sourceMappingURL=sandbox-policy.js.map
