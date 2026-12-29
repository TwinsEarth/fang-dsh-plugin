var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __knownSymbol = (name5, symbol) => (symbol = Symbol[name5]) ? symbol : /* @__PURE__ */ Symbol.for("Symbol." + name5);
var __typeError = (msg) => {
  throw TypeError(msg);
};
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
var __export = (target, all) => {
  for (var name5 in all)
    __defProp(target, name5, { get: all[name5], enumerable: true });
};
var __decoratorStart = (base) => [, , , __create(base?.[__knownSymbol("metadata")] ?? null)];
var __decoratorStrings = ["class", "method", "getter", "setter", "accessor", "field", "value", "get", "set"];
var __expectFn = (fn) => fn !== void 0 && typeof fn !== "function" ? __typeError("Function expected") : fn;
var __decoratorContext = (kind, name5, done, metadata, fns) => ({ kind: __decoratorStrings[kind], name: name5, metadata, addInitializer: (fn) => done._ ? __typeError("Already initialized") : fns.push(__expectFn(fn || null)) });
var __decoratorMetadata = (array, target) => __defNormalProp(target, __knownSymbol("metadata"), array[3]);
var __runInitializers = (array, flags, self, value) => {
  for (var i = 0, fns = array[flags >> 1], n = fns && fns.length; i < n; i++) flags & 1 ? fns[i].call(self) : value = fns[i].call(self, value);
  return value;
};
var __decorateElement = (array, flags, name5, decorators, target, extra) => {
  var fn, it, done, ctx, access, k = flags & 7, s = !!(flags & 8), p = !!(flags & 16);
  var j = k > 3 ? array.length + 1 : k ? s ? 1 : 2 : 0, key = __decoratorStrings[k + 5];
  var initializers = k > 3 && (array[j - 1] = []), extraInitializers = array[j] || (array[j] = []);
  var desc = k && (!p && !s && (target = target.prototype), k < 5 && (k > 3 || !p) && __getOwnPropDesc(k < 4 ? target : { get [name5]() {
    return __privateGet(this, extra);
  }, set [name5](x) {
    return __privateSet(this, extra, x);
  } }, name5));
  k ? p && k < 4 && __name(extra, (k > 2 ? "set " : k > 1 ? "get " : "") + name5) : __name(target, name5);
  for (var i = decorators.length - 1; i >= 0; i--) {
    ctx = __decoratorContext(k, name5, done = {}, array[3], extraInitializers);
    if (k) {
      ctx.static = s, ctx.private = p, access = ctx.access = { has: p ? (x) => __privateIn(target, x) : (x) => name5 in x };
      if (k ^ 3) access.get = p ? (x) => (k ^ 1 ? __privateGet : __privateMethod)(x, target, k ^ 4 ? extra : desc.get) : (x) => x[name5];
      if (k > 2) access.set = p ? (x, y) => __privateSet(x, target, y, k ^ 4 ? extra : desc.set) : (x, y) => x[name5] = y;
    }
    it = (0, decorators[i])(k ? k < 4 ? p ? extra : desc[key] : k > 4 ? void 0 : { get: desc.get, set: desc.set } : target, ctx), done._ = 1;
    if (k ^ 4 || it === void 0) __expectFn(it) && (k > 4 ? initializers.unshift(it) : k ? p ? extra = it : desc[key] = it : target = it);
    else if (typeof it !== "object" || it === null) __typeError("Object expected");
    else __expectFn(fn = it.get) && (desc.get = fn), __expectFn(fn = it.set) && (desc.set = fn), __expectFn(fn = it.init) && initializers.unshift(fn);
  }
  return k || __decoratorMetadata(array, target), desc && __defProp(target, name5, desc), p ? k ^ 4 ? extra : desc : target;
};
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);
var __accessCheck = (obj, member, msg) => member.has(obj) || __typeError("Cannot " + msg);
var __privateIn = (member, obj) => Object(obj) !== obj ? __typeError('Cannot use the "in" operator on this value') : member.has(obj);
var __privateGet = (obj, member, getter) => (__accessCheck(obj, member, "read from private field"), getter ? getter.call(obj) : member.get(obj));
var __privateSet = (obj, member, value, setter) => (__accessCheck(obj, member, "write to private field"), setter ? setter.call(obj, value) : member.set(obj, value), value);
var __privateMethod = (obj, member, method) => (__accessCheck(obj, member, "access private method"), method);

// src/host/remote.ts
import { Remote, RemoteError, TypertRemoteService } from "@deepseek-ai/dsh-typert-protocol";
import { createTypertRemoteInfo } from "@deepseek-ai/dsh-typert-protocol/remote-info";
import { z } from "zod";

// src/shared/remote-spec.ts
var PACKAGE = "@twinsearth/dsh-layerfs";
var NAMESPACE = "layerfs";
var SERVICE = "layerfsRemote";
var callJson = {
  type: "object",
  properties: { op: { type: "string" }, args: {} },
  required: ["op"]
};
function remoteSpec(z2) {
  const call = () => z2.object({ op: z2.string().min(1), args: z2.unknown().optional() });
  const strictCall = () => z2.object({ op: z2.string().min(1), args: z2.unknown().optional() }).strict();
  const anyValue = () => z2.unknown();
  return {
    package: PACKAGE,
    methods: {
      [`${NAMESPACE}/call`]: {
        service: SERVICE,
        description: "Run one dsh-layerfs operation.",
        invocation: { kind: "direct" },
        parameters: [{
          name: "request",
          description: "The operation name and its JSON arguments.",
          source: "json",
          codec: { mode: "strict", typeSymbol: `${PACKAGE}/shared#LayerfsCall`, create: call, jsonSchema: { ...callJson, additionalProperties: true } },
          strictCodec: { mode: "strict", typeSymbol: `${PACKAGE}/shared#LayerfsCall`, create: strictCall, jsonSchema: { ...callJson, additionalProperties: false } }
        }],
        cancellation: { parameter: "signal" },
        result: { mode: "strict", typeSymbol: `${PACKAGE}/shared#LayerfsResult`, create: anyValue, description: "The operation result.", jsonSchema: {} },
        sourceLocation: { file: "src/host/remote.ts", line: 1, column: 1 }
      },
      [`${NAMESPACE}/events`]: {
        service: SERVICE,
        description: "Observe dsh-layerfs host events until cancellation.",
        mode: "stream",
        invocation: { kind: "direct" },
        parameters: [],
        cancellation: { parameter: "signal" },
        result: { mode: "strict", typeSymbol: `${PACKAGE}/shared#LayerfsEvent`, create: anyValue, description: "One host event.", jsonSchema: {} },
        sourceLocation: { file: "src/host/remote.ts", line: 1, column: 1 }
      }
    }
  };
}

// src/host/remote.ts
var info = createTypertRemoteInfo(remoteSpec(z), z);
var _events_dec, _call_dec, _a, _init;
var LayerfsRemote = class extends (_a = TypertRemoteService, _call_dec = [Remote("call")], _events_dec = [Remote({ name: "events", mode: "stream" })], _a) {
  constructor(ctx) {
    super(ctx, SERVICE, { namespace: NAMESPACE });
    __runInitializers(_init, 5, this);
    __publicField(this, "operations", /* @__PURE__ */ new Map());
    __publicField(this, "listeners", /* @__PURE__ */ new Set());
    __publicField(this, "before", /* @__PURE__ */ new Set());
    ctx.effect(() => ctx.typert.register({
      package: PACKAGE,
      face: "host",
      schemas: [],
      model: { services: [], events: [], objects: [] },
      get invocations() {
        return info.descriptors;
      }
    }), "dsh-layerfs: typert");
  }
  /**
   * Register operations for the caller's lifetime.
   * @param ctx - owning context; its disposal removes the operations.
   * @param table - operation name to handler.
   */
  operate(ctx, table) {
    ctx.effect(() => {
      for (const [name5, fn] of Object.entries(table)) {
        if (this.operations.has(name5)) throw new Error(`dsh-layerfs: duplicate operation ${name5}`);
        this.operations.set(name5, fn);
      }
      return () => {
        for (const name5 of Object.keys(table)) this.operations.delete(name5);
      };
    }, "dsh-layerfs: operations");
  }
  /** Run `hook` before each operation (the LayerFS change feed's look, service.ts); the answer removes it. */
  beforeCall(hook) {
    this.before.add(hook);
    return () => {
      this.before.delete(hook);
    };
  }
  /** Publish one event to every open `events` stream. */
  emit(type, data) {
    for (const listener of this.listeners) listener({ type, data });
  }
  async call(request2, signal) {
    const fn = this.operations.get(request2.op);
    if (!fn) throw new RemoteError("layerfs/unknown-op", `no dsh-layerfs operation "${request2.op}"`, { op: request2.op });
    for (const hook of this.before) {
      try {
        hook();
      } catch {
      }
    }
    try {
      const value = await fn(request2.args ?? {}, signal);
      return value === void 0 ? null : value;
    } catch (error) {
      if (error?.isDSHRemoteError) throw error;
      throw new RemoteError("layerfs/failed", String(error?.message ?? error), {
        op: request2.op,
        ...typeof error?.code === "string" ? { code: error.code } : {},
        ...error?.detail !== void 0 ? { detail: error.detail } : {},
        ...typeof error?.fix === "string" && error.fix ? { fix: error.fix } : {}
      }, { cause: error });
    }
  }
  async *events(signal) {
    const queue = [];
    let wake;
    const listener = (event) => {
      queue.push(event);
      wake?.();
    };
    const aborted = () => wake?.();
    this.listeners.add(listener);
    signal.addEventListener("abort", aborted, { once: true });
    try {
      yield { type: "ready" };
      while (!signal.aborted) {
        if (!queue.length) await new Promise((resolve6) => {
          wake = resolve6;
        });
        wake = void 0;
        while (queue.length) yield queue.shift();
      }
    } finally {
      this.listeners.delete(listener);
      signal.removeEventListener("abort", aborted);
    }
  }
};
_init = __decoratorStart(_a);
__decorateElement(_init, 1, "call", _call_dec, LayerfsRemote);
__decorateElement(_init, 1, "events", _events_dec, LayerfsRemote);
__decoratorMetadata(_init, LayerfsRemote);
__publicField(LayerfsRemote, "inject", ["typert"]);

// src/host/service.ts
import { Service } from "@deepseek-ai/cordis";
import { existsSync as existsSync7, mkdirSync as mkdirSync4, readdirSync as readdirSync2, readFileSync as readFileSync6, renameSync as renameSync4, statSync as statSync6, writeFileSync as writeFileSync4 } from "node:fs";
import { spawn as spawn2 } from "node:child_process";
import { homedir as homedir3 } from "node:os";
import { dirname as dirname5, isAbsolute as isAbsolute4, join as join8 } from "node:path";

// src/host/layerfs/cli.ts
import { AsyncLocalStorage as AsyncLocalStorage2 } from "node:async_hooks";
import { spawn } from "node:child_process";
import { existsSync as existsSync4 } from "node:fs";
import { isAbsolute as isAbsolute2, join as join4 } from "node:path";
import { StringDecoder } from "node:string_decoder";

// src/host/layerfs/tracing.ts
import { AsyncLocalStorage } from "node:async_hooks";
import { randomUUID } from "node:crypto";
import { chmodSync, existsSync as existsSync3, lstatSync, mkdirSync as mkdirSync2, readFileSync as readFileSync3, readlinkSync, realpathSync, renameSync as renameSync2, statSync as statSync3, writeFileSync as writeFileSync2 } from "node:fs";
import { homedir as homedir2, tmpdir } from "node:os";
import { basename as basename2, dirname as dirname2, join as join3, resolve } from "node:path";

// src/shared/logs.ts
var LOGS_EVENT = "logs";
var TAG_MAX = 128;
function receiptOfTag(tag) {
  const at = tag?.lastIndexOf(":") ?? -1;
  if (!tag || at <= 0 || at === tag.length - 1) return void 0;
  return tag.slice(at + 1);
}
function stepOfTag(tag) {
  const at = tag?.lastIndexOf(":") ?? -1;
  if (!tag || at <= 0 || at === tag.length - 1) return void 0;
  return tag.slice(0, at);
}
function parseDshCaller(caller) {
  if (!caller?.startsWith("dsh_")) return void 0;
  const body = caller.slice(4);
  if (!body) return void 0;
  const marker = "_agent_";
  const at = body.indexOf(marker);
  if (at < 0) return { root: body, sessionId: body };
  const root = body.slice(0, at), subagent = body.slice(at + marker.length);
  return root && subagent ? { root, sessionId: subagent, subagent } : void 0;
}
function callerMatches(caller, by) {
  if (!caller || !by) return false;
  for (const raw of by.split(",")) {
    const entry = raw.trim();
    if (!entry) continue;
    if (entry.endsWith("_")) {
      if (caller.startsWith(entry) || caller === entry.slice(0, -1)) return true;
    } else if (caller === entry) return true;
  }
  return false;
}
var OUTPUT_MAX = 64 * 1024;
function operationOf(argv) {
  return `${argv[0] ?? ""}.${(argv[1] ?? "").replaceAll("-", "_")}`;
}
var writeCalls = /* @__PURE__ */ new Set();
function writeClassOf(calls) {
  return new Set(calls.filter((c) => c.form?.writes === true).map((c) => `${c.family}.${c.call}`));
}
function setWriteClass(calls) {
  writeCalls = calls instanceof Set ? calls : writeClassOf(calls);
}
function writesCall(argv) {
  return writeCalls.has(operationOf(argv));
}
function isWrite(call) {
  return call.writes === true;
}
function isBackground(line) {
  if (line.outcome !== "ok" || isWrite(line)) return false;
  if (line.caller === "dsh-admin") return true;
  return !!line.caller?.startsWith("dsh_") && (!line.tag || line.tag.startsWith("host."));
}

// src/host/layerfs/call-words.ts
function renderCall(argv, inputBytes, bools) {
  const SWITCHES = ["--json", "--progress", "--events", "--text", "-h", "--help"];
  const BOOLS = ["allow-missing", "discard", "force", "include-attribution", "include-encoding", "include-storage", "paths-only", "quick", "write-test", ...(bools ?? []).map((name5) => name5.replaceAll("_", "-"))];
  const SECRET = ["message", "old", "new", "password", "url", "command", "key"];
  const table = !!bools && bools.length > 0;
  const size = (value) => `<${Buffer.byteLength(value, "utf8")} bytes>`;
  const cut2 = (value) => {
    const chars = Array.from(value);
    return chars.length > 200 ? `${chars.slice(0, 200).join("")}\u2026` : value;
  };
  const family = String(argv[0] ?? ""), call = String(argv[1] ?? "").replaceAll("_", "-");
  const positionals = [], options = [];
  let rest = false;
  for (let at = 2; at < argv.length; at++) {
    const word3 = String(argv[at]);
    if (rest || word3 === "-" || !word3.startsWith("-")) {
      positionals.push(word3);
      continue;
    }
    if (word3 === "--") {
      rest = true;
      continue;
    }
    if (SWITCHES.includes(word3)) continue;
    let name5, value, explicit = false;
    if (word3 === "-m") name5 = "message";
    else if (word3.startsWith("--")) {
      const equal = word3.indexOf("=");
      name5 = equal < 0 ? word3.slice(2) : word3.slice(2, equal);
      if (equal >= 0) {
        value = word3.slice(equal + 1);
        explicit = true;
      }
    } else {
      options.push(cut2(word3));
      continue;
    }
    name5 = name5.replaceAll("_", "-");
    if (value === void 0) {
      if (BOOLS.includes(name5) || at + 1 >= argv.length || String(argv[at + 1]).startsWith("--") && !table && !SECRET.includes(name5)) {
        options.push(`--${name5}`);
        continue;
      }
      value = String(argv[++at]);
    }
    if ((explicit || BOOLS.includes(name5)) && (value === "true" || value === "false")) {
      if (value === "true") options.push(`--${name5}`);
      continue;
    }
    options.push(`--${name5}`, SECRET.includes(name5) ? size(value) : cut2(value));
  }
  const secretAt = family === "workspace" && call === "exec" || (family === "store" || family === "backup") && call === "connect" ? 1 : -1;
  const words = positionals.map((word3, index) => index === secretAt ? size(word3) : cut2(word3));
  if (typeof inputBytes === "number" && inputBytes >= 0) words.push(`<${inputBytes} bytes>`);
  return [family, call, ...words, ...options];
}
function savedFields(argv, result) {
  const out = {};
  if (!result || typeof result !== "object" || Array.isArray(result)) return out;
  const id = typeof result.commit === "string" && /^[a-f0-9]{66}$/.test(result.commit) ? result.commit : void 0;
  if (!id) return out;
  const operation = `${argv[0] ?? ""}.${String(argv[1] ?? "").replaceAll("-", "_")}`;
  const unchanged = result.unchanged === true;
  const saves = ["file.write", "file.edit", "file.apply", "file.rm", "file.mkdir", "file.mv", "file.cp", "workspace.commit"];
  if (saves.includes(operation)) return { kind: unchanged ? "UpToDate" : "Committed", commit: id };
  if (operation === "branch.fork") return { kind: "Forked", commit: id };
  if (operation === "branch.merge") return { kind: unchanged ? "UpToDate" : "Merged", commit: id };
  if (operation === "branch.publish") return { kind: unchanged ? "UpToDate" : "Added", layer: id };
  return out;
}
function makeReceipt(step, random) {
  const fallback = random.slice(0, 32) || "0";
  if (!step) return { id: fallback };
  const prefix = `${step}:`;
  const room = 128 - Buffer.byteLength(prefix, "utf8");
  if (room < 8) return { id: fallback };
  const id = random.slice(0, Math.max(0, Math.min(random.length, room))) || fallback;
  const tag = `${prefix}${id}`;
  return Buffer.byteLength(tag, "utf8") <= 128 && !/[\u0000-\u001f\u007f]/.test(tag) ? { id, tag } : { id: fallback };
}
function loggable(argv) {
  if (!(argv.length >= 2 && /^[a-z][a-z_]*$/.test(argv[0] ?? "") && /^[a-z][a-z_-]*$/.test(argv[1] ?? ""))) return false;
  if (argv[0] === "help" || argv[0] === "logs") return false;
  if (argv[0] === "home" && ["log", "clear-log", "clear_log"].includes(argv[1] ?? "")) return false;
  if (argv[0] === "machine" && ["stats", "log"].includes(argv[1] ?? "")) return false;
  return !((argv[0] === "sandbox" || argv[0] === "machine") && argv[1] === "files");
}

// src/host/layerfs/call-output.ts
import { createHash } from "node:crypto";
import * as fs from "node:fs";
import { join } from "node:path";
var OUTPUT_FILES = 2e3;
var OUTPUT_BYTES = 64 * 1024 * 1024;
var PRUNE_EVERY = 50;
function outputSink(max, keep2) {
  const chunks = [];
  let held = 0, total = 0;
  return {
    push(chunk) {
      const data = typeof chunk === "string" ? Buffer.from(chunk) : chunk;
      total += data.length;
      if (keep2 === "head") {
        if (held >= max) return;
        const part = Buffer.from(data.subarray(0, max - held));
        chunks.push(part);
        held += part.length;
        return;
      }
      chunks.push(Buffer.from(data));
      held += data.length;
      while (chunks.length > 1 && held - chunks[0].length >= max) held -= chunks.shift().length;
    },
    total: () => total,
    bytes() {
      const all = Buffer.concat(chunks);
      return keep2 === "head" ? all.subarray(0, max) : all.subarray(Math.max(0, all.length - max));
    }
  };
}
function outputRecord(o) {
  const head = (buffer) => {
    let at = buffer.length - 1, back = 0;
    while (at >= 0 && back < 3 && (buffer[at] & 192) === 128) {
      at--;
      back++;
    }
    if (at < 0) return buffer;
    const lead = buffer[at], need2 = lead >= 240 ? 4 : lead >= 224 ? 3 : lead >= 192 ? 2 : 1;
    return buffer.length - at < need2 ? buffer.subarray(0, at) : buffer;
  };
  const tail = (buffer) => {
    let at = 0;
    while (at < 3 && at < buffer.length && (buffer[at] & 192) === 128) at++;
    return buffer.subarray(at);
  };
  const out = head(o.stdout.bytes()), outTotal = o.stdout.total();
  const err = tail(o.stderr.bytes()), errTotal = o.stderr.total();
  const truncated = { ...out.length < outTotal ? { stdout: true } : {}, ...err.length < errTotal ? { stderr: true } : {} };
  const code = o.refusal && typeof o.refusal.error === "string" ? o.refusal.error : null;
  const refusal = o.exit === 125 && code !== null ? {
    code: code.slice(0, 64),
    ...typeof o.refusal.message === "string" ? { message: o.refusal.message } : {},
    ...typeof o.refusal.fix === "string" && o.refusal.fix ? { fix: o.refusal.fix } : {},
    ...o.refusal.detail !== void 0 && o.refusal.detail !== null ? { detail: o.refusal.detail } : {}
  } : void 0;
  return {
    tag: o.tag,
    ...o.exit !== void 0 ? { exit: o.exit } : {},
    ...out.length ? { stdout: out.toString("utf8") } : {},
    ...err.length ? { stderr: err.toString("utf8") } : {},
    bytes: { stdout: outTotal, stderr: errTotal },
    ...Object.keys(truncated).length ? { truncated } : {},
    ...refusal ? { refusal } : {}
  };
}
function outputName(hash, tag) {
  return `${hash("sha256").update(tag, "utf8").digest("hex").slice(0, 40)}.json`;
}
function writeOutput(fsm, dir, name5, record, bounds) {
  try {
    fsm.mkdirSync(dir, { recursive: true, mode: 448 });
    const path = `${dir}/${name5}`, tmp = `${path}.${process.pid}.${Math.random().toString(36).slice(2)}.tmp`;
    fsm.writeFileSync(tmp, JSON.stringify(record), { mode: 384 });
    try {
      fsm.renameSync(tmp, path);
    } catch (error) {
      try {
        fsm.unlinkSync(tmp);
      } catch {
      }
      throw error;
    }
    if (Math.random() * Math.max(1, bounds.every) < 1) {
      const files = [];
      for (const entry of fsm.readdirSync(dir)) {
        const file = `${dir}/${entry}`;
        try {
          const stat = fsm.statSync(file);
          if (entry.endsWith(".tmp")) {
            if (Date.now() - stat.mtimeMs > 6e4) fsm.unlinkSync(file);
            continue;
          }
          if (entry.endsWith(".json")) files.push({ path: file, size: stat.size, at: stat.mtimeMs });
        } catch {
        }
      }
      files.sort((a, b) => a.at - b.at);
      let count5 = files.length, bytes = files.reduce((sum, file) => sum + file.size, 0);
      for (const file of files) {
        if (count5 <= bounds.files && bytes <= bounds.bytes) break;
        try {
          fsm.unlinkSync(file.path);
        } catch {
        }
        count5--;
        bytes -= file.size;
      }
    }
    return true;
  } catch {
    return false;
  }
}
var DEFAULT_BOUNDS = { files: OUTPUT_FILES, bytes: OUTPUT_BYTES, every: PRUNE_EVERY };
var outputsDir = (state) => join(state, "trace", "outputs");
function validOutputTag(tag) {
  return typeof tag === "string" && !!tag && Buffer.byteLength(tag, "utf8") <= TAG_MAX && !/[\u0000-\u001f\u007f]/.test(tag);
}
function saveOutput(dir, record, bounds = DEFAULT_BOUNDS) {
  return validOutputTag(record.tag) && writeOutput(fs, dir, outputName(createHash, record.tag), record, bounds);
}
function hasOutput(dir, tag) {
  return validOutputTag(tag) && (fs.existsSync(join(dir, outputName(createHash, tag))) || fs.existsSync(`${rawBase(dir, tag)}.out`));
}
function readOutput(dir, tag) {
  try {
    const record = JSON.parse(fs.readFileSync(join(dir, outputName(createHash, tag)), "utf8"));
    if (record && typeof record === "object" && record.tag === tag && record.bytes && typeof record.bytes === "object") return record;
  } catch {
  }
  return readRaw(dir, tag) ?? { missing: true };
}
var RAW_DIR = "raw";
var RAW_SETTLE_MS = 5e3;
var RAW_BYTES = 256 * 1024 * 1024;
var rawBase = (dir, tag) => join(dir, RAW_DIR, tag.replace(/[^A-Za-z0-9._-]/g, "_"));
function readPart(path, max, keep2) {
  let fd;
  try {
    fd = fs.openSync(path, "r");
    const total = fs.fstatSync(fd).size, length = Math.min(total, max), buffer = Buffer.alloc(length);
    fs.readSync(fd, buffer, 0, length, keep2 === "head" ? 0 : total - length);
    return { bytes: buffer, total };
  } catch {
    return void 0;
  } finally {
    if (fd !== void 0) try {
      fs.closeSync(fd);
    } catch {
    }
  }
}
function readRaw(dir, tag, max = OUTPUT_MAX) {
  if (!validOutputTag(tag)) return void 0;
  const base = rawBase(dir, tag);
  const out = readPart(`${base}.out`, max, "head"), err = readPart(`${base}.err`, max, "tail");
  if (!out && !err) return void 0;
  let exit;
  try {
    const text8 = fs.readFileSync(`${base}.exit`, "utf8").trim();
    if (/^\d{1,3}$/.test(text8)) exit = Number(text8);
  } catch {
  }
  const sink = (part) => ({ push() {
  }, total: () => part?.total ?? 0, bytes: () => part?.bytes ?? Buffer.alloc(0) });
  let refusal;
  if (exit === 125 && err) for (const line of err.bytes.toString("utf8").trim().split("\n").reverse()) {
    try {
      const frame = JSON.parse(line);
      if (frame && typeof frame.error === "string") {
        refusal = frame;
        break;
      }
    } catch {
    }
  }
  return outputRecord({ tag, exit, stdout: sink(out), stderr: sink(err), refusal, max });
}
function compactRaw(dir, bounds = DEFAULT_BOUNDS, now = Date.now()) {
  const folder = join(dir, RAW_DIR);
  let entries2;
  try {
    entries2 = fs.readdirSync(folder);
  } catch {
    return 0;
  }
  const calls = /* @__PURE__ */ new Map();
  for (const entry of entries2) {
    if (/\.(po|pe)$/.test(entry)) {
      try {
        const path = join(folder, entry);
        if (now - fs.statSync(path).mtimeMs > 36e5) fs.unlinkSync(path);
      } catch {
      }
      continue;
    }
    const match = /^(.+)\.(out|err|exit|tag)$/.exec(entry);
    if (!match) continue;
    try {
      const path = join(folder, entry), stat = fs.statSync(path);
      const call = calls.get(match[1]) ?? { files: [] };
      call.files.push({ path, size: stat.size, at: stat.mtimeMs });
      if (match[2] === "exit") call.exitAt = stat.mtimeMs;
      calls.set(match[1], call);
    } catch {
    }
  }
  let compacted = 0;
  const remove = (call) => {
    for (const file of call.files) try {
      fs.unlinkSync(file.path);
    } catch {
    }
  };
  for (const [safe, call] of [...calls]) {
    if (call.exitAt === void 0 || now - call.exitAt < RAW_SETTLE_MS) continue;
    const tag = rawTag(dir, safe);
    const record = tag ? readRaw(dir, tag) : void 0;
    if (record && tag) {
      if (saveOutput(dir, record, bounds)) compacted++;
    }
    remove(call);
    calls.delete(safe);
  }
  const live = [...calls.values()].map((call) => ({ call, at: Math.min(...call.files.map((f) => f.at)), size: call.files.reduce((s, f) => s + f.size, 0) })).sort((a, b) => a.at - b.at);
  let bytes = live.reduce((s, c) => s + c.size, 0);
  for (const entry of live) {
    if (bytes <= RAW_BYTES) break;
    remove(entry.call);
    bytes -= entry.size;
  }
  return compacted;
}
function rawTag(dir, safe) {
  try {
    const tag = fs.readFileSync(join(dir, RAW_DIR, `${safe}.tag`), "utf8").trim();
    return validOutputTag(tag) ? tag : void 0;
  } catch {
    return void 0;
  }
}
function clearOutputs(dir) {
  let removed = 0;
  let entries2;
  try {
    entries2 = fs.readdirSync(dir);
  } catch {
    return 0;
  }
  for (const entry of entries2) {
    try {
      fs.rmSync(join(dir, entry), { force: true, recursive: true });
      if (entry.endsWith(".json")) removed++;
    } catch {
    }
  }
  return removed;
}

// src/shared/trajectory.ts
var PREVIEW_MAX = 300;
var DETAIL_MAX = 64 * 1024;
var TOOL_DESCRIPTION_MAX = 400;
var MAX_RECORDS = 1500;
var FIRST_PAGE_RECORDS = 400;
var FIRST_PAGE_BYTES = 250 * 1024;
var OLDER_PAGE_BYTES = FIRST_PAGE_BYTES;
var MAX_RECORD_BYTES = 64 * 1024;
var MAX_OPS = 1200;
var FIRST_PAGE_OPS = 400;
var MAX_RECORD_OPS = 64;
function receiptAggregateLines(meta) {
  if (!meta || !Number.isFinite(meta.readsTotal) || meta.readsTotal < 1) return [];
  const rows = Object.entries(meta.reads ?? {}).filter(([, read]) => read && Number.isFinite(read.count) && read.count > 0).sort((a, b) => b[1].count - a[1].count || a[0].localeCompare(b[0]));
  const total = rows.reduce((sum, [, read]) => sum + read.count, 0);
  if (total < 1) return [];
  return [
    `polled ${total.toLocaleString("en-US")} times across ${rows.length} read-only operation${rows.length === 1 ? "" : "s"}`,
    ...rows.slice(0, 6).map(([operation, read]) => `${operation.replaceAll(".", " ")}: ${read.count.toLocaleString("en-US")}${read.lastOutcome === "success" ? "" : ` (last ${read.lastOutcome})`}`)
  ];
}
var RECEIPT_META_FIELD = "receipts";
function normalizeKind(kind) {
  const normalized = kind.trim().replace(/([a-z0-9])([A-Z])/g, "$1-$2").replace(/[\s_]+/g, "-").replace(/-+/g, "-").toLowerCase();
  return normalized === "uptodate" ? "up-to-date" : normalized === "nochanges" ? "no-changes" : normalized;
}
var KIND_FAMILIES = {
  committed: "created",
  added: "created",
  merged: "created",
  "up-to-date": "unchanged",
  "no-changes": "unchanged",
  unchanged: "unchanged",
  forked: "forked"
};
function kindFamily(kind) {
  return kind ? KIND_FAMILIES[normalizeKind(kind)] : void 0;
}
var KIND_WORDS = {
  committed: "Committed",
  added: "Added",
  merged: "Merged",
  forked: "Forked",
  "up-to-date": "UpToDate",
  "no-changes": "NoChanges",
  unchanged: "Unchanged"
};
function displayKind(kind) {
  const raw = kind.trim();
  return raw ? KIND_WORDS[normalizeKind(raw)] ?? raw : raw;
}
function versionEffect(kind, fastForward) {
  const normalized = normalizeKind(kind);
  if (normalized === "committed" || normalized === "added") return "created";
  if (normalized === "up-to-date" || normalized === "no-changes" || normalized === "unchanged") return "unchanged";
  if (normalized === "forked") return "referenced";
  if (normalized === "merged") return fastForward === false ? "created" : "referenced";
  return void 0;
}

// src/host/folder.ts
import { createHash as createHash2 } from "node:crypto";
import { existsSync as existsSync2, mkdirSync, readFileSync as readFileSync2, renameSync, statSync as statSync2, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { basename, dirname, isAbsolute, join as join2 } from "node:path";
var LAYOUT = 4;
var abs = (v) => typeof v === "string" && v && isAbsolute(v) ? v : void 0;
var sha = (s) => createHash2("sha256").update(s).digest("hex");
var readJson = (path) => {
  try {
    return JSON.parse(readFileSync2(path, "utf8"));
  } catch {
    return void 0;
  }
};
function writeJson(path, value) {
  mkdirSync(dirname(path), { recursive: true });
  const tmp = `${path}.${process.pid}.tmp`;
  writeFileSync(tmp, `${JSON.stringify(value, null, 2)}
`, { mode: 384 });
  renameSync(tmp, path);
}
var dshHomeOf = (env = process.env) => env.DSH_HOME ?? join2(homedir(), ".dsh");
var pointerPath = (dshHome) => join2(dshHome, "layerfs.json");
var dshRecordPath = (state) => join2(state, "dsh.json");
var readDshRecord = (state) => {
  const r = readJson(dshRecordPath(state));
  return r && typeof r.owner === "string" && typeof r.install === "string" ? r : void 0;
};
function resolveFolder(config = {}, env = process.env) {
  const dshHome = dshHomeOf(env);
  const pointer = pointerPath(dshHome);
  let folder, folderSource;
  const pointed = abs(readJson(pointer)?.folder);
  if (abs(config.folder)) {
    folder = abs(config.folder);
    folderSource = "config";
  } else if (abs(env.DSH_LAYERFS_FOLDER)) {
    folder = abs(env.DSH_LAYERFS_FOLDER);
    folderSource = "env";
  } else if (abs(env.LAYERFS_ROOT)) {
    folder = abs(env.LAYERFS_ROOT);
    folderSource = "env";
  } else if (pointed) {
    folder = pointed;
    folderSource = "pointer";
  } else {
    folder = join2(homedir(), ".layerfs");
    folderSource = "default";
  }
  const home = homeIn(folder);
  const explicit = abs(config.state) ?? abs(env.DSH_LAYERFS_STATE);
  let state = explicit ?? join2(folder, "dsh");
  let stateTaken = null;
  const owned = readDshRecord(state);
  if (!explicit && owned && owned.owner !== dshHome) {
    stateTaken = state;
    state = join2(folder, `dsh-${sha(dshHome).slice(0, 8)}`);
  }
  let record = readDshRecord(state);
  if (!record) {
    record = { version: 1, owner: dshHome, install: sha(state), layout: LAYOUT };
    writeJson(dshRecordPath(state), record);
  }
  return { folder, folderSource, home, state, stateTaken, install: record.install, pointer };
}
var homeIn = (root) => existsSync2(join2(root, "layerfs.json")) ? root : join2(root, "home");
var rootOf = (home) => !existsSync2(join2(home, "layerfs.json")) && basename(home) === "home" ? dirname(home) : home;
function checkFolder(path) {
  if (typeof path !== "string" || !isAbsolute(path) || path.includes("\0")) throw Object.assign(new Error("Choose a folder, written as an absolute path."), { code: "InvalidInput" });
  if (existsSync2(path) && !statSync2(path).isDirectory()) throw Object.assign(new Error(`${path} is not a folder.`), { code: "InvalidInput" });
  return path;
}

// src/host/layerfs/caller.ts
var ADMIN_CALLER = "dsh-admin";
var CALLER_MAX = 255;
function callerPart(id) {
  return Array.from(id, (c) => /^[A-Za-z0-9.-]$/.test(c) ? c : "-").join("");
}
function callerFor(identity, rootId) {
  if (identity && typeof identity === "object" && typeof identity.caller === "string" && identity.caller) return identity.caller;
  const id = typeof identity === "string" ? identity : identity && typeof identity.sessionId === "string" ? identity.sessionId : "";
  if (!id) return ADMIN_CALLER;
  const root = typeof rootId === "string" && rootId ? rootId : identity && typeof identity === "object" && typeof identity.rootId === "string" && identity.rootId ? identity.rootId : id;
  const session = callerPart(id), parent = callerPart(root);
  if (parent === session) return `dsh_${parent.slice(0, CALLER_MAX - 4)}`;
  const marker = "_agent_";
  const tail = `${parent}${marker}${session}`;
  if (tail.length <= CALLER_MAX - 4) return `dsh_${tail}`;
  const subKeep = Math.min(session.length, 120);
  const rootKeep = Math.max(1, CALLER_MAX - 4 - marker.length - subKeep);
  return `dsh_${parent.slice(0, rootKeep)}${marker}${session.slice(0, subKeep)}`;
}

// src/host/layerfs/tracing.ts
var context = new AsyncLocalStorage();
var withTraceContext = (value, run) => context.run(value, run);
var currentTrace = () => context.getStore();
var withoutTraceContext = (run) => context.exit(run);
var CHECKPOINT_OPERATIONS = ["file.write", "file.edit", "file.apply", "file.rm", "file.mkdir", "file.mv", "file.cp", "workspace.commit", "branch.fork", "branch.merge", "branch.publish"];
function savedVersions(operation, result) {
  const allowed = CHECKPOINT_OPERATIONS;
  if (!allowed.includes(operation) || !result || typeof result !== "object") return [];
  const id = result.commit;
  if (typeof id !== "string" || !/^[a-f0-9]{66}$/.test(id)) return [];
  const unchanged = result.unchanged === true;
  if (operation === "branch.publish") return [{ kind: "Layer", id, effect: unchanged ? "unchanged" : "created" }];
  if (operation === "branch.fork") return [{ kind: "Commit", id, effect: "referenced" }];
  if (operation === "branch.merge") return [{ kind: "Commit", id, effect: unchanged || result.fast_forward === true ? "referenced" : "created" }];
  return [{ kind: "Commit", id, effect: unchanged ? "unchanged" : "created" }];
}
function lineVersions(line, fastForward) {
  const allowed = CHECKPOINT_OPERATIONS;
  if (!allowed.includes(operationOf(line.argv))) return [];
  const effect = line.kind ? versionEffect(line.kind, fastForward) : void 0;
  const hex = (value) => typeof value === "string" && /^[a-f0-9]{66}$/.test(value);
  if (!effect) return [];
  if (hex(line.commit)) return [{ kind: "Commit", id: line.commit, effect }];
  if (hex(line.layer)) return [{ kind: "Layer", id: line.layer, effect }];
  return [];
}
var portable = (identity, id, project) => ({
  id,
  origin: identity.origin === "tool" ? "tool" : "host",
  sessionId: identity.sessionId,
  project,
  ...Number.isInteger(identity.turn) ? { turn: identity.turn } : {},
  ...typeof identity.toolCallId === "string" ? { toolCallId: identity.toolCallId } : {},
  ...typeof identity.caller === "string" ? { caller: identity.caller } : { caller: callerFor(identity) }
});
var RECEIPT_ARGV_WORDS = 32;
var RECEIPT_ARGV_BYTES = 1024;
var LOCAL_OPTIONS = ["from", "source", "dir", "path", "file", "out", "output", "cwd", "root"];
var LOCAL_PATH = "<local path>";
var localRoots;
function isLocalPath(word3) {
  if (word3.startsWith("~/") || word3.startsWith("file://")) return true;
  if (!word3.startsWith("/")) return false;
  localRoots ??= [...new Set([homedir2(), tmpdir(), (() => {
    try {
      return realpathSync(tmpdir());
    } catch {
      return tmpdir();
    }
  })(), "/private/", "/tmp/", "/var/folders/", "/Users/", "/home/", "/Volumes/", "/root/"].filter((root) => root && root !== "/").map((root) => root.endsWith("/") ? root : `${root}/`))];
  return localRoots.some((root) => word3.startsWith(root) || `${word3}/` === root);
}
function portableArgv(words) {
  const kept2 = words.slice(0, RECEIPT_ARGV_WORDS).map((raw, index, all) => {
    const word3 = String(raw);
    if (index < 2 || /^<\d+ bytes>$/.test(word3)) return word3;
    const option2 = index > 2 && all[index - 1].startsWith("--") && !word3.startsWith("--") ? all[index - 1].slice(2) : void 0;
    const source = all[0] === "project" && (all[1] === "init" || all[1] === "import") && index === 3 && !word3.startsWith("--");
    return option2 && LOCAL_OPTIONS.includes(option2) || source || isLocalPath(word3) ? LOCAL_PATH : word3;
  });
  if (words.length > RECEIPT_ARGV_WORDS) kept2.push(`<${words.length - RECEIPT_ARGV_WORDS} more>`);
  return Buffer.byteLength(JSON.stringify(kept2), "utf8") <= RECEIPT_ARGV_BYTES ? kept2 : kept2.map((word3, index) => index < 2 || Array.from(word3).length <= 40 ? word3 : `${Array.from(word3).slice(0, 40).join("")}\u2026`);
}
var shortText = (value) => typeof value === "string" && value && value.length <= 64 ? value : void 0;
function execFacts(operation, exit, execId) {
  if (operation !== "workspace.exec") return {};
  return {
    ...exit === null || typeof exit === "number" && Number.isInteger(exit) ? { exit } : {},
    ...shortText(execId) ? { execId } : {}
  };
}
function exitOfOutput(output2, answered = false) {
  if (!output2 || "missing" in output2) return void 0;
  if (typeof output2.stdout === "string") {
    const last = output2.stdout.trimEnd().split("\n").at(-1);
    let result;
    try {
      result = JSON.parse(last ?? "");
    } catch {
    }
    if (result && typeof result === "object" && !Array.isArray(result)) {
      const code = result.exit_code;
      return Number.isInteger(code) ? code : void 0;
    }
  }
  return answered && Number.isInteger(output2.exit) && (output2.exit !== 125 || !output2.refusal) ? output2.exit : void 0;
}
function fastForwardOfOutput(output2) {
  if (!output2 || "missing" in output2 || typeof output2.stdout !== "string") return void 0;
  if (!output2.truncated?.stdout) {
    try {
      const value = JSON.parse(output2.stdout)?.fast_forward;
      return typeof value === "boolean" ? value : void 0;
    } catch {
      return void 0;
    }
  }
  const match = /^\s*\{[^{}]*?"fast_forward"\s*:\s*(true|false)/.exec(output2.stdout.slice(0, 4096));
  return match ? match[1] === "true" : void 0;
}
function receiptFromLine(line, identity, id, exit, fastForward) {
  const operation = operationOf(line.argv);
  const logged2 = typeof line.project === "string" && line.project ? line.project : void 0;
  const targetKnown = operation !== "workspace.commit" || !!logged2 || !!identity.workspace && line.argv[2] === identity.workspace;
  const project = !targetKnown ? "" : logged2 ?? (["file", "branch"].includes(line.argv[0]) && line.argv[2] ? line.argv[2] : identity.project);
  const outcome2 = line.outcome === "ok" ? "success" : line.outcome === "Unknown" ? "unknown" : "refusal";
  const allowed = CHECKPOINT_OPERATIONS;
  const captureGap = !targetKnown ? "target-workspace-unconfirmed" : outcome2 === "success" && allowed.includes(operation) && !line.kind ? "structured-result-unavailable" : void 0;
  const code = line.outcome === "ok" ? void 0 : shortText(line.outcome), rawKind = shortText(line.kind), kind = rawKind ? displayKind(rawKind) : void 0;
  return {
    ...portable(identity, id, project),
    operation,
    outcome: outcome2,
    ...line.caller ? { caller: line.caller } : {},
    versions: outcome2 === "success" && targetKnown && !identity.internal ? lineVersions(line, fastForward ?? line.fast_forward) : [],
    ...captureGap ? { captureGap } : {},
    at: line.at,
    ms: line.ms,
    argv: portableArgv(line.argv),
    ...line.tag ? { tag: line.tag } : {},
    ...code ? { code } : {},
    ...kind ? { kind } : {},
    ...shortText(line.workspace) ? { workspace: line.workspace } : {},
    ...execFacts(operation, exit ?? line.exit_code)
  };
}
var RECEIPT_CAP = 5e3;
var RECEIPT_META = "receipts";
function emptyReceiptMeta(cap = RECEIPT_CAP) {
  return { version: 1, reads: {}, readsTotal: 0, dropped: 0, cap, truncated: false };
}
var isRecord = (value) => !!value && typeof value === "object" && !Array.isArray(value);
var isCount = (value) => typeof value === "number" && Number.isFinite(value) && value >= 0;
var outcomeOf = (value) => value === "refusal" || value === "unknown" ? value : "success";
function normalizeMeta(raw, cap) {
  const meta = emptyReceiptMeta(cap);
  if (!isRecord(raw)) return meta;
  if (isCount(raw.cap) && raw.cap > 0) meta.cap = Math.trunc(raw.cap);
  if (isCount(raw.dropped)) meta.dropped = Math.trunc(raw.dropped);
  meta.truncated = raw.truncated === true || meta.dropped > 0;
  if (Number.isFinite(raw.firstAt)) meta.firstAt = raw.firstAt;
  if (Number.isFinite(raw.lastAt)) meta.lastAt = raw.lastAt;
  if (isRecord(raw.reads)) {
    for (const [operation, value] of Object.entries(raw.reads)) {
      if (!operation || !isRecord(value) || !isCount(value.count) || value.count < 1) continue;
      meta.reads[operation] = {
        count: Math.trunc(value.count),
        lastAt: Number.isFinite(value.lastAt) ? value.lastAt : 0,
        lastOutcome: outcomeOf(value.lastOutcome)
      };
      meta.readsTotal += Math.trunc(value.count);
    }
  }
  return meta;
}
function noteRead(meta, read, options = {}) {
  if (!read.operation) return;
  const outcome2 = read.outcome ?? "success";
  const counted = options.count ?? outcome2 === "success";
  const at = Number.isFinite(read.at) ? read.at : 0;
  const current = meta.reads[read.operation];
  if (!current && !counted) return;
  if (!current) meta.reads[read.operation] = { count: 1, lastAt: at, lastOutcome: outcome2 };
  else {
    if (counted) current.count++;
    if (at >= current.lastAt) {
      current.lastAt = at;
      current.lastOutcome = outcome2;
    }
  }
  if (counted) {
    meta.readsTotal++;
    if (meta.firstAt === void 0 || at < meta.firstAt) meta.firstAt = at;
  }
  if (meta.lastAt === void 0 || at >= meta.lastAt) meta.lastAt = at;
}
function foldRead(meta, read, options = {}) {
  const next = normalizeMeta(meta, options.cap ?? RECEIPT_CAP);
  noteRead(next, read, options);
  return next;
}
function withReceiptMeta(rows, meta) {
  if (meta && typeof meta === "object") Object.defineProperty(rows, RECEIPT_META_FIELD, { value: meta, enumerable: false, configurable: true });
  return rows;
}
var HISTORY_OPERATIONS = /* @__PURE__ */ new Set([
  "file.write",
  "file.edit",
  "file.apply",
  "file.rm",
  "file.mkdir",
  "file.mv",
  "file.cp",
  "workspace.commit",
  "branch.fork",
  "branch.merge",
  "branch.publish",
  "branch.remove",
  "sandbox.create",
  "sandbox.remove",
  "project.init",
  "project.import"
]);
function historyOperation(operation) {
  if (HISTORY_OPERATIONS.has(operation)) return true;
  return operation.startsWith("store.") && operation !== "store.get";
}
function readOnlyOperation(operation, argv) {
  const words = argv && argv.length >= 2 ? argv : operation.split(".");
  return !writesCall(words);
}
function receiptDisposition(receipt, producer) {
  if (producer === "tool") return "keep";
  if (receipt.outcome !== "success") return "keep";
  if (Array.isArray(receipt.versions) && receipt.versions.length > 0) return "keep";
  if (historyOperation(receipt.operation)) return "keep";
  return readOnlyOperation(receipt.operation, receipt.argv) ? "aggregate" : "keep";
}
async function traceInvocation(operation, run, targetProject, targetWorkspace, describe) {
  const trace = context.getStore();
  if (!trace) return run(void 0);
  const step = trace.hostKind ? `host.${trace.hostKind}` : trace.toolCallId;
  const { id, tag } = makeReceipt(step, randomUUID().replaceAll("-", ""));
  const at = Date.now(), started = performance.now();
  let result, error;
  try {
    result = await run(tag);
    return result;
  } catch (e) {
    error = e;
    throw e;
  } finally {
    const targetKnown = operation !== "workspace.commit" || !!trace.workspace && targetWorkspace === trace.workspace;
    let words, call;
    try {
      call = describe?.();
      if (call) words = renderCall(call.argv, call.input === void 0 || call.input === null ? null : Buffer.byteLength(call.input), call.bools);
    } catch {
    }
    const code = error ? shortText(error.code) ?? "Failed" : void 0;
    const rawKind = error ? void 0 : savedFields(words ?? operation.split("."), result).kind ?? shortText(result?.kind);
    const kind = rawKind ? displayKind(rawKind) : void 0;
    const receipt = {
      ...portable(trace, id, !targetKnown ? "" : targetProject ?? trace.project),
      operation,
      outcome: error ? error.transport === "refusal" ? "refusal" : "unknown" : "success",
      versions: error || trace.internal || !targetKnown ? [] : savedVersions(operation, result),
      ...!targetKnown ? { captureGap: "target-workspace-unconfirmed" } : {},
      at: Number.isFinite(call?.at) ? call.at : at,
      ms: Number.isFinite(call?.ms) ? call.ms : Math.max(0, Math.round(performance.now() - started)),
      ...words ? { argv: portableArgv(words) } : {},
      ...tag ? { tag } : {},
      ...code ? { code } : {},
      ...kind ? { kind } : {},
      ...execFacts(operation, error ? void 0 : result?.exit_code, error ? void 0 : result?.exec)
    };
    const aggregate = trace.aggregate;
    if (receiptDisposition(receipt, "host") === "aggregate") {
      if (aggregate) {
        try {
          await aggregate(receipt);
        } catch (aggregateError) {
          trace.onError?.(aggregateError);
        }
      }
    } else {
      if (receipt.outcome !== "success" && readOnlyOperation(receipt.operation, receipt.argv)) {
        if (aggregate) {
          try {
            await aggregate(receipt);
          } catch (aggregateError) {
            trace.onError?.(aggregateError);
          }
        }
      }
      try {
        await trace.record(receipt);
      } catch (recordError) {
        trace.onError?.(recordError);
      }
    }
  }
}
function mergeInvocations(local, incoming) {
  const out = Array.isArray(local) ? local.filter((row) => row && typeof row === "object") : [];
  const index = /* @__PURE__ */ new Map();
  out.forEach((row, at) => {
    if (typeof row.id === "string") index.set(row.id, at);
  });
  for (const row of Array.isArray(incoming) ? incoming : []) {
    if (!row || typeof row !== "object" || typeof row.id !== "string") continue;
    const at = index.get(row.id);
    if (at === void 0) {
      index.set(row.id, out.length);
      out.push({ ...row, imported: true });
    } else out[at] = { ...out[at], ...row };
  }
  return out;
}
function managedCli(options) {
  const file = join3(options.root, "bin", "layerfs");
  const pinned = canonicalPath(options.cli);
  const samePath = canonicalPath(file) === pinned;
  const sameInode = existsSync3(options.cli) && existsSync3(file) && (() => {
    const source = statSync3(options.cli), destination = statSync3(file);
    return source.dev === destination.dev && source.ino === destination.ino;
  })();
  if (samePath || sameInode) throw new Error("Managed CLI self-reference: select the installed LayerFS binary instead of the managed CLI entry point");
  const outputs = options.outputs ?? null;
  mkdirSync2(join3(options.root, "bin"), { recursive: true });
  if (outputs) mkdirSync2(outputs, { recursive: true, mode: 448 });
  if (options.broker) mkdirSync2(options.broker, { recursive: true, mode: 448 });
  writeIfChanged(file, nativeWrapper({ cli: options.cli, home: options.home, cacheHome: options.cacheHome ?? null, raw: outputs ? join3(outputs, RAW_DIR) : null, broker: options.broker ?? null }));
  chmodSync(file, 448);
  return file;
}
function writeIfChanged(path, text8) {
  if (existsSync3(path) && readFileSync3(path, "utf8") === text8) return;
  const tmp = `${path}.${process.pid}.tmp`;
  writeFileSync2(tmp, text8, { mode: 448 });
  renameSync2(tmp, path);
}
function nativeWrapper(o) {
  return [
    "#!/bin/bash",
    "# dsh-layerfs managed LayerFS CLI. Generated; do not edit.",
    "umask 077",
    `export LAYERFS_ROOT=${shellQuote(rootOf(o.home))}`,
    ...o.cacheHome ? [`export XDG_CACHE_HOME=${shellQuote(o.cacheHome)}`] : [],
    "unset LAYERFS_AUTHOR LAYERFS_LOGS_TAG LAYERFS_BUNDLE LAYERFS_BUILD LAYERFS_DAEMON",
    `cli=${shellQuote(o.cli)}`,
    `raw=${shellQuote(o.raw ?? "")}`,
    // The caller (caller.ts), set before any exec: the session's, else dsh-admin.
    "caller=${DSH_LAYERFS_CALLER-}",
    `[ -n "$caller" ] || caller=${ADMIN_CALLER}`,
    "[ ${#caller} -le 255 ] || caller=dsh-admin",
    'export LAYERFS_CALLER="$caller"',
    `case "\${1-}" in ''|-*|help|logs) exec "$cli" "$@" ;; esac`,
    `case "\${2-}" in ''|-*) exec "$cli" "$@" ;; esac`,
    '[[ $1 =~ ^[a-z][a-z_]*$ && $2 =~ ^[a-z][a-z_-]*$ ]] || exec "$cli" "$@"',
    "step=${DSH_LAYERFS_TAG-}",
    '[ -n "$step" ] || exec "$cli" "$@"',
    `case "$step" in *[$'\\r\\n']*) exec "$cli" "$@" ;; esac`,
    "id=$(LC_ALL=C od -An -N16 -tx1 /dev/urandom 2>/dev/null); id=${id//[^0-9a-f]/}",
    'room=$((128 - ${#step} - 1)); [ "$room" -gt 32 ] && room=32',
    '[ "$room" -ge 8 ] && [ ${#id} -ge 8 ] || exec "$cli" "$@"',
    'export LAYERFS_LOGS_TAG="$step:${id:0:$room}"',
    `broker=${shellQuote(o.broker ?? "")}`,
    'if [ -n "$broker" ] && [ -d "$broker" ] && { [ "$1 $2" = "sandbox create" ] || [ "$1 $2" = "sandbox remove" ] || [ "$1 $2" = "workspace mount" ]; }; then',
    '  req="$broker/${LAYERFS_LOGS_TAG//[^A-Za-z0-9._-]/_}"',
    `  if printf '%s\\0' "$@" > "$req.args" && printf '%s' "$LAYERFS_LOGS_TAG" > "$req.tag" && printf '%s' "$caller" > "$req.caller" && : > "$req.ready"; then`,
    '    n=0; while [ ! -e "$req.taken" ] && [ "$n" -lt 50 ]; do sleep 0.1; n=$((n + 1)); done',
    '    if [ -e "$req.taken" ]; then',
    '      while [ ! -e "$req.code" ]; do sleep 0.2; done',
    '      code=$(cat "$req.code"); cat "$req.out" 2>/dev/null; cat "$req.err" >&2 2>/dev/null',
    `      if [ -n "$raw" ] && { [ -d "$raw" ] || mkdir -p "$raw" 2>/dev/null; }; then o="$raw/\${LAYERFS_LOGS_TAG//[^A-Za-z0-9._-]/_}"; { printf '%s\\n' "$LAYERFS_LOGS_TAG" > "$o.tag"; cp "$req.out" "$o.out"; cp "$req.err" "$o.err"; printf '%s\\n' "$code" > "$o.exit"; } 2>/dev/null; fi`,
    '      rm -f "$req".*',
    '      exit "$code"',
    "    fi",
    '    rm -f "$req".*',
    "  fi",
    "fi",
    '[ -n "$raw" ] || exec "$cli" "$@"',
    '[ -d "$raw" ] || mkdir -p "$raw" 2>/dev/null || exec "$cli" "$@"',
    'out="$raw/${LAYERFS_LOGS_TAG//[^A-Za-z0-9._-]/_}"',
    `printf '%s\\n' "$LAYERFS_LOGS_TAG" > "$out.tag" 2>/dev/null || exec "$cli" "$@"`,
    // Named pipes, not `>(…)`: DSH's command sandbox denies /dev/fd. The CLI runs in the
    // background with stdin given explicitly (an async command's stdin is /dev/null
    // otherwise), so signals can be forwarded to it.
    'mkfifo "$out.po" "$out.pe" 2>/dev/null || exec "$cli" "$@"',
    'tee "$out.out" < "$out.po" &',
    'tee "$out.err" < "$out.pe" >&2 &',
    '"$cli" "$@" <&0 > "$out.po" 2> "$out.pe" &',
    "pid=$!",
    'for s in INT TERM HUP; do trap "kill -$s $pid 2>/dev/null" $s; done',
    'while :; do wait "$pid"; code=$?; kill -0 "$pid" 2>/dev/null || break; done',
    "wait",
    'rm -f "$out.po" "$out.pe"',
    `printf '%s\\n' "$code" > "$out.exit" 2>/dev/null`,
    'if [ "$code" -gt 128 ] && [ "$code" -lt 160 ]; then trap - INT TERM HUP; kill -$((code - 128)) $$; fi',
    'exit "$code"',
    ""
  ].join("\n");
}
function canonicalPath(value, depth = 0) {
  if (depth > 40) throw new Error("The managed CLI path contains a symlink cycle");
  const path = resolve(value);
  try {
    return realpathSync(path);
  } catch (error) {
    if (error?.code !== "ENOENT") throw error;
    try {
      if (lstatSync(path).isSymbolicLink()) return canonicalPath(resolve(dirname2(path), readlinkSync(path)), depth + 1);
    } catch (linkError) {
      if (linkError?.code !== "ENOENT") throw linkError;
    }
    const parent = dirname2(path);
    return parent === path ? path : join3(canonicalPath(parent, depth + 1), basename2(path));
  }
}
function shellQuote(value) {
  return `'${value.replaceAll("'", "'\\''")}'`;
}

// src/host/layerfs/cli.ts
var CliError = class extends Error {
  code;
  detail;
  transport;
  fix;
  constructor(code, message, detail = null, transport = "refusal", fix = null) {
    super(message);
    this.name = "LayerFSError";
    this.code = code;
    this.detail = detail;
    this.transport = transport;
    this.fix = fix;
  }
};
function refusalOf(frame) {
  const r = frame;
  if (!r || typeof r !== "object" || typeof r.error !== "string" || typeof r.message !== "string") return null;
  const { error, message, fix, detail, ...extra } = r;
  const own2 = detail && typeof detail === "object" && !Array.isArray(detail) ? detail : null;
  const merged = Object.keys(extra).length ? { ...extra, ...own2 ?? (detail != null ? { detail } : {}) } : detail ?? null;
  return { error, message, fix: typeof fix === "string" && fix ? fix : null, detail: merged };
}
var fixOf = (error) => {
  const fix = error?.fix;
  return typeof fix === "string" && fix ? { fix } : {};
};
function progressOf(frame) {
  const p = frame;
  if (!p || typeof p !== "object" || typeof p.phase !== "string" || "error" in p) return null;
  const n = (v) => typeof v === "number" && Number.isFinite(v) ? v : typeof v === "bigint" ? Number(v) : 0;
  return { phase: p.phase, done: n(p.done), total: n(p.total), ...p.node !== void 0 ? { node: p.node } : {}, ...typeof p.exec === "string" ? { exec: p.exec } : {} };
}
var withValues = (entry) => Object.keys(entry?.form?.with ?? {});
var REQUIRED_CALLS = [
  "project.init",
  "project.list",
  "project.get",
  "project.export",
  "branch.fork",
  "branch.list",
  "commit.list",
  "commit.diff",
  "file.read",
  "file.list",
  "file.apply",
  "sandbox.create",
  "sandbox.list",
  "sandbox.get",
  "sandbox.remove",
  "workspace.mount",
  "workspace.commit",
  "workspace.status",
  "workspace.unmount",
  "workspace.exec",
  "workspace.cancel",
  "store.list",
  "store.get",
  "store.create",
  "home.get",
  "home.init",
  "home.log",
  "home.clear_log",
  "machine.list",
  "machine.get",
  // Not called here: its presence marks a CLI that finds its home in LAYERFS_ROOT
  // (layerfs f83bc8cd8b). An older CLI reads only LAYERFS_HOME and would fall back
  // to ~/.layerfs, the user's home, whatever this host names.
  "home.move"
];
var REQUIRED_WITH = { "home.get": ["platforms"] };
function parse(text8) {
  return JSON.parse(text8, function(_key, value, context2) {
    if (typeof value === "number" && Number.isInteger(value) && !Number.isSafeInteger(value)) {
      if (!context2?.source || !/^-?\d+$/.test(context2.source)) throw new Error("CLI integers require Node 24 JSON source support");
      return BigInt(context2.source);
    }
    return value;
  });
}
function plain(value) {
  return JSON.parse(JSON.stringify(value, (_k, v) => typeof v === "bigint" ? Number.isSafeInteger(Number(v)) ? Number(v) : String(v) : v));
}
function lines(onLine) {
  const decoder = new StringDecoder("utf8");
  let pending = "";
  const consume = (text8) => {
    pending += text8;
    let end;
    while ((end = pending.indexOf("\n")) >= 0) {
      const line = pending.slice(0, end);
      pending = pending.slice(end + 1);
      if (line.trim()) onLine(line);
    }
  };
  return {
    write: (chunk) => consume(decoder.write(chunk)),
    end: () => {
      consume(decoder.end());
      if (pending.trim()) onLine(pending);
      pending = "";
    }
  };
}
function stoppedOf(raw) {
  const r = refusalOf(raw);
  return r?.error === "Stopped" ? r : null;
}
function outcome(o) {
  if (o.error) throw new CliError("CliUnavailable", "The configured LayerFS CLI could not be started", null, "unavailable");
  if (o.signal || o.malformed) throw new CliError("Unknown", "LayerFS ended without a complete result; inspect state before another action", { signal: o.signal }, "transport-unknown");
  if (o.code === 0 && o.result !== void 0 && !o.refusal) return o.result;
  if (o.exec && !o.refusal && o.result?.exit_code === o.code) return o.result;
  const refusal = o.code === 125 ? refusalOf(o.refusal) : o.code === 130 ? stoppedOf(o.refusal) : null;
  if (refusal) throw new CliError(refusal.error, refusal.message, refusal.detail, "refusal", refusal.fix);
  if (o.code === 2) throw new CliError("CliIncompatible", "LayerFS rejected the command syntax; check the selected binary and capabilities", null, "usage-incompatible");
  throw new CliError("Unknown", "LayerFS returned no valid final result; inspect state before another action", { exit: o.code }, "transport-unknown");
}
var lanes = /* @__PURE__ */ new Map();
var longHolds = /* @__PURE__ */ new Map();
var holding = new AsyncLocalStorage2();
async function admit(key, limit, run, signal, queue, wait) {
  const outer = holding.getStore()?.filter((hold2) => hold2.live) ?? [];
  if (limit === 1 && outer.some((hold2) => hold2.key === key)) return run();
  signal?.throwIfAborted();
  let lane = lanes.get(key);
  if (queue && lane && lane.active >= limit && lane.waiting.length >= queue.most) throw queue.full();
  if (!lane) lanes.set(key, lane = { active: 0, waiting: [] });
  if (lane.active >= limit) {
    const current = lane;
    try {
      wait?.();
    } catch {
    }
    await new Promise((resolve6, reject) => {
      const abort = () => {
        const index = current.waiting.indexOf(wake);
        if (index < 0) return;
        current.waiting.splice(index, 1);
        reject(signal.reason);
      };
      const wake = () => {
        signal?.removeEventListener("abort", abort);
        resolve6();
      };
      current.waiting.push(wake);
      signal?.addEventListener("abort", abort, { once: true });
    });
  } else lane.active++;
  const hold = { key, live: true };
  try {
    return await (limit === 1 ? holding.run([...outer, hold], run) : run());
  } finally {
    hold.live = false;
    const next = lane.waiting.shift();
    if (next) next();
    else if (--lane.active === 0) lanes.delete(key);
  }
}
function storeOfCall(argv) {
  const [family, call] = argv;
  const at = argv.indexOf("--with");
  const stats = family === "store" && call === "get" && at >= 0 && String(argv[at + 1] ?? "").split(",").includes("stats");
  if (!(["file", "branch", "commit", "project"].includes(family) || stats)) return void 0;
  const dash = argv.indexOf("--");
  const first = dash >= 0 ? argv[dash + 1] : argv[2];
  if (!first || first.startsWith("--")) return void 0;
  return first.split("/")[0] || void 0;
}
var children = /* @__PURE__ */ new Set();
var KILL_GRACE_MS = 2e3;
var EXIT_GRACE_MS = 2e3;
var READ_TIMEOUT_MS = 12e4;
var PROBE_TIMEOUT_MS = 15e3;
var PROBES = /* @__PURE__ */ new Set(["machine.get", "machine.list", "machine.images"]);
var KEPT_READS = /* @__PURE__ */ new Map([
  ["store.get", 2e3],
  ["store.list", 2e3],
  ["project.get", 2e3],
  ["project.list", 2e3],
  ["branch.list", 2e3],
  ["machine.get", 2e3],
  ["machine.list", 5e3],
  ["machine.images", 5e3],
  ["home.get", 2e3],
  ["sandbox.get", 2e3],
  ["workspace.status", 2e3],
  // records layout 4: the project of each Workspace (pages read every Sandbox's at once)
  ["workspace.list", 5e3]
]);
var PAGE_KEEP_MS = 10 * 6e4;
var PAGE_KEPT_READS = /* @__PURE__ */ new Set([
  "store.get",
  "store.list",
  "project.get",
  "project.list",
  "project.stats",
  "branch.get",
  "branch.list",
  "commit.get",
  "commit.list",
  "machine.get",
  "machine.list",
  "machine.images",
  "home.get",
  "sandbox.list",
  "workspace.list"
]);
var pageReads = new AsyncLocalStorage2();
function pageRead(read) {
  return pageReads.run(true, read);
}
var ABORTABLE_READS = /* @__PURE__ */ new Set(["sandbox.get", "workspace.status"]);
var INSPECT_CALLS = /* @__PURE__ */ new Set(["machine.log", "sandbox.log", "sandbox.files", "machine.files", "machine.stats"]);
var INSPECT_LANE = { name: "inspect", limit: 2, queue: 4 };
var INSPECT_TIMEOUT_MS = 15e3;
function laneOf(argv) {
  const family = argv[0] ?? "", call = String(argv[1] ?? "").replaceAll("-", "_");
  if (INSPECT_CALLS.has(`${family}.${call}`)) return INSPECT_LANE;
  if (family === "workspace" && call === "cancel") return { name: "cancel", limit: 4 };
  if (family === "workspace" && call === "exec") return { name: "exec", limit: 8 };
  if (MACHINE_CALLS.has(`${family}.${call}`)) return { name: "machines", limit: 4 };
  if (family === "doctor" || LONG_CALLS.has(`${family}.${call}`)) return { name: "jobs", limit: 4 };
  if (PROBES.has(`${family}.${call}`)) return { name: "probes", limit: 4 };
  return { name: "calls", limit: 4 };
}
var LONG_CALLS = /* @__PURE__ */ new Set([
  "project.init",
  "project.export",
  "machine.create",
  "machine.start",
  "machine.stop",
  "machine.update",
  "machine.remove",
  "machine.load_image",
  "machine.prune",
  "store.move",
  "store.connect",
  "store.attach",
  "store.detach",
  "store.doctor",
  "store.compact",
  "store.upgrade",
  "backup.connect",
  "backup.create",
  "backup.restore",
  "sandbox.create",
  "sandbox.remove"
]);
var MACHINE_CALLS = /* @__PURE__ */ new Set(["machine.create", "machine.start", "machine.stop", "machine.update", "machine.remove", "sandbox.create", "sandbox.remove"]);
function signalGroup(child, kill, signal) {
  if (child.pid) {
    try {
      process.kill(-child.pid, signal);
      return true;
    } catch {
    }
  }
  try {
    return kill(signal);
  } catch {
    return false;
  }
}
var exitHook = false;
function killOnExit() {
  if (exitHook) return;
  exitHook = true;
  process.on("exit", () => {
    for (const child of children) {
      try {
        child.kill("SIGTERM");
      } catch {
      }
    }
  });
}
function execute(spec, argv, options = {}) {
  if (options.discovery) return executeRaw(spec, argv, options);
  const target = ["file", "branch"].includes(argv[0]) || argv[0] === "workspace" && argv[1] === "commit" ? renderCall(argv)[2] : void 0;
  const timing = {};
  return traceInvocation(
    argv.slice(0, 2).join(".").replaceAll("-", "_"),
    (tag) => logged(spec, argv, { ...options, tag, timing }),
    argv[0] === "workspace" ? void 0 : target,
    argv[0] === "workspace" ? target : void 0,
    () => ({ argv, input: options.input ?? null, bools: boolOptions(spec.cli), ...timing })
  );
}
async function logged(spec, argv, options) {
  if (!spec.outputs || !loggable(argv) || !options.tag) return executeRaw(spec, argv, options);
  const tag = options.tag;
  const capture = { stdout: outputSink(OUTPUT_MAX, "head"), stderr: outputSink(OUTPUT_MAX, "tail") };
  const at = Date.now(), started = performance.now();
  let error, spawned = false;
  const onSpawn = (child) => {
    spawned = true;
    options.onSpawn?.(child);
  };
  try {
    return await executeRaw(spec, argv, { ...options, tag, capture, onSpawn });
  } catch (e) {
    error = e;
    throw e;
  } finally {
    const ran = spawned && (!error || !["unavailable", "usage-incompatible"].includes(error?.transport));
    if (ran) {
      try {
        saveOutput(spec.outputs, outputRecord({ tag, exit: capture.exit, stdout: capture.stdout, stderr: capture.stderr, refusal: capture.refusal, max: OUTPUT_MAX }));
      } catch {
      }
      if (options.timing) Object.assign(options.timing, { at, ms: Math.max(0, Math.round(performance.now() - started)) });
    }
  }
}
var uninitialized = (home, message) => new CliError(
  "Uninitialized",
  message ?? `The LayerFS folder ${home} is not set up yet; open Set up LayerFS (Center) to create it`,
  { missing: [`home:${home}`] }
);
function gateOf(spec, argv, options) {
  if (options.gated || options.discovery || !spec.home || argv[0] === "home") return null;
  if (spec.gate) return spec.gate({ family: argv[0] ?? "", call: argv[1] ?? "", read: !!options.read });
  if (options.read && !existsSync4(join4(spec.home, "layerfs.json"))) return Promise.reject(uninitialized(spec.home));
  return null;
}
function executeRaw(spec, argv, options) {
  if (!spec.cli || !isAbsolute2(spec.cli) || !existsSync4(spec.cli)) {
    return Promise.reject(new CliError("CliUnavailable", "No LayerFS CLI is saved: name it in Settings \u2192 Runtime (a build folder's bin/layerfs)", null, "unavailable"));
  }
  const own2 = laneOf(argv);
  const chosen = own2.name === "cancel" || own2.name === "inspect" ? own2 : options.lane ?? own2;
  const signal = options.signal;
  const full2 = chosen.queue === void 0 ? void 0 : {
    most: chosen.queue,
    full: () => new CliError("Busy", `${chosen.limit} ${chosen.name} reads are running and ${chosen.queue} are waiting on this host; read again in a moment`, { lane: chosen.name, running: chosen.limit, queued: chosen.queue })
  };
  const cancelled2 = () => new CliError("Cancelled", "The read was dropped: nobody waits for its answer");
  const waitSignal = signal ? void 0 : options.waitSignal;
  const unstarted2 = () => new CliError("Stopped", "Stopped before it started: it was still waiting its turn", { phase: null, committed: false }, "refusal");
  const queued = signal ?? waitSignal;
  const gated = gateOf(spec, argv, options);
  if (gated) return gated.then(() => executeRaw(spec, argv, { ...options, gated: true }));
  const dropped = (error) => {
    if (signal?.aborted && !(error instanceof CliError)) throw cancelled2();
    if (waitSignal?.aborted && !(error instanceof CliError)) throw unstarted2();
    throw error;
  };
  const launch = () => admit(`${spec.cli}:${chosen.name}`, chosen.limit, () => new Promise((resolve6, reject) => {
    if (!options.discovery && !spec.home) return reject(new CliError("InvalidInput", "LayerFS requires an explicit home"));
    let result, refusal, spawnError, malformed = false, finals = 0;
    const capture = options.capture;
    const stdout = lines((line) => {
      try {
        const frame = parse(line);
        if (++finals !== 1) throw new Error("Extra result");
        result = frame;
      } catch {
        malformed = true;
      }
    });
    const stderr = lines((line) => {
      try {
        const frame = parse(line);
        const progress = progressOf(frame);
        if (progress) options.onProgress?.(progress);
        else if (refusalOf(frame)) {
          if (refusal) malformed = true;
          refusal ??= frame;
        } else malformed = true;
      } catch {
      }
    });
    try {
      options.beforeSpawn?.();
    } catch (error) {
      reject(error);
      return;
    }
    if (signal?.aborted) {
      reject(cancelled2());
      return;
    }
    if (waitSignal?.aborted) {
      reject(unstarted2());
      return;
    }
    const child = spawn(spec.cli, jsonWords(argv), {
      shell: false,
      stdio: ["pipe", "pipe", "pipe"],
      detached: true,
      env: { ...tagged(options), ...spec.home ? { LAYERFS_ROOT: rootOf(spec.home) } : {}, ...spec.cacheHome ? { XDG_CACHE_HOME: spec.cacheHome } : {}, LAYERFS_PROGRESS_JSON: "1" }
    });
    const kill = child.kill.bind(child);
    child.kill = ((signal2 = "SIGTERM") => signalGroup(child, kill, signal2));
    children.add(child);
    killOnExit();
    child.once("error", (error) => {
      spawnError = error;
    });
    child.stdin?.on("error", () => {
    });
    child.stdout?.on("data", (data) => {
      capture?.stdout.push(data);
      stdout.write(data);
    });
    child.stderr?.on("data", (data) => {
      capture?.stderr.push(data);
      stderr.write(data);
    });
    let deadline, exitGrace, giveUp;
    let timedOut = false, dropped2 = false, exited = false, done = false;
    const unclose = () => {
      child.stdout?.destroy();
      child.stderr?.destroy();
    };
    const stop = () => {
      child.kill("SIGTERM");
      setTimeout(() => child.kill("SIGKILL"), KILL_GRACE_MS).unref();
      giveUp = setTimeout(() => {
        unclose();
        settle2(null, null);
      }, 2 * KILL_GRACE_MS);
    };
    const drop = () => {
      if (done || timedOut || dropped2) return;
      dropped2 = true;
      clearTimeout(deadline);
      stop();
    };
    const settle2 = (code, signal2) => {
      if (done) return;
      done = true;
      clearTimeout(deadline);
      clearTimeout(exitGrace);
      clearTimeout(giveUp);
      options.signal?.removeEventListener("abort", drop);
      if (exited || !(timedOut || dropped2)) children.delete(child);
      stdout.end();
      stderr.end();
      if (capture) {
        capture.exit = code;
        capture.refusal = refusal;
      }
      if (dropped2) {
        reject(cancelled2());
        return;
      }
      if (timedOut) {
        reject(new CliError("Unknown", "LayerFS did not answer in time and was stopped; inspect state before another action", { signal: signal2, timeout: options.timeout }, "transport-unknown"));
        return;
      }
      try {
        resolve6(outcome({ code, signal: signal2, result, refusal, error: spawnError, malformed, exec: argv[0] === "workspace" && argv[1] === "exec" }));
      } catch (error) {
        reject(error);
      }
    };
    if (options.timeout) {
      deadline = setTimeout(() => {
        if (dropped2) return;
        timedOut = true;
        stop();
      }, options.timeout);
    }
    signal?.addEventListener("abort", drop, { once: true });
    child.once("exit", (code, signal2) => {
      exited = true;
      clearTimeout(deadline);
      if (done) {
        children.delete(child);
        return;
      }
      exitGrace = setTimeout(() => {
        unclose();
        settle2(code, signal2);
      }, EXIT_GRACE_MS);
    });
    child.once("close", (code, signal2) => settle2(code, signal2));
    try {
      options.onSpawn?.(child);
    } catch {
      malformed = true;
      child.kill("SIGTERM");
    }
    child.stdin?.end(options.input);
  }), queued, full2, () => options.onWait?.({ lane: chosen.name, running: chosen.limit })).catch(dropped);
  const store = options.storeRead ?? storeOfCall(argv);
  if (!store) return launch();
  const storeKey = JSON.stringify(["store", spec.home, store]);
  const held = longHolds.get(storeKey);
  if (held && options.notBehindLong) return Promise.reject(new CliError("Busy", `${store} is busy: ${held} is running on it; read it again when it ends`, { store, running: held }, "refusal"));
  const long = chosen.name === "jobs" || chosen.name === "machines";
  const run = !long ? launch : async () => {
    longHolds.set(storeKey, argv.slice(0, 2).join(" "));
    try {
      return await launch();
    } finally {
      longHolds.delete(storeKey);
    }
  };
  return admit(storeKey, 1, run, queued, void 0, () => options.onWait?.({ store })).catch(dropped);
}
function jsonWords(argv) {
  const [family, call] = argv;
  if (family === void 0 || call === void 0 || family.startsWith("-") || family === "help") return [...argv];
  return [family, call, "--json", ...argv.slice(2)];
}
var BUILD_OVERRIDES = ["LAYERFS_BUNDLE", "LAYERFS_BUILD", "LAYERFS_DAEMON"];
function tagged(options) {
  const env = { ...process.env };
  delete env.LAYERFS_AUTHOR;
  delete env.LAYERFS_LOGS_TAG;
  for (const k of BUILD_OVERRIDES) delete env[k];
  Object.assign(env, options.env);
  if (options.tag) env.LAYERFS_LOGS_TAG = options.tag;
  env.LAYERFS_CALLER = callerFor(currentTrace());
  return env;
}
var known = /* @__PURE__ */ new Map();
var settled = /* @__PURE__ */ new Map();
function knownIdentity(cli) {
  return settled.get(cli)?.identity;
}
function boolOptions(cli) {
  const d = settled.get(cli);
  return d ? [...new Set(d.calls.flatMap((c) => c.options.filter((o) => o.kind === "bool").map((o) => o.name)))] : void 0;
}
function discover(spec, fresh = false) {
  if (fresh) {
    known.delete(spec.cli);
    settled.delete(spec.cli);
  }
  if (!known.has(spec.cli)) {
    const pending = (async () => {
      const s = { cli: spec.cli, home: "" };
      const identity = await execute(s, ["--version", "--json"], { discovery: true, timeout: 15e3 });
      const help = await execute(s, ["help", "--json"], { discovery: true, timeout: 15e3 });
      if (!identity || !/^[a-f0-9]{40}$/.test(identity.commit ?? "") || !Array.isArray(help?.calls)) {
        throw new CliError("CliIncompatible", "The selected LayerFS CLI has no compatible JSON discovery", null, "usage-incompatible");
      }
      for (const name5 of REQUIRED_CALLS) {
        if (!help.calls.some((c) => `${c.family}.${c.call}` === name5)) throw new CliError("CliIncompatible", `The selected LayerFS CLI lacks ${name5}`, null, "usage-incompatible");
      }
      for (const [name5, values] of Object.entries(REQUIRED_WITH)) {
        const have = withValues(help.calls.find((c) => `${c.family}.${c.call}` === name5));
        for (const v of values) if (!have.includes(v)) throw new CliError("CliIncompatible", `The selected LayerFS CLI lacks ${name5} --with ${v} (a LayerFS 2.0 runtime is needed)`, null, "usage-incompatible");
      }
      return { identity, calls: help.calls, commands: help.commands ?? [], switches: help.switches ?? [] };
    })();
    pending.then((d) => {
      if (known.get(spec.cli) === pending) settled.set(spec.cli, d);
    }, () => known.delete(spec.cli));
    known.set(spec.cli, pending);
  }
  return known.get(spec.cli);
}
function inspectRead(spec, argv, options = {}) {
  const timeout = Math.min(options.timeout && options.timeout > 0 ? options.timeout : INSPECT_TIMEOUT_MS, INSPECT_TIMEOUT_MS);
  return executeRaw(spec, argv, { read: true, timeout, signal: options.signal, onSpawn: options.onSpawn }).catch((error) => {
    if (error instanceof CliError && error.transport === "transport-unknown" && error.detail?.timeout) {
      throw new CliError("Timeout", `LayerFS did not answer the read in ${Math.round(timeout / 1e3)} s; it was stopped`, { timeout }, "transport-unknown");
    }
    throw error;
  });
}
var READS = /* @__PURE__ */ new Set(["list", "get", "status", "images", "stats", "read", "stat", "glob", "grep", "blame", "diff", "history", "log"]);
var invalid = (message) => new CliError("InvalidInput", message);
var isPlain = (v) => v !== null && typeof v === "object" && !Array.isArray(v) && !ArrayBuffer.isView(v);
function client(spec) {
  const flying = /* @__PURE__ */ new Map();
  const recent = /* @__PURE__ */ new Map();
  let writes = 0;
  const families = /* @__PURE__ */ new Map();
  const forget = () => {
    writes++;
    recent.clear();
  };
  const face = { spec, forget, get generation() {
    return writes;
  } };
  return new Proxy(face, {
    get(target, family) {
      if (family in target) return target[family];
      if (typeof family !== "string" || family === "then") return void 0;
      if (!families.has(family)) families.set(family, new Proxy({}, {
        get(_unused, call) {
          if (typeof call !== "string" || call === "then") return void 0;
          return async (...given) => {
            const help = await discover(spec);
            const entry = help.calls.find((c) => c.family === family && c.call === call);
            if (!entry) throw invalid(`No LayerFS call ${family}.${call}`);
            const args = [...given];
            let options = {};
            const last = args.at(-1), slot = entry.args[args.length - 1];
            if (args.length > entry.args.length || isPlain(last) && slot?.kind !== "json") options = args.pop() ?? {};
            if (!isPlain(options) || args.length > entry.args.length) throw invalid("Invalid LayerFS arguments");
            const inspect = INSPECT_CALLS.has(`${family}.${call}`);
            const takesSignal = inspect || ABORTABLE_READS.has(`${family}.${call}`);
            const long = family === "doctor" || LONG_CALLS.has(`${family}.${call}`);
            const local = /* @__PURE__ */ new Set([...takesSignal ? ["on_spawn", "timeout_ms", "signal"] : ["on_spawn", "timeout_ms"], ...long ? ["on_wait", "wait_signal"] : []]);
            const { detail, with: sections, ...own2 } = options;
            options = own2;
            if (detail != null && typeof detail !== "boolean") throw invalid("detail must be true or false");
            const withList = sections == null ? [] : Array.isArray(sections) ? sections.map(String) : [String(sections)];
            const offered = withValues(entry);
            for (const v of withList) if (!offered.includes(v)) throw invalid(`${family}.${call} takes no --with ${v}${offered.length ? ` (it takes ${offered.join(", ")})` : ""}`);
            for (const name5 of Object.keys(options)) {
              if (!local.has(name5) && !entry.options.some((o) => o.name === name5)) throw invalid(`${family}.${call}: unknown option ${name5}`);
            }
            for (const o of entry.options) if ((o.required === true || o.optional === false) && o.kind !== "function" && (options[o.name] === void 0 || options[o.name] === null)) throw invalid(`${family}.${call}: ${o.name} is required`);
            for (const [name5, value] of Object.entries(options)) {
              const option2 = entry.options.find((o) => o.name === name5);
              if (option2?.kind === "bool" && value != null && typeof value !== "boolean") throw invalid(`${name5} must be true or false`);
              if (name5 === "timeout_ms") {
                if (value != null && (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0)) throw invalid("timeout_ms must be a nonnegative integer");
                continue;
              }
              if (name5 === "signal" && takesSignal) {
                if (value != null && !(value instanceof AbortSignal)) throw invalid("signal must be an AbortSignal");
                continue;
              }
              if (name5 === "wait_signal" && long) {
                if (value != null && !(value instanceof AbortSignal)) throw invalid("wait_signal must be an AbortSignal");
                continue;
              }
              if ((option2?.kind === "function" || local.has(name5)) && value != null && typeof value !== "function") throw invalid(`${name5} must be a function`);
              if (typeof value === "number" && (!Number.isFinite(value) || Number.isInteger(value) && !Number.isSafeInteger(value))) throw invalid(`${name5} must preserve exact numeric values`);
              if (family === "workspace" && call === "exec" && name5 === "env" && value != null && (!isPlain(value) || !Object.values(value).every((v) => typeof v === "string"))) throw invalid("env is an object of names to text");
            }
            const words = [family, call.replaceAll("_", "-")];
            const positionals = [];
            let input;
            let omitted;
            for (let i = 0; i < entry.args.length; i++) {
              const arg = entry.args[i], value = args[i];
              if (value === void 0 || value === null) {
                if (!arg.optional) throw invalid(`${arg.name} is required`);
                if (arg.kind !== "content" && arg.kind !== "json") omitted ??= arg.name;
                continue;
              }
              if (arg.kind === "content" || arg.kind === "json") input = arg.kind === "json" ? JSON.stringify(value) : String(value);
              else if (omitted) throw invalid(`${arg.name} cannot be given without ${omitted}`);
              else positionals.push(String(value));
            }
            for (const [name5, value] of Object.entries(options)) {
              if (value === void 0 || value === null || local.has(name5) || typeof value === "function") continue;
              const option2 = entry.options.find((o) => o.name === name5);
              const flag = `--${name5.replaceAll("_", "-")}`;
              if (option2?.kind === "content") {
                if (input !== void 0) throw invalid(`${family}.${call}: one stdin input per call`);
                if (typeof value !== "string" || !value) throw invalid(`${name5} must be a non-empty string`);
                input = value;
                words.push(option2.shell ?? `${flag}-stdin`);
              } else if (option2?.kind === "bool") words.push(`${flag}=${value}`);
              else if (option2?.repeat && isPlain(value)) for (const [k, v] of Object.entries(value)) words.push(flag, `${k}=${v}`);
              else if (option2?.repeat && Array.isArray(value)) for (const v of value) words.push(flag, String(v));
              else words.push(flag, typeof value === "object" ? JSON.stringify(value) : String(value));
            }
            if (detail) words.push("--detail");
            if (withList.length) words.push("--with", [...new Set(withList)].join(","));
            if (options.on_progress || (family === "machine" && ["start", "create"].includes(call) || family === "sandbox" && call === "create") && entry.options.some((o) => o.name === "on_progress")) words.push("--progress");
            if (spec.scope) words.push("--scope", spec.scope.folder, "--scope-project", spec.scope.project, ...spec.scope.branch ? ["--scope-branch", spec.scope.branch] : []);
            words.push("--", ...positionals);
            if (inspect) return inspectRead(spec, words, { timeout: options.timeout_ms || void 0, signal: options.signal ?? void 0, onSpawn: (child) => options.on_spawn?.(child.pid) });
            const read = READS.has(call);
            const opts = options;
            const timeout = opts.timeout_ms ?? (!read ? void 0 : PROBES.has(`${family}.${call}`) ? PROBE_TIMEOUT_MS : READ_TIMEOUT_MS);
            const abortSignal = takesSignal ? opts.signal : void 0;
            const storeRead = read && args[0] && (entry.args[0]?.kind === "project" || family === "store") ? String(args[0]).split("/")[0] : void 0;
            const fromPage = read && pageReads.getStore() === true;
            const invoke = () => execute(spec, words, {
              input,
              read,
              storeRead,
              timeout: timeout || void 0,
              signal: abortSignal,
              ...fromPage ? { notBehindLong: true } : {},
              onProgress: opts.on_progress,
              onSpawn: (child) => opts.on_spawn?.(child.pid),
              ...long ? { waitSignal: opts.wait_signal ?? void 0, onWait: opts.on_wait } : {}
            });
            if (!read) {
              writes++;
              recent.clear();
              return invoke().finally(() => {
                writes++;
                recent.clear();
              });
            }
            if (abortSignal?.aborted) return Promise.reject(new CliError("Cancelled", "The read was dropped: nobody waits for its answer"));
            const key = JSON.stringify([words, input ?? null]);
            const started = writes;
            const asks = opts.timeout_ms !== void 0 || spec.keepReads === false;
            const ownKeep = asks ? void 0 : KEPT_READS.get(`${family}.${call}`);
            const paged = !asks && pageReads.getStore() === true && PAGE_KEPT_READS.has(`${family}.${call}`) && !withList.includes("live") && spec.followed?.() === true;
            const keep2 = paged ? Math.max(ownKeep ?? 0, PAGE_KEEP_MS) : ownKeep ?? 0;
            const kept2 = keep2 ? recent.get(key) : void 0;
            if (kept2 && Date.now() - kept2.at < keep2) return Promise.resolve(kept2.value);
            const keeps = ownKeep !== void 0 || paged;
            const remember = (value) => {
              if (!keeps || writes !== started) return;
              if (recent.size > 2e3) recent.clear();
              recent.set(key, { at: Date.now(), value });
            };
            if (abortSignal) {
              const pending = invoke();
              pending.then(remember, () => {
              });
              return pending;
            }
            const share = JSON.stringify([started, key]);
            if (!flying.has(share)) {
              const pending = invoke();
              flying.set(share, pending);
              pending.then(remember, () => {
              }).finally(() => flying.delete(share)).catch(() => {
              });
            }
            return flying.get(share);
          };
        }
      }));
      return families.get(family);
    }
  });
}
var PAGE = 1e3;
async function pages(read, most = Infinity) {
  const all = [];
  for (let cursor = void 0; all.length < most; ) {
    const page = await read({ limit: PAGE, ...cursor ? { cursor } : {} });
    all.push(...page.items ?? []);
    cursor = typeof page.next_cursor === "string" && page.next_cursor ? page.next_cursor : null;
    if (!cursor) break;
  }
  return all;
}
function sandboxWorkspaces(lfs, sandbox) {
  return lfs.sandbox.get(sandbox, { detail: true });
}

// src/host/layerfs/changes.ts
import { closeSync as closeSync2, openSync as openSync2, readSync as readSync2, statSync as statSync4 } from "node:fs";
import { join as join5 } from "node:path";
var CHANGES_TICK_MS = 1e3;
var CHANGES_GAP_MS = 2e3;
var CHANGES_READ_MAX = 4 * 1024 * 1024;
var QUIET = /* @__PURE__ */ new Set(["workspace.exec", "workspace.cancel", "home.clear_log"]);
var realClock = {
  now: () => Date.now(),
  setInterval: (run, ms) => {
    const t = setInterval(run, ms);
    t.unref?.();
    return t;
  },
  clearInterval: (t) => clearInterval(t)
};
function targetOf(argv) {
  let first = argv[2];
  if (first === "--") first = argv[3];
  if (!first || first.startsWith("-")) return {};
  if (argv[0] === "store") return { store: first };
  if (!["project", "branch", "commit", "file", "workspace"].includes(argv[0] ?? "")) return {};
  const slash = first.indexOf("/");
  if (slash <= 0 || first.indexOf("/", slash + 1) >= 0) return {};
  return { project: first, store: first.slice(0, slash) };
}
function changesOf(lines2) {
  const calls = /* @__PURE__ */ new Set(), projects = /* @__PURE__ */ new Set(), stores = /* @__PURE__ */ new Set();
  let unknown = false;
  for (const text8 of lines2) {
    if (!text8.trim()) continue;
    let line;
    try {
      line = JSON.parse(text8);
    } catch {
      unknown = true;
      continue;
    }
    const argv = line?.argv;
    if (line?.v !== 1 || !Array.isArray(argv) || !argv.every((w) => typeof w === "string")) {
      unknown = true;
      continue;
    }
    if (!writesCall(argv)) continue;
    const op = operationOf(argv);
    if (QUIET.has(op)) continue;
    calls.add(op);
    const { project, store } = targetOf(argv);
    if (project) projects.add(project);
    if (store) stores.add(store);
  }
  if (!calls.size && !unknown) return null;
  const sorted = (s) => [...s].sort();
  return { calls: sorted(calls), families: [...new Set(sorted(calls).map((c) => c.split(".")[0]))], projects: sorted(projects), stores: sorted(stores), unknown };
}
function mergeChanges(a, b) {
  if (!a || !b) return a ?? b;
  const join29 = (x, y) => [.../* @__PURE__ */ new Set([...x, ...y])].sort();
  return { calls: join29(a.calls, b.calls), families: join29(a.families, b.families), projects: join29(a.projects, b.projects), stores: join29(a.stores, b.stores), unknown: a.unknown || b.unknown };
}
function touches(change, families) {
  return !!change && (change.unknown || change.families.some((f) => families.includes(f)));
}
function hasCall(change, calls) {
  return !!change && (change.unknown || change.calls.some((c) => calls.includes(c)));
}
var LayerfsChanges = class {
  file;
  clock;
  listeners = /* @__PURE__ */ new Set();
  timer;
  /** Where the next look reads from, in which file (its inode); null: not looked yet. */
  at = null;
  /** A line still being written (no newline yet). */
  partial = "";
  pending = null;
  lastSent = -Infinity;
  seen;
  /** Whether the last look found the call log (changes are being followed). */
  found = false;
  /**
   * @param home - the LayerFS home.
   * @param options.seen - called at once with what each look found, before any
   *   batch waits for its gap: kept answers go the moment a change is known.
   * @param options.clock - tests.
   */
  constructor(home, options = {}) {
    this.file = join5(home, "trace", "calls.jsonl");
    this.clock = options.clock ?? realClock;
    this.seen = options.seen;
  }
  /** Whether changes are being followed now: started, and the call log was there at the last look. */
  get following() {
    return this.timer !== void 0 && this.found;
  }
  /**
   * Look now (a page's read is about to be answered): what was logged since the
   * last look is seen at once and joins the next batch.
   */
  sync() {
    if (this.timer === void 0) return;
    const found = this.look();
    if (found) this.pending = mergeChanges(this.pending, found);
  }
  /** Call `listener` with each batch; the answer stops it. */
  on(listener) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }
  start() {
    if (this.timer !== void 0) return;
    this.timer = this.clock.setInterval(() => this.tick(), CHANGES_TICK_MS);
    this.look();
  }
  stop() {
    if (this.timer === void 0) return;
    this.clock.clearInterval(this.timer);
    this.timer = void 0;
  }
  /** One look, then the pending batch if its gap has passed (the timer's turn; tests call it). */
  tick() {
    this.sync();
    if (this.pending && this.clock.now() - this.lastSent >= CHANGES_GAP_MS) {
      const change = this.pending;
      this.pending = null;
      this.lastSent = this.clock.now();
      for (const listener of [...this.listeners]) {
        try {
          listener(change);
        } catch {
        }
      }
    }
  }
  saw(change) {
    this.seen?.(change);
    return change;
  }
  /** Read what was appended since the last look: its changes, or null. */
  look() {
    let size, ino;
    try {
      const s = statSync4(this.file);
      size = s.size;
      ino = s.ino;
    } catch {
      this.found = false;
      return null;
    }
    this.found = true;
    const was = this.at;
    if (!was) {
      this.at = { ino, offset: size };
      return null;
    }
    const rotated = was.ino !== ino || size < was.offset;
    if (rotated) this.partial = "";
    const from = rotated ? 0 : was.offset;
    this.at = { ino, offset: from };
    if (size === from) return rotated ? this.saw(everything()) : null;
    if (size - from > CHANGES_READ_MAX) {
      this.at = { ino, offset: size };
      this.partial = "";
      return this.saw(everything());
    }
    const buffer = Buffer.alloc(size - from);
    let read = 0;
    try {
      const fd = openSync2(this.file, "r");
      try {
        while (read < buffer.length) {
          const n = readSync2(fd, buffer, read, buffer.length - read, from + read);
          if (n <= 0) break;
          read += n;
        }
      } finally {
        closeSync2(fd);
      }
    } catch {
      return null;
    }
    this.at = { ino, offset: from + read };
    const text8 = this.partial + buffer.subarray(0, read).toString("utf8");
    const end = text8.lastIndexOf("\n");
    this.partial = end < 0 ? text8 : text8.slice(end + 1);
    const found = end < 0 ? null : changesOf(text8.slice(0, end).split("\n"));
    const change = rotated ? mergeChanges(found, everything()) : found;
    if (change) this.seen?.(change);
    return change;
  }
};
var everything = () => ({ calls: [], families: [], projects: [], stores: [], unknown: true });

// src/host/layerfs/agent-sdk.ts
import { createHash as createHash3 } from "node:crypto";
import { chmodSync as chmodSync2, existsSync as existsSync5, mkdirSync as mkdirSync3, readFileSync as readFileSync4, renameSync as renameSync3, writeFileSync as writeFileSync3 } from "node:fs";
import { dirname as dirname3, join as join6, resolve as resolve2 } from "node:path";
import { pathToFileURL } from "node:url";
var SDK_FAMILIES = ["project", "branch", "commit", "file", "sandbox", "workspace"];
var sdkFolderName = (commit, dirty) => dirty ? `${commit}-dirty` : commit;
function findSdk(dir, commit, dirty) {
  if (!dir || !commit || typeof dirty !== "boolean") return null;
  dir = resolve2(dir);
  if (!existsSync5(join6(dir, "sdk.json"))) dir = join6(dir, sdkFolderName(commit, dirty));
  try {
    const meta = JSON.parse(readFileSync4(join6(dir, "sdk.json"), "utf8"));
    const entry = join6(dir, "api", "node", "src", "index.js"), addon = join6(dir, "layerfs.node");
    if (meta?.commit !== commit || meta?.dirty !== dirty || !existsSync5(entry) || !existsSync5(addon)) return null;
    return { dir, commit, dirty, entry, addon };
  } catch {
    return null;
  }
}
function managedSdk(options) {
  const file = join6(options.root, "bin", "sdk.mjs");
  const config = {
    entry: pathToFileURL(options.sdk.entry).href,
    addon: options.sdk.addon,
    commit: options.sdk.commit,
    root: rootOf(options.home),
    build: options.build ?? null,
    cacheHome: options.cacheHome ?? null,
    outputs: options.outputs ?? null,
    families: SDK_FAMILIES,
    max: OUTPUT_MAX,
    bounds: options.outputBounds ?? DEFAULT_BOUNDS
  };
  const text8 = [
    `// Generated by dsh-layerfs (src/host/layerfs/agent-sdk.ts). Do not edit.`,
    `// The LayerFS Node SDK (@layerfs/node ${options.sdk.commit.slice(0, 10)}) bound to this app's LayerFS home.`,
    `//   const { default: layerfs } = await import(process.env.DSH_LAYERFS_SDK);`,
    `import * as fs from 'node:fs';`,
    `import {randomUUID,createHash} from 'node:crypto';`,
    `const config=${JSON.stringify(config)};`,
    `const makeReceipt = ${makeReceipt.toString()};`,
    `const outputSink = ${outputSink.toString()};`,
    `const outputRecord = ${outputRecord.toString()};`,
    `const outputName = ${outputName.toString()};`,
    `const writeOutput = ${writeOutput.toString()};`,
    BODY
  ].join("\n");
  mkdirSync3(dirname3(file), { recursive: true });
  if (!existsSync5(file) || readFileSync4(file, "utf8") !== text8) {
    const tmp = `${file}.${process.pid}.tmp`;
    writeFileSync3(tmp, text8, { mode: 384 });
    renameSync3(tmp, file);
  }
  chmodSync2(file, 384);
  return file;
}
var BODY = String.raw`
if (Number(process.versions.node.split('.')[0]) < 22) throw new Error('The LayerFS Node SDK needs Node 22 or later; this is Node ' + process.versions.node);
// The library reads its root (the home is found in it), build folder and addon from the environment.
// Node is not a LayerFS CLI, so LAYERFS_BUILD names the build whose host daemon and Linux bundle it runs.
process.env.LAYERFS_ROOT = config.root;
process.env.LAYERFS_NATIVE = config.addon;
// never an inherited override: the build folder dsh names, or none
delete process.env.LAYERFS_BUNDLE; delete process.env.LAYERFS_DAEMON; delete process.env.LAYERFS_BUILD;
if (config.build) process.env.LAYERFS_BUILD = config.build;
if (config.cacheHome) process.env.XDG_CACHE_HOME = config.cacheHome;
delete process.env.LAYERFS_AUTHOR; delete process.env.LAYERFS_LOGS_TAG;
// Every call's caller (the addon reads it when a call passes no \`caller\`): the session's, else dsh-admin.
const caller = typeof process.env.DSH_LAYERFS_CALLER === 'string' && process.env.DSH_LAYERFS_CALLER && Buffer.byteLength(process.env.DSH_LAYERFS_CALLER, 'utf8') <= 255 && !/[\u0000-\u001f\u007f]/.test(process.env.DSH_LAYERFS_CALLER) ? process.env.DSH_LAYERFS_CALLER : 'dsh-admin';
process.env.LAYERFS_CALLER = caller;
const sdk = await import(config.entry);
const LayerFSError = sdk.LayerFSError;
const inner = sdk.client({ root: config.root });
const isPlain = (value) => value !== null && typeof value === 'object' && !Array.isArray(value) && !ArrayBuffer.isView(value);
// JSON for records: bigints as numbers' text, bytes by size (never their whole content).
const json = (value) => JSON.stringify(value, (key, item) => typeof item === 'bigint' ? item.toString() : (item && typeof item === 'object' && (ArrayBuffer.isView(item) || item.type === 'Buffer' && Array.isArray(item.data))) ? '<' + (item.byteLength ?? item.data.length) + ' bytes>' : item);

// Split given arguments as @layerfs/node does: positionals, then an options object.
function split(spec, given) {
  const args = [...given];
  let options = {};
  const last = args[args.length - 1], slot = spec.args[args.length - 1];
  if (args.length > spec.args.length || (isPlain(last) && slot && slot.kind !== 'json')) options = args.pop() ?? {};
  return { args, options };
}

function record(spec, o) {
  const exec = spec.family === 'workspace' && spec.call === 'exec';
  if (o.tag && config.outputs) {
    const stdout = outputSink(config.max, 'head'), stderr = outputSink(config.max, 'tail');
    if (o.outcome === 'ok') stdout.push(json(o.value) + '\n');
    if (o.refusal) stderr.push(json(o.refusal) + '\n');
    // As the 2.0 CLI: \`workspace exec\` prints its one result JSON and exits with the command's own code.
    const code = exec && o.outcome === 'ok' && Number.isInteger(o.value?.exit_code) ? o.value.exit_code : 0;
    writeOutput(fs, config.outputs, outputName(createHash, o.tag), outputRecord({ tag: o.tag, exit: o.outcome === 'ok' ? code : o.refusal ? 125 : null, stdout, stderr, refusal: o.refusal, max: config.max }), config.bounds);
  }
}

function traced(spec, call) {
  const name = spec.family + '.' + spec.call;
  return async function (...given) {
    const step = typeof process.env.DSH_LAYERFS_TAG === 'string' && process.env.DSH_LAYERFS_TAG ? process.env.DSH_LAYERFS_TAG : undefined;
    const receipt = step ? makeReceipt(step, randomUUID().replaceAll('-', '')) : undefined;
    const tag = receipt && receipt.tag;
    const { args, options } = split(spec, given);
    const tagged = !!tag && isPlain(options);
    let value, refusal, outcome = 'ok', thrown, checked = true;
    try {
      value = await call(...(tagged ? [...args, { ...options, log_tag: tag }] : given));
    } catch (error) {
      thrown = error;
      if (error && typeof error.code === 'string') {
        refusal = { code: error.code, message: String(error.message ?? ''), detail: error.detail ?? null };
        outcome = error.code.length <= 64 ? error.code : 'Failed';
        // The SDK refused the arguments before calling the library: no call, no line (as the CLI's exit 2).
        if (error.code === 'InvalidInput' && String(error.message ?? '').startsWith(name + ':')) checked = false;
      } else outcome = 'Unknown';
    }
    if (checked) { try { record(spec, { tag, outcome, value, refusal }) } catch {} }
    if (thrown) throw thrown;
    return value;
  };
}

const families = {};
for (const spec of sdk.table) {
  if (!config.families.includes(spec.family)) continue;
  (families[spec.family] ??= {})[spec.call] = traced(spec, inner[spec.family][spec.call]);
}
for (const family of Object.keys(families)) Object.freeze(families[family]);

/** Close the Stores this process holds, releasing their leases. Runs by itself when the script ends. */
export function close() { return sdk.close() }
process.once('beforeExit', () => { try { sdk.close() } catch {} });
process.once('exit', () => { try { sdk.close() } catch {} });

export const { project, branch, commit, file, sandbox, workspace } = families;
export { LayerFSError };
/** The call table rows of the exposed families: { family, call, args, options, help }. */
export const table = sdk.table.filter((spec) => config.families.includes(spec.family));
export default Object.freeze({ ...families, close, LayerFSError, table, commit_id: config.commit });
`;

// src/host/service.ts
import { fileURLToPath } from "node:url";

// src/host/layerfs/build.ts
import { existsSync as existsSync6, readFileSync as readFileSync5, realpathSync as realpathSync2, statSync as statSync5 } from "node:fs";
import { basename as basename3, dirname as dirname4, isAbsolute as isAbsolute3, join as join7 } from "node:path";
function linuxArch(arch2 = process.arch) {
  return arch2 === "arm64" ? "aarch64" : arch2 === "x64" ? "x86_64" : arch2;
}
var real = (path) => {
  try {
    return realpathSync2(path);
  } catch {
    return path;
  }
};
function buildOf(cli, arch2) {
  const bin = dirname4(real(cli));
  const folder = dirname4(bin);
  return { folder, daemon: join7(bin, "layerfs-daemon"), bundle: join7(folder, "bundle", `linux-${linuxArch(arch2)}`) };
}
var isFile = (p) => {
  try {
    return statSync5(p).isFile();
  } catch {
    return false;
  }
};
var isDir = (p) => {
  try {
    return statSync5(p).isDirectory();
  } catch {
    return false;
  }
};
var NOT_A_BUILD = "Choose a build folder (bin/layerfs, bin/layerfs-daemon, bundle/linux-<arch>/), or its bin/layerfs, as an absolute path";
function cliOfChoice(given) {
  if (!isAbsolute3(given)) return null;
  let cli = null;
  if (isFile(given)) cli = given;
  else if (isDir(given)) cli = isFile(join7(given, "bin", "layerfs")) ? join7(given, "bin", "layerfs") : isFile(join7(given, "layerfs")) ? join7(given, "layerfs") : null;
  if (!cli) return null;
  const resolved = real(cli);
  return basename3(dirname4(resolved)) === "bin" && isFile(resolved) ? resolved : null;
}
function presentPieces(cli, platform2 = process.platform) {
  const b = buildOf(cli);
  return {
    daemon: platform2 === "darwin" && existsSync6(b.daemon) ? b.daemon : null,
    bundle: existsSync6(join7(b.bundle, "bundle.json")) ? b.bundle : null
  };
}
function verdictOf(cli, piece) {
  if (!piece) return "missing";
  if (!cli?.commit || !piece.commit) return "unknown";
  if (cli.commit !== piece.commit) return "other";
  return cli.dirty === false && piece.dirty === false ? "matches" : "unknown";
}
function bundleStamp(dir) {
  if (!dir) return null;
  try {
    const b = JSON.parse(readFileSync5(join7(dir, "bundle.json"), "utf8"));
    const head = typeof b?.source?.head === "string" && /^[0-9a-f]{40}$/.test(b.source.head) ? b.source.head : null;
    return { commit: head, dirty: typeof b?.source?.dirty === "boolean" ? b.source.dirty : null };
  } catch {
    return null;
  }
}
var stamps = /* @__PURE__ */ new Map();
var MARK = Buffer.from("layerfs-build-identity:");
function daemonStamp(path) {
  if (!path) return null;
  let st;
  try {
    st = statSync5(path);
  } catch {
    return null;
  }
  const key = `${st.size}:${st.mtimeMs}`;
  const kept2 = stamps.get(path);
  if (kept2?.key === key) return kept2.stamp;
  let stamp = { commit: null, dirty: null };
  try {
    const data = readFileSync5(path);
    for (let at = data.indexOf(MARK); at >= 0; at = data.indexOf(MARK, at + 1)) {
      const m = /^([0-9a-f]{40}):(clean|dirty)/.exec(data.subarray(at + MARK.length, at + MARK.length + 48).toString("latin1"));
      if (m) {
        stamp = { commit: m[1], dirty: m[2] === "dirty" };
        break;
      }
    }
  } catch {
  }
  stamps.set(path, { key, stamp });
  return stamp;
}
var hashes = /* @__PURE__ */ new Map();
function sealedHash(dir) {
  if (!dir) return null;
  const file = join7(dir, "bundle.json");
  let st;
  try {
    st = statSync5(file);
  } catch {
    return null;
  }
  const key = `${st.size}:${st.mtimeMs}`;
  const kept2 = hashes.get(file);
  if (kept2?.key === key) return kept2.hash;
  let hash = null;
  try {
    const b = JSON.parse(readFileSync5(file, "utf8"));
    hash = typeof b?.hash === "string" && b.hash ? b.hash : null;
  } catch {
  }
  hashes.set(file, { key, hash });
  return hash;
}

// src/shared/folder-parts.ts
var FOLDER_PARTS = {
  home: ["store", "machine", "sandbox", "runtime", "log", "trace"],
  dsh: ["sessions", "scratch", "trace"]
};
var isFolderPart = (which, part) => (which === "home" || which === "dsh") && FOLDER_PARTS[which].includes(part);

// src/host/service.ts
function packageRoot() {
  let dir = dirname5(fileURLToPath(import.meta.url));
  for (; ; ) {
    try {
      if (["dsh-layerfs", "@twinsearth/dsh-layerfs"].includes(JSON.parse(readFileSync6(join8(dir, "package.json"), "utf8")).name)) return dir;
    } catch {
    }
    const up = dirname5(dir);
    if (up === dir) return process.cwd();
    dir = up;
  }
}
function homeStateOf(got) {
  if (!got) return "unknown";
  if (got.state === "ready") return "current";
  if (got.state === "broken" && got.reason === "missing") return "missing";
  if (got.state === "broken" && got.reason === "outdated") return "outdated";
  return "unknown";
}
var modeOk = (mode) => typeof mode === "string" && /^0?[0-7]{3,4}$/.test(mode) ? (parseInt(mode, 8) & 63) === 0 : null;
var mixedAllowed = () => process.env.DSH_LAYERFS_ALLOW_MIXED === "1";
function pieceOf(path, stamp, cli) {
  if (!path) return null;
  return { path, commit: stamp?.commit ?? null, dirty: stamp?.dirty ?? null, verdict: verdictOf(cli, stamp) };
}
var JsonFile = class {
  constructor(path, initial) {
    this.path = path;
    this.initial = initial;
  }
  path;
  initial;
  value;
  read() {
    if (this.value === void 0) {
      try {
        this.value = JSON.parse(readFileSync6(this.path, "utf8"));
      } catch {
        this.value = this.initial();
      }
    }
    return this.value;
  }
  write(next) {
    this.value = next;
    mkdirSync4(dirname5(this.path), { recursive: true });
    const tmp = `${this.path}.${process.pid}.tmp`;
    writeFileSync4(tmp, `${JSON.stringify(next, null, 2)}
`, { mode: 384 });
    renameSync4(tmp, this.path);
  }
  update(fn) {
    const draft = structuredClone(this.read());
    const next = fn(draft) ?? draft;
    this.write(next);
    return next;
  }
};
var abs2 = (v) => typeof v === "string" && isAbsolute4(v) ? v : void 0;
var LayerfsService = class extends Service {
  constructor(ctx, config = {}) {
    super(ctx, "layerfs");
    this.config = config;
    const where = resolveFolder(config, process.env);
    this.folder = where.folder;
    this.folderSource = where.folderSource;
    this.state = where.state;
    this.stateTaken = where.stateTaken;
    this.install = where.install;
    this.pointer = where.pointer;
    this.outputs = outputsDir(this.state);
    this.projectSessionHome = join8(this.state, "sessions");
    this.home = where.home;
    this.secrets = abs2(config.secrets) ?? abs2(process.env.DSH_LAYERFS_SECRETS) ?? join8(this.home, "secret");
    this.jobDir = join8(this.home, "job");
    this.statDir = join8(this.home, "stat");
    this.changes = new LayerfsChanges(this.home, { seen: () => this.sdk?.forget() });
    this.checkpoints = config.checkpoints === "off" ? "off" : "turn";
    this.idleMinutes = Number.isFinite(config.idleMinutes) ? Math.max(0, Number(config.idleMinutes)) : 30;
    this.settings = new JsonFile(join8(this.state, "runtime.json"), () => ({}));
    this.resolvePin();
  }
  config;
  static inject = ["layerfsRemote"];
  /** The LayerFS folder: holds the home (or is it) and the DSH x LayerFS home. */
  folder;
  /** Where the folder came from. */
  folderSource;
  /** The DSH x LayerFS home: this install's plugin state (`<folder>/dsh`). */
  state;
  /**
   * LayerFS's writes, by any client, as the home's call log records them
   * (changes.ts). Started with the setup check; host parts follow it with `on`,
   * and each batch is published to the pages as `layerfs-changed`.
   */
  changes;
  /** `<folder>/dsh` when it belongs to another DSH_HOME and `state` is this install's own fallback. */
  stateTaken;
  /** This install's id (64 hex): Sandbox names. */
  install;
  /** `$DSH_HOME/layerfs.json`: the folder chosen in the setup modal. */
  pointer;
  /** `<state>/trace/outputs`: what calls made through DSH printed (docs/specs/layerfs-logs.md "Outputs"). */
  outputs;
  projectSessionHome;
  home;
  /** The folder entered keys and passwords are saved in (see LayerfsConfig.secrets). */
  secrets;
  /** Storage job tables in the LayerFS home, named for no client: `<home>/job` (storage-jobs.json, doctor-jobs.json). */
  jobDir;
  /** Storage statistics in the LayerFS home: `<home>/stat` (storage-observations/, project-storage/). */
  statDir;
  checkpoints;
  idleMinutes;
  /**
   * `<state>/runtime.json`: the CLI chosen in Settings → Runtime (`cli`, the real
   * absolute path of a build folder's `bin/layerfs`; wins over env) and the image
   * cache (`cacheHome`). Nothing else is read from it.
   */
  settings;
  pin;
  sdk;
  /** The LayerFS folder's last known state (the setup check); `outdated` closes the home gate. */
  homeState = null;
  /** Goes up when the folder changes under a running check (set up, moved aside) or the pin moves: older answers are stale. */
  homeGeneration = 0;
  /** The background parts run (startSetup): the first check. */
  started = false;
  /** The `home get` in flight that tells the gate the folder's state. */
  homeLearn = null;
  /** The home set up in flight (one `home init`, or one `machine list` for an older CLI). */
  homeInit = null;
  /** What the setup check did to the folder while this host runs. */
  homeDid = null;
  /** The setup check in flight, shared by concurrent callers. */
  setupRead = null;
  lastSetup = null;
  /**
   * Starts the setup check's background parts (index.ts, once the plugin
   * runs; a service built in a test starts none of them): the first setup
   * check, which creates a missing LayerFS folder without asking.
   */
  startSetup() {
    if (this.started) return;
    this.started = true;
    const first = setTimeout(() => {
      void this.setup().catch(() => {
      });
    }, 0);
    first.unref();
    this.ctx.effect(() => () => clearTimeout(first), "dsh-layerfs: first setup check");
    this.ctx.effect(() => {
      const off = this.changes.on((change) => this.emit("layerfs-changed", change));
      const look = this.ctx.layerfsRemote.beforeCall(() => this.changes.sync());
      this.changes.start();
      return () => {
        off();
        look();
        this.changes.stop();
      };
    }, "dsh-layerfs: LayerFS changes");
  }
  resolvePin() {
    const saved = this.settings.read();
    const c = abs2(this.config.cli), s = abs2(saved.cli), e = abs2(process.env.DSH_LAYERFS_CLI);
    const cli = c ?? s ?? e ?? null;
    const source = c ? "config" : s ? "settings" : e ? "env" : "none";
    const build = cli ? buildOf(cli) : null;
    const daemon = build && process.platform === "darwin" ? build.daemon : null;
    const bundle = build?.bundle ?? null;
    const cc = abs2(this.config.cacheHome), cs = abs2(saved.cacheHome), ce = abs2(process.env.DSH_LAYERFS_CACHE_HOME);
    const cacheHome = cc ?? cs ?? ce ?? null;
    const cacheHomeSource = cc ? "config" : cs ? "settings" : ce ? "env" : abs2(process.env.XDG_CACHE_HOME) ? "inherited" : "default";
    this.pin = { cli, daemon, bundle, cacheHome, cacheHomeSource, source };
    this.sdk = void 0;
    this.homeState = null;
    this.homeGeneration = (this.homeGeneration ?? 0) + 1;
    if (cli) void discover({ cli }).catch(() => {
    });
  }
  /** The SDK over the pinned CLI. Throws `CliUnavailable` when nothing is pinned. */
  get lfs() {
    if (!this.pin.cli) throw new CliError("CliUnavailable", "No LayerFS CLI is saved: name it in Settings \u2192 Runtime (a build folder's bin/layerfs).", null, "unavailable");
    return this.sdk ??= client({ cli: this.pin.cli, home: this.home, cacheHome: this.pin.cacheHome, outputs: this.outputs, gate: (call) => this.gate(call), followed: () => this.changes.following });
  }
  /** The gate's refusal for a folder this LayerFS can't use as it is. */
  closed() {
    if (this.homeState === "outdated") return uninitialized(this.home, `The LayerFS folder ${this.home} was made by an older LayerFS, which this LayerFS does not convert: move it aside and make a new one (Set up LayerFS in Center shows how).`);
    if (this.homeState === "unknown") return uninitialized(this.home, `This LayerFS can't read the folder ${this.home}. Open Set up LayerFS in Center.`);
    return null;
  }
  /**
   * The home gate (cli.ts `CliSpec.gate`): an older LayerFS's folder (or one
   * that `home get` could not read) refuses every call `Uninitialized` until
   * the user moves it aside; a read on a missing folder sets it up first
   * (`home init`, or one `machine list` for an older CLI) and is refused
   * `Uninitialized` if it is still missing.
   */
  async gate(call) {
    if (this.homeState === null) await this.learnHome();
    const refused = this.closed();
    if (refused) {
      this.recheck();
      throw refused;
    }
    if (!call.read || existsSync7(join8(this.home, "layerfs.json"))) return;
    try {
      await this.ensureHome();
    } catch {
    }
    if (!existsSync7(join8(this.home, "layerfs.json"))) {
      this.recheck();
      throw this.closed() ?? uninitialized(this.home);
    }
  }
  /** After an `Uninitialized` refusal: the setup check again, at most every 2 s (the folder may have been set up elsewhere). */
  recheck() {
    if (this.setupRead || this.lastSetup && Date.now() - this.lastSetup.at < 2e3) return;
    void this.setup().catch(() => {
    });
  }
  /**
   * The folder's state from `home get` (one read shared by every caller).
   * A failed `home get` leaves it `unknown` (the gate refuses; nothing writes
   * it by accident). Never throws.
   */
  learnHome() {
    return this.homeLearn ??= (async () => {
      const generation = this.homeGeneration;
      let state = null;
      try {
        await this.discovery();
        try {
          state = homeStateOf(await this.lfs.home.get({ detail: true }));
        } catch {
          state = "unknown";
        }
      } catch {
      } finally {
        this.homeLearn = null;
      }
      if (generation === this.homeGeneration && this.homeState === null) this.homeState = state;
    })();
  }
  /**
   * Sets a missing LayerFS folder up, once at a time: `home get` first (an
   * older LayerFS's folder is left alone), then `home init`.
   */
  ensureHome() {
    return this.homeInit ??= (async () => {
      try {
        const got = await this.lfs.home.get({ detail: true });
        this.homeState = homeStateOf(got);
        if (this.homeState !== "missing") return;
        const did = await this.lfs.home.init({ detail: true });
        this.homeDid = { created: did?.outcome === "created", at: Date.now() };
        this.homeGeneration++;
        this.homeState = existsSync7(join8(this.home, "layerfs.json")) ? "current" : this.homeState;
        this.ctx.logger("layerfs").info("LayerFS folder %s set up", this.home);
        this.emit("setup-changed");
      } finally {
        this.homeInit = null;
      }
    })();
  }
  /**
   * `home init` (a refusal's `layerfs home init` fix): makes a missing
   * folder; LayerFS refuses an older LayerFS's folder (`Unsupported`, with
   * the fix that moves it aside), which this never touches. A check already
   * running read the folder before: it is waited for and a fresh one answers.
   */
  async initHome() {
    const did = await this.lfs.home.init({ detail: true });
    this.homeDid = { created: did?.outcome === "created", at: Date.now() };
    this.homeGeneration++;
    this.homeState = null;
    await this.setupRead?.catch(() => {
    });
    this.emit("setup-changed");
    return await this.setup();
  }
  /**
   * Opens the LayerFS folder, a home, or one of a home's listed folders
   * (`FOLDER_PARTS`, by name only) in the file manager (Finder on macOS):
   * the setup modal's Open and its folder tree.
   */
  openFolder(which, part) {
    if (part != null && !isFolderPart(which, part)) throw new CliError("InvalidInput", `${String(part)} is not a folder the setup modal opens`);
    const base = which === "home" ? this.home : which === "dsh" ? this.state : this.folder;
    const path = part != null ? join8(base, part) : base;
    if (!statSync6(path, { throwIfNoEntry: false })?.isDirectory()) throw new CliError("NotFound", `${path} is not there yet`);
    const [cmd, args] = process.platform === "darwin" ? ["open", [path]] : process.platform === "win32" ? ["explorer", [path]] : ["xdg-open", [path]];
    const child = spawn2(cmd, args, { stdio: "ignore", detached: true });
    child.on("error", () => {
    });
    child.unref();
    return { ok: true };
  }
  /** What each home holds, for the setup modal's folder tree: one directory listing per listed folder, nothing read inside. */
  folderContents() {
    const list3 = (base, names) => names.flatMap((name5) => {
      let entries2;
      try {
        entries2 = readdirSync2(join8(base, name5)).filter((n) => !n.startsWith(".")).sort();
      } catch {
        return [];
      }
      return [{ name: name5, count: entries2.length, names: entries2.slice(0, 6) }];
    });
    return { home: list3(this.home, FOLDER_PARTS.home), dsh: list3(this.state, FOLDER_PARTS.dsh) };
  }
  /** The folder the pointer names when it is not the one in use (it takes effect after a restart), else null. */
  nextFolder() {
    let pointed;
    try {
      pointed = JSON.parse(readFileSync6(this.pointer, "utf8"))?.folder;
    } catch {
      return null;
    }
    return typeof pointed === "string" && pointed !== this.folder ? pointed : null;
  }
  /**
   * Choose the LayerFS folder (the setup modal's Change…): saved in the
   * `$DSH_HOME/layerfs.json` pointer and used from the next start. Refused
   * while config or env names the folder; nothing is moved.
   */
  saveFolder(path) {
    if (this.folderSource === "config" || this.folderSource === "env") throw new CliError("InvalidInput", `The LayerFS folder is set by ${this.folderSource === "env" ? "DSH_LAYERFS_FOLDER" : "the plugin config"}; change it there.`);
    const folder = checkFolder(path);
    writeJson(this.pointer, { folder });
    this.lastSetup = null;
    this.emit("setup-changed");
    return this.nextFolder();
  }
  /**
   * The setup check (docs/specs/layerfs-setup.md §3): rescans the home's
   * runtimes, reads `home get` (creating a missing folder without asking),
   * and judges the pinned pieces against the CLI's build. Concurrent callers
   * share one check; a check that raced a conversion, a set up or a pin
   * change reads again. Never throws.
   */
  setup() {
    return this.setupRead ??= (async () => {
      for (let attempt = 0; ; attempt++) {
        const generation = this.homeGeneration;
        const answer = await this.readSetup(generation);
        if (generation === this.homeGeneration || attempt >= 2) return answer;
      }
    })().finally(() => {
      this.setupRead = null;
    });
  }
  /** The last setup check's answer, if any (no CLI call). */
  get lastSetupStatus() {
    return this.lastSetup;
  }
  async readSetup(generation) {
    const runtime = await this.status();
    let got = null, error = null;
    if (runtime.ok) {
      try {
        got = await this.lfs.home.get({ detail: true });
        if (homeStateOf(got) === "missing") {
          await this.ensureHome();
          got = await this.lfs.home.get({ detail: true });
        }
      } catch (e) {
        error = { code: e?.code ?? "Failed", message: String(e?.message ?? e) };
      }
    }
    const state = got ? homeStateOf(got) : runtime.ok ? "unknown" : existsSync7(join8(this.home, "layerfs.json")) ? "current" : "missing";
    if (generation === this.homeGeneration) this.homeState = runtime.ok ? state : null;
    const identity = runtime.ok && this.pin.cli ? knownIdentity(this.pin.cli) : null;
    const cliStamp = identity ? { commit: identity.commit, dirty: identity.dirty } : null;
    const cli = this.pin.cli ? { path: this.pin.cli, commit: cliStamp?.commit ?? null, dirty: cliStamp?.dirty ?? null, verdict: !cliStamp ? "unknown" : cliStamp.dirty === false ? "matches" : "unknown" } : null;
    const judged = (matches2) => matches2 === true ? "matches" : matches2 === false ? "other" : "unknown";
    const bundle = got?.bundle ? got.bundle.present ? { path: got.bundle.path, commit: got.bundle.commit, dirty: got.bundle.dirty, verdict: judged(got.bundle.matches) } : { path: got.bundle.path, commit: null, dirty: null, verdict: "missing" } : pieceOf(this.pin.bundle, bundleStamp(this.pin.bundle), cliStamp);
    const daemon = process.platform !== "darwin" ? null : got?.daemon ? got.daemon.present === false ? { path: got.daemon.path, commit: null, dirty: null, verdict: "missing" } : { path: got.daemon.path, commit: got.daemon.commit, dirty: got.daemon.dirty ?? null, verdict: judged(got.daemon.matches) } : this.pin.daemon ? pieceOf(this.pin.daemon, daemonStamp(this.pin.daemon), cliStamp) : { path: null, commit: null, dirty: null, verdict: "missing" };
    const needs = [];
    if (!runtime.ok) needs.push("runtime");
    else if (state !== "current") needs.push("folder");
    if (runtime.ok && !mixedAllowed() && [bundle, daemon].some((p) => p?.verdict === "other")) needs.push("build");
    const answer = {
      at: Date.now(),
      runtime,
      folder: {
        path: this.home,
        state,
        layout: got?.layout ?? null,
        mode: got?.mode ?? null,
        modeOk: modeOk(got?.mode),
        did: this.homeDid,
        ...got && got.state !== "ready" ? { message: got.message ?? null, fix: got.fix ?? null } : {},
        root: this.folder,
        rootSource: this.folderSource,
        next: this.nextFolder(),
        dsh: { path: this.state, taken: this.stateTaken },
        userHome: homedir3()
      },
      pieces: { cli, daemon, bundle },
      // a home that is not ready: LayerFS's sentence and its fix (2.0 has no warnings list; `home doctor` reports the rest)
      warnings: [
        ...got && got.state !== "ready" && got.message ? [{ code: got.reason ?? got.state, message: got.fix ? `${got.message} (${got.fix})` : got.message }] : [],
        // an incomplete build folder: said plainly, nothing else is looked for
        ...this.pin.cli && [bundle, daemon].some((p) => p?.verdict === "missing") ? [{ code: "IncompleteBuild", message: `The build folder of ${this.pin.cli} has no ${[...daemon?.verdict === "missing" ? ["bin/layerfs-daemon"] : [], ...bundle?.verdict === "missing" ? [`bundle/linux-${linuxArch()}`] : []].join(" and ")}: name a complete build folder in Settings \u2192 Runtime.` }] : []
      ],
      needs,
      mixedAllowed: mixedAllowed(),
      error
    };
    this.lastSetup = answer;
    return answer;
  }
  /**
   * `<state>/bin/layerfs`, the managed CLI agent shells run (rewritten when
   * the pin changes), or null when nothing is pinned.
   */
  agentCli() {
    const cli = this.pin.cli;
    if (!cli) return null;
    return managedCli({ root: this.state, cli, home: this.home, cacheHome: this.pin.cacheHome, outputs: this.outputs, broker: this.brokerDir });
  }
  /** `<state>/trace/broker`: the calls the host makes for agents (layerfs/broker.ts), inside a folder their command sandbox may write. */
  get brokerDir() {
    return join8(this.state, "trace", "broker");
  }
  /** What the broker runs: the pinned CLI, the home and the image cache; null while nothing is pinned. */
  brokerTarget() {
    return this.pin.cli ? { cli: this.pin.cli, home: this.home, cacheHome: this.pin.cacheHome } : null;
  }
  /**
   * `<state>/bin/sdk.mjs`, the LayerFS Node SDK agent shells import as
   * `$DSH_LAYERFS_SDK`, or null when no SDK built from the pinned CLI's build (its
   * commit and dirty flag) is installed (`DSH_LAYERFS_SDK_DIR`, else
   * `.layerfs-sdk/<commit>/` or `<commit>-dirty/` in this package;
   * `scripts/install-sdk.mjs`) or the CLI is not discovered yet.
   */
  agentSdk() {
    const cli = this.pin.cli;
    if (!cli) return null;
    const identity = knownIdentity(cli);
    if (!identity) {
      void discover({ cli }).catch(() => {
      });
      return null;
    }
    const sdk = findSdk(this.sdkDir(), identity.commit, identity.dirty);
    if (!sdk) return null;
    return managedSdk({ root: this.state, sdk, home: this.home, build: buildOf(cli).folder, cacheHome: this.pin.cacheHome, outputs: this.outputs });
  }
  /** Where Node SDK installs are looked for (`<dir>/<commit>/` or `<dir>/<commit>-dirty/`, or `<dir>` itself): `DSH_LAYERFS_SDK_DIR`, else `.layerfs-sdk/` in this package. */
  sdkDir() {
    return process.env.DSH_LAYERFS_SDK_DIR || join8(packageRoot(), ".layerfs-sdk");
  }
  /** The pinned CLI path, if any. */
  get cli() {
    return this.pin.cli;
  }
  /** The host daemon beside the pinned CLI (macOS; present or not), if any. */
  get daemon() {
    return this.pin.daemon;
  }
  /** The Linux bundle folder beside the pinned CLI (present or not), if any. */
  get bundle() {
    return this.pin.bundle;
  }
  /** The pinned XDG cache home for prepared machine images, if any (else the CLI inherits the host's). */
  get cacheHome() {
    return this.pin.cacheHome;
  }
  /** The cache home the CLI actually reads: the pin, else the host's XDG_CACHE_HOME, else `~/.cache`. */
  effectiveCacheHome() {
    return this.pin.cacheHome ?? abs2(process.env.XDG_CACHE_HOME) ?? join8(homedir3(), ".cache");
  }
  /** How many prepared VM OS images the effective cache home holds. */
  preparedImages() {
    const root = join8(this.effectiveCacheHome(), "layerfs", "machine-images");
    const dirs = (p) => {
      try {
        return readdirSync2(p).filter((n2) => statSync6(join8(p, n2)).isDirectory());
      } catch {
        return [];
      }
    };
    let n = 0;
    for (const provider of dirs(root)) {
      if (provider === "objects" || provider === "builds") continue;
      for (const platform2 of dirs(join8(root, provider))) for (const image of dirs(join8(root, provider, platform2))) if (existsSync7(join8(root, provider, platform2, image, "current.json"))) n++;
    }
    return n;
  }
  bundleInfo() {
    if (!this.pin.bundle) return null;
    try {
      const b = JSON.parse(readFileSync6(join8(this.pin.bundle, "bundle.json"), "utf8"));
      return { hash: typeof b.hash === "string" ? b.hash : null, source: typeof b.source?.head === "string" ? b.source.head : null };
    } catch {
      return { hash: null, source: null };
    }
  }
  /** Discovery for the pinned CLI. */
  async discovery(fresh = false) {
    const d = await discover({ cli: this.lfs.spec.cli }, fresh);
    if (d !== this.classed) {
      this.classed = d;
      setWriteClass(d.calls);
    }
    return d;
  }
  /** The discovery whose write class is in use. */
  classed;
  persistenceKind() {
    const persistence = this.ctx.get("sessionPersistence");
    return !persistence ? "none" : persistence.local ? "layerfs" : "stock";
  }
  /** Runtime facts for the UI. */
  async status() {
    const base = {
      cli: this.pin.cli,
      daemon: this.pin.daemon,
      bundle: this.pin.bundle,
      bundleInfo: this.bundleInfo(),
      cacheHome: this.effectiveCacheHome(),
      cacheHomeSource: this.pin.cacheHomeSource,
      preparedImages: this.preparedImages(),
      home: this.home,
      root: this.state,
      folder: this.folder,
      projectSessionHome: this.projectSessionHome,
      source: this.pin.source,
      checkpoints: this.checkpoints,
      sessionPersistence: this.persistenceKind()
    };
    try {
      const d = await this.discovery();
      const sdkDir = this.sdkDir(), sdk = findSdk(sdkDir, d.identity.commit, d.identity.dirty);
      return { ...base, ok: true, version: d.identity.version, commit: d.identity.commit, features: d.identity.features, formats: formatsOf(d.identity.formats), sdk: sdk && { dir: sdk.dir, commit: sdk.commit }, sdkDir, error: null };
    } catch (error) {
      return { ...base, ok: false, version: null, commit: null, features: [], formats: null, sdk: null, sdkDir: null, error: { code: error?.code ?? "Failed", message: String(error?.message ?? error) } };
    }
  }
  /**
   * Settings → Runtime: save the CLI to use (or clear it with null) and switch
   * to it. `cli` is an absolute path to the `layerfs` CLI or to a build folder
   * (its `bin/layerfs`); its real path is saved and must sit in a `bin/` folder.
   * Only that CLI path is saved, in dsh's own `runtime.json`: the host
   * daemon and the Linux bundle are the ones beside it, and nothing is copied
   * into the LayerFS home. The CLI is discovered first; an incompatible one, or
   * one whose daemon or bundle is from another commit, is refused unchanged.
   * `cacheHome` (the prepared machine image cache) is saved as given; left out,
   * the saved one is kept, except when the pin is cleared.
   */
  async savePin(given) {
    const chosen = given.cli;
    if (given.cacheHome && (!abs2(given.cacheHome) || !existsSync7(given.cacheHome) || !statSync6(given.cacheHome).isDirectory())) throw new CliError("InvalidInput", "The machine image cache must be an absolute path to an existing folder");
    const cacheHome = given.cacheHome !== void 0 ? given.cacheHome : chosen === null ? null : this.settings.read().cacheHome ?? null;
    let cli = null;
    if (chosen !== null) {
      cli = typeof chosen === "string" ? cliOfChoice(chosen) : null;
      if (!cli) throw new CliError("InvalidInput", NOT_A_BUILD);
      const found = await discover({ cli }, true);
      const stamp = { commit: found.identity.commit, dirty: found.identity.dirty };
      const beside = presentPieces(cli);
      const other2 = [
        ...beside.daemon && verdictOf(stamp, daemonStamp(beside.daemon)) === "other" ? [`the daemon (${daemonStamp(beside.daemon)?.commit?.slice(0, 8)})`] : [],
        ...beside.bundle && verdictOf(stamp, bundleStamp(beside.bundle)) === "other" ? [`the Linux bundle (${bundleStamp(beside.bundle)?.commit?.slice(0, 8)})`] : []
      ];
      if (other2.length && !mixedAllowed()) {
        throw new CliError("MixedBuild", `The CLI was built from ${found.identity.commit.slice(0, 8)}, but ${other2.join(" and ")} beside it from another commit. Choose a build folder of one build (DSH_LAYERFS_ALLOW_MIXED=1 allows this in development).`, { cli: found.identity.commit, other: other2 });
      }
    }
    this.settings.write({ ...cli ? { cli } : {}, ...cacheHome ? { cacheHome } : {} });
    this.resolvePin();
    this.emit("runtime-changed");
    this.emit("setup-changed");
    return await this.status();
  }
  /** Publish a host event to connected clients (the `layerfs/events` stream). */
  emit(type, data) {
    this.ctx.get("layerfsRemote")?.emit(type, data === void 0 ? void 0 : plain(data));
  }
  /** The `layerfs` Remote, for modules registering operations. */
  get remote() {
    return this.ctx.layerfsRemote;
  }
};
function formatsOf(f) {
  if (!f || typeof f !== "object") return null;
  const out = Object.fromEntries(Object.entries(f).filter(([, v]) => typeof v === "number" && Number.isSafeInteger(v) && v > 0));
  return Object.keys(out).length ? out : null;
}

// src/host/routes/index.ts
var routes_exports = {};
__export(routes_exports, {
  apply: () => apply2,
  inject: () => inject2,
  name: () => name2
});

// src/host/logs/index.ts
var logs_exports = {};
__export(logs_exports, {
  apply: () => apply,
  inject: () => inject,
  label: () => label,
  listPage: () => listPage,
  name: () => name,
  receiptLine: () => receiptLine,
  sessionOfBy: () => sessionOfBy
});
import { mkdirSync as mkdirSync5, watch } from "node:fs";
import { join as join9 } from "node:path";

// src/host/logs/source.ts
function listArgs(raw) {
  const text8 = (v) => typeof v === "string" && v ? v : void 0;
  const args = {};
  for (const key of ["cursor", "op", "project", "store", "tag", "by", "workspace", "outcome"]) {
    const v = text8(raw?.[key]);
    if (v) args[key] = v;
  }
  if (["cli", "node", "python", "rust"].includes(raw?.client)) args.client = raw.client;
  if (Number.isFinite(raw?.limit)) args.limit = Math.max(1, Math.min(1e3, Math.floor(raw.limit)));
  if (Number.isFinite(raw?.since)) args.since = Math.floor(raw.since);
  if (raw?.writes === true) args.writes = true;
  if (raw?.background === false) args.background = false;
  return args;
}
function projectOf(argv) {
  return argv.slice(2).find((word3) => /^[A-Za-z0-9][\w.-]*\/[A-Za-z0-9][\w.-]*$/.test(word3));
}
function matches(line, args) {
  if (args.op) {
    const op = args.op.replaceAll("-", "_");
    if (op.includes(".") ? operationOf(line.argv) !== op : line.argv[0] !== op) return false;
  }
  if (args.project) {
    const project = line.project ?? projectOf(line.argv);
    if (!project || !project.toLowerCase().includes(args.project.toLowerCase())) return false;
  }
  if (args.store && (line.project ?? projectOf(line.argv))?.split("/")[0] !== args.store) return false;
  if (args.client && line.client !== args.client) return false;
  if (args.by && !callerMatches(line.caller, args.by)) return false;
  if (args.workspace && line.workspace !== args.workspace && line.workspace_id !== args.workspace) return false;
  if (args.tag && !(args.tag.endsWith(":") ? line.tag?.startsWith(args.tag) : line.tag === args.tag)) return false;
  if (args.outcome && line.outcome !== args.outcome) return false;
  if (typeof args.since === "number" && line.at < args.since) return false;
  if (args.writes && !isWrite(line)) return false;
  if (args.background === false && isBackground(line)) return false;
  return true;
}
function lineOfItem(item, writeCalls2) {
  const at = typeof item?.logged_at === "string" ? Date.parse(item.logged_at) : NaN;
  if (!Number.isFinite(at) || !Array.isArray(item?.argv)) return null;
  const word3 = typeof item.outcome === "string" ? item.outcome : "ok";
  const refused = word3 === "refused" || typeof item.error === "string" && item.error;
  const argv = item.argv.map(String);
  return {
    v: 1,
    at,
    ms: Number.isFinite(item.duration_ms) ? Number(item.duration_ms) : 0,
    client: ["cli", "node", "python", "rust"].includes(item.client) ? item.client : "cli",
    argv,
    outcome: refused ? String(item.error ?? "Failed") : "ok",
    ...!refused && word3 !== "ok" ? { kind: word3 } : {},
    ...typeof item.commit === "string" && item.commit ? { commit: item.commit } : {},
    ...typeof item.tag === "string" && item.tag ? { tag: item.tag } : {},
    ...typeof item.caller === "string" && item.caller ? { caller: item.caller } : {},
    ...typeof item.project === "string" && item.project ? { project: item.project } : {},
    ...typeof item.workspace === "string" && item.workspace ? { workspace: item.workspace } : {},
    ...typeof item.workspace_id === "string" && item.workspace_id ? { workspace_id: item.workspace_id } : {},
    ...typeof item.sandbox === "string" && item.sandbox ? { sandbox: item.sandbox } : {},
    ...Number.isInteger(item.exit_code) ? { exit_code: item.exit_code } : {},
    ...typeof item.fast_forward === "boolean" ? { fast_forward: item.fast_forward } : {},
    ...(writeCalls2 ? writeCalls2.has(operationOf(argv)) : writesCall(argv)) ? { writes: true } : {}
  };
}
var FILTER_SCAN = 1e3;
var FILTER_BUDGET = 8;
var PROJECT_STREAMS = 16;
var PROJECTS_KEEP_MS = 15e3;
var projectLists = /* @__PURE__ */ new WeakMap();
function projectNames(layerfs) {
  const kept2 = projectLists.get(layerfs);
  if (kept2 && Date.now() - kept2.at < PROJECTS_KEEP_MS) return kept2.names;
  const names = pages((p) => layerfs.lfs.project.list({ ...p })).then((items) => items.map((item) => typeof item?.project === "string" ? item.project : "").filter(Boolean)).catch(() => null);
  projectLists.set(layerfs, { at: Date.now(), names });
  return names;
}
function streamsCursor(at) {
  return Buffer.from(JSON.stringify({ w: 2, at })).toString("base64url");
}
function readStreamsCursor(cursor, keys) {
  const start = Object.fromEntries(keys.map((key) => [key, { k: 0 }]));
  if (!cursor) return start;
  try {
    const value = JSON.parse(Buffer.from(cursor, "base64url").toString("utf8"));
    if (value?.w === 2 && value.at && typeof value.at === "object") {
      const at = {};
      for (const key of keys) {
        const place = value.at[key];
        at[key] = place && Number.isInteger(place.k) && place.k >= 0 && (place.c === void 0 || typeof place.c === "string") ? { ...place.c ? { c: place.c } : {}, k: place.k } : null;
      }
      return at;
    }
  } catch {
  }
  if (keys.length === 1 && keys[0] === "") return { "": { c: cursor, k: 0 } };
  throw Object.assign(new Error("The log cursor is not valid; list from the start"), { code: "InvalidInput" });
}
function mayBeSession(by) {
  return by.split(",").map((entry) => entry.trim()).some((entry) => entry.startsWith("dsh_") || entry.endsWith("_") && "dsh_".startsWith(entry));
}
var STORE_SEARCH = /^([a-z0-9](?:[a-z0-9_.-]{0,61}[a-z0-9])?)\/$/;
async function readCalls(layerfs, args) {
  const discovery = await layerfs.discovery();
  const entry = discovery.calls.find((c) => c.family === "home" && c.call === "log");
  const accepted = new Set(entry?.options.map((o) => o.name) ?? []);
  const writeCalls2 = writeClassOf(discovery.calls);
  const limit = args.limit ?? 100;
  const local = {};
  const native = {};
  for (const [key, option2] of [["op", "call"], ["client", "client"], ["tag", "tag"], ["by", "by"], ["workspace", "workspace"], ["outcome", "outcome"], ["since", "since"], ["store", "store"]]) {
    if (args[key] === void 0) continue;
    if (accepted.has(option2)) native[option2] = args[key];
    else local[key] = args[key];
  }
  if (args.writes) {
    if (accepted.has("writes")) native.writes = true;
    else local.writes = true;
  }
  if (args.background === false) {
    const admin = !!args.by && callerMatches("dsh-admin", args.by);
    const notAdmin = !admin && accepted.has("not_by");
    if (notAdmin) native.not_by = "dsh-admin";
    if (!args.writes && (!args.by || mayBeSession(args.by) || admin && !notAdmin)) local.background = false;
  }
  let projects;
  const search = args.project ?? (local.store ? `${local.store}/` : void 0);
  if (search) {
    const store = STORE_SEARCH.exec(search.toLowerCase())?.[1];
    if (store && accepted.has("store") && (native.store === void 0 || native.store === store)) native.store = store;
    else {
      if (!args.project) delete local.store;
      const text8 = search.toLowerCase();
      const names = accepted.has("project") ? await projectNames(layerfs) : null;
      const found = names?.filter((name5) => name5.toLowerCase().includes(text8));
      if (found?.length && found.length <= PROJECT_STREAMS) projects = found.sort();
      else local.project = search;
    }
  }
  const read = async (options, cursor, pageLimit) => {
    try {
      return await layerfs.lfs.home.log({ ...options, ...cursor ? { cursor } : {}, limit: pageLimit, detail: true });
    } catch (error) {
      if ((error?.code === "Unavailable" || error?.code === "Uninitialized" || error?.code === "NotFound") && !args.cursor) return null;
      throw error;
    }
  };
  const parse2 = (page) => {
    let skipped2 = Number(page?.skipped ?? 0);
    const lines3 = [];
    for (const item of page?.items ?? []) {
      const line = lineOfItem(item, writeCalls2);
      if (!line) {
        skipped2++;
        continue;
      }
      lines3.push(line);
    }
    const next = typeof page?.next_cursor === "string" && page.next_cursor ? String(page.next_cursor) : void 0;
    return { lines: lines3, skipped: skipped2, ...next ? { next } : {} };
  };
  if (!projects && Object.keys(local).length === 0) {
    const page = await read(native, args.cursor, limit);
    if (!page) return { lines: [], has_more: false, skipped: 0, source: "layerfs" };
    const { lines: lines3, skipped: skipped2, next } = parse2(page);
    return { lines: lines3, ...next ? { next } : {}, has_more: !!next, skipped: skipped2, source: "layerfs" };
  }
  const keys = projects ?? [""];
  const places = readStreamsCursor(args.cursor, keys);
  const streams = keys.map((key) => {
    const place = places[key];
    return {
      key,
      options: key ? { ...native, project: key } : native,
      pages: [],
      ...place?.c ? { next: place.c } : {},
      done: place === null,
      drop: place?.k ?? 0,
      oldest: Infinity
    };
  });
  const budget = FILTER_BUDGET + keys.length - 1;
  let reads2 = 0, skipped = 0, hidden = false;
  const shown = { ...local };
  delete shown.background;
  const readStream = async (stream) => {
    const start = stream.next;
    const page = await read(stream.options, start, FILTER_SCAN);
    if (!page) {
      stream.done = true;
      return;
    }
    const parsed = parse2(page);
    skipped += parsed.skipped;
    const matching = parsed.lines.filter((line) => matches(line, local));
    if (local.background === false && !hidden) hidden = parsed.lines.some((line) => isBackground(line) && matches(line, shown));
    const dropped = Math.min(stream.drop, matching.length);
    stream.drop -= dropped;
    if (matching.length > dropped) stream.pages.push({ ...start ? { start } : {}, first: dropped, lines: matching.slice(dropped) });
    for (const line of parsed.lines) stream.oldest = Math.min(stream.oldest, line.at);
    if (parsed.next) stream.next = parsed.next;
    else {
      delete stream.next;
      stream.done = true;
    }
    const since = local.since;
    if (since !== void 0 && parsed.lines.some((line) => line.at < since)) stream.done = true;
  };
  const head = (stream) => stream.pages[0]?.lines[0];
  const take = (stream) => {
    const page = stream.pages[0];
    const line = page.lines.shift();
    page.first++;
    if (!page.lines.length) stream.pages.shift();
    return line;
  };
  const lines2 = [];
  let stopped = false;
  for (; ; ) {
    const waiting = streams.filter((s) => !s.done && !head(s));
    if (lines2.length >= limit && streams.some((s) => head(s))) break;
    if (waiting.length) {
      if (reads2 >= budget) {
        stopped = true;
        break;
      }
      const batch = waiting.slice(0, budget - reads2);
      reads2 += batch.length;
      await Promise.all(batch.map(readStream));
      continue;
    }
    const ready = streams.filter((s) => head(s));
    if (!ready.length || lines2.length >= limit) break;
    lines2.push(take(ready.reduce((a, b) => head(b).at > head(a).at ? b : a)));
  }
  if (stopped) {
    const floor = Math.max(...streams.filter((s) => !s.done && !head(s)).map((s) => s.oldest));
    while (lines2.length < limit) {
      const ready = streams.filter((s) => head(s) && head(s).at >= floor);
      if (!ready.length) break;
      lines2.push(take(ready.reduce((a, b) => head(b).at > head(a).at ? b : a)));
    }
  }
  const at = {};
  for (const s of streams) {
    const page = s.pages[0];
    at[s.key] = page ? { ...page.start ? { c: page.start } : {}, k: page.first } : s.done ? null : { ...s.next ? { c: s.next } : {}, k: s.drop };
  }
  const more = Object.values(at).some((place) => place !== null);
  const partial = stopped && !streams.some((s) => head(s));
  return { lines: lines2, ...more ? { next: streamsCursor(at) } : {}, has_more: more, ...partial ? { partial: true } : {}, ...hidden ? { hidden: true } : {}, skipped, source: "layerfs" };
}
async function resetCalls(layerfs) {
  const answer = await layerfs.lfs.home.clear_log({ detail: true });
  clearOutputs(layerfs.outputs);
  return { removed: Number(answer?.line_count ?? 0) };
}
async function callsSince(layerfs, prefix, since) {
  const all = [];
  let cursor;
  for (let round = 0; round < 20; round++) {
    const page = await readCalls(layerfs, { tag: prefix, since, limit: 1e3, ...cursor ? { cursor } : {} });
    all.push(...page.lines);
    if (!page.has_more || !page.next) break;
    cursor = page.next;
  }
  return all;
}
var PROJECT_SCAN = 1e4;
var PLACE_SLACK_MS = 5e3;
async function projectCalls(layerfs, project, known3, limit = 500, scan = PROJECT_SCAN, places = {}) {
  const sandboxes = /* @__PURE__ */ new Set([...known3, ...places.sandboxes ?? []]);
  const windows = /* @__PURE__ */ new Map();
  for (const w of places.handles ?? []) {
    const list3 = windows.get(w.handle) ?? [];
    list3.push({ from: w.from - PLACE_SLACK_MS, to: w.to ?? Infinity });
    windows.set(w.handle, list3);
  }
  const mountedThen = (handle2, at) => !!handle2 && !!windows.get(handle2)?.some((w) => at >= w.from && at <= w.to);
  const lines2 = [];
  let cursor, scanned = 0, has_more = false;
  const sandboxOf3 = (argv) => {
    if (argv[0] !== "workspace" && argv[0] !== "sandbox") return void 0;
    const first = argv[2];
    if (!first || first.includes("/")) return void 0;
    const colon = first.indexOf(":");
    return colon > 0 ? first.slice(0, colon) : first;
  };
  const candidates = [];
  const mounts = [];
  const unmounts = /* @__PURE__ */ new Map();
  const option2 = (argv, name5) => {
    const i = argv.indexOf(`--${name5}`);
    return i > 0 && typeof argv[i + 1] === "string" && !argv[i + 1].startsWith("--") ? argv[i + 1] : void 0;
  };
  while (scanned < scan) {
    const page = await readCalls(layerfs, { limit: Math.min(1e3, scan - scanned), ...cursor ? { cursor } : {} });
    scanned += page.lines.length;
    for (const line of page.lines) {
      const argv = line.argv;
      if (!line.caller?.startsWith("dsh") && !isWrite(line)) continue;
      if (argv[0] === "sandbox" && argv[1] === "create" && argv[2] === project && argv[3]) sandboxes.add(argv[3]);
      if (argv[0] === "workspace" && argv[1] === "mount" && argv[2] === project && line.outcome === "ok") {
        const into = option2(argv, "sandbox") ?? (argv.includes("--host") ? "host" : void 0), name5 = option2(argv, "name");
        if (into && name5) mounts.push({ handle: `${into}:${name5}`, at: line.at });
      }
      if (argv[0] === "workspace" && argv[1] === "unmount" && argv[2]?.includes(":") && line.outcome === "ok") {
        const list3 = unmounts.get(argv[2]) ?? [];
        list3.push(line.at);
        unmounts.set(argv[2], list3);
      }
      if (projectOf(argv) === project) candidates.push({ line });
      else {
        const sandbox = sandboxOf3(argv);
        if (sandbox) candidates.push({ line, sandbox, ...argv[2]?.includes(":") ? { handle: argv[2] } : {} });
      }
    }
    has_more = page.has_more && !!page.next;
    if (!has_more) break;
    cursor = page.next;
  }
  for (const m of mounts) {
    const ended = (unmounts.get(m.handle) ?? []).filter((at) => at >= m.at);
    const list3 = windows.get(m.handle) ?? [];
    list3.push({ from: m.at, to: ended.length ? Math.min(...ended) : Infinity });
    windows.set(m.handle, list3);
  }
  for (const c of candidates) {
    if (c.sandbox && !sandboxes.has(c.sandbox) && !mountedThen(c.handle, c.line.at)) continue;
    lines2.push(c.line);
    if (lines2.length >= limit) break;
  }
  return { lines: lines2, source: "layerfs", scanned, has_more };
}

// src/host/sessions/records.ts
var SessionRecords = class {
  constructor(ctx) {
    this.ctx = ctx;
  }
  ctx;
  /** The backing records service, resolved per call: a reload replaces it. */
  get row() {
    return this.ctx.get?.("layerfsRecords");
  }
  /**
   * Whether the backing store keeps this kind of record. Callers that must
   * refuse, or skip work, when it does not ask before calling.
   */
  supports(op) {
    return typeof this.row?.[op] === "function";
  }
  // ---------------------------------------------------------------- ownership
  /** The project that owns `id` on this DSH (local metadata, no LayerFS call). */
  ownerOf(id) {
    return this.row?.ownerOf?.(id);
  }
  /** The owning project's UUID. */
  projectIdOf(id) {
    return this.row?.projectIdOf?.(id);
  }
  /** Owned session ids, optionally of one project address or UUID. */
  ownedSessionIds(project, projectId) {
    return this.row?.ownedSessionIds?.(project, projectId) ?? [];
  }
  /**
   * Record that `session` (a live session or its id) belongs to `project`, or
   * with `null` to none (ownership only; DSH keeps the log).
   */
  async migrateProject(session, project) {
    await this.row?.migrateProject?.(session, project);
  }
  /** Whether this conversation was deleted here (only an explicit import brings it back). */
  isDeleted(id) {
    return !!this.row?.isDeleted?.(id);
  }
  /** Lift a deletion record (an explicit open or import). */
  undelete(id) {
    this.row?.undelete?.(id);
  }
  /** Delete owned conversations: DSH archives them, their records go, a deletion record stays. @returns the ids removed. */
  async deleteSessions(ids) {
    return await this.row?.deleteSessions?.(ids) ?? [];
  }
  // ----------------------------------------------------------------- identity
  /** The project catalog (live projects, legacy identity checks), when records are kept. */
  get catalog() {
    return this.row?.catalog;
  }
  /** Known projects, with a row for every owner whose project is not listed live. */
  async catalogProjects() {
    return await this.row?.catalogProjects?.() ?? [];
  }
  /**
   * The owning project's row, checked live: throws `ProjectIdentityChanged` when
   * its UUID no longer matches. Undefined for a session no project owns.
   */
  async assertSessionIdentity(id) {
    return await this.row?.assertSessionIdentity?.(id);
  }
  // ------------------------------------------------------- sidecar and receipts
  /**
   * The session's binding sidecar (`binding.json`). `cached` shares the kept
   * value (read only); otherwise a copy. `invocations` is lazy. `snapshot` is a
   * log stat the caller already holds (saves a stat while the sidecar sits beside the log).
   */
  async readSidecar(id, options) {
    return await this.row?.readSidecar?.(id, options);
  }
  /** Change the sidecar under its lock. */
  async updateSidecar(id, fn) {
    await this.row?.updateSidecar?.(id, fn);
  }
  /** The receipts file (`calls.jsonl`), for a tail read; undefined when it cannot be located. */
  async receiptsPath(id) {
    return await Promise.resolve(this.row?.receiptsPath?.(id)).catch(() => void 0);
  }
  /** A page of retained receipts (see `ReceiptPage`). */
  async readReceipts(id, options = {}) {
    const row = this.row;
    if (typeof row?.readReceipts !== "function") throw new CliError("Unavailable", "Project session receipts are not available");
    return await row.readReceipts(id, options);
  }
  /** Append one call's receipt. */
  async recordInvocation(invocation) {
    await this.row?.recordInvocation?.(invocation);
  }
  /** Fold a successful read into the session's read counter. */
  async aggregateInvocation(invocation) {
    await this.row?.aggregateInvocation?.(invocation);
  }
  // ------------------------------------------- an earlier build's projects records
  /** Session folders still holding an earlier build's `projects.json` (read once by the bindings migration). */
  oldProjectsIds() {
    return this.row?.oldProjectsIds?.() ?? [];
  }
  /** One of those records as stored (unchecked), or undefined. */
  readOldProjects(id) {
    return this.row?.readOldProjects?.(id);
  }
  /** Remove a migrated one. */
  removeOldProjects(id) {
    this.row?.removeOldProjects?.(id);
  }
};
function localPersistence(ctx) {
  const persistence = ctx.get?.("sessionPersistence");
  return persistence?.local ?? persistence;
}

// src/host/logs/index.ts
var COMPACT_MS = 1e4;
async function projectPlaces(ctx, project) {
  const rows = await pages((paging) => ctx.layerfs.lfs.workspace.list({ project, detail: true, ...paging })).catch(() => []);
  const sandboxes = /* @__PURE__ */ new Set();
  const handles = [];
  for (const row of rows) {
    const handle2 = typeof row?.workspace === "string" ? row.workspace : "";
    if (!handle2.includes(":")) continue;
    const sandbox = typeof row.sandbox === "string" && row.sandbox ? row.sandbox : handle2.slice(0, handle2.indexOf(":"));
    if (sandbox) sandboxes.add(sandbox);
    const at = typeof row.mounted_at === "string" ? Date.parse(row.mounted_at) : NaN;
    handles.push({ handle: handle2, from: Number.isFinite(at) ? at : 0 });
  }
  return { sandboxes: [...sandboxes], handles };
}
var name = "dsh-layerfs-logs";
var inject = ["layerfs", "layerfsRemote"];
async function facts(ctx, sessionId) {
  const sessions = ctx.get("layerfsSessions");
  const sidecar = await new SessionRecords(ctx).readSidecar(sessionId).catch(() => void 0);
  const local = sessions?.checkpoints?.(sessionId);
  const live = ctx.get("sessions")?.get?.(sessionId);
  let title;
  try {
    const titles = live?.snapshotEvents?.(0)?.filter((e) => e.type === "session/title" && typeof e.data?.title === "string") ?? [];
    title = titles.at(-1)?.data.title;
  } catch {
  }
  title ??= typeof sidecar?.title === "string" ? sidecar.title : void 0;
  return {
    ...title ? { title } : {},
    invocations: Array.isArray(sidecar?.invocations) ? sidecar.invocations : [],
    checkpoints: local?.length ? local : Array.isArray(sidecar?.checkpoints) ? sidecar.checkpoints : []
  };
}
var checkpointLabel = (c, saved) => ({ kind: c.kind, turn: c.turn, changed: c.changed, saved });
async function label(ctx, lines2, outputs) {
  const cache = /* @__PURE__ */ new Map();
  const of = (id) => {
    let f = cache.get(id);
    if (!f) cache.set(id, f = facts(ctx, id));
    return f;
  };
  const out = [];
  const stored = (line) => outputs && line.tag && hasOutput(outputs, line.tag) ? { output: true } : {};
  for (const line of lines2) {
    const owner = parseDshCaller(line.caller);
    const receiptId = receiptOfTag(line.tag);
    if (owner && receiptId) {
      const f = await of(owner.sessionId);
      const receipt = f.invocations.find((i) => i?.id === receiptId);
      const checkpoint = f.checkpoints.find((c) => c.receipt === receiptId);
      const turn = Number.isInteger(receipt?.turn) ? receipt.turn : checkpoint?.turn;
      const dsh = {
        sessionId: owner.sessionId,
        match: "tag",
        ...f.title ? { title: f.title } : {},
        ...receipt?.origin === "tool" || receipt?.origin === "host" ? { origin: receipt.origin } : checkpoint ? { origin: "host" } : {},
        ...Number.isInteger(turn) ? { turn } : {},
        ...typeof receipt?.toolCallId === "string" ? { toolCallId: receipt.toolCallId } : stepOfTag(line.tag) && !stepOfTag(line.tag).startsWith("host.") ? { toolCallId: stepOfTag(line.tag) } : {},
        ...checkpoint ? { checkpoint: checkpointLabel(checkpoint, !!checkpoint.commit && checkpoint.changed > 0) } : {}
      };
      out.push({ ...line, dsh, ...stored(line) });
      continue;
    }
    out.push({ ...line, ...stored(line) });
  }
  return out;
}
function sessionOfBy(by) {
  const first = by?.split(",")[0]?.trim();
  if (!first) return void 0;
  return parseDshCaller(first.endsWith("_") ? first.slice(0, -1) : first)?.sessionId;
}
function receiptLine(receipt) {
  if (!receipt || typeof receipt !== "object" || typeof receipt.id !== "string" || typeof receipt.sessionId !== "string" || !Number.isFinite(receipt.at)) return void 0;
  const words = Array.isArray(receipt.argv) && receipt.argv.length >= 2 && receipt.argv.every((w) => typeof w === "string") ? receipt.argv : void 0;
  const [family, call] = String(receipt.operation ?? "").split(".");
  const argv = words ?? (family && call ? [family, call.replaceAll("_", "-")] : void 0);
  if (!argv) return void 0;
  const version2 = Array.isArray(receipt.versions) ? receipt.versions.find((v) => v && typeof v.id === "string") : void 0;
  const outcome2 = receipt.outcome === "success" ? "ok" : typeof receipt.code === "string" && receipt.code ? receipt.code : receipt.outcome === "unknown" ? "Unknown" : "Failed";
  return {
    v: 1,
    at: receipt.at,
    ms: Number.isFinite(receipt.ms) ? Math.max(0, receipt.ms) : 0,
    client: "cli",
    argv,
    outcome: outcome2,
    ...typeof receipt.kind === "string" ? { kind: receipt.kind } : {},
    ...version2?.kind === "Commit" ? { commit: version2.id } : version2?.kind === "Layer" ? { layer: version2.id } : {},
    ...typeof receipt.caller === "string" && receipt.caller ? { caller: receipt.caller } : {},
    ...typeof receipt.tag === "string" && receipt.tag ? { tag: receipt.tag } : {},
    ...writesCall(argv) ? { writes: true } : {}
  };
}
var RECEIPT_CURSOR = "receipt:";
async function importedLines(ctx, sessionId, args) {
  const sidecar = await new SessionRecords(ctx).readSidecar(sessionId).catch(() => void 0);
  const rows = (Array.isArray(sidecar?.invocations) ? sidecar.invocations : []).filter((r) => r?.imported === true && r.sessionId === sessionId);
  if (!rows.length) return [];
  const { cursor: _cursor, limit: _limit, by, ...filters } = args;
  const lines2 = rows.map(receiptLine).filter((line) => !!line && matches(line, filters) && (!by || !line.caller || callerMatches(line.caller, by)));
  if (!lines2.length) return [];
  const local = /* @__PURE__ */ new Set();
  if (by) {
    let cursor;
    for (let round = 0; round < 20; round++) {
      const page = await readCalls(ctx.layerfs, { by, limit: 1e3, ...cursor ? { cursor } : {} }).catch(() => void 0);
      if (!page) break;
      for (const line of page.lines) if (line.tag) local.add(line.tag);
      if (!page.has_more || !page.next) break;
      cursor = page.next;
    }
  }
  return lines2.filter((line) => !line.tag || !local.has(line.tag)).sort((a, b) => b.at - a.at);
}
async function listPage(ctx, args) {
  const sessionId = sessionOfBy(args.by);
  const limit = args.limit ?? 100;
  if (args.cursor?.startsWith(RECEIPT_CURSOR)) {
    const from = Number(args.cursor.slice(RECEIPT_CURSOR.length));
    if (!sessionId || !Number.isInteger(from) || from < 0) throw Object.assign(new Error("The log cursor is not valid; list from the start"), { code: "InvalidInput" });
    const all2 = await importedLines(ctx, sessionId, args);
    const lines3 = all2.slice(from, from + limit), more2 = from + lines3.length < all2.length;
    return { page: { lines: lines3, ...more2 ? { next: `${RECEIPT_CURSOR}${from + lines3.length}` } : {}, has_more: more2, skipped: 0, source: "layerfs" }, receipts: lines3.length };
  }
  const page = await readCalls(ctx.layerfs, args);
  if (!sessionId || page.has_more) return { page, receipts: 0 };
  const all = await importedLines(ctx, sessionId, args);
  if (!all.length) return { page, receipts: 0 };
  const lines2 = all.slice(0, Math.max(0, limit - page.lines.length)), more = lines2.length < all.length;
  return { page: { ...page, lines: [...page.lines, ...lines2], ...more ? { next: `${RECEIPT_CURSOR}${lines2.length}` } : {}, has_more: more }, receipts: lines2.length };
}
function apply(ctx) {
  let timer, dirty = false;
  const fire = () => {
    if (timer) {
      dirty = true;
      return;
    }
    dirty = false;
    ctx.layerfs.emit(LOGS_EVENT, { at: Date.now() });
    timer = setTimeout(() => {
      timer = void 0;
      if (dirty) fire();
    }, 1e3);
    timer.unref?.();
  };
  ctx.effect(() => () => {
    clearTimeout(timer);
    timer = void 0;
  }, "dsh-layerfs: logs event");
  const outputs = ctx.layerfs.outputs;
  let compactedAt = 0;
  let pending;
  const ended = (file) => {
    const name5 = String(file ?? "");
    if (name5 && !name5.endsWith(".exit") && !name5.endsWith(".json")) return;
    fire();
    if (name5.endsWith(".json") || pending) return;
    const wait = Math.max(RAW_SETTLE_MS + 500, compactedAt + COMPACT_MS - Date.now());
    pending = setTimeout(() => {
      pending = void 0;
      compactedAt = Date.now();
      compactRaw(outputs);
    }, wait);
    pending.unref?.();
  };
  ctx.effect(() => {
    const watchers = [];
    for (const dir of [outputs, join9(outputs, RAW_DIR)]) {
      try {
        mkdirSync5(dir, { recursive: true, mode: 448 });
        const watcher = watch(dir, (_event, file) => ended(file));
        watcher.on("error", () => {
        });
        watcher.unref?.();
        watchers.push(watcher);
      } catch {
      }
    }
    compactRaw(outputs);
    return () => {
      for (const watcher of watchers) watcher.close();
      clearTimeout(pending);
      pending = void 0;
    };
  }, "dsh-layerfs: outputs watch");
  ctx.layerfsRemote.operate(ctx, {
    "logs.list": async (args) => {
      const { page, receipts } = await listPage(ctx, listArgs(args));
      const lines2 = await label(ctx, page.lines, ctx.layerfs.outputs);
      const from = lines2.length - receipts;
      return { ...page, lines: lines2.map((line, index) => index >= from ? { ...line, source: "receipt" } : line) };
    },
    "logs.project": async (args) => {
      const project = typeof args?.project === "string" ? args.project : "";
      if (!/^[^/\s]+\/[^/\s]+$/.test(project)) throw Object.assign(new Error("logs.project needs a project, <store>/<project>"), { code: "InvalidInput" });
      const known3 = Array.isArray(args?.sandboxes) ? args.sandboxes.filter((s) => typeof s === "string" && !!s) : [];
      const limit = Number.isFinite(args?.limit) ? Math.max(1, Math.min(2e3, Math.floor(args.limit))) : 500;
      const page = await projectCalls(ctx.layerfs, project, known3, limit, void 0, await projectPlaces(ctx, project));
      return { ...page, lines: await label(ctx, page.lines, ctx.layerfs.outputs) };
    },
    "logs.output": async (args) => {
      const tag = args?.tag;
      if (!validOutputTag(tag)) throw Object.assign(new Error("logs.output needs the tag of a call made through DSH"), { code: "InvalidInput" });
      return readOutput(ctx.layerfs.outputs, tag);
    },
    "logs.reset": async () => {
      const answer = await resetCalls(ctx.layerfs);
      ctx.layerfs.emit(LOGS_EVENT, { at: Date.now() });
      return answer;
    }
  });
}

// src/host/routes/util.ts
var refuse = (status, code, message) => Object.assign(new Error(message), status === null ? { code } : { status, code });
var backupsOff = () => refuse(410, "Unsupported", "Buckets are checked and backed up on Home \u203A Buckets and the Store page, not from the Doctor page.");
function projectRef(key) {
  const text8 = String(key ?? "");
  const at = text8.indexOf("/");
  const store = text8.slice(0, at);
  const name5 = text8.slice(at + 1);
  if (at <= 0 || !name5 || name5.includes("/") || text8.includes("\0")) {
    throw refuse(400, "InvalidInput", `${JSON.stringify(text8)} is not a project key: write it as <store>/<project>`);
  }
  return { store, name: name5, key: `${store}/${name5}` };
}
var keyOf = (p) => p.project ?? `${p.store}/${p.name}`;
function featuresOf(discovery) {
  const table = Array.isArray(discovery?.calls) ? discovery.calls : [];
  const tokens = Array.isArray(discovery?.identity?.features) ? discovery.identity.features : [];
  const call = (family, name5) => table.find((c) => c.family === family && c.call === name5);
  const optionOf = (family, name5, opt) => call(family, name5)?.options?.find((o) => o.name === opt);
  const option2 = (family, name5, opt) => !!optionOf(family, name5, opt);
  const images = !!call("machine", "images"), imageLoad = !!call("machine", "load_image"), imagePrune = !!call("machine", "prune");
  const imageRefs = optionOf("sandbox", "create", "image")?.kind === "image";
  const sandboxRuntime = tokens.includes("sandbox-runtime");
  return {
    signalStop: table.filter((c) => {
      const e = c;
      return e.stoppable === true || e.form?.stoppable === true;
    }).map((c) => `${c.family}.${c.call}`),
    forceStop: option2("machine", "stop", "force"),
    images,
    imageLoad,
    imagePrune,
    imageRefs,
    createProgress: option2("sandbox", "create", "on_progress"),
    removeProgress: option2("sandbox", "remove", "on_progress"),
    sandboxEnvironments: option2("workspace", "mount", "sandbox") && !call("sandbox", "create")?.args?.some((a) => a.kind === "project"),
    sandboxRuntime,
    imageStage: images && imageLoad && imagePrune && imageRefs && sandboxRuntime ? 1 : 0,
    inspect: { machineLog: !!call("machine", "log"), sandboxLog: !!call("sandbox", "log"), files: !!call("sandbox", "files"), machineFiles: !!call("machine", "files"), machineStats: !!call("machine", "stats") },
    machineSpace: withValues(call("machine", "stats")).includes("space"),
    hostMode: option2("workspace", "mount", "host"),
    workspaceChanges: !!call("workspace", "changes"),
    storeUpgrade: !!call("store", "upgrade"),
    storeFormat: withValues(call("store", "get")).includes("format") && withValues(call("store", "list")).includes("format"),
    formats: formatsOf2(discovery?.identity?.formats)
  };
}
function formatsOf2(f) {
  if (!f || typeof f !== "object") return null;
  const n = (v) => typeof v === "number" && Number.isSafeInteger(v) && v > 0 ? v : null;
  const { sqlite, postgresql } = f;
  return n(sqlite) === null && n(postgresql) === null ? null : { sqlite: n(sqlite), postgresql: n(postgresql) };
}
async function cliFeatures(host) {
  try {
    return featuresOf(await host.discover());
  } catch {
    return featuresOf(null);
  }
}
var Answer = class {
  constructor(status, body) {
    this.status = status;
    this.body = body;
  }
  status;
  body;
};
var BUSY_MS = 3e4;
var SANDBOX_KEEP_MS = 1e4;
var reads = /* @__PURE__ */ new WeakMap();
function invalidateSandbox(lfs, sandbox) {
  const state = reads.get(lfs);
  if (!state) return;
  state.busy.delete(sandbox);
  state.flying.delete(sandbox);
  state.kept.delete(sandbox);
}
var stateOf = (all) => typeof all?.state === "string" ? all.state : typeof all?.state?.state === "string" ? all.state.state : null;
function sandboxObservation(lfs, sandbox, { wait = null } = {}) {
  if (!reads.has(lfs)) reads.set(lfs, { flying: /* @__PURE__ */ new Map(), busy: /* @__PURE__ */ new Map(), kept: /* @__PURE__ */ new Map() });
  const { flying, busy, kept: kept2 } = reads.get(lfs);
  const refused = busy.get(sandbox);
  if (refused && Date.now() - refused.at < BUSY_MS) return Promise.reject(refused.error);
  const good = kept2.get(sandbox);
  if (good && Date.now() - good.at < SANDBOX_KEEP_MS) return Promise.resolve(good.value);
  let read = flying.get(sandbox);
  if (!read) {
    const began = Date.now();
    const current = () => flying.get(sandbox) === read;
    read = lfs.sandbox.get(sandbox, { detail: true, with: ["stats"] }).then(
      (all) => {
        if (current()) {
          busy.delete(sandbox);
          if (kept2.size >= 256) kept2.delete(kept2.keys().next().value);
          if (stateOf(all) !== "busy" && !all?.op) kept2.set(sandbox, { at: began, value: all });
          else kept2.delete(sandbox);
        }
        return all;
      },
      (error) => {
        if (current()) kept2.delete(sandbox);
        if (error?.code === "Busy" && current()) busy.set(sandbox, { at: Date.now(), error });
        throw error;
      }
    ).finally(() => {
      if (current()) flying.delete(sandbox);
    });
    read.started = began;
    flying.set(sandbox, read);
  }
  if (!wait) return read;
  const left = wait - (Date.now() - (read.started ?? Date.now()));
  let timer;
  const late = new Promise((_, reject) => {
    timer = setTimeout(() => reject(refuse(null, "Timeout", `Sandbox ${sandbox} did not answer in ${wait / 1e3} s`)), Math.max(0, left));
  });
  return Promise.race([read, late]).finally(() => clearTimeout(timer));
}
function wire(value) {
  if (value === void 0) return value;
  return JSON.parse(JSON.stringify(value, (_k, v) => typeof v === "bigint" ? { $layerfs: "i64-v1", decimal: String(v) } : v));
}
var stringify = (value) => JSON.stringify(value, (_k, v) => typeof v === "bigint" ? { $layerfs: "i64-v1", decimal: String(v) } : v);

// src/host/routes/workspace-changes.ts
var CHANGE_LINES = 1e3;
var CHANGE_BYTES = 262144;
var LIVE_COMMAND = `if [ -f ".$LFS_PATH" ]; then wc -c < ".$LFS_PATH" | tr -d ' '; head -c ${CHANGE_BYTES} -- ".$LFS_PATH"; else echo -1; fi`;
function cut(text8, size, truncated) {
  const lines2 = text8.split("\n");
  if (truncated && lines2.length > 1) lines2.pop();
  if (lines2.length > CHANGE_LINES + 1 || lines2.length === CHANGE_LINES + 1 && lines2[CHANGE_LINES] !== "") {
    return { text: lines2.slice(0, CHANGE_LINES).join("\n") + "\n", size, binary: false, truncated: true };
  }
  return { text: truncated ? lines2.join("\n") + "\n" : text8, size, binary: false, truncated };
}
function liveSide(stdout) {
  const nl = stdout.indexOf("\n");
  const size = Number((nl < 0 ? stdout : stdout.slice(0, nl)).trim());
  if (!Number.isSafeInteger(size) || size < 0) return null;
  const text8 = nl < 0 ? "" : stdout.slice(nl + 1);
  if (text8.slice(0, 8192).includes("\0")) return { text: null, size, binary: true, truncated: false };
  return cut(text8, size, size > CHANGE_BYTES);
}
function changePath(path) {
  if (!path || !path.startsWith("/") || path.length > 4096 || path.includes("\0") || path.split("/").some((p) => p === "..")) {
    throw refuse(400, "InvalidInput", "A changed path is absolute and inside the Workspace.");
  }
  return path;
}
var CHANGES_PAGE = 500;
async function workspaceChanges(host, lfs, ws, query) {
  if (!ws) throw refuse(400, "InvalidInput", "name the Workspace");
  if (!(await cliFeatures(host)).workspaceChanges) throw refuse(501, "Unsupported", "This LayerFS build has no `workspace changes`: its Workspace changes are listed by one bounded read.");
  const asked = Number(query.get("limit") ?? CHANGES_PAGE);
  const limit = Number.isSafeInteger(asked) && asked >= 1 && asked <= 1e3 ? asked : CHANGES_PAGE;
  const cursor = query.get("cursor");
  const answer = await lfs.workspace.changes(ws, { detail: true, limit, ...cursor ? { cursor } : {} });
  const items = (Array.isArray(answer?.items) ? answer.items : []).filter((i) => typeof i?.path === "string" && (i.change === "added" || i.change === "modified" || i.change === "removed")).map((i) => ({ path: i.path, change: i.change, ...i.type === "dir" ? { type: "dir" } : {} }));
  return { items, next_cursor: typeof answer?.next_cursor === "string" ? answer.next_cursor : null, partial: answer?.partial === true };
}
async function workspaceChange(read, ws, body) {
  if (!ws) throw refuse(400, "InvalidInput", "name the Workspace");
  const text8 = (key) => typeof body[key] === "string" && body[key] ? body[key] : null;
  const path = changePath(text8("path"));
  const change = text8("change");
  if (change !== "added" && change !== "modified" && change !== "removed") throw refuse(400, "InvalidInput", "change is added, modified or removed");
  const project = text8("project"), branch = text8("branch"), at = text8("at");
  const committed = async () => {
    if (change === "added" || !project || !branch) return null;
    try {
      const w = await read.file(project, branch, path, at, 1);
      if (w.binary) return { text: null, size: w.size ?? null, binary: true, truncated: false };
      return cut(w.text ?? "", w.size ?? null, w.next_line != null);
    } catch {
      return null;
    }
  };
  const current = async () => {
    if (change === "removed") return null;
    const answer = await read.exec(ws, LIVE_COMMAND, { env: { LFS_PATH: path }, detail: true });
    return liveSide(typeof answer?.stdout === "string" ? answer.stdout : "");
  };
  const [before, after] = await Promise.all([committed(), current()]);
  return { path, change, before, after };
}

// src/host/routes/workspace-files.ts
var FOLDER_ENTRIES = 2e3;
var FOLDER_ROWS = 5e4;
var join10 = (folder, name5) => folder === "/" ? `/${name5}` : `${folder}/${name5}`;
function folderOf(path, committed, changes) {
  const prefix = path === "/" ? "/" : `${path}/`;
  const byName = /* @__PURE__ */ new Map();
  for (const c of committed) {
    const name5 = String(c.path).split("/").filter(Boolean).at(-1);
    if (!name5) continue;
    byName.set(name5, { name: name5, path: join10(path, name5), type: c.type === "dir" ? "dir" : "file", change: null, inside: 0 });
  }
  const known3 = new Set(byName.keys());
  for (const c of changes) {
    if (!c.path.startsWith(prefix) || c.path === path) continue;
    const parts = c.path.slice(prefix.length).split("/");
    const name5 = parts[0];
    if (!name5) continue;
    let entry = byName.get(name5);
    if (!entry) {
      entry = { name: name5, path: join10(path, name5), type: parts.length > 1 || c.type === "dir" ? "dir" : "file", change: null, inside: 0 };
      byName.set(name5, entry);
    }
    if (parts.length === 1) {
      entry.change = c.change;
      if (c.type === "dir") entry.type = "dir";
    } else {
      entry.type = "dir";
      entry.inside++;
    }
  }
  for (const entry of byName.values()) if (!known3.has(entry.name) && entry.change === null) entry.change = "added";
  return [...byName.values()].sort((a, b) => a.type === b.type ? a.name.localeCompare(b.name) : a.type === "dir" ? -1 : 1);
}
var codeOf = (e) => e && typeof e === "object" && "code" in e ? String(e.code) : "";
async function workspaceFolder(host, lfs, ws, query) {
  if (!ws) throw refuse(400, "InvalidInput", "name the Workspace");
  const path = changePath(query.get("path") || "/").replace(/\/+$/, "") || "/";
  const project = query.get("project"), branch = query.get("branch");
  if (!project || !branch) throw refuse(400, "InvalidInput", "name the Workspace's project and Branch");
  if (!(await cliFeatures(host)).workspaceChanges) throw refuse(501, "Unsupported", "This LayerFS build has no `workspace changes`: a Workspace's files are listed with it.");
  let at = query.get("at") || null;
  if (!at) {
    const status = await lfs.workspace.status(ws, { detail: true }).catch(() => null);
    at = typeof status?.commit === "string" ? status.commit : null;
  }
  const committed = async () => {
    const read = async (pin) => {
      const items = [];
      let cursor = null;
      do {
        const page = await lfs.file.list(project, branch, path, { limit: 1e3, ...pin ? { at: pin } : {}, ...cursor ? { cursor } : {} });
        items.push(...Array.isArray(page?.items) ? page.items : []);
        cursor = typeof page?.next_cursor === "string" ? page.next_cursor : null;
      } while (cursor && items.length < FOLDER_ENTRIES);
      return { items, cut: cursor !== null, at: pin };
    };
    try {
      return await read(at);
    } catch (error) {
      if (codeOf(error) === "NotFound" && !at) return { items: [], cut: false, at };
      if (!at) throw error;
    }
    try {
      return await read(null);
    } catch (error) {
      if (codeOf(error) === "NotFound") return { items: [], cut: false, at };
      throw error;
    }
  };
  const changed2 = async () => {
    const items = [];
    let cursor = null, partial = false, rows = 0;
    do {
      const page = await lfs.workspace.changes(ws, { path, limit: 1e3, ...cursor ? { cursor } : {} });
      for (const i of Array.isArray(page?.items) ? page.items : []) {
        if (typeof i?.path === "string" && (i.change === "added" || i.change === "modified" || i.change === "removed")) items.push({ path: i.path, change: i.change, ...i.type === "dir" ? { type: "dir" } : {} });
      }
      partial ||= page?.partial === true;
      cursor = typeof page?.next_cursor === "string" ? page.next_cursor : null;
      rows += 1e3;
    } while (cursor && rows < FOLDER_ROWS);
    return { items, partial: partial || cursor !== null };
  };
  const [base, changes] = await Promise.all([committed(), changed2()]);
  return { path, items: folderOf(path, base.items, changes.items), at: base.at, cut: base.cut, partial: changes.partial };
}

// src/host/routes/commands.ts
import { createHash as createHash4, randomBytes } from "node:crypto";
import { mkdirSync as mkdirSync6, readFileSync as readFileSync7, readdirSync as readdirSync3, renameSync as renameSync5, rmSync as rmSync2, writeFileSync as writeFileSync5 } from "node:fs";
import { join as join11 } from "node:path";
var KEEP = 50;
var TAIL = 64 * 1024;
var MAX_COMMAND = 8 * 1024;
function sandboxOfWs(ws) {
  const text8 = typeof ws === "string" ? ws : "";
  const at = text8.indexOf(":");
  if (at <= 0 || at === text8.length - 1 || text8.includes("\0")) throw refuse(400, "InvalidInput", "A Workspace is named <sandbox>:<name or path>.");
  return text8.slice(0, at);
}
var SAFE_NAME = /^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/;
var REPLACEMENT = /�/g;
function binaryText(text8) {
  if (text8.includes("\0")) return true;
  return (text8.match(REPLACEMENT)?.length ?? 0) > text8.length * 0.1;
}
function decodeTail(bytes, cut2) {
  let kept2 = bytes;
  if (cut2) {
    let i = 0;
    while (i < 3 && i < kept2.length && (kept2[i] & 192) === 128) i++;
    kept2 = kept2.subarray(i);
  }
  if (kept2.includes(0)) return { text: "", binary: true };
  const text8 = kept2.toString("utf8");
  return binaryText(text8) ? { text: "", binary: true } : { text: text8, binary: false };
}
var Tail = class {
  chunks = [];
  kept = 0;
  total = 0;
  push(chunk) {
    this.total += chunk.length;
    this.chunks.push(chunk);
    this.kept += chunk.length;
    while (this.kept - (this.chunks[0]?.length ?? 0) >= TAIL) this.kept -= this.chunks.shift().length;
  }
  read() {
    const all = Buffer.concat(this.chunks);
    const kept2 = all.subarray(Math.max(0, all.length - TAIL));
    return decodeTail(kept2, this.total > kept2.length);
  }
};
function output(run) {
  const out = run.out.read();
  const err = run.err.read();
  return {
    stdout: out.text,
    stderr: err.text,
    stdoutBytes: run.out.total,
    stderrBytes: run.err.total,
    stdoutBinary: out.binary,
    stderrBinary: err.binary
  };
}
var newestFirst = (a, b) => b.startedAt - a.startedAt;
var SandboxCommands = class {
  constructor(host) {
    this.host = host;
  }
  host;
  live = /* @__PURE__ */ new Map();
  /** Each Workspace's log as read or written, keyed by ws. */
  loaded = /* @__PURE__ */ new Map();
  base() {
    return join11(this.host.jobs, "sandbox-commands");
  }
  dir(sandbox) {
    if (!SAFE_NAME.test(sandbox)) throw refuse(400, "InvalidInput", `${JSON.stringify(sandbox)} is not a Sandbox name.`);
    return join11(this.base(), sandbox);
  }
  file(ws) {
    const dir = this.dir(sandboxOfWs(ws));
    return join11(dir, `${createHash4("sha1").update(ws).digest("hex").slice(0, 16)}.json`);
  }
  /** Atomically writes a Workspace's log. */
  put(ws, commands) {
    const file = this.file(ws);
    mkdirSync6(this.dir(sandboxOfWs(ws)), { recursive: true });
    const temp = `${file}.${process.pid}.tmp`;
    writeFileSync5(temp, JSON.stringify({ version: 2, ws, commands }, null, 1));
    renameSync5(temp, file);
  }
  /** A Workspace's log file as stored (no live overlay, no caching). */
  load(ws) {
    try {
      const parsed = JSON.parse(readFileSync7(this.file(ws), "utf8"));
      if (parsed?.ws !== ws || !Array.isArray(parsed?.commands)) return [];
      return parsed.commands.filter((c) => c?.ws === ws);
    } catch (error) {
      if (error?.code !== "ENOENT" && !(error instanceof SyntaxError)) throw error;
      return [];
    }
  }
  /** A Workspace's log, newest first (cached; entries normalized). */
  read(ws) {
    let all = this.loaded.get(ws);
    if (all) return all;
    all = this.load(ws);
    for (const c of all) {
      if (c.state === "running" && !this.live.has(c.id)) c.state = "unknown";
      if (typeof c.stdoutBinary !== "boolean") c.stdoutBinary = binaryText(c.stdout ?? "");
      if (typeof c.stderrBinary !== "boolean") c.stderrBinary = binaryText(c.stderr ?? "");
      if (c.stdoutBinary) c.stdout = "";
      if (c.stderrBinary) c.stderr = "";
    }
    this.loaded.set(ws, all);
    return all;
  }
  save(ws) {
    try {
      const all = this.read(ws).slice(0, KEEP);
      this.loaded.set(ws, all);
      this.put(ws, all);
    } catch (error) {
      this.host.log(`sandbox-commands ${ws}: ${error?.message ?? error}`);
    }
  }
  /** Entries with live runs' output so far. */
  view(entries2) {
    return entries2.map((c) => {
      const run = this.live.get(c.id);
      return run ? { ...c, ...output(run) } : c;
    });
  }
  /** One Workspace's commands, newest first (running ones with their output so far). */
  listWorkspace(ws) {
    this.file(ws);
    return { items: this.view(this.read(ws)) };
  }
  /** The Sandbox's commands across its Workspaces, newest first, at most {@link KEEP}. */
  list(sandbox) {
    const dir = this.dir(sandbox);
    const workspaces = /* @__PURE__ */ new Set();
    for (const ws of this.loaded.keys()) if (sandboxOfWs(ws) === sandbox) workspaces.add(ws);
    let names = [];
    try {
      names = readdirSync3(dir);
    } catch (error) {
      if (error?.code !== "ENOENT") throw error;
    }
    for (const name5 of names) {
      if (!/^[0-9a-f]{16}\.json$/.test(name5)) continue;
      try {
        const ws = JSON.parse(readFileSync7(join11(dir, name5), "utf8"))?.ws;
        if (typeof ws === "string" && sandboxOfWs(ws) === sandbox) workspaces.add(ws);
      } catch {
      }
    }
    const all = [...workspaces].flatMap((ws) => this.read(ws)).sort(newestFirst).slice(0, KEEP);
    return { items: this.view(all) };
  }
  /** Whether this host runs a command in Workspace `ws`. */
  running(ws) {
    for (const run of this.live.values()) if (run.entry.ws === ws) return true;
    return false;
  }
  /** Whether this host started LayerFS exec `execId` in Workspace `ws` (running now, or in its kept log). */
  started(ws, execId) {
    for (const run of this.live.values()) if (run.entry.ws === ws && run.entry.execId === execId) return true;
    try {
      return this.read(ws).some((c) => c.execId === execId);
    } catch {
      return false;
    }
  }
  /** Refuses 409 CommandRunning while this host runs a command in `ws`. */
  assertIdle(ws, doing = "Wait for it to end or cancel it first.") {
    if (this.running(ws)) throw refuse(409, "CommandRunning", `A command is running in ${ws}. ${doing}`);
  }
  /** Start `command` in Workspace `ws`; answers the running entry. */
  start(ws, body) {
    const sandbox = sandboxOfWs(ws);
    this.file(ws);
    const command2 = typeof body?.command === "string" ? body.command.trim() : "";
    if (!command2) throw refuse(400, "InvalidInput", "Enter a command.");
    if (command2.length > MAX_COMMAND) throw refuse(400, "InvalidInput", `A command is at most ${MAX_COMMAND} characters.`);
    this.assertIdle(ws);
    const entry = {
      id: `dsh-${randomBytes(8).toString("hex")}`,
      ws,
      sandbox,
      command: command2,
      state: "running",
      startedAt: Date.now(),
      finishedAt: null,
      exitCode: null,
      stdout: "",
      stderr: "",
      stdoutBytes: 0,
      stderrBytes: 0,
      stdoutBinary: false,
      stderrBinary: false,
      error: null,
      execId: null
    };
    const run = { entry, out: new Tail(), err: new Tail() };
    this.read(ws).unshift(entry);
    this.live.set(entry.id, run);
    this.save(ws);
    this.forgetSandbox(sandbox);
    this.host.emit("sandbox-command", { type: "sandbox-command", sandbox, ws, id: entry.id, state: "running" });
    const finish = (patch) => {
      Object.assign(entry, patch, { finishedAt: Date.now() }, output(run));
      this.live.delete(entry.id);
      if (this.loaded.get(ws)?.includes(entry)) this.save(ws);
      this.forgetSandbox(sandbox);
      this.host.emit("sandbox-command", { type: "sandbox-command", sandbox, ws, id: entry.id, state: entry.state });
    };
    const chunk = (c) => Buffer.isBuffer(c) ? c : Buffer.from(String(c));
    let exec;
    try {
      exec = Promise.resolve(this.host.lfs().workspace.exec(ws, command2, {
        detail: true,
        // the start event names the exec id `workspace cancel --exec` takes
        on_progress: (p) => {
          if (typeof p?.exec === "string" && p.exec) {
            entry.execId = p.exec;
            this.save(ws);
          }
        }
      }));
    } catch (error) {
      exec = Promise.reject(error);
    }
    void exec.then(
      (result) => {
        if (typeof result?.stdout === "string") run.out.push(chunk(result.stdout));
        if (typeof result?.stderr === "string") run.err.push(chunk(result.stderr));
        if (typeof result?.stdout_bytes === "number") run.out.total = result.stdout_bytes;
        if (typeof result?.stderr_bytes === "number") run.err.total = result.stderr_bytes;
        if (typeof result?.exec === "string" && result.exec) entry.execId = result.exec;
        const code = typeof result?.exit_code === "number" ? result.exit_code : null;
        finish({ state: result?.cancelled === true ? "cancelled" : "exited", exitCode: code });
      },
      // a lost reply is `Unknown` with the exec id: the command may still run, nothing runs it again
      (error) => {
        if (typeof error?.detail?.exec === "string") entry.execId = error.detail.exec;
        finish({ state: error?.code === "Unknown" ? "unknown" : "failed", error: { code: String(error?.code ?? "Failed"), message: String(error?.message ?? error), ...fixOf(error) } });
      }
    );
    return { ...entry };
  }
  /** Drop the Sandbox's kept sandbox.get answer (util.ts SANDBOX_KEEP_MS): what runs there changed. */
  forgetSandbox(sandbox) {
    try {
      invalidateSandbox(this.host.lfs(), sandbox);
    } catch {
    }
  }
  /**
   * `workspace cancel --exec` for one of this host's running commands, by the
   * exec id its start event named. Before that event there is nothing to name
   * (cancelling the whole Workspace would end other clients' commands): 409.
   */
  async cancel(ws, body) {
    sandboxOfWs(ws);
    const id = typeof body?.id === "string" ? body.id : "";
    const run = this.live.get(id);
    if (!run || run.entry.ws !== ws) throw refuse(404, "NotFound", "That command is not running.");
    if (!run.entry.execId) throw refuse(409, "Busy", "The command has not started yet; cancel it again in a moment.");
    return this.host.lfs().workspace.cancel(ws, { exec: run.entry.execId, detail: true });
  }
  /** After a successful unmount: drops the Workspace's log and tells clients to re-read. */
  unmounted(ws) {
    const sandbox = sandboxOfWs(ws);
    this.loaded.delete(ws);
    try {
      rmSync2(this.file(ws), { force: true });
    } catch (error) {
      this.host.log(`sandbox-commands ${ws}: ${error?.message ?? error}`);
    }
    this.host.emit("sandbox-command", { type: "sandbox-command", sandbox, ws, id: null, state: "unmounted" });
  }
  /** After a successful close: drops the Sandbox's logs. */
  closed(sandbox) {
    if (!SAFE_NAME.test(sandbox)) return;
    for (const ws of [...this.loaded.keys()]) if (sandboxOfWs(ws) === sandbox) this.loaded.delete(ws);
    try {
      rmSync2(this.dir(sandbox), { recursive: true, force: true });
    } catch (error) {
      this.host.log(`sandbox-commands ${sandbox}: ${error?.message ?? error}`);
    }
  }
  /** Commands still running here. */
  busy() {
    return this.live.size > 0;
  }
};

// src/shared/doctor.ts
var KINDS = ["home", "machine", "worker", "sandbox", "daemon", "workspace", "store", "store_reach", "project"];
var LISTS = {
  machines: "machine",
  workers: "worker",
  sandboxes: "sandbox",
  daemons: "daemon",
  workspaces: "workspace",
  stores: "store",
  store_reaches: "store_reach",
  projects: "project"
};
var SAFETIES = ["read", "safe", "disruptive", "destructive"];
var confirms = (safety) => safety !== "read" && safety !== "safe";
var SAFETY_RANK = { read: 0, safe: 1, disruptive: 2, destructive: 3 };
function safetyOf(remedy) {
  const steps = Array.isArray(remedy?.steps) ? remedy.steps : [];
  let worst = SAFETY_RANK[remedy?.safety] ?? 3;
  for (const s of steps) worst = Math.max(worst, SAFETY_RANK[s?.safety] ?? 3);
  return SAFETIES[worst];
}
var backupRemedy = (remedy) => Array.isArray(remedy?.steps) && remedy.steps.some((s) => typeof s?.call === "string" && /^backup[.:]/.test(s.call));
function idOf(node) {
  if (!node || typeof node !== "object") return null;
  const n = node;
  if (typeof n.id === "string" && n.id) return n.id;
  for (const kind of KINDS) if (kind !== "home" && typeof n[kind] === "string" && n[kind]) return `${kind}:${n[kind]}`;
  return null;
}
function parseId(id) {
  if (id === "home") return { kind: "home", name: "" };
  const at = id.indexOf(":");
  const kind = id.slice(0, at);
  return at > 0 && KINDS.includes(kind) ? { kind, name: id.slice(at + 1) } : null;
}
function listsOf(node) {
  const out = [];
  for (const [list3, kind] of Object.entries(LISTS)) {
    const v = node?.[list3];
    if (Array.isArray(v)) out.push([list3, kind, v.filter((x) => !!x && typeof x === "object")]);
  }
  return out;
}
function nodesOf(root, parent = null, into = []) {
  const id = idOf(root) ?? (parent === null ? "home" : null);
  if (!id) return into;
  into.push({ id, parent, node: root });
  for (const [, , list3] of listsOf(root)) for (const child of list3) nodesOf(child, id, into);
  return into;
}
var FAMILY = { home: "home", machine: "machine", store: "store", sandbox: "sandbox", workspace: "workspace", project: "project" };
var TAKES_FULL = ["home", "machine", "store", "sandbox"];
var hasDoctor = (kind) => !!FAMILY[kind];
function doctorArgv(kind, name5) {
  const family = FAMILY[kind];
  if (!family || kind === "home" !== !name5) return null;
  return [family, "doctor", "--detail", ...TAKES_FULL.includes(kind) ? ["--full"] : [], "--progress", ...kind === "home" ? [] : ["--", name5]];
}
var TREE_KINDS = ["machine", "store", "sandbox"];
function treeArgv(kind, name5) {
  return TREE_KINDS.includes(kind) && name5 ? [kind, "tree", "--full", "--detail", "--", name5] : null;
}
function verifyArgv(kind, name5) {
  if (kind === "store" ? !/^[^/:@]+$/.test(name5) : !/^[^/:@]+\/[^/:@]+$/.test(name5)) return null;
  return [kind, "verify", "--progress", "--", name5];
}
function hasDoctorCalls(calls) {
  const has2 = (family, call) => (calls ?? []).some((c) => !!c && typeof c === "object" && c.family === family && c.call === call);
  return has2("machine", "tree") && has2("store", "verify") && has2("workspace", "doctor");
}
function doctorTargetOf(id, parentOf) {
  for (let at = id; at; at = parentOf(at)) {
    const p = parseId(at);
    if (p && hasDoctor(p.kind)) return { kind: p.kind, name: p.kind === "home" ? null : p.name };
  }
  return null;
}
var isVerifyAnswer = (v) => !!v && typeof v === "object" && typeof v.store === "string" && Array.isArray(v.layers) && Array.isArray(v.problems);
function verdictsOf(runs, parentOf) {
  const out = /* @__PURE__ */ new Map();
  const done = runs.filter((r) => r.answer && typeof r.ended === "number").sort((a, b) => a.ended - b.ended);
  for (const run of done) {
    const nodes = nodesOf(run.answer);
    const root = nodes[0]?.id;
    if (!root) continue;
    const under = (id) => {
      for (let at = id, guard = 0; at && guard < 64; guard++) {
        if (at === root) return true;
        at = out.get(at)?.parent ?? parentOf?.(at) ?? null;
      }
      return false;
    };
    for (const id of [...out.keys()]) if (under(id)) out.delete(id);
    for (const n of nodes) {
      const parent = n.parent ?? out.get(n.id)?.parent ?? parentOf?.(n.id) ?? null;
      out.set(n.id, { node: n.node, parent, at: run.ended });
    }
  }
  return out;
}

// src/host/routes/doctor.ts
var CHECK_LANE = { name: "doctor", limit: 4 };
var VERIFY_LANE = { name: "doctor-verify", limit: 2 };
var TREE_TIMEOUT_MS = 3e4;
var MOST_RUNS = 64;
var MOST_KEPT = 5e3;
var invalid2 = (message) => refuse(400, "InvalidInput", message);
var unsupported = () => refuse(501, "Unsupported", "This LayerFS runtime has no `tree`, `doctor --full` and `verify` calls (LayerFS #896, #897); the Doctor page needs a newer runtime.");
var ID = /^[A-Za-z0-9_-]{8,64}$/;
var NAME = /^[A-Za-z0-9][\w.:/@-]{0,255}$/;
var keyOf2 = (kind, name5) => `${kind}:${name5 ?? ""}`;
function failureOf(error) {
  const code = typeof error?.code === "string" ? error.code : null;
  const reason = code === "Timeout" || error?.transport === "transport-unknown" && error?.detail?.timeout ? "timeout" : code === "Busy" && (error?.transport ?? "refusal") === "refusal" ? "busy" : "lost";
  return { reason, code, ...typeof error?.message === "string" ? { message: error.message } : {} };
}
function progressOf2(p, withNode) {
  if (!p || typeof p.phase !== "string") return null;
  const total = typeof p.total === "number" && p.total > 0 ? p.total : null;
  const out = { phase: p.phase, done: Number(p.done) || 0, total };
  if (withNode) {
    if (!idOf(p.node)) return null;
    out.node = p.node;
  }
  return out;
}
var DoctorChecks = class {
  constructor(host, run = execute, options = {}) {
    this.host = host;
    this.run = run;
    this.budgetMs = options.budgetMs ?? 3e5;
    this.treeKeepMs = options.treeKeepMs ?? 2e3;
    this.stopGraceMs = options.stopGraceMs ?? 1e4;
  }
  host;
  run;
  live = /* @__PURE__ */ new Map();
  last = /* @__PURE__ */ new Map();
  remedies = /* @__PURE__ */ new Map();
  verifying = /* @__PURE__ */ new Map();
  verified = /* @__PURE__ */ new Map();
  tree = { at: 0 };
  /** Parent links from the records tree and the place trees read, for answers that list a subtree differently. */
  parents = /* @__PURE__ */ new Map();
  /** `<node>|<remedy id>` → the doctor run whose answer offered it when it ran: a remedy runs once per answer. */
  ranFrom = /* @__PURE__ */ new Map();
  budgetMs;
  treeKeepMs;
  stopGraceMs;
  /** Whether a doctor call, a remedy or a Verify runs now. */
  busy() {
    return this.live.size > 0 || this.verifying.size > 0 || [...this.remedies.values()].some((r) => r.state === "running");
  }
  /** Ends every running call (host shutdown). */
  close() {
    for (const l of [...this.live.values(), ...this.verifying.values()]) {
      l.asked = true;
      l.stop.abort();
    }
  }
  async route(method, parts, body) {
    const [what, id, verb, ...rest] = parts;
    if (what === "tree" && method === "GET" && !id) return this.readTree();
    if (what === "tree" && method === "GET" && id && verb && !rest.length) {
      let name5;
      try {
        name5 = decodeURIComponent(verb);
      } catch {
        throw invalid2("That is not a name.");
      }
      return this.readPlace(id, name5);
    }
    if (rest.length) return void 0;
    if (what === "results" && !id && method === "GET") return this.results();
    if (what === "runs" && !id && method === "POST") return this.start(body ?? {});
    if (what === "runs" && id && verb === "stop" && method === "POST") return this.stop(this.live, id);
    if (what === "remedies" && !id && method === "POST") return this.remedy(body ?? {});
    if (what === "verifies" && !id && method === "POST") return this.verify(body ?? {});
    if (what === "verifies" && id && verb === "stop" && method === "POST") return this.stop(this.verifying, id);
    return void 0;
  }
  // ---------------------------------------------------------------- the tree
  async supported() {
    if (!hasDoctorCalls((await this.host.discover()).calls)) throw unsupported();
  }
  /** The home's records as one tree: no doctor, no probe. One read at a time; its answer serves every reader for `treeKeepMs`. */
  readTree() {
    if (this.tree.value && Date.now() - this.tree.at < this.treeKeepMs) return Promise.resolve(this.tree.value);
    if (this.tree.pending) return this.tree.pending;
    const pending = (async () => {
      await this.supported();
      const answer = await this.run(this.host.lfs().spec, ["home", "get", "--with", "tree", "--detail"], { read: true, timeout: TREE_TIMEOUT_MS });
      const tree = answer?.tree;
      if (!tree || typeof tree !== "object") throw unsupported();
      const value = {
        at: Date.now(),
        home: {
          home: String(answer.home ?? this.host.home),
          state: String(answer.state ?? "unknown"),
          version: typeof answer.version === "string" ? answer.version : null,
          generation: typeof answer.generation === "number" ? answer.generation : null,
          reason: typeof answer.reason === "string" ? answer.reason : null,
          fix: typeof answer.fix === "string" ? answer.fix : null
        },
        tree
      };
      this.learn(value.tree, "home");
      this.tree = { at: value.at, value };
      return value;
    })();
    this.tree.pending = pending;
    void pending.catch(() => {
    }).finally(() => {
      if (this.tree.pending === pending) delete this.tree.pending;
    });
    return pending;
  }
  /** One place and everything under it, from its `tree` call. */
  async readPlace(kind, name5) {
    if (!NAME.test(name5)) throw invalid2("That is not a name.");
    const argv = treeArgv(kind, name5);
    if (!argv) throw invalid2(`${kind} has no tree call.`);
    await this.supported();
    const node = await this.run(this.host.lfs().spec, argv, { read: true, timeout: TREE_TIMEOUT_MS });
    const root = idOf(node);
    if (!root) throw refuse(502, "Failed", `\`${kind} tree\` answered without a node.`);
    this.learn(node, root);
    return { at: Date.now(), node };
  }
  /** Records parent links of a tree (each node's id under its parent's). */
  learn(node, id) {
    for (const [list3] of Object.entries(node).filter(([, v]) => Array.isArray(v))) {
      for (const child of node[list3]) {
        const cid = idOf(child);
        if (!cid) continue;
        this.parents.set(cid, id);
        this.learn(child, cid);
      }
    }
  }
  results() {
    return {
      last: [...this.last.values()],
      running: [...this.live.values()].map((l) => l.run),
      remedies: [...this.remedies.values()],
      verifies: [...this.verified.values(), ...[...this.verifying.values()].map((l) => l.run)]
    };
  }
  // ---------------------------------------------------------------- doctor calls
  /** Starts each named doctor call once. A target already being checked is not started twice: its id comes back in `already`. */
  start(input) {
    const list3 = Array.isArray(input?.runs) ? input.runs : [];
    if (!list3.length || list3.length > MOST_RUNS) throw invalid2(`Name 1 to ${MOST_RUNS} doctor calls.`);
    const group = input.group == null ? null : String(input.group);
    if (group !== null && !/^[\w:-]{1,80}$/.test(group)) throw invalid2("The group must be an id.");
    const seen = /* @__PURE__ */ new Set();
    const wanted = list3.map((r) => {
      const kind = r?.kind;
      const name5 = r?.name == null || kind === "home" ? null : String(r.name);
      if (typeof r?.id !== "string" || !ID.test(r.id) || seen.has(r.id) || this.live.has(r.id)) throw invalid2("Each doctor call needs its own id.");
      seen.add(r.id);
      if (kind === "bucket") throw backupsOff();
      if (!KINDS.includes(kind)) throw invalid2(`${String(r?.kind)} is not a kind of node.`);
      if (name5 !== null && !NAME.test(name5)) throw invalid2("That is not a name.");
      const argv = doctorArgv(kind, name5);
      if (!argv) throw invalid2(kind === "home" ? "The home doctor takes no name." : `A ${kind} has no doctor of its own, or no name was given.`);
      return { id: r.id, kind, name: name5, argv };
    });
    const busy = new Set([...this.live.values()].map((l) => keyOf2(l.run.kind, l.run.name)));
    const runs = [];
    const already = [];
    for (const w of wanted) {
      if (busy.has(keyOf2(w.kind, w.name))) {
        already.push(w.id);
        continue;
      }
      busy.add(keyOf2(w.kind, w.name));
      runs.push({ ...this.launch(w.id, w.kind, w.name, group, w.argv) });
    }
    return new Answer(202, { runs, already });
  }
  launch(id, kind, name5, group, argv) {
    const run = { id, kind, name: name5, group, state: "queued", started: Date.now(), ended: null };
    const live = { run, child: null, stop: new AbortController(), asked: false };
    this.live.set(id, live);
    this.emit("doctor-run", run);
    void this.drive(live, argv);
    return run;
  }
  emit(type, data, more = {}) {
    this.host.emit(type, wire({ type, ...data, ...more }));
  }
  async drive(live, argv) {
    const { run } = live;
    const storeRead = run.kind === "store" ? run.name : run.kind === "project" ? run.name.split("/")[0] : void 0;
    let answer;
    let failure;
    try {
      const got = await this.run(this.host.lfs().spec, argv, {
        read: true,
        lane: CHECK_LANE,
        signal: live.stop.signal,
        timeout: this.budgetMs,
        ...storeRead ? { storeRead } : {},
        onSpawn: (child) => {
          live.child = child;
          if (live.asked) child.kill("SIGTERM");
          if (run.state === "queued") {
            run.state = "running";
            this.emit("doctor-run", run);
          }
        },
        onProgress: (p) => {
          const progress = progressOf2(p, true);
          if (progress) this.emit("doctor-run", { ...run, state: "running" }, { progress });
        }
      });
      if (idOf(got) || got && typeof got === "object" && typeof got.status === "string") answer = got;
      else failure = { reason: "lost", code: "InvalidAnswer" };
    } catch (error) {
      if (!live.asked) failure = failureOf(error);
    }
    clearTimeout(live.timer);
    run.ended = Date.now();
    run.state = answer ? "done" : live.asked ? "stopped" : "failed";
    this.live.delete(run.id);
    const more = { ...answer ? { answer } : {}, ...answer && live.asked ? { stopped: true } : {}, ...failure ? { failure } : {} };
    if (run.state !== "stopped") {
      const key = keyOf2(run.kind, run.name);
      this.last.delete(key);
      this.last.set(key, { ...run, ...more });
      if (this.last.size > MOST_KEPT) this.last.delete(this.last.keys().next().value);
    }
    this.emit("doctor-run", run, more);
  }
  /** Stop or Cancel: SIGTERM, on which LayerFS answers what it reached; dropped if it has not answered within the grace. */
  stop(table, id) {
    const live = table.get(id);
    if (!live) throw refuse(404, "NotFound", "That call is not running.");
    if (live.asked) return { stopped: true };
    live.asked = true;
    if (live.child) live.child.kill("SIGTERM");
    else live.stop.abort();
    live.timer = setTimeout(() => live.stop.abort(), this.stopGraceMs);
    live.timer.unref?.();
    return { stopped: true };
  }
  // ---------------------------------------------------------------- remedies
  /** The remedy the newest answer offers on `node` under `id`, when that answer ended, and every node's parent as known; or null. */
  offered(node, id) {
    const last = [...this.last.values()];
    const verdicts = verdictsOf(last, (x) => this.parents.get(x) ?? null);
    const remedy = verdicts.get(node)?.node.remedy;
    if (!remedy || remedy.id !== id || !Array.isArray(remedy.steps) || !remedy.steps.length) return null;
    const from = last.filter((r) => r.answer && typeof r.ended === "number").sort((a, b) => a.ended - b.ended).filter((r) => nodesOf(r.answer).some((n) => n.id === node)).pop()?.id;
    if (!from) return null;
    return { remedy, from, parentOf: (x) => this.parents.get(x) ?? verdicts.get(x)?.parent ?? null };
  }
  async remedy(input) {
    const node = String(input?.node ?? "");
    const remedyId = String(input?.remedy ?? "");
    if (typeof input?.id !== "string" || !ID.test(input.id) || this.remedies.has(input.id)) throw invalid2("The remedy needs its own id.");
    if (!parseId(node)) throw invalid2("Name the node the remedy is on.");
    const offer = this.offered(node, remedyId);
    if (!offer) throw refuse(409, "Conflict", "No answer this host holds offers that remedy on it now. Check it again.");
    const { remedy, from, parentOf } = offer;
    if (backupRemedy(remedy)) throw backupsOff();
    const safety = safetyOf(remedy);
    if (confirms(safety) && input?.confirm !== safety) throw refuse(409, "Conflict", `This remedy is ${safety}: confirm it first.`);
    if ([...this.remedies.values()].some((r) => r.node === node && r.state === "running")) throw refuse(409, "Busy", "A remedy is already running on it.");
    const key = `${node}|${remedy.id}`;
    if (this.ranFrom.get(key) === from) throw refuse(409, "Conflict", "That remedy already ran from this answer. Check it again before running it again.");
    const steps = [];
    for (const step of remedy.steps) steps.push(await this.prepare(step));
    this.ranFrom.delete(key);
    this.ranFrom.set(key, from);
    if (this.ranFrom.size > 200) this.ranFrom.delete(this.ranFrom.keys().next().value);
    const run = { id: input.id, node, remedy: remedy.id, step: 0, steps: remedy.steps.map(verbOf), state: "running" };
    this.remedies.set(run.id, run);
    this.emit("doctor-remedy", run);
    void this.repair(run, steps, parentOf);
    return new Answer(202, { remedy: { ...run } });
  }
  /** One step as a call of the table: its `args` by the row's names, positionals in the row's order, the rest options. Checked now; run later. */
  async prepare(step) {
    const call0 = typeof step?.call === "string" ? step.call : "";
    const at = call0.indexOf(".");
    const family = call0.slice(0, at);
    const call = call0.slice(at + 1).replaceAll("-", "_");
    const entry = at > 0 ? (await this.host.discover()).calls.find((c) => c.family === family && c.call === call) : void 0;
    if (!entry) throw invalid2(`The call table has no ${call0 || "such call"}.`);
    const args = step.args && typeof step.args === "object" ? step.args : {};
    const positionals = [];
    let gap = null;
    for (const a of entry.args) {
      if (!(a.name in args) || args[a.name] === null || args[a.name] === void 0) {
        if (!a.optional) throw invalid2(`${call0} needs ${a.name}.`);
        gap ??= a.name;
        continue;
      }
      if (gap) throw invalid2(`${call0}: ${a.name} cannot be given without ${gap}.`);
      positionals.push(args[a.name]);
    }
    const options = {};
    for (const [k, v] of Object.entries(args)) {
      if (entry.args.some((a) => a.name === k)) continue;
      const o = entry.options.find((x) => x.name === k);
      if (!o || o.kind === "content" || o.kind === "function") throw invalid2(`${call0} takes no ${k}.`);
      options[k] = v;
    }
    for (const v of [...positionals, ...Object.values(options)]) {
      if (v !== null && !["string", "number", "boolean"].includes(typeof v)) throw invalid2(`${call0}: its arguments must be plain values.`);
    }
    return () => this.host.lfs()[family][call](...positionals.map(String), options);
  }
  async repair(run, steps, parentOf) {
    let ran = 0;
    try {
      for (let i = 0; i < steps.length; i++) {
        if (i > 0) {
          run.step = i;
          this.emit("doctor-remedy", run);
        }
        await steps[i]();
        ran = i + 1;
      }
      run.state = "done";
    } catch (error) {
      const refused = typeof error?.code === "string" && (error.transport ?? "refusal") === "refusal";
      run.state = refused ? "refused" : "lost";
      if (refused) run.refusal = { code: error.code, message: String(error.message ?? error.code) };
    } finally {
      this.tree = { at: 0 };
      if (run.state === "done" || run.state === "lost" || ran > 0) this.recheck(run, parentOf);
      this.emit("doctor-remedy", run);
      if (this.remedies.size > 100) {
        for (const [k, r] of this.remedies) if (r.state !== "running") {
          this.remedies.delete(k);
          break;
        }
      }
    }
  }
  recheck(run, parentOf) {
    const target = doctorTargetOf(run.node, parentOf);
    const argv = target && doctorArgv(target.kind, target.name);
    if (!target || !argv || [...this.live.values()].some((l) => l.run.kind === target.kind && l.run.name === target.name)) return;
    run.check = `chk-${run.id}`.slice(0, 64);
    this.launch(run.check, target.kind, target.name, `remedy:${run.id}`.slice(0, 80), argv);
  }
  // ---------------------------------------------------------------- Verify data
  verify(input) {
    const kind = input?.kind;
    const name5 = String(input?.name ?? "");
    if (typeof input?.id !== "string" || !ID.test(input.id) || this.verifying.has(input.id)) throw invalid2("The Verify needs its own id.");
    const argv = kind === "store" || kind === "project" ? verifyArgv(kind, name5) : null;
    if (!argv) throw invalid2("Name a Store, or a project as <store>/<project>.");
    const key = keyOf2(kind, name5);
    const running = [...this.verifying.values()].find((l) => keyOf2(l.run.kind, l.run.name) === key);
    if (running) return new Answer(202, { verify: { ...running.run }, already: true });
    const run = { id: input.id, kind, name: name5, state: "queued", started: Date.now(), ended: null };
    const live = { run, child: null, stop: new AbortController(), asked: false };
    this.verifying.set(run.id, live);
    this.emit("doctor-verify", run);
    void this.audit(live, argv);
    return new Answer(202, { verify: { ...run }, already: false });
  }
  async audit(live, argv) {
    const { run } = live;
    let answer;
    let failure;
    try {
      const got = await this.run(this.host.lfs().spec, argv, {
        read: true,
        lane: VERIFY_LANE,
        signal: live.stop.signal,
        storeRead: run.name.split("/")[0],
        onSpawn: (child) => {
          live.child = child;
          if (live.asked) child.kill("SIGTERM");
          if (run.state === "queued") {
            run.state = "running";
            this.emit("doctor-verify", run);
          }
        },
        onProgress: (p) => {
          const progress = progressOf2(p, false);
          if (progress) {
            run.progress = progress;
            this.emit("doctor-verify", { ...run, state: "running" });
          }
        }
      });
      if (isVerifyAnswer(got)) answer = got;
      else failure = { reason: "lost", code: "InvalidAnswer" };
    } catch (error) {
      if (!live.asked) failure = failureOf(error);
    }
    clearTimeout(live.timer);
    run.ended = Date.now();
    run.state = answer ? "done" : live.asked ? "stopped" : "failed";
    delete run.progress;
    this.verifying.delete(run.id);
    const done = { ...run, ...answer ? { answer } : {}, ...answer && live.asked ? { stopped: true } : {}, ...failure ? { failure } : {} };
    if (run.state !== "stopped") {
      const key = keyOf2(run.kind, run.name);
      this.verified.delete(key);
      this.verified.set(key, done);
      if (this.verified.size > MOST_KEPT) this.verified.delete(this.verified.keys().next().value);
    }
    this.emit("doctor-verify", done);
  }
};
function verbOf(step) {
  const action = step.args?.action;
  return typeof action === "string" && action ? action : step.call.slice(step.call.indexOf(".") + 1);
}

// src/host/routes/machines.ts
import { join as join17 } from "node:path";

// src/host/routes/computer.ts
import { execFileSync } from "node:child_process";
import { readFileSync as readFileSync8 } from "node:fs";
import { arch, platform, release, version } from "node:os";
function osOf(value) {
  if (value === "macos" || value === "darwin") return "macos";
  if (value === "linux") return "linux";
  if (value === "windows" || value === "win32") return "windows";
  return "other";
}
function prettyName(text8) {
  const line = text8.split("\n").find((l) => l.startsWith("PRETTY_NAME="));
  const value = line?.slice("PRETTY_NAME=".length).trim().replace(/^"(.*)"$/, "$1");
  return value || null;
}
function releaseName(os) {
  try {
    if (os === "macos") {
      const v = execFileSync("sw_vers", ["-productVersion"], { encoding: "utf8", timeout: 2e3 }).trim();
      return v ? `macOS ${v}` : "macOS";
    }
    if (os === "linux") {
      for (const file of ["/etc/os-release", "/usr/lib/os-release"]) {
        try {
          const name5 = prettyName(readFileSync8(file, "utf8"));
          if (name5) return name5;
        } catch {
        }
      }
      return `Linux ${release()}`;
    }
    if (os === "windows") return version() || "Windows";
  } catch {
  }
  return null;
}
var known2 = null;
function computer(lfsHost) {
  const os = lfsHost ? osOf(lfsHost) : osOf(platform());
  if (!known2 || known2.os !== os) known2 = { os, name: releaseName(os), arch: arch() };
  return known2;
}

// src/host/images/archive.ts
import { closeSync as closeSync3, fstatSync as fstatSync2, openSync as openSync3, readSync as readSync3, statSync as statSync7 } from "node:fs";
function magicOf(fd, blob) {
  const b = Buffer.alloc(4);
  readSync3(fd, b, 0, Math.min(4, blob.size), blob.offset);
  if (b[0] === 31 && b[1] === 139) return "gzip";
  if (b[0] === 40 && b[1] === 181 && b[2] === 47 && b[3] === 253) return "zstd";
  return "tar";
}
var BLOCK = 512;
var SMALL_MAX = 1 << 20;
var HEX = /^[a-f0-9]{64}$/;
var refuse2 = (message) => Object.assign(new Error(message), { code: "InvalidInput" });
var cstr = (b, start, length) => {
  const slice = b.subarray(start, start + length);
  const end = slice.indexOf(0);
  return slice.subarray(0, end < 0 ? slice.length : end).toString("utf8");
};
function sizeOf(b) {
  const field = b.subarray(124, 136);
  if (field[0] & 128) {
    let n = 0;
    for (let i = 1; i < field.length; i++) n = n * 256 + field[i];
    return n;
  }
  const text8 = cstr(b, 124, 12).trim();
  return text8 ? parseInt(text8, 8) : 0;
}
function paxPath(data) {
  let at = 0;
  while (at < data.length) {
    const space = data.indexOf(32, at);
    if (space < 0) break;
    const length = parseInt(data.subarray(at, space).toString("ascii"), 10);
    if (!Number.isFinite(length) || length <= 0) break;
    const record = data.subarray(space + 1, at + length - 1).toString("utf8");
    const eq = record.indexOf("=");
    if (eq > 0 && record.slice(0, eq) === "path") return record.slice(eq + 1);
    at += length;
  }
  return null;
}
var normal = (name5) => name5.replace(/^(\.\/)+/, "");
function walk(fd, start, end, visit) {
  const header = Buffer.alloc(BLOCK);
  let at = start;
  let longName = null;
  while (at + BLOCK <= end) {
    if (readSync3(fd, header, 0, BLOCK, at) < BLOCK) break;
    if (header.every((byte) => byte === 0)) break;
    const size = sizeOf(header);
    if (!Number.isSafeInteger(size) || size < 0) throw refuse2("the image archive has a malformed tar header");
    const type = String.fromCharCode(header[156] || 48);
    const data = at + BLOCK;
    const next = data + Math.ceil(size / BLOCK) * BLOCK;
    if (type === "L" || type === "x") {
      if (size > SMALL_MAX) throw refuse2("the image archive has an oversized tar header");
      const body = Buffer.alloc(size);
      readSync3(fd, body, 0, size, data);
      longName = type === "L" ? cstr(body, 0, size) : paxPath(body) ?? longName;
    } else if (type !== "g") {
      const ustar = cstr(header, 257, 6).startsWith("ustar");
      const prefix = ustar ? cstr(header, 345, 155) : "";
      const name5 = longName ?? (prefix ? `${prefix}/${cstr(header, 0, 100)}` : cstr(header, 0, 100));
      longName = null;
      visit(normal(name5), type, data, size);
    }
    at = next;
  }
}
function entries(fd, total) {
  const found = /* @__PURE__ */ new Map();
  walk(fd, 0, total, (name5, type, offset, size) => {
    if (type === "0" || type === "\0" || type === "7") found.set(name5, { offset, size });
  });
  return found;
}
var LOADERS = {
  arm64: ["lib/ld-linux-aarch64.so.1", "usr/lib/ld-linux-aarch64.so.1"],
  amd64: ["lib64/ld-linux-x86-64.so.2", "usr/lib64/ld-linux-x86-64.so.2"]
};
function scanLayer(fd, blob, loaders) {
  let device = false, loader = false;
  walk(fd, blob.offset, blob.offset + blob.size, (name5, type) => {
    if (type === "3" || type === "4") device = true;
    if (loaders.has(name5)) loader = true;
  });
  return { device, loader };
}
function readSmall(fd, blob, what) {
  if (blob.size > SMALL_MAX) throw refuse2(`the image archive's ${what} is too long`);
  const b = Buffer.alloc(blob.size);
  readSync3(fd, b, 0, blob.size, blob.offset);
  return b;
}
function problemOf(fd, all, layers, architecture, scans) {
  const blobs = layers.map((l) => typeof l === "string" ? all.get(normal(l)) : void 0);
  if (blobs.some((b) => b && b.size > 0 && magicOf(fd, b) !== "tar")) return "compressed";
  const loaders = new Set(architecture && LOADERS[architecture] ? LOADERS[architecture] : Object.values(LOADERS).flat());
  let device = false, loader = false;
  layers.forEach((l, i) => {
    const blob = blobs[i];
    if (!blob || typeof l !== "string") return;
    const key = `${normal(l)}\0${[...loaders].join(",")}`;
    let scan = scans.get(key);
    if (!scan) {
      try {
        scan = scanLayer(fd, blob, loaders);
      } catch {
        scan = { device: false, loader: true };
      }
      scans.set(key, scan);
    }
    device ||= scan.device;
    loader ||= scan.loader;
  });
  return device ? "device-node" : !loader ? "no-glibc" : null;
}
function layerBytes(all, layers) {
  let total = 0;
  for (const l of layers) {
    const blob = typeof l === "string" ? all.get(normal(l)) : void 0;
    if (!blob) return null;
    total += blob.size;
  }
  return total;
}
var kept = /* @__PURE__ */ new Map();
function readArchive(path) {
  const stat = statSync7(path);
  if (!stat.isFile()) throw refuse2(`${path} is not a file`);
  const key = `${path}\0${stat.size}\0${stat.mtimeMs}`;
  const hit = kept.get(key);
  if (hit) return hit;
  const fd = openSync3(path, "r");
  try {
    const all = entries(fd, fstatSync2(fd).size);
    const manifest = all.get("manifest.json");
    if (!manifest) throw refuse2("the image archive has no manifest.json (make it with docker save)");
    let list3;
    try {
      list3 = JSON.parse(readSmall(fd, manifest, "manifest.json").toString("utf8"));
    } catch (e) {
      throw e.code ? e : refuse2("the image archive's manifest.json is not JSON");
    }
    if (!Array.isArray(list3)) throw refuse2("the image archive's manifest.json is not a list");
    const images = [];
    const scans = /* @__PURE__ */ new Map();
    for (const item of list3) {
      if (!item || typeof item.Config !== "string" || !Array.isArray(item.Layers)) continue;
      const config = normal(item.Config);
      const base = config.slice(config.lastIndexOf("/") + 1);
      const hex = base.endsWith(".json") ? base.slice(0, -5) : base;
      if (!HEX.test(hex)) continue;
      let facts2 = {};
      const blob = all.get(config);
      if (blob) {
        try {
          facts2 = JSON.parse(readSmall(fd, blob, "config").toString("utf8")) ?? {};
        } catch {
        }
      }
      const text8 = (v) => typeof v === "string" && v ? v : null;
      images.push({
        digest: `sha256:${hex}`,
        tags: Array.isArray(item.RepoTags) ? item.RepoTags.filter((t) => typeof t === "string") : [],
        os: text8(facts2.os),
        architecture: text8(facts2.architecture),
        created: text8(facts2.created),
        layers: item.Layers.length,
        size: layerBytes(all, item.Layers),
        problem: problemOf(fd, all, item.Layers, text8(facts2.architecture), scans)
      });
    }
    if (kept.size > 64) kept.clear();
    kept.set(key, images);
    return images;
  } finally {
    closeSync3(fd);
  }
}

// src/host/routes/inspect.ts
var LOG_LIMIT_MAX = 1e3;
var KEEP_LINES = 1e3;
var KEEP_CHARS = 512 * 1024;
var KEEP_TARGETS = 64;
var text = (value) => typeof value === "string" && value ? value : null;
function logQuery(query) {
  const cursor = query.get("cursor") || null, before = query.get("before") || null;
  if (cursor && before) throw refuse(400, "InvalidInput", "A log read takes a cursor or a before, not both.");
  for (const value of [cursor, before]) if (value && (value.length > 1024 || /[\0\r\n]/.test(value))) throw refuse(400, "InvalidInput", "That is not a log cursor.");
  const raw = query.get("limit");
  let limit = null;
  if (raw !== null && raw !== "") {
    limit = Number(raw);
    if (!Number.isInteger(limit) || limit < 1 || limit > LOG_LIMIT_MAX) throw refuse(400, "InvalidInput", `A log read's limit is 1 to ${LOG_LIMIT_MAX}.`);
  }
  return { cursor, before, limit };
}
function logAnswer(answer) {
  const lines2 = [];
  for (const line of Array.isArray(answer?.items) ? answer.items : []) if (line && typeof line.text === "string") lines2.push(line.continued === true ? { text: line.text, continued: true } : { text: line.text });
  const before = text(answer?.next_cursor);
  return { lines: lines2, cursor: null, before, hasMore: !!before };
}
function refusalOf2(error, at) {
  const message = error instanceof Error ? error.message : typeof error?.message === "string" ? error.message : String(error);
  return { at, code: typeof error?.code === "string" ? error.code : "Unknown", message };
}
var FILES_LIMIT_MAX = 1e3;
var FILES_DEPTH_MAX = 32;
var FILES_LENGTH_MAX = 1024 * 1024;
var KEEP_FOLDERS = 128;
function filesQuery(query) {
  const path = query.get("path") || null;
  if (path !== null && (!path.startsWith("/") || path.length > 4096 || path.includes("\0"))) throw refuse(400, "InvalidInput", "A path here is absolute: it starts with /.");
  const cursor = query.get("cursor") || null;
  if (cursor !== null && (cursor.length > 8192 || cursor.includes("\0"))) throw refuse(400, "InvalidInput", "That is not a folder cursor.");
  const whole = (name5, min, max) => {
    const raw = query.get(name5);
    if (raw === null || raw === "") return null;
    const n = Number(raw);
    if (!Number.isSafeInteger(n) || n < min || n > max) throw refuse(400, "InvalidInput", `A files read's ${name5} is ${min} to ${max}.`);
    return n;
  };
  const q = { path, cursor, depth: whole("depth", 1, FILES_DEPTH_MAX), limit: whole("limit", 1, FILES_LIMIT_MAX), offset: whole("offset", 0, Number.MAX_SAFE_INTEGER), length: whole("length", 1, FILES_LENGTH_MAX) };
  if (path === null && (q.cursor !== null || q.offset !== null || q.length !== null)) throw refuse(400, "InvalidInput", "The roots are read without a cursor, offset or length.");
  if (q.cursor !== null && (q.offset !== null || q.length !== null)) throw refuse(400, "InvalidInput", "A folder page takes a cursor, a file window an offset and length, not both.");
  return q;
}
var count = (value) => typeof value === "number" && Number.isFinite(value) && value >= 0 ? value : null;
var modeOf = (value) => typeof value === "string" && /^[0-7]{3,6}$/.test(value) ? parseInt(value, 8) : count(value);
var msOf = (value) => {
  const at = typeof value === "string" ? Date.parse(value) : NaN;
  return Number.isFinite(at) ? at : null;
};
var entryKind = (type, notRead) => text(notRead) ?? (type === "dir" ? "folder" : type === "file" || type === "symlink" ? type : "other");
function machineFilesAnswer(answer, path, offset) {
  if (answer?.type === "file" || typeof answer?.text === "string" || answer?.binary === true) {
    const next2 = count(answer.next_byte_offset);
    return { kind: "file", path: path ?? "", size: count(answer.size) ?? 0, offset: offset ?? 0, content: typeof answer.text === "string" ? answer.text : "", binary: answer.binary === true, next: next2 !== null && Number.isSafeInteger(next2) ? next2 : null };
  }
  if (!Array.isArray(answer?.items)) throw refuse(null, "Unknown", "LayerFS answered neither a folder nor a file.");
  const entries2 = [];
  for (const e of answer.items) {
    if (!e || typeof e.path !== "string" || !e.path) continue;
    entries2.push({
      path: e.path,
      depth: Number.isSafeInteger(e.depth) && e.depth > 0 ? e.depth : 1,
      kind: entryKind(e.type, e.not_read),
      size: count(e.size),
      mode: modeOf(e.mode),
      mtime: msOf(e.modified_at),
      ...text(e.role) ? { role: e.role } : {},
      ...text(e.target) ? { target: e.target } : {},
      ...text(e.workspace) ? { workspace: e.workspace } : {},
      ...text(e.fs) ? { fs: e.fs } : {},
      ...count(e.disk_free_bytes) !== null ? { free_bytes: count(e.disk_free_bytes) } : {}
    });
  }
  const next = text(answer.next_cursor);
  return { kind: "folder", path, entries: entries2, next, hasMore: !!next, reason: null };
}
function filesAnswer(answer, path, offset = null) {
  if (!answer || typeof answer !== "object") throw refuse(null, "Unknown", "LayerFS answered neither a folder nor a file.");
  return machineFilesAnswer(answer, path, offset);
}
var cancelled = () => refuse(null, "Cancelled", "The read was dropped: nobody waits for its answer");
var InspectReads = class {
  flying = /* @__PURE__ */ new Map();
  kept = /* @__PURE__ */ new Map();
  requests = /* @__PURE__ */ new Map();
  keptFolders = /* @__PURE__ */ new Map();
  /**
   * Run `run` once for every caller asking `key` at the same time. `signal`
   * ends this caller's wait (`Cancelled`); the read is aborted (its own
   * signal, handed to `run`) when its last caller has gone.
   */
  read(key, run, signal) {
    if (signal?.aborted) return Promise.reject(cancelled());
    let flight = this.flying.get(key);
    if (!flight) {
      const controller = new AbortController();
      const made = { controller, waiters: 0, promise: Promise.resolve().then(() => run(controller.signal)).finally(() => {
        if (this.flying.get(key) === made) this.flying.delete(key);
      }) };
      made.promise.catch(() => {
      });
      this.flying.set(key, flight = made);
    }
    const joined = flight;
    joined.waiters++;
    if (!signal) return joined.promise;
    return new Promise((resolve6, reject) => {
      let left = false;
      const leave = () => {
        if (left) return;
        left = true;
        signal.removeEventListener("abort", gone);
        if (--joined.waiters === 0 && this.flying.get(key) === joined) {
          this.flying.delete(key);
          joined.controller.abort();
        }
      };
      const gone = () => {
        leave();
        reject(cancelled());
      };
      signal.addEventListener("abort", gone, { once: true });
      joined.promise.then((value) => {
        if (!left) {
          left = true;
          signal.removeEventListener("abort", gone);
          resolve6(value);
        }
      }, (error) => {
        if (!left) {
          left = true;
          signal.removeEventListener("abort", gone);
          reject(error);
        }
      });
    });
  }
  /** How many reads are in flight (tests). */
  get flights() {
    return this.flying.size;
  }
  /**
   * A signal for one page request named `rid`: aborted by `outer` (the
   * connection that asked) or by {@link cancel}. `done` forgets it.
   */
  request(rid, outer) {
    if (!rid) return { signal: outer, done: () => {
    } };
    const controller = new AbortController();
    const abort = () => controller.abort();
    if (outer?.aborted) controller.abort();
    else outer?.addEventListener("abort", abort, { once: true });
    this.requests.get(rid)?.abort();
    this.requests.set(rid, controller);
    return { signal: controller.signal, done: () => {
      outer?.removeEventListener("abort", abort);
      if (this.requests.get(rid) === controller) this.requests.delete(rid);
    } };
  }
  /** The page stopped waiting for request `rid` (a left view, a collapsed folder). True when it was still open. */
  cancel(rid) {
    const controller = typeof rid === "string" ? this.requests.get(rid) : void 0;
    if (!controller) return false;
    this.requests.delete(rid);
    controller.abort();
    return true;
  }
  /** The last good answer kept for `target`. */
  last(target) {
    return this.kept.get(target);
  }
  /** Keep `value` as `target`'s last good answer (the oldest target goes past {@link KEEP_TARGETS}). */
  keep(target, value, at = Date.now()) {
    this.kept.delete(target);
    if (this.kept.size >= KEEP_TARGETS) this.kept.delete(this.kept.keys().next().value);
    this.kept.set(target, { at, value });
  }
  /** Forget what is kept for `target` (it was removed or replaced). */
  forget(target) {
    this.kept.delete(target);
  }
  /**
   * One log read for `target` (`machine:<name>` or `sandbox:<name>`).
   * A tail read (no cursor, no before) is kept whole; a forward read extends
   * the kept tail (bounded by {@link KEEP_LINES} and {@link KEEP_CHARS}; once
   * its start is cut, its `before` is gone). A refused read answers `stale`:
   * with the kept tail for a tail read, else with no lines and the cursors it
   * was asked with, so the page keeps what it already shows.
   * @param call - the LayerFS call: `(options) => lfs.machine.log(name, options)`.
   */
  async log(target, query, call, signal) {
    const tail = !query.cursor && !query.before;
    const key = `log:${target}:${query.cursor ?? ""}:${query.before ?? ""}:${query.limit ?? ""}`;
    const observedAt = Date.now();
    let answer;
    try {
      answer = await this.read(key, (inner) => call({
        ...query.cursor ? { cursor: query.cursor } : {},
        ...query.before ? { before: query.before } : {},
        ...query.limit ? { limit: query.limit } : {},
        signal: inner
      }), signal);
    } catch (error) {
      if (error?.code === "Cancelled") throw error;
      const kept2 = this.last(`log:${target}`);
      const stale = refusalOf2(error, kept2?.at ?? null);
      if (tail && kept2) return { ...kept2.value, observedAt, stale };
      return { lines: [], cursor: query.cursor, before: query.before, hasMore: false, observedAt, stale };
    }
    const view = logAnswer(answer);
    if (tail) this.keep(`log:${target}`, bounded(view), observedAt);
    else if (query.cursor) {
      const kept2 = this.last(`log:${target}`);
      if (kept2 && kept2.value.cursor === query.cursor) this.keep(`log:${target}`, bounded({ ...kept2.value, lines: [...kept2.value.lines, ...view.lines], cursor: view.cursor, hasMore: view.hasMore }), observedAt);
    }
    return { ...view, observedAt, stale: false };
  }
  /**
   * One files read for `target` (`machine:<name>` or `sandbox:<name>`): the
   * roots (no path), a folder page, or a file window; LayerFS says which a
   * path is. A folder's first page (and the roots) is kept; when a later read
   * of it is refused, the kept page answers again marked `stale`. Any other
   * refused read answers `refused` with the refusal: a refusal stays inside
   * the folder or file it is about, and never fails the page's request.
   * @param call - the LayerFS call: `(path, options) => lfs.machine.files(name, path, options)`.
   */
  async files(target, query, call, signal) {
    const key = `files:${target}:${JSON.stringify([query.path, query.depth, query.cursor, query.limit, query.offset, query.length])}`;
    const first = query.cursor === null && query.offset === null && query.length === null;
    const keptKey = `${target}\0${query.path ?? ""}\0${query.depth ?? ""}\0${query.limit ?? ""}`;
    const observedAt = Date.now();
    let answer;
    try {
      answer = await this.read(key, (inner) => call(query.path ?? void 0, {
        ...query.depth !== null ? { depth: query.depth } : {},
        ...query.cursor !== null ? { cursor: query.cursor } : {},
        ...query.limit !== null ? { limit: query.limit } : {},
        ...query.offset !== null ? { offset: query.offset } : {},
        ...query.length !== null ? { length: query.length } : {},
        signal: inner
      }), signal);
    } catch (error) {
      if (error?.code === "Cancelled") throw error;
      const kept2 = first ? this.keptFolders.get(keptKey) : void 0;
      const stale = refusalOf2(error, kept2?.at ?? null);
      if (kept2) return { ...kept2.value, observedAt, stale };
      return { kind: "refused", path: query.path, observedAt, stale };
    }
    let view;
    try {
      view = filesAnswer(answer, query.path, query.offset);
    } catch (error) {
      return { kind: "refused", path: query.path, observedAt, stale: refusalOf2(error, null) };
    }
    if (view.kind === "folder" && first) {
      this.keptFolders.delete(keptKey);
      if (this.keptFolders.size >= KEEP_FOLDERS) this.keptFolders.delete(this.keptFolders.keys().next().value);
      this.keptFolders.set(keptKey, { at: observedAt, value: view });
    } else if (view.kind === "file" && first) this.keptFolders.delete(keptKey);
    return { ...view, observedAt, stale: false };
  }
};
function bounded(view) {
  let from = Math.max(0, view.lines.length - KEEP_LINES), chars = 0;
  for (let i = view.lines.length - 1; i >= from; i--) {
    chars += view.lines[i].text.length;
    if (chars > KEEP_CHARS) {
      from = i + 1;
      break;
    }
  }
  while (from > 0 && from < view.lines.length && view.lines[from - 1].continued) from++;
  return from === 0 ? view : { ...view, lines: view.lines.slice(from), before: null };
}

// src/host/routes/observed.ts
var text2 = (value) => typeof value === "string" && value ? value : null;
var count2 = (value) => {
  const n = typeof value === "bigint" ? Number(value) : value;
  return typeof n === "number" && Number.isFinite(n) && n >= 0 ? n : null;
};
var msOf2 = (value) => {
  if (typeof value === "string") {
    const at = Date.parse(value);
    return Number.isFinite(at) ? at : null;
  }
  return count2(value);
};
function usageOf(u) {
  if (!u || typeof u !== "object") return null;
  const ms = count2(u.cpu_ms);
  return {
    cpuUsec: ms === null ? null : ms * 1e3,
    memoryCurrent: count2(u.memory_bytes),
    memoryPeak: count2(u.memory_peak_bytes),
    ..."memory_file_bytes" in u ? { memoryFile: count2(u.memory_file_bytes) } : {},
    pids: count2(u.pid_count),
    ..."oom_kill_count" in u ? { oomKills: count2(u.oom_kill_count) } : {}
  };
}
function sandboxRowOf(row) {
  const name5 = text2(row?.sandbox) ?? text2(row?.name);
  if (!name5) return null;
  const live = row.live === true ? true : row.live === false ? false : null;
  const liveReason = text2(row.live_reason), usageReason = text2(row.usage_reason);
  return {
    name: name5,
    live,
    ...liveReason ? { liveReason } : {},
    startedAt: msOf2(row.started_at),
    usage: usageOf(row.usage),
    ...usageReason ? { usageReason } : {}
  };
}
function statsAnswer(answer) {
  const w = answer?.worker, d = answer?.data_disk ?? {};
  const reasons = Array.isArray(answer?.reasons) ? answer.reasons.filter((r) => typeof r === "string") : [];
  const rows = (Array.isArray(answer?.sandboxes) ? answer.sandboxes : []).map(sandboxRowOf).filter((x) => !!x);
  const usec = (ms) => {
    const n = count2(ms);
    return n === null ? null : n * 1e3;
  };
  return {
    platform: text2(answer?.platform),
    observedAt: msOf2(answer?.observed_at),
    worker: w && typeof w === "object" ? { version: text2(w.version), pid: count2(w.pid), startedAt: msOf2(w.started_at), protocol: w.protocol == null ? null : String(w.protocol), bundle: text2(w.bundle) } : null,
    resources: {
      cpus: count2(answer?.cpus),
      memoryTotal: count2(answer?.memory_total_bytes),
      memoryUsed: count2(answer?.memory_used_bytes),
      diskTotal: count2(answer?.disk_total_bytes),
      diskUsed: count2(answer?.disk_used_bytes),
      diskFree: count2(answer?.disk_free_bytes),
      scope: text2(answer?.scope),
      reason: reasons.filter((r) => r !== "deadline").join(",") || null,
      ...answer && "cpu_busy_ms" in answer ? { cpuBusyUsec: usec(answer.cpu_busy_ms) } : {},
      ...answer && "cpu_total_ms" in answer ? { cpuTotalUsec: usec(answer.cpu_total_ms) } : {}
    },
    dataDisk: { path: text2(d.path), fs: text2(d.fs), scope: text2(d.scope), volume: text2(d.volume), inodesFree: count2(d.inodes_free) },
    stores: (Array.isArray(answer?.stores) ? answer.stores : []).filter((s) => s && typeof s.store === "string" && s.store).map((s) => ({ name: s.store, bytes: count2(s.size), allocated: count2(s.allocated_bytes) })),
    sandboxes: { recorded: Array.isArray(answer?.sandboxes) ? rows.length : null, live: Array.isArray(answer?.sandboxes) ? rows.filter((r) => r.live === true).length : null, items: rows },
    complete: answer?.incomplete !== true,
    reason: answer?.incomplete === true ? reasons.includes("deadline") ? "deadline" : reasons.join(",") || null : null
  };
}
function sandboxSpaceOf(row) {
  const name5 = text2(row?.sandbox);
  if (!name5) return null;
  const reason = text2(row.reason);
  return {
    name: name5,
    bytes: count2(row.allocated_bytes),
    overlays: count2(row.overlays_bytes),
    writes: count2(row.writes_bytes),
    home: count2(row.home_bytes),
    log: count2(row.log_bytes),
    runtime: count2(row.runtime_bytes),
    ...reason ? { reason } : {}
  };
}
function spaceAnswer(answer) {
  const sp = answer?.space ?? {}, d = answer?.data_disk ?? {};
  const part = (name5) => {
    const p = (Array.isArray(sp.parts) ? sp.parts : []).find((x) => x?.part === name5);
    return p ? count2(p.bytes) : null;
  };
  const reasons = Array.isArray(sp.reasons) ? sp.reasons.filter((r) => typeof r === "string") : [];
  return {
    platform: text2(answer?.platform),
    observedAt: msOf2(sp.observed_at ?? answer?.observed_at),
    disk: { total: count2(answer?.disk_total_bytes), used: count2(answer?.disk_used_bytes), free: count2(answer?.disk_free_bytes), path: text2(d.path), fs: text2(d.fs), scope: text2(d.scope) },
    layerfs: count2(sp.layerfs_bytes),
    outside: count2(sp.outside_bytes),
    parts: { stores: part("stores"), sandboxes: part("sandboxes"), images: part("images"), otherRuns: part("other_runs"), logs: part("logs"), other: part("other") },
    stores: (Array.isArray(sp.stores) ? sp.stores : []).filter((s) => s && typeof s.store === "string" && s.store).map((s) => ({ name: s.store, bytes: count2(s.allocated_bytes) })),
    sandboxes: (Array.isArray(sp.sandboxes) ? sp.sandboxes : []).map(sandboxSpaceOf).filter((x) => !!x),
    unreadable: count2(sp.unreadable_count) ?? 0,
    complete: sp.incomplete !== true,
    reason: reasons.join(",") || null
  };
}
function liveOf(item) {
  if (!item || !("live" in item)) return {};
  const live = item.live === true ? true : item.live === false ? false : null;
  const reason = text2(item.live_reason);
  return { live, ...reason ? { liveReason: reason } : {} };
}
function processOf(record) {
  const out = {};
  if (!record || !("stats" in record)) return out;
  const s = record.stats;
  if (!s || typeof s !== "object") return { daemon: null, usage: null };
  const d = s.daemon;
  if ("daemon" in s) out.daemon = d && typeof d === "object" ? { pid: count2(d.pid), startedAt: msOf2(d.started_at) } : null;
  if (Array.isArray(record.daemons) && out.daemon && out.daemon.pid === null && out.daemon.startedAt === null) delete out.daemon;
  out.usage = usageOf(s.usage);
  const reason = text2(s.usage_reason);
  if (reason) out.usageReason = reason;
  return out;
}

// src/host/routes/metrics.ts
var TICK_MS = 15e3;
var LIST_MS = 5 * 6e4;
var PROBE_MS = 5 * 6e4;
var RING = 240;
var CLOSED_KEEP_MS = 10 * 6e4;
var SAMPLED_STATES = /* @__PURE__ */ new Set(["ready"]);
var STOPPED = "machine_stopped";
var realClock2 = { now: () => Date.now(), setTimeout: (run, ms) => {
  const t = setTimeout(run, ms);
  t.unref?.();
  return t;
}, clearTimeout: (timer) => clearTimeout(timer) };
var machineValues = (s) => {
  const r = s.resources;
  return {
    observedAt: s.observedAt,
    cpus: r.cpus,
    ..."cpuBusyUsec" in r ? { cpuBusyUsec: r.cpuBusyUsec ?? null } : {},
    ..."cpuTotalUsec" in r ? { cpuTotalUsec: r.cpuTotalUsec ?? null } : {},
    memoryUsed: r.memoryUsed,
    memoryTotal: r.memoryTotal,
    diskUsed: r.diskUsed,
    diskTotal: r.diskTotal,
    reason: r.reason
  };
};
var sandboxValues = (row, observedAt) => ({
  observedAt,
  live: row.live,
  ...row.liveReason ? { liveReason: row.liveReason } : {},
  startedAt: row.startedAt,
  usage: row.usage,
  ...row.usageReason ? { usageReason: row.usageReason } : {}
});
var push = (points, point) => {
  points.push(point);
  if (points.length > RING) points.splice(0, points.length - RING);
};
var liveReasonOf = (code) => code === "Timeout" ? "not_answered" : code === STOPPED ? STOPPED : code.replace(/([a-z])([A-Z])/g, "$1_$2").toLowerCase();
var MetricsSampler = class {
  constructor(deps) {
    this.deps = deps;
    this.clock = deps.clock ?? realClock2;
    this.epoch = this.clock.now();
  }
  deps;
  epoch;
  clock;
  machines = /* @__PURE__ */ new Map();
  sandboxes = /* @__PURE__ */ new Map();
  /** Sandboxes made since a read began, by name, with when: that read's rows predate them (U10 add-on 7). */
  madeAt = /* @__PURE__ */ new Map();
  listedAt = -Infinity;
  seq = 0;
  stepping = false;
  running = false;
  timer;
  controller = null;
  isOffered = false;
  /** Reads started (tests and the load count). */
  reads = 0;
  /** Begin sampling (once per host). */
  start() {
    if (this.running) return;
    this.running = true;
    this.schedule(0);
  }
  /** Stop: the stats read in flight is aborted; a live probe is left to finish (see {@link SamplerDeps.probe}); nothing more is read. */
  stop() {
    this.running = false;
    this.clock.clearTimeout(this.timer);
    this.timer = void 0;
    this.controller?.abort();
  }
  /** A machine was started, stopped, created or removed: the next turn lists the machines again (no read of its own). */
  relist() {
    this.listedAt = -Infinity;
  }
  /** Whether a stats read is running now (tests); a live probe has no sampler abort and is not counted. */
  get reading() {
    return this.controller !== null;
  }
  schedule(ms) {
    if (!this.running) return;
    this.clock.clearTimeout(this.timer);
    this.timer = this.clock.setTimeout(() => {
      this.timer = void 0;
      void this.step();
    }, Math.max(0, ms));
  }
  /**
   * One turn: list when due, then the machine whose turn is first (a stats
   * read, a live probe, a stopped gap, or a skipped turn). One LayerFS call
   * per turn: a probe and a stats read of the same machine never overlap.
   */
  async step() {
    if (!this.running || this.stepping) return;
    this.stepping = true;
    try {
      let now = this.clock.now();
      if (now - this.listedAt >= LIST_MS) {
        this.listedAt = now;
        this.isOffered = await this.deps.offered().catch(() => false);
        if (this.isOffered || this.deps.probe) {
          try {
            this.listed(await this.deps.list(), this.clock.now());
          } catch {
          }
        }
        now = this.clock.now();
      }
      this.prune(now);
      const action = this.nextAction(now);
      if (!action) return;
      if (action.kind === "probe") {
        await this.probe(action.m);
        return;
      }
      const next = action.m;
      if (next.skip) {
        next.skip = false;
        next.due = now + TICK_MS;
        return;
      }
      if (!SAMPLED_STATES.has(next.state)) {
        this.gap(next, now, STOPPED);
        next.due = now + TICK_MS;
        return;
      }
      await this.read(next);
    } finally {
      this.stepping = false;
      if (this.running) this.schedule(this.nextIn());
    }
  }
  /** The earliest due turn now: a stats read, or a live probe (an equal time reads stats first). */
  nextAction(now) {
    let next = null;
    if (this.isOffered) {
      for (const m of this.machines.values()) if (m.due <= now && (!next || m.due < next.at)) next = { kind: "stats", m, at: m.due };
    }
    if (this.deps.probe) {
      for (const m of this.machines.values()) if (m.readable && m.probeDue <= now && (!next || m.probeDue < next.at)) next = { kind: "probe", m, at: m.probeDue };
    }
    return next && { kind: next.kind, m: next.m };
  }
  /** One live probe: its answer (or refusal) is the machines view's last known liveness; nothing is queued or retried. */
  async probe(m) {
    try {
      await this.deps.probe?.(m.name);
    } catch {
    }
    if (!this.running) return;
    m.probeDue = SAMPLED_STATES.has(m.state) || m.state === "unknown" ? this.clock.now() + (this.isOffered ? PROBE_MS : TICK_MS) : Infinity;
  }
  /** Milliseconds until the next turn or list. */
  nextIn() {
    const now = this.clock.now();
    let at = this.listedAt + LIST_MS;
    for (const m of this.machines.values()) {
      if (this.isOffered) at = Math.min(at, m.due);
      if (this.deps.probe && m.readable) at = Math.min(at, m.probeDue);
    }
    return Math.max(0, at - now);
  }
  listed(rows, now) {
    const seen = /* @__PURE__ */ new Set();
    for (const row of rows) {
      if (!row || typeof row.name !== "string" || !row.name) continue;
      seen.add(row.name);
      const state = typeof row.state === "string" && row.state ? row.state : "unknown";
      const readable = row.readable !== false;
      const known3 = this.machines.get(row.name);
      if (known3) {
        if (!SAMPLED_STATES.has(known3.state) && SAMPLED_STATES.has(state)) known3.due = Math.min(known3.due, now);
        if (known3.state !== state) known3.probeDue = Math.min(known3.probeDue, now);
        known3.state = state;
        known3.readable = readable;
      } else this.machines.set(row.name, { name: row.name, state, readable, due: now, probeDue: now, skip: false, points: [], latest: null });
    }
    for (const [name5] of this.machines) {
      if (seen.has(name5)) continue;
      this.machines.delete(name5);
      for (const b of this.sandboxes.values()) if (b.machine === name5 && b.closedAt === null) b.closedAt = now;
    }
  }
  async read(m) {
    const controller = new AbortController();
    this.controller = controller;
    this.reads++;
    const begun = this.clock.now();
    let answer, error = null;
    try {
      answer = await this.deps.stats(m.name, controller.signal);
    } catch (e) {
      error = e;
    }
    this.controller = null;
    if (!this.running) return;
    const end = this.clock.now();
    m.due = end + TICK_MS;
    const last = m.points.at(-1);
    if (last && last.values === null !== !!error) m.probeDue = Math.min(m.probeDue, end);
    if (error) {
      const code = typeof error?.code === "string" ? error.code : "Unknown";
      const message = error instanceof Error ? error.message : typeof error?.message === "string" ? error.message : String(error);
      this.gap(m, end, code, message);
      if (code === "Timeout") m.skip = true;
      return;
    }
    const stats = statsAnswer(answer);
    const seq = ++this.seq;
    m.latest = { at: end, stats };
    push(m.points, { seq, t: end, values: machineValues(stats) });
    const items = stats.sandboxes.items;
    if (!items) return;
    const here = /* @__PURE__ */ new Set();
    for (const row of items) {
      here.add(row.name);
      const made = this.madeAt.get(row.name);
      if (made !== void 0 && begun <= made) continue;
      this.madeAt.delete(row.name);
      let b = this.sandboxes.get(row.name);
      if (!b) this.sandboxes.set(row.name, b = { name: row.name, machine: m.name, closedAt: null, points: [] });
      b.machine = m.name;
      b.closedAt = null;
      push(b.points, { seq, t: end, values: sandboxValues(row, stats.observedAt) });
    }
    for (const b of this.sandboxes.values()) if (b.machine === m.name && b.closedAt === null && !here.has(b.name)) b.closedAt = end;
  }
  /** A gap point for the machine and each of its open Sandboxes. */
  gap(m, t, code, message) {
    const seq = ++this.seq;
    const point = { seq, t, values: null, code, ...message ? { message } : {} };
    push(m.points, point);
    for (const b of this.sandboxes.values()) if (b.machine === m.name && b.closedAt === null) push(b.points, point);
  }
  prune(now) {
    for (const [name5, b] of this.sandboxes) if (b.closedAt !== null && now - b.closedAt >= CLOSED_KEEP_MS) this.sandboxes.delete(name5);
    for (const [name5, at] of this.madeAt) if (now - at >= CLOSED_KEEP_MS) this.madeAt.delete(name5);
  }
  /**
   * `GET /api/metrics?machines=a,b&since=<seq>`: what is kept for those
   * machines (every machine when none is named) and their Sandboxes, only the
   * points newer than `since`. From memory: no LayerFS call.
   */
  view(query) {
    const names = (query.get("machines") ?? "").split(",").map((s) => s.trim()).filter(Boolean);
    const raw = Number(query.get("since") ?? 0);
    const since = Number.isSafeInteger(raw) && raw > 0 && raw <= this.seq ? raw : 0;
    const wanted = names.length ? new Set(names) : null;
    const machines = {};
    for (const m of this.machines.values()) {
      if (wanted && !wanted.has(m.name)) continue;
      machines[m.name] = { state: m.state, latest: m.latest, points: m.points.filter((p) => p.seq > since) };
    }
    const sandboxes = {};
    for (const b of this.sandboxes.values()) {
      if (wanted && !wanted.has(b.machine)) continue;
      const points = b.points.filter((p) => p.seq > since);
      if (since && !points.length && b.closedAt === null) continue;
      sandboxes[b.name] = { machine: b.machine, closedAt: b.closedAt, points };
    }
    return { epoch: this.epoch, seq: this.seq, since, now: this.clock.now(), tick: TICK_MS, ring: RING, offered: this.isOffered, machines, sandboxes };
  }
  /** The machine's last good answer and its newest point (the stats route). */
  machine(name5) {
    const m = this.machines.get(name5);
    return m ? { latest: m.latest, last: m.points.at(-1) ?? null, state: m.state } : null;
  }
  /**
   * A Sandbox was just made: what was kept for its name is of its create or an
   * earlier Sandbox, so it is dropped, and a read already under way when it was
   * made adds nothing for it. Until the next read its `live` is absent and its
   * card shows its record's state (never "Daemon not running" from before).
   */
  created(name5) {
    this.sandboxes.delete(name5);
    this.madeAt.set(name5, this.clock.now());
  }
  /**
   * Whether a Sandbox's daemon ran at its newest point, as `sandbox.list
   * --live` said it (`live`, `liveReason`); absent when the sampler has no
   * point for it (an older worker, or not read yet).
   */
  liveOf(name5) {
    const last = this.sandboxes.get(name5)?.points.at(-1);
    if (!last) return {};
    if (!last.values) return { live: null, liveReason: liveReasonOf(last.code ?? "not_observed") };
    return liveOf({ live: last.values.live, live_reason: last.values.liveReason });
  }
  /** How many Sandboxes hold a ring, and how many points in all (tests, the load note). */
  get size() {
    let points = 0;
    for (const m of this.machines.values()) points += m.points.length;
    for (const b of this.sandboxes.values()) points += b.points.length;
    return { machines: this.machines.size, sandboxes: this.sandboxes.size, points };
  }
};

// src/host/routes/machine-jobs.ts
import { randomBytes as randomBytes3 } from "node:crypto";

// src/host/routes/project-exports.ts
import { spawn as spawn3 } from "node:child_process";
import { randomBytes as randomBytes2 } from "node:crypto";
import { existsSync as existsSync8, realpathSync as realpathSync3, statSync as statSync8 } from "node:fs";
import { basename as basename4, dirname as dirname6, isAbsolute as isAbsolute5, join as join12, relative, sep } from "node:path";
var ENDED_KEEP_MS = 30 * 6e4;
var BYTES_EVERY_MS = 500;
var RUNNING = /* @__PURE__ */ new Set(["queued", "prepare", "export", "finalize", "stopping"]);
var CLI_PHASES = /* @__PURE__ */ new Set(["prepare", "export", "finalize"]);
var newId = () => `x-${Date.now().toString(36)}-${randomBytes2(2).toString("hex")}`;
var num = (v) => {
  const n = typeof v === "bigint" ? Number(v) : typeof v === "string" && /^\d+$/.test(v) ? Number(v) : v;
  return typeof n === "number" && Number.isFinite(n) && n >= 0 ? n : null;
};
function folderName(text8) {
  return text8.replace(/[^A-Za-z0-9._-]+/g, "-").replace(/^[-.]+|-+$/g, "").slice(0, 120);
}
function exportPath(path) {
  if (path === void 0 || path === null || path === "" || path === "/") return null;
  if (typeof path !== "string" || !path.startsWith("/") || path.includes("\0") || path.length > 4096) throw refuse(400, "InvalidInput", "Name the folder or file to export as a path in the project, such as /src/app.");
  return path;
}
function defaultName(project, branch, commit, path = null) {
  if (path) return folderName(basename4(path)) || "export";
  const { name: name5 } = projectRef(project);
  if (branch === "main" && !commit) return folderName(name5) || "project";
  return folderName([name5, branch, commit?.slice(0, 8)].filter(Boolean).join("-")) || "project";
}
var inside = (parent, child) => {
  if (!parent) return false;
  const rel = relative(parent, child);
  return rel === "" || !rel.startsWith(`..${sep}`) && rel !== ".." && !isAbsolute5(rel);
};
var safeReal = (path) => {
  try {
    return realpathSync3(path);
  } catch {
    return null;
  }
};
var ProjectExports = class {
  constructor(host, kill = killGroup) {
    this.host = host;
    this.kill = kill;
  }
  host;
  kill;
  jobs = /* @__PURE__ */ new Map();
  running = /* @__PURE__ */ new Map();
  /** Admits an export and starts it in the background; answers the `queued` job. */
  start(input) {
    const { key: project } = projectRef(input?.project);
    const branch = input?.branch === void 0 || input?.branch === null || input?.branch === "" ? "main" : input.branch;
    if (typeof branch !== "string" || branch.includes("\0") || branch.length > 255) throw refuse(400, "InvalidInput", "Name the Branch to export.");
    const commit = input?.commit === void 0 || input?.commit === null || input?.commit === "" ? null : input.commit;
    if (commit !== null && (typeof commit !== "string" || !/^[0-9a-f]{8,128}$/i.test(commit))) throw refuse(400, "InvalidInput", "A Commit id has 8 or more hexadecimal characters.");
    const path = exportPath(input?.path);
    const folder = this.checkFolder(input?.folder);
    const asked = typeof input?.name === "string" && input.name.trim() ? folderName(input.name.trim()) : "";
    const destination = this.freeName(folder, asked || defaultName(project, branch, commit, path), path !== null);
    const now = Date.now();
    const job = { id: newId(), project, branch, path, commit, head: commit === null, folder, destination, phase: "queued", done: null, total: null, files: null, startedAt: now, updatedAt: now, endedAt: null };
    this.jobs.set(job.id, job);
    const run = { pid: null, stop: false, timer: null, last: 0, wait: new AbortController() };
    this.running.set(job.id, run);
    this.send(job);
    const admitted = { ...job };
    void this.run(job, run);
    return admitted;
  }
  async run(job, run) {
    try {
      const lfs = this.host.lfs();
      const where = job.path ? { path: job.path } : {};
      const stats = await lfs.project.stats(job.project, { branch: job.branch, ...job.commit ? { at: job.commit } : {}, ...where, detail: true });
      job.commit = typeof stats?.commit === "string" ? stats.commit : job.commit;
      if (!job.head && job.commit) {
        const head = await lfs.branch.get(job.project, job.branch).then((b) => typeof b?.commit === "string" ? b.commit : null, () => null);
        job.head = !!head && head === job.commit;
      }
      job.total = num(stats?.size);
      job.files = num(stats?.file_count);
      if (run.stop) throw Object.assign(new Error("stopped"), { code: "Cancelled" });
      this.touch(job, true);
      const answer = await lfs.project.export(job.project, job.destination, {
        branch: job.branch,
        ...job.commit ? { at: job.commit } : {},
        ...where,
        detail: true,
        on_progress: (p) => this.progress(job, p),
        on_spawn: (pid) => {
          run.pid = pid;
          if (job.waiting) {
            job.waiting = null;
            this.touch(job, true);
          }
          if (run.stop) this.signal(run);
        },
        on_wait: (why) => {
          job.waiting = why;
          this.touch(job, true);
        },
        wait_signal: run.wait.signal
      });
      job.files = num(answer?.file_count) ?? job.files;
      job.total = num(answer?.size) ?? job.total;
      job.done = job.total;
      this.finish(job, "done");
    } catch (error) {
      if (run.stop && existsSync8(job.destination)) {
        job.done = job.total;
        this.finish(job, "done");
        return;
      }
      if (run.stop) {
        this.finish(job, "stopped");
        return;
      }
      const detail = error?.detail && typeof error.detail === "object" ? error.detail : void 0;
      this.finish(job, "failed", { code: typeof error?.code === "string" ? error.code : "Unknown", message: error?.message ?? String(error), ...detail ? { detail } : {}, ...fixOf(error) });
      this.host.log(`[host] exporting ${job.project}: ${error?.message ?? error}`);
    }
  }
  /** Running exports and ended ones younger than {@link ENDED_KEEP_MS}; `project` narrows to one project. */
  list(project) {
    this.expire();
    return { exports: [...this.jobs.values()].filter((j) => !project || j.project === project).reverse().map((j) => ({ ...j })) };
  }
  get(id) {
    const job = this.jobs.get(id);
    if (!job) throw refuse(404, "NotFound", "This export is no longer listed.");
    return { ...job };
  }
  /** Ends a running export; refused once it finalizes (it is about to finish) or after it ended. */
  stop(id) {
    const job = this.jobs.get(id);
    const run = this.running.get(id);
    if (!job) throw refuse(404, "NotFound", "This export is no longer listed.");
    if (!run || !RUNNING.has(job.phase)) throw refuse(409, "Conflict", "This export has already ended.");
    if (job.phase === "finalize") throw refuse(409, "Busy", "The export is finishing and can no longer be stopped.");
    if (!run.stop) {
      run.stop = true;
      job.phase = "stopping";
      this.touch(job, true);
      if (run.pid) this.signal(run);
      else run.wait.abort();
    }
    return { ...job };
  }
  /** Forgets an ended export; a running one is refused (stop it first). */
  dismiss(id) {
    const job = this.jobs.get(id);
    if (!job) throw refuse(404, "NotFound", "This export is no longer listed.");
    if (RUNNING.has(job.phase)) throw refuse(409, "Busy", "This export is still running. Stop it first.");
    this.jobs.delete(id);
    return this.list();
  }
  /** Shows a finished export's folder in the file manager (Finder on macOS). */
  reveal(id) {
    const job = this.get(id);
    if (job.phase !== "done" || !existsSync8(job.destination)) throw refuse(404, "NotFound", `The exported ${job.path ? "copy" : "folder"} is no longer there.`);
    const [cmd, args] = process.platform === "darwin" ? ["open", ["-R", job.destination]] : process.platform === "win32" ? ["explorer", [`/select,${job.destination}`]] : ["xdg-open", [dirname6(job.destination)]];
    const child = spawn3(cmd, args, { stdio: "ignore", detached: true });
    child.on("error", () => {
    });
    child.unref();
    return { ok: true };
  }
  /** Whether an export is running (for runtime admission). */
  busy() {
    return [...this.jobs.values()].some((j) => RUNNING.has(j.phase));
  }
  /** The host is going away: running exports are ended (they leave nothing). */
  close() {
    for (const run of this.running.values()) {
      run.stop = true;
      if (run.pid) this.signal(run);
      if (run.timer) clearTimeout(run.timer);
    }
  }
  /** An existing absolute folder outside the LayerFS home and this plugin's state; answers its real path. */
  checkFolder(folder) {
    if (typeof folder !== "string" || !isAbsolute5(folder) || folder.includes("\0")) throw refuse(400, "InvalidInput", "Choose an existing folder, written as an absolute path.");
    const real3 = safeReal(folder);
    if (!real3 || !statSync8(real3, { throwIfNoEntry: false })?.isDirectory()) throw refuse(400, "InvalidInput", `${folder} is not an existing folder.`);
    if (inside(safeReal(this.host.home), real3)) throw refuse(400, "InvalidInput", `Choose a folder outside the LayerFS home (${this.host.home}).`);
    if (inside(safeReal(this.host.root), real3)) throw refuse(400, "InvalidInput", "Choose a folder outside DeepSeek Harness's LayerFS state.");
    if (this.host.folder && inside(safeReal(this.host.folder), real3)) throw refuse(400, "InvalidInput", `Choose a folder outside the LayerFS folder (${this.host.folder}).`);
    return real3;
  }
  /** `<folder>/<name>`, else `name-2`, `name-3`, … (`stem-2.ext` for a path's name): free on disk and not held by a running export. */
  freeName(folder, name5, keepExtension = false) {
    const held = new Set([...this.jobs.values()].filter((j) => RUNNING.has(j.phase)).map((j) => j.destination));
    const dot = keepExtension ? name5.lastIndexOf(".") : -1;
    const [stem, ext] = dot > 0 ? [name5.slice(0, dot), name5.slice(dot)] : [name5, ""];
    for (let n = 1; n < 1e3; n++) {
      const candidate = join12(folder, n === 1 ? name5 : `${stem}-${n}${ext}`);
      if (!held.has(candidate) && !existsSync8(candidate)) return candidate;
    }
    throw refuse(409, "Exists", `${basename4(name5)} and its numbered names are all taken in ${folder}.`);
  }
  progress(job, p) {
    if (!RUNNING.has(job.phase) || job.phase === "stopping") return;
    const phase = typeof p?.phase === "string" && CLI_PHASES.has(p.phase) ? p.phase : job.phase;
    const done = num(p?.done);
    const changed2 = phase !== job.phase;
    job.phase = phase;
    if (done !== null) job.done = job.total !== null ? Math.min(done, job.total) : done;
    this.touch(job, changed2);
  }
  signal(run) {
    if (!run.pid) return;
    try {
      this.kill(run.pid, "SIGTERM");
    } catch {
    }
  }
  finish(job, phase, error) {
    job.phase = phase;
    if (error) job.error = error;
    job.endedAt = Date.now();
    job.waiting = null;
    const run = this.running.get(job.id);
    if (run?.timer) clearTimeout(run.timer);
    this.running.delete(job.id);
    this.touch(job, true);
  }
  expire() {
    const now = Date.now();
    for (const [id, j] of this.jobs) if (j.endedAt !== null && now - j.endedAt >= ENDED_KEEP_MS) this.jobs.delete(id);
  }
  /** A phase change goes out at once; bytes within the same phase at most every {@link BYTES_EVERY_MS}. */
  touch(job, now) {
    job.updatedAt = Date.now();
    const run = this.running.get(job.id);
    if (now || !run) {
      this.send(job);
      return;
    }
    if (run.timer) return;
    const wait = BYTES_EVERY_MS - (Date.now() - run.last);
    if (wait <= 0) {
      this.send(job);
      return;
    }
    run.timer = setTimeout(() => {
      run.timer = null;
      if (RUNNING.has(job.phase)) this.send(job);
    }, wait);
  }
  send(job) {
    const run = this.running.get(job.id);
    if (run) {
      if (run.timer) {
        clearTimeout(run.timer);
        run.timer = null;
      }
      run.last = Date.now();
    }
    this.host.emit("project-export", { type: "project-export", export: { ...job } });
  }
};
function killGroup(pid, signal) {
  try {
    process.kill(-pid, signal);
  } catch {
    process.kill(pid, signal);
  }
}

// src/host/routes/machine-jobs.ts
var MACHINE_JOB_KINDS = ["create", "start", "stop", "remove", "load-image"];
var MACHINE_NO_STOP = {
  create: ["boot", "worker"],
  start: ["stop", "boot", "worker"],
  stop: ["stop"],
  remove: ["delete"],
  "load-image": ["unpack"]
};
function machineStopBlocked(kind, step) {
  if (!MACHINE_NO_STOP[kind].includes(step)) return null;
  if (step === "boot") return "The VM is booting. LayerFS can't stop a boot; when it ends you can stop or remove the machine.";
  if (step === "worker") return "Almost done: the worker is starting.";
  return "Past the point where it can stop.";
}
function machineJobOutcome(error) {
  if (error?.code === "Stopped" && error?.detail?.committed !== true && (!error?.transport || error.transport === "refusal")) return "stopped";
  if (error?.code === "Unknown" || error?.transport && error.transport !== "refusal") return "unknown";
  return "failed";
}
var MACHINE_EVERY_MS = 500;
var MACHINE_KEEP = 50;
var newId2 = () => `m-${Date.now().toString(36)}-${randomBytes3(2).toString("hex")}`;
var copyOf = (j) => ({ ...j, input: { ...j.input }, phases: [...j.phases], ...j.progress ? { progress: { ...j.progress } } : {}, ...j.error ? { error: { ...j.error } } : {} });
var count3 = (v) => typeof v === "number" && Number.isFinite(v) && v >= 0 ? v : null;
function phaseOf(p) {
  if (p && typeof p === "object" && typeof p.phase === "string" && p.phase) return p.phase;
  if (p && typeof p === "object" && p.stage === "docker-engine") return "engine";
  return null;
}
var MachineJobs = class {
  /**
   * @param emit - publishes a host event (`machine-job`).
   * @param kill - signals a CLI's process group (tests pass a recorder).
   * @param settled - after a job ends, whatever its outcome (the machines view reads anew).
   */
  constructor(emit, kill = killGroup, settled2 = () => {
  }) {
    this.emit = emit;
    this.kill = kill;
    this.settled = settled2;
  }
  emit;
  kill;
  settled;
  jobs = /* @__PURE__ */ new Map();
  runs = /* @__PURE__ */ new Map();
  /** The running job of `name`, if any (a copy: only one for the same image). */
  running(name5, kind, image) {
    for (const j of this.jobs.values()) {
      if (j.ended || j.name !== name5) continue;
      if (kind === "load-image" ? j.kind === "load-image" && j.input.image === image : j.kind !== "load-image") return copyOf(j);
    }
    return void 0;
  }
  /**
   * Admits a job and starts `run` in the background; answers the `queued`
   * entry. One create, start, stop or remove of a machine at a time (another is
   * refused `Busy`, naming the running one); copies run beside them.
   */
  admit(kind, name5, input, run, { signalStop = false } = {}) {
    if (kind !== "load-image") {
      const busy = this.running(name5);
      if (busy) throw Object.assign(refuse(409, "Busy", `Machine ${name5} is busy: a ${busy.kind} of it is running.`), { detail: { job: busy.id, kind: busy.kind } });
    }
    const now = Date.now();
    const job = { id: newId2(), kind, name: name5, input: { ...input }, started: now, ended: null, step: "queued", phases: [], progress: null, waiting: null, spawned: false, signalStop, rev: 0, outcome: null, error: null, result: null };
    this.jobs.set(job.id, job);
    this.trim();
    const state = { pid: null, signalled: false, last: 0, timer: null, wait: new AbortController(), done: Promise.resolve(job) };
    this.runs.set(job.id, state);
    const hooks = {
      on_progress: (p) => this.progress(job, p),
      on_spawn: (pid) => {
        state.pid = pid;
        job.spawned = true;
        job.waiting = null;
        this.send(job);
        if (job.stopping) this.signal(job);
      },
      // waiting its turn (the machines lane runs 4 at once; one CLI per Store): the views say so, and a Stop takes it out of the queue
      on_wait: (why) => {
        job.waiting = why;
        this.send(job);
      },
      wait_signal: state.wait.signal,
      // between a restart's stop and its start: no process runs, and a Stop now drops the start from its queue
      // a Stop already asked (its SIGTERM may have reached the stop call, which finished anyway): the start never starts
      idle: () => {
        if (job.ended) return;
        state.pid = null;
        if (job.stopping || state.signalled) {
          state.wait.abort();
          return;
        }
        job.spawned = false;
        job.step = "queued";
        this.send(job);
      }
    };
    state.done = Promise.resolve().then(() => run(hooks)).then(
      (result) => Object.assign(job, { step: "done", outcome: "succeeded", result: result ?? null }),
      (error) => {
        const outcome2 = machineJobOutcome(error);
        const detail = error?.detail && typeof error.detail === "object" ? { detail: error.detail } : {};
        Object.assign(job, {
          step: outcome2 === "failed" ? "failed" : outcome2,
          outcome: outcome2,
          error: outcome2 === "stopped" ? null : { code: typeof error?.code === "string" ? error.code : "Unknown", message: error?.message ?? String(error), ...detail, ...fixOf(error), ...error?.transport ? { transport: error.transport } : {} }
        });
      }
    ).then(() => {
      job.ended = Date.now();
      job.waiting = null;
      job.spawned = false;
      if (state.timer) clearTimeout(state.timer);
      this.runs.delete(job.id);
      this.send(job);
      try {
        this.settled(copyOf(job));
      } catch {
      }
      return copyOf(job);
    });
    this.send(job);
    return copyOf(job);
  }
  /** The job's end: resolves with its ended copy (never rejects). */
  done(id) {
    const run = this.runs.get(id);
    if (run) return run.done;
    const job = this.jobs.get(id);
    if (!job) return Promise.reject(refuse(404, "NotFound", `no machine job ${id}`));
    return Promise.resolve(copyOf(job));
  }
  /** Every job this host kept, newest first: `{ jobs }`. */
  list() {
    return { jobs: [...this.jobs.values()].reverse().map(copyOf) };
  }
  get(id) {
    const job = this.jobs.get(id);
    if (!job) throw refuse(404, "NotFound", "The machine task is no longer available. Refresh Machines to check its result.");
    return copyOf(job);
  }
  /** Dismisses an ended job; a running one is refused (closing a view stops nothing). */
  dismiss(id) {
    const job = this.jobs.get(id);
    if (!job) throw refuse(404, "NotFound", `no machine job ${id}`);
    if (!job.ended) throw refuse(409, "Busy", `The ${job.kind} of ${job.name} is still running`);
    this.jobs.delete(id);
    return this.list();
  }
  /**
   * Stop: before the CLI starts, its wait is aborted (no process starts; it ends
   * stopped); once it runs, one SIGTERM to its process group. Refused once ended
   * and past the point of no return.
   */
  stop(id) {
    const job = this.jobs.get(id);
    if (!job) throw refuse(404, "NotFound", "The machine task is no longer available. Refresh Machines to check its result.");
    if (job.ended) throw refuse(409, "Conflict", `The ${job.kind} of ${job.name} has already ended`);
    const blocked = machineStopBlocked(job.kind, job.step);
    if (blocked) throw Object.assign(refuse(409, "Busy", blocked), { detail: { phase: job.step } });
    const run = this.runs.get(job.id);
    if (run?.pid && !job.signalStop) throw Object.assign(refuse(409, "Busy", "This LayerFS build can't stop it once it runs; it ends on its own."), { detail: { phase: job.step, running: true } });
    const first = !job.stopping;
    job.stopping = true;
    if (run && !run.pid) run.wait.abort();
    this.signal(job);
    if (first) this.send(job);
    return copyOf(job);
  }
  /** Ended jobs past {@link MACHINE_KEEP} leave, the oldest first. */
  trim() {
    const ended = [...this.jobs.values()].filter((j) => j.ended);
    for (const j of ended.slice(0, Math.max(0, ended.length - MACHINE_KEEP))) this.jobs.delete(j.id);
  }
  progress(job, p) {
    if (job.ended) return;
    const phase = phaseOf(p);
    if (!phase) return;
    const moved = phase !== job.phases.at(-1)?.phase;
    if (moved) job.phases.push({ phase, at: Date.now() });
    job.step = phase;
    if (job.waiting) job.waiting = null;
    job.progress = phase === "engine" ? null : { phase, done: count3(p?.done), total: count3(p?.total) };
    const run = this.runs.get(job.id);
    if (moved || !run) {
      this.send(job);
      return;
    }
    if (run.timer) return;
    const wait = MACHINE_EVERY_MS - (Date.now() - run.last);
    if (wait <= 0) {
      this.send(job);
      return;
    }
    run.timer = setTimeout(() => {
      run.timer = null;
      if (!job.ended) this.send(job);
    }, wait);
  }
  signal(job) {
    const run = this.runs.get(job.id);
    if (!run?.pid || run.signalled || job.ended || !job.signalStop) return;
    try {
      this.kill(run.pid, "SIGTERM");
      run.signalled = true;
    } catch (error) {
      if (error?.code === "ESRCH") run.signalled = true;
    }
  }
  send(job) {
    const run = this.runs.get(job.id);
    if (run) {
      run.last = Date.now();
      if (run.timer) {
        clearTimeout(run.timer);
        run.timer = null;
      }
    }
    job.rev++;
    this.emit("machine-job", { type: "machine-job", job: copyOf(job) });
  }
};
function jobError(job) {
  if (job.outcome === "stopped") return Object.assign(new Error(`The ${job.kind} of ${job.name} was stopped`), { code: "Stopped", transport: "refusal", detail: { phase: job.phases.at(-1)?.phase ?? null, committed: false, where: job.name } });
  const e = job.error ?? { code: "Unknown", message: `The ${job.kind} of ${job.name} ended without an answer` };
  return Object.assign(new Error(e.message), { code: e.code, ...e.detail !== void 0 ? { detail: e.detail } : {}, ...e.fix ? { fix: e.fix } : {}, ...e.transport ? { transport: e.transport } : {} });
}

// src/host/routes/host-calls.ts
var CALL_ID = /^c-[a-z0-9-]{1,40}$/;
var HOST_CALL_KEEP = 50;
function callIdOf(body) {
  const id = body?.call;
  if (id === void 0 || id === null) return null;
  if (typeof id !== "string" || !CALL_ID.test(id)) throw refuse(400, "InvalidInput", "call is c- followed by up to 40 lowercase letters, digits and dashes");
  return id;
}
var unstarted = (error) => error?.code === "Stopped" && error?.detail?.phase === null && error?.detail?.committed === false;
function hostCallBlocked(c) {
  if (!c.running) return null;
  if (c.stoppable === "between" && c.progress && c.progress.done + 1 < c.progress.total) return null;
  return c.kind === "machine-prune" ? "One call that LayerFS can't stop; it ends on its own." : "LayerFS can't stop this check; it ends on its own.";
}
var copyOf2 = (c) => ({ ...c, ...c.waiting ? { waiting: { ...c.waiting } } : {}, ...c.progress ? { progress: { ...c.progress } } : {} });
var PLAIN = { stopped: false, step() {
}, call: (fn) => fn({}) };
var HostCalls = class {
  constructor(emit) {
    this.emit = emit;
  }
  emit;
  calls = /* @__PURE__ */ new Map();
  /** The current LayerFS call's wait of each call, until its process starts. */
  waits = /* @__PURE__ */ new Map();
  /** Runs a request's body as call `id` (none: as before); answers what the body answers. A body's answer with `stopped: true` ends it `stopped`. */
  async run(id, kind, subject, stoppable, body) {
    if (!id) return body(PLAIN);
    if (this.calls.get(id)?.ended === null) throw refuse(409, "Conflict", `A call ${id} is already running`);
    const c = { id, kind, subject, started: Date.now(), ended: null, waiting: null, running: false, progress: null, stopping: false, stoppable, rev: 0, outcome: null };
    this.calls.delete(id);
    this.calls.set(id, c);
    this.trim();
    this.send(c);
    const run = {
      get stopped() {
        return c.stopping;
      },
      step: (done, total) => {
        c.progress = { done, total };
        this.send(c);
      },
      call: async (fn) => {
        const wait = new AbortController();
        if (c.stopping) wait.abort();
        this.waits.set(id, wait);
        try {
          return await fn({
            on_wait: (why) => {
              c.waiting = why;
              this.send(c);
            },
            // past this point LayerFS runs it to its end: the wait goes, nothing is signalled
            on_spawn: () => {
              this.waits.delete(id);
              c.waiting = null;
              c.running = true;
              this.send(c);
            },
            wait_signal: wait.signal
          });
        } finally {
          this.waits.delete(id);
          if (c.running || c.waiting) {
            c.running = false;
            c.waiting = null;
            this.send(c);
          }
        }
      }
    };
    try {
      const answer = await body(run);
      c.outcome = answer?.stopped === true ? "stopped" : "succeeded";
      return answer;
    } catch (error) {
      const stopped = c.stopping && unstarted(error);
      c.outcome = stopped ? "stopped" : error?.code === "Unknown" || error?.transport && error.transport !== "refusal" ? "unknown" : "failed";
      if (stopped) error.message = "Stopped before it started. Nothing changed.";
      throw error;
    } finally {
      c.ended = Date.now();
      c.running = false;
      c.waiting = null;
      this.waits.delete(id);
      this.send(c);
    }
  }
  /** Every call this host kept, newest first: `{ calls }`. */
  list() {
    return { calls: [...this.calls.values()].reverse().map(copyOf2) };
  }
  get(id) {
    const c = this.calls.get(id);
    if (!c) throw refuse(404, "NotFound", `no host call ${id}`);
    return copyOf2(c);
  }
  /** Stop: the current call leaves its queue (no process starts) and no further call starts; never a signal. */
  stop(id) {
    const c = this.calls.get(id);
    if (!c) throw refuse(404, "NotFound", `no host call ${id}`);
    if (c.ended) throw refuse(409, "Conflict", "The call has already ended");
    const blocked = hostCallBlocked(c);
    if (blocked) throw Object.assign(refuse(409, "Busy", blocked), { detail: { call: id, kind: c.kind, running: true } });
    if (!c.stopping) {
      c.stopping = true;
      this.waits.get(id)?.abort();
      this.send(c);
    }
    return copyOf2(c);
  }
  /** Ended calls past {@link HOST_CALL_KEEP} leave, the oldest first. */
  trim() {
    const ended = [...this.calls.values()].filter((c) => c.ended !== null);
    for (const c of ended.slice(0, Math.max(0, ended.length - HOST_CALL_KEEP))) this.calls.delete(c.id);
  }
  send(c) {
    c.rev++;
    this.emit("host-call", { type: "host-call", call: copyOf2(c) });
  }
};

// src/host/routes/projects.ts
import { randomUUID as randomUUID3 } from "node:crypto";
import { mkdirSync as mkdirSync7, mkdtempSync, realpathSync as realpathSync4, rmSync as rmSync3, statSync as statSync9 } from "node:fs";
import { isAbsolute as isAbsolute6, join as join15, relative as relative2, sep as sep2 } from "node:path";

// src/host/routes/storage-observations.ts
import { createHash as createHash5, randomUUID as randomUUID2 } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { join as join13, resolve as resolve3 } from "node:path";
var OBSERVATION_GAP_MS = 30 * 60 * 1e3;
var MAX_POINTS = 1e3;
var MAX_SERIES = 8;
var RETAIN_MS = 90 * 864e5;
var digest = (value) => createHash5("sha256").update(value).digest("hex");
var fields = ["engine", "size", "logical_bytes", "canonical_bytes", "stored_bytes", "metadata_bytes", "file_bytes", "reusable_bytes", "dedupe", "compression"];
var StorageObservations = class {
  constructor(root, home, now = Date.now) {
    this.now = now;
    this.directory = join13(root, "storage-observations");
    this.home = resolve3(home ?? root);
  }
  now;
  directory;
  home;
  pending = /* @__PURE__ */ new Map();
  path(store) {
    return join13(this.directory, `${digest(`${this.home}\0${store}`)}.json`);
  }
  async read(store) {
    try {
      const value = JSON.parse(await readFile(this.path(store), "utf8"));
      if (value.version !== 1 || value.store !== store || !Array.isArray(value.series)) throw new Error("Invalid Store observation journal");
      return value;
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
      return { version: 1, scope: "store", store, gapAfterMs: OBSERVATION_GAP_MS, retentionDays: 90, maxPoints: MAX_POINTS, series: [] };
    }
  }
  record(store, stats, record) {
    const next = (this.pending.get(store) ?? Promise.resolve()).catch(() => {
    }).then(() => this.append(store, stats, record));
    this.pending.set(store, next);
    return next.finally(() => {
      if (this.pending.get(store) === next) this.pending.delete(store);
    });
  }
  async append(store, stats, record) {
    if (typeof stats.store_id !== "string" || !stats.store_id) throw new Error("This LayerFS build does not expose Store identity; disk observations are unavailable");
    const generation = stats.store_generation;
    if (generation == null) throw new Error("This LayerFS build does not expose Store generation; disk observations are unavailable");
    const identity = digest(stringify([this.home, store, stats.store_id, generation, stats.engine, record?.machine ?? null]));
    const now = this.now(), journal = await this.read(store);
    journal.series = journal.series.map((series2) => ({ ...series2, points: series2.points.filter((p) => p.observedAt >= now - RETAIN_MS) })).filter((series2) => series2.points.length);
    let series = journal.series.at(-1);
    if (!series || series.identity !== identity || now < series.points.at(-1).observedAt) {
      series = { identity, startedAt: now, points: [] };
      journal.series.push(series);
    }
    const snapshot = Object.fromEntries(fields.filter((field) => Object.hasOwn(stats, field)).map((field) => [field, stats[field]]));
    series.points.push({ observedAt: now, stats: snapshot });
    let count5 = journal.series.reduce((sum, item) => sum + item.points.length, 0);
    while (count5 > MAX_POINTS) {
      journal.series[0].points.shift();
      count5--;
      if (!journal.series[0].points.length) journal.series.shift();
    }
    journal.series = journal.series.slice(-MAX_SERIES);
    await mkdir(this.directory, { recursive: true, mode: 448 });
    const file = this.path(store), temporary = `${file}.${randomUUID2()}.tmp`;
    await writeFile(temporary, `${stringify(journal)}
`, { mode: 384 });
    await rename(temporary, file);
  }
};

// src/host/routes/project-storage.ts
import { createHash as createHash6 } from "node:crypto";
import { mkdir as mkdir2, readFile as readFile2, rename as rename2, writeFile as writeFile2 } from "node:fs/promises";
import { join as join14, resolve as resolve4 } from "node:path";
var PAGE_SIZE = 100;
var SAVE_MS = 5e3;
var RECENT = 30;
var GROWTH_POINTS = 40;
var FRESH_MS = 15e3;
var FAILED_MS = 6e4;
var MESSAGE = 120;
var digest2 = (value) => createHash6("sha256").update(value).digest("hex");
var num2 = (value) => typeof value === "number" && Number.isFinite(value) ? value : 0;
var isCommit = (c) => !c?.source_branch;
function forgetRemoved(ledger, branches) {
  const live = new Set(branches.map((b) => String(b?.branch ?? "")));
  if (!live.has("main")) return false;
  let dropped = false;
  for (const branch of Object.keys(ledger.heads)) if (!live.has(branch)) {
    delete ledger.heads[branch];
    dropped = true;
  }
  for (const [id, row] of Object.entries(ledger.commits)) if (!live.has(row[6])) {
    delete ledger.commits[id];
    dropped = true;
  }
  return dropped;
}
var HISTORY_FAMILIES = /* @__PURE__ */ new Set(["project", "branch", "commit", "file", "workspace"]);
function ledgerWrites(change) {
  if (change.unknown) return "all";
  const history = change.calls.filter((c) => HISTORY_FAMILIES.has(c.split(".")[0] ?? ""));
  if (!history.length) return null;
  if (history.some((c) => c.startsWith("workspace.") && c !== "workspace.mount" && c !== "workspace.unmount")) return "all";
  return change.projects.length ? change.projects : null;
}
var ProjectStorageLedgers = class {
  constructor(root, home, lfs, log = () => {
  }, now = Date.now) {
    this.lfs = lfs;
    this.log = log;
    this.now = now;
    this.directory = join14(root, "project-storage");
    this.home = resolve4(home ?? root);
  }
  lfs;
  log;
  now;
  directory;
  home;
  jobs = /* @__PURE__ */ new Map();
  errors = /* @__PURE__ */ new Map();
  /** Ledger key -> when its last refresh started (what it read is as new as that). */
  finished = /* @__PURE__ */ new Map();
  /** Project -> when LayerFS's call log last showed a write to it; `*`: a write to anything (an unreadable log). */
  writes = /* @__PURE__ */ new Map();
  /** A project record's ledger file: a recreated project (another `created`) starts a new one. */
  path(project, created) {
    return join14(this.directory, `${digest2(`${this.home}\0${project}\0${created ?? ""}`)}.json`);
  }
  async read(project, created) {
    try {
      const value = JSON.parse(await readFile2(this.path(project, created), "utf8"));
      if (value.version === 2 && value.project === project && value.created === created && value.commits && value.heads && value.publications && value.init) return value;
    } catch (error) {
      if (error.code !== "ENOENT") this.log(`[host] project storage ledger of ${project}: ${error?.message ?? error}`);
    }
    return { version: 2, project, created, commits: {}, heads: {}, publications: { count: 0, logical: 0, head: null }, init: { count: 0, logical: 0 }, branchCount: null, updatedAt: null };
  }
  async write(ledger) {
    await mkdir2(this.directory, { recursive: true });
    const file = this.path(ledger.project, ledger.created), temp = `${file}.${process.pid}.tmp`;
    await writeFile2(temp, JSON.stringify(ledger));
    await rename2(temp, file);
  }
  /**
   * LayerFS's call log showed writes to `projects` (`all`: to anything, the
   * log could not be read): their next view counts again, however recent the
   * last refresh. A refresh running now started before the write: its answer
   * is stale too, so the read after it counts again.
   */
  changed(projects) {
    const at = this.now();
    if (projects === "all") this.writes.set("*", at);
    else for (const project of projects) this.writes.set(project, at);
    while (this.writes.size > 1e3) this.writes.delete(this.writes.keys().next().value);
  }
  /** Whether a write to `project` was seen after `since`. */
  wroteSince(project, since) {
    return (this.writes.get(project) ?? -Infinity) >= since || (this.writes.get("*") ?? -Infinity) >= since;
  }
  /** Starts a refresh unless one runs or one finished a moment ago with no write to the project since; returns the running one. */
  refresh(project, created, force = false) {
    const key = this.path(project, created);
    const running = this.jobs.get(key);
    if (running) return running;
    const last = this.finished.get(key);
    const fresh = last !== void 0 && this.now() - last < (this.errors.has(key) ? FAILED_MS : FRESH_MS) && !this.wroteSince(project, last);
    if (!force && fresh) return null;
    const started = this.now();
    const job = { promise: Promise.resolve(), progress: { branches: 0, branchesTotal: 0, saves: 0 }, ledger: null };
    job.promise = this.build(project, created, job).then(() => {
      this.errors.delete(key);
    }, (error) => {
      this.errors.set(key, { code: error?.code ?? "Failed", message: error?.message ?? String(error), detail: error?.detail ?? null, ...fixOf(error) });
      this.log(`[host] project storage of ${project}: ${error?.message ?? error}`);
    }).finally(() => {
      this.jobs.delete(key);
      this.finished.set(key, started);
    });
    this.jobs.set(key, job);
    return job;
  }
  /** Waits for the running refresh, if any (tests and shutdown). */
  async settle(project, created) {
    await this.jobs.get(this.path(project, created))?.promise;
  }
  async close() {
    await Promise.all([...this.jobs.values()].map((job) => job.promise));
  }
  /**
   * Walks `branch` from `head` newest first (2.0 `commit list --at <head>
   * --detail`, by cursor: the cursor pins the Commit the first page read),
   * handing each page's rows to `take` until `known` matches. The long rows
   * always carry their byte counts.
   */
  async walk(project, branch, head, known3, take) {
    let cursor = null;
    for (; ; ) {
      const listed = await this.lfs().commit.list(project, branch, { at: head, limit: PAGE_SIZE, ...cursor ? { cursor } : {}, detail: true });
      const rows = [];
      let reached = false;
      for (const c of listed?.items ?? []) {
        const id = String(c.commit);
        if (known3(id)) {
          reached = true;
          break;
        }
        rows.push({ ...c, id });
      }
      await take(rows);
      const next = listed?.next_cursor ?? null;
      if (reached || !next || next === cursor) return;
      cursor = next;
    }
  }
  /** A ledger row from a listed 2.0 Commit (`created_at`, `size`, `new_*_bytes`). */
  row(branch, c) {
    const at = typeof c.created_at === "string" ? Date.parse(c.created_at) : NaN;
    return [Number.isFinite(at) ? at : null, c.via ?? null, num2(c.size), num2(c.new_canonical_bytes), num2(c.new_stored_bytes), num2(c.new_metadata_bytes), branch, String(c.message ?? "").slice(0, MESSAGE)];
  }
  async build(project, created, job) {
    const lfs = this.lfs(), progress = job.progress;
    const ledger = job.ledger = await this.read(project, created);
    const branches = await pages((p) => lfs.branch.list(project, { ...p, detail: true }));
    const side = branches.filter((b) => b.branch !== "main" && b.commit && b.commit !== b.forked_from);
    progress.branchesTotal = side.length;
    let dirty = forgetRemoved(ledger, branches), lastWrite = this.now();
    if (ledger.branchCount !== branches.length) {
      ledger.branchCount = branches.length;
      dirty = true;
    }
    const save = async () => {
      if (dirty && this.now() - lastWrite > SAVE_MS) {
        await this.write(ledger);
        dirty = false;
        lastWrite = this.now();
      }
    };
    for (const b of side) {
      const head = b.commit;
      if (ledger.heads[b.branch] !== head) {
        await this.walk(project, b.branch, head, (id) => id in ledger.commits, async (rows) => {
          for (const c of rows.filter(isCommit)) {
            ledger.commits[c.id] = this.row(b.branch, c);
            progress.saves++;
          }
          dirty = true;
          await save();
        });
        ledger.heads[b.branch] = head;
        dirty = true;
      }
      progress.branches++;
      await save();
    }
    const main = branches.find((b) => b.branch === "main");
    const mainHead = main?.commit ?? null;
    if (mainHead && mainHead !== ledger.publications.head) {
      const layers = [];
      await this.walk(project, "main", mainHead, (id) => id === ledger.publications.head, async (rows) => {
        layers.push(...rows);
      });
      const inits = layers.filter((c) => c.via === "init"), published = layers.filter((c) => c.via !== "init");
      const logical = (rows) => rows.reduce((sum, c) => sum + num2(c.size), 0);
      ledger.publications = { count: ledger.publications.count + published.length, logical: ledger.publications.logical + logical(published), head: mainHead };
      ledger.init = { count: ledger.init.count + inits.length, logical: ledger.init.logical + logical(inits) };
      dirty = true;
    }
    ledger.updatedAt = this.now();
    await this.write(ledger);
  }
  /**
   * ProjectStorage: the ledger's totals (null while nothing is counted;
   * `partial` until a first read finishes), the newest saves, the growth of
   * packed bytes, and the running refresh. While a refresh runs the view reads
   * the ledger it fills, so the totals grow as the saves are counted.
   */
  async view(project, created, options = {}) {
    const job = options.quiet ? null : this.refresh(project, created, options.refresh === true);
    const key = this.path(project, created);
    const ledger = job?.ledger ?? await this.read(project, created);
    const rows = Object.entries(ledger.commits).sort((a, b) => (a[1][0] ?? 0) - (b[1][0] ?? 0));
    const totals = ledger.updatedAt === null && !rows.length ? null : {
      // every Commit of the project: its saves on side Branches, then main's Init and publications
      commits: rows.length + ledger.publications.count + ledger.init.count,
      saves: rows.length,
      merges: rows.filter(([, r]) => r[1] === "merge").length,
      // every Branch LayerFS lists, main included; `savedBranches`: those with a save of their own
      branches: ledger.branchCount ?? Object.keys(ledger.heads).length,
      savedBranches: Object.keys(ledger.heads).length,
      publications: ledger.publications.count,
      init: ledger.init.count,
      initLogical: ledger.init.logical,
      commitLogical: rows.reduce((sum, [, r]) => sum + r[2], 0),
      publicationLogical: ledger.publications.logical,
      canonical: rows.reduce((sum, [, r]) => sum + r[3], 0),
      stored: rows.reduce((sum, [, r]) => sum + r[4], 0),
      metadata: rows.reduce((sum, [, r]) => sum + r[5], 0)
    };
    const growth = [];
    if (rows.length) {
      let sum = 0, at = 0;
      for (let i = 0; i < GROWTH_POINTS; i++) {
        const end = Math.ceil((i + 1) * rows.length / GROWTH_POINTS);
        for (; at < end; at++) sum += rows[at][1][4];
        growth.push(sum);
      }
    }
    return {
      project,
      totals,
      growth,
      recent: rows.slice(-RECENT).map(([id, r]) => ({ id, time: r[0], via: r[1], logical: r[2], stored: r[4], branch: r[6], message: r[7] })),
      updatedAt: ledger.updatedAt,
      partial: ledger.updatedAt === null,
      building: job ? { ...job.progress } : null,
      error: job ? null : this.errors.get(key) ?? null
    };
  }
};

// src/shared/host-machine.ts
var isHostName = (name5) => name5 === "macos-host" || name5 === "linux-host";
var hostNameFor = (os) => os === "macos" || os === "darwin" ? "macos-host" : os === "linux" ? "linux-host" : null;

// src/host/layerfs/machine-records.ts
var HOST_MACHINE = hostNameFor(process.platform) ?? "linux-host";
var text3 = (value) => typeof value === "string" && value ? value : null;
var num3 = (value) => typeof value === "number" && Number.isFinite(value) ? value : null;
var list = (value) => Array.isArray(value) ? value : [];
var STATES = /* @__PURE__ */ new Set(["ready", "busy", "stopped", "blocked", "broken", "unknown"]);
var opOf = (o) => {
  if (!o || typeof o !== "object" || typeof o.name !== "string") return null;
  const at = typeof o.started_at === "string" ? Date.parse(o.started_at) : NaN;
  return { id: "", name: o.name, phase: text3(o.phase) ?? "", started: Number.isFinite(at) ? at : null, uncertain: false };
};
var msAt = (v) => {
  if (typeof v !== "string") return null;
  const at = Date.parse(v);
  return Number.isFinite(at) ? at : null;
};
function attachedOf(s) {
  const rows = (Array.isArray(s?.machines) ? s.machines : []).map((r) => typeof r === "string" ? { machine: r } : r).filter((r) => typeof r?.machine === "string" && r.machine);
  return rows.map((r) => {
    const reach = r.reach && typeof r.reach === "object" ? r.reach : null;
    const reached = r.reached === "ok" || r.reached === "failed" ? r.reached : reach ? reach.ok === true ? "ok" : "failed" : null;
    return { machine: String(r.machine), reached, reach };
  });
}
function companionsOf(s) {
  const out = {};
  const b = s?.blocked_by;
  if (b && typeof b === "object") out.blockedBy = { ...typeof b.machine === "string" ? { machine: b.machine } : {}, ...typeof b.store === "string" ? { store: b.store } : {}, ...typeof b.sandbox === "string" ? { sandbox: b.sandbox } : {}, reason: String(b.reason ?? "") };
  if (typeof s?.reason === "string" && s.reason) out.reason = s.reason;
  if (typeof s?.fix === "string" && s.fix) out.fix = s.fix;
  if (typeof s?.message === "string" && s.message) out.message = s.message;
  const seen = msAt(s?.observed_at);
  if (seen !== null) out.observedAt = seen;
  return out;
}
function machineOf(m) {
  const state = text3(m.state) ?? "ready";
  return {
    name: String(m.machine),
    // empty for a record LayerFS could not read (it lists the machine `broken`/`failed` with no platform)
    platform: text3(m.platform) ?? "",
    backend: text3(m.backend),
    // the SDK's state, as it is (#537 U4)
    state: STATES.has(state) ? state : "unknown",
    op: opOf(m.op),
    reason: text3(m.reason),
    fix: text3(m.fix),
    message: text3(m.message),
    observedAt: text3(m.observed_at),
    // `sqlite`, `postgresql_sandbox`, `log` (the machine has a worker log to read)
    supports: list(m.supports).map(String),
    cpus: num3(m.cpus),
    memory: num3(m.memory_bytes),
    disk: num3(m.disk_bytes),
    // the first 20 names; `stores_count` / `sandboxes_count` sit beside a cut list
    stores: list(m.stores).map(String),
    sandboxes: list(m.sandboxes).map(String),
    storesCount: num3(m.stores_count) ?? list(m.stores).length,
    sandboxesCount: num3(m.sandboxes_count) ?? list(m.sandboxes).length,
    ...text3(m.image) ? { image: m.image } : {},
    ...text3(m.os_image) ? { osImage: m.os_image } : {},
    ...text3(m.docker) ? { docker: m.docker } : {},
    ...text3(m.wsl) ? { wsl: m.wsl } : {},
    ...text3(m.daemon) ? { daemon: m.daemon } : {}
  };
}
var unreadableRecord = (m) => m.state === "broken" && m.reason === "failed" && !m.platform;
function probedRecord(record, got) {
  if (!got || typeof got !== "object") return record;
  const merged = { ...record, ...got, machine: record?.machine ?? got.machine };
  if (record?.state !== "broken") return merged;
  for (const key of ["state", "reason", "fix", "message", "op"]) {
    if (record[key] === void 0 || record[key] === null) delete merged[key];
    else merged[key] = record[key];
  }
  return merged;
}
async function machineRows(lfs, options = {}) {
  return list((await lfs.machine.list({ detail: true, ...options }))?.items).map(machineOf);
}
var runsPostgresql = (m) => !m.supports || m.supports.includes("postgresql_sandbox");

// src/host/placement.ts
var placeable = (m) => runsPostgresql(m) && (m.state ?? "ready") === "ready";
function attachedFrom(store) {
  const rows = attachedOf(store);
  return [...rows.filter((r) => r.reached === "ok"), ...rows.filter((r) => r.reached !== "ok")].map((r) => r.machine);
}
function lastUsed(sandboxes) {
  const at = (s) => {
    const t = Date.parse(String(s?.created_at ?? ""));
    return Number.isFinite(t) ? t : 0;
  };
  const newest = [...sandboxes].filter((s) => typeof s?.machine === "string" && s.machine).sort((a, b) => at(b) - at(a))[0];
  return newest ? String(newest.machine) : null;
}
function pgPlacement(machines, { last, attached }) {
  const ok = (name5) => !!name5 && machines.some((m) => m.name === name5 && placeable(m));
  if (ok(last) && attached.includes(last)) return last;
  return attached.length === 1 ? attached[0] : null;
}

// src/host/routes/sandbox-creates.ts
import { randomBytes as randomBytes4 } from "node:crypto";

// src/shared/sandbox-jobs.ts
var CREATE_STOP_WINDOWS = ["queued", "machine", "inspect", "lock", "export", "send", "unpack"];
var REMOVE_STOP_WINDOWS = ["queued", "cancel"];
function createStopBlocked(phase) {
  if (CREATE_STOP_WINDOWS.includes(phase)) return null;
  return phase === "start" ? "start" : phase === "mount" ? "mount" : "past";
}
var removeStopBlocked = (step) => REMOVE_STOP_WINDOWS.includes(step) ? null : "past";

// src/host/routes/sandbox-creates.ts
function createStopReason(phase) {
  const why = createStopBlocked(phase);
  if (why === "start") return "The Sandbox is starting. LayerFS can't stop that; once it is made you can remove it.";
  if (why === "mount") return "Past the point where it can stop: the Branch is being mounted.";
  return why ? "Past the point where it can stop." : null;
}
var stoppedBefore = (phase) => Object.assign(new Error("Stopped before the Sandbox was created"), { code: "Stopped", transport: "refusal", detail: { phase, committed: false } });
var COPY = /* @__PURE__ */ new Set(["inspect", "lock", "export", "send"]);
function bytesAfter(job, u) {
  const carry = COPY.has(u.phase) && COPY.has(job.phase);
  const total = typeof u.total === "number" ? u.total : carry ? job.total : void 0;
  let done = typeof u.done === "number" ? u.done : carry ? job.done : void 0;
  if (carry && done !== void 0 && job.done !== void 0 && total === job.total && done < job.done) done = job.done;
  return { ...done !== void 0 ? { done } : {}, ...total !== void 0 ? { total } : {} };
}
var ENDED = /* @__PURE__ */ new Set(["done", "failed", "stopped"]);
var KEPT = /* @__PURE__ */ new Set(["failed", "stopped"]);
var FAILED_KEEP_MS = 10 * 6e4;
var BYTES_EVERY_MS2 = 500;
var newId3 = () => `c-${Date.now().toString(36)}-${randomBytes4(2).toString("hex")}`;
var copyOf3 = (j) => ({ ...j, input: { ...j.input } });
var errorOf = (error) => {
  const detail = error?.detail && typeof error.detail === "object" ? error.detail : void 0;
  return { code: typeof error?.code === "string" ? error.code : "Unknown", message: error?.message ?? String(error), ...detail ? { detail } : {}, ...fixOf(error), ...error?.transport && error.transport !== "refusal" ? { transport: String(error.transport) } : {} };
};
var RUNNING2 = "This LayerFS build can't stop it once it runs; it ends on its own.";
function signalOnce(run, kill) {
  if (!run?.pid || run.signalled) return;
  try {
    kill(run.pid, "SIGTERM");
    run.signalled = true;
  } catch (error) {
    if (error?.code === "ESRCH") run.signalled = true;
  }
}
var SandboxCreates = class {
  /**
   * @param emit - publishes a host event (`sandbox-progress`).
   * @param settled - after a job ends, done, stopped or failed (the machines view reads anew).
   * @param kill - signals a CLI's process group (tests pass a recorder).
   */
  constructor(emit, settled2 = () => {
  }, kill = killGroup) {
    this.emit = emit;
    this.settled = settled2;
    this.kill = kill;
  }
  emit;
  settled;
  kill;
  jobs = /* @__PURE__ */ new Map();
  /** Per job: a byte update held back, and when the last event went out. */
  pending = /* @__PURE__ */ new Map();
  runs = /* @__PURE__ */ new Map();
  /**
   * Admits a job and starts `run` in the background; answers the `queued`
   * entry. A failed or stopped job for the same name leaves the list (a
   * Sandbox name is unique in the home). `run` passes `hooks` to its CLI call.
   */
  admit(input, run, { signalStop = false } = {}) {
    this.forgetFailed(input.name);
    const now = Date.now();
    const job = { id: newId3(), input: { ...input }, phase: "queued", signalStop, startedAt: now, updatedAt: now };
    this.jobs.set(job.id, job);
    const state = { pid: null, signalled: false, wait: new AbortController() };
    this.runs.set(job.id, state);
    this.send(job);
    const admitted = copyOf3(job);
    const report = (u) => this.update(job.id, u);
    const hooks = {
      on_spawn: (pid) => {
        state.pid = pid;
        job.spawned = true;
        job.waiting = null;
        this.send(job);
        if (job.stopping && job.signalStop) signalOnce(state, this.kill);
      },
      // waiting its turn (the machines lane runs 4 at once; one CLI per Store): the row says so, and a Stop takes it out of the queue
      on_wait: (why) => {
        job.waiting = why;
        this.send(job);
      },
      wait_signal: state.wait.signal
    };
    void (async () => {
      try {
        await Promise.resolve();
        await run(report, hooks);
        this.finish(job.id, "done");
      } catch (error) {
        const outcome2 = machineJobOutcome(error);
        if (outcome2 === "stopped") this.finish(job.id, "stopped", void 0, "stopped");
        else this.finish(job.id, "failed", errorOf(error), outcome2);
      }
    })();
    return admitted;
  }
  /**
   * Stop: before the CLI starts, its wait is aborted (no process starts; in
   * `machine` the create never runs); once it runs, one SIGTERM to its process
   * group. Refused once ended and outside {@link CREATE_STOP_WINDOWS}.
   */
  stop(id) {
    const job = this.jobs.get(id);
    if (!job) throw refuse(404, "NotFound", "The Sandbox creation is no longer listed. Read the Sandboxes again to see its result.");
    if (ENDED.has(job.phase)) throw refuse(409, "Conflict", `Creating ${job.input.name} has already ended`);
    const blocked = createStopReason(job.phase);
    if (blocked) throw Object.assign(refuse(409, "Busy", blocked), { detail: { phase: job.phase } });
    const run = this.runs.get(id);
    if (run?.pid && !job.signalStop) throw Object.assign(refuse(409, "Busy", RUNNING2), { detail: { phase: job.phase, running: true } });
    const first = !job.stopping;
    job.stopping = true;
    if (run && !run.pid) run.wait.abort();
    if (job.signalStop) signalOnce(run, this.kill);
    if (first) {
      job.updatedAt = Date.now();
      this.send(job);
    }
    return copyOf3(job);
  }
  /** Running jobs and failed or stopped ones younger than {@link FAILED_KEEP_MS}. */
  list() {
    this.expire();
    return { creations: [...this.jobs.values()].map(copyOf3) };
  }
  /** Dismisses a failed or stopped job; a running one is refused (closing cancels nothing). */
  dismiss(id) {
    const job = this.jobs.get(id);
    if (!job) throw refuse(404, "NotFound", `no Sandbox creation ${id}`);
    if (!KEPT.has(job.phase)) throw refuse(409, "Busy", `Sandbox ${job.input.name} is still being created`);
    this.jobs.delete(id);
    return this.list();
  }
  /** A create of `name` succeeded anywhere (also without `background`): its failed jobs go. */
  created(name5) {
    this.forgetFailed(name5);
  }
  forgetFailed(name5) {
    for (const [id, j] of this.jobs) if (KEPT.has(j.phase) && j.input.name === name5) this.jobs.delete(id);
  }
  expire() {
    const now = Date.now();
    for (const [id, j] of this.jobs) if (KEPT.has(j.phase) && now - j.updatedAt >= FAILED_KEEP_MS) this.jobs.delete(id);
  }
  /** A phase change goes out at once; bytes within the same phase at most every {@link BYTES_EVERY_MS}. */
  update(id, u) {
    const job = this.jobs.get(id);
    if (!job || ENDED.has(job.phase)) return;
    const bytes = bytesAfter(job, u);
    const changed2 = u.phase !== job.phase && !(COPY.has(u.phase) && COPY.has(job.phase) && job.total !== void 0);
    job.phase = u.phase;
    if (job.waiting) job.waiting = null;
    if (bytes.done !== void 0) job.done = bytes.done;
    else delete job.done;
    if (bytes.total !== void 0) job.total = bytes.total;
    else delete job.total;
    job.updatedAt = Date.now();
    if (changed2) {
      this.send(job);
      return;
    }
    const p = this.pending.get(id) ?? { timer: null, last: 0 };
    this.pending.set(id, p);
    if (p.timer) return;
    const wait = BYTES_EVERY_MS2 - (Date.now() - p.last);
    if (wait <= 0) {
      this.send(job);
      return;
    }
    p.timer = setTimeout(() => {
      p.timer = null;
      const now = this.jobs.get(id);
      if (now && !ENDED.has(now.phase)) this.send(now);
    }, wait);
  }
  finish(id, phase, error, outcome2 = "succeeded") {
    const job = this.jobs.get(id);
    this.runs.delete(id);
    if (!job) return;
    job.phase = phase;
    job.outcome = outcome2;
    delete job.done;
    delete job.total;
    if (job.waiting) job.waiting = null;
    if (error) job.error = error;
    job.updatedAt = Date.now();
    this.send(job);
    const p = this.pending.get(id);
    if (p?.timer) clearTimeout(p.timer);
    this.pending.delete(id);
    if (phase === "done") {
      this.jobs.delete(id);
      this.forgetFailed(job.input.name);
    }
    try {
      this.settled();
    } catch {
    }
  }
  send(job) {
    const p = this.pending.get(job.id);
    if (p) {
      if (p.timer) {
        clearTimeout(p.timer);
        p.timer = null;
      }
      p.last = Date.now();
    } else this.pending.set(job.id, { timer: null, last: Date.now() });
    this.emit("sandbox-progress", { type: "sandbox-progress", creation: copyOf3(job) });
  }
};
var removeStopReason = (step) => removeStopBlocked(step) ? "Past the point where it can stop: the Sandbox is being stopped and deleted." : null;
var REMOVE_KEEP = 50;
var REMOVE_PHASES = /* @__PURE__ */ new Set(["cancel", "stop", "delete"]);
var newRemoveId = () => `r-${Date.now().toString(36)}-${randomBytes4(2).toString("hex")}`;
var removalCopy = (j) => ({ ...j, input: { ...j.input }, phases: [...j.phases], ...j.error ? { error: { ...j.error } } : {} });
var SandboxRemoves = class {
  /**
   * @param emit - publishes a host event (`sandbox-remove`).
   * @param kill - signals a CLI's process group (tests pass a recorder).
   * @param settled - after a job ends, whatever its outcome (the machines view reads anew).
   */
  constructor(emit, kill = killGroup, settled2 = () => {
  }) {
    this.emit = emit;
    this.kill = kill;
    this.settled = settled2;
  }
  emit;
  kill;
  settled;
  jobs = /* @__PURE__ */ new Map();
  runs = /* @__PURE__ */ new Map();
  /** Whether a remove is running (for runtime admission). */
  busy() {
    return [...this.jobs.values()].some((j) => !j.ended);
  }
  /** Admits a remove and starts `run` in the background; answers the `queued` entry. A second remove of the same Sandbox is refused `Busy`, naming the running one. */
  admit(input, run, { signalStop = false } = {}) {
    const busy = [...this.jobs.values()].find((j) => !j.ended && j.name === input.name);
    if (busy) throw Object.assign(refuse(409, "Busy", `Sandbox ${input.name} is already being deleted.`), { detail: { removal: busy.id } });
    const job = { id: newRemoveId(), name: input.name, input: { ...input }, started: Date.now(), ended: null, step: "queued", phases: [], waiting: null, spawned: false, signalStop, rev: 0, outcome: null, error: null, result: null };
    this.jobs.set(job.id, job);
    const ended = [...this.jobs.values()].filter((j) => j.ended);
    for (const j of ended.slice(0, Math.max(0, ended.length - REMOVE_KEEP))) this.jobs.delete(j.id);
    const state = { pid: null, signalled: false, wait: new AbortController(), done: Promise.resolve(job) };
    this.runs.set(job.id, state);
    const hooks = {
      on_progress: (p) => {
        const phase = p && typeof p === "object" && typeof p.phase === "string" && REMOVE_PHASES.has(p.phase) ? p.phase : null;
        if (!phase || job.ended || phase === job.phases.at(-1)?.phase) return;
        job.phases.push({ phase, at: Date.now() });
        job.step = phase;
        job.waiting = null;
        this.send(job);
      },
      on_spawn: (pid) => {
        state.pid = pid;
        job.spawned = true;
        job.waiting = null;
        this.send(job);
        if (job.stopping && job.signalStop) signalOnce(state, this.kill);
      },
      on_wait: (why) => {
        job.waiting = why;
        this.send(job);
      },
      wait_signal: state.wait.signal
    };
    state.done = Promise.resolve().then(() => run(hooks)).then(
      (result) => Object.assign(job, { step: "done", outcome: "succeeded", result: result ?? null }),
      (error) => {
        const outcome2 = machineJobOutcome(error);
        Object.assign(job, { step: outcome2, outcome: outcome2, error: outcome2 === "stopped" ? null : errorOf(error) });
      }
    ).then(() => {
      job.ended = Date.now();
      job.waiting = null;
      job.spawned = false;
      this.runs.delete(job.id);
      this.send(job);
      try {
        this.settled(removalCopy(job));
      } catch {
      }
      return removalCopy(job);
    });
    this.send(job);
    return removalCopy(job);
  }
  /** The job's end: resolves with its ended copy (never rejects). */
  done(id) {
    const run = this.runs.get(id);
    if (run) return run.done;
    const job = this.jobs.get(id);
    return job ? Promise.resolve(removalCopy(job)) : Promise.reject(refuse(404, "NotFound", `no Sandbox remove ${id}`));
  }
  /** Every remove this host kept, newest first: `{ removals }`. */
  list() {
    return { removals: [...this.jobs.values()].reverse().map(removalCopy) };
  }
  /** Dismisses an ended remove; a running one is refused (closing a view stops nothing). */
  dismiss(id) {
    const job = this.jobs.get(id);
    if (!job) throw refuse(404, "NotFound", `no Sandbox remove ${id}`);
    if (!job.ended) throw refuse(409, "Busy", `Sandbox ${job.name} is still being deleted`);
    this.jobs.delete(id);
    return this.list();
  }
  /**
   * Stop: before the CLI starts, its wait is aborted (no process starts; it
   * ends stopped); once it runs, one SIGTERM to its process group. Refused once
   * ended and outside {@link REMOVE_STOP_WINDOWS}.
   */
  stop(id) {
    const job = this.jobs.get(id);
    if (!job) throw refuse(404, "NotFound", "The Sandbox delete is no longer listed. Read the Sandboxes again to see its result.");
    if (job.ended) throw refuse(409, "Conflict", `Deleting ${job.name} has already ended`);
    const blocked = removeStopReason(job.step);
    if (blocked) throw Object.assign(refuse(409, "Busy", blocked), { detail: { phase: job.step } });
    const run = this.runs.get(job.id);
    if (run?.pid && !job.signalStop) throw Object.assign(refuse(409, "Busy", RUNNING2), { detail: { phase: job.step, running: true } });
    const first = !job.stopping;
    job.stopping = true;
    if (run && !run.pid) run.wait.abort();
    if (job.signalStop) signalOnce(run, this.kill);
    if (first) this.send(job);
    return removalCopy(job);
  }
  send(job) {
    job.rev++;
    this.emit("sandbox-remove", { type: "sandbox-remove", removal: removalCopy(job) });
  }
};

// src/host/layerfs/sandbox-records.ts
var HOST_ENVIRONMENT = "host";
function legacySandbox(s, records = 0) {
  if (!s || typeof s !== "object") return false;
  if (s.layout === 3 || s.legacy === true) return true;
  const words = `${s.message ?? ""} ${s.reason ?? ""}`;
  if ((s.reason === "unsupported" || s.code === "Unsupported") && /earlier build/i.test(words)) return true;
  const listed = Array.isArray(s.workspaces) ? s.workspaces.length : 0;
  return Array.isArray(s.stores) && s.stores.length === 0 && (!Array.isArray(s.daemons) || s.daemons.length === 0) && (listed > 0 || records > 0);
}
async function workspaceProjects(lfs, sandbox) {
  const out = /* @__PURE__ */ new Map();
  for (const [ws, project] of await workspaceRecords(lfs, sandbox)) if (project) out.set(ws, project);
  return out;
}
async function workspaceRecords(lfs, sandbox, callers, records) {
  const out = /* @__PURE__ */ new Map();
  try {
    const rows = await pages((p) => lfs.workspace.list({ ...p, detail: true, ...sandbox ? { sandbox } : {} }));
    for (const r of rows) {
      if (typeof r?.workspace !== "string") continue;
      out.set(r.workspace, typeof r?.project === "string" && r.project ? r.project : null);
      if (callers && typeof r?.caller === "string" && r.caller) callers.set(r.workspace, r.caller);
      if (records) records.set(r.workspace, recordOf(r));
    }
  } catch {
  }
  return out;
}
function recordOf(r) {
  const ws = String(r.workspace);
  const at = typeof r?.mounted_at === "string" ? Date.parse(r.mounted_at) : NaN;
  return {
    ws,
    name: ws.slice(ws.indexOf(":") + 1),
    branch: typeof r?.branch === "string" && r.branch ? r.branch : null,
    project: typeof r?.project === "string" && r.project ? r.project : null,
    mountedAt: Number.isFinite(at) ? at : null,
    caller: typeof r?.caller === "string" && r.caller ? r.caller : null
  };
}
function unheldWorkspaces(records, sandbox, held, now = Date.now(), graceMs = UNHELD_GRACE_MS) {
  const have = new Set(held);
  return [...records.values()].filter((r) => r.ws.startsWith(`${sandbox}:`) && !have.has(r.ws) && (r.mountedAt == null || now - r.mountedAt > graceMs));
}
var UNHELD_GRACE_MS = 3e4;
async function machineWorkspaces(lfs, machine, limit = 20) {
  try {
    const [boxes, rows] = await Promise.all([
      pages((p) => lfs.sandbox.list({ ...p, machine })),
      pages((p) => lfs.workspace.list({ ...p, detail: true }))
    ]);
    const names = new Set(boxes.map((b) => String(b?.sandbox ?? b?.name ?? "")).filter(Boolean));
    const out = [];
    for (const r of rows) {
      const ws = typeof r?.workspace === "string" ? r.workspace : null;
      const sandbox = typeof r?.sandbox === "string" && r.sandbox ? r.sandbox : ws?.slice(0, ws.indexOf(":")) ?? "";
      if (!ws || !names.has(sandbox) || typeof r?.project !== "string" || !r.project || typeof r?.branch !== "string" || !r.branch) continue;
      const at = typeof r.mounted_at === "string" ? Date.parse(r.mounted_at) : NaN;
      out.push({ workspace: ws, sandbox, project: r.project, branch: r.branch, mountedAt: Number.isFinite(at) ? at : null });
    }
    return out.sort((a, b) => (b.mountedAt ?? 0) - (a.mountedAt ?? 0)).slice(0, limit);
  } catch {
    return [];
  }
}

// src/shared/worker-build.ts
var isSide = (v) => !!v && typeof v === "object" && !Array.isArray(v) && "protocol" in v && "bundle" in v;
function otherBuildSides(detail) {
  const d = detail;
  if (!d || typeof d !== "object" || !isSide(d.worker) || !isSide(d.expected)) return null;
  return { worker: d.worker, expected: d.expected };
}
function buildWord(side) {
  if (!side) return null;
  if (typeof side.bundle === "string" && side.bundle) return side.bundle.slice(0, 12);
  if (side.protocol != null && side.protocol !== "") return `protocol ${side.protocol}`;
  return null;
}
function closes(n) {
  if (n === null) return "the Sandboxes on it";
  if (n === 0) return "any Sandbox on it (none now)";
  return n === 1 ? "the Sandbox on it" : `the ${n} Sandboxes on it`;
}
function otherBuildMessage(b) {
  const worker = b.worker ? `LayerFS build ${b.worker}` : "another LayerFS build";
  const cli = b.expected ? ` (dsh's CLI is build ${b.expected})` : "";
  return `Machine ${b.machine} runs ${worker}, not the build of dsh's CLI${cli}. Start it with this build on Machines \u203A ${b.machine} \u203A Start with this build: that replaces its worker and closes ${closes(b.sandboxes)}. dsh does not do this on its own.`;
}

// src/host/layerfs/worker-build.ts
function workerOfOtherBuild(error) {
  return error?.code === "Unavailable" && otherBuildSides(error?.detail) !== null;
}
async function sandboxesOn(lfs, machine) {
  try {
    const m = await lfs.machine.get(machine, { detail: true });
    if (typeof m?.sandboxes_count === "number") return m.sandboxes_count;
    return Array.isArray(m?.sandboxes) ? m.sandboxes.length : null;
  } catch {
    return null;
  }
}
function otherBuildRefusal(b, detail = null) {
  const failure = {
    code: "machine_other_build",
    machine: b.machine,
    ...b.worker ? { worker: b.worker } : {},
    ...b.expected ? { expected: b.expected } : {},
    ...b.sandboxes !== null ? { sandboxes: b.sandboxes } : {}
  };
  const error = new CliError("Unavailable", otherBuildMessage(b), { ...detail ?? {}, machine: b.machine, sandboxes: b.sandboxes }, "refusal", null);
  return Object.assign(error, { failure });
}
async function namedOtherBuild(error, lfs, machine) {
  if (!workerOfOtherBuild(error)) return error;
  const sides = otherBuildSides(error.detail);
  const sandboxes = await sandboxesOn(lfs, machine);
  return otherBuildRefusal({ machine, worker: buildWord(sides.worker), expected: buildWord(sides.expected), sandboxes }, error.detail);
}
var recordOfOtherBuild = (m) => m?.state === "broken" && m?.reason === "outdated" && !(typeof m?.fix === "string" && m.fix);
async function outdatedRefusal(lfs, machine, record, expected) {
  let worker = null;
  try {
    const got = await lfs.machine.get(machine, { detail: true, with: ["live"] });
    const w = got?.live?.worker;
    if (w && typeof w === "object") worker = { protocol: w.protocol ?? null, bundle: typeof w.bundle === "string" ? w.bundle : null };
  } catch {
  }
  const sandboxes = typeof record?.sandboxes_count === "number" ? record.sandboxes_count : Array.isArray(record?.sandboxes) ? record.sandboxes.length : null;
  return otherBuildRefusal(
    { machine, worker: buildWord(worker), expected: expected ? expected.slice(0, 12) : null, sandboxes },
    worker ? { worker, expected: { protocol: null, bundle: expected } } : null
  );
}

// src/host/routes/projects.ts
var WIDTH = 4;
var ACTIVITY_CONCURRENCY = 4;
var ACTIVITY_LIMIT = 50;
var KEEP_CHANGES = 5e3;
var LIMIT = 200;
var KEEP_INITS = 50;
var HISTORY_PAGE_SIZE = 20;
var HISTORY_PAGES_KEPT = 512;
var HISTORY_WIDE_PAGE = 100;
var HISTORY_COUNTS_KEPT = 2048;
var MADE_ON_KEPT = 2e4;
var SOURCE_AT_KEPT = 2e4;
var AUTHOR_SEED = 200;
function storedSizes(packed, projects) {
  const out = new Map(projects.map((p) => [p.name, null]));
  if (packed === null || !projects.length) return out;
  if (projects.length === 1) return out.set(projects[0].name, { bytes: packed, estimate: false });
  const saved = projects.reduce((a, p) => a + Math.max(0, p.saves ?? 0), 0);
  const rest = Math.max(0, packed - saved);
  const raw = projects.reduce((a, p) => a + Math.max(0, p.raw ?? 0), 0);
  for (const p of projects) {
    const weight = raw > 0 ? Math.max(0, p.raw ?? 0) / raw : 1 / projects.length;
    out.set(p.name, { bytes: Math.round(Math.max(0, p.saves ?? 0) + rest * weight), estimate: true });
  }
  return out;
}
var isLayer = (id) => typeof id === "string" && id.startsWith("32");
var DIGEST = /^sha256:[a-f0-9]{64}$/;
var CREATE_PHASES = /* @__PURE__ */ new Set(["inspect", "lock", "export", "send", "unpack", "start", "mount"]);
var byteCount = (v) => typeof v === "number" && Number.isFinite(v) && v >= 0 ? v : void 0;
function createPhase(progress) {
  if (!progress || typeof progress !== "object") return null;
  const p = progress;
  if (typeof p.phase !== "string" || !CREATE_PHASES.has(p.phase)) return null;
  const done = byteCount(p.done), total = byteCount(p.total);
  return { phase: p.phase, ...done !== void 0 ? { done } : {}, ...total !== void 0 ? { total } : {} };
}
function closable(name5) {
  if (typeof name5 !== "string" || !name5) throw refuse(400, "InvalidInput", "Name the Sandbox to close.");
  if (name5 === HOST_ENVIRONMENT) throw Object.assign(refuse(400, "InvalidInput", "host is the built-in host environment and is never removed: unmount its Workspaces."), { fix: "layerfs workspace list --sandbox host" });
}
function checkBranch(branch) {
  if (typeof branch !== "string" || !branch || branch.includes("\0")) throw refuse(400, "InvalidInput", "branch must be a Branch name, main or a saved id");
}
async function each(items, width, fn) {
  let next = 0;
  const lane = async () => {
    while (next < items.length) {
      const index = next++;
      await fn(items[index], index);
    }
  };
  await Promise.all(Array.from({ length: Math.min(width, items.length) }, lane));
}
function keep(map, key, value, most) {
  map.delete(key);
  map.set(key, value);
  while (map.size > most) map.delete(map.keys().next().value);
}
var savedRef = (id, branch) => id ? { id, kind: isLayer(id) ? "Layer" : "Commit", branch: branch ?? null } : null;
var callerOf = (c) => typeof c?.caller === "string" && c.caller ? c.caller : null;
var commitInfo = (c, branch) => {
  const id = c.commit ?? c.id;
  const at = msAt(c.created_at);
  return {
    id,
    branch: c.branch ?? branch ?? "",
    message: c.message ?? "",
    /** Who made it (`commit list`/`commit get` `caller`): null for a Commit made before LayerFS recorded callers, and for a publication of main. */
    caller: callerOf(c),
    at,
    parent: c.parent ?? null,
    merged: c.second_parent ?? null,
    kind: c.via ?? null,
    base: c.base ?? null,
    sourceCommit: c.source_commit ?? null,
    sourceBranch: c.source_branch ?? null,
    sourceTime: null,
    logical: c.size ?? null,
    savedKind: c.source_branch || isLayer(id) ? "layer" : "commit",
    ref: savedRef(id, c.branch ?? branch),
    parentRef: savedRef(c.parent ?? c.base, c.branch ?? branch),
    sourceRef: savedRef(c.source_commit, c.source_branch),
    timeStatus: at !== null ? "recorded" : "unavailable",
    newCanonical: c.new_canonical_bytes ?? null,
    newStored: c.new_stored_bytes ?? null,
    newMetadata: c.new_metadata_bytes ?? null
  };
};
var changeKind = (change) => {
  const c = String(change ?? "");
  return c ? c[0].toUpperCase() + c.slice(1) : "Modified";
};
var refusalOf3 = (error) => ({ code: error?.code ?? "Failed", message: error?.message ?? String(error), detail: error?.detail ?? null, ...fixOf(error) });
var STORE_REFUSALS = /* @__PURE__ */ new Set(["Busy", "Unresolved", "Unavailable"]);
function sessionOfSandbox(name5, sessions) {
  for (const binding of Object.values(sessions ?? {})) {
    if (binding?.kind === "project" && binding?.sandbox === name5) return typeof binding.sessionId === "string" ? binding.sessionId : void 0;
  }
  return void 0;
}
function sandboxInfo(s, workspaces = null, sessionOf, projects) {
  const name5 = String(s.sandbox ?? s.name);
  const sessionId = sessionOf?.(name5);
  const stores = Array.isArray(s.stores) ? [...new Set(s.stores.filter((x) => typeof x === "string" && !!x))] : [];
  const projectOf2 = (handle2) => projects?.get(handle2) ?? null;
  const known3 = /* @__PURE__ */ new Set();
  if (projects) {
    for (const [handle2, project] of projects) if (handle2.startsWith(`${name5}:`)) known3.add(project);
  }
  const stats = s.stats && typeof s.stats === "object" ? s.stats : null;
  const perWorkspace = new Map((Array.isArray(stats?.workspaces) ? stats.workspaces : []).map((w) => [String(w?.workspace), w]));
  return {
    id: name5,
    name: name5,
    ...sessionId ? { sessionId } : {},
    state: typeof s.state === "string" ? s.state : "ready",
    op: opOf(s.op),
    ...companionsOf(s),
    backend: s.backend ?? null,
    route: s.route ?? null,
    project: typeof s.project === "string" && s.project ? s.project : null,
    stores,
    projects: [...known3].sort(),
    ...Array.isArray(s.daemons) ? { daemons: s.daemons.filter((d) => typeof d?.store === "string").map(daemonOf) } : {},
    ...legacySandbox(s) ? { legacy: true } : {},
    image: s.image ?? null,
    // `sandbox get host` names no machine: the host environment is the host machine's
    machine: s.machine ?? (name5 === HOST_ENVIRONMENT ? HOST_MACHINE : null),
    ...name5 === HOST_ENVIRONMENT ? { builtin: true } : {},
    created: msAt(s.created_at),
    // the daemon's control admission and retained failures (`--with stats`, best effort)
    daemonCapacity: stats?.daemon_capacity ?? null,
    ...s.platform ? { platform: s.platform } : {},
    workspaces: (workspaces ?? []).filter((w) => typeof w?.workspace === "string").map((w) => {
      const handle2 = String(w.workspace);
      return {
        ws: handle2,
        name: handle2.slice(handle2.indexOf(":") + 1),
        branch: w.branch ?? "",
        project: typeof w.project === "string" && w.project || projectOf2(handle2),
        path: w.path ?? null,
        state: typeof w.state === "string" ? w.state : "ready",
        op: opOf(w.op),
        ...companionsOf(w),
        // `sandbox get` names no Commit for a fork that has none of its own; its Layer is the base, as `workspace status` names it
        base: w.commit ?? w.base_layer ?? null,
        baseLayer: w.base_layer ?? null,
        headMovedSinceMount: w.branch_moved ?? null,
        pendingMerge: w.pending_merge ?? null,
        mountedAt: msAt(w.mounted_at),
        ...typeof w.caller === "string" && w.caller ? { caller: w.caller } : {},
        ...runningOf(w),
        ...overlayBytesOf(perWorkspace.get(handle2), !!stats),
        ...workspaceUsageOf(perWorkspace.get(handle2), !!stats)
      };
    }),
    // the daemon process and the Sandbox's cgroup usage (`--with stats`): absent when not asked, null when not observed
    ...processOf(s),
    ...Number.isSafeInteger(s.workspace_capacity) && s.workspace_capacity > 0 ? { workspaceCapacity: s.workspace_capacity } : {},
    ...workspaces ? {} : { unread: true }
  };
}
var daemonOf = (d) => ({
  store: String(d.store),
  workspaces: Number.isSafeInteger(d.workspaces) ? d.workspaces : null,
  started: d.started !== false,
  mounted: Number.isSafeInteger(d.mounted) ? d.mounted : null,
  ended: d.ended === true,
  message: typeof d.message === "string" && d.message ? d.message : null
});
function activityRunningOf(w, background = () => false) {
  if (!w || !("commands" in w) && !("running" in w)) return null;
  const source = Array.isArray(w.commands) ? w.commands : Array.isArray(w.running) ? w.running : null;
  if (!source) return null;
  const running = [];
  for (const r of source) {
    if (typeof r === "string") {
      if (r && !background(r)) running.push({ program: null, started: 0 });
      continue;
    }
    if (!r || typeof r !== "object" || typeof r.exec === "string" && background(r.exec)) continue;
    const started = typeof r.started === "number" && Number.isFinite(r.started) ? r.started : msAt(r.started_at) ?? 0;
    const program = typeof r.program === "string" && r.program ? r.program : null;
    if (typeof r.exec === "string" && r.exec || program !== null || started > 0) {
      running.push({ program, started });
    }
  }
  return running.sort((a, b) => a.started - b.started);
}
function activityChangesOf(status) {
  if (!status || typeof status !== "object") return null;
  if (typeof status.changes_count === "number" && Number.isFinite(status.changes_count) && status.changes_count >= 0) {
    return { files: status.changes_count };
  }
  if (Array.isArray(status.changes)) return { files: status.changes.length };
  return null;
}
var cancelledActivity = () => refuse(null, "Cancelled", "The read was dropped: nobody waits for its answer");
function runningOf(w) {
  if (!w || !("commands" in w || "running" in w)) return {};
  const source = Array.isArray(w.commands) ? w.commands : Array.isArray(w.running) ? w.running.map((exec) => ({ exec })) : null;
  if (!source) return { running: [] };
  const running = [];
  for (const r of source) {
    if (!r || typeof r.exec !== "string" || !r.exec) continue;
    running.push({
      execId: r.exec,
      started: msAt(r.started_at) ?? 0,
      tag: typeof r.tag === "string" && r.tag ? r.tag : null,
      caller: typeof r.caller === "string" && r.caller ? r.caller : null,
      program: typeof r.program === "string" && r.program ? r.program : null
    });
  }
  return { running: running.sort((a, b) => a.started - b.started) };
}
function overlayBytesOf(w, read) {
  if (!read) return {};
  return { overlayBytes: typeof w?.overlay_bytes === "number" && Number.isFinite(w.overlay_bytes) && w.overlay_bytes >= 0 ? w.overlay_bytes : null };
}
function workspaceUsageOf(w, read) {
  if (!read) return {};
  if (!w) return { usage: null };
  const reason = typeof w.usage_reason === "string" && w.usage_reason ? w.usage_reason : null;
  return { usage: usageOf(w.usage), ...reason ? { usageReason: reason } : {} };
}
function branchInfos(listed, byId = null) {
  const merges = byId ? [...byId.values()].filter((c) => c.via === "merge") : [];
  return listed.map((b) => {
    const name5 = String(b.branch ?? b.name);
    if (name5 === "main") return { name: "main", head: b.commit ?? null, parent: null, forkedFrom: null, state: "open", commits: 0 };
    const head = b.commit && b.commit !== b.forked_from ? b.commit : null;
    const parent = b.forked_from ? isLayer(b.forked_from) ? "main" : byId?.get(b.forked_from)?.branch ?? null : null;
    let commits = byId ? 0 : null;
    if (byId) {
      for (const c of byId.values()) if (c.branch === name5) commits++;
    }
    const merged = !!head && merges.some((c) => c.branch !== name5 && (c.parent === head || c.second_parent === head || c.merged_from === head));
    return { name: name5, head: b.commit ?? null, parent, forkedFrom: b.forked_from ?? null, state: merged ? "merged" : "open", commits };
  });
}
var fail = (message) => refuse(400, "InvalidInput", message);
var integer = (q, k, fallback, max = 2e3) => {
  const n = Number(q.get(k) ?? fallback);
  if (!Number.isSafeInteger(n) || n < 1 || n > max) throw fail(`${k} must be an integer from 1 to ${max}`);
  return n;
};
var pinOf = (b) => b.commit;
var validate = (branch, path) => {
  if (typeof branch !== "string" || !branch || branch.includes("\0")) throw fail("Name a Branch.");
  if (typeof path !== "string" || !path.startsWith("/") || path.includes("\0") || path.split("/").includes("..")) throw fail("Use an absolute path.");
};
var INIT_NO_STOP = ["record"];
var INIT_EVERY_MS = 500;
var Projects = class {
  constructor(host, kill = killGroup) {
    this.host = host;
    this.kill = kill;
    this.emptySources = join15(host.root, "tmp", "sources");
    this.sandboxCreates = new SandboxCreates((type, data) => host.emit(type, data), () => {
    }, kill);
    this.sandboxRemoves = new SandboxRemoves((type, data) => host.emit(type, data), kill);
    this.storageObservations = new StorageObservations(host.stats, host.home);
    this.storageLedgers = new ProjectStorageLedgers(host.stats, host.home, () => host.lfs(), (line) => host.log(line));
  }
  host;
  kill;
  /** Commit id -> its changed paths, or null when LayerFS cannot compare it. */
  changes = /* @__PURE__ */ new Map();
  /**
   * History pages read at a named Commit (`at`/`head`), newest last: a Branch's
   * Commits before a given Commit never change, so reopening History rereads
   * only the Branches that moved.
   */
  historyPages = /* @__PURE__ */ new Map();
  /**
   * Each Branch's Commit count at its last counted head: a head that moved is
   * counted only back to that head, so a live Branch costs one read per refresh.
   */
  historyCounts = /* @__PURE__ */ new Map();
  counting = /* @__PURE__ */ new Map();
  /**
   * `<project> <commit>` -> the Branch the Commit was made on (`commit get`
   * answers it; file history and blame do not). A Commit never moves, so the
   * answer is kept, the oldest dropped past {@link MADE_ON_KEPT}.
   */
  madeOn = /* @__PURE__ */ new Map();
  /**
   * `<project> <source commit>` -> that Commit's time (null when it records none), for the
   * Layer published from it ({@link sourceTimes}). A Commit never changes, so every answer
   * is kept, the oldest dropped past {@link SOURCE_AT_KEPT}; a refused read is not kept.
   */
  sourceAt = /* @__PURE__ */ new Map();
  /**
   * `<project> <commit>` -> who made it (`caller`, null when LayerFS recorded none): every
   * `commit list` and `commit get` answer names it, file history and blame do not. A Commit
   * never changes, so it is kept as {@link madeOn} is.
   */
  callers = /* @__PURE__ */ new Map();
  /** Init job id -> ProjectInitJob: the Inits this host started (2.0 keeps no job registry). */
  inits = /* @__PURE__ */ new Map();
  creations = /* @__PURE__ */ new Map();
  emptySources;
  storageObservations;
  storageLedgers;
  /** Sandbox creations run in the background (`background: true`), with their progress events. */
  sandboxCreates;
  /** Sandbox removes run as jobs (`POST /api/sandbox-removes`), with their progress events. */
  sandboxRemoves;
  /** Store name -> { state, op }: set by the host (Storage.projectJoin). */
  storeJoin = null;
  /** Called when an Add project made a project (set by the host: the Storage view is read again). */
  initEnded = null;
  /** Init job id -> its CLI's pid and whether its SIGTERM went. */
  initRuns = /* @__PURE__ */ new Map();
  get lfs() {
    return this.host.lfs();
  }
  /** The conversation that owns a Sandbox, from the host's sessions state (none: undefined). */
  sessionOf = (name5) => this.host.sessionOf?.(name5);
  log(line) {
    this.host.log(line);
  }
  /**
   * The Branch each of `ids` was made on: those in `own` are `branch`'s own;
   * the rest are asked once each (`commit get`, at most 4 at a time) and kept.
   * A Commit LayerFS cannot read answers null (the view names no Branch).
   */
  async branchesOf(project, ids, branch) {
    const out = /* @__PURE__ */ new Map();
    const ask = [];
    for (const id of new Set(ids)) {
      if (this.madeOn.has(`${project} ${id}`)) out.set(id, this.madeOn.get(`${project} ${id}`));
      else ask.push(id);
    }
    for (let i = 0; i < ask.length; i += 4) {
      await Promise.all(ask.slice(i, i + 4).map(async (id) => {
        let made = null;
        try {
          const c = await this.lfs.commit.get(project, id);
          made = typeof c?.branch === "string" && c.branch ? c.branch : null;
          this.keepCaller(project, id, c);
        } catch {
          out.set(id, null);
          return;
        }
        out.set(id, made);
        this.madeOn.set(`${project} ${id}`, made);
        if (this.madeOn.size > MADE_ON_KEPT) this.madeOn.delete(this.madeOn.keys().next().value);
      }));
    }
    return out;
  }
  /** Keeps the caller a `commit list`/`commit get` row of `id` names (an answer without one: none recorded). */
  keepCaller(project, id, row) {
    if (typeof id !== "string" || !id || !row || typeof row !== "object") return;
    keep(this.callers, `${project} ${id}`, callerOf(row), MADE_ON_KEPT);
  }
  /**
   * Who made each of `ids` (file history and blame rows name no author): kept answers first,
   * then one `commit list` of `branch` at `at` (its newest {@link AUTHOR_SEED} Commits), then
   * `commit get` for each still unknown, at most 4 at a time; every answer is kept. A Commit
   * LayerFS cannot read is left out (the view names no author for it).
   */
  async callersOf(project, ids, branch, at) {
    const out = /* @__PURE__ */ new Map();
    const unknown = () => [...new Set(ids)].filter((id) => !out.has(id));
    const fromKept = () => {
      for (const id of unknown()) if (this.callers.has(`${project} ${id}`)) out.set(id, this.callers.get(`${project} ${id}`));
    };
    fromKept();
    if (unknown().length) {
      await this.commitPage(project, branch, at, AUTHOR_SEED).catch(() => null);
      fromKept();
    }
    const ask = unknown();
    for (let i = 0; i < ask.length; i += 4) {
      await Promise.all(ask.slice(i, i + 4).map(async (id) => {
        try {
          const c = await this.lfs.commit.get(project, id);
          this.keepCaller(project, id, c);
          out.set(id, callerOf(c));
          if (typeof c?.branch === "string" && c.branch && !this.madeOn.has(`${project} ${id}`)) keep(this.madeOn, `${project} ${id}`, c.branch, MADE_ON_KEPT);
        } catch {
        }
      }));
    }
    return out;
  }
  async saved(project, branch, pin) {
    if (pin) {
      if (!/^[0-9a-f]{66}$/.test(pin)) throw fail("A saved pin must be a full 66-hex id.");
      return pin;
    }
    return pinOf(await this.lfs.branch.get(project, branch));
  }
  // ---------- status ----------
  /**
   * HostStatus: the linked LayerFS, the home and what it holds, plus the
   * runtime facts (`runtime`, from `ctx.layerfs.status()`).
   */
  async status(runtime) {
    const platform2 = process.platform === "darwin" ? "macos" : process.platform === "win32" ? "windows" : "linux";
    const base = {
      platform: platform2,
      mode: "real",
      layerfs: runtime?.version ?? null,
      settings: { state: this.host.root, home: this.host.home, cli: this.host.cli() },
      runtime
    };
    const [machines, stores] = await Promise.all([machineRows(this.lfs), this.lfs.store.list()]);
    return {
      ...base,
      daemon: await this.daemonStatus(),
      machines: machines.map((m) => ({ name: m.name, platform: m.platform, state: m.state })),
      stores: (stores.items ?? []).length
    };
  }
  /** macOS: whether the host machine (`macos-host`) has its daemon recorded (null elsewhere). */
  async daemonStatus() {
    if (process.platform !== "darwin") return null;
    try {
      const recorded = (await this.lfs.machine.get(HOST_MACHINE, { detail: true }))?.daemon ?? null;
      return recorded ? { recorded: true, why: null } : { recorded: false, why: this.host.daemon() ? "the host daemon was not recorded" : "no configured CLI or daemon" };
    } catch (error) {
      return { recorded: false, why: `the host daemon was not recorded: ${error?.message ?? error}` };
    }
  }
  // ---------- projects ----------
  /** ProjectSummary of a project.list/get record. `join` (Store name -> { state, op }) adds the Store's state. */
  summary(p, join29 = null) {
    const key = keyOf(p);
    return {
      name: key.slice(key.indexOf("/") + 1),
      key,
      store: p.store ?? key.split("/")[0],
      kind: p.engine ?? null,
      machine: p.machine ?? null,
      created: msAt(p.created_at),
      // the project's own 2.0 state (busy init/delete, broken unresolved), when not ready
      ...typeof p.state === "string" && p.state !== "ready" ? { state: p.state, op: opOf(p.op), ...companionsOf(p) } : {},
      demo: null,
      run: null,
      ...join29 ? { storeState: join29.get(p.store)?.state ?? null, storeOp: join29.get(p.store)?.op ?? null } : {}
    };
  }
  /**
   * Starts an Init of `<store>/<name>` from a folder or an empty source, into
   * the existing Store `store` (2.0 never makes a Store at Init). Answers the
   * job; Init goes on while the window that asked stops polling.
   */
  async create(input) {
    const { name: name5, source, store } = input ?? {};
    if (typeof store !== "string" || !store) throw refuse(400, "InvalidInput", "Choose the Store the project goes into.");
    if (typeof name5 !== "string" || !/^[a-z0-9](?:[a-z0-9_.-]{0,61}[a-z0-9])?$/.test(name5)) throw refuse(400, "InvalidInput", "Project names use lowercase letters, numbers, dots, underscores and hyphens, with a letter or number at each end (maximum 63 characters).");
    const { key } = projectRef(`${store}/${name5}`);
    if ([...this.inits.values()].some((j) => j.name === key && !j.ended)) throw refuse(409, "Exists", `${key} is being created`);
    if (source !== void 0) this.checkSource({ source });
    let emptySource;
    if (source === void 0) {
      mkdirSync7(this.emptySources, { recursive: true, mode: 448 });
      emptySource = mkdtempSync(join15(this.emptySources, "empty-"));
    }
    const job = { id: randomUUID3(), name: key, store, source: source ?? null, started: Date.now(), ended: null, step: "check", phases: [], progress: null, outcome: null, size: null, project: null, error: null };
    keep(this.inits, job.id, job, KEEP_INITS);
    const run = { pid: null, signalled: false, last: 0, wait: new AbortController() };
    this.initRuns.set(job.id, run);
    const on_progress = (p) => {
      const phase = typeof p?.phase === "string" ? p.phase : null;
      const moved = !!phase && phase !== job.phases.at(-1)?.phase;
      if (moved) job.phases.push({ phase, at: Date.now() });
      if (phase) job.step = phase;
      job.progress = { phase, done: typeof p?.done === "number" ? p.done : null, total: typeof p?.total === "number" && p.total > 0 ? p.total : null };
      if (moved || Date.now() - run.last >= INIT_EVERY_MS) this.sendInit(job);
    };
    const on_spawn = (pid) => {
      run.pid = pid;
      if (job.waiting) {
        job.waiting = null;
        this.sendInit(job);
      }
      if (job.stopping) this.signalInit(job);
    };
    const on_wait = (why) => {
      job.waiting = why;
      this.sendInit(job);
    };
    const completion = Promise.resolve().then(() => this.lfs.project.init(key, source ?? emptySource, { on_progress, on_spawn, on_wait, wait_signal: run.wait.signal })).then(
      async (made) => {
        const stats = await Promise.resolve().then(() => this.lfs.project.stats(key)).catch(() => null);
        const size = typeof stats?.size === "number" ? stats.size : null;
        Object.assign(job, { step: "done", outcome: "succeeded", size, project: this.summary({ ...made, project: made?.project ?? key }) });
        this.initEnded?.();
      },
      (error) => {
        const stopped = error?.code === "Stopped" && error?.detail?.committed !== true && (!error?.transport || error.transport === "refusal");
        Object.assign(job, { step: stopped ? "stopped" : "failed", outcome: stopped ? "stopped" : "failed", error: stopped ? null : { ...refusalOf3(error), ...error?.transport ? { transport: error.transport } : {} } });
        if (!stopped) this.log(`[host] creating ${key}: ${error?.message ?? error}`);
      }
    ).finally(() => {
      job.ended = Date.now();
      job.waiting = null;
      if (emptySource) rmSync3(emptySource, { recursive: true, force: true });
      this.creations.delete(job.id);
      this.initRuns.delete(job.id);
      this.sendInit(job);
    });
    this.creations.set(job.id, completion);
    this.sendInit(job);
    return { ...job };
  }
  /**
   * Stop of a running Init: SIGTERM to its CLI, which LayerFS turns into a
   * stop before or during install (`Stopped`, nothing committed: the project
   * is never made). Refused in `record`, where it writes the project into the
   * home ({@link INIT_NO_STOP}), and for an Init that has ended. A Stop before
   * the CLI is spawned takes it out of its queue (it never starts: stopped).
   */
  stopInit(id) {
    const job = this.inits.get(id);
    if (!job) throw refuse(404, "NotFound", "The project creation task is no longer available. Refresh Projects to check its result.");
    if (job.ended) throw refuse(409, "Conflict", `Adding ${job.name} has already ended`);
    if (INIT_NO_STOP.includes(job.step)) throw refuse(409, "Busy", `${job.name} is being recorded and can no longer be stopped`);
    const first = !job.stopping;
    job.stopping = true;
    const run = this.initRuns.get(job.id);
    if (run && !run.pid) run.wait.abort();
    this.signalInit(job);
    if (first) this.sendInit(job);
    return { ...job };
  }
  signalInit(job) {
    const run = this.initRuns.get(job.id);
    if (!run?.pid || run.signalled || job.ended) return;
    try {
      this.kill(run.pid, "SIGTERM");
      run.signalled = true;
    } catch (error) {
      if (error?.code === "ESRCH") run.signalled = true;
      else this.log(`[host] stopping ${job.name}: SIGTERM to ${run.pid} failed: ${error?.code ?? ""} ${error?.message ?? error}`);
    }
  }
  sendInit(job) {
    const run = this.initRuns.get(job.id);
    if (run) run.last = Date.now();
    job.rev = (job.rev ?? 0) + 1;
    this.host.emit("project-init", { type: "project-init", job: { ...job } });
  }
  /**
   * A folder an Init may copy from: an existing absolute directory outside the
   * LayerFS home. Reads no file in it; answers
   * `{ source }` (the real path) or refuses. The dialog calls it before it
   * makes a Store, so a wrong folder leaves no empty Store behind.
   */
  checkSource(input) {
    const source = input?.source;
    if (typeof source !== "string" || !isAbsolute6(source) || source.includes("\0") || !statSync9(source, { throwIfNoEntry: false })?.isDirectory()) {
      throw refuse(400, "InvalidInput", "Choose an existing absolute source folder.");
    }
    const real3 = realpathSync4(source);
    const home = safeReal2(this.host.home);
    const rel = home ? relative2(home, real3) : "..";
    if (!(rel === ".." || rel.startsWith(`..${sep2}`) || isAbsolute6(rel))) throw refuse(400, "InvalidInput", `Choose a folder outside the LayerFS home (${this.host.home}).`);
    return { source: real3 };
  }
  /** One of this host's Init jobs. */
  async init(id) {
    const job = this.inits.get(id);
    if (!job) throw refuse(404, "NotFound", "The project creation task is no longer available. Refresh Projects to check its result.");
    return { ...job };
  }
  /** The Inits this host started, newest first. */
  initJobs() {
    return [...this.inits.values()].reverse().map((j) => ({ ...j }));
  }
  /** Whether an Init is running (for runtime admission). */
  busy() {
    return [...this.inits.values()].some((j) => !j.ended) || this.creations.size > 0 || this.sandboxRemoves.busy();
  }
  /** ProjectSummary[]. */
  async list(fresh = false) {
    const records = await pages((p) => this.lfs.project.list({ ...p, detail: true, ...fresh ? { timeout_ms: READ_TIMEOUT_MS } : {} }));
    const join29 = this.storeJoin ? await this.storeJoin().catch(() => null) : null;
    return records.map((p) => this.summary(p, join29));
  }
  /** `project get --detail` of a key (the long form names the project, its engine, machine and created_at). */
  async record(key) {
    const project = projectRef(key).key;
    const got = await this.lfs.project.get(project, { detail: true });
    return { ...got, project: got?.project ?? project };
  }
  /**
   * ProjectState from the Store alone: its Branch metadata, its Sandbox
   * records and the Store's state. No Sandbox is asked. While its Store is
   * busy or broken, Store calls are refused (Busy, Unresolved, Unavailable);
   * while it is blocked (its machine is not ready) none is made (U3): the
   * page then gets what the home's records say, the Store's state and its
   * companions, and the refusal in `refusal`, with no Branches.
   */
  async state(key) {
    const record = await this.record(key);
    const project = keyOf(record);
    const status = await this.lfs.store.get(record.store, { detail: true }).catch(() => null);
    const down = status?.state === "blocked";
    const [listed, sandboxes] = await Promise.all([
      down ? { refused: null } : pages((p) => this.lfs.branch.list(project, { ...p, detail: true })).catch((error) => {
        if (STORE_REFUSALS.has(error?.code)) return { refused: refusalOf3(error) };
        throw error;
      }),
      pages((p) => this.lfs.sandbox.list({ project, ...p, detail: true })).catch((error) => (this.log(`[host] sandbox.list of ${project}: ${error?.message ?? error}`), []))
    ]);
    const named = await this.namedWorkspaces(sandboxes);
    const facts2 = companionsOf(status);
    const storeFacts = { storeState: status?.state ?? null, storeOp: opOf(status?.op), storeBlockedBy: facts2.blockedBy ?? null, storeReason: facts2.reason ?? null, storeFix: facts2.fix ?? null };
    const store = { path: null, bytes: null };
    if (!Array.isArray(listed)) {
      return {
        project: { ...this.summary(record), ...storeFacts, refusal: listed.refused },
        branches: [],
        layers: [],
        sandboxes: sandboxes.map((s) => sandboxInfo(s, null, this.sessionOf, named)),
        last: null,
        commits: null,
        store,
        storage: null
      };
    }
    const main = listed.find((b) => b.branch === "main");
    return {
      project: { ...this.summary(record), ...storeFacts },
      branches: branchInfos(listed),
      // 2.0 lists none of main's Layers but its newest (§9 Q3)
      layers: main?.commit ? [{ id: main.commit, message: "", at: null, from: null }] : [],
      sandboxes: sandboxes.map((s) => sandboxInfo(s, null, this.sessionOf, named)),
      last: null,
      commits: null,
      store,
      // the Store's totals have no 2.0 call (§9 Q4)
      storage: null
    };
  }
  /**
   * What mounts the project now, grouped by Sandbox: one `workspace list
   * --project --detail` read (records layout 4). Rows are shaped like the
   * earlier Sandbox records answer; a Sandbox with no matching mount is not in
   * the answer, and a mount's own `caller` stays on its Workspace row.
   */
  async sandboxes(key, query) {
    const { key: project } = projectRef(key);
    const by = query?.get("by");
    const [rows, boxes] = await Promise.all([
      pages((p) => this.lfs.workspace.list({ project, detail: true, ...by ? { by } : {}, ...p })),
      pages((p) => this.lfs.sandbox.list({ ...p, detail: true })).catch(() => [])
    ]);
    const machineOf2 = new Map(boxes.flatMap((b) => {
      const name5 = typeof b?.sandbox === "string" && b.sandbox ? b.sandbox : typeof b?.name === "string" ? b.name : "";
      return name5 && typeof b?.machine === "string" && b.machine ? [[name5, b.machine]] : [];
    }));
    const grouped = /* @__PURE__ */ new Map();
    for (const row of rows) {
      const handle2 = typeof row?.workspace === "string" ? row.workspace : "";
      if (!handle2.includes(":")) continue;
      const sandbox = typeof row.sandbox === "string" && row.sandbox ? row.sandbox : handle2.slice(0, handle2.indexOf(":"));
      if (!grouped.has(sandbox)) grouped.set(sandbox, []);
      grouped.get(sandbox).push({
        workspace: handle2,
        branch: row.branch ?? "",
        project: row.project ?? project,
        path: row.path ?? null,
        mounted_at: row.mounted_at,
        caller: row.caller ?? null,
        commands: row.commands ?? row.running ?? [],
        running: row.running ?? []
      });
    }
    return [...grouped].map(([name5, workspaces]) => {
      const info2 = sandboxInfo({ sandbox: name5, state: "ready", machine: machineOf2.get(name5) ?? (name5 === HOST_ENVIRONMENT ? HOST_MACHINE : null) }, workspaces, this.sessionOf, /* @__PURE__ */ new Map());
      for (const w of info2.workspaces) this.background?.strip(w);
      return info2;
    });
  }
  /** The projects of the Workspaces `rows` list ({@link workspaceProjects}); none read when no row lists a Workspace. */
  async namedWorkspaces(rows) {
    if (!rows.some((r) => Array.isArray(r?.workspaces) ? r.workspaces.length > 0 : r?.workspaces_not_listed === true)) return /* @__PURE__ */ new Map();
    return workspaceProjects(this.lfs);
  }
  /**
   * A new Sandbox for the project: `{ name, machine?, image?, workspaces?, mount?, start?, background? }`
   * (docs/specs/sandbox-images.md §4.1). A sqlite project's Sandboxes run on
   * its Store's machine (another is Unsupported); a PostgreSQL project's on
   * `machine` when one is named (any machine whose platform runs PostgreSQL
   * Sandboxes; LayerFS refuses the rest), else placement.ts's order (its
   * last machine, a machine its database was reached from, the host machine; never a
   * broken or stopped one). Records layout 4 binds no Sandbox to the project:
   * this is {@link createEnvironment} on that machine, then `mount` (a side
   * Branch) mounted from the project into it ("Continue in a new Sandbox").
   */
  async createSandbox(key, body = {}) {
    const record = await this.record(key);
    const project = keyOf(record);
    const storeName = String(record.store ?? project.split("/")[0]);
    const storeRecord = await this.lfs.store.get(storeName, { detail: true }).catch(() => null);
    const postgresql = (storeRecord?.engine ?? record.engine) === "postgresql";
    let machine = storeRecord?.machine ?? record.machine ?? null;
    if (postgresql) {
      const named = typeof body?.machine === "string" && body.machine ? body.machine : null;
      if (!named) {
        const sandboxes = await this.lfs.sandbox.list({ project, detail: true }).then((r) => r?.items ?? [], () => []);
        machine = pgPlacement(await machineRows(this.lfs), { last: lastUsed(sandboxes), attached: attachedFrom(storeRecord) });
      } else machine = named;
    }
    return this.createEnvironment({ ...body ?? {}, project, machine, legacyMachine: postgresql && machine ? machine : null });
  }
  /**
   * A new Sandbox: `{ name, machine?, image?, workspaces?, start?, background?, project?, mount? }`
   * (`POST /api/sandboxes`). Records layout 4: an environment on `machine`
   * (default: this host's machine) bound to no project; its first mount from a
   * Store starts that Store's daemon in it. `workspaces` is K, the Workspaces
   * each of its daemons holds (1 to 256; default: the machine's, else 16).
   * With `project` and `mount` (a side Branch), the Branch is mounted into it
   * once it runs (phase `mount`).
   *
   * `image` is a string. Until the pinned CLI declares references (Stage 1,
   * `imageRefs`), only a full `sha256:` digest is taken: anything else is
   * refused 501 `Unsupported` with `detail.need: 'image-refs'`, since the CLI
   * would drop it silently. `start: true` runs machine.start first (the
   * "Start and create" button). `background: true` answers `202 { creation }`
   * and runs the create as a job ({@link SandboxCreates}); without it the
   * route waits and answers sandbox.create's result.
   */
  async createEnvironment(body = {}) {
    const { name: name5, image, mount: rawMount } = body ?? {};
    if (typeof name5 !== "string" || !name5) throw refuse(400, "InvalidInput", "A Sandbox needs a name.");
    const project = typeof body.project === "string" && body.project ? projectRef(body.project).key : void 0;
    let mount;
    if (rawMount !== void 0 && rawMount !== null && rawMount !== "") {
      checkBranch(rawMount);
      if (rawMount === "main") throw refuse(400, "InvalidInput", "Only side Branches are mounted: fork a Branch from main and mount that.");
      if (!project) throw refuse(400, "InvalidInput", "Name the project whose Branch is mounted.");
      mount = rawMount;
    }
    let workspaces;
    if (body.workspaces !== void 0 && body.workspaces !== null && body.workspaces !== "") {
      const k = Number(body.workspaces);
      if (!Number.isSafeInteger(k) || k < 1 || k > 256) throw refuse(400, "InvalidInput", "Workspaces per daemon is a whole number from 1 to 256.");
      workspaces = k;
    }
    const machine = typeof body.machine === "string" && body.machine ? body.machine : null;
    if (image !== void 0 && image !== null && image !== "" && typeof image !== "string") throw refuse(400, "InvalidInput", "Name the image as a string: its id (a sha256 digest) or a reference.");
    const picked = typeof image === "string" && image ? image : void 0;
    const features = await cliFeatures(this.host);
    if (picked && !DIGEST.test(picked) && features.imageStage < 1) {
      throw Object.assign(refuse(501, "Unsupported", `The pinned LayerFS CLI takes a Sandbox image only by its full sha256 digest, not ${JSON.stringify(picked)}. Pick an image from the list, or pin a LayerFS that takes image references.`), { detail: { need: "image-refs" } });
    }
    if (!features.sandboxEnvironments) {
      if (!project) throw Object.assign(refuse(501, "Unsupported", "The pinned LayerFS CLI binds each Sandbox to one project: pin a LayerFS whose Sandboxes take Workspaces from any project."), { detail: { need: "sandbox-environments" } });
      if (workspaces !== void 0) throw Object.assign(refuse(501, "Unsupported", "The pinned LayerFS CLI takes no Workspaces per daemon."), { detail: { need: "sandbox-environments" } });
    }
    const target = machine ?? HOST_MACHINE;
    if (picked && features.imageStage === 1) {
      const short = await this.spaceFor(target, picked);
      if (short) throw Object.assign(refuse(507, "Capacity", `${picked} needs ${short.need} bytes on ${target}; it has ${short.free} free.`), { detail: { needed_bytes: short.need, free_bytes: short.free, path: null }, fix: `layerfs machine prune ${target} --unused` });
    }
    const start = body.start === true;
    const input = { ...project ? { project } : {}, name: name5, machine: machine ?? "", ...picked ? { image: picked } : {}, ...workspaces ? { workspaces } : {}, ...mount ? { mount } : {}, ...start ? { start: true } : {} };
    const legacyMachine = typeof body.legacyMachine === "string" && body.legacyMachine ? body.legacyMachine : null;
    const run = async (report, hooks) => {
      if (hooks?.wait_signal.aborted) throw stoppedBefore(null);
      if (start && input.machine) {
        report({ phase: "machine" });
        try {
          await this.startMachine(input.machine);
        } catch (error) {
          if (hooks?.wait_signal.aborted) throw stoppedBefore("machine");
          throw error;
        }
        if (hooks?.wait_signal.aborted) throw stoppedBefore("machine");
        report({ phase: "queued" });
      }
      const progress = { ...features.createProgress ? { on_progress: (p) => {
        const u = createPhase(p);
        if (u) report(u);
      } } : {}, ...hooks ?? {} };
      let made;
      try {
        if (features.sandboxEnvironments) {
          const on = machine && !isHostName(machine) ? { machine } : {};
          made = await this.lfs.sandbox.create(name5, { ...on, ...picked ? { image: picked } : {}, ...workspaces ? { workspaces } : {}, ...progress, detail: true });
        } else {
          made = await this.lfs.sandbox.create(project, name5, { ...legacyMachine ? { machine: legacyMachine } : {}, ...picked ? { image: picked } : {}, ...mount ? { mount } : {}, ...progress, detail: true });
        }
      } catch (error) {
        throw await namedOtherBuild(error, this.lfs, legacyMachine ?? target);
      }
      this.sandboxCreates.created(name5);
      this.sandboxMade(name5);
      if (mount && project && features.sandboxEnvironments) {
        report({ phase: "mount" });
        try {
          await this.lfs.workspace.mount(project, mount, { sandbox: name5 });
        } finally {
          this.forget(name5);
        }
      }
      return made;
    };
    if (body.background === true) return new Answer(202, { creation: this.sandboxCreates.admit(input, run, { signalStop: features.signalStop.includes("sandbox.create") }) });
    return run(() => {
    });
  }
  /** Stage 1's disk precheck of a create; the router wires Machines.spaceFor (none: no precheck). */
  spaceFor = async () => null;
  /** A Sandbox was made: the router wires the metrics sampler's `created` (no stale "daemon not running" point). */
  sandboxMade = () => {
  };
  /**
   * machine.start of `name` before a create (`start: true`), only when it is
   * stopped: Machines.startStopped, the one placement rule, which the router
   * wires (a start job, machine-jobs.ts). There is no default of its own.
   */
  startMachine;
  /** One Sandbox with its Workspaces (sandbox.get). */
  async sandbox(name5) {
    if (typeof name5 !== "string" || !name5) throw refuse(400, "InvalidInput", "Name the Sandbox.");
    const callers = /* @__PURE__ */ new Map();
    const rows = /* @__PURE__ */ new Map();
    const [record, records] = await Promise.all([sandboxObservation(this.lfs, name5), workspaceRecords(this.lfs, name5, callers, rows)]);
    const named = new Map([...records].filter((e) => !!e[1]));
    const legacy = legacySandbox(record, [...records.keys()].filter((ws) => ws.startsWith(`${name5}:`)).length);
    const info2 = sandboxInfo({ ...record, sandbox: record?.sandbox ?? name5, ...legacy ? { legacy: true } : {} }, Array.isArray(record?.workspaces) ? record.workspaces : [], this.sessionOf, named);
    const tags = /* @__PURE__ */ new Map();
    for (const w of info2.workspaces) for (const r of w.running ?? []) if (r.tag) tags.set(r.tag, r.caller ?? null);
    let labels = {};
    if (tags.size) {
      try {
        labels = await this.host.labelTags?.([...tags].map(([tag, caller]) => ({ tag, caller }))) ?? {};
      } catch {
      }
    }
    for (const w of info2.workspaces) {
      if (!w.caller && callers.has(w.ws)) w.caller = callers.get(w.ws);
      this.background?.strip(w);
      for (const r of w.running ?? []) {
        r.own = this.ownExec?.(w.ws, r.execId) ?? false;
        if (r.tag && labels[r.tag]) r.session = labels[r.tag];
      }
    }
    const unheld = legacy ? [] : unheldWorkspaces(rows, name5, info2.workspaces.map((w) => w.ws));
    return unheld.length ? { ...info2, unheld } : info2;
  }
  /** Whether this host's Sandbox pages started command `execId` in Workspace `ws` (set by the router from commands.ts). */
  ownExec;
  /** The plugin's own background reads in a Workspace (background-execs.ts): left out of every `running` (set by the router). */
  background;
  /**
   * Mounts a Workspace in Sandbox `name`: `{ project, branch, fork?, name? }`.
   * Records layout 4: the mount names the project (`workspace mount <project>
   * <branch> --sandbox S`), and its first mount from a Store starts that
   * Store's daemon in the Sandbox. Only side Branches are mounted (owner D14:
   * mounting main is refused), so `fork: true` first forks `branch` from main.
   * An earlier LayerFS (one project per Sandbox) takes no `project`. Answers
   * workspace.mount's result.
   */
  async mount(sandbox, body = {}) {
    const session = body?.session;
    if (session === void 0 || session === null || session === "") return this.mountAs(sandbox, body);
    if (typeof session !== "string") throw refuse(400, "InvalidInput", "session names a conversation.");
    if (!this.host.forSession) throw refuse(501, "Unsupported", "This host mounts for no conversation.");
    const project = typeof body.project === "string" && body.project ? projectRef(body.project).key : "";
    return this.host.forSession(session, project, "mount", () => this.mountAs(sandbox, body));
  }
  async mountAs(sandbox, { project: rawProject, branch, fork = false, from, at, name: name5, path, host = false } = {}) {
    if (typeof sandbox !== "string" || !sandbox) throw refuse(400, "InvalidInput", "Name the Sandbox.");
    checkBranch(branch);
    if (branch === "main") throw refuse(400, "InvalidInput", "Only side Branches are mounted: fork a Branch from main and mount that.");
    if (from !== void 0 && from !== null) checkBranch(from);
    if (at !== void 0 && at !== null && (typeof at !== "string" || !/^[0-9a-f]{4,128}$/i.test(at))) throw refuse(400, "InvalidInput", "at is a Commit id.");
    if (!fork && (from || at)) throw refuse(400, "InvalidInput", "from and at name where a forked Branch starts: send fork: true.");
    const forkFrom = typeof from === "string" && from ? from : "main";
    const forkOpts = typeof at === "string" && at ? { at } : {};
    const lfs = this.lfs;
    const features = await cliFeatures(this.host);
    const environments = features.sandboxEnvironments;
    if (host === true || sandbox === HOST_ENVIRONMENT) {
      if (!features.hostMode) throw refuse(501, "Unsupported", "The pinned LayerFS mounts Workspaces only in Sandboxes: pin one with host mode to mount on this host.");
      if (path !== void 0 && path !== null && (typeof path !== "string" || !isAbsolute6(path))) throw refuse(400, "InvalidInput", "The host path is an absolute folder (an empty one of yours).");
      const key = typeof rawProject === "string" && rawProject ? projectRef(rawProject).key : null;
      if (!key) throw refuse(400, "InvalidInput", "Name the project whose Branch is mounted.");
      if (fork) {
        await this.assertRoom(HOST_ENVIRONMENT, key);
        await lfs.branch.fork(key, branch, forkFrom, forkOpts);
      }
      try {
        return await this.forkedMount(fork, key, branch, () => lfs.workspace.mount(key, branch, { host: true, ...path ? { path } : {}, ...name5 ? { name: name5 } : {} }));
      } finally {
        invalidateSandbox(lfs, HOST_ENVIRONMENT);
      }
    }
    let project = typeof rawProject === "string" && rawProject ? projectRef(rawProject).key : null;
    if (!environments && fork && !project) project = (await lfs.sandbox.get(sandbox, { detail: true }))?.project ?? null;
    if (!project && (environments || fork)) throw refuse(400, "InvalidInput", "Name the project whose Branch is mounted.");
    if (fork) {
      if (environments) await this.assertRoom(sandbox, project);
      await lfs.branch.fork(project, branch, forkFrom, forkOpts);
    }
    try {
      return await this.forkedMount(fork, project, branch, () => environments ? lfs.workspace.mount(project, branch, { sandbox, ...name5 ? { name: name5 } : {} }) : lfs.workspace.mount(sandbox, branch, name5 ? { name: name5 } : {}));
    } finally {
      invalidateSandbox(lfs, sandbox);
    }
  }
  /**
   * Records layout 4: a Sandbox runs one daemon per Store, each holding at most
   * K Workspaces. Before a fork, a full daemon for `project`'s Store is refused
   * in LayerFS's own Capacity shape, so the refusal leaves no new Branch behind.
   * A read that fails, or a Store with no daemon yet, leaves the answer to the mount.
   */
  async assertRoom(sandbox, project) {
    let record;
    try {
      record = await this.lfs.sandbox.get(sandbox, { detail: true, timeout_ms: READ_TIMEOUT_MS });
    } catch {
      return;
    }
    const store = projectRef(project).store;
    const daemon = Array.isArray(record?.daemons) ? record.daemons.find((d) => d?.store === store) : null;
    if (!daemon || daemon.ended || !Number.isSafeInteger(daemon.workspaces) || !Number.isSafeInteger(daemon.mounted)) return;
    if (daemon.mounted < daemon.workspaces) return;
    throw Object.assign(
      refuse(507, "Capacity", `Sandbox ${sandbox}'s daemon of Store ${store} already holds ${daemon.workspaces} Workspaces. Unmount one you are done with, or mount in another Sandbox.`),
      { detail: { sandbox, store, workspaces: daemon.workspaces, mounted: daemon.mounted }, fix: `layerfs workspace list --sandbox ${sandbox}` }
    );
  }
  /** The mount after a fork: when LayerFS refuses it, the Branch just forked for it is removed again (best effort; its name stays taken until compaction). */
  async forkedMount(fork, project, branch, mount) {
    try {
      return await mount();
    } catch (error) {
      if (fork && project && error?.transport === "refusal") await this.lfs.branch.remove(project, branch).catch(() => {
      });
      throw error;
    }
  }
  /** workspace.unmount(ws, { discard, force }): refused while it has changes unless discarded, and while busy unless forced. */
  async unmount(ws, { discard = false, force = false } = {}) {
    if (typeof ws !== "string" || !ws.includes(":")) throw refuse(400, "InvalidInput", "A Workspace is named <sandbox>:<name or path>.");
    const lfs = this.lfs;
    try {
      return await lfs.workspace.unmount(ws, { ...discard ? { discard: true } : {}, ...force ? { force: true } : {} });
    } finally {
      invalidateSandbox(lfs, ws.slice(0, ws.indexOf(":")));
    }
  }
  /**
   * A Sandbox remove as a job (`POST /api/sandbox-removes { name, force }`):
   * checked before admission, answers `202 { removal }`; the job runs
   * {@link closeSandbox} with its hooks (docs/specs/progress-and-stop.md §3A).
   */
  async removeSandbox(body = {}) {
    const name5 = body?.name;
    closable(name5);
    if (body.force !== void 0 && typeof body.force !== "boolean") throw refuse(400, "InvalidInput", "force is true or false.");
    const force = body.force === true;
    const signalStop = (await cliFeatures(this.host)).signalStop.includes("sandbox.remove");
    return new Answer(202, { removal: this.sandboxRemoves.admit({ name: name5, force }, (hooks) => this.closeSandbox(name5, { force }, hooks), { signalStop }) });
  }
  /**
   * sandbox.remove(name, { force }); answers its long form (`unmounted`: the Workspaces a forced removal ended).
   * `hooks` (a remove job's) go with the CLI call: its `--progress` phases (cancel, stop, delete), its pid, its wait.
   */
  async closeSandbox(name5, { force = false } = {}, hooks) {
    closable(name5);
    if (hooks?.wait_signal.aborted) throw stoppedBefore(null);
    if (!force) {
      let closed = false;
      try {
        closed = !!await this.host.closeSessionSandbox?.(name5);
      } catch (error) {
        if (!legacySandbox(error)) throw error;
        force = true;
      } finally {
        this.forget(name5);
      }
      if (closed) {
        this.sandboxClosedHook?.(name5);
        return { ok: true, outcome: "removed", sandbox: name5, unmounted: [], session: true };
      }
    }
    const { on_progress, ...calls } = hooks ?? {};
    const progress = on_progress && (await cliFeatures(this.host)).removeProgress ? { on_progress } : {};
    const result = await this.lfs.sandbox.remove(name5, { detail: true, ...force ? { force: true } : {}, ...calls, ...progress }).finally(() => this.forget(name5));
    await this.host.sandboxClosed?.(name5);
    this.sandboxClosedHook?.(name5);
    return result;
  }
  /** A write on `sandbox` (its outcome known or not): its next read asks LayerFS again. */
  forget(sandbox) {
    try {
      invalidateSandbox(this.lfs, sandbox);
    } catch {
    }
  }
  /** Called after each successful close (the router drops the Sandbox's command logs). */
  sandboxClosedHook;
  /** Closes every Sandbox of the project (`force` passes on); answers each close. */
  async closeSandboxes(key, { force = false } = {}) {
    const { key: project } = projectRef(key);
    const listed = await pages((p) => this.lfs.sandbox.list({ project, ...p }));
    const out = [];
    for (const s of listed) out.push(await this.closeSandbox(String(s.sandbox), { force }));
    return out;
  }
  /**
   * project.delete: refused while a mount of the project is live; the project's data stays in its Store until
   * store.compact collects it.
   */
  async remove(key) {
    const { key: project } = projectRef(key);
    await this.host.projectRemoving?.(project);
    await this.lfs.project.delete(project);
    await this.host.projectRemoved?.(project);
    return { removed: true };
  }
  // ---------- Store statistics ----------
  /**
   * A Store's statistics: `store get --with stats` (it opens the Store where it
   * lives), its engine and the `stats` section. The observation journal needs
   * a Store identity 2.0 does not answer, so its append is refused and the
   * answer says why (`observationError`).
   */
  async storeStats(name5) {
    const record = await this.lfs.store.get(name5, { detail: true, with: ["stats"] });
    const stats = { engine: record?.engine ?? null, ...record?.stats ?? {} };
    try {
      await this.storageObservations.record(name5, stats, record);
      return stats;
    } catch (error) {
      return { ...stats, observationError: String(error?.message ?? error) };
    }
  }
  async storeObservations(name5) {
    return this.storageObservations.read(name5);
  }
  /**
   * StoreProjects (the Store page's Projects tab and Overview): every project of
   * a Store with its ledger totals (project-storage.ts), its newest Commit, and
   * main's file count (project.stats). Ledgers refresh in the background as for
   * one project; reads go one project at a time, as the Store takes them. A
   * project.stats answer is reused while main's head is unchanged, so a reread
   * walks no tree again.
   */
  async storeProjects(name5) {
    const records = await pages((p) => this.lfs.project.list({ store: name5, ...p, detail: true }));
    const rows = [...new Map(records.map((r) => [keyOf(r), r])).entries()].map(([project, record]) => ({ short: project.slice(project.indexOf("/") + 1), record })).sort((a, b) => a.short < b.short ? -1 : a.short > b.short ? 1 : 0);
    const projects = [];
    let checked = this.unreachable.has(name5);
    let down = checked ? await this.storeDown(name5) : null;
    for (const { short, record } of rows) {
      const project = keyOf(record), created = msAt(record.created_at);
      const view = await this.storageLedgers.view(project, created, { quiet: !!down });
      if (!checked && view.error) {
        checked = true;
        down = await this.storeDown(name5);
      }
      const last = view.recent.length ? view.recent[view.recent.length - 1] : null;
      projects.push({ name: short, created, totals: view.totals, last, files: down ? null : await this.mainFiles(project), partial: view.partial, building: view.building, error: down ?? view.error });
    }
    const packed = down ? null : await Promise.resolve().then(() => this.lfs.store.get(name5, { with: ["stats"] })).then((r) => typeof r?.stats?.stored_bytes === "number" ? r.stats.stored_bytes : null, () => null);
    const sizes = storedSizes(packed, projects.map((p) => ({ name: p.name, saves: p.totals?.stored ?? null, raw: p.files?.bytes ?? null })));
    this.storedByStore.set(name5, { at: Date.now(), sizes });
    return { store: name5, projects: projects.map((p) => ({ ...p, size: sizes.get(p.name) ?? null })) };
  }
  /** Each Store's project Sizes (storedSizes) from its last listing, by project name. */
  storedByStore = /* @__PURE__ */ new Map();
  storedReads = /* @__PURE__ */ new Map();
  /** A project's Size from its Store's listing, listed again (once at a time) past a minute: Home asks every row's size on each refresh. */
  async storedSize(store, project) {
    const kept2 = this.storedByStore.get(store);
    if (!kept2 || Date.now() - kept2.at >= 6e4) {
      let read = this.storedReads.get(store);
      if (!read) {
        read = this.storeProjects(store).catch(() => null).finally(() => this.storedReads.delete(store));
        this.storedReads.set(store, read);
      }
      await read;
    }
    return this.storedByStore.get(store)?.sizes.get(project.slice(store.length + 1)) ?? null;
  }
  /** Stores a listing found unreachable: each listing checks them again once (`store get --with live`). */
  unreachable = /* @__PURE__ */ new Set();
  /** The Store's refusal while its live check says broken or blocked, else null (and it is no longer skipped). */
  async storeDown(name5) {
    const live = await this.lfs.store.get(name5, { with: ["live"] }).catch(() => null);
    const state = live?.state;
    if (state !== "broken" && state !== "blocked") {
      this.unreachable.delete(name5);
      return null;
    }
    this.unreachable.add(name5);
    const why = live?.reason ?? live?.blocked_by?.reason ?? state;
    return { code: "Unavailable", message: `${name5} can\u2019t be reached (${why}).`, detail: null };
  }
  /**
   * main's file count and the raw size of its files (`project.stats` `size`), by
   * main's head (one project.stats walk per head). The size stands in for the
   * row's Size while no side-Branch Commit counted packed bytes (a project that
   * is only its Init: main's Layers carry no `new_stored_bytes`).
   */
  filesByHead = /* @__PURE__ */ new Map();
  async mainFiles(project) {
    const head = await this.lfs.branch.get(project, "main").then((b) => String(b?.commit ?? ""), () => "");
    const known3 = this.filesByHead.get(project);
    if (head && known3?.head === head) return { files: known3.files, bytes: known3.bytes, complete: known3.complete };
    const stats = await this.lfs.project.stats(project, head ? { at: head } : {}).catch(() => null);
    if (!stats) return null;
    const row = { head, files: typeof stats.file_count === "number" ? stats.file_count : null, bytes: typeof stats.size === "number" ? stats.size : null, complete: stats.partial !== true };
    if (head) this.filesByHead.set(project, row);
    return { files: row.files, bytes: row.bytes, complete: row.complete };
  }
  /**
   * LayerFS's call log showed writes to these projects (`all`: to any): their
   * ledgers count again and main's size is read again on the next view, so a
   * page that rereads on the change shows the new Commit (Stats, Size).
   */
  historyWritten(projects) {
    this.storageLedgers.changed(projects);
    if (projects === "all") this.storedByStore.clear();
    else for (const project of projects) this.storedByStore.delete(project.slice(0, project.indexOf("/")));
  }
  // ---------- a project's own storage ----------
  /**
   * ProjectStorage: this project's saves summed from their Commit counters
   * (the ledger, refreshed in the background), its Store's totals for the
   * share, and main's latest tree. `?refresh=1` starts a refresh now.
   */
  async projectStorage(key, q) {
    const record = await this.record(key);
    const project = keyOf(record), created = msAt(record.created_at);
    const [view, storeRead, main, size] = await Promise.all([
      this.storageLedgers.view(project, created, { refresh: q.get("refresh") === "1" }),
      this.lfs.store.get(record.store, { with: ["stats"] }).then((r) => ({ record: r ?? null, refusal: null }), (error) => ({ record: null, refusal: refusalOf3(error) })),
      this.lfs.project.stats(project).catch(() => null),
      this.storedSize(record.store, project).catch(() => null)
    ]);
    const store = storeRead.record?.stats ?? {};
    const projects = typeof storeRead.record?.projects_count === "number" ? storeRead.record.projects_count : Array.isArray(storeRead.record?.projects) ? new Set(storeRead.record.projects).size : null;
    return {
      ...view,
      store: { name: record.store, projects, ...storeRead.refusal ? { refusal: storeRead.refusal } : { historyLogical: store.logical_bytes ?? null, canonical: store.canonical_bytes ?? null, stored: store.stored_bytes ?? null, metadata: store.metadata_bytes ?? null, file: store.file_bytes ?? null, size: store.size ?? null } },
      main: main ? { logical: main.size ?? null, files: main.file_count ?? null, directories: main.dir_count ?? null, complete: main.partial !== true } : null,
      size
    };
  }
  /**
   * A project's Size, the one figure every page shows for it (Home's table,
   * the Store page's rows, the project page's head): the packed bytes it holds
   * in its Store (storedSizes), exact for a Store's only project and an
   * `estimate` beside others, from the Store's listing (kept a minute).
   */
  async projectSize(key, _q) {
    const { store: storeName, key: project } = projectRef(key);
    const size = this.unreachable.has(storeName) ? null : await this.storedSize(storeName, project);
    return { project, bytes: size?.bytes ?? null, estimate: size?.estimate ?? false };
  }
  async history(key, q) {
    const project = projectRef(key).key;
    const branch = q.get("branch");
    if (!branch) {
      const page2 = await this.branchPage(project, q.get("pos"));
      return { branches: page2.items.map((b) => ({ name: String(b.branch), head: pinOf(b), base: b.base ?? null, forkedFrom: b.forked_from ?? null })), next: page2.next };
    }
    const commit = q.get("commit");
    if (commit) {
      const head = await this.lfs.commit.get(project, commit, { branch, detail: true });
      const id = String(head?.commit ?? commit);
      const item = commitInfo({ ...head, commit: id }, branch);
      if (branch === "main") await this.sourceTimes(project, [item]);
      if (q.get("changes") === "0") return { item, changes: [], nextChanges: null };
      const from = q.get("from") ?? head.parent ?? head.base;
      if (!from) return { item, changes: [], nextChanges: null };
      const diff = await this.lfs.commit.diff(project, id, { from, limit: 100, ...q.get("cursor") ? { cursor: q.get("cursor") } : {} });
      return { item, changes: (diff.items ?? []).map(({ path, change }) => ({ path, kind: String(change) })), nextChanges: diff.next_cursor ?? null };
    }
    const at = q.get("at") ?? q.get("head");
    const fork = branch === "main" ? null : q.get("fork") || (await this.lfs.branch.get(project, branch, { detail: true })).forked_from;
    if (q.get("count")) return this.historyCount(project, branch, at, fork);
    const wide = !!q.get("wide");
    const cacheKey = at ? JSON.stringify([project, branch, at, fork, wide]) : null;
    const cached = cacheKey ? this.historyPages.get(cacheKey) : void 0;
    if (cached) {
      this.historyPages.delete(cacheKey);
      this.historyPages.set(cacheKey, cached);
      return cached;
    }
    const page = await this.commitPage(project, branch, at, wide ? HISTORY_WIDE_PAGE : HISTORY_PAGE_SIZE);
    const all = page.items;
    const boundary = fork ? all.findIndex((c) => c.id === fork) : -1;
    const items = boundary < 0 ? all : all.slice(0, boundary);
    const parent = items.at(-1)?.parent;
    const answer = { items: items.map((c) => commitInfo(c, branch)), head: at ?? items[0]?.id ?? null, next: page.more && boundary < 0 && parent !== fork ? parent ?? null : null };
    const complete = branch === "main" ? await this.sourceTimes(project, answer.items) : true;
    if (cacheKey && complete) {
      this.historyPages.set(cacheKey, answer);
      if (this.historyPages.size > HISTORY_PAGES_KEPT) this.historyPages.delete(this.historyPages.keys().next().value);
    }
    return answer;
  }
  /**
   * How many Commits a side Branch has from `head` back to its fork (`main` has Layers, not
   * Commits: null). Counted once in wide pages, then kept: a moved head reads back only to
   * the head it was last counted at. One count runs at a time per Branch and head.
   */
  async historyCount(project, branch, head, fork) {
    if (branch === "main") return { head, count: null };
    if (!head || head === fork) return { head, count: 0 };
    const key = JSON.stringify([project, branch]);
    const known3 = this.historyCounts.get(key);
    if (known3?.head === head) return known3;
    const flight = JSON.stringify([project, branch, head]);
    const running = this.counting.get(flight);
    if (running) return running;
    const run = (async () => {
      let count5 = 0;
      let at = head;
      for (; ; ) {
        const page = await this.commitPage(project, branch, at, HISTORY_WIDE_PAGE);
        const rows = page.items;
        let done = false;
        for (const c of rows) {
          if (fork && c.id === fork) {
            done = true;
            break;
          }
          if (known3 && c.id === known3.head) {
            count5 += known3.count;
            done = true;
            break;
          }
          count5++;
        }
        const parent = rows.at(-1)?.parent;
        if (done || !page.more || !rows.length || !parent || parent === fork || parent === at) break;
        at = parent;
      }
      const answer = { head, count: count5 };
      this.historyCounts.delete(key);
      this.historyCounts.set(key, answer);
      if (this.historyCounts.size > HISTORY_COUNTS_KEPT) this.historyCounts.delete(this.historyCounts.keys().next().value);
      return answer;
    })();
    this.counting.set(flight, run);
    try {
      return await run;
    } finally {
      this.counting.delete(flight);
    }
  }
  /**
   * A Layer records no time (a publication to main answers `created_at` null), and the
   * Branch it was published from is often gone (a sync Branch is plumbing), so the tree
   * never loads its source Commit. Each Layer's `sourceTime` is that source Commit's own
   * time: one `commit get` per source not yet in {@link sourceAt} (they queue on the Store's
   * one CLI process like every read; about 15 ms each), then kept. A refused read leaves
   * `sourceTime` null and answers false, so the caller keeps no page made with it.
   */
  async sourceTimes(project, items) {
    let complete = true;
    await each(items.filter((c) => c.at === null && c.sourceCommit), WIDTH, async (c) => {
      const key = `${project} ${c.sourceCommit}`;
      if (!this.sourceAt.has(key)) {
        try {
          const source = await this.lfs.commit.get(project, c.sourceCommit, { detail: true });
          keep(this.sourceAt, key, msAt(source?.created_at), SOURCE_AT_KEPT);
        } catch {
          complete = false;
          return;
        }
      }
      c.sourceTime = this.sourceAt.get(key) ?? null;
    });
    return complete;
  }
  /**
   * One page of a Branch's Commits from `at` (2.0 `commit list --at --detail`),
   * newest first, each row with its `id`; `more` when LayerFS has another page.
   * Pages after the first resume at the last row's parent, so each is an
   * immutable read the host can keep.
   */
  async commitPage(project, branch, at, limit) {
    const page = await this.lfs.commit.list(project, branch, { limit, ...at ? { at } : {}, detail: true });
    for (const c of page?.items ?? []) {
      this.keepCaller(project, c?.commit, c);
      if (typeof c?.commit === "string" && typeof c?.branch === "string" && c.branch) keep(this.madeOn, `${project} ${c.commit}`, c.branch, MADE_ON_KEPT);
    }
    return { items: (page?.items ?? []).map((c) => ({ ...c, id: c.commit })), more: !!page?.next_cursor };
  }
  /** One bounded immutable directory page (2.0 `file list --at`, by cursor); metadata is read only for opened files. */
  async listDir(key, branch, path, pin, pos = 0) {
    validate(branch, path);
    const project = projectRef(key).key;
    const at = await this.saved(project, branch, pin);
    const cursor = pos === 0 || pos === "0" || pos === "" ? null : String(pos);
    const page = await this.lfs.file.list(project, branch, path, { at, limit: 1e3, ...cursor ? { cursor } : {} });
    const items = (page?.items ?? []).map((i) => ({ name: String(i.path).split("/").filter(Boolean).at(-1) ?? String(i.path), path: i.path, kind: i.type ?? "file", size: null, mode: null }));
    return { items, next: page?.next_cursor ?? null, at: { id: at } };
  }
  /** A window of a saved file (`file stat` and `file read --at --line --limit --detail`; a file that is not text answers `binary`). */
  async file(key, branch, path, pin, line = 1) {
    validate(branch, path);
    const project = projectRef(key).key;
    const at = await this.saved(project, branch, pin);
    if (!Number.isSafeInteger(Number(line)) || Number(line) < 1) throw fail("line must be a positive integer");
    const stat = await this.lfs.file.stat(project, branch, path, { at });
    const window = await this.lfs.file.read(project, branch, path, { at, line: Number(line), limit: 1e3, detail: true });
    if (window?.binary === true) return { path, size: stat.size, binary: true, text: null, at: { id: at } };
    return {
      path,
      size: stat.size,
      mode: stat.mode,
      binary: false,
      text: typeof window?.text === "string" ? window.text : "",
      next_line: window?.next_line ?? null,
      line_truncated: window?.line_truncated === true,
      at: { id: at }
    };
  }
  /**
   * The saved-file queries: `blame` (file blame's ranges with file read's
   * lines for the same window), `revisions` (file history), `compare` (commit
   * diff of one path, `--with patch`) and `branch-diff` (commit diff under a
   * path). 2.0 has no line ownership across a diff: `attribution` answers the
   * comparison with its attribution unavailable (file blame names owners).
   */
  async fileQuery(key, q) {
    const project = projectRef(key).key, branch = q.get("branch") ?? "main", path = q.get("path");
    validate(branch, path);
    const at = await this.saved(project, branch, q.get("pin"));
    const kind = q.get("kind"), pageSize = integer(q, "size", 50, 1e3);
    if (kind === "blame") {
      const line = integer(q, "line", 1, Number.MAX_SAFE_INTEGER);
      const [window, blame] = await Promise.all([
        this.lfs.file.read(project, branch, path, { at, line, limit: 1e3, detail: true }),
        this.lfs.file.blame(project, branch, path, { at, line, limit: 1e3, detail: true })
      ]);
      const messages = new Map((Array.isArray(blame?.commits) ? blame.commits : []).map((c) => [String(c.commit), c.message ?? null]));
      const ranges = Array.isArray(blame?.ranges) ? blame.ranges : [];
      const owners = ranges.map((r) => r.commit).filter(Boolean).map(String);
      const callers = await this.callersOf(project, owners, branch, at);
      const madeOn = await this.branchesOf(project, owners, branch);
      const text8 = typeof window?.text === "string" ? window.text : "";
      const rows = text8 === "" ? [] : text8.replace(/\n$/, "").split("\n");
      const lines2 = rows.map((t, i) => {
        const n = line + i;
        const owner = ranges.find((r) => n >= r.start && n <= r.end)?.commit;
        return { n, text: t, owner: owner ? { ref: savedRef(owner, madeOn.get(String(owner))), message: messages.get(String(owner)) ?? null, caller: callers.get(String(owner)) ?? null } : null };
      });
      return { at: savedRef(at, branch), lines: lines2, coverage: { status: blame?.partial ? "partial" : "complete" }, next_line: blame?.next_line ?? window?.next_line ?? null };
    }
    if (kind === "revisions") {
      const traversal = q.get("traversal") ?? "provenance";
      const continuation = q.get("continuation");
      const page = await this.lfs.file.history(project, branch, path, { at, traversal, limit: pageSize, ...continuation ? { cursor: continuation } : {}, detail: true });
      const listed = page?.items ?? [];
      const callers = await this.callersOf(project, listed.map((r) => String(r.commit)), branch, at);
      const madeOn = await this.branchesOf(project, listed.map((r) => String(r.commit)), branch);
      const elsewhere = (r) => {
        const on = madeOn.get(String(r.commit));
        return on != null && on !== branch;
      };
      const items = traversal === "branch" ? listed.filter((r) => !elsewhere(r)) : listed;
      const ended = traversal === "branch" && listed.some(elsewhere);
      return {
        items: items.map((r) => {
          const on = madeOn.get(String(r.commit));
          return {
            ref: savedRef(r.commit, on),
            compared_to: savedRef(r.parent, on),
            kind: changeKind(r.change),
            message: r.message ?? null,
            caller: callers.get(String(r.commit)) ?? null,
            recorded_at: msAt(r.created_at),
            after: typeof r.size === "number" ? { size: r.size } : null,
            changes: { content: r.content ?? void 0, metadata: r.metadata ?? void 0, identity: r.identity ?? void 0 }
          };
        }),
        has_more: !ended && !!page?.next_cursor,
        continuation: ended ? null : page?.next_cursor ?? null
      };
    }
    if (kind === "compare" || kind === "attribution") {
      const rightBranch = q.get("rightBranch") ?? branch;
      const leftPin = await this.saved(project, rightBranch, q.get("left"));
      const diff = await this.lfs.commit.diff(project, at, { from: leftPin, path, with: ["patch"], limit: 1, detail: true });
      const item = (diff?.items ?? []).find((i) => i.path === path) ?? diff?.items?.[0] ?? null;
      let left = 0, right = 0;
      const rows = (Array.isArray(item?.hunks) ? item.hunks : []).map((h) => {
        const op = h.op === "+" || h.op === "-" ? h.op : " ";
        if (op !== "+") left++;
        if (op !== "-") right++;
        return { op, text: String(h.text ?? ""), ...op !== "+" ? { left_line: left } : {}, ...op !== "-" ? { right_line: right } : {} };
      });
      const change = String(item?.change ?? "");
      const binary = !!item && !Array.isArray(item.hunks) && item.hunks_omitted !== true && item.content !== false && (item.type ?? "file") === "file";
      const sizeAt = async (onBranch, pin) => {
        if (!binary) return {};
        try {
          const s = await this.lfs.file.stat(project, onBranch, path, { at: pin });
          return typeof s?.size === "number" ? { size: s.size } : {};
        } catch {
          return {};
        }
      };
      const [before, after] = await Promise.all([
        change === "added" ? null : sizeAt(rightBranch, leftPin),
        change === "removed" ? null : sizeAt(branch, at)
      ]);
      return {
        rows,
        has_more: item?.hunks_omitted === true,
        change_kind: item ? changeKind(item.change) : "Unchanged",
        before,
        after,
        changes: item ? { content: item.content, metadata: item.metadata, identity: item.identity, attribution: null } : void 0,
        ...kind === "attribution" ? { attribution_coverage: { status: "unavailable", reasons: ["LayerFS 2.0 names line owners with file blame, not across a diff"] } } : {}
      };
    }
    if (kind === "branch-diff") {
      const left = await this.saved(project, q.get("rightBranch") ?? branch, q.get("left"));
      const diff = await this.lfs.commit.diff(project, at, { from: left, ...path && path !== "/" ? { path } : {}, limit: pageSize, ...q.get("continuation") ? { cursor: q.get("continuation") } : {}, detail: true });
      return {
        from: savedRef(diff?.from ?? left),
        to: savedRef(diff?.to ?? at, branch),
        items: (diff?.items ?? []).map((i) => ({ path: i.path, kind: changeKind(i.change), type: i.type ?? "file", content: i.content, metadata: i.metadata, attribution: null, changed_owner_lines: null })),
        has_more: !!diff?.next_cursor,
        continuation: diff?.next_cursor ?? null,
        coverage: { complete: true }
      };
    }
    throw fail("Unknown saved-file query.");
  }
  async branches(key, q) {
    const project = projectRef(key).key;
    if (q.get("branch")) {
      const branch = q.get("branch");
      const info2 = await this.lfs.branch.get(project, branch, { detail: true });
      if (q.get("with") !== "commit") return info2;
      const head = typeof info2?.commit === "string" ? info2.commit : null;
      const item = head ? await this.lfs.commit.get(project, head, { branch, detail: true }).then((c) => commitInfo({ ...c, commit: head }, branch), () => null) : null;
      return { ...info2, item };
    }
    const page = await this.branchPage(project, q.get("pos"));
    return { items: page.items.map((b) => ({ name: String(b.branch), head: pinOf(b), parent: null, forkedFrom: b.forked_from ?? null, state: "open", commits: null })), next: page.next };
  }
  /**
   * One page of a project's Branches (`branch list --detail`, 100 at a time,
   * by cursor; `pos` is the cursor, `0` or none the first page), main first:
   * main is read on its own for the first page and left out of every listed
   * page, since name order puts it on any page (`dsh.*` sorts before it). The
   * first page is never empty, so a client that hides internal Branches still
   * has one to show.
   */
  async branchPage(project, pos) {
    const cursor = pos && pos !== "0" ? pos : null;
    const [page, main] = await Promise.all([
      this.lfs.branch.list(project, { limit: 100, ...cursor ? { cursor } : {}, detail: true }),
      cursor ? null : this.lfs.branch.get(project, "main", { detail: true })
    ]);
    const items = (page?.items ?? []).filter((b) => b.branch !== "main");
    return { items: main ? [{ ...main, branch: "main" }, ...items] : items, next: page?.next_cursor ?? null };
  }
  /** `project stats --branch --at`: main's (or a Branch's) tree at a pin, in the view's words. */
  async projectStats(key, q) {
    const project = projectRef(key).key, branch = q.get("branch") ?? "main";
    const at = await this.saved(project, branch, q.get("pin"));
    const s = await this.lfs.project.stats(project, { branch, at });
    return { files: s?.file_count ?? null, directories: s?.dir_count ?? null, symlinks: s?.symlink_count ?? null, logical: s?.size ?? null, complete: s?.partial !== true, projectKey: project };
  }
  // ---------- Commits ----------
  async commits(key, branch, limitText) {
    checkBranch(branch);
    const limit = limitText == null || limitText === "" ? LIMIT : Number(limitText);
    if (!Number.isSafeInteger(limit) || limit < 1 || limit > PAGE) throw refuse(400, "InvalidInput", `limit must be a whole number from 1 to ${PAGE}`);
    const { key: project } = projectRef(key);
    if (branch === "main") return [];
    const b = await this.lfs.branch.get(project, branch, { detail: true });
    return this.withChanges(project, branch, await this.ownCommits(project, { name: branch, forked_from: b?.forked_from ?? null }, limit));
  }
  /** `{ [branch]: CommitInfo[] }` for several Branches (main's are []); a Branch gone since the caller saw it is left out. */
  async branchCommits(key, branches) {
    const { key: project } = projectRef(key);
    if (!Array.isArray(branches) || branches.length === 0) return {};
    if (branches.length > PAGE) throw refuse(400, "InvalidInput", `at most ${PAGE} Branches at once`);
    for (const b of branches) checkBranch(b);
    const wanted = [...new Set(branches)];
    const out = Object.fromEntries(wanted.filter((b) => b === "main").map((b) => [b, []]));
    const listed = new Map((await pages((p) => this.lfs.branch.list(project, { ...p, detail: true }))).map((b) => [String(b.branch), b]));
    await each(wanted.filter((b) => b !== "main" && listed.has(b)), WIDTH, async (branch) => {
      try {
        out[branch] = await this.withChanges(project, branch, await this.ownCommits(project, { name: branch, forked_from: listed.get(branch).forked_from ?? null }, LIMIT));
      } catch (error) {
        if (error?.code !== "NotFound") throw error;
      }
    });
    return out;
  }
  /** A Branch's own Commits (records), newest first: the walk stops at the fork. */
  async ownCommits(project, branch, limit) {
    const items = [];
    let at = null;
    while (items.length < limit) {
      const page = await this.commitPage(project, branch.name, at, Math.min(HISTORY_PAGE_SIZE, limit - items.length));
      const rows = page.items.map((c) => ({ ...c, branch: c.branch ?? branch.name }));
      const boundary = rows.findIndex((c) => c.id === branch.forked_from);
      items.push(...boundary < 0 ? rows : rows.slice(0, boundary));
      const parent = rows.at(-1)?.parent;
      if (!page.more || boundary >= 0 || !parent || parent === branch.forked_from || parent === at || !rows.length) break;
      at = parent;
    }
    return items;
  }
  /** CommitInfo[] of records, each with its changed paths. */
  async withChanges(project, branch, records) {
    const commits = records.map((c) => commitInfo(c, branch));
    await each(records, WIDTH, async (c, index) => {
      const changes = await this.changesOf(project, c);
      if (changes) commits[index].changes = changes;
    });
    return commits;
  }
  /**
   * One Commit's changed paths: `commit diff <commit> --from <parent>`, or for
   * a Branch's first Commit from its base (as history() reads it). A failed
   * diff is logged.
   */
  async changesOf(project, c) {
    if (this.changes.has(c.id)) return this.changes.get(c.id);
    const from = c.parent ?? c.base;
    if (!from) return null;
    try {
      const items = [];
      for (let cursor = null; ; ) {
        const page = await this.lfs.commit.diff(project, c.id, { from, limit: PAGE, ...cursor ? { cursor } : {} });
        items.push(...(page.items ?? []).map(({ path, change }) => ({ path, kind: String(change) })));
        if (page.next_cursor) cursor = page.next_cursor;
        else break;
      }
      keep(this.changes, c.id, items, KEEP_CHANGES);
      return items;
    } catch (error) {
      this.log(`[host] changes of ${c.id}: ${error?.message ?? error}`);
      return null;
    }
  }
  /** Lets active Inits finish. */
  async close() {
    await Promise.all([...this.creations.values(), this.storageLedgers.close()]);
  }
  activityActive = 0;
  activityQueue = [];
  /** Run one CLI read through the host-wide 4-slot activity queue; queued items drop immediately on abort. */
  runActivityTask(fn, signal) {
    if (signal?.aborted) return Promise.reject(cancelledActivity());
    if (this.activityActive < ACTIVITY_CONCURRENCY) {
      this.activityActive++;
      return Promise.resolve().then(fn).finally(() => this.releaseActivitySlot());
    }
    return new Promise((resolve6, reject) => {
      const onAbort = () => {
        const idx = this.activityQueue.indexOf(entry);
        if (idx >= 0) this.activityQueue.splice(idx, 1);
        reject(cancelledActivity());
      };
      const entry = {
        run: () => {
          signal?.removeEventListener("abort", onAbort);
          if (signal?.aborted) {
            reject(cancelledActivity());
            return;
          }
          this.activityActive++;
          Promise.resolve().then(fn).then(resolve6, reject).finally(() => this.releaseActivitySlot());
        }
      };
      this.activityQueue.push(entry);
      signal?.addEventListener("abort", onAbort, { once: true });
    });
  }
  releaseActivitySlot() {
    this.activityActive--;
    while (this.activityActive < ACTIVITY_CONCURRENCY && this.activityQueue.length > 0) {
      this.activityQueue.shift().run();
    }
  }
  /**
   * `GET /api/sandbox-activity?names=a,b`: reads `sandbox get --detail` for
   * each Sandbox (each Workspace's `running`) and, for running Sandboxes,
   * `workspace status --detail` (uncommitted file count). Capped at
   * {@link ACTIVITY_CONCURRENCY} concurrent CLI calls across the host.
   */
  async sandboxActivity(names, signal) {
    const unique = [...new Set(names.map((n) => String(n ?? "").trim()).filter(Boolean))];
    if (!unique.length) return [];
    if (unique.length > ACTIVITY_LIMIT) throw refuse(400, "InvalidInput", `at most ${ACTIVITY_LIMIT} Sandboxes at once`);
    if (signal?.aborted) throw cancelledActivity();
    const callOpts = signal ? { detail: true, signal } : { detail: true };
    const readOne = async (name5) => {
      let record;
      try {
        record = await this.runActivityTask(() => this.lfs.sandbox.get(name5, callOpts), signal);
      } catch (error) {
        if (signal?.aborted || error?.code === "Cancelled") throw error;
        return { name: name5, workspaces: null, error: refusalOf3(error) };
      }
      if (signal?.aborted) throw cancelledActivity();
      const state = typeof record?.state === "string" ? record.state : null;
      if (!Array.isArray(record?.workspaces)) {
        return { name: name5, state, workspaces: null };
      }
      const isRunning = state === "ready";
      const named = record.workspaces.some((w) => !(typeof w?.project === "string" && w.project)) ? await this.runActivityTask(() => workspaceProjects(this.lfs, name5), signal).catch(() => /* @__PURE__ */ new Map()) : /* @__PURE__ */ new Map();
      const workspaces = await Promise.all(record.workspaces.map(async (w) => {
        const handle2 = typeof w?.workspace === "string" ? w.workspace : "";
        const wsName = handle2.includes(":") ? handle2.slice(handle2.indexOf(":") + 1) : handle2;
        const running = activityRunningOf(w, (exec) => !!handle2 && !!this.background?.has(handle2, exec));
        const project = typeof w?.project === "string" && w.project || named.get(handle2) || null;
        const commit = [w?.commit, w?.base_layer].find((c) => typeof c === "string" && !!c) ?? null;
        let changes = null;
        if (isRunning && handle2 && !signal?.aborted) {
          try {
            const status = await this.runActivityTask(() => this.lfs.workspace.status(handle2, callOpts), signal);
            changes = activityChangesOf(status);
          } catch (error) {
            if (signal?.aborted || error?.code === "Cancelled") throw error;
            changes = null;
          }
        }
        return {
          name: wsName,
          ...handle2 ? { ws: handle2 } : {},
          ...project ? { project } : {},
          ...typeof w?.branch === "string" ? { branch: w.branch } : {},
          ...commit ? { commit } : {},
          running,
          changes
        };
      }));
      return { name: name5, state, workspaces };
    };
    const work = Promise.all(unique.map((name5) => readOne(name5)));
    if (!signal) return work;
    work.catch(() => {
    });
    return new Promise((resolve6, reject) => {
      const onAbort = () => reject(cancelledActivity());
      if (signal.aborted) {
        onAbort();
        return;
      }
      signal.addEventListener("abort", onAbort, { once: true });
      work.then(
        (res) => {
          signal.removeEventListener("abort", onAbort);
          resolve6(res);
        },
        (err) => {
          signal.removeEventListener("abort", onAbort);
          reject(err);
        }
      );
    });
  }
};
function safeReal2(path) {
  try {
    return realpathSync4(path);
  } catch {
    return null;
  }
}

// src/host/routes/docker-engine.ts
import { request } from "node:http";
import { execFile } from "node:child_process";
import { existsSync as existsSync9, readlinkSync as readlinkSync2 } from "node:fs";
import { homedir as homedir4 } from "node:os";
import { dirname as dirname7, isAbsolute as isAbsolute7, resolve as resolve5, join as join16 } from "node:path";
var ENGINE_WAIT_MS = 12e4;
var POLL_MS = 1e3;
var isSocketNeed = (need2) => need2.startsWith("host:/") && need2 !== "host:/dev/fuse";
function engineSocket(row) {
  if (!row || row.platform !== "docker" || row.ready || row.missing.length === 0) return null;
  if (row.socket?.state === "denied") return null;
  if (!row.missing.every(isSocketNeed)) return null;
  return row.missing[0].slice("host:".length);
}
function socketTarget(socket, deps) {
  let at = socket;
  for (let i = 0; i < 8; i++) {
    const next = deps.readlink(at);
    if (!next) break;
    at = isAbsolute7(next) ? next : resolve5(dirname7(at), next);
  }
  return at;
}
function command(name5, deps) {
  for (const dir of ["/opt/homebrew/bin", "/usr/local/bin", ...deps.path]) {
    if (!dir) continue;
    const file = join16(dir, name5);
    if (deps.exists(file)) return file;
  }
  return null;
}
function app(name5, deps) {
  for (const dir of ["/Applications", join16(deps.home, "Applications")]) {
    const bundle = join16(dir, `${name5}.app`);
    if (deps.exists(bundle)) return bundle;
  }
  return null;
}
function launcherOf(socket, deps) {
  const target = socketTarget(socket, deps);
  if (target.includes("/.colima/")) {
    const colima2 = command("colima", deps);
    const profile = /\/\.colima\/([^/]+)\//.exec(target)?.[1];
    return colima2 ? { name: "colima", command: colima2, args: ["start", ...profile && profile !== "default" ? ["--profile", profile] : []] } : null;
  }
  if (target.includes("/.orbstack/")) return app("OrbStack", deps) ? { name: "OrbStack", command: "open", args: ["-g", "-a", "OrbStack"] } : null;
  if (app("Docker", deps)) return { name: "Docker Desktop", command: "open", args: ["-g", "-a", "Docker"] };
  const colima = target.includes("/.docker/") ? null : command("colima", deps);
  return colima ? { name: "colima", command: colima, args: ["start"] } : null;
}
async function startEngine(socket, deps, report, waitMs = ENGINE_WAIT_MS) {
  if (await deps.ping(socket)) return { started: false, engine: null };
  const launcher = launcherOf(socket, deps);
  if (!launcher) {
    throw refuse(null, "Unsupported", `The Docker Engine at ${socket} does not answer, and no Docker Desktop, OrbStack or colima is installed to start it. Install Docker Desktop, or point the docker machine at another socket.`);
  }
  report({ stage: "docker-engine", state: "started", engine: launcher.name });
  const fail2 = (code, message) => {
    report({ stage: "docker-engine", state: "failed", engine: launcher.name, message });
    return refuse(null, code, message);
  };
  const started = deps.now();
  const launching = deps.run(launcher.command, launcher.args, waitMs).then(() => null, (e) => e);
  let launchError = null;
  let launched = false;
  launching.then((e) => {
    launched = true;
    launchError = e;
  });
  while (deps.now() - started < waitMs) {
    if (await deps.ping(socket)) {
      report({ stage: "docker-engine", state: "completed", engine: launcher.name });
      return { started: true, engine: launcher.name };
    }
    if (launched && launchError) {
      const detail = String(launchError?.stderr || launchError?.message || launchError).trim().split("\n").slice(-3).join(" ");
      throw fail2("Unavailable", `${launcher.name} did not start: ${detail}`);
    }
    await deps.sleep(POLL_MS);
  }
  throw fail2("Timeout", `${launcher.name} did not come up in ${Math.round(waitMs / 1e3)} s (the Docker Engine at ${socket} still does not answer).`);
}
function pingSocket(socket) {
  return new Promise((done) => {
    const req = request({ socketPath: socket, path: "/_ping", method: "GET", timeout: 2e3 }, (res) => {
      res.resume();
      done(res.statusCode === 200);
    });
    req.on("timeout", () => {
      req.destroy();
      done(false);
    });
    req.on("error", () => done(false));
    req.end();
  });
}
var realEngineDeps = () => ({
  exists: (path) => existsSync9(path),
  readlink: (path) => {
    try {
      return readlinkSync2(path);
    } catch {
      return null;
    }
  },
  run: (cmd, args, timeoutMs) => new Promise((ok, no) => {
    execFile(cmd, args, { timeout: timeoutMs, env: { ...process.env, PATH: ["/opt/homebrew/bin", "/usr/local/bin", process.env.PATH ?? ""].join(":") } }, (error, _stdout, stderr) => error ? no(Object.assign(error, { stderr })) : ok());
  }),
  ping: pingSocket,
  sleep: (ms) => new Promise((r) => setTimeout(r, ms)),
  now: () => Date.now(),
  home: homedir4(),
  path: (process.env.PATH ?? "").split(":")
});

// src/host/routes/machines.ts
var OFF = /* @__PURE__ */ new Set(["ssh", "firecracker"]);
var OFF_OPTIONS = /* @__PURE__ */ new Set(["nested", "host"]);
var VIEW_KEEP_MS = 5e3;
var list2 = (value) => Array.isArray(value) ? value : Array.isArray(value?.items) ? value.items : [];
var DIGEST2 = /^sha256:[a-f0-9]{64}$/;
var BUNDLE_NAME = "LayerFS default";
var CACHE_REF = /^layerfs-cache\//;
var PRUNE_PER_IMAGE = /* @__PURE__ */ new Set(["InUse", "NotFound", "InvalidInput"]);
var linuxArchitecture = (arch2 = process.arch) => arch2 === "x64" ? "amd64" : arch2;
var text4 = (value) => typeof value === "string" && value ? value : null;
var count4 = (value) => typeof value === "number" ? value : Array.isArray(value) ? value.length : 0;
var num4 = (value) => typeof value === "number" && Number.isFinite(value) ? value : null;
var refsOf = (value) => Array.isArray(value) ? value.filter((r) => typeof r === "string" && !!r) : [];
var isoOf = (value) => {
  if (typeof value === "string" && value && Number.isFinite(Date.parse(value))) return value;
  if (typeof value === "number" && Number.isFinite(value) && value > 0) return new Date(value < 1e12 ? value * 1e3 : value).toISOString();
  return null;
};
function staleOf(error, at) {
  const message = error instanceof Error ? error.message : typeof error?.message === "string" ? error.message : String(error);
  const code = typeof error?.code === "string" ? error.code : "Unknown";
  const fix = typeof error?.fix === "string" && error.fix ? error.fix : null;
  return { at, code: workerOfOtherBuild(error) ? "WorkerOutdated" : code, message, ...fix ? { fix } : {} };
}
var imageName = (refs) => refs.find((r) => r.endsWith(":latest")) ?? refs[0];
function readyOf(i) {
  const id = text4(i?.image);
  if (!id) return null;
  const refs = refsOf(i.refs).filter((r) => !CACHE_REF.test(r));
  const source = i.source === "bundle" || i.source === "machine" ? i.source : "imported";
  const row = {
    id,
    name: imageName(refs) ?? (source === "bundle" ? BUNDLE_NAME : id.replace(/^sha256:/, "").slice(0, 12)),
    refs,
    size: num4(i.size),
    source,
    sandboxes: num4(i.sandboxes_count) ?? count4(i.sandboxes),
    lastUsed: isoOf(i.last_used_at),
    usable: true
  };
  if (i.state === "busy") return { ...row, usable: false, state: "busy", op: opOf(i.op) };
  if (i.state === "broken") return { ...row, usable: false, state: "broken", partial: i.reason === "partial", ...text4(i.fix) ? { fix: i.fix } : {}, ...num4(i.staged_bytes) !== null ? { staged: num4(i.staged_bytes) } : {} };
  return row;
}
function dockerOf(answer) {
  const d = answer?.docker;
  if (!d || typeof d !== "object") return null;
  if (text4(d.reason)) {
    const reason = d.reason === "not_installed" ? "not-installed" : d.reason === "not_running" || d.reason === "engine_down" ? "not-running" : "error";
    return { available: false, reason, ...text4(d.message) ? { message: d.message } : {} };
  }
  const images = [];
  for (const r of Array.isArray(d.images) ? d.images : []) {
    const id = text4(r?.image);
    const refs = refsOf(r?.refs);
    if (!id) continue;
    const u = r.unusable;
    const reason = u && typeof u === "object" && typeof u.kind === "string" ? { kind: u.kind, ...text4(u.value) ? { value: u.value } : {} } : void 0;
    images.push({
      id,
      name: imageName(refs) ?? id.replace(/^sha256:/, "").slice(0, 12),
      refs,
      size: num4(r.size) ?? 0,
      architecture: text4(r.architecture) ?? "",
      os: text4(r.os) ?? "",
      need: num4(r.needed_bytes) ?? 0,
      fits: r.fits !== false,
      usable: r.usable !== false,
      ...reason ? { reason } : {}
    });
  }
  return { available: true, images };
}
var isoMs = (value) => {
  if (typeof value !== "string") return null;
  const at = Date.parse(value);
  return Number.isFinite(at) ? at : null;
};
var probeOlderThan = (got, record) => {
  const probed = isoMs(got?.observed_at), saw = isoMs(record?.observed_at);
  return probed !== null && saw !== null && probed < saw;
};
var livenessAt = (probe) => {
  const seen = isoMs(probe?.got?.observed_at);
  if (seen !== null) return new Date(seen).toISOString();
  return probe?.at ? new Date(probe.at).toISOString() : null;
};
function machineLive(name5, got, error) {
  const live = got?.live && typeof got.live === "object" ? got.live : null;
  const totalDisk = num4(live?.disk_total_bytes);
  return {
    name: name5,
    freeDisk: num4(live?.disk_free_bytes),
    ...totalDisk != null ? { totalDisk } : {},
    toolVersion: text4(live?.tool_version),
    worker: live?.worker && typeof live.worker === "object" ? { protocol: live.worker.protocol == null ? null : String(live.worker.protocol), bundle: text4(live.worker.bundle) } : null,
    ...error ? { error: { code: typeof error?.code === "string" ? error.code : "Unknown", message: String(error?.message ?? error), ...fixOf(error) } } : {}
  };
}
var platformOf = (p) => ({
  platform: String(p.platform),
  how: String(p.how ?? ""),
  backend: text4(p.backend),
  route: text4(p.route),
  sqlite: text4(p.sqlite),
  postgresql: { store_calls: String(p.postgresql?.store_calls ?? ""), sandbox: p.postgresql?.sandbox === true, reason: text4(p.postgresql?.reason) },
  ready: p.ready === true,
  missing: list2(p.missing).map(String),
  version: text4(p.version),
  options: list2(p.options).map((o) => ({ option: String(o.option), kind: String(o.kind), ...o.default !== void 0 && o.default !== null ? { default: o.default } : {} })),
  description: String(p.description ?? ""),
  // docker's socket and the ones it could use
  ...p.socket && typeof p.socket === "object" ? { socket: { path: text4(p.socket.path), source: text4(p.socket.source), state: text4(p.socket.state) } } : {},
  ...Array.isArray(p.candidates) ? { candidates: p.candidates.map((c) => ({ path: text4(c?.path), source: text4(c?.source), ...text4(c?.host) ? { host: text4(c.host) } : {}, ...c?.usable === false ? { usable: false } : {} })) } : {}
});
function storeOf(s) {
  const machine = text4(s.machine);
  if (!machine || s.engine === "postgresql") return null;
  const names = Array.isArray(s.projects) ? s.projects.map(String) : [];
  return { name: String(s.store), machine, projects: num4(s.projects_count) ?? names.length, names, size: null, state: text4(s.state) ?? "ready", op: opOf(s.op), ...companionsOf(s) };
}
function pgStoreOf(s) {
  if (s.engine !== "postgresql") return null;
  const names = Array.isArray(s.projects) ? s.projects.map(String) : [];
  const attached = attachedOf(s).map((c) => ({ machine: c.machine, reached: c.reached }));
  return { name: String(s.store), projects: num4(s.projects_count) ?? names.length, names, state: text4(s.state) ?? "ready", op: opOf(s.op), ...companionsOf(s), attached };
}
function reconcileSandboxes(m, listed) {
  const complete = m.sandboxesCount == null || m.sandboxesCount === m.sandboxes.length;
  if (!complete) return m;
  const kept2 = m.sandboxes.filter((b) => listed.has(b));
  return kept2.length === m.sandboxes.length ? m : { ...m, sandboxes: kept2, sandboxesCount: kept2.length };
}
function sandboxOf(b, named) {
  const name5 = String(b.sandbox ?? b.name);
  const workspaces = Array.isArray(b.workspaces) ? b.workspaces : null;
  const branches = workspaces ? [...new Set(workspaces.map((w) => text4(w?.branch)).filter((x) => x !== null))].sort() : null;
  const stores = Array.isArray(b.stores) ? [...new Set(b.stores.filter((x) => typeof x === "string" && !!x))].sort() : [];
  const projects = /* @__PURE__ */ new Set();
  if (named) {
    for (const [ws, project] of named) if (ws.startsWith(`${name5}:`)) projects.add(project);
  }
  const mountOf2 = (ws, branch, project) => ({ ws, name: ws.slice(ws.indexOf(":") + 1), branch, project: project ?? named?.get(ws) ?? null });
  const mounts = workspaces ? workspaces.filter((w) => typeof w?.workspace === "string").map((w) => mountOf2(w.workspace, text4(w.branch), text4(w.project))) : named && [...named.keys()].some((ws) => ws.startsWith(`${name5}:`)) ? [...named.keys()].filter((ws) => ws.startsWith(`${name5}:`)).sort().map((ws) => mountOf2(ws, null, null)) : null;
  return {
    // the host environment (host mode) is the host machine's; a plain list row names no machine
    name: name5,
    machine: text4(b.machine) ?? (name5 === HOST_ENVIRONMENT ? HOST_MACHINE : null),
    project: text4(b.project),
    stores,
    projects: [...projects].sort(),
    ...name5 === HOST_ENVIRONMENT ? { builtin: true } : {},
    workspaces: workspaces ? workspaces.length : null,
    branches,
    mounts,
    state: text4(b.state) ?? "ready",
    op: opOf(b.op),
    ...companionsOf(b),
    image: text4(b.image),
    platform: text4(b.platform),
    ...legacySandbox(b) ? { legacy: true } : {}
  };
}
var SPACE_KEEP_MS = 6e4;
var noCall = (call, what) => Object.assign(refuse(501, "Unsupported", `The pinned LayerFS CLI cannot read ${what} (it has no ${call}).`), { detail: { need: call } });
function pick(body, keys) {
  const out = {};
  for (const key of keys) if (body[key] !== void 0 && body[key] !== null && body[key] !== "") out[key] = body[key];
  return out;
}
var Machines = class {
  /**
   * @param host - the route dependencies.
   * @param place - puts a Store on a machine as a job in Storage's table (push, pull, or pull then push).
   * @param options.clock - the sampler's clock (tests); the real one when absent.
   */
  constructor(host, place = null, options = {}) {
    this.host = host;
    this.place = place;
    this.metrics = new MetricsSampler({
      list: async () => {
        return list2((await this.lfs.machine.list({ detail: true })).items).map((m) => ({
          name: String(m?.machine ?? ""),
          state: text4(m?.state) ?? "ready",
          readable: !unreadableRecord({ state: m?.state, reason: m?.reason, platform: m?.platform })
        }));
      },
      // the abort signal is an SDK-side option of monitoring reads (cli.ts), never a CLI flag
      stats: (name5, signal) => {
        const stats = { signal, detail: true };
        return this.lfs.machine.stats(name5, stats);
      },
      // the only read that notices a Docker machine died: sampled in the machine's turns, never waited on by a page read
      probe: (name5) => this.probeNow(name5),
      offered: async () => (await cliFeatures(this.host)).inspect.machineStats,
      ...options.clock ? { clock: options.clock } : {}
    });
  }
  host;
  place;
  lastView = null;
  /** The MachinesView read in flight, shared by concurrent GETs; `changed()` (any write) makes later GETs read anew. */
  viewing = null;
  generation = 0;
  /** When `lastView` was read, and in which generation: within VIEW_KEEP_MS of the same generation it answers again without a call. */
  lastViewAt = null;
  platformAnswer = null;
  platformRead = null;
  /** Each machine's last live probe (the sampler's, or a fresh read's): the view's last known liveness, never waited on for a plain read. */
  lastProbe = /* @__PURE__ */ new Map();
  /** A live probe under way, by machine: the sampler and a fresh read share it. */
  probing = /* @__PURE__ */ new Map();
  get lfs() {
    return this.host.lfs();
  }
  /** The pinned CLI's version, commit and the optional features its call table has. */
  async identity() {
    try {
      const d = await this.host.discover();
      return { version: d.identity?.version ?? null, commit: d.identity?.commit ?? null, features: featuresOf(d) };
    } catch {
      return { version: null, commit: null, features: featuresOf(null) };
    }
  }
  /**
   * The build dsh's CLI starts a worker from (the view's `build`): its commit
   * and the sealed hash of the Linux bundle beside it (bundle.json `hash`,
   * read from the file, kept by its size and time), which LayerFS's worker
   * hello names as `bundle`. A machine whose worker is of another build
   * shows both builds; Start with this build's confirm names this one.
   */
  cliBuild(commit) {
    return { commit, bundle: sealedHash(this.host.bundle?.() ?? null) };
  }
  /** A write somewhere (the router calls this on every non-GET): the next view() reads anew. */
  changed() {
    this.generation++;
  }
  /**
   * The metrics sampler (metrics.ts, layerfs-project#182 D1, #B4): one
   * `machine.stats` and one live probe at a time across the machines, each
   * once per 15 s, kept as an hour of history in memory. Started by the routes
   * plugin (index.ts) for as long as dsh runs; `GET /api/metrics` and the
   * stats route answer from it without a LayerFS call, and the machines view
   * answers its liveness from the probes it took.
   */
  metrics;
  /**
   * One machine's live probe, shared while it runs: its answer, or its
   * refusal, is the view's last known liveness from then on. The sampler
   * calls it on its turns; only `fresh=1` awaits it on a read.
   */
  probeNow(name5, fresh = false) {
    const running = this.probing.get(name5);
    if (running && !fresh) return running;
    let asked = Date.now();
    const ask = () => {
      asked = Date.now();
      return this.lfs.machine.get(name5, { detail: true, with: ["live"], ...fresh ? { timeout_ms: PROBE_TIMEOUT_MS } : {} });
    };
    const stale = () => (this.wrote.get(name5) ?? -Infinity) >= asked;
    const run = (running ? running.then(ask) : ask()).then(
      (got) => {
        if (!stale()) this.probed(name5, { at: Date.now(), got });
      },
      (error) => {
        if (!stale()) this.probed(name5, { at: Date.now(), error });
      }
    ).finally(() => {
      if (this.probing.get(name5) === run) this.probing.delete(name5);
    });
    this.probing.set(name5, run);
    return run;
  }
  /**
   * Record a probe. One whose word differs from what the view shows (the last
   * probe's, else the kept view's state) makes the next read build anew and
   * tells the pages (`machine-progress`, kind `probe`), so a machine that died
   * does not read ready from the kept view until the next poll.
   */
  probed(name5, probe) {
    const word3 = (p) => p.got ? `state:${text4(p.got.state) ?? ""}` : `error:${p.error?.code ?? "Unknown"}`;
    const before = this.lastProbe.get(name5);
    const shown = Array.isArray(this.lastView?.machines) ? this.lastView.machines.find((m) => m?.name === name5) : void 0;
    const was = before ? word3(before) : shown ? `state:${shown.state ?? ""}` : void 0;
    this.lastProbe.set(name5, probe);
    if (was === void 0 || was === word3(probe)) return;
    this.changed();
    this.host.emit("machine-progress", { type: "machine-progress", name: name5, kind: "probe", progress: { stage: "probe", state: text4(probe.got?.state) ?? null } });
  }
  /** The view with each Sandbox's `live` and each ready machine's observed disk totals/free fallback from cached stats/space. */
  withLive(answer) {
    if (!answer || typeof answer !== "object") return answer;
    const nextSandboxes = Array.isArray(answer.sandboxes) ? answer.sandboxes.map((b) => ({ ...b, ...this.metrics.liveOf(b.name) })) : answer.sandboxes;
    const states = new Map(
      Array.isArray(answer.machines) ? answer.machines.map((m) => [String(m?.name ?? ""), String(m?.state ?? "")]) : []
    );
    const nextLive = answer.live && typeof answer.live === "object" ? Object.fromEntries(Object.entries(answer.live).map(([name5, entry]) => {
      if (states.get(name5) !== "ready") return [name5, entry];
      const e = entry ?? {};
      const spaceDisk = this.spaceKept.get(name5)?.space?.disk;
      const res = this.metrics.machine(name5)?.latest?.stats?.resources;
      const totalDisk = e.totalDisk ?? spaceDisk?.total ?? res?.diskTotal ?? null;
      const freeDisk = e.freeDisk ?? spaceDisk?.free ?? res?.diskFree ?? null;
      if (totalDisk === (e.totalDisk ?? null) && freeDisk === e.freeDisk) return [name5, entry];
      return [name5, { ...e, ...totalDisk != null ? { totalDisk } : {}, freeDisk }];
    })) : answer.live;
    return { ...answer, sandboxes: nextSandboxes, live: nextLive };
  }
  /**
   * MachinesView: concurrent GETs (the sidebar, the machines store, a dialog)
   * share one read. `fresh`: probe every readable machine now (the page's
   * Refresh and Check again, the user's explicit ask) and the platforms
   * again, not within their caches; a plain read never waits on a probe and
   * answers from the sampler's last answer.
   */
  async view(fresh = false) {
    if (fresh) {
      this.platformAnswer = null;
      this.generation++;
    }
    const kept2 = this.lastViewAt;
    if (kept2 && kept2.generation === this.generation && Date.now() - kept2.at < VIEW_KEEP_MS && this.lastView) return this.withLive(this.lastView);
    if (this.viewing && this.viewing.generation === this.generation) return this.withLive(await this.viewing.promise);
    const generation = this.generation;
    const promise = this.readView(fresh).finally(() => {
      if (this.viewing?.promise === promise) this.viewing = null;
    });
    this.viewing = { promise, generation };
    const answer = await promise;
    this.lastViewAt = { at: Date.now(), generation };
    return this.withLive(answer);
  }
  async readView(fresh = false) {
    const lfs = this.lfs;
    const rows = list2((await lfs.machine.list({ detail: true })).items);
    const readErrors = {};
    const failed = (name5) => (e) => {
      readErrors[name5] = { error: { code: e?.code ?? "Unknown", message: e?.message ?? String(e), ...fixOf(e) }, at: Date.now() };
      return [];
    };
    let host = null;
    const { version: version2, commit, features } = await this.identity();
    const readable = (m) => !unreadableRecord({ state: m?.state, reason: m?.reason, platform: m?.platform });
    const probing = fresh ? Promise.all(rows.filter(readable).map((m) => this.probeNow(String(m.machine), true))) : Promise.resolve();
    const listSandboxes = (p) => lfs.sandbox.list({ ...p, detail: true });
    const [platforms, listedStores, sandboxes] = await Promise.all([
      this.platforms().then((p) => {
        host = p.host || null;
        return p.platforms;
      }, failed("platforms")),
      lfs.store.list({ detail: true }).then((a) => list2(a?.items), failed("stores")),
      // records only: a row's Workspaces where the home keeps them
      pages(listSandboxes).then(async (rows2) => {
        const named = rows2.some((r) => Array.isArray(r?.workspaces) && r.workspaces.length > 0 || r?.workspaces_not_listed === true) ? await workspaceProjects(lfs) : null;
        return rows2.map((r) => sandboxOf(r, named));
      }, failed("sandboxes"))
    ]);
    await probing;
    const probed = /* @__PURE__ */ new Map();
    for (const m of rows) {
      const name5 = String(m.machine);
      const probe = this.lastProbe.get(name5);
      if (probe) probed.set(name5, probe);
    }
    const names = new Set(rows.map((m) => String(m.machine)));
    for (const name5 of [...this.lastProbe.keys()]) if (!names.has(name5)) this.lastProbe.delete(name5);
    const machines = rows.map((m) => {
      const probe = probed.get(String(m.machine));
      if (probe?.got && probeOlderThan(probe.got, m)) {
        probed.delete(String(m.machine));
        return machineOf(m);
      }
      const merged = machineOf(probedRecord(m, probe?.got));
      const at = livenessAt(probe);
      return at ? { ...merged, observedAt: at } : merged;
    });
    const live = Object.fromEntries(rows.filter(readable).map((m) => {
      const name5 = String(m.machine), probe = probed.get(name5);
      return [name5, machineLive(name5, probe?.got, probe?.error)];
    }));
    const listedNames = readErrors.sandboxes ? null : new Set(sandboxes.map((b) => String(b.name)));
    const reconciled = listedNames ? machines.map((m) => reconcileSandboxes(m, listedNames)) : machines;
    machines.splice(0, machines.length, ...reconciled);
    const stores = listedStores.map(storeOf).filter(Boolean);
    const postgresql = listedStores.map(pgStoreOf).filter(Boolean);
    const answer = { available: true, readErrors, layerfs: version2, build: this.cliBuild(commit), features, computer: computer(host), machines, platforms, stores, postgresql, sandboxes, live };
    for (const [part, fields2] of Object.entries({ stores: ["stores", "postgresql"], sandboxes: ["sandboxes"], platforms: ["platforms"] })) {
      if (readErrors[part] && this.lastView) for (const field of fields2) answer[field] = this.lastView[field];
    }
    this.lastView = answer;
    return answer;
  }
  /** `home get --with platforms`: each platform on this host but the ones turned off; starts nothing (PlatformsView). */
  async platforms() {
    const now = Date.now();
    if (this.platformAnswer && now - this.platformAnswer.at < 3e4) return this.platformAnswer.value;
    if (this.platformRead) return this.platformRead;
    this.platformRead = this.readPlatforms().then((value) => {
      this.platformAnswer = { at: Date.now(), value };
      return value;
    }).finally(() => {
      this.platformRead = null;
    });
    return this.platformRead;
  }
  async readPlatforms() {
    const answer = (await this.lfs.home.get({ detail: true, with: ["platforms"] }))?.platforms ?? {};
    const rows = list2(answer.items).map(platformOf).filter((p) => !OFF.has(p.platform));
    return { host: String(answer.host ?? ""), platforms: rows.map((p) => ({ ...p, options: p.options.filter((o) => !OFF_OPTIONS.has(o.option)) })) };
  }
  /**
   * `machine get <m> --detail --with live`, with the machine's own broken
   * record state kept over it ({@link probedRecord}). The record is read now
   * (`machine get <m> --detail`, beside the live read), never taken from the
   * last listing: a record fixed outside the page since then must not read
   * broken again (RV4 NOTE 5). A record read that fails leaves the live answer.
   */
  async inspect(name5) {
    const [record, got] = await Promise.all([
      this.lfs.machine.get(name5, { detail: true }).then((r) => r && typeof r === "object" ? r : null, () => null),
      this.lfs.machine.get(name5, { detail: true, with: ["live"] })
    ]);
    return { ...probedRecord(record, got), observedAt: Date.now() };
  }
  /** The monitoring reads' shared state: one read per key, last good answers, page requests that can be cancelled. */
  reads = new InspectReads();
  /**
   * `GET /api/machines/:id/log?before=&limit=&rid=`: the machine's worker log
   * (`machine log`), its last lines without `before`. A 2.0 log pages
   * backwards only (`next_cursor` is `before`): a page that follows it reads
   * the tail again, so a forward `cursor` is refused here. Its own read:
   * never part of the machines view. A refusal (a stopped machine
   * `Unavailable`, a machine without a worker `Unsupported`, a replaced log's
   * cursor `InvalidInput`, a full inspect lane `Busy`, no answer in time
   * `Timeout`) is answered as `stale` with the last good tail, not as an
   * error. 501 while the pinned CLI has no machine.log (the page hides the tab).
   */
  async machineLog(name5, query, outer) {
    if (!name5) throw refuse(400, "InvalidInput", "name the machine");
    if (!(await cliFeatures(this.host)).inspect.machineLog) throw noCall("machine.log", "a machine's worker log");
    if (query.get("cursor")) throw refuse(400, "InvalidInput", "A machine's log pages backwards only: read its tail again, or earlier lines with before.");
    const lfs = this.lfs;
    const request2 = this.reads.request(query.get("rid"), outer);
    try {
      return await this.reads.log(`machine:${name5}`, logQuery(query), (o) => lfs.machine.log(name5, { ...o.before ? { cursor: o.before } : {}, ...o.limit ? { limit: o.limit } : {}, signal: o.signal, detail: true }), request2.signal);
    } finally {
      request2.done();
    }
  }
  /**
   * `GET /api/sandboxes/:name/log?before=&limit=&rid=`: the Sandbox's
   * daemon log (`sandbox log`), as {@link machineLog}. It never waits on
   * sandbox.get and never dials the daemon; a lost or unresolved Sandbox's
   * refusal is answered as `stale`.
   */
  async sandboxLog(name5, query, outer) {
    if (!name5) throw refuse(400, "InvalidInput", "name the Sandbox");
    if (!(await cliFeatures(this.host)).inspect.sandboxLog) throw noCall("sandbox.log", "a Sandbox's daemon log");
    if (query.get("cursor")) throw refuse(400, "InvalidInput", "A Sandbox's log pages backwards only: read its tail again, or earlier lines with before.");
    const lfs = this.lfs;
    const request2 = this.reads.request(query.get("rid"), outer);
    try {
      return await this.reads.log(`sandbox:${name5}`, logQuery(query), (o) => lfs.sandbox.log(name5, { ...o.before ? { cursor: o.before } : {}, ...o.limit ? { limit: o.limit } : {}, signal: o.signal, detail: true }), request2.signal);
    } finally {
      request2.done();
    }
  }
  /**
   * `GET /api/machines/:id/files?path=&depth=&cursor=&limit=&offset=&length=&rid=`:
   * the machine's files (machine.files). Without a path, its roots: LayerFS's
   * own folders by role, then `/` where the machine has that view. With one, a
   * folder page (by `cursor`) or a file window (by `offset`). Its own read, as
   * {@link machineLog}: a refusal (`Unavailable`, `InvalidInput`, `Busy`,
   * `Unsupported`, `Timeout`) is answered inside the view (`stale` on a kept
   * folder page, else `refused`), not as an error. 501 while the pinned CLI
   * has no machine.files (the page hides the tab).
   */
  async machineFiles(name5, query, outer) {
    if (!name5) throw refuse(400, "InvalidInput", "name the machine");
    if (!(await cliFeatures(this.host)).inspect.machineFiles) throw noCall("machine.files", "a machine's files");
    const lfs = this.lfs;
    const request2 = this.reads.request(query.get("rid"), outer);
    const call = (path, { offset, length, ...o }) => lfs.machine.files(name5, path, { ...o, ...offset != null ? { byte_offset: offset } : {}, ...length != null ? { byte_length: length } : {}, detail: true });
    try {
      return await this.reads.files(`machine:${name5}`, filesQuery(query), call, request2.signal);
    } finally {
      request2.done();
    }
  }
  /**
   * `GET /api/sandboxes/:name/files?…`: the Sandbox's files (sandbox.files),
   * as {@link machineFiles}. Without a path, its roots: one per Workspace,
   * its home and its log, then `/` where its commands' root can be read. It
   * never waits on sandbox.get and never dials the daemon.
   */
  async sandboxFiles(name5, query, outer) {
    if (!name5) throw refuse(400, "InvalidInput", "name the Sandbox");
    if (!(await cliFeatures(this.host)).inspect.files) throw noCall("sandbox.files", "a Sandbox's files");
    const lfs = this.lfs;
    const request2 = this.reads.request(query.get("rid"), outer);
    const call = (path, { offset, length, ...o }) => lfs.sandbox.files(name5, path, { ...o, ...offset != null ? { byte_offset: offset } : {}, ...length != null ? { byte_length: length } : {}, detail: true });
    try {
      return await this.reads.files(`sandbox:${name5}`, filesQuery(query), call, request2.signal);
    } finally {
      request2.done();
    }
  }
  /**
   * `GET /api/machines/:id/stats`: what the machine has and uses now
   * (machine.stats, layerfs-project#164), as the metrics sampler last read it
   * (#182 D1): no LayerFS call. When the sampler's newest point is a gap (a
   * refusal, or a machine that is not running), it is answered as `stale`
   * with the last good values (none: `stats: null`). 501 while the pinned CLI
   * has no machine.stats.
   */
  async machineStats(name5) {
    if (!name5) throw refuse(400, "InvalidInput", "name the machine");
    if (!(await cliFeatures(this.host)).inspect.machineStats) throw noCall("machine.stats", "a machine's observed resources");
    const now = Date.now();
    const kept2 = this.metrics.machine(name5);
    const at = kept2?.latest?.at ?? null, stats = kept2?.latest?.stats ?? null;
    const last = kept2?.last;
    if (last && !last.values) {
      const code = last.code ?? "Unknown";
      return { machine: name5, readAt: now, at, stats, stale: { at, code: code === STOPPED ? "Unavailable" : code, message: last.message ?? (code === STOPPED ? "The machine is not running; it is not asked." : code) } };
    }
    return { machine: name5, readAt: now, at, stats, stale: false };
  }
  /** Each machine's last good `machine stats --with space` answer and when it was read (this host's clock). */
  spaceKept = /* @__PURE__ */ new Map();
  /** Each machine's last `machine stats --with space` attempt, good or refused: one read per {@link SPACE_KEEP_MS} unless asked `fresh`. */
  spaceTried = /* @__PURE__ */ new Map();
  /**
   * `GET /api/machines/:id/space?fresh=1`: where the machine's data disk goes
   * (`machine stats --with space`): LayerFS's parts, each Sandbox's run folder and what the
   * disk holds that is not LayerFS's. One bounded walk where the machine's
   * data is, so it is read at most once per {@link SPACE_KEEP_MS} per machine
   * (concurrent callers share one read) unless `fresh=1` (the page's Refresh).
   * A refusal (a stopped machine `Unavailable`, an older worker
   * `InvalidInput`, a full lane `Busy`) is answered as `stale` with the last
   * good answer. 501 while the pinned CLI's machine.stats has no `--with space`.
   */
  async machineSpace(name5, query = new URLSearchParams()) {
    if (!name5) throw refuse(400, "InvalidInput", "name the machine");
    if (!(await cliFeatures(this.host)).machineSpace) throw noCall("machine.stats --with space", "where a machine's disk goes");
    const tried = this.spaceTried.get(name5);
    const answer = () => {
      const kept2 = this.spaceKept.get(name5);
      const last = this.spaceTried.get(name5);
      return { machine: name5, readAt: Date.now(), at: kept2?.at ?? null, space: kept2?.space ?? null, stale: last?.stale ?? false };
    };
    if (tried && query.get("fresh") !== "1" && Date.now() - tried.at < SPACE_KEEP_MS) return answer();
    const lfs = this.lfs;
    try {
      const raw = await this.reads.read(`space:${name5}`, (signal) => {
        const options = { signal, detail: true, with: ["space"] };
        return lfs.machine.stats(name5, options);
      });
      const at = Date.now();
      this.spaceKept.set(name5, { at, space: spaceAnswer(raw) });
      this.spaceTried.set(name5, { at, stale: false });
    } catch (error) {
      this.spaceTried.set(name5, { at: Date.now(), stale: refusalOf2(error, this.spaceKept.get(name5)?.at ?? null) });
    }
    return answer();
  }
  /** Current machine state from the kept view when fresh, else from `machine list --detail` (records only). */
  async machineStateOf(name5) {
    const kept2 = this.lastViewAt;
    if (kept2 && kept2.generation === this.generation && Date.now() - kept2.at < VIEW_KEEP_MS && Array.isArray(this.lastView?.machines)) {
      const known3 = this.lastView.machines.find((m) => m.name === name5);
      if (known3) return text4(known3.state) ?? "unknown";
    }
    const rows = list2((await this.lfs.machine.list({ detail: true })).items);
    const row = rows.find((m) => String(m?.machine ?? "") === name5);
    return row ? text4(row.state) ?? "ready" : null;
  }
  /**
   * `GET /api/machines/:id/sandbox-space?fresh=1`: each Sandbox's `bytes` and
   * `overlays` on `name`, reusing {@link machineSpace} and its
   * {@link SPACE_KEEP_MS} cache. Stopped or non-ready machines are never asked
   * and answer `{ machine, unread }` instead of zeros.
   */
  async sandboxSpace(name5, query = new URLSearchParams()) {
    if (!name5) throw refuse(400, "InvalidInput", "name the machine");
    if (!(await cliFeatures(this.host)).machineSpace) throw noCall("machine.stats --with space", "where a machine's disk goes");
    const state = await this.machineStateOf(name5);
    if (state === null) throw refuse(404, "NotFound", `No machine named ${name5}`);
    if (state !== "ready") return { machine: name5, unread: state === "stopped" ? "machine_stopped" : `machine_${state}` };
    const view = await this.machineSpace(name5, query);
    if (!view.space) {
      const code = view.stale ? view.stale.code : "Unknown";
      const unread = code === "Unavailable" ? "unavailable" : code === "Busy" ? "busy" : code === "Timeout" ? "timeout" : code.replace(/([a-z])([A-Z])/g, "$1_$2").toLowerCase();
      return { machine: name5, unread, ...view.stale ? { stale: view.stale } : {} };
    }
    return {
      machine: name5,
      observedAt: view.space.observedAt ?? view.at,
      ...view.stale ? { stale: view.stale } : {},
      sandboxes: view.space.sandboxes.map((s) => ({
        name: s.name,
        bytes: s.bytes,
        overlays: s.overlays,
        ...s.reason ? { reason: s.reason } : {}
      }))
    };
  }
  /**
   * `GET /api/machines/:id/sandbox-images` (docs/specs/sandbox-images.md
   * §4.1). Never starts a machine or pulls an image. At Stage 0 (the pinned
   * CLI has no machine.images) the ready rows come from the archive a Sandbox
   * on the machine would run, read on this host ({@link archiveRows}), so a
   * stopped machine answers too; `docker` is null and `free` unknown.
   * Default (D7 at Stage 0): the record's digest, else the archive's only
   * image, else the first usable row.
   */
  async sandboxImages(name5) {
    if (!name5) throw refuse(null, "InvalidInput", "name the machine");
    const lfs = this.lfs;
    let record = null;
    try {
      record = await lfs.machine.get(name5, { detail: true });
    } catch (error) {
      if (error?.code === "NotFound") throw error;
    }
    const state = text4(record?.state);
    const platform2 = text4(record?.platform) ?? (name5 === "docker" ? name5 : isHostName(name5) ? "host" : null);
    const stage = (await cliFeatures(this.host)).imageStage;
    const base = { machine: name5, platform: platform2, state: state ?? "unknown", stage: 0, free: null, docker: null, observedAt: Date.now() };
    if (platform2 === "host" && process.platform !== "linux") return { ...base, stage, mode: "host", architecture: null, default: null, stale: false, ready: [] };
    if (stage === 1) return this.stage1Images(name5, base);
    const architecture = linuxArchitecture();
    const own2 = platform2 === "docker" ? null : text4(record?.image);
    const pinned = own2 && DIGEST2.test(own2) ? own2 : null;
    let rows;
    try {
      rows = this.archiveRows(record, platform2, architecture);
    } catch (error) {
      const kept2 = this.keptImages.get(name5);
      const stale = staleOf(error, kept2?.at ?? Date.now());
      const ready = kept2?.ready ?? [];
      return { ...base, mode: "images", architecture, default: defaultOf(ready, pinned), stale, ready };
    }
    if (rows.length) {
      const counts = await this.sandboxCounts(name5);
      rows = rows.map((r) => ({ ...r, sandboxes: counts.get(r.id) ?? 0 }));
    }
    this.keptImages.set(name5, { at: base.observedAt, ready: rows });
    return { ...base, mode: "images", architecture, default: defaultOf(rows, pinned), stale: false, ready: rows };
  }
  /** The last good answer per machine (memory only): a later failed read answers it as `stale`. */
  keptImages = /* @__PURE__ */ new Map();
  /**
   * Stage 1 (§4.1): one machine.images read (a kept read, 5 s) answers it
   * all: `images` are the ready rows, `free` the data disk, `default`, and
   * `docker` + `available` the "From Docker" group, which LayerFS lists,
   * dedupes and sizes itself. The plugin never reads Docker. A machine that
   * cannot answer (stopped: `Unavailable`) answers the last good answer kept
   * for it, marked `stale`, or none.
   */
  async stage1Images(name5, base) {
    let ready;
    let free;
    let own2;
    let docker;
    let architecture = linuxArchitecture();
    let stale = false;
    try {
      const answer = await this.lfs.machine.images(name5, { detail: true, with: ["docker"] });
      if (answer?.mode === "host") return { ...base, stage: 1, free: null, docker: null, mode: "host", architecture: null, default: null, stale: false, ready: [] };
      const items = Array.isArray(answer?.items) ? answer.items : [];
      ready = items.map(readyOf).filter((r) => !!r);
      free = num4(answer?.disk_free_bytes);
      own2 = text4(items.find((i) => i?.default === true)?.image);
      docker = dockerOf(answer);
      architecture = text4(answer?.architecture) ?? architecture;
      this.keptImages.set(name5, { at: base.observedAt, ready, free, default: own2, docker });
    } catch (error) {
      if (error?.code === "NotFound") throw error;
      const kept2 = this.keptImages.get(name5);
      stale = staleOf(error, kept2?.at ?? base.observedAt);
      ready = kept2?.ready ?? [];
      free = kept2?.free ?? null;
      own2 = kept2?.default ?? null;
      docker = kept2?.docker ?? null;
    }
    return { ...base, stage: 1, mode: "images", architecture, free, default: defaultOf(ready, own2), stale, ready, docker };
  }
  /**
   * The Stage-1 disk precheck of a create (§4.1, D8): `{ need, free }` when
   * `image` is a Docker image that is not ready on `machine` and its copy
   * does not fit in the machine's free space; null when it fits, is ready,
   * or anything is unknown (LayerFS's own Capacity refusal is the real answer).
   */
  async spaceFor(machine, image) {
    try {
      const view = await this.sandboxImages(machine);
      if (view.stage !== 1 || view.stale || view.free == null) return null;
      if (view.ready.some((r) => r.id === image || r.refs.includes(image))) return null;
      const row = view.docker?.available ? view.docker.images.find((r) => r.id === image || r.refs.includes(image)) : void 0;
      return row && row.need > view.free ? { need: row.need, free: view.free } : null;
    } catch {
      return null;
    }
  }
  /** Sandboxes on `machine` per recorded image id (`sandbox list --machine --detail`: `machine` and `image` are long-only; 0 each when it cannot be read). */
  async sandboxCounts(machine) {
    const counts = /* @__PURE__ */ new Map();
    try {
      for (const b of (await pages((p) => this.lfs.sandbox.list({ machine, ...p, detail: true }))).map((r) => sandboxOf(r))) {
        if (b.machine === machine && b.image) counts.set(b.image, (counts.get(b.image) ?? 0) + 1);
      }
    } catch {
    }
    return counts;
  }
  /**
   * The Stage-0 ready rows: the images of the archive LayerFS picks a
   * Sandbox's root from (layerfs-sandbox `deploy::choose`) — the machine's
   * own archive (`image_archive`, or an `image` path; never on docker), else
   * the pinned Linux bundle's `sandbox-image.tar`. Read through the archive
   * memo (path, size, mtime), so no GET parses a tar again. An image the
   * archive shows LayerFS cannot run is `usable: false` with the reason.
   * Throws when the archive cannot be read; no archive at all is no rows.
   */
  archiveRows(record, platform2, architecture) {
    const own2 = platform2 === "docker" ? null : text4(record?.image);
    const mine = platform2 === "docker" ? null : text4(record?.image_archive) ?? (own2?.startsWith("/") ? own2 : null);
    const bundle = this.host.bundle?.() ?? null;
    const archive = mine ?? (bundle ? join17(bundle, "sandbox-image.tar") : null);
    if (!archive) return [];
    const source = mine ? "machine" : "bundle";
    return readArchive(archive).map((i) => {
      const reason = i.os && i.os !== "linux" ? { kind: "os", value: i.os } : i.architecture && i.architecture !== architecture ? { kind: "arch", value: i.architecture } : i.problem ? { kind: i.problem } : void 0;
      return {
        id: i.digest,
        name: imageName(i.tags) ?? (source === "bundle" ? BUNDLE_NAME : i.digest.slice(7, 19)),
        refs: i.tags,
        size: i.size,
        source,
        sandboxes: 0,
        lastUsed: null,
        usable: !reason,
        ...reason ? { reason } : {}
      };
    });
  }
  /**
   * `POST /api/machines/:id/prune-images { images?: id[], unused?: boolean }`
   * (§4.1): `machine prune` once per id, or once with `--unused`, in the long
   * form (`removed`, `freed_bytes`). An image LayerFS keeps (InUse, gone) is
   * listed in `refused`, not an error of the request. 501 while the pinned
   * CLI has no machine.prune. With a `call` id the page can Stop it
   * (host-calls.ts, §3B): per image between images (no further call starts,
   * the running one finishes; the answer says `stopped` and lists the images
   * `untried`), progress images done of images chosen; `--unused` only while
   * it waits its turn.
   */
  async pruneImages(name5, body) {
    if (!name5) throw refuse(null, "InvalidInput", "name the machine");
    if (!(await cliFeatures(this.host)).imagePrune) {
      throw Object.assign(refuse(501, "Unsupported", "The pinned LayerFS CLI cannot remove a machine's images (it has no machine.prune)."), { detail: { need: "image-prune" } });
    }
    const unused = body?.unused === true;
    const ids = [...new Set(refsOf(body?.images))];
    if (!unused && !ids.length) throw refuse(400, "InvalidInput", "Name the images to remove, or ask for the unused ones.");
    const call = callIdOf(body);
    const answer = { removed: [], freed: 0, refused: [] };
    const take = (r) => {
      for (const id of refsOf(r?.removed)) if (!answer.removed.includes(id)) answer.removed.push(id);
      answer.freed += num4(r?.freed_bytes) ?? 0;
      for (const k of Array.isArray(r?.skipped) ? r.skipped : []) if (text4(k?.image)) answer.refused.push({ id: k.image, code: "Skipped", message: text4(k.message) ?? "kept" });
    };
    const stopped = (i) => ({ ...answer, stopped: true, untried: ids.slice(i) });
    return this.calls.run(call, "machine-prune", name5, ids.length ? "between" : "queued", async (run) => {
      if (unused) {
        try {
          take(await run.call((hooks) => this.lfs.machine.prune(name5, { unused: true, detail: true, ...hooks })));
        } catch (error) {
          if (run.stopped && unstarted(error)) return stopped(0);
          throw error;
        }
      }
      for (const [i, id] of ids.entries()) {
        if (run.stopped) return stopped(i);
        run.step(i, ids.length);
        try {
          take(await run.call((hooks) => this.lfs.machine.prune(name5, id, { detail: true, ...hooks })));
        } catch (error) {
          if (run.stopped && unstarted(error)) return stopped(i);
          if (!PRUNE_PER_IMAGE.has(error?.code)) throw error;
          answer.refused.push({ id, code: error.code, message: error?.message ?? String(error), ...fixOf(error) });
        }
      }
      if (ids.length) run.step(ids.length, ids.length);
      return answer;
    });
  }
  /**
   * Machine create, start, stop and remove, and image copies, run as host jobs
   * (machine-jobs.ts, `machine-job` events). A job that ends reads the machines
   * view anew; a copy that ends drops the machine's kept images answer.
   */
  jobs = new MachineJobs((type, data) => this.host.emit(type, data), void 0, (job) => {
    if (job.kind === "load-image") this.keptImages.delete(job.name);
    this.changed();
  });
  /** Synchronous calls a page can stop while they wait (host-calls.ts, `host-call` events): prune-images and update here, Storage's connects, attaches and detaches (createGroups shares this table). */
  calls = new HostCalls((type, data) => this.host.emit(type, data));
  /**
   * `POST /api/machine-jobs { kind, name, input }` (docs/specs/progress-and-stop.md §3A):
   * checks what can be checked before anything runs (a create's platform and
   * options, a forced stop's support, a copy's image), then admits the job and
   * answers `202 { job }`. A copy of an image already being copied to the
   * machine answers that copy instead of a second one.
   */
  async admitJob(body) {
    const kind = body?.kind;
    const name5 = text4(body?.name);
    const input = body?.input && typeof body.input === "object" && !Array.isArray(body.input) ? body.input : {};
    if (!MACHINE_JOB_KINDS.includes(kind)) throw refuse(400, "InvalidInput", `kind is one of ${MACHINE_JOB_KINDS.join(", ")}`);
    if (!name5) throw refuse(400, "InvalidInput", "name the machine");
    let run;
    if (kind === "create") {
      const plan = await this.createPlan({ ...input, name: name5 });
      run = (hooks) => this.create(plan, hooks);
    } else if (kind === "start") run = input.restart === true ? (hooks) => this.restart(name5, hooks) : (hooks) => this.start(name5, hooks);
    else if (kind === "stop") {
      const force = input.force === true;
      if (force && !(await cliFeatures(this.host)).forceStop) throw refuse(501, "Unsupported", "The pinned LayerFS CLI has no forced stop (machine.stop takes no force option). Stop the machine normally, or pin a CLI that has it.");
      run = (hooks) => this.stop(name5, { force }, hooks);
    } else if (kind === "remove") {
      const held = heldOf(input);
      if (held.sandboxes.length || held.stores.length) await this.checkHeld(name5, held);
      run = (hooks) => this.removeWithHeld(name5, held, hooks);
    } else {
      const image = text4(input.image);
      if (!image || image.includes("\0")) throw refuse(400, "InvalidInput", "name the Docker image to copy (its Id or a ref)");
      if (!(await cliFeatures(this.host)).imageLoad) {
        throw Object.assign(refuse(501, "Unsupported", "The pinned LayerFS CLI cannot copy an image to a machine (it has no machine.load_image)."), { detail: { need: "image-load" } });
      }
      const running = this.jobs.running(name5, "load-image", image);
      if (running) return new Answer(202, { job: running });
      run = (hooks) => this.loadImage(name5, image, hooks);
    }
    return new Answer(202, { job: this.jobs.admit(kind, name5, input, run, { signalStop: await this.signalStop(kind, input.restart === true) }) });
  }
  /** Whether the pinned CLI stops a running job of `kind` on its first SIGTERM (every call the job makes declares it). */
  async signalStop(kind, restart = false) {
    const declared = (await cliFeatures(this.host)).signalStop;
    const calls = kind === "load-image" ? ["machine.load_image"] : restart ? ["machine.stop", "machine.start"] : [`machine.${kind}`];
    return calls.every((c) => declared.includes(c));
  }
  /**
   * `machine load-image <m> <image> --progress`: copies one image of this
   * computer's Docker (its Id or a ref) to the machine without creating a
   * Sandbox (phases inspect, lock, export, send with bytes, unpack); answers
   * whether LayerFS already had it and how many paths it left out. Never starts
   * the machine (a stopped one is refused by LayerFS).
   */
  async loadImage(name5, image, hooks) {
    const on_progress = (p) => {
      const u = createPhase(p);
      if (u && u.phase !== "start" && u.phase !== "mount") hooks.on_progress(u);
    };
    const answer = await this.lfs.machine.load_image(name5, image, { detail: true, ...cliHooks(hooks), on_progress });
    const dropped = typeof answer?.dropped_count === "number" ? answer.dropped_count : Array.isArray(answer?.dropped) ? answer.dropped.length : 0;
    return { reused: answer?.reused === true, dropped };
  }
  /**
   * `machine start <m> --progress`: a stopped machine and its worker, waited
   * for (phases bundle, image, boot, worker); a running one answers
   * `{ unchanged: true }` at once. A lost reply leaves it `broken`,
   * `unresolved`, which the next view's live read settles. A job passes its
   * hooks (progress, the spawn, the wait and its stop).
   */
  async start(name5, hooks = {}) {
    if (!name5) throw refuse(null, "InvalidInput", "name the machine to start");
    const report = hooks.on_progress ?? (() => {
    });
    await this.engineFirst(name5, report);
    try {
      return await this.lfs.machine.start(name5, { ...cliHooks(hooks), on_progress: report, detail: true });
    } finally {
      this.platformsChanged();
      this.metrics.relist();
      this.forgetProbe(name5);
    }
  }
  /**
   * A placement's start as a machine job, waited for: every view shows it with
   * its Stop, as a start from the Machines page. A start of the machine already
   * running is waited for instead. Its refusal, or `Stopped`, is thrown.
   */
  async startJob(name5) {
    const running = this.jobs.running(name5);
    const job = running?.kind === "start" ? running : this.jobs.admit("start", name5, {}, (hooks) => this.start(name5, hooks), { signalStop: await this.signalStop("start") });
    const ended = await this.jobs.done(job.id);
    if (ended.outcome !== "succeeded") throw jobError(ended);
    return ended.result;
  }
  /**
   * A start or stop of `name` ended: its last live probe no longer says what
   * runs (a start replaces a worker of another build, so a kept `outdated`
   * probe would show "LayerFS out of date" over the record the start wrote:
   * LayerFS's start leaves the record's `observed_at` as it was, so the probe
   * does not read older). The view shows the record until the sampler's next
   * probe (asked at once by the relist's state change); a probe asked before
   * this moment that answers later is not kept either.
   */
  forgetProbe(name5) {
    this.lastProbe.delete(name5);
    this.wrote.set(name5, Date.now());
    this.changed();
  }
  /** When this host last started or stopped each machine: a live probe asked before that is not kept ({@link forgetProbe}). */
  wrote = /* @__PURE__ */ new Map();
  /**
   * A placement's start (a Sandbox create with `start: true`, the "Start and
   * create" press on a stopped machine): `machine start` only a machine that is
   * *stopped*. A ready one is used as it is (`{ unchanged: true }`). Any other
   * (a broken or busy one) is refused `Unavailable` with LayerFS's own reason
   * (and fix, only when LayerFS gives one): starting it would replace its worker and
   * close every Sandbox on it (other sessions' and the lab's), so a person does
   * that from the Machines page. Never `--force`. A machine whose worker is of
   * another build (#92) is refused naming both builds and the person's Start
   * with this build: one whose record a live probe of this build marked
   * `broken` `outdated` here ({@link outdatedRefusal}); one whose record still
   * reads `ready` (no probe of this build since) by the Sandbox call after it,
   * whose LayerFS refusal the create rewords (projects.ts). Nothing here runs a
   * start for it.
   * The read and the start are two calls (LayerFS has no "start only if
   * stopped"): a machine another CLI starts between them, with another build,
   * is replaced by this start, closing the Sandboxes just made on it; a start
   * by a CLI of this build answers `unchanged`.
   */
  async startStopped(name5) {
    if (!name5) throw refuse(null, "InvalidInput", "name the machine to start");
    const m = await this.lfs.machine.get(name5, { detail: true });
    const state = text4(m?.state) ?? "ready";
    if (state === "stopped" && !m?.op) return this.startJob(name5);
    if (state === "ready" && !m?.op) return { unchanged: true };
    if (!m?.op && recordOfOtherBuild(m)) throw await outdatedRefusal(this.lfs, name5, m, sealedHash(this.host.bundle?.() ?? null));
    const reason = text4(m?.reason) ?? text4(m?.message);
    const fix = text4(m?.fix);
    throw Object.assign(
      refuse(409, "Unavailable", `Machine ${name5} is ${m?.op ? `busy (${text4(m.op?.kind) ?? text4(m.op) ?? "an operation runs"})` : state}${reason ? `: ${reason}` : ""}. Starting it replaces its worker and closes every Sandbox on it, so it is not started from here: start it on the Machines page.`),
      fix ? { fix } : {}
    );
  }
  /**
   * A fix `machine stop <m> && machine start <m>`, when LayerFS gives one:
   * one attempt each. Refused before anything runs while Sandboxes are on the
   * machine: the stop closes them (one root: a stop is never refused for
   * Sandboxes), and a fix never closes Sandboxes on its own; a person stops or
   * starts the machine on the Machines page, behind a confirm naming them. A
   * worker of another build, one that does not answer or one that failed has
   * no runnable fix (LayerFS review F5): the person's Start with this build
   * ({@link start}) replaces it and closes the Sandboxes on it.
   */
  async restart(name5, hooks = {}) {
    if (!name5) throw refuse(null, "InvalidInput", "name the machine to restart");
    const m = machineOf(await this.lfs.machine.get(name5, { detail: true }));
    if (m.sandboxes.length) throw refuse(409, "InUse", `${m.sandboxes.length} Sandbox${m.sandboxes.length === 1 ? " is" : "es are"} on ${name5} and its stop closes them, so this fix does not run; stop or start it on the Machines page`);
    await this.stop(name5, {}, hooks);
    hooks.idle?.();
    return this.start(name5, hooks);
  }
  /** The Docker Engine launch in flight, shared by concurrent starts. */
  engine = null;
  /** What the Engine launch reaches outside (fakes in tests). */
  engineDeps = realEngineDeps;
  /**
   * A docker machine on macOS whose platform is not ready only because the
   * Docker Engine does not answer at its socket: launch the Engine and wait
   * for it (docker-engine.ts), then read the platforms anew. Any other machine,
   * OS or missing need goes straight to machine.start, which refuses as before.
   */
  async engineFirst(name5, report) {
    const socket = await this.engineSocketOf(name5);
    if (!socket) return;
    this.engine ??= startEngine(socket, this.engineDeps(), report).finally(() => {
      this.engine = null;
      this.platformsChanged();
      this.changed();
    });
    await this.engine;
  }
  /** The socket whose Engine must be started before `name` can start, or null; a read that fails is null (machine.start answers as before). */
  async engineSocketOf(name5) {
    try {
      const known3 = Array.isArray(this.lastView?.machines) ? this.lastView.machines.find((m) => m.name === name5) : void 0;
      const platform2 = known3?.platform ?? text4((await this.lfs.machine.get(name5, { detail: true }))?.platform);
      if (platform2 !== "docker") return null;
      const view = await this.platforms();
      if (computer(view.host).os !== "macos") return null;
      return engineSocket(view.platforms.find((p) => p.platform === "docker"));
    } catch {
      return null;
    }
  }
  /** Normal stop preserves InUse refusals; explicit force ends running work (phases check, stop). */
  async stop(name5, { force = false } = {}, hooks = {}) {
    if (!name5) throw refuse(null, "InvalidInput", "name the machine to stop");
    if (force && !(await cliFeatures(this.host)).forceStop) throw refuse(501, "Unsupported", "The pinned LayerFS CLI has no forced stop (machine.stop takes no force option). Stop the machine normally, or pin a CLI that has it.");
    const result = await this.lfs.machine.stop(name5, { ...force ? { force: true } : {}, ...cliHooks(hooks), on_progress: hooks.on_progress ?? (() => {
    }), detail: true }).finally(() => {
      this.platformsChanged();
      this.forgetProbe(name5);
    });
    this.metrics.relist();
    await this.host.machinesStopped?.([name5]);
    return result;
  }
  /** The options `platform` declares for machine.create (`home get --with platforms`), or null when unknown. */
  async declared(platform2) {
    const row = (await this.platforms().catch(() => null))?.platforms.find((p) => p.platform === platform2);
    return row ? row.options.map((o) => o.option) : null;
  }
  /** A VM to create, checked: { name, platform, cpus?, memory?, disk?, image? (its Sandbox image), os_image? }. */
  async createPlan(body) {
    const { name: name5, platform: platform2, ...rest } = body ?? {};
    if (!name5 || !platform2) throw refuse(null, "InvalidInput", "a machine needs a name and a platform");
    if (OFF.has(platform2)) throw refuse(null, "Unsupported", `${platform2} machines are turned off`);
    const declared = await this.declared(platform2) ?? ["cpus", "memory", "disk", "image"];
    const given = pick(rest, Object.keys(rest));
    const extra = Object.keys(given).filter((k) => !declared.includes(k));
    if (extra.length) throw refuse(null, "InvalidInput", `${platform2} takes no ${extra.join(", ")} (its options: ${declared.join(", ") || "none"})`);
    return { name: name5, platform: platform2, given };
  }
  /** `machine create <name> <platform> --progress` (phases bundle, boot, worker) of a checked plan ({@link createPlan}). */
  async create(plan, hooks = {}) {
    try {
      return await this.lfs.machine.create(plan.name, plan.platform, { ...plan.given, ...cliHooks(hooks), on_progress: hooks.on_progress ?? (() => {
      }), detail: true });
    } finally {
      this.platformsChanged();
      this.metrics.relist();
    }
  }
  /**
   * Removes a VM; LayerFS refuses InUse while it holds Stores or running
   * Sandboxes. A built-in is LayerFS's to refuse: it removes one only as the
   * fix of a record with no vm_name (`layerfs machine remove docker`: its
   * record goes and the built-in comes back fresh), so the page only sends it
   * as that fix.
   */
  /**
   * What a machine's guided Remove takes first, in order (router.ts wires
   * them): a Sandbox on it (a forced remove, as the Sandbox page's), a Store
   * on it (with every project in it). Unset, a remove that names any refuses.
   */
  removeHeld = null;
  /**
   * The guided Remove as one job: the Sandboxes and Stores the page named
   * (phase `held`, one at a time, `{ done, total }` counting them), then
   * `machine remove`. A Stop before the machine's own remove starts ends it
   * between two of them (the one running finishes; the machine stays); the
   * machine's `check` and `delete` are as a plain remove's.
   */
  /**
   * A remove job's held names, each on `name`: a Store whose record puts it
   * there (or that the machine's record lists), a Sandbox whose record does.
   * Anything else is refused before the job runs: a machine remove closes or
   * deletes only what that machine holds (DELETE /api/stores keeps its typed confirm).
   */
  async checkHeld(name5, held) {
    const none = Promise.resolve([]);
    const [machines, stores, sandboxes] = await Promise.all([
      held.stores.length ? this.lfs.machine.list({ detail: true }).then((a) => list2(a?.items)) : none,
      held.stores.length ? this.lfs.store.list({ detail: true }).then((a) => list2(a?.items)) : none,
      held.sandboxes.length ? pages((p) => this.lfs.sandbox.list({ machine: name5, ...p, detail: true })) : none
    ]);
    const listed = new Set(list2(machines.find((m) => String(m?.machine) === name5)?.stores).map(String));
    const onIt = new Set(stores.map(storeOf).filter((s) => s?.machine === name5).map((s) => s.name));
    const there = new Set(sandboxes.map((r) => sandboxOf(r)).filter((b) => b.machine === name5).map((b) => b.name));
    const strangers = [
      ...held.stores.filter((s) => !onIt.has(s) && !listed.has(s)).map((s) => `Store ${s}`),
      ...held.sandboxes.filter((b) => !there.has(b)).map((b) => `Sandbox ${b}`)
    ];
    if (strangers.length) throw refuse(400, "InvalidInput", `${strangers.join(", ")} ${strangers.length === 1 ? "is" : "are"} not on ${name5}: a machine remove closes or deletes only what that machine holds`);
  }
  async removeWithHeld(name5, held, hooks = {}) {
    const items = [...held.sandboxes.map((n) => ["sandbox", n]), ...held.stores.map((n) => ["store", n])];
    if (items.length && !this.removeHeld) throw refuse(501, "Unsupported", "this host cannot remove what a machine holds");
    for (let i = 0; i < items.length; i++) {
      if (hooks.wait_signal?.aborted) throw Object.assign(new Error(`Stopped after ${i} of ${items.length}: ${name5} stays`), { code: "Stopped", transport: "refusal", detail: { phase: "held", committed: false, where: name5, removed: items.slice(0, i).map(([k, n]) => `${k} ${n}`) } });
      const [kind, item] = items[i];
      hooks.on_progress?.({ phase: "held", done: i, total: items.length, item: `${kind} ${item}` });
      await (kind === "sandbox" ? this.removeHeld.sandbox(item) : this.removeHeld.store(item));
    }
    return this.remove(name5, hooks);
  }
  async remove(name5, hooks = {}) {
    const lfs = this.lfs;
    try {
      return await lfs.machine.remove(name5, { ...cliHooks(hooks), on_progress: hooks.on_progress ?? (() => {
      }), detail: true });
    } finally {
      this.platformsChanged();
      this.metrics.relist();
    }
  }
  /**
   * A built-in's settings ({ image, docker, wsl }); a VM's `cpus`/`memory` are refused `Unsupported` by LayerFS 2.0 (no resizing; there is no `disk`).
   * With a `call` id the page can Stop it while it waits its turn (host-calls.ts, §3C); once it runs it ends on its own.
   */
  async update(name5, body) {
    const changes = pick(body ?? {}, ["cpus", "memory", "image", "docker", "wsl"]);
    if (body?.disk != null) throw refuse(400, "InvalidInput", "A machine's disk cannot be changed (LayerFS 2.0 resizes nothing).");
    if (body?.docker === "") changes.docker = "";
    const call = callIdOf(body);
    try {
      return await this.calls.run(call, "machine-update", name5, "queued", (run) => run.call((hooks) => this.lfs.machine.update(name5, { ...changes, detail: true, ...hooks })));
    } finally {
      this.platformsChanged();
    }
  }
  /** A machine write or an Engine start: the platforms (docker's socket, a VM tool) are probed again on the next read. */
  platformsChanged() {
    this.platformAnswer = null;
  }
  /** Puts a sqlite Store on `machine`: a job in the host's table (its progress shows on Storage). */
  /** @param made - the Store was just made by a New Store dialog (the job's words say so). */
  async moveStore(store, machine, made = false) {
    if (!store || !machine) throw refuse(null, "InvalidInput", "name the Store and the machine");
    if (!this.place) throw refuse(null, "Unsupported", "this host has no Storage job table to push or pull with");
    return this.place(store, machine, made);
  }
};
function heldOf(input) {
  const names = (v, what) => {
    if (v === void 0 || v === null) return [];
    if (!Array.isArray(v) || !v.every((n) => typeof n === "string" && n && !n.includes("\0"))) throw refuse(400, "InvalidInput", `${what} is a list of names`);
    return [...new Set(v)];
  };
  return { sandboxes: names(input.sandboxes, "sandboxes"), stores: names(input.stores, "stores") };
}
function cliHooks(hooks) {
  return {
    ...hooks.on_spawn ? { on_spawn: hooks.on_spawn } : {},
    ...hooks.on_wait ? { on_wait: hooks.on_wait } : {},
    ...hooks.wait_signal ? { wait_signal: hooks.wait_signal } : {}
  };
}
function defaultOf(rows, pinned) {
  const usable = rows.filter((r) => r.usable);
  const used = usable.filter((r) => r.lastUsed && Number.isFinite(Date.parse(r.lastUsed))).sort((a, b) => Date.parse(b.lastUsed) - Date.parse(a.lastUsed));
  if (used.length) return used[0].id;
  if (pinned && usable.some((r) => r.id === pinned)) return pinned;
  if (rows.length === 1 && rows[0].usable) return rows[0].id;
  return usable[0]?.id ?? null;
}

// src/host/routes/storage.ts
import { randomUUID as randomUUID4 } from "node:crypto";
import { chmodSync as chmodSync3, mkdirSync as mkdirSync10 } from "node:fs";
import { join as join20 } from "node:path";

// src/host/routes/jobs.ts
import { mkdirSync as mkdirSync8, readFileSync as readFileSync9, renameSync as renameSync6, writeFileSync as writeFileSync6 } from "node:fs";
import { join as join18 } from "node:path";
var COMPACT_STEPS = { sqlite: ["mark", "build", "verify", "install"], postgresql: ["mark", "build", "swap", "cleanup"] };
var UPGRADE_STEPS = { sqlite: ["check", "convert", "verify", "commit"], postgresql: ["check", "convert"] };
function failureOutcome(error, phase) {
  if (error?.code === "Unknown" || error?.transport && error.transport !== "refusal" || ["install", "record"].includes(phase ?? "")) return "unknown";
  if (error?.code === "Interrupted") return "interrupted";
  return "failed";
}
function upgradeOutcome(error) {
  if (error?.code === "Stopped" && error?.detail?.committed === false && error?.detail?.phase === null && error?.transport === "refusal") return "stopped";
  if (error?.code === "Failed" && error?.detail?.code === "Cancelled" && (!error?.transport || error.transport === "refusal")) return "stopped";
  return failureOutcome(error, null);
}
function backupOutcome(error, phase) {
  if (error?.code === "Stopped" && error?.detail?.committed !== true && (!error?.transport || error.transport === "refusal")) return "stopped";
  return failureOutcome(error, phase);
}
var NO_STOP = {
  push: ["install", "record", "retire"],
  pull: ["install", "record", "retire"],
  move: ["install", "record", "retire"],
  backup: [],
  restore: ["install"],
  compact: ["install", "swap", "cleanup"],
  upgrade: ["commit"]
};
var pastStop = (job) => !!job.phase && NO_STOP[job.kind].includes(job.phase);
function transferSummary(job) {
  if (job.outcome === "unknown") return "Outcome unknown \xB7 Inspect";
  if (job.outcome === "interrupted") return "Interrupted \xB7 Final result unavailable";
  if (job.outcome === "stopped") return job.kind === "move" && job.half === "push" ? "Stopped \xB7 Store stays on this computer" : "Cancelled \xB7 nothing changed";
  if (!job.error) return null;
  if (job.phase === "retire") return job.kind === "pull" || job.half === "pull" ? "On Home; source copy not removed" : `Moved to ${job.target}; old copy on Home not removed`;
  if (job.kind === "move" && job.half === "push") return `Push to ${job.target} failed; Store stays on this computer`;
  return null;
}
var UNKNOWN_FORMAT = { version: null, latest: null, status: "unknown", fix: null };
async function inspectJob(lfs, job, storeFormat = false) {
  const at = Date.now();
  const live = () => lfs.store.get(job.store, { detail: true, with: ["live"] });
  if (job.kind === "backup") return { at, kind: "backup", value: await lfs.backup.list({ bucket: job.target, detail: true }), action: null };
  if (job.kind === "restore") return { at, kind: "restore", value: await live(), action: null };
  if (job.kind === "compact") return { at, kind: "compact", value: await live(), action: null };
  if (job.kind === "upgrade") return { at, kind: "upgrade", value: storeFormat ? await lfs.store.get(job.store, { detail: true, with: ["format"], timeout_ms: READ_TIMEOUT_MS }) : { store: job.store, format: { ...UNKNOWN_FORMAT } }, action: null };
  const status = await live();
  const direction = job.kind === "move" ? job.half ?? "pull" : job.kind;
  const machine = direction === "pull" ? job.from : job.target;
  let action = null;
  if (status?.state === "ready" && job.outcome === "failed" && job.phase !== "retire") action = "retry";
  if (status?.state === "broken" && status?.reason === "unresolved" && typeof status?.fix === "string" && /^layerfs store move /.test(status.fix) && machine) {
    const target = await lfs.machine.get(machine, { detail: true, with: ["live"] });
    if ((target?.state ?? "ready") === "ready" && !target?.op) action = "resolve";
  }
  return { at, kind: "transfer", value: status, direction, action };
}
var JobStore = class {
  file;
  jobs = /* @__PURE__ */ new Map();
  constructor(directory) {
    this.file = directory ? join18(directory, "storage-jobs.json") : null;
    if (!directory || !this.file) return;
    mkdirSync8(directory, { recursive: true, mode: 448 });
    let records;
    try {
      records = JSON.parse(readFileSync9(this.file, "utf8"));
    } catch (error) {
      if (error.code === "ENOENT") return;
      throw new Error(`Storage job records could not be read: ${error.message}`);
    }
    if (!Array.isArray(records)) throw new Error("Storage job records are malformed");
    for (const record of records) {
      if (!record.ended) Object.assign(record, { ended: Date.now(), outcome: "interrupted", error: { code: "Interrupted", message: "Host restarted; final result unavailable. Remote work may still finish.", phase: record.phase, detail: null }, recovery: null });
      this.jobs.set(record.id, record);
    }
    this.save();
  }
  save() {
    if (!this.file) return;
    const records = [...this.jobs.values()];
    while (records.length > 30) {
      const at = records.findIndex((j) => j.ended);
      if (at < 0) break;
      this.jobs.delete(records[at].id);
      records.splice(at, 1);
    }
    writeFileSync6(`${this.file}.tmp`, stringify(records), { mode: 384 });
    renameSync6(`${this.file}.tmp`, this.file);
  }
};

// src/host/routes/store-sizes.ts
import { mkdirSync as mkdirSync9, readFileSync as readFileSync10, renameSync as renameSync7, writeFileSync as writeFileSync7 } from "node:fs";
import { join as join19 } from "node:path";
var StoreSizes = class {
  kept = null;
  path;
  now;
  constructor(dir, now = Date.now) {
    this.path = join19(dir, "store-sizes.json");
    this.now = now;
  }
  load() {
    if (this.kept) return this.kept;
    try {
      const value = JSON.parse(readFileSync10(this.path, "utf8"));
      this.kept = value && typeof value === "object" && !Array.isArray(value) ? value : {};
    } catch {
      this.kept = {};
    }
    return this.kept;
  }
  /**
   * Each listed Store's size: the one read now (kept), else the last kept one
   * marked stale. `read` holds null where the list had no size.
   */
  answer(rows) {
    const kept2 = this.load();
    const at = this.now();
    let changed2 = false;
    const listed = new Set(rows.map((r) => r.name));
    for (const name5 of Object.keys(kept2)) if (!listed.has(name5)) {
      delete kept2[name5];
      changed2 = true;
    }
    const out = rows.map(({ name: name5, size }) => {
      if (size) {
        const old2 = kept2[name5];
        if (!old2 || old2.bytes !== size.bytes || at - old2.at > 6e4) {
          kept2[name5] = { ...size, at };
          changed2 = true;
        }
        return size;
      }
      const old = kept2[name5];
      return old ? { bytes: old.bytes, seen: old.at, stale: true } : null;
    });
    if (changed2) this.save();
    return out;
  }
  save() {
    try {
      mkdirSync9(join19(this.path, ".."), { recursive: true, mode: 448 });
      const tmp = `${this.path}.${process.pid}.tmp`;
      writeFileSync7(tmp, JSON.stringify(this.kept), { mode: 384 });
      renameSync7(tmp, this.path);
    } catch {
    }
  }
};

// src/host/routes/storage.ts
var KEEP_JOBS = 30;
var JOIN_MS = 15e3;
var CHECK_TIMEOUT_MS = 3e4;
function checkName(value, what) {
  if (typeof value !== "string" || !/^[a-z0-9](?:[a-z0-9_.-]{0,61}[a-z0-9])?$/.test(value)) throw refuse(400, "InvalidInput", `${what} needs a lowercase name (maximum 63 characters), starting and ending with a letter or number`);
}
function checkUrl(value, what) {
  let url;
  try {
    url = new URL(String(value));
  } catch {
    throw refuse(400, "InvalidInput", `${what} is not a URL`);
  }
  if (url.password || url.username) throw refuse(400, "InvalidInput", `${what} must not hold a user or password: they are given apart`);
  if ([...url.searchParams.keys()].some((k) => loginParameter(k))) throw refuse(400, "InvalidInput", `${what} must not carry a user, a password or a password file: give the login apart`);
}
var loginParameter = (name5) => {
  const n = name5.toLowerCase();
  return n === "user" || n === "passfile" || n.includes("password");
};
function reachOf(r) {
  if (!r || typeof r !== "object") return null;
  return { at: msAt(r.at), ok: r.ok === true, latencyMs: typeof r.latency_ms === "number" ? r.latency_ms : null, version: typeof r.server_version === "string" ? r.server_version : null, error: typeof r.error === "string" ? r.error : null };
}
var word = (v) => typeof v === "string" && v ? v : null;
function reachError(error) {
  const step = word(error?.detail?.step) ?? word(error?.step);
  return { code: String(error?.code ?? "Failed"), message: String(error?.message ?? error), ...error?.fix ? { fix: String(error.fix) } : {}, step };
}
function tested(r) {
  const ok = r?.ok === true ? true : r?.ok === false ? false : null;
  return {
    ok,
    latencyMs: typeof r?.latency_ms === "number" ? r.latency_ms : null,
    version: word(r?.server_version),
    error: ok === false ? { code: word(r?.code) ?? "Unavailable", message: word(r?.message) ?? "", step: word(r?.step) } : null
  };
}
var SYNC = /* @__PURE__ */ new Set(["off", "local", "remote_write", "on", "remote_apply"]);
var syncOf = (v) => {
  if (v === void 0 || v === null || v === "") return void 0;
  if (typeof v !== "string" || !SYNC.has(v)) throw refuse(400, "InvalidInput", `synchronous_commit is one of ${[...SYNC].join(", ")}`);
  return v;
};
function attachedRows(s) {
  return attachedOf(s).map((r) => ({ machine: r.machine, reached: r.reached, reach: reachOf(r.reach) }));
}
function pgOf(s) {
  const url = word(s?.url);
  const where = pgWhere(url);
  const user = word(s?.user);
  return {
    url,
    target: url ? pgTarget(url, user) : null,
    server: where?.server ?? null,
    database: where?.database ?? null,
    user,
    passwordSaved: typeof s?.password_saved === "boolean" ? s.password_saved : null,
    passwordChangedAt: msAt(s?.password_changed_at),
    synchronousCommit: word(s?.synchronous_commit),
    binding: word(s?.binding),
    host: reachOf(s?.reach)
  };
}
function bucketUrl({ provider, endpoint, account, jurisdiction, bucket, prefix } = {}) {
  const path = [bucket, ...prefix ? [String(prefix).replace(/^\/+|\/+$/g, "")] : []].filter(Boolean).join("/");
  if (!bucket) throw refuse(400, "InvalidInput", "Name the bucket");
  if (provider === "r2") {
    if (!/^[0-9a-f]{32}$/.test(account ?? "")) throw refuse(400, "InvalidInput", "A Cloudflare account id is 32 lowercase hex digits");
    return `r2://${account}/${path}${jurisdiction ? `?jurisdiction=${jurisdiction}` : ""}`;
  }
  if (provider === "minio") {
    if (!/^https?:\/\//.test(endpoint ?? "")) throw refuse(400, "InvalidInput", "A MinIO endpoint is http(s)://host:port");
    return `${String(endpoint).replace(/\/+$/, "")}/${path}`;
  }
  throw refuse(400, "InvalidInput", "Choose MinIO or Cloudflare R2");
}
function pgTarget(url, user = null) {
  try {
    const u = new URL(url);
    const who = user ?? (u.username ? decodeURIComponent(u.username) : null);
    return `${who ? `${who}@` : ""}${u.host}${u.pathname}`;
  } catch {
    return null;
  }
}
function pgWhere(url) {
  if (typeof url !== "string") return null;
  try {
    const u = new URL(url);
    if (!/^postgres(ql)?:$/.test(u.protocol) || !u.hostname) return null;
    const database = decodeURIComponent(u.pathname.replace(/^\//, "")) || null;
    return { server: `${u.hostname.toLowerCase()}:${u.port || "5432"}`, database, user: u.username ? decodeURIComponent(u.username) : null };
  } catch {
    return null;
  }
}
function storeRow(s, jobs) {
  const kind = s.engine === "postgresql" ? "postgresql" : "sqlite";
  const names = (Array.isArray(s.projects) ? s.projects : []).map(String);
  const upgrading = jobs.find((j) => j.store === s.store && !j.ended && j.kind === "upgrade");
  const held = upgrading && (s.state ?? "ready") === "ready" ? { state: "busy", op: { id: "", name: "store.upgrade", phase: upgrading.phase ?? "", started: upgrading.started, uncertain: false } } : null;
  return {
    name: String(s.store),
    kind,
    machine: typeof s.machine === "string" ? s.machine : null,
    projects: names,
    projectsCount: typeof s.projects_count === "number" ? s.projects_count : names.length,
    created: msAt(s.created_at),
    size: typeof s.size === "number" ? { bytes: s.size } : null,
    state: held?.state ?? (typeof s.state === "string" ? s.state : "ready"),
    op: held?.op ?? opOf(s.op),
    ...companionsOf(s),
    format: formatOf(s.format),
    links: (Array.isArray(s.backups) ? s.backups : []).filter((b) => typeof b?.bucket === "string").map((b) => ({
      bucket: b.bucket,
      file: typeof b.file === "string" ? b.file : String(s.store),
      last: b.last && typeof b.last === "object" ? { op: String(b.last.call ?? ""), at: msAt(b.last.ended_at), bytes: typeof b.last.size === "number" ? b.last.size : null } : null,
      attempt: b.attempt && typeof b.attempt === "object" ? { op: String(b.attempt.call ?? ""), at: msAt(b.attempt.ended_at), error: b.attempt.error ?? null } : null
    })),
    job: jobs.find((j) => j.store === s.store && !j.ended)?.id ?? null,
    postgresql: kind === "postgresql" ? pgOf(s) : null,
    attached: kind === "postgresql" ? attachedRows(s) : []
  };
}
function formatOf(f) {
  if (!f || typeof f !== "object" || typeof f.status !== "string") return null;
  const n = (v) => typeof v === "number" && Number.isSafeInteger(v) ? v : null;
  return { version: n(f.version), latest: n(f.latest), status: f.status, fix: typeof f.fix === "string" && f.fix ? f.fix : null };
}
var notListedError = (n) => ({ code: String(n?.reason ?? "lost"), message: String(n?.message ?? "the bucket could not be listed"), ...typeof n?.fix === "string" && n.fix ? { fix: n.fix } : {} });
var Storage = class {
  /**
   * @param host - the route dependencies.
   * @param kill - signals a CLI's process group (the export Stop's own; tests pass a recorder).
   */
  constructor(host, kill = killGroup) {
    this.host = host;
    this.kill = kill;
    for (const dir of [host.jobs, host.stats, join20(host.stats, "storage-observations"), join20(host.stats, "project-storage")]) {
      mkdirSync10(dir, { recursive: true, mode: 448 });
      chmodSync3(dir, 448);
    }
    this.sizes = new StoreSizes(host.stats);
    this.jobStore = new JobStore(host.jobs);
    this.jobs = this.jobStore.jobs;
    this.reconciled = Promise.resolve().then(async () => {
      for (const job of this.jobs.values()) if (job.outcome === "interrupted") {
        try {
          await this.inspect(job.id, true);
        } catch (error) {
          job.reconcileError = { code: error?.code ?? "Failed", message: error?.message };
          this.jobStore.save();
        }
      }
    });
  }
  host;
  kill;
  jobStore;
  jobs;
  /** bucket name -> its last backup.list */
  listings = /* @__PURE__ */ new Map();
  listingInFlight = /* @__PURE__ */ new Map();
  listingPending = /* @__PURE__ */ new Set();
  listingEpoch = /* @__PURE__ */ new Map();
  lastView = null;
  /** The StorageView read in flight, shared by concurrent callers; a write (`changed`) bumps `generation` so later callers read anew. */
  viewing = null;
  generation = 0;
  /** The last size each Store was read at: a Store on a machine that does not answer shows it (store-sizes.ts). */
  sizes;
  reconciled;
  /** Upgrade jobs whose Stop has sent SIGTERM to their CLI (once each). */
  signalled = /* @__PURE__ */ new Set();
  /** Per running job: aborting drops a call still waiting its turn. */
  waits = /* @__PURE__ */ new Map();
  /**
   * Connects, attaches and detaches a page can stop while they wait their turn (host-calls.ts, §3C):
   * createGroups shares the Machines table, so every `host-call` comes from one place.
   */
  calls = new HostCalls((type, data) => this.host.emit(type, data));
  get lfs() {
    return this.host.lfs();
  }
  event(e) {
    this.host.emit(e.type, wire(e));
  }
  log(line) {
    this.host.log(line);
  }
  changed() {
    this.lastView = null;
    this.generation++;
    this.event({ type: "storage" });
  }
  /** The buckets connected to this LayerFS home, by any client: `home get --with tree --detail` (records only; `--detail` adds each URL and key id, never the secret). */
  async bucketRows(probe) {
    const tree = (await this.lfs.home.get({ with: ["tree"], detail: true, ...probe }))?.tree;
    if (!tree) return null;
    const text8 = (v) => typeof v === "string" && v ? { value: v } : null;
    return (Array.isArray(tree?.buckets) ? tree.buckets : []).filter((b) => typeof b?.bucket === "string").map((b) => {
      const out = { name: b.bucket, provider: typeof b.provider === "string" ? b.provider : null };
      for (const key of ["url", "state", "reason", "fix", "message"]) {
        const v = text8(b[key]);
        if (v && !(key === "state" && v.value === "ready")) out[key] = v.value;
      }
      const access = text8(b.access_key);
      if (access) out.accessKey = access.value;
      return out;
    });
  }
  /** StorageView: concurrent reads (the project list's join, the Storage page) share one. */
  view(fresh = false) {
    if (fresh) this.generation++;
    if (this.viewing && this.viewing.generation === this.generation) return this.viewing.promise;
    const generation = this.generation;
    const promise = this.readView(generation, fresh).finally(() => {
      if (this.viewing?.promise === promise) this.viewing = null;
    });
    this.viewing = { promise, generation };
    return promise;
  }
  async readView(generation, fresh) {
    const probe = fresh ? { timeout_ms: READ_TIMEOUT_MS } : {};
    const features = await cliFeatures(this.host);
    const [listed, machines, bucketRecords] = await Promise.all([
      this.lfs.store.list({ ...probe, detail: true, with: features.storeFormat ? ["stats", "format"] : ["stats"] }),
      machineRows(this.lfs),
      this.bucketRows(probe).catch((error) => (this.log(`[storage] home get --with tree: ${error?.message ?? error}`), null))
    ]);
    const items = listed?.items ?? [];
    const jobs = this.jobList();
    await Promise.all(items.map(async (item, i) => {
      if (item?.engine !== "postgresql") return;
      const record = await this.lfs.store.get(String(item.store), { ...probe, detail: true }).catch((error) => (this.log(`[storage] store get ${item.store}: ${error?.message ?? error}`), null));
      if (record && typeof record === "object") items[i] = { ...item, ...record, projects: item.projects, projects_count: item.projects_count ?? record.projects_count };
    }));
    const stores = items.map((s) => storeRow(s, jobs));
    await Promise.all(stores.filter((s) => s.projectsCount > s.projects.length).map(async (s) => {
      const all = await pages((p) => this.lfs.project.list({ ...probe, store: s.name, ...p })).catch((error) => (this.log(`[storage] project list --store ${s.name}: ${error?.message ?? error}`), null));
      if (all) s.projects = all.map((r) => String(r?.project ?? "")).filter(Boolean).map((key) => key.slice(key.indexOf("/") + 1));
    }));
    const sqlite = stores.filter((s) => s.kind === "sqlite");
    const sizes = this.sizes.answer(sqlite.map((s) => ({ name: s.name, size: s.size ? { bytes: s.size.bytes } : null })));
    sqlite.forEach((s, i) => {
      s.size = sizes[i] ?? null;
    });
    const recorded = bucketRecords ?? [];
    const names = /* @__PURE__ */ new Set([...recorded.map((b) => b.name), ...stores.flatMap((s) => s.links.map((l) => l.bucket))]);
    const buckets = [...names].sort().map((name5) => {
      const listing = this.listings.get(name5);
      const record = recorded.find((b) => b.name === name5);
      const own2 = record?.state ? { state: record.state, reason: record.reason ?? null, fix: record.fix ?? null, message: record.message ?? null } : {};
      return { name: name5, provider: record?.provider ?? null, ...record?.url ? { url: record.url } : {}, ...record?.accessKey ? { accessKey: record.accessKey } : {}, ...own2, listed: listing?.at ?? null, files: listing?.items ?? null, error: listing?.error ?? null, stores: stores.filter((s) => s.links.some((l) => l.bucket === name5)).map((s) => s.name) };
    });
    const view = {
      machines: machines.map((m) => ({ name: m.name, platform: m.platform, state: m.state, supports: m.supports, reason: m.reason ?? null })),
      // this computer (the host machine): its OS names it
      computer: computer(),
      stores,
      buckets,
      bucketInventoryComplete: bucketRecords !== null,
      jobs,
      upgrade: features.storeUpgrade,
      format: features.storeFormat,
      formats: features.formats,
      at: Date.now()
    };
    if (generation === this.generation) this.lastView = view;
    return view;
  }
  /** Store name -> { state, op, machine, reason } for the project list: a recent view, else a new one. */
  async projectJoin() {
    const view = this.lastView && Date.now() - this.lastView.at < JOIN_MS ? this.lastView : await this.view();
    return new Map(view.stores.map((s) => [s.name, { state: s.state, op: s.op, machine: s.machine, reason: s.reason ?? null }]));
  }
  // ---------- Stores ----------
  async createStore({ name: name5 } = {}) {
    checkName(name5, "A Store");
    await this.lfs.store.create(name5);
    this.changed();
    return this.view();
  }
  async removeStore(name5, { confirm } = {}) {
    if (confirm !== name5) throw refuse(400, "InvalidInput", `type the Store's name (${name5}) to remove it and every project in it`);
    const affected = [...this.listings.entries()].filter(([, l]) => l.items?.some((i) => i?.store === name5)).map(([bucket]) => bucket);
    await this.lfs.store.remove(name5);
    this.changed();
    for (const bucket of affected) void this.listBucket(bucket, { force: true }).catch(() => {
    });
    return this.view();
  }
  /**
   * A PostgreSQL database as a Store: `{ name, url, user, passwordValue,
   * synchronousCommit? }`. The URL is an address alone (a user or password in
   * it is refused); the password goes to LayerFS on stdin. LayerFS checks the
   * connection from the host and saves the Store only when it passes. Where its
   * Sandboxes run is the machines attached afterwards. Answers the view and
   * the outcome (`connected`).
   */
  async connectPostgresql(input = {}) {
    const { name: name5, url } = input;
    checkName(name5, "A PostgreSQL Store");
    checkUrl(url, "The database address");
    const user = typeof input.user === "string" ? input.user.trim() : "";
    if (!user) throw refuse(400, "InvalidInput", "Give the database user");
    if (typeof input.passwordValue !== "string" || input.passwordValue === "") throw refuse(400, "InvalidInput", "Give the password");
    const sync = syncOf(input.synchronousCommit);
    const call = callIdOf(input);
    const answer = await this.calls.run(call, "store-connect", name5, "queued", (run) => run.call((hooks) => this.lfs.store.connect(name5, url, { user, password: input.passwordValue, ...sync ? { synchronous_commit: sync } : {}, detail: true, ...hooks })));
    this.changed();
    return { ...await this.view(), outcome: word(answer?.outcome) };
  }
  /**
   * A PostgreSQL Store's connection changed: `{ url?, user?, passwordValue?,
   * synchronousCommit? }`, only what changed. `store connect` again with the
   * Store's address (the saved one unless a new one is given; an omitted user
   * or password keeps the saved one), then `store doctor`, which checks from
   * the host and every attached machine. The connect's refusal is the answer;
   * once it is saved, a failed check is part of the result, not a refusal.
   * Answers `{ outcome, check }`.
   */
  async updateConnection(name5, input = {}) {
    checkName(name5, "A PostgreSQL Store");
    const given = typeof input.url === "string" && input.url.trim() ? input.url.trim() : null;
    if (given) checkUrl(given, "The database address");
    const user = typeof input.user === "string" && input.user.trim() ? input.user.trim() : void 0;
    const password = typeof input.passwordValue === "string" && input.passwordValue !== "" ? input.passwordValue : void 0;
    const sync = syncOf(input.synchronousCommit);
    if (!given && !user && !password && !sync) throw refuse(400, "InvalidInput", "Give an address, a user, a password or synchronous_commit to change");
    const url = given ?? pgOf(await this.lfs.store.get(name5, { detail: true })).url;
    if (!url) throw refuse(400, "InvalidInput", `Store ${name5} has no saved address: give one`);
    const answer = await this.calls.run(callIdOf(input), "store-connect", name5, "queued", (run) => run.call((hooks) => this.lfs.store.connect(name5, url, { ...user ? { user } : {}, ...password ? { password } : {}, ...sync ? { synchronous_commit: sync } : {}, detail: true, ...hooks })));
    this.changed();
    const check = await this.checkStore(name5, null).catch((error) => ({ store: name5, error: { code: String(error?.code ?? "Failed"), message: String(error?.message ?? error) } }));
    return { outcome: word(answer?.outcome), check };
  }
  /**
   * Attaches machines to a PostgreSQL Store, one `store attach --machine` each,
   * in order: LayerFS checks from the machine, then records it. Each machine
   * answers for itself (`{ machine, ok, outcome?, latencyMs?, version?, error? }`);
   * a refusal for one does not stop the rest, and nothing is tried twice.
   * With a `call` id the page can Stop it (host-calls.ts, §3C): while an attach
   * waits its turn, and between machines; the machines not tried answer
   * `Stopped` and the answer says `stopped`.
   */
  async attach(name5, input = {}) {
    checkName(name5, "A PostgreSQL Store");
    const machines = Array.isArray(input.machines) ? input.machines : typeof input.machine === "string" ? [input.machine] : [];
    if (!machines.length) throw refuse(400, "InvalidInput", "Choose a machine to attach");
    for (const m of machines) checkName(m, "A machine");
    const call = callIdOf(input);
    const results = [];
    const chosen = [...new Set(machines)];
    const untried = (i) => {
      for (const machine of chosen.slice(i)) results.push({ machine, ok: false, error: { code: "Stopped", message: "Not tried: the attach was stopped.", step: null } });
      return { stopped: true };
    };
    const ended = await this.calls.run(call, "store-attach", name5, chosen.length > 1 ? "between" : "queued", async (run) => {
      for (const [i, machine] of chosen.entries()) {
        if (run.stopped) return untried(i);
        if (chosen.length > 1) run.step(i, chosen.length);
        try {
          const answer = await run.call((hooks) => this.lfs.store.attach(name5, { machine, detail: true, timeout_ms: CHECK_TIMEOUT_MS, ...hooks }));
          results.push({ machine, ok: true, outcome: word(answer?.outcome), latencyMs: typeof answer?.latency_ms === "number" ? answer.latency_ms : null, version: word(answer?.server_version) });
        } catch (error) {
          if (run.stopped && unstarted(error)) return untried(i);
          results.push({ machine, ok: false, error: reachError(error) });
        }
      }
      return { stopped: false };
    });
    this.changed();
    return { store: name5, results, ...ended.stopped ? { stopped: true } : {} };
  }
  /**
   * Tests one machine's connection to a PostgreSQL Store without attaching it:
   * `store attach --machine M --dry-run` runs attach's own check from that
   * machine and records nothing. Answers `{ machine, ok, latencyMs, version }`,
   * or `{ machine, ok: false, error: { code, message, fix?, step } }`, where
   * `step` is the connection step LayerFS says it stopped at.
   */
  async testAttach(name5, input = {}) {
    checkName(name5, "A PostgreSQL Store");
    const machine = input.machine;
    checkName(machine, "A machine");
    try {
      const answer = await this.lfs.store.attach(name5, { machine, dry_run: true, detail: true, timeout_ms: CHECK_TIMEOUT_MS });
      return { machine, ok: true, latencyMs: typeof answer?.latency_ms === "number" ? answer.latency_ms : null, version: word(answer?.server_version), error: null };
    } catch (error) {
      return { machine, ok: false, latencyMs: null, version: null, error: reachError(error) };
    }
  }
  /**
   * Tests a PostgreSQL Store's connection as it would be saved, without
   * saving: `{ url?, user?, passwordValue? }`, only what changed, through
   * `store connect --dry-run`, from this computer and then every attached
   * machine. Answers `{ store, here, machines }`, each `{ ok, latencyMs,
   * version, error }` (machines also name their `machine`).
   */
  async testConnection(name5, input = {}) {
    checkName(name5, "A PostgreSQL Store");
    const given = typeof input.url === "string" && input.url.trim() ? input.url.trim() : null;
    if (given) checkUrl(given, "The database address");
    const user = typeof input.user === "string" && input.user.trim() ? input.user.trim() : void 0;
    const password = typeof input.passwordValue === "string" && input.passwordValue !== "" ? input.passwordValue : void 0;
    const url = given ?? pgOf(await this.lfs.store.get(name5, { detail: true })).url;
    if (!url) throw refuse(400, "InvalidInput", `Store ${name5} has no saved address: give one`);
    const answer = await this.lfs.store.connect(name5, url, { ...user ? { user } : {}, ...password ? { password } : {}, dry_run: true, detail: true, timeout_ms: CHECK_TIMEOUT_MS });
    const rows = Array.isArray(answer?.machines) ? answer.machines : [];
    return { store: name5, here: tested(answer?.here), machines: rows.map((m) => ({ machine: String(m?.machine ?? ""), ...tested(m) })) };
  }
  /** Detaches a machine (`store detach --machine`): LayerFS refuses `InUse` while a Sandbox of the Store is there, `NotFound` when it is not attached. */
  async detach(name5, input = {}) {
    checkName(name5, "A PostgreSQL Store");
    checkName(input.machine, "A machine");
    await this.calls.run(callIdOf(input), "store-detach", name5, "queued", (run) => run.call((hooks) => this.lfs.store.detach(name5, { machine: input.machine, ...hooks })));
    this.changed();
    return this.view();
  }
  /**
   * The connection check (`store doctor <store> [--machine M]`): from this
   * computer, then every attached machine (machines are skipped when this
   * computer fails), or from attached `machine` alone. LayerFS records what each side saw; the
   * answer is the Store's reaches read back (`store get`): `{ store, host,
   * machines, findings }`, `findings` the doctor's failed checks' messages
   * (full text for the Store page; rows show labels). A refusal (no such
   * Store, a sqlite Store) is LayerFS's.
   */
  async checkStore(name5, machine) {
    checkName(name5, "A PostgreSQL Store");
    const from = machine === void 0 || machine === null || machine === "" ? null : machine;
    if (from !== null) checkName(from, "A machine");
    const report = await this.lfs.store.doctor(name5, { ...from ? { machine: from } : {}, detail: true, timeout_ms: CHECK_TIMEOUT_MS });
    this.changed();
    const record = await this.lfs.store.get(name5, { detail: true });
    const findings = (Array.isArray(report?.findings) ? report.findings : []).filter((f) => f && f.severity === "error").map((f) => ({ check: word(f.check), from: word(f.from), message: String(f.message ?? ""), ...word(f.fix) ? { fix: f.fix } : {} }));
    return { store: name5, host: pgOf(record).host, machines: attachedRows(record), findings, state: word(record?.state) ?? "ready", reason: word(record?.reason) };
  }
  async disconnectStore(name5) {
    await this.lfs.store.disconnect(name5);
    this.changed();
    return this.view();
  }
  // ---------- buckets ----------
  /**
   * An r2 or MinIO bucket. The URL is given whole ({ url }) or built from its
   * parts: MinIO { provider: 'minio', endpoint, bucket, prefix? }, R2
   * { provider: 'r2', account, jurisdiction?, bucket, prefix? }, with
   * { accessKey, secretKey }. The secret goes to LayerFS on stdin
   * (`--key-stdin`); the home keeps it. To change a key: connect again at
   * the same URL (spec v21); the answer's `outcome` is then `rotated`.
   */
  async connectBucket(input = {}) {
    const { name: name5 } = input;
    checkName(name5, "A bucket");
    const url = input.url ?? bucketUrl(input);
    if (typeof url !== "string" || !/^(https?:\/\/|r2:\/\/)/.test(url)) throw refuse(400, "InvalidInput", "A bucket URL is http(s)://<host>/<bucket>/<prefix> (MinIO) or r2://<account>/<bucket>/<prefix>");
    if (!url.startsWith("r2://")) checkUrl(url, "The bucket URL");
    const [access, secret] = [input.accessKey, input.secretKey].map((v) => typeof v === "string" ? v.trim() : "");
    if (!access || !secret || /\s/.test(access + secret)) throw refuse(400, "InvalidInput", "Give both the access key and the secret key (no spaces)");
    const answer = await this.calls.run(callIdOf(input), "bucket-connect", name5, "queued", (run) => run.call((hooks) => this.lfs.backup.connect(name5, url, { access_key: access, secret_key: secret, detail: true, ...hooks })));
    if (this.invalidateListing(name5)) void this.listBucket(name5).catch(() => {
    });
    const prior = this.listings.get(name5);
    if (prior?.error) this.listings.set(name5, { ...prior, error: null });
    this.changed();
    const view = await this.view();
    return { ...view, outcome: typeof answer?.outcome === "string" ? answer.outcome : null };
  }
  /** Drops the bucket and its key; LayerFS drops every Store's link to it too. Answers which Stores lost theirs. */
  async disconnectBucket(name5) {
    const done = await this.lfs.backup.disconnect(name5, { detail: true });
    this.invalidateListing(name5);
    this.listings.delete(name5);
    this.changed();
    return { unlinked: done?.unlinked ?? [], view: await this.view() };
  }
  /** Drops the bucket's running listing (its answer is discarded) and any relist queued behind it; answers whether there was one. */
  invalidateListing(name5) {
    this.listingEpoch.set(name5, (this.listingEpoch.get(name5) ?? 0) + 1);
    const running = this.listingInFlight.delete(name5);
    const queued = this.listingPending.delete(name5);
    return running || queued;
  }
  /**
   * `backup list --bucket <name> --detail`: its files, kept as the bucket's
   * last listing. A file: its Store link (`store`), `behind` (the Store
   * changed since its last backup), `changed` (the bucket's copy is not the
   * one the link last moved), `missing` (linked, not in the bucket); null
   * with a `message` where LayerFS could not read it. A bucket that could not
   * be listed comes back in `not_listed`: its reason and message.
   */
  async listBucket(name5, { force = false } = {}) {
    checkName(name5, "A bucket");
    const inflight = this.listingInFlight.get(name5);
    if (inflight) {
      if (force) this.listingPending.add(name5);
      return inflight;
    }
    const epoch = this.listingEpoch.get(name5) ?? 0;
    const run = (async () => {
      let next;
      try {
        const listed = await this.lfs.backup.list({ bucket: name5, detail: true });
        const failed = (Array.isArray(listed?.not_listed) ? listed.not_listed : []).find((n) => n?.bucket === name5);
        const items = (Array.isArray(listed?.items) ? listed.items : []).filter((i) => i?.bucket === name5).map((i) => ({
          file: String(i.file),
          store: typeof i.store === "string" ? i.store : null,
          bytes: typeof i.size === "number" ? i.size : null,
          modified: msAt(i.modified_at),
          behind: typeof i.behind === "boolean" ? i.behind : null,
          changed: typeof i.changed === "boolean" ? i.changed : null,
          missing: i.missing === true,
          message: typeof i.message === "string" ? i.message : null,
          // the hash of the copy's Branch heads: two files with the same one hold the same history
          heads: typeof i.heads_sha256 === "string" ? i.heads_sha256 : null
        }));
        const prev = this.listings.get(name5);
        next = failed ? { at: prev?.at ?? null, items: prev?.items ?? null, error: notListedError(failed) } : { at: Date.now(), items, error: null };
      } catch (error) {
        const prev = this.listings.get(name5);
        next = { at: prev?.at ?? null, items: prev?.items ?? null, error: { code: error?.code ?? "Failed", message: error?.message ?? String(error) } };
      }
      if ((this.listingEpoch.get(name5) ?? 0) !== epoch) return this.listings.get(name5) ?? next;
      this.listings.set(name5, next);
      this.changed();
      return next;
    })().finally(() => {
      if (this.listingInFlight.get(name5) === run) {
        this.listingInFlight.delete(name5);
        if (this.listingPending.delete(name5)) void this.listBucket(name5).catch(() => {
        });
      }
    });
    this.listingInFlight.set(name5, run);
    return run;
  }
  /** Lists every bucket (`bucket`: one), each on its own call. */
  async check({ bucket } = {}) {
    const view = await this.view();
    const names = bucket ? [bucket] : view.buckets.map((b) => b.name);
    await Promise.all(names.map((n) => this.listBucket(n)));
    return this.view();
  }
  // ---------- jobs ----------
  jobList() {
    return [...this.jobs.values()].reverse().map((j) => ({ ...j }));
  }
  job(id) {
    const job = this.jobs.get(id);
    if (!job) throw refuse(404, "NotFound", "no such job: it ended long ago or another host started it");
    return { ...job };
  }
  /** Whether a job is running (for runtime admission). */
  busy() {
    return [...this.jobs.values()].some((j) => !j.ended);
  }
  /**
   * Starts LayerFS work with on_progress as a job; answers the job at once.
   * `run(on_progress, step, hooks)` may make more than one call: `step(half)`
   * marks the half a move is in; `hooks` go with each call (its pid, when it
   * waits its turn, and the signal that drops it from the queue on a Stop).
   */
  start(kind, store, target, file, run, from = null, steps) {
    if ([...this.jobs.values()].some((j) => j.store === store && !j.ended)) throw refuse(409, "ConnectBusy", `this host is already running a job on ${store}; wait for it to end`);
    const job = { id: randomUUID4(), kind, store, target, from, file: file ?? null, started: Date.now(), ended: null, half: null, phase: null, phases: [], outcome: null, pid: null, observation: null, summary: null, done: null, total: null, error: null, result: null, ...steps ? { steps } : {} };
    this.jobs.set(job.id, job);
    while (this.jobs.size > KEEP_JOBS) {
      const oldest = [...this.jobs.values()].find((j) => j.ended);
      if (!oldest) break;
      this.jobs.delete(oldest.id);
    }
    const emit = () => {
      job.rev = (job.rev ?? 0) + 1;
      this.jobStore.save();
      this.event({ type: "storage-job", job: { ...job } });
    };
    const on_progress = (p) => {
      if (typeof p?.phase === "string" && p.phase !== job.phase) {
        job.phase = p.phase;
        job.phases.push({ phase: p.phase, half: job.half, at: Date.now() });
        this.changed();
      }
      job.done = typeof p?.done === "number" ? p.done : null;
      job.total = typeof p?.total === "number" && p.total > 0 ? p.total : null;
      emit();
    };
    const step = (half, from2 = void 0) => {
      if (job.stopping && job.half) {
        job.half = half;
        throw Object.assign(new Error(`stopped before the ${half}`), { code: "Stopped", detail: { phase: null, committed: false }, transport: "refusal" });
      }
      this.signalled.delete(job.id);
      if (from2 !== void 0) job.from = from2;
      Object.assign(job, { half, phase: null, done: null, total: null, pid: null });
      emit();
      this.changed();
    };
    const waitStop = new AbortController();
    this.waits.set(job.id, waitStop);
    const hooks = {
      on_spawn: (pid) => {
        job.pid = pid;
        job.waiting = null;
        if (job.stopping) this.signal(job);
        emit();
      },
      on_wait: (why) => {
        job.waiting = why;
        emit();
      },
      wait_signal: waitStop.signal
    };
    this.jobStore.save();
    let running;
    try {
      running = Promise.resolve(run(on_progress, step, hooks));
    } catch (error) {
      running = Promise.reject(error);
    }
    this.running.set(job.id, running);
    running.then(
      (result) => {
        job.result = result ?? null;
        job.outcome = "succeeded";
      },
      (error) => {
        job.phase = error?.detail?.phase ?? job.phase;
        job.outcome = kind === "upgrade" ? upgradeOutcome(error) : backupOutcome(error, kind === "compact" ? null : job.phase);
        job.error = { transport: error?.transport ?? null, code: error?.code ?? "Failed", message: error?.message ?? String(error), phase: error?.detail?.phase ?? job.phase, detail: error?.detail ?? null, ...fixOf(error), ...error?.note ? { note: error.note } : {} };
        this.log(`[storage] ${kind} ${store}: ${error?.code ?? ""} ${error?.message ?? error}`);
      }
    ).finally(() => {
      this.running.delete(job.id);
      this.signalled.delete(job.id);
      this.waits.delete(job.id);
      job.waiting = null;
      job.ended = Date.now();
      job.summary = transferSummary(job);
      emit();
      if (kind === "backup" || kind === "restore") void this.listBucket(target, { force: true }).catch(() => {
      });
      this.changed();
    });
    emit();
    this.changed();
    return { ...job };
  }
  /** store.move(store, machine): a sqlite Store on the host machine to `machine`. */
  push(store, machine, made = false) {
    checkName(store, "A move");
    checkName(machine, "A move");
    const job = this.start("push", store, machine, null, async (on_progress, _step, hooks) => {
      return this.lfs.store.move(store, machine, { on_progress, ...hooks, detail: true });
    });
    if (!made) return job;
    const own2 = this.jobs.get(job.id);
    if (own2) own2.made = true;
    return { ...job, made: true };
  }
  /** store.move(store, host): a sqlite Store on a machine back to this computer's host machine. */
  async pull(store) {
    checkName(store, "A move");
    const from = (await this.lfs.store.get(store))?.machine ?? null;
    return this.start("pull", store, HOST_MACHINE, null, async (on_progress, _step, hooks) => {
      return this.lfs.store.move(store, HOST_MACHINE, { on_progress, ...hooks, detail: true });
    }, from);
  }
  /**
   * A Store on one machine to another: to the host machine, then to the target,
   * two moves (a sqlite Store goes to or from this computer only; U5). When the
   * second fails the Store stays on the host machine; the error's `note` says so (`pulled`).
   */
  move(store, machine) {
    checkName(store, "A move");
    checkName(machine, "A move");
    return this.start("move", store, machine, null, async (on_progress, step, hooks) => {
      const source = await this.lfs.store.get(store);
      step("pull", source.machine ?? null);
      await this.lfs.store.move(store, HOST_MACHINE, { on_progress, ...hooks, detail: true });
      let pushPhase = null;
      const trackPush = (p) => {
        if (typeof p?.phase === "string") pushPhase = p.phase;
        on_progress(p);
      };
      step("push");
      try {
        return await this.lfs.store.move(store, machine, { on_progress: trackPush, ...hooks, detail: true });
      } catch (error) {
        const failPhase = error?.detail?.phase ?? pushPhase;
        if (failureOutcome(error, failPhase) === "failed" && failPhase !== "retire") error.note = "pulled";
        throw error;
      }
    });
  }
  /** Puts sqlite Store `store` on `machine`: a move from the host machine, to it, else two moves through it. */
  /** @param made - a Store a New Store dialog just made: the push job is marked so its words read "created on". */
  async place(store, machine, made = false) {
    checkName(store, "A Store");
    checkName(machine, "A machine");
    const record = await this.lfs.store.get(store);
    if (record.engine && record.engine !== "sqlite") throw refuse(400, "InvalidInput", `${store} is a PostgreSQL Store; it is never moved`);
    if (record.machine === machine) throw refuse(400, "InvalidInput", `${store} is on ${machine} already`);
    if (isHostName(machine)) return this.pull(store);
    if (isHostName(record.machine)) return this.push(store, machine, made);
    return this.move(store, machine);
  }
  /** A started job's LayerFS work while it runs (its result, or its refusal as it came). */
  running = /* @__PURE__ */ new Map();
  /**
   * The Doctor page's backup fix: the same Storage job as the Backups page's
   * (its job row, `storage-job` events, one job per Store), awaited to its end.
   */
  async backupAndWait(store, bucket) {
    checkName(store, "A backup");
    checkName(bucket, "A backup");
    const record = await this.lfs.store.get(store, { detail: true });
    const linked = (Array.isArray(record?.backups) ? record.backups : []).find((b) => b?.bucket === bucket)?.file;
    const file = typeof linked === "string" && linked ? linked : void 0;
    const job = this.backup(store, { bucket, ...file ? { file } : {} });
    return await (this.running.get(job.id) ?? Promise.resolve(null));
  }
  /** backup.create(store, bucket, { file? }): a sqlite Store's snapshot to a bucket. */
  backup(store, { bucket, file } = {}) {
    checkName(store, "A backup");
    checkName(bucket, "A backup");
    return this.start("backup", store, bucket, file, (on_progress, _step, hooks) => this.lfs.backup.create(store, bucket, { ...file ? { file } : {}, on_progress, ...hooks, detail: true }));
  }
  /** backup.restore(bucket, file, store): a Store on the host machine from a bucket's file (default: the file named after the Store). */
  restore({ store, bucket, file } = {}) {
    checkName(store, "A restore");
    checkName(bucket, "A restore");
    return this.start("restore", store, bucket, file, (on_progress, _step, hooks) => this.lfs.backup.restore(bucket, file || store, store, { on_progress, ...hooks, detail: true }));
  }
  /**
   * store.compact(store): rebuild a Store from its live history where it is
   * (a sqlite file in the home or on its machine, compacted by that
   * machine's worker; or its PostgreSQL server). LayerFS refuses a Store
   * with mounts (`InUse`), a busy one (`Busy` with `op`) and one whose
   * machine is not running (`Unavailable`, fix `layerfs machine start M`);
   * the job carries that refusal. One attempt: nothing here runs it again.
   * Its result is `{ freed_bytes, outcome, … }`.
   */
  async compact(store) {
    checkName(store, "A compaction");
    const family = (await this.lfs.store.get(store))?.engine === "postgresql" ? "postgresql" : "sqlite";
    return this.start("compact", store, store, null, (on_progress, _step, hooks) => this.lfs.store.compact(store, { on_progress, ...hooks, detail: true }), null, COMPACT_STEPS[family]);
  }
  /**
   * store.upgrade(store): an older-format Store to the latest format, in place
   * and in one transaction (#804). LayerFS refuses a Store in use (`InUse`), a
   * busy one (`Busy`), one it cannot upgrade (`Unsupported`, with remove or
   * disconnect as its fix) and answers `current` for one already at the latest
   * format. One attempt: nothing here runs it again. Its result is
   * `{ outcome, format_before, format_after, steps, warnings, … }`.
   */
  async upgrade(store) {
    checkName(store, "An upgrade");
    if (!(await cliFeatures(this.host)).storeUpgrade) throw refuse(501, "Unsupported", "The selected LayerFS runtime cannot upgrade a Store; choose a newer one in Setup");
    const family = (await this.lfs.store.get(store))?.engine === "postgresql" ? "postgresql" : "sqlite";
    return this.start("upgrade", store, store, null, (on_progress, _step, hooks) => this.lfs.store.upgrade(store, { on_progress, ...hooks, detail: true }), null, UPGRADE_STEPS[family]);
  }
  /**
   * Stop of a running job, any kind: SIGTERM to its CLI, which LayerFS turns
   * into a stop at its next safe point (`Stopped`, nothing committed; an
   * upgrade ends its transaction before COMMIT and answers `Cancelled`). The
   * job keeps reading that reply, and the reply decides (a Stop that lands
   * too late reads as finished). A move's two halves are two CLIs: a Stop
   * between them keeps the second from starting. A Stop before the CLI was
   * spawned takes it out of its queue, so no process starts and it ends
   * stopped; one pressed as it spawns signals it once its pid is known. A Stop whose kill
   * failed is tried again by the next press. Refused past the job's point of
   * no return ({@link NO_STOP}) and for a job that has ended.
   */
  stop(id) {
    const job = this.jobs.get(id);
    if (!job) throw refuse(404, "NotFound", "no such job: it ended long ago or another host started it");
    if (job.ended) throw refuse(409, "Conflict", job.kind === "upgrade" ? "This upgrade has already ended" : `This ${job.kind} has already ended`);
    if (job.kind === "upgrade" && job.phase === "commit") throw refuse(409, "Busy", "The upgrade is finishing (commit) and can no longer be cancelled");
    if (job.kind === "restore" && job.phase === "install") throw refuse(409, "Busy", "The restore is installing and can no longer be stopped");
    if (pastStop(job)) throw refuse(409, "Busy", `The ${job.kind} is in ${job.phase} and can no longer be stopped`);
    const first = !job.stopping;
    job.stopping = true;
    if (!job.pid) this.waits.get(job.id)?.abort();
    this.signal(job);
    if (first) {
      job.rev = (job.rev ?? 0) + 1;
      this.jobStore.save();
      this.event({ type: "storage-job", job: { ...job } });
    }
    return { ...job };
  }
  /**
   * SIGTERM to a stopping job's CLI once its pid is known. It counts as
   * sent only when the kill went through (or the process is already gone,
   * ESRCH: its reply is on its way); any other failure leaves it to the next
   * Stop. The reply decides how the job ends either way.
   */
  signal(job) {
    if (!job.pid || this.signalled.has(job.id) || job.ended) return;
    try {
      this.kill(job.pid, "SIGTERM");
      this.signalled.add(job.id);
    } catch (error) {
      if (error?.code === "ESRCH") this.signalled.add(job.id);
      else this.log(`[storage] ${job.kind} ${job.store}: SIGTERM to ${job.pid} failed: ${error?.code ?? ""} ${error?.message ?? error}`);
    }
  }
  /** @param auto - the host's own look at startup (marked `auto`), not a person's Check. */
  async inspect(id, auto = false) {
    const job = this.jobs.get(id);
    if (!job || !job.ended) throw refuse(409, "ConnectBusy", "Wait for a completed job before inspecting recovery");
    job.observation = { ...await inspectJob(this.lfs, job, (await cliFeatures(this.host)).storeFormat), ...auto ? { auto: true } : {} };
    const value = job.observation.value;
    if (value?.state === "broken" && value?.reason === "unresolved") job.outcome = "unknown";
    else if (job.kind !== "upgrade" && value?.state === "ready" && job.error?.transport === "transport-unknown" && !["install", "record"].includes(job.phase ?? "")) job.outcome = "interrupted";
    job.summary = transferSummary(job);
    this.jobStore.save();
    return { ...job };
  }
  async retry(id) {
    const old = this.jobs.get(id);
    if (!old?.observation?.action) throw refuse(409, "InspectRequired", "Inspect the current Store before choosing recovery");
    const job = await this.inspect(id);
    if (!job.observation.action) throw refuse(409, "RecoveryUnavailable", "The fresh observation does not permit this recovery");
    if (job.observation.direction === "pull") return this.pull(job.store);
    return this.push(job.store, job.target);
  }
  close() {
    this.jobStore.save();
  }
};

// src/host/routes/background-execs.ts
var BACKGROUND_KEEP_MS = 12e4;
var BackgroundExecs = class {
  constructor(now = Date.now) {
    this.now = now;
  }
  now;
  /** `<ws>\u0000<exec>` -> null while it runs, else when it ended. */
  known = /* @__PURE__ */ new Map();
  /** Whether `execId` in Workspace `ws` is one of the plugin's background reads (running, or ended a moment ago). */
  has(ws, execId) {
    const at = this.known.get(`${ws}\0${execId}`);
    return at === null || at !== void 0 && this.now() - at < BACKGROUND_KEEP_MS;
  }
  /**
   * Runs `exec` (an SDK `workspace.exec` with `options`) as a background read: its exec id, named by
   * the start event (`on_progress` `{ exec }`), is remembered until the call ends either way.
   */
  async run(ws, options, exec) {
    let key = null;
    const given = options.on_progress;
    const on_progress = (p) => {
      if (!key && typeof p?.exec === "string" && p.exec) {
        key = `${ws}\0${p.exec}`;
        this.known.set(key, null);
      }
      given?.(p);
    };
    try {
      return await exec({ ...options, on_progress });
    } finally {
      this.sweep();
      if (key) this.known.set(key, this.now());
    }
  }
  /** Forgets the ended reads past {@link BACKGROUND_KEEP_MS}. */
  sweep() {
    const now = this.now();
    for (const [key, at] of this.known) if (at !== null && now - at >= BACKGROUND_KEEP_MS) this.known.delete(key);
  }
  /** `running` without the background reads (a Workspace row of a Sandbox read, in place). */
  strip(w) {
    if (w.ws && Array.isArray(w.running) && w.running.some((r) => this.has(w.ws, r.execId))) w.running = w.running.filter((r) => !this.has(w.ws, r.execId));
    return w;
  }
};

// src/host/routes/router.ts
var STATUS = {
  InvalidInput: 400,
  IsDirectory: 400,
  NotDirectory: 400,
  NotFile: 400,
  NotText: 400,
  Binary: 400,
  TooLarge: 400,
  NoSuchProject: 404,
  NoSuchPath: 404,
  NoSuchBranch: 404,
  NoSuchCommit: 404,
  NoSuchSandbox: 404,
  NoSuchStore: 404,
  NoSuchWorkspace: 404,
  NoMatch: 400,
  AmbiguousMatch: 400,
  NotFound: 404,
  // the SDK's: an operation holds the entity (detail names it, its phase and op)
  Busy: 409,
  // the host's own: one Sandbox-page command per Workspace (commands.ts)
  CommandRunning: 409,
  // the SDK's: an operation's outcome was lost; the message names the clearing call
  Unresolved: 409,
  // the host's own guards (one job per Store on this host)
  ConnectBusy: 409,
  // LayerFS's: a call stopped (a host call dropped from its queue: nothing changed)
  Stopped: 409,
  // LayerFS's: not enough free disk (detail { needed_bytes, free_bytes, path }, fix)
  Capacity: 507,
  Unknown: 500,
  Conflict: 409,
  Exists: 409,
  NameTaken: 409,
  HeadMoved: 409,
  Dirty: 409,
  ReadOnly: 409,
  InUse: 409,
  // LayerFS's: a Sandbox closed while a Workspace is still mounted in it
  MountsActive: 409,
  Denied: 403,
  Unavailable: 502,
  // the host's own: no runtime chosen, or a LayerFS folder not set up yet (the setup modal fixes both)
  CliUnavailable: 503,
  Uninitialized: 503,
  MixedBuild: 409,
  Unsupported: 501,
  // a Workspace or Sandbox that is not (or no longer) what the caller named
  NotMounted: 409,
  StaleSandbox: 409,
  Cancelled: 409,
  NoStore: 404,
  NoSuchBucket: 404,
  // a call (or the host's wait for a Sandbox read) that did not answer in time
  Timeout: 504,
  // the host's own: a project name now names another project (sessions/catalog.ts)
  ProjectIdentityChanged: 409
};
var EXPECTED = /* @__PURE__ */ new Set(["Unavailable", "Capacity", "Unsupported"]);
var httpError = (status, code, message) => Object.assign(new Error(message), { status, code });
var isConversion = (code, detail) => code === "InUse" && Array.isArray(detail?.related) && detail.related.some((r) => typeof r?.why === "string");
function errorAnswer(error) {
  const code = typeof error?.code === "string" ? error.code : "failed";
  const status = Number.isInteger(error?.status) ? error.status : STATUS[code] ?? 500;
  const own2 = error?.detail && typeof error.detail === "object" ? error.detail : null;
  const blocked = error?.blocked_by && typeof error.blocked_by === "object" && !own2?.blocked_by ? error.blocked_by : null;
  const detail = blocked ? { ...own2, blocked_by: blocked } : own2;
  return { status, body: wire({ code, ...error?.transport ? { transport: error.transport } : {}, message: error?.message ?? String(error), ...detail ? { detail } : {}, ...fixOf(error), ...isConversion(code, detail) ? { conversion: true } : {} }) };
}
function createGroups(host, runtime) {
  const projects = new Projects(host);
  const storage = new Storage(host);
  projects.storeJoin = () => storage.projectJoin();
  projects.initEnded = () => storage.changed();
  const machines = new Machines(host, (store, machine, made) => storage.place(store, machine, made));
  storage.calls = machines.calls;
  const checks = new DoctorChecks(host);
  const commands = new SandboxCommands(host);
  projects.sandboxClosedHook = (name5) => commands.closed(name5);
  projects.ownExec = (ws, id) => commands.started(ws, id);
  projects.background = new BackgroundExecs();
  projects.startMachine = (name5) => machines.startStopped(name5);
  machines.removeHeld = {
    sandbox: (name5) => projects.closeSandbox(name5, { force: true }),
    store: (name5) => storage.removeStore(name5, { confirm: name5 })
  };
  projects.sandboxMade = (name5) => machines.metrics.created(name5);
  projects.spaceFor = (machine, image) => machines.spaceFor(machine, image);
  projects.sandboxCreates.settled = () => machines.changed();
  projects.sandboxRemoves.settled = () => machines.changed();
  const exports = new ProjectExports(host);
  return { host, machines, storage, projects, checks, commands, sandboxCreates: projects.sandboxCreates, sandboxRemoves: projects.sandboxRemoves, exports, runtime };
}
function activityNames(query) {
  const many = [...query.getAll("sandbox"), ...query.getAll("name")];
  for (const key of ["sandboxes", "names"]) {
    const raw = query.get(key);
    if (raw) many.push(...raw.split(","));
  }
  return many.map((s) => s.trim()).filter(Boolean);
}
async function route(g, method, parts, query, body, signal) {
  const { machines, storage, projects } = g;
  const [api, group, id, sub, ...rest] = parts;
  if (method !== "GET") machines.changed();
  if (api === "api" && group === "doctor" && id) return g.checks.route(method, parts.slice(2), body);
  if (api !== "api" || rest.length) return void 0;
  if (group === "storage" && !id && method === "GET") return storage.view(query.get("fresh") === "1");
  if (group === "storage" && id === "check" && !sub && method === "POST") return storage.check(body ?? {});
  if (group === "stores") {
    if (!id && method === "POST") return storage.createStore(body ?? {});
    if (id === "postgresql" && !sub && method === "POST") return storage.connectPostgresql(body ?? {});
    if (id && sub === "stats" && method === "GET") return projects.storeStats(id);
    if (id && sub === "observations" && method === "GET") return projects.storeObservations(id);
    if (id && sub === "projects" && method === "GET") return projects.storeProjects(id);
    if (id && !sub && method === "DELETE") return storage.removeStore(id, { confirm: query.get("confirm") });
    if (id && sub === "disconnect" && method === "POST") return storage.disconnectStore(id);
    if (id && sub === "connection" && method === "POST") return storage.updateConnection(id, body ?? {});
    if (id && sub === "attach" && method === "POST") return storage.attach(id, body ?? {});
    if (id && sub === "attach-test" && method === "POST") return storage.testAttach(id, body ?? {});
    if (id && sub === "connection-test" && method === "POST") return storage.testConnection(id, body ?? {});
    if (id && sub === "detach" && method === "POST") return storage.detach(id, body ?? {});
    if (id && sub === "check" && method === "GET") return storage.checkStore(id, query.get("machine"));
    if (id && sub === "push" && method === "POST") return storage.push(id, body?.machine);
    if (id && sub === "pull" && method === "POST") return storage.pull(id);
    if (id && sub === "move" && method === "POST") return storage.move(id, body?.machine);
    if (id && sub === "backup" && method === "POST") return storage.backup(id, body ?? {});
    if (id && sub === "compact" && method === "POST") return storage.compact(id);
    if (id && sub === "upgrade" && method === "POST") return storage.upgrade(id);
    return void 0;
  }
  if (group === "buckets") {
    if (!id && method === "POST") return storage.connectBucket(body ?? {});
    if (id && !sub && method === "DELETE") return storage.disconnectBucket(id);
    if (id && sub === "files" && method === "GET") return storage.listBucket(id);
    if (id && sub === "restore" && method === "POST") return storage.restore({ ...body ?? {}, bucket: id });
    return void 0;
  }
  if (group === "storage-jobs" && id && !sub && method === "GET") return storage.job(id);
  if (group === "storage-jobs" && id && sub === "inspect" && method === "POST") return storage.inspect(id);
  if (group === "storage-jobs" && id && sub === "retry" && method === "POST") return storage.retry(id);
  if (group === "storage-jobs" && id && sub === "stop" && method === "POST") return storage.stop(id);
  if (group === "platforms" && !id && method === "GET") return machines.platforms();
  if (group === "metrics" && !id && method === "GET") return machines.metrics.view(query);
  if (group === "sandbox-creates" && !sub) {
    if (!id && method === "GET") return g.sandboxCreates.list();
    if (id && method === "DELETE") return g.sandboxCreates.dismiss(id);
  }
  if (group === "sandbox-creates" && id && sub === "stop" && method === "POST") return g.sandboxCreates.stop(id);
  if (group === "sandbox-removes") {
    if (!id && !sub && method === "GET") return g.sandboxRemoves.list();
    if (!id && !sub && method === "POST") return projects.removeSandbox(body ?? {});
    if (id && sub === "stop" && method === "POST") return g.sandboxRemoves.stop(id);
    if (id && !sub && method === "DELETE") return g.sandboxRemoves.dismiss(id);
  }
  if (group === "sandbox-activity" && !id && !sub && method === "GET") {
    const req = machines.reads.request(query.get("rid"), signal);
    try {
      return await projects.sandboxActivity(activityNames(query), req.signal);
    } finally {
      req.done();
    }
  }
  if (group === "machine-jobs") {
    if (!id && !sub && method === "GET") return machines.jobs.list();
    if (!id && !sub && method === "POST") return machines.admitJob(body ?? {});
    if (id && !sub && method === "GET") return machines.jobs.get(id);
    if (id && sub === "stop" && method === "POST") return machines.jobs.stop(id);
    if (id && !sub && method === "DELETE") return machines.jobs.dismiss(id);
  }
  if (group === "host-calls") {
    if (!id && !sub && method === "GET") return machines.calls.list();
    if (id && !sub && method === "GET") return machines.calls.get(id);
    if (id && sub === "stop" && method === "POST") return machines.calls.stop(id);
  }
  if (group === "machines") {
    if (!id && !sub && method === "GET") return machines.view(query.get("fresh") === "1");
    if (id && sub === "inspect" && method === "GET") return machines.inspect(id);
    if (id && sub === "log" && method === "GET") return machines.machineLog(id, query, signal);
    if (id && sub === "files" && method === "GET") return machines.machineFiles(id, query, signal);
    if (id && sub === "stats" && method === "GET") return machines.machineStats(id);
    if (id && sub === "space" && method === "GET") return machines.machineSpace(id, query);
    if (id && sub === "sandbox-space" && method === "GET") return machines.sandboxSpace(id, query);
    if (id && sub === "sandbox-images" && method === "GET") return machines.sandboxImages(id);
    if (id && sub === "prune-images" && method === "POST") return machines.pruneImages(id, body ?? {});
    if (id && sub === "update" && method === "POST") return machines.update(id, body);
    if (id && sub === "stores" && method === "POST") return machines.moveStore(body?.store, id, body?.made === true);
  }
  if (group === "status" && !id && method === "GET") return projects.status(await g.runtime());
  if (group === "projects") {
    if (!id) {
      if (method === "GET") return projects.list(query.get("fresh") === "1");
      if (method === "POST") return projects.create(body);
      return void 0;
    }
    const projectId = query.get("projectId");
    if (projectId) await g.host.assertProjectIdentity?.(id, projectId);
    if (!sub && method === "GET") return projects.state(id);
    if (!sub && method === "DELETE") return projects.remove(id);
    if (sub === "sandboxes" && method === "POST") return projects.createSandbox(id, body ?? {});
    if (sub === "close-sandboxes" && method === "POST") return projects.closeSandboxes(id, { force: body?.force === true });
    if (method !== "GET") return void 0;
    const branch = query.get("branch") ?? "main";
    if (sub === "history") return projects.history(id, query);
    if (sub === "storage") return projects.projectStorage(id, query);
    if (sub === "size") return projects.projectSize(id, query);
    if (sub === "branches") return projects.branches(id, query);
    if (sub === "file-query") return projects.fileQuery(id, query);
    if (sub === "stats") return projects.projectStats(id, query);
    if (sub === "commits") return projects.commits(id, branch, query.get("limit"));
    if (sub === "branch-commits") return projects.branchCommits(id, query.getAll("branch"));
    if (sub === "sandboxes") return projects.sandboxes(id, query);
    if (sub === "fs") return projects.listDir(id, branch, query.get("path") ?? "/", query.get("pin"), query.get("pos") ?? 0);
    if (sub === "file") return projects.file(id, branch, query.get("path"), query.get("pin"), query.get("line") ?? 1);
    return void 0;
  }
  if (group === "sandboxes" && !id && method === "POST") return projects.createEnvironment(body ?? {});
  if (group === "sandboxes" && id && sub === "log" && method === "GET") return machines.sandboxLog(id, query, signal);
  if (group === "sandboxes" && id && sub === "files" && method === "GET") return machines.sandboxFiles(id, query, signal);
  if (group === "sandboxes" && id && !sub && method === "GET") return projects.sandbox(id);
  if (group === "sandboxes" && id && sub === "commands" && method === "GET") return g.commands.list(id);
  if (group === "workspaces" && !id && method === "GET") {
    const machine = query.get("machine");
    if (!machine) throw httpError(400, "InvalidInput", "Name the machine: ?machine=<name>.");
    return { items: await machineWorkspaces(projects.lfs, machine) };
  }
  if (group === "workspaces" && id && sub === "commands" && method === "GET") return g.commands.listWorkspace(id);
  if (group === "workspaces" && id && sub === "commands" && method === "POST") return g.commands.start(id, body ?? {});
  if (group === "workspaces" && id && sub === "cancel" && method === "POST") return g.commands.cancel(id, body ?? {});
  if (group === "workspaces" && id && sub === "commit" && method === "POST") {
    const sandbox = sandboxOfWs(id);
    const message = typeof body?.message === "string" && body.message.trim() ? body.message.trim().slice(0, 4096) : void 0;
    const lfs = projects.lfs;
    try {
      return await lfs.workspace.commit(id, { detail: true, ...message ? { message } : {} });
    } finally {
      invalidateSandbox(lfs, sandbox);
    }
  }
  if (group === "sandboxes" && id && sub === "workspaces" && method === "POST") return projects.mount(id, body ?? {});
  if (group === "workspaces" && id && sub === "status" && method === "GET") return projects.lfs.workspace.status(id, { detail: true });
  if (group === "workspaces" && id && sub === "changes" && method === "GET") return workspaceChanges(g.host, projects.lfs, id, query);
  if (group === "workspaces" && id && sub === "files" && method === "GET") return workspaceFolder(g.host, projects.lfs, id, query);
  if (group === "workspaces" && id && sub === "change" && method === "POST") {
    return workspaceChange({ file: (p, b, path, at, line) => projects.file(p, b, path, at, line), exec: (ws, command2, o) => projects.background.run(ws, o, (opts) => projects.lfs.workspace.exec(ws, command2, opts)) }, id, body ?? {});
  }
  if (group === "workspaces" && id && !sub && method === "DELETE") {
    const force = query.get("force") === "1";
    sandboxOfWs(id);
    if (!force) g.commands.assertIdle(id, "Cancel it first, or force the unmount.");
    const result = await projects.unmount(id, { discard: query.get("discard") === "1", force });
    g.commands.unmounted(id);
    return result;
  }
  if (group === "project-sources" && id === "check" && !sub && method === "POST") return projects.checkSource(body ?? {});
  if (group === "project-inits" && !id && method === "GET") return projects.initJobs();
  if (group === "project-inits" && id && !sub && method === "GET") return projects.init(id);
  if (group === "project-inits" && id && sub === "stop" && method === "POST") return projects.stopInit(id);
  if (group === "project-exports") {
    if (!id && method === "GET") return g.exports.list(query.get("project"));
    if (!id && method === "POST") return g.exports.start(body ?? {});
    if (id && !sub && method === "GET") return g.exports.get(id);
    if (id && sub === "stop" && method === "POST") return g.exports.stop(id);
    if (id && sub === "reveal" && method === "POST") return g.exports.reveal(id);
    if (id && !sub && method === "DELETE") return g.exports.dismiss(id);
  }
  return void 0;
}
async function handle(g, request2, signal) {
  const method = String(request2?.method ?? "GET").toUpperCase();
  let url;
  try {
    url = new URL(String(request2?.path ?? "/"), "http://127.0.0.1");
  } catch {
    return { status: 400, body: { code: "InvalidInput", message: "bad request URL" } };
  }
  let parts;
  try {
    parts = url.pathname.split("/").filter(Boolean).map(decodeURIComponent);
  } catch {
    return { status: 400, body: { code: "InvalidInput", message: "bad path encoding" } };
  }
  try {
    let body = {};
    if (method === "POST" && request2.body !== void 0 && request2.body !== null) {
      if (typeof request2.body === "string") {
        try {
          body = JSON.parse(request2.body);
        } catch {
          throw httpError(400, "InvalidInput", "Invalid JSON request body.");
        }
      } else body = request2.body;
    }
    const answer = await route(g, method, parts, url.searchParams, body, signal);
    if (answer === void 0) return { status: 404, body: { code: "NotFound", message: `no route ${method} ${url.pathname}` } };
    if (answer instanceof Answer) return { status: answer.status, body: wire(answer.body) ?? null };
    return { status: 200, body: wire(answer) ?? null };
  } catch (error) {
    const answer = errorAnswer(error);
    if (answer.status >= 500 && answer.status !== 503 && !EXPECTED.has(String(answer.body.code))) g.host.log(`${method} ${url.pathname}: ${error?.stack ?? answer.body.message}`);
    return answer;
  }
}

// src/host/routes/index.ts
var name2 = "dsh-layerfs-routes";
var inject2 = ["layerfs", "layerfsRemote"];
function apply2(ctx) {
  const logger = ctx.logger("layerfs-routes");
  const host = {
    lfs: () => ctx.layerfs.lfs,
    home: ctx.layerfs.home,
    root: ctx.layerfs.state,
    folder: ctx.layerfs.folder,
    secrets: ctx.layerfs.secrets,
    jobs: ctx.layerfs.jobDir,
    stats: ctx.layerfs.statDir,
    cli: () => ctx.layerfs.cli,
    daemon: () => ctx.layerfs.daemon,
    bundle: () => ctx.layerfs.bundle,
    discover: () => ctx.layerfs.discovery(),
    emit: (type, data) => ctx.layerfs.emit(type, data),
    assertProjectIdentity: async (project, projectId) => {
      const catalog = new SessionRecords(ctx).catalog;
      if (!catalog) throw new Error("Project identity service is unavailable");
      return catalog.assert(project, projectId);
    },
    projectRemoving: async (project) => {
      await ctx.get("layerfsSessions")?.closeProject(project);
    },
    projectRemoved: async (project) => {
      await ctx.get("layerfsSessions")?.forgetProject(project);
    },
    forSession: (session, project, kind, run) => {
      const sessions = ctx.get("layerfsSessions");
      if (!sessions?.forSession) throw new Error("The conversation service is unavailable");
      return sessions.forSession(session, project, kind, run);
    },
    // A Sandbox an earlier build made for a conversation (`dsh-<id>`) still names it; its close retires it.
    sessionOf: (name5) => sessionOfSandbox(name5, ctx.get("layerfsSessions")?.state?.read?.()?.sessions),
    closeSessionSandbox: async (name5) => !!await ctx.get("layerfsSessions")?.closeSessionSandbox?.(name5),
    labelTags: async (commands) => {
      const out = {};
      for (const line of await label(ctx, commands.map(({ tag, caller }) => ({ tag, ...caller ? { caller } : {} })))) if (line.tag && line.dsh) out[line.tag] = line.dsh;
      return out;
    },
    log: (line) => logger.warn(line)
  };
  const groups = createGroups(host, () => ctx.layerfs.status());
  groups.machines.metrics.start();
  ctx.effect(() => ctx.layerfs.changes.on((change) => {
    if (touches(change, ["machine"])) groups.machines.metrics.relist();
    if (touches(change, ["machine", "sandbox", "workspace", "store"])) groups.machines.changed();
    if (touches(change, ["store", "backup", "project", "machine"])) groups.storage.changed();
    const wrote = ledgerWrites(change);
    if (wrote) groups.projects.historyWritten(wrote);
    if (hasCall(change, ["workspace.mount", "workspace.unmount"])) ctx.layerfs.emit("layerfs-workspaces-changed", change.projects.length === 1 ? { project: change.projects[0] } : {});
  }), "dsh-layerfs: routes follow LayerFS changes");
  ctx.effect(() => () => {
    groups.machines.metrics.stop();
    groups.storage.close();
    groups.checks.close();
    groups.exports.close();
    void groups.projects.close();
  }, "dsh-layerfs: routes state");
  ctx.layerfsRemote.operate(ctx, {
    // a page's read may be answered from what was read since the last change (cli.ts PAGE_KEEP_MS)
    http: (args, signal) => String(args?.method ?? "GET").toUpperCase() === "GET" ? pageRead(() => handle(groups, args ?? {}, signal)) : handle(groups, args ?? {}, signal),
    // The page stopped waiting for a monitoring read it named with `?rid=` (a left tab, a collapsed folder):
    // queued, the read leaves the inspect lane without a process; running, its process is ended.
    // Not a route: a POST would mark the machines view changed and drop its shared read.
    "inspect.cancel": (args) => ({ cancelled: groups.machines.reads.cancel(args?.rid) })
  });
}

// src/host/sessions/index.ts
var sessions_exports = {};
__export(sessions_exports, {
  LAYERFS_NOTE: () => LAYERFS_NOTE,
  apply: () => apply3,
  inject: () => inject3,
  name: () => name3
});
import { existsSync as existsSync18, statSync as statSync12 } from "node:fs";
import { dirname as dirname13, join as join28 } from "node:path";
import { pathToFileURL as pathToFileURL2 } from "node:url";

// src/host/sessions/own-workspaces.ts
var FRESH_MS2 = 6e4;
var WARM_WAIT_MS = 1500;
var NOTE_MAX = 8;
var text5 = (v) => typeof v === "string" && v ? v : null;
function ownRows(items, caller) {
  return items.filter((w) => w && typeof w.workspace === "string" && w.caller === caller).sort((a, b) => String(b.mounted_at ?? "").localeCompare(String(a.mounted_at ?? ""))).map((w) => ({ ws: w.workspace, project: text5(w.project), branch: text5(w.branch) }));
}
function ownWorkspacesNote(rows) {
  if (!rows.length) return "";
  const shown = rows.slice(0, NOTE_MAX);
  return [
    "## Your LayerFS Workspaces",
    "These Workspaces are mounted for this conversation (LayerFS records it as their caller), some by the person from its Workspaces tab. Work in them: run commands with `\"$DSH_LAYERFS_CLI\" workspace exec <workspace> '<command>'`, edit with `file` calls, and commit with `workspace commit` when the person asks.",
    ...shown.map((r) => `- \`${r.ws}\`${r.project ? `: project \`${r.project}\`` : ""}${r.branch ? `, Branch \`${r.branch}\`` : ""}`),
    ...rows.length > shown.length ? [`- and ${rows.length - shown.length} more (\`"$DSH_LAYERFS_CLI" workspace list --by "$DSH_LAYERFS_CALLER"\`)`] : []
  ].join("\n");
}
var OwnWorkspaces = class {
  /** @param list - one `workspace list --detail --by <caller>` read, every page. */
  constructor(list3, now = Date.now) {
    this.list = list3;
    this.now = now;
  }
  list;
  now;
  kept = /* @__PURE__ */ new Map();
  reading = /* @__PURE__ */ new Map();
  changed = 0;
  /** A mount or unmount was logged: every conversation's rows are read again before its next step. */
  stale() {
    this.changed = this.now();
  }
  /** The rows known now for `root` (none before the first read). */
  rows(root) {
    return this.kept.get(root)?.rows ?? [];
  }
  /** Read `root`'s rows again when old or stale, waiting at most `waitMs`. Never throws. */
  async warm(root, caller, waitMs = WARM_WAIT_MS) {
    const had = this.kept.get(root);
    if (had && this.now() - had.at < FRESH_MS2 && had.at > this.changed) return;
    let read = this.reading.get(root);
    if (!read) {
      const started = this.now();
      read = this.list(caller).then((items) => {
        this.kept.set(root, { at: started, rows: ownRows(items, caller) });
      }).catch(() => {
      }).finally(() => this.reading.delete(root));
      this.reading.set(root, read);
    }
    let timer;
    await Promise.race([read, new Promise((resolve6) => {
      timer = setTimeout(resolve6, waitMs);
    })]);
    if (timer) clearTimeout(timer);
  }
};

// src/shared/session-branch.ts
function compactSessionId(sessionId) {
  return sessionId.replace(/^session-/, "").replace(/[^A-Za-z0-9]/g, "").toLowerCase();
}
var own = { kind: "own" };
var resumed = { kind: "resume" };
var other = { kind: "other" };
var isDigits = (text8) => {
  for (let i = 0; i < text8.length; i++) {
    const c = text8.charCodeAt(i);
    if (c < 48 || c > 57) return false;
  }
  return true;
};
var isHex = (text8) => {
  for (let i = 0; i < text8.length; i++) {
    const c = text8.charCodeAt(i);
    if (!(c >= 48 && c <= 57 || c >= 97 && c <= 102 || c >= 65 && c <= 70)) return false;
  }
  return true;
};
function describeBranch(sessionId, branch) {
  if (!branch) return other;
  const prefix = `dsh.${compactSessionId(sessionId)}`;
  if (branch === prefix) return own;
  if (!branch.startsWith(prefix)) return other;
  const suffix = branch.slice(prefix.length);
  if (suffix.startsWith(".resume.")) {
    const hex = suffix.slice(".resume.".length);
    return hex.length >= 8 && isHex(hex) ? resumed : other;
  }
  if (suffix.startsWith(".r")) {
    const generation = suffix.slice(2);
    if (!generation || !isDigits(generation)) return other;
    const restore = Number(generation);
    return Number.isSafeInteger(restore) ? { kind: "restore", restore } : other;
  }
  return other;
}
function branchFields(sessionId, branch) {
  const { kind, restore } = describeBranch(sessionId, branch);
  return restore === void 0 ? { branchKind: kind } : { branchKind: kind, restore };
}

// src/host/sessions/catalog.ts
import { createHash as createHash7, randomUUID as randomUUID5 } from "node:crypto";
import { existsSync as existsSync11, mkdirSync as mkdirSync11, readFileSync as readFileSync11, renameSync as renameSync9, writeFileSync as writeFileSync8 } from "node:fs";
import { dirname as dirname8, join as join21 } from "node:path";
var PROJECT_BRANCH_PREFIX = "dsh.project.";
var UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
var UNCLAIMED = "unclaimed:";
function uuidOfBranches(names) {
  const ids = names.filter((name5) => name5.startsWith(PROJECT_BRANCH_PREFIX)).map((name5) => name5.slice(PROJECT_BRANCH_PREFIX.length)).filter((id) => UUID.test(id)).sort();
  return ids[0] ?? null;
}
var keyOf3 = (info2) => info2.project ?? `${info2.store}/${info2.name}`;
var viewOf = (info2, project) => {
  const key = info2?.project ?? project;
  const at = typeof info2?.created_at === "string" ? Date.parse(info2.created_at) : NaN;
  return { ...info2, project: key, name: String(key).split("/")[1], kind: info2?.engine ?? null, created: Number.isFinite(at) ? at : null };
};
var createdText = (info2) => typeof info2?.created_at === "string" && info2.created_at ? info2.created_at : typeof info2?.created === "number" && Number.isFinite(info2.created) ? new Date(info2.created).toISOString() : null;
function liveOf3(rows, stores) {
  return {
    projects: new Map(rows.map((info2) => [keyOf3(info2), createdText(info2)])),
    down: new Set(stores.filter((s) => typeof s?.state === "string" && DOWN_STATES.has(s.state)).map((s) => String(s.store)))
  };
}
var GONE_MS = 10 * 6e4;
var UNCLAIMED_MS = 30 * 6e4;
var FAILING_MS = 6e4;
var DOWN_STATES = /* @__PURE__ */ new Set(["broken", "blocked"]);
var changed = () => new CliError("ProjectIdentityChanged", "This name now refers to another project. The original conversation remains available; recover its original project before continuing.");
var ProjectCatalog = class {
  constructor(lfs, root) {
    this.lfs = lfs;
    this.path = join21(root, "projects.json");
  }
  lfs;
  path;
  /** address -> when and how LayerFS last answered it as removed (GONE_MS) */
  gone = /* @__PURE__ */ new Map();
  /** `<address>\0<created>` -> when a listing last read it as unclaimed (UNCLAIMED_MS) */
  unclaimed = /* @__PURE__ */ new Map();
  /** `<address>\0<created>` -> when and why a listing's identity read last failed (FAILING_MS) */
  failing = /* @__PURE__ */ new Map();
  /** The listing in flight: every open page's timer asks at once, and they share one read. */
  listing = null;
  read() {
    if (!existsSync11(this.path)) return {};
    const value = JSON.parse(readFileSync11(this.path, "utf8"));
    if (value.version !== 1 || !value.projects || typeof value.projects !== "object" || Array.isArray(value.projects)) throw new Error("Invalid project catalog");
    return value.projects;
  }
  write(projects) {
    mkdirSync11(dirname8(this.path), { recursive: true });
    const temporary = `${this.path}.${randomUUID5()}.tmp`;
    writeFileSync8(temporary, JSON.stringify({ version: 1, projects }, null, 2), { mode: 384 });
    renameSync9(temporary, this.path);
  }
  retained() {
    return Object.values(this.read());
  }
  get(id) {
    return this.read()[id];
  }
  remember(row) {
    const all = this.read();
    all[row.projectId] = row;
    this.write(all);
    return row;
  }
  reading = /* @__PURE__ */ new Map();
  /** The last `project list` as names and creation times, with the Stores reported down; null until read or after a change. */
  live = null;
  liveRead = null;
  /** Moves on every {@link forgetLive}: a listing that started before it is not kept. */
  liveGeneration = 0;
  /** A project or Store changed (LayerFS's call log, a removal here): the next identity read lists the projects again. */
  forgetLive() {
    this.live = null;
    this.liveRead = null;
    this.liveGeneration++;
  }
  /**
   * The projects LayerFS lists now, by name with their creation time
   * (`created_at`), and the Stores it reports down (their projects may be
   * missing from the list without being gone). One listing is shared by every
   * caller and kept until {@link forgetLive}; `cached` answers only what is kept
   * (no CLI call). Null when the listing failed.
   */
  liveProjects({ cached = false } = {}) {
    if (this.live || cached) return Promise.resolve(this.live);
    if (!this.liveRead) {
      const generation = this.liveGeneration;
      this.liveRead = (async () => {
        try {
          const rows = (await pages((paging) => this.lfs().project.list({ ...paging, detail: true }))).map((info2) => viewOf(info2));
          const stores = await this.lfs().store.list({ detail: true }).then((answer) => answer?.items ?? [], () => []);
          const live = liveOf3(rows, stores);
          if (generation === this.liveGeneration) this.live = live;
          return live;
        } catch {
          return null;
        } finally {
          if (generation === this.liveGeneration) this.liveRead = null;
        }
      })();
    }
    return this.liveRead;
  }
  /**
   * The creation time of the live project at `project` (`created_at`): from the
   * kept listing, else one `project get` (a project made since). Null when it
   * cannot be read, undefined when LayerFS answers that there is none.
   */
  async createdOf(project) {
    const live = await this.liveProjects();
    if (live?.projects.has(project)) return live.projects.get(project) ?? null;
    try {
      const created = createdText(await this.lfs().project.get(project, { detail: true }));
      this.live?.projects.set(project, created);
      return created;
    } catch (error) {
      return error?.code === "NotFound" || error?.code === "NoSuchStore" ? void 0 : null;
    }
  }
  /**
   * Branches of these projects changed (LayerFS's call log, changes.ts), or of
   * any project (`null`): a listing reads their identity Branches again.
   */
  changed(projects) {
    if (!projects) {
      this.unclaimed.clear();
      return;
    }
    for (const map of [this.unclaimed, this.failing]) for (const key of [...map.keys()]) if (projects.includes(key.slice(0, key.indexOf("\0")))) map.delete(key);
  }
  /**
   * The UUID on the project's branches, or null when it has none. Concurrent
   * lookups of one project share one read: parallel subagents all resolve their
   * parent's project as they start.
   */
  uuidOf(project) {
    let read = this.reading.get(project);
    if (!read) {
      read = this.readUuid(project).finally(() => this.reading.delete(project));
      this.reading.set(project, read);
    }
    return read;
  }
  /** One fresh read of the project's identity Branches (`branch list --prefix dsh.project.`); one attempt. */
  async readUuid(project) {
    const branches = await pages((paging) => this.lfs().branch.list(project, { prefix: "dsh.project.", ...paging }));
    return uuidOfBranches(branches.map((b) => String(b?.branch ?? b)));
  }
  observe(info2, id) {
    const key = keyOf3(info2);
    const name5 = info2.name ?? key.split("/")[1];
    return this.remember({
      projectId: id,
      identity: { id, name: name5, created: info2.created },
      key,
      name: name5,
      store: info2.store ?? key.split("/")[0],
      kind: info2.kind ?? null,
      machine: info2.machine ?? null,
      created: info2.created ?? null,
      lastSeen: Date.now()
    });
  }
  /**
   * The live project at `project` with the UUID an earlier build left on it.
   * A project with none is refused `ProjectIdentityChanged`: no identity is ever minted.
   */
  async resolve(project) {
    const info2 = viewOf(await this.lfs().project.get(project, { detail: true }), project);
    const id = await this.uuidOf(project);
    if (!id) throw changed();
    return this.observe(info2, id);
  }
  /**
   * The project at `project` must still be `expected`. An `unclaimed:` id from a
   * listing names its address: the live project there is accepted as it is
   * (with the UUID it carries, if any). Read only.
   */
  async assert(project, expected) {
    if (expected.startsWith(UNCLAIMED)) {
      if (expected !== `${UNCLAIMED}${project}`) throw changed();
      const info2 = viewOf(await this.lfs().project.get(project, { detail: true }), project);
      const id = await this.uuidOf(project);
      if (id) return this.observe(info2, id);
      return {
        projectId: expected,
        key: project,
        name: info2.name ?? project.split("/")[1],
        store: info2.store ?? project.split("/")[0],
        kind: info2.kind ?? null,
        machine: info2.machine ?? null,
        created: info2.created ?? null,
        lastSeen: Date.now()
      };
    }
    const live = await this.resolve(project);
    if (live.projectId !== expected) throw changed();
    return live;
  }
  /**
   * Every live project with its UUID, plus remembered projects that are gone,
   * moved or replaced. A project with no UUID marker is listed as
   * `unclaimed:<store>/<project>`. A remembered
   * `(address, created)` pair reuses its UUID without reading branches again.
   */
  list() {
    if (!this.listing) this.listing = this.listOnce().finally(() => {
      this.listing = null;
    });
    return this.listing.then((rows) => [...rows]);
  }
  async listOnce() {
    const retained = this.retained();
    let live;
    try {
      live = (await pages((paging) => this.lfs().project.list({ ...paging, detail: true }))).map((info2) => viewOf(info2));
    } catch (error) {
      if (!retained.length) throw error;
      return retained.map((row) => ({ ...row, catalogState: "unavailable", catalogError: String(error?.message ?? error), storeState: null }));
    }
    const generation = this.liveGeneration;
    const stores = await this.lfs().store.list({ detail: true }).then((answer) => {
      if (generation === this.liveGeneration) this.live = liveOf3(live, Array.isArray(answer?.items) ? answer.items : []);
      return answer;
    }).then((answer) => new Map((Array.isArray(answer?.items) ? answer.items : []).map((s) => [String(s?.store), {
      state: typeof s?.state === "string" ? s.state : null,
      reason: typeof s?.reason === "string" ? s.reason : typeof s?.blocked_by?.reason === "string" ? s.blocked_by.reason : null
    }])), () => null);
    const down = (store) => {
      const s = stores?.get(store);
      return s?.state && DOWN_STATES.has(s.state) ? `${store}: ${[s.state, s.reason].filter(Boolean).join(" \xB7 ")}` : null;
    };
    const listed = /* @__PURE__ */ new Set();
    const rows = [];
    const seen = /* @__PURE__ */ new Map();
    for (const info2 of live) {
      const key = keyOf3(info2);
      const store = info2.store ?? key.split("/")[0];
      const known3 = retained.find((row2) => row2.key === key && row2.created === info2.created && !row2.projectId.startsWith(UNCLAIMED));
      let id = known3?.projectId ?? null;
      let failure;
      const unclaimedKey = `${key}\0${info2.created ?? ""}`;
      const checked = this.unclaimed.get(unclaimedKey);
      const failed = this.failing.get(unclaimedKey);
      const storeDown = down(store);
      if (!id && storeDown) failure = storeDown;
      else if (!id && failed && Date.now() - failed.at < FAILING_MS) failure = failed.message;
      else if (!id && !(checked !== void 0 && Date.now() - checked < UNCLAIMED_MS)) {
        id = await this.uuidOf(key).catch((error) => {
          failure = error;
          return null;
        });
        if (failure) this.failing.set(unclaimedKey, { at: Date.now(), message: String(failure?.message ?? failure) });
        else this.failing.delete(unclaimedKey);
        if (!id && !failure) this.unclaimed.set(unclaimedKey, Date.now());
      }
      if (id) this.unclaimed.delete(unclaimedKey);
      listed.add(unclaimedKey);
      const storeState = stores?.get(store)?.state ?? null;
      const base = { key, name: info2.name ?? key.split("/")[1], store, kind: info2.kind ?? null, machine: info2.machine ?? null, created: info2.created ?? null, lastSeen: Date.now(), storeState };
      if (!id) {
        rows.push({ ...base, projectId: `${UNCLAIMED}${key}`, catalogState: failure ? "unavailable" : "available", ...failure ? { catalogError: String(failure?.message ?? failure) } : {} });
        continue;
      }
      const row = known3 && known3.projectId === id ? { ...known3, ...base } : this.observe(info2, id);
      if (seen.has(id)) {
        rows.push({ ...row, ...base, catalogState: "identity-mismatch", catalogError: `This project carries the same identity as ${seen.get(id)} (a restored copy?). Conversations stay with ${seen.get(id)}.` });
        continue;
      }
      seen.set(id, key);
      rows.push({ ...row, ...base, catalogState: "available" });
    }
    for (const map of [this.unclaimed, this.failing]) for (const key of map.keys()) if (!listed.has(key)) map.delete(key);
    for (const row of retained) {
      if (row.projectId.startsWith(UNCLAIMED) || seen.has(row.projectId)) continue;
      const replaced = live.some((info2) => keyOf3(info2) === row.key);
      if (replaced) {
        rows.push({ ...row, storeState: null, catalogState: "identity-mismatch", catalogError: "This name now refers to a different project." });
        continue;
      }
      const store = row.store ?? row.key.split("/")[0];
      if (stores) {
        const listed2 = stores.get(store);
        if (!listed2 || listed2.state === "ready") {
          rows.push({ ...row, storeState: null, catalogState: "removed", catalogError: listed2 ? `${row.key} is no longer in ${store}.` : `The Store ${store} no longer exists.` });
          continue;
        }
        const why = down(store);
        if (why) {
          rows.push({ ...row, storeState: listed2.state, catalogState: "unavailable", catalogError: why });
          continue;
        }
      }
      const known3 = this.gone.get(row.key);
      if (known3 && Date.now() - known3.at < GONE_MS) {
        rows.push({ ...row, storeState: null, catalogState: "removed", catalogError: known3.message });
        continue;
      }
      try {
        await this.lfs().project.get(row.key);
        this.gone.delete(row.key);
        rows.push({ ...row, storeState: null, catalogState: "identity-mismatch", catalogError: "This name now refers to a different project." });
      } catch (error) {
        const removed = error?.code === "NotFound" || error?.code === "NoSuchStore";
        if (removed) this.gone.set(row.key, { at: Date.now(), message: String(error?.message ?? error) });
        else this.gone.delete(row.key);
        rows.push({ ...row, storeState: null, catalogState: removed ? "removed" : "unavailable", catalogError: String(error?.message ?? error) });
      }
    }
    return rows;
  }
};

// src/host/sessions/service.ts
import { Service as Service2 } from "@deepseek-ai/cordis";
import { existsSync as existsSync13, mkdirSync as mkdirSync13, readFileSync as readFileSync13, realpathSync as realpathSync5, writeFileSync as writeFileSync10 } from "node:fs";
import { join as join22 } from "node:path";

// src/host/sessions/state.ts
var initialState = () => ({ version: 1, projects: {}, sessions: {}, checkpoints: {}, mirror: {}, parents: {} });

// src/shared/pg-failure.ts
function missingPrivilege(message) {
  const m = /\brole\s+(.+?)\s+lacks\s+(.+?)(?:\s+\((\d+)\s+privilege\(s\)\s+missing(?:\s+in\s+all)?\))?$/i.exec((message ?? "").trim());
  if (!m) return null;
  return { role: m[1].trim(), privilege: m[2].trim(), count: m[3] ? Number(m[3]) : null };
}
var isLoginRejection = (code, text8) => code === "Rejected" || /\bRejected\b/i.test(text8) || /password authentication failed|authentication failed|SQLSTATE 28/i.test(text8);
function classifyPgFailure(code, message, step) {
  const text8 = message ?? "";
  if (step === "record" || code === "Outdated") return "record";
  if (/pack persistence:\s*Refused\s*\{\s*status:\s*"Closed"\s*\}/i.test(text8)) return "daemon_dns";
  if (step === "database" || /SQLSTATE 3D000/i.test(text8) || text8.includes("holds another Store than")) return "store";
  if (step === "authentication" || step === "login") return "login";
  if (step === "transport" || step === "handshake") return "server";
  if (/\black(s)?\b/i.test(text8) && (code === "Denied" || step === "write" || step === "store" || /\brole\s+.+?\s+lacks\b/i.test(text8))) return "privilege";
  if (isLoginRejection(code, text8)) return "login";
  if (/the server refused the session|PostgreSQL server refused the connection/i.test(text8)) return null;
  if (code === "Unavailable") return "server";
  if (code === "Unknown" && /did not answer in time|timed out/i.test(text8)) return "server";
  if (/cannot reach PostgreSQL Store|PostgreSQL server unreachable|cannot reach the server at|PostgreSQL connection not established|did not answer|timed out|connection refused|no connection to the server|ECONNREFUSED|ETIMEDOUT/i.test(text8)) return "server";
  return null;
}

// src/host/sessions/availability.ts
function firstFailedReachError(row) {
  if (row?.reach?.ok === false && typeof row.reach.error === "string" && row.reach.error) return row.reach.error;
  const conns = Array.isArray(row?.machines) ? row.machines : [];
  for (const c of conns) {
    if (c?.reached === "failed" && typeof c?.reach?.error === "string" && c.reach.error) return c.reach.error;
  }
  return void 0;
}
function classifyStore(row, live) {
  if (!row) {
    return {
      state: "removed",
      reason: "The project Store is no longer listed in this LayerFS home. Conversation history is retained.",
      failure: { code: "store_removed" }
    };
  }
  const storeName = typeof row.store === "string" ? row.store : void 0;
  const name5 = storeName ? `Store ${storeName}` : "the project Store";
  const recordBroken = row.state === "broken" && row.reason !== "unreachable";
  const x = live && !(recordBroken && (live.state ?? "ready") === "ready") ? live : row;
  const state = typeof x.state === "string" ? x.state : "ready";
  const op = x.op;
  const fixLine = typeof x.fix === "string" && x.fix ? x.fix : void 0;
  const fix = fixLine ? ` Fix: ${fixLine}` : "";
  const isPg = row.engine === "postgresql" || x.engine === "postgresql";
  if (state === "blocked") {
    const why = x.blocked_by?.reason;
    const machine = typeof x.blocked_by?.machine === "string" ? x.blocked_by.machine : void 0;
    const words = !why ? "not ready" : why === "failed" ? "unreadable: LayerFS cannot read its record" : String(why).replace(/_/g, " ");
    return {
      state: "unavailable",
      reason: `The machine of ${name5}${machine ? ` (${machine})` : ""} is ${words}.`,
      failure: { code: "machine_blocked", ...storeName ? { store: storeName } : {}, ...machine ? { machine } : {}, ...why ? { reason: String(why) } : {} }
    };
  }
  if (state === "broken") {
    if (x.reason === "unresolved") {
      return {
        state: "unavailable",
        reason: `An earlier operation on ${name5} left an uncertain outcome; resolve it on its Store page.${fix}`,
        failure: { code: "store_unresolved", ...storeName ? { store: storeName } : {}, ...fixLine ? { fix: fixLine } : {} }
      };
    }
    if (isPg) {
      if (row.password_saved === false) {
        return {
          state: "unavailable",
          reason: `PostgreSQL ${name5} has no saved password; give one with Edit connection on its Store page.${fix}`,
          failure: { code: "pg_no_login", ...storeName ? { store: storeName } : {}, ...fixLine ? { fix: fixLine } : {} }
        };
      }
      if (x.reason === "outdated") {
        return {
          state: "unavailable",
          reason: `PostgreSQL ${name5}\u2019s record is out of date; update it on its Store page.${fix}`,
          failure: { code: "pg_outdated", ...storeName ? { store: storeName } : {}, ...fixLine ? { fix: fixLine } : {} }
        };
      }
      const rawDetail = typeof x.message === "string" && x.message || firstFailedReachError(x) || firstFailedReachError(row);
      const kind = classifyPgFailure(void 0, rawDetail);
      if (kind === "login") {
        return {
          state: "unavailable",
          reason: `PostgreSQL ${name5} failed to sign in (wrong user or password); fix them with Edit connection on its Store page.${fix}`,
          failure: { code: "pg_wrong_login", ...storeName ? { store: storeName } : {}, ...rawDetail ? { detail: rawDetail } : {}, ...fixLine ? { fix: fixLine } : {} }
        };
      }
      if (kind === "privilege") {
        const priv = missingPrivilege(rawDetail);
        const detail = priv ? `${priv.role} lacks ${priv.privilege}` : rawDetail;
        return {
          state: "unavailable",
          reason: `PostgreSQL ${name5} is missing a required database privilege${detail ? ` (${detail})` : ""}; grant it, or change the user with Edit connection on its Store page.${fix}`,
          failure: { code: "pg_privilege", ...storeName ? { store: storeName } : {}, ...detail ? { detail } : {}, ...fixLine ? { fix: fixLine } : {} }
        };
      }
      if (kind === "store") {
        return {
          state: "unavailable",
          reason: `PostgreSQL ${name5}\u2019s database does not match this Store; edit its connection on its Store page.${fix}`,
          failure: { code: "pg_store_mismatch", ...storeName ? { store: storeName } : {}, ...rawDetail ? { detail: rawDetail } : {}, ...fixLine ? { fix: fixLine } : {} }
        };
      }
      if (kind === "daemon_dns") {
        return {
          state: "unavailable",
          reason: `Sessions cannot resolve the database hostname of PostgreSQL ${name5}; switch localhost to 127.0.0.1 on its Store page.${fix}`,
          failure: { code: "pg_daemon_dns", ...storeName ? { store: storeName } : {}, ...rawDetail ? { detail: rawDetail } : {}, ...fixLine ? { fix: fixLine } : {} }
        };
      }
      if (x.reason === "unreachable" || kind === "server") {
        return {
          state: "unavailable",
          reason: `PostgreSQL ${name5} could not reach its server; check its connection on its Store page.${fix}`,
          failure: { code: "pg_unreachable", ...storeName ? { store: storeName } : {}, ...rawDetail ? { detail: rawDetail } : {}, ...fixLine ? { fix: fixLine } : {} }
        };
      }
    }
    if (x.reason === "missing") {
      return {
        state: "unavailable",
        reason: `The file of ${name5} is missing.${fix}`,
        failure: { code: "store_missing_file", ...storeName ? { store: storeName } : {}, ...fixLine ? { fix: fixLine } : {} }
      };
    }
    return {
      state: "unavailable",
      reason: `${name5} needs repair (${String(x.reason ?? "broken")}). Check its Store page.${fix}`,
      failure: { code: "store_broken", ...storeName ? { store: storeName } : {}, reason: String(x.reason ?? "broken"), ...fixLine ? { fix: fixLine } : {} }
    };
  }
  if (state === "busy" || op) {
    return {
      state: "transient",
      reason: `The project Store is busy${op?.name ? ` (${op.name})` : ""}.`,
      failure: { code: "store_busy", ...storeName ? { store: storeName } : {}, ...op?.name ? { detail: String(op.name) } : {} }
    };
  }
  if (state === "ready") return { state: "available" };
  return {
    state: "unknown",
    reason: `The project Store reads ${String(state)}.`,
    failure: { code: "store_unknown", ...storeName ? { store: storeName } : {}, reason: String(state) }
  };
}
var storeOf2 = (project) => project?.split("/")[0] || void 0;

// src/host/sessions/bindings.ts
import { existsSync as existsSync12, mkdirSync as mkdirSync12, readFileSync as readFileSync12, renameSync as renameSync10, writeFileSync as writeFileSync9 } from "node:fs";
import { dirname as dirname9 } from "node:path";
var LAST_SAVE_MS = 6e4;
function identityOf(row, live) {
  if (row.removed) return { state: "removed", reason: row.removed };
  if (!live) return { state: "bound" };
  if (!live.projects.has(row.project)) return live.down.has(row.project.split("/")[0]) ? { state: "bound" } : { state: "removed", reason: "gone" };
  const now = live.projects.get(row.project);
  return row.created && now && row.created !== now ? { state: "removed", reason: "renamed" } : { state: "bound" };
}
var time = (iso) => Date.parse(iso) || 0;
var byLast = (a, b) => time(b.last) - time(a.last);
function rowOf(raw) {
  if (!raw || typeof raw !== "object" || typeof raw.session !== "string" || !raw.session || !isProjectName(raw.project)) return null;
  const last = typeof raw.last === "string" && Number.isFinite(Date.parse(raw.last)) ? raw.last : (/* @__PURE__ */ new Date(0)).toISOString();
  return {
    session: raw.session,
    project: raw.project,
    created: typeof raw.created === "string" && raw.created ? raw.created : null,
    branch: typeof raw.branch === "string" && raw.branch ? raw.branch : null,
    last,
    ...raw.removed === "renamed" || raw.removed === "gone" ? { removed: raw.removed } : {}
  };
}
var BindingTable = class {
  constructor(path, onError = () => {
  }) {
    this.path = path;
    this.onError = onError;
  }
  path;
  onError;
  data;
  /** Every row (shared: read, do not mutate). */
  rows() {
    if (!this.data) {
      let raw;
      try {
        raw = this.path && existsSync12(this.path) ? JSON.parse(readFileSync12(this.path, "utf8")) : void 0;
      } catch {
        raw = void 0;
      }
      this.data = (Array.isArray(raw?.rows) ? raw.rows : []).map(rowOf).filter((r) => !!r);
    }
    return this.data;
  }
  /** A session's rows, newest call first. */
  of(session) {
    return this.rows().filter((r) => r.session === session).sort(byLast);
  }
  /** A project's rows (every creation time), newest call first. */
  forProject(project) {
    return this.rows().filter((r) => r.project === project).sort(byLast);
  }
  /** The root sessions with a row. */
  sessions() {
    return [...new Set(this.rows().map((r) => r.session))];
  }
  /** Rows a migration marked removed that are the same project after all: no longer removed, with its creation time. */
  confirm(found) {
    const mine = this.rows();
    let changed2 = false;
    for (const { row, created } of found) {
      const r = mine.find((x) => x === row) ?? mine.find((x) => x.session === row.session && x.project === row.project && x.removed === row.removed);
      if (!r || !r.removed) continue;
      delete r.removed;
      r.created = created;
      changed2 = true;
    }
    if (changed2) this.save();
  }
  save() {
    if (!this.path) return;
    const file = { version: 1, rows: [...this.rows()] };
    try {
      mkdirSync12(dirname9(this.path), { recursive: true });
      const tmp = `${this.path}.${process.pid}.tmp`;
      writeFileSync9(tmp, `${JSON.stringify(file, null, 1)}
`, { mode: 384 });
      renameSync10(tmp, this.path);
    } catch (error) {
      this.onError(error);
    }
  }
  /**
   * The session used the project created at `created` (null: unknown) at `at`,
   * writing `branch` (undefined: a read). Its row is found by (session, project,
   * created); a row of unknown creation time takes a known one; a new creation
   * time is a new row. A removed row is never reused.
   */
  upsert(session, project, created, options) {
    const rows = this.rows();
    const mine = rows.filter((r) => r.session === session && r.project === project && !r.removed);
    const row = created !== null ? mine.find((r) => r.created === created) ?? mine.find((r) => r.created === null) : mine.sort(byLast)[0];
    if (!row) {
      rows.push({ session, project, created, branch: options.branch ?? null, last: options.at });
      this.save();
      return "saved";
    }
    let save = false;
    if (row.created === null && created !== null) {
      row.created = created;
      save = true;
    }
    if (options.branch && row.branch !== options.branch) {
      row.branch = options.branch;
      save = true;
    }
    let moved = false;
    const was = time(row.last), now = time(options.at);
    if (!options.keepLast && now > was) {
      row.last = options.at;
      moved = true;
      if (now - was >= LAST_SAVE_MS) save = true;
    }
    if (save) {
      this.save();
      return "saved";
    }
    return moved ? "moved" : "none";
  }
  /** Add rows (the migration, a fork's copy) that are not there yet: same session, project and creation time. @returns how many were added. */
  insert(rows) {
    const all = this.rows();
    let added = 0;
    for (const row of rows) {
      if (all.some((r) => r.session === row.session && r.project === row.project && r.created === row.created && !!r.removed === !!row.removed)) continue;
      all.push({ ...row });
      added++;
    }
    if (added) this.save();
    return added;
  }
  /** Delete the rows of these sessions. @returns the deleted rows. */
  removeSessions(ids) {
    const gone = new Set(ids);
    const all = this.rows();
    const removed = all.filter((r) => gone.has(r.session));
    if (!removed.length) return [];
    this.data = all.filter((r) => !gone.has(r.session));
    this.save();
    return removed;
  }
};
var PROJECT = /^[A-Za-z0-9][A-Za-z0-9_.-]*\/[A-Za-z0-9][A-Za-z0-9_.-]*$/;
var isProjectName = (value) => typeof value === "string" && PROJECT.test(value);
var FILE_WRITES = /* @__PURE__ */ new Set(["file.write", "file.edit", "file.apply", "file.rm", "file.mkdir", "file.mv", "file.cp"]);
var WRITE_OPERATIONS = /* @__PURE__ */ new Set([...FILE_WRITES, "workspace.commit", "branch.fork", "branch.merge", "branch.publish"]);
var VALUE_OPTIONS = /* @__PURE__ */ new Set(["message", "expected", "mode", "at", "into", "units", "sandbox", "name", "path", "machine", "limit", "cursor", "with", "caller", "tag", "log-tag", "project"]);
function callWords(argv) {
  const positional = [];
  const options = /* @__PURE__ */ new Map();
  const words = Array.isArray(argv) ? argv.slice(2).map(String) : [];
  for (let i = 0; i < words.length; i++) {
    const word3 = words[i];
    if (word3 === "--") {
      positional.push(...words.slice(i + 1));
      break;
    }
    if (word3.startsWith("--")) {
      const eq = word3.indexOf("=");
      if (eq > 2) {
        options.set(word3.slice(2, eq), word3.slice(eq + 1));
        continue;
      }
      const name5 = word3.slice(2);
      if (VALUE_OPTIONS.has(name5) && i + 1 < words.length) {
        options.set(name5, words[++i]);
        continue;
      }
      options.set(name5, true);
      continue;
    }
    positional.push(word3);
  }
  return { positional, options };
}
var text6 = (value) => typeof value === "string" && value ? value : void 0;
function agentReceipt(r) {
  if (r?.origin !== "tool") return false;
  const tag = text6(r.tag);
  return !tag || !tag.startsWith("host.");
}
function boundProject(r, workspaces = {}) {
  if (!agentReceipt(r)) return void 0;
  if (r.outcome !== "success" && r.outcome !== "unknown") return void 0;
  const project = text6(r.project);
  if (isProjectName(project)) return project;
  const handle2 = text6(r.workspace);
  const mounted = handle2 ? workspaces[handle2]?.project : void 0;
  return isProjectName(mounted) ? mounted : void 0;
}
function mountedHandle(r) {
  const known3 = text6(r.workspace);
  if (known3 && known3.includes(":")) return known3;
  const { options } = callWords(r.argv);
  const name5 = options.get("name");
  if (typeof name5 !== "string" || !name5) return void 0;
  const sandbox = options.get("sandbox");
  return `${typeof sandbox === "string" && sandbox ? sandbox : "host"}:${name5}`;
}
function writeTarget(r, workspaces = {}) {
  const operation = text6(r.operation) ?? "";
  if (!WRITE_OPERATIONS.has(operation)) return void 0;
  const { positional, options } = callWords(r.argv);
  if (operation === "workspace.commit") {
    const handle2 = text6(r.workspace) ?? positional[0];
    const mounted = handle2 ? workspaces[handle2] : void 0;
    return mounted ? { ...mounted } : void 0;
  }
  const project = isProjectName(positional[0]) ? positional[0] : text6(r.project);
  if (!isProjectName(project)) return void 0;
  let branch;
  if (FILE_WRITES.has(operation) || operation === "branch.fork") branch = positional[1];
  else if (operation === "branch.merge") branch = typeof options.get("into") === "string" ? options.get("into") : positional[1];
  else if (operation === "branch.publish") branch = "main";
  return branch && !branch.startsWith("-") ? { project, branch } : void 0;
}
function mountOf(r, project) {
  if (text6(r.operation) !== "workspace.mount" || r.outcome !== "success") return void 0;
  const handle2 = mountedHandle(r);
  const branch = callWords(r.argv).positional[1];
  return handle2 && branch && !branch.startsWith("-") ? { handle: handle2, project, branch } : void 0;
}
function normalizeCheckpoint(c, project) {
  if (Array.isArray(c.entries)) return c;
  const entry = c.commit && c.branch && project ? { project, branch: c.branch, head: c.commit, ...c.receipt ? { receipt: c.receipt } : {} } : void 0;
  return { ...c, ...project && !c.project ? { project } : {}, entries: entry ? [entry] : [] };
}
function checkpointOf(fields2, entries2) {
  const first = entries2.find((e) => e.head) ?? entries2[0];
  const changed2 = fields2.changed ?? entries2.reduce((sum, e) => sum + (e.head ? e.changed ?? 1 : 0), 0);
  return { ...fields2, commit: first?.head ?? null, branch: first?.branch ?? null, ...first ? { project: first.project } : {}, changed: changed2, entries: [...entries2] };
}
function lastRecordedHead(checkpoints, project, branch) {
  for (let i = checkpoints.length - 1; i >= 0; i--) {
    const c = checkpoints[i];
    if (c.inherited) continue;
    for (const e of c.entries ?? []) if (e.project === project && e.branch === branch && e.head && !e.error) return e.head;
  }
  return null;
}
function restoreName(branch, taken, start = 1) {
  const base = branch.replace(/\.r\d+$/, "");
  const used = new Set(taken);
  let n = start;
  for (const name5 of used) {
    const match = name5.startsWith(`${base}.r`) ? /^\.r(\d+)$/.exec(name5.slice(base.length)) : null;
    if (match) n = Math.max(n, Number(match[1]) + 1);
  }
  while (used.has(`${base}.r${n}`)) n++;
  return `${base}.r${n}`;
}

// src/host/sessions/service.ts
var SCRATCH_README = `# Scratch

The DSH x LayerFS Scratch folder: a plain folder workspace for sessions that
need no folder of their own.
`;
var SERVER_CHECK_MS = 5 * 6e4;
var HEALTH_FRESH_MS = 6e4;
var PROJECTS_EVENT_MS = 500;
var WATCH_MS = 30 * 6e4;
var MIGRATION_SKEW_MS = 6e4;
var IDENTITY_CALLS = /^(project\.(create|init|remove|rename|import|move)|store\.(remove|delete))$/;
var SEEN_RECEIPTS = 4096;
var compact = (sessionId) => sessionId.replace(/^session-/, "").replace(/[^A-Za-z0-9]/g, "").toLowerCase();
var sandboxOf2 = (sessionId) => `dsh-${compact(sessionId).slice(0, 20)}`;
var legacyRunSandbox = (sessionId) => `run-${compact(sessionId).slice(0, 12)}`;
var WS_NAME = "main";
var real2 = (path) => {
  try {
    return realpathSync5(path);
  } catch {
    return path;
  }
};
var errorOf2 = (error) => ({ code: String(error?.code ?? "Failed"), message: String(error?.message ?? error) });
var exists = (error) => error?.code === "Exists";
function increasedForkTitle(title) {
  const ascii = /^(.*?)\((\d+)\)$/u.exec(title);
  if (ascii?.[1] !== void 0 && ascii[2] !== void 0) return `${ascii[1]}(${BigInt(ascii[2]) + 1n})`;
  const fullWidth = /^(.*?)（(\d+)）$/u.exec(title);
  if (fullWidth?.[1] !== void 0 && fullWidth[2] !== void 0) return `${fullWidth[1]}\uFF08${BigInt(fullWidth[2]) + 1n}\uFF09`;
  return `${title} (1)`;
}
var sameEvent = (a, b) => !!a && !!b && a.type === b.type && a.seq === b.seq && a.time === b.time && JSON.stringify(a.data ?? null) === JSON.stringify(b.data ?? null);
var BLANK_EVENTS = /* @__PURE__ */ new Set(["session", "permission/preset", "sandbox/mode", "approval/policy", "agent-preset/selected", "session/end-seed"]);
var BLANK_EVENTS_MAX = 64;
function neverStartedLog(events) {
  if (events.length > BLANK_EVENTS_MAX) return false;
  for (const event of events) if (!BLANK_EVENTS.has(String(event?.type ?? ""))) return false;
  return true;
}
function realSessionTitle(value) {
  return typeof value === "string" && value.trim() !== "" ? value : null;
}
var LayerfsSessions = class extends Service2 {
  static inject = ["layerfs", "layerfsRecords", "layerfsRemote", "workspaceRegistry", "sessions"];
  state;
  /** One operation at a time per session (a binding change, checkpoint, restore). */
  lanes = /* @__PURE__ */ new Map();
  /** The LayerFS session store (archive, discover, import), while the sessions area is up. */
  store;
  healthMap;
  healthAtMap;
  serverCheckedMap;
  /** Last observed health of each Store a bound project is in (read-only polling). */
  get storeHealth() {
    return this.healthMap ??= /* @__PURE__ */ new Map();
  }
  /** When each Store's health was last read. */
  get healthAt() {
    return this.healthAtMap ??= /* @__PURE__ */ new Map();
  }
  /** When each PostgreSQL Store's server was last asked (one connection per ask). */
  get serverChecked() {
    return this.serverCheckedMap ??= /* @__PURE__ */ new Map();
  }
  availabilityRun;
  constructor(ctx) {
    super(ctx, "layerfsSessions");
    this.state = new JsonFile(join22(ctx.layerfs.state, "sessions", "state.json"), initialState);
  }
  get lfs() {
    return this.ctx.layerfs.lfs;
  }
  /** A session's LayerFS records, by session id (stateless: built per use, so a swapped ctx is honoured). */
  get records() {
    return new SessionRecords(this.ctx);
  }
  /** Serialize work per session. */
  lane(sessionId, run) {
    const next = (this.lanes.get(sessionId) ?? Promise.resolve()).then(run, run);
    this.lanes.set(sessionId, next.catch(() => {
    }));
    return next;
  }
  /** Wait until the session's queued operations finish. */
  async settled(sessionId) {
    let current;
    while (current = this.lanes.get(sessionId)) {
      await current;
      if (this.lanes.get(sessionId) === current) return;
    }
  }
  // ------------------------------------------------------------- workspaces
  get scratchAnchor() {
    return join22(this.ctx.layerfs.state, "scratch");
  }
  writeAnchor(dir, text8) {
    mkdirSync13(dir, { recursive: true });
    const readme = join22(dir, "README.md");
    if (!existsSync13(readme) || readFileSync13(readme, "utf8") !== text8) writeFileSync10(readme, text8);
  }
  /**
   * Record a project this install keeps conversations of (`state.projects`: the
   * projects the session store syncs and an open-by-id searches).
   */
  ensureAnchor(project) {
    const [store, name5] = project.split("/");
    if (!store || !name5 || project.split("/").length !== 2) throw new CliError("InvalidInput", `Not a project key: ${project}`);
    const anchor = this.scratchAnchor;
    this.writeAnchor(anchor, SCRATCH_README);
    this.state.update((s) => {
      s.projects[project] ??= { project, anchor, createdAt: Date.now() };
    });
    return anchor;
  }
  /** Ensure the Scratch workspace: a plain folder workspace. */
  async ensureScratchWorkspace() {
    const anchor = this.scratchAnchor;
    this.writeAnchor(anchor, SCRATCH_README);
    const workspace = await this.ctx.workspaceRegistry.create(anchor, "Scratch");
    if (workspace.title !== "Scratch") await workspace.setTitle("Scratch");
    return { workspaceId: String(workspace.id), anchor };
  }
  /** List a session under a DSH workspace (DSH checks the folder). Never throws. */
  async attach(workspaceId, sessionId) {
    if (!workspaceId) return;
    try {
      await this.ctx.workspaceRegistry.get(workspaceId)?.attachSession(sessionId);
    } catch (error) {
      this.ctx.logger("layerfs").warn("session %s not listed in workspace %s: %s", sessionId, workspaceId, error?.message ?? error);
    }
  }
  /**
   * Put project sessions an earlier build took out of DSH's workspace list back
   * (§9): each into the workspace of the folder it was opened in, the Scratch
   * workspace when it was opened in the Scratch folder. A subagent, an archived
   * conversation and one already listed are left as they are; a session whose
   * folder no workspace takes stays unlisted (its folder or workspace is gone).
   * @returns the ids put back.
   */
  async unhide(ids) {
    const registry = this.ctx.workspaceRegistry;
    const archived = new Set(Array.isArray(registry?.archivedSessionIds) ? registry.archivedSessionIds : []);
    const back = [];
    const persistence = localPersistence(this.ctx);
    for (const id of new Set(ids)) {
      if (archived.has(id)) continue;
      const workspaces = registry?.list?.() ?? [];
      if (workspaces.some((w) => w.sessionIds?.includes(id))) continue;
      const header = this.ctx.sessions?.get?.(id)?.header ?? (await Promise.resolve(persistence?.stat?.(id)).catch(() => void 0))?.header;
      if (!header || header.origin === "subagent") continue;
      const cwd = typeof header.cwd === "string" && header.cwd ? real2(header.cwd) : void 0;
      if (!cwd) continue;
      const workspacePathOf = (w) => {
        if (typeof w?.path === "string" && w.path) return w.path;
        const envId = typeof w?.defaultEnvironmentId === "string" ? w.defaultEnvironmentId : "";
        if (!envId) return "";
        const env = registry?.environments?.get?.(envId);
        return typeof env?.resources?.[0]?.path === "string" ? env.resources[0].path : "";
      };
      let target = workspaces.find((w) => {
        const p = workspacePathOf(w);
        return Boolean(p) && real2(p) === cwd;
      });
      if (!target && cwd === real2(this.scratchAnchor)) {
        const made = await this.ensureScratchWorkspace().catch(() => void 0);
        target = made ? registry.get?.(made.workspaceId) : void 0;
      }
      if (!target) continue;
      try {
        await target.attachSession(id);
        back.push(id);
      } catch (error) {
        this.ctx.logger("layerfs").warn("session %s not put back in workspace %s: %s", id, workspacePathOf(target) || String(target.id ?? ""), error?.message ?? error);
      }
    }
    return back;
  }
  // ------------------------------------------------------------- roots
  /** A project session's binding from an earlier build (state.json), read only. */
  binding(sessionId) {
    return this.state.read().sessions[sessionId];
  }
  /** A subagent's parent session: recorded, else its live header, else an earlier build's shared binding. */
  parentOf(sessionId) {
    const known3 = this.state.read().parents?.[sessionId];
    if (known3) return known3;
    const header = this.ctx.sessions?.get?.(sessionId)?.header;
    if (header?.origin === "subagent" && typeof header.parentSession === "string" && header.parentSession) {
      this.noteParent(sessionId, header.parentSession);
      return header.parentSession;
    }
    const legacy = this.binding(sessionId);
    return legacy?.kind === "shared" && legacy.parent ? legacy.parent : void 0;
  }
  /** Remember a subagent's parent (its calls bind the root it leads to, after a restart too). */
  noteParent(sessionId, parent) {
    if (!parent || parent === sessionId || this.state.read().parents?.[sessionId] === parent) return;
    this.state.update((s) => {
      (s.parents ??= {})[sessionId] = parent;
    });
  }
  /** The root session a session's calls bind (itself, unless it is a subagent). */
  rootOf(sessionId) {
    let id = sessionId;
    const seen = /* @__PURE__ */ new Set([id]);
    for (let i = 0; i < 32; i++) {
      const parent = this.parentOf(id);
      if (!parent || seen.has(parent)) return id;
      seen.add(parent);
      id = parent;
    }
    return id;
  }
  /** {@link rootOf}, reading a stored header for a session DSH has not loaded. */
  async resolveRoot(sessionId) {
    let id = sessionId;
    const seen = /* @__PURE__ */ new Set([id]);
    for (let i = 0; i < 32; i++) {
      let parent = this.parentOf(id);
      if (!parent) {
        const header = (await Promise.resolve(localPersistence(this.ctx)?.stat?.(id)).catch(() => void 0))?.header;
        if (header?.origin === "subagent" && typeof header.parentSession === "string" && header.parentSession) {
          parent = String(header.parentSession);
          this.noteParent(id, parent);
        }
      }
      if (!parent || seen.has(parent)) return id;
      seen.add(parent);
      id = parent;
    }
    return id;
  }
  /** The sessions below a root (its subagents and theirs), as recorded. */
  subagentsOf(root) {
    const parents = { ...this.state.read().parents ?? {} };
    for (const b of Object.values(this.state.read().sessions)) if (b.kind === "shared" && b.parent) parents[b.sessionId] ??= b.parent;
    const out = [];
    let frontier = [root];
    while (frontier.length) {
      const next = Object.entries(parents).filter(([id, parent]) => frontier.includes(parent) && id !== root && !out.includes(id)).map(([id]) => id);
      out.push(...next);
      frontier = next;
    }
    return out;
  }
  // ------------------------------------------------------------- projects by use
  tableInstance;
  /** The bindings table, `<state>/bindings.json` (bindings.ts). */
  get table() {
    const state = this.ctx.layerfs?.state;
    const path = typeof state === "string" && state ? join22(state, "bindings.json") : "";
    if (this.tableInstance?.path !== path) {
      this.tableInstance = new BindingTable(path, (error) => this.ctx.logger("layerfs").warn("bindings table not saved: %s", error?.message ?? error));
    }
    return this.tableInstance;
  }
  /** Pending coalesced `layerfs-session {projects: true}` events, by root. */
  projectEvents;
  /** The Branches each root's callers wrote in its current turn, by `<project>\0<branch>`, with the last writing receipt. */
  turnWritesMap;
  get turnWrites() {
    return this.turnWritesMap ??= /* @__PURE__ */ new Map();
  }
  /** Receipt ids each root already applied. */
  seenMap;
  /** When each root's projects were last read (its Stores' health is watched for a while). */
  viewedMap;
  get viewed() {
    return this.viewedMap ??= /* @__PURE__ */ new Map();
  }
  migration;
  /** The project catalog's live projects (names and creation times), null when unknown; `cached`: no CLI call. */
  live(options = {}) {
    return this.records.catalog?.liveProjects(options).catch(() => null) ?? Promise.resolve(null);
  }
  /** A live project's creation time (null when it cannot be read or there is none). */
  async createdOf(project) {
    return await this.records.catalog?.createdOf(project).catch(() => null) ?? null;
  }
  /**
   * The bindings migration, once per host start (no fallback afterwards: the
   * old files are deleted). Every earlier build's `<state>/sessions/<root>/projects.json`
   * becomes rows, and every legacy project session with no row gets one; see
   * {@link migrateBindings}. Every table read waits for it.
   */
  ready() {
    return this.migration ??= this.migrateBindings().then(() => {
    }, (error) => {
      this.ctx.logger("layerfs").warn("bindings migration: %s", error?.message ?? error);
    });
  }
  /**
   * Rows from what earlier builds left, then their files go. A projects.json
   * entry (mentions skipped) becomes a row on its newest Branch; a legacy
   * project session (its state.json binding or its store owner) one on its
   * session Branch. The creation time is the live project's when that project
   * was created at or before the entry's first use, else the name was reused
   * since and the row is removed (`renamed`); a project LayerFS no longer lists
   * (its Store not down) is removed (`gone`); unknown when nothing could be
   * listed. Idempotent: a session that has a row for the project is skipped.
   * @param legacyOnly only these legacy sessions (a session store import), no file scan
   */
  async migrateBindings(legacyOnly) {
    const table = this.table;
    const found = [];
    const files = legacyOnly ? [] : this.records.oldProjectsIds();
    const forks = {};
    const mounts = {};
    for (const id of files) {
      const raw = this.records.readOldProjects(id);
      for (const p of Array.isArray(raw?.projects) ? raw.projects : []) {
        if (!p || p.mentioned === true || !isProjectName(p.project)) continue;
        const first = Date.parse(String(p.at ?? "")) || 0;
        const branches = Array.isArray(p.branches) ? p.branches.filter((b) => typeof b === "string" && !!b) : [];
        const last = typeof p.last === "string" && Number.isFinite(Date.parse(p.last)) ? p.last : new Date(first).toISOString();
        found.push({ session: id, project: p.project, branch: branches.at(-1) ?? null, first, last });
      }
      if (typeof raw?.forkOf === "string" && raw.forkOf) forks[id] = raw.forkOf;
      for (const [handle2, w] of Object.entries(raw?.workspaces ?? {})) if (isProjectName(w?.project) && typeof w?.branch === "string" && w.branch) mounts[handle2] = { project: w.project, branch: w.branch };
    }
    const state = this.state.read();
    const legacy = new Set(legacyOnly ?? [...Object.keys(state.sessions), ...this.records.ownedSessionIds()]);
    for (const id of legacy) {
      if (table.of(id).length || found.some((f) => f.session === id)) continue;
      const known3 = await this.legacyOf(id);
      if (known3) found.push({ session: id, ...known3 });
    }
    const fresh = found.filter((f) => !table.rows().some((r) => r.session === f.session && r.project === f.project));
    let rows = 0;
    if (fresh.length) {
      const live = await this.live();
      rows = table.insert(fresh.map((f) => {
        const base = { session: f.session, project: f.project, branch: f.branch, last: f.last };
        if (!live) return { ...base, created: null };
        if (!live.projects.has(f.project)) return live.down.has(storeOf2(f.project) ?? "") ? { ...base, created: null } : { ...base, created: null, removed: "gone" };
        const created = live.projects.get(f.project) ?? null;
        if (!created || !f.first || Date.parse(created) <= f.first + MIGRATION_SKEW_MS) return { ...base, created };
        return { ...base, created: null, removed: "renamed" };
      }));
      await this.repairRenamed();
    }
    if (!fresh.length) await this.repairRenamed();
    if (Object.keys(forks).length || Object.keys(mounts).length) {
      this.state.update((s) => {
        s.forks = { ...forks, ...s.forks ?? {} };
        s.mounts = { ...mounts, ...s.mounts ?? {} };
      });
    }
    for (const id of files) this.records.removeOldProjects(id);
    if (rows || files.length) this.ctx.logger("layerfs").info("bindings: %d rows from %d projects records and legacy sessions", rows, files.length);
    for (const session of new Set(fresh.map((f) => f.session))) this.projectsChanged(session);
    return { rows, files: files.length };
  }
  /**
   * Rows the migration marked `renamed` stay removed only with evidence of another
   * project: the session's Branch (its row's, or an earlier build's `dsh.<id>` /
   * `dsh.session.<id>`) is missing from the project of that name now. LayerFS
   * restamps creation times (a Store upgrade gave many projects one second), so a
   * later creation time alone is no proof; a row with nothing to look for is kept
   * bound (a false "bound" lists it on the project page, a false "removed" hides its
   * work and refuses its restore). Idempotent; runs with every migration.
   */
  async repairRenamed() {
    const suspects = this.table.rows().filter((r) => r.removed === "renamed");
    if (!suspects.length) return 0;
    const live = await this.live();
    if (!live) return 0;
    const repaired = [];
    for (const row of suspects) {
      const created = live.projects.get(row.project);
      if (created === void 0) continue;
      const hex = row.session.replace(/^session-/, "").replace(/-/g, "");
      const names = [...new Set([row.branch, `dsh.${hex}`, `dsh.session.${hex}`].filter((b) => !!b))];
      let found = null;
      for (const name5 of names) {
        try {
          await this.lfs.branch.get(row.project, name5);
          found = true;
          break;
        } catch (error) {
          if (error?.code !== "NotFound") {
            found = null;
            break;
          }
          if (name5 === row.branch) found = false;
        }
      }
      if (found === false) continue;
      repaired.push({ row, created: created ?? null });
    }
    if (!repaired.length) return 0;
    this.table.confirm(repaired);
    this.ctx.logger("layerfs").info("bindings: %d rows marked renamed are the same project (their work is there)", repaired.length);
    for (const session of new Set(repaired.map((r) => r.row.session))) this.projectsChanged(session);
    return repaired.length;
  }
  /** What an earlier build's project session names: its project, session Branch, first use and latest activity. */
  async legacyOf(root) {
    const checkpoints = this.rawCheckpoints(root).filter((c) => !c.inherited);
    const b = this.binding(root);
    let project;
    let branch = null;
    let created;
    let updated;
    if (b?.kind === "project" && b.project) {
      project = b.project;
      branch = b.branch ?? null;
      created = b.createdAt;
      updated = b.updatedAt;
    } else {
      const owner = this.records.ownerOf(root);
      if (!owner?.project) return void 0;
      const sidecar = await this.records.readSidecar(root, { cached: true }).catch(() => void 0);
      if (sidecar?.bindingKind === "shared") return void 0;
      project = owner.project;
      branch = typeof sidecar?.codeBranch === "string" && sidecar.codeBranch ? sidecar.codeBranch : null;
    }
    if (!isProjectName(project)) return void 0;
    branch ??= [...checkpoints].reverse().find((c) => c.branch)?.branch ?? null;
    const first = Number.isFinite(created) && created > 0 ? created : checkpoints[0]?.at ?? 0;
    const latest = Math.max(updated ?? 0, checkpoints.at(-1)?.at ?? 0, first);
    return { project, branch, first, last: new Date(latest || Date.now()).toISOString() };
  }
  /** `layerfs-session {sessionId: <root>, projects: true}`, at most one per {@link PROJECTS_EVENT_MS} per root (the last change always goes out). */
  projectsChanged(root) {
    const events = this.projectEvents ??= /* @__PURE__ */ new Map();
    const entry = events.get(root) ?? { timer: null, last: 0 };
    events.set(root, entry);
    if (entry.timer) return;
    const send = () => {
      entry.timer = null;
      entry.last = Date.now();
      this.ctx.layerfs.emit("layerfs-session", { sessionId: root, projects: true });
    };
    const wait = PROJECTS_EVENT_MS - (Date.now() - entry.last);
    if (wait <= 0) send();
    else {
      entry.timer = setTimeout(send, wait);
      entry.timer.unref?.();
    }
  }
  /** Stop pending events (the plugin is disposed). */
  disposeEvents() {
    for (const entry of this.projectEvents?.values() ?? []) if (entry.timer) clearTimeout(entry.timer);
    this.projectEvents?.clear();
  }
  /** The Workspaces sessions' calls mounted (handle -> project and Branch). */
  mounts() {
    return this.state.read().mounts ?? {};
  }
  /**
   * One receipt of a session's own call (an agent's command, from its tagged
   * call log line): upsert the root's row for its project (by the project's
   * creation time), with the Branch it wrote, and note that Branch for the
   * turn's checkpoint. A refusal or a host call changes nothing.
   */
  async noteCall(receipt) {
    const sessionId = typeof receipt?.sessionId === "string" ? receipt.sessionId : "";
    if (!sessionId) return;
    const operation = typeof receipt.operation === "string" ? receipt.operation : "";
    if (IDENTITY_CALLS.test(operation) && receipt.outcome !== "refusal") this.records.catalog?.forgetLive();
    const project = boundProject(receipt, this.mounts());
    if (!project) return;
    const root = this.rootOf(sessionId);
    const id = typeof receipt.id === "string" ? receipt.id : void 0;
    if (id) {
      const seen = this.seenMap ??= /* @__PURE__ */ new Map();
      let ids = seen.get(root);
      if (!ids) seen.set(root, ids = /* @__PURE__ */ new Set());
      if (ids.has(id)) return;
      ids.add(id);
      if (ids.size > SEEN_RECEIPTS) ids.delete(ids.values().next().value);
    }
    await this.ready();
    await this.lane(`projects:${root}`, async () => {
      const at = new Date(typeof receipt.at === "number" && Number.isFinite(receipt.at) ? receipt.at : Date.now()).toISOString();
      const mount = mountOf(receipt, project);
      if (mount && JSON.stringify(this.mounts()[mount.handle]) !== JSON.stringify({ project: mount.project, branch: mount.branch })) {
        this.state.update((s) => {
          (s.mounts ??= {})[mount.handle] = { project: mount.project, branch: mount.branch };
        });
      }
      const wrote = writeTarget(receipt, this.mounts());
      const created = await this.createdOf(project);
      let changed2 = this.table.upsert(root, project, created, { at, ...wrote?.project === project ? { branch: wrote.branch } : {} }) !== "none";
      let wroteCreated = created;
      if (wrote && wrote.project !== project) {
        wroteCreated = await this.createdOf(wrote.project);
        changed2 = this.table.upsert(root, wrote.project, wroteCreated, { at, branch: wrote.branch }) !== "none" || changed2;
      }
      if (changed2) this.projectsChanged(root);
      if (wrote) {
        const writes = this.turnWrites.get(root) ?? /* @__PURE__ */ new Map();
        this.turnWrites.set(root, writes);
        const key = `${wrote.project}\0${wrote.branch}`;
        writes.delete(key);
        writes.set(key, { ...wrote, created: wroteCreated, ...id ? { receipt: id } : {} });
      }
    });
  }
  /** A root's rows as `session.projects` rows (newest call first), each with what its project names now. */
  entries(root, live) {
    return this.table.of(root).map((row) => {
      const identity = identityOf(row, live);
      return this.withHealth({ project: row.project, created: row.created, branch: row.branch, last: row.last, state: identity.state, ...identity.reason ? { reason: identity.reason } : {} });
    });
  }
  /**
   * `session.projects`: the root session and its rows, newest call first, each
   * `bound` or `removed` (gone, or its name names another project now) and with
   * the reason its Store or machine was last found unreachable. A Store's health
   * older than {@link HEALTH_FRESH_MS} is read again first (one `store list`, a kept read).
   */
  async projectsView(sessionId) {
    const root = await this.resolveRoot(sessionId);
    await this.ready();
    this.viewed.set(root, Date.now());
    const rows = this.table.of(root);
    const stores = new Set(rows.map((r) => storeOf2(r.project)).filter((s) => !!s));
    if ([...stores].some((s) => Date.now() - (this.healthAt.get(s) ?? 0) >= HEALTH_FRESH_MS)) await this.refreshAvailability().catch(() => {
    });
    return { sessionId: root, projects: this.entries(root, rows.length ? await this.live() : null) };
  }
  /** The project the views open first: the newest bound row (the picker's default). */
  async defaultProject(sessionId, options = {}) {
    const root = this.rootOf(sessionId);
    await this.ready();
    if (!this.table.of(root).length) return void 0;
    const entries2 = this.entries(root, await this.live(options));
    return entries2.find((e) => e.state === "bound") ?? entries2[0];
  }
  /**
   * The rows of a project's sessions that name the live project (its creation
   * time matches, or is unknown), newest call first. `cached`: no CLI call.
   */
  async sessionsOf(project, options = {}) {
    await this.ready();
    const rows = this.table.forProject(project);
    if (!rows.length) return [];
    const live = await this.live(options);
    return rows.filter((row) => identityOf(row, live).state === "bound");
  }
  withHealth(p) {
    const store = storeOf2(p.project);
    const health = store ? this.storeHealth.get(store) : void 0;
    const down = health && (health.state === "unavailable" || health.state === "removed");
    return down ? { ...p, unreachable: health.reason ?? `Store ${store} is unreachable.` } : p;
  }
  /** How many sessions are bound to a project (the setup modal's folder tree). */
  projectCount() {
    const ids = new Set(this.table.sessions());
    for (const b of Object.values(this.state.read().sessions)) if (b.kind === "project" && b.project) ids.add(b.sessionId);
    for (const id of this.records.ownedSessionIds()) ids.add(id);
    return ids.size;
  }
  // ------------------------------------------------------------- checkpoints
  /** The one in-memory copy of each session's checkpoint list; `binding.json` is its durable copy. */
  checkpointCacheMap;
  get checkpointCache() {
    return this.checkpointCacheMap ??= /* @__PURE__ */ new Map();
  }
  /** A session's checkpoints as stored (a legacy list may hold one-Branch checkpoints). */
  rawCheckpoints(sessionId) {
    const cached = this.checkpointCache.get(sessionId);
    if (cached) return cached;
    try {
      const path = join22(this.ctx.layerfs.state, "sessions", sessionId, "binding.json");
      const value = existsSync13(path) ? JSON.parse(readFileSync13(path, "utf8")) : void 0;
      if (Array.isArray(value?.checkpoints)) {
        const project2 = this.binding(sessionId)?.project ?? (typeof value.project === "string" ? value.project : void 0) ?? this.records.ownerOf(sessionId)?.project;
        const list3 = value.checkpoints.map((c) => normalizeCheckpoint(c, project2));
        this.checkpointCache.set(sessionId, list3);
        return list3;
      }
    } catch {
    }
    const project = this.binding(sessionId)?.project;
    return (this.state.read().checkpoints[sessionId] ?? []).map((c) => normalizeCheckpoint(c, project));
  }
  /** A session's checkpoints, oldest first, each with its `entries` (a legacy one-Branch checkpoint is one entry). */
  checkpoints(sessionId) {
    return this.rawCheckpoints(sessionId);
  }
  async record(sessionId, checkpoint) {
    const next = [...this.checkpoints(sessionId), checkpoint];
    this.checkpointCache.set(sessionId, next);
    await this.persistMetadata(sessionId, next);
    this.ctx.layerfs.emit("layerfs-checkpoint", { sessionId, checkpoint });
  }
  async persistMetadata(sessionId, checkpoints) {
    await this.records.updateSidecar(sessionId, (sidecar) => {
      sidecar.checkpoints = checkpoints ?? this.checkpoints(sessionId);
    });
  }
  /**
   * Run host calls in `sessionId`'s trace context: each call gets a receipt
   * (and the log tag `host.<kind>:<receipt>`); `onInvocation` sees each
   * receipt before it is recorded. Host calls never bind a project.
   */
  hostOperation(sessionId, project, kind, turn, run, onInvocation) {
    const root = this.rootOf(sessionId);
    return withTraceContext({
      origin: "host",
      sessionId,
      project,
      turn,
      caller: callerFor(sessionId, root),
      hostKind: kind,
      record: async (invocation) => {
        onInvocation?.(invocation);
        if (this.records.supports("recordInvocation")) {
          await this.records.recordInvocation(invocation);
          this.ctx.layerfs.emit("layerfs-operation", { sessionId });
        }
      },
      // The counter sink is resolved here, through the context, not through
      // tracing.ts's process-wide registration: the persistence plugin is a
      // separate bundle with its own copy of that module.
      aggregate: async (invocation) => {
        await this.records.aggregateInvocation(invocation);
      },
      onError: (e) => this.ctx.logger("layerfs").warn("record host operation: %s", String(e))
    }, run);
  }
  /**
   * Host calls a person made for a conversation from its Workspaces tab (`host.<kind>`,
   * e.g. a mount): they run as the conversation's root (`dsh_<root>`), so LayerFS records
   * the Workspace as its agent's. A session dsh does not know is refused.
   */
  async forSession(sessionId, project, kind, run) {
    if (typeof sessionId !== "string" || !/^[A-Za-z0-9._-]{1,200}$/.test(sessionId)) throw Object.assign(new Error("Name the conversation."), { status: 400, code: "InvalidInput" });
    const root = await this.resolveRoot(sessionId);
    const known3 = !!this.ctx.get("sessions")?.get?.(root) || !!await Promise.resolve(localPersistence(this.ctx)?.stat?.(root)).catch(() => void 0);
    if (!known3) throw Object.assign(new Error(`No conversation ${sessionId}.`), { status: 404, code: "NotFound" });
    return this.hostOperation(root, project, kind, void 0, run);
  }
  /** One host call in `sessionId`'s trace context, answering its value and the receipt id of its successful `operation` call. */
  async tracedCall(sessionId, project, operation, run) {
    let receipt;
    const value = await this.hostOperation(sessionId, project, "close", void 0, run, (invocation) => {
      if (invocation.operation === operation && invocation.outcome === "success") receipt = invocation.id;
    });
    return { value, ...receipt ? { receipt } : {} };
  }
  /** A Branch's head Commit (or the publication it stands on); null when it names none. */
  async headOf(project, branch, options = {}) {
    const row = await this.lfs.branch.get(project, branch, options);
    return typeof row?.commit === "string" && row.commit ? row.commit : null;
  }
  /** Files that differ between two saved versions (one page, so at most 1000); 1 when unknown. */
  async pathsChanged(project, from, to) {
    if (!from || from === to) return from ? 0 : 1;
    try {
      const page = await this.lfs.commit.diff(project, to, { from, limit: 1e3, detail: true });
      const files = (page?.items ?? []).filter((item) => item?.type !== "dir").length;
      return Math.max(files, page?.items?.length ? 1 : 0);
    } catch {
      return 1;
    }
  }
  /**
   * A main-agent turn ended: record one checkpoint whose entries are the
   * Branches the session's callers (subagents included) wrote in the turn, each
   * with its head now, when it moved since the last recorded head. A turn that
   * wrote nothing records none. Never throws: a head that cannot be read is an
   * entry with its error.
   */
  async checkpointTurn(sessionId, turn, message = `dsh turn ${turn}`) {
    const root = this.rootOf(sessionId);
    await this.settled(`projects:${root}`);
    const writes = this.turnWrites.get(root);
    this.turnWrites.delete(root);
    if (!writes?.size) return void 0;
    const session = this.ctx.sessions?.get?.(root);
    const seq = session?.seq ?? 0;
    const previous = this.checkpoints(root);
    const entries2 = [];
    for (const write of writes.values()) {
      const before = lastRecordedHead(previous, write.project, write.branch);
      try {
        const head = await this.hostOperation(root, write.project, "checkpoint", turn, () => this.headOf(write.project, write.branch, { timeout_ms: READ_TIMEOUT_MS }));
        if (!head || head === before) continue;
        const changed2 = await this.hostOperation(root, write.project, "checkpoint", turn, () => this.pathsChanged(write.project, before, head));
        entries2.push({ project: write.project, branch: write.branch, head, ...write.receipt ? { receipt: write.receipt } : {}, changed: changed2, ...write.created !== void 0 ? { created: write.created } : {} });
      } catch (error) {
        entries2.push({ project: write.project, branch: write.branch, head: null, ...write.receipt ? { receipt: write.receipt } : {}, error: errorOf2(error) });
      }
    }
    if (!entries2.length) return void 0;
    const failed = entries2.every((e) => !e.head);
    const checkpoint = checkpointOf({ kind: "turn", turn, seq, message, at: Date.now(), ...failed ? { error: entries2[0].error } : {} }, entries2);
    await this.record(root, checkpoint);
    return checkpoint;
  }
  /**
   * A checkpoint now (`checkpoints.create`): the newest Branch of each project
   * the session is bound to, with its head. None when it is bound to nothing.
   */
  async checkpointNow(sessionId, message, turn = 0) {
    const root = this.rootOf(sessionId);
    await this.ready();
    const live = await this.live();
    const previous = this.checkpoints(root);
    const entries2 = [];
    for (const p of this.table.of(root)) {
      const branch = p.branch;
      if (!branch || identityOf(p, live).state !== "bound") continue;
      try {
        const head = await this.hostOperation(root, p.project, "checkpoint", turn, () => this.headOf(p.project, branch, { timeout_ms: READ_TIMEOUT_MS }));
        if (!head) continue;
        const changed2 = await this.hostOperation(root, p.project, "checkpoint", turn, () => this.pathsChanged(p.project, lastRecordedHead(previous, p.project, branch), head));
        entries2.push({ project: p.project, branch, head, changed: changed2, created: p.created });
      } catch (error) {
        entries2.push({ project: p.project, branch, head: null, error: errorOf2(error) });
      }
    }
    if (!entries2.length) return void 0;
    const session = this.ctx.sessions?.get?.(root);
    const failed = entries2.every((e) => !e.head);
    const checkpoint = checkpointOf({ kind: "manual", turn, seq: session?.seq ?? 0, message, at: Date.now(), ...failed ? { error: entries2[0].error } : {} }, entries2);
    await this.record(root, checkpoint);
    return checkpoint;
  }
  /** The project of the checkpoint entry whose head is `commit`, if the session recorded one. */
  projectOfCommit(sessionId, commit) {
    for (const c of [...this.checkpoints(sessionId)].reverse()) {
      const entry = c.entries?.find((e) => e.head === commit);
      if (entry) return entry.project;
    }
    return void 0;
  }
  /** `turn/end` seen: complete the turn's checkpoint with its boundary seq. */
  markTurnEnd(sessionId, turn, seq) {
    const list3 = this.checkpoints(sessionId).map((c) => ({ ...c }));
    if (!list3.some((c) => c.kind === "turn" && c.turn === turn && c.endSeq === void 0)) return;
    this.checkpointCache.set(sessionId, list3);
    for (const c of list3) if (c.kind === "turn" && c.turn === turn && c.endSeq === void 0) c.endSeq = seq;
    void this.persistMetadata(sessionId, list3).catch((e) => this.ctx.logger("layerfs").warn("persist checkpoint boundary: %s", String(e)));
  }
  /** The newest checkpoint of `sessionId` with an entry at `commit` (optionally of `turn`). */
  checkpointAt(sessionId, commit, turn) {
    const list3 = this.checkpoints(sessionId);
    for (let i = list3.length - 1; i >= 0; i--) {
      const c = list3[i];
      if (turn !== void 0 && c.turn !== turn) continue;
      if (commit === null || c.commit === commit || c.entries?.some((e) => e.head === commit)) return c;
    }
    return void 0;
  }
  /**
   * Fork `<branch>.r<n>` at an entry's head for `owner` (the next free
   * generation; `Exists` takes the next one). The original Branch never moves.
   */
  async forkEntry(owner, entry, turn, taken) {
    const names = new Set(taken);
    for (let attempt = 0; attempt < 20; attempt++) {
      const branch = restoreName(entry.branch, names);
      try {
        const { receipt, head } = await this.tracedFork(owner, entry.project, turn, branch, entry.branch, entry.head);
        return { branch, head: head ?? entry.head, ...receipt ? { receipt } : {} };
      } catch (error) {
        if (!exists(error)) throw error;
        names.add(branch);
      }
    }
    throw new CliError("Exists", `No free restore name for Branch ${entry.branch}`);
  }
  /**
   * Restore a checkpoint: for the entry whose head is `commit` (`all`: every
   * entry of that checkpoint), fork `<branch>.r<n>` at that head. The original
   * Branches never move. The new Branches are bound to the session, recorded as
   * a `restore` checkpoint and named to the agent before its next turn.
   */
  async restore(sessionId, commit, options = {}) {
    const root = await this.resolveRoot(sessionId);
    return await this.lane(root, async () => {
      if (this.turnRunning(root)) throw new CliError("Busy", "This conversation is running a turn. Stop it, then restore.");
      const target = this.checkpointAt(root, commit);
      if (!target) throw new CliError("NotFound", "No such checkpoint in this session");
      const entries2 = (target.entries ?? []).filter((e) => e.head && (options.all || e.head === commit));
      if (!entries2.length) throw new CliError("NotFound", "No such checkpoint in this session");
      const created = await this.assertRestorable(target, entries2);
      const turn = this.lastTurn(root);
      const restored = [];
      const made = [];
      for (const entry of entries2) {
        const taken = [...this.branchesOf(root, entry.project), ...restored.filter((r) => r.project === entry.project).map((r) => r.branch)];
        const forked = await this.forkEntry(root, entry, turn, taken);
        await this.addBranch(root, entry.project, created.get(entry.project) ?? null, forked.branch);
        restored.push({ project: entry.project, from: entry.branch, branch: forked.branch, commit: entry.head });
        made.push({ project: entry.project, branch: forked.branch, head: forked.head ?? entry.head, ...forked.receipt ? { receipt: forked.receipt } : {}, changed: 0, created: created.get(entry.project) ?? null });
      }
      const session = this.ctx.sessions?.get?.(root);
      const where = target.kind === "base" ? "the start" : `turn ${target.turn}`;
      const checkpoint = checkpointOf({ kind: "restore", turn: target.turn, seq: session?.seq ?? 0, endSeq: session?.seq ?? 0, changed: 0, at: Date.now(), message: `Restored files to ${where}`, ...made[0]?.receipt ? { receipt: made[0].receipt } : {} }, made);
      await this.record(root, checkpoint);
      await this.notify(root, `LayerFS files were restored to the checkpoint of ${target.kind === "base" ? "the session start" : `turn ${target.turn}`} on new Branches: ${restored.map((r) => `${r.project} ${r.branch} (from ${r.from} at ${r.commit.slice(0, 12)})`).join("; ")}. The original Branches are unchanged; continue on the new ones.`);
      return { sessionId: root, restored, checkpoint, binding: (await this.view(root)).binding };
    });
  }
  /**
   * A checkpoint's entries may be restored only into the projects they wrote:
   * each entry's project must still be listed, created when the entry says (or,
   * for an entry recorded before creation times were kept, no later than the
   * checkpoint). Refused `NotFound` (gone) or `ProjectIdentityChanged` (the
   * name names another project now); unknown (nothing could be listed) lets
   * LayerFS answer. @returns each project's creation time now.
   */
  async assertRestorable(target, entries2) {
    this.records.catalog?.forgetLive();
    const live = await this.live();
    const out = /* @__PURE__ */ new Map();
    for (const entry of entries2) {
      if (!live) {
        out.set(entry.project, null);
        continue;
      }
      if (!live.projects.has(entry.project)) {
        if (live.down.has(storeOf2(entry.project) ?? "")) {
          out.set(entry.project, null);
          continue;
        }
        throw new CliError("NotFound", `${entry.project} no longer exists, so this checkpoint cannot be restored. The conversation keeps its history.`);
      }
      const now = live.projects.get(entry.project) ?? null;
      const renamed = entry.created ? !!now && now !== entry.created : !!now && Date.parse(now) > target.at + MIGRATION_SKEW_MS;
      if (renamed) throw new CliError("ProjectIdentityChanged", `${entry.project} now names another project (created since this checkpoint), so the checkpoint cannot be restored there. The conversation keeps its history.`);
      out.set(entry.project, now);
    }
    return out;
  }
  /** The Branches a session's checkpoints name in `project` (the names a restore must not take). */
  branchesOf(root, project) {
    const out = /* @__PURE__ */ new Set();
    for (const c of this.checkpoints(root)) for (const e of c.entries ?? []) if (e.project === project) out.add(e.branch);
    for (const r of this.table.of(root)) if (r.project === project && r.branch) out.add(r.branch);
    return [...out];
  }
  /**
   * A Branch the host made for a session (a restore, a branched fork) becomes its row's Branch.
   * It is not the session's call, so an existing row keeps its `last` (LayerFS stamps calls to
   * the second; a host stamp in milliseconds would sort ahead of a call made in the same second).
   */
  async addBranch(root, project, created, branch) {
    await this.ready();
    await this.lane(`projects:${root}`, async () => {
      if (this.table.upsert(root, project, created, { branch, at: (/* @__PURE__ */ new Date()).toISOString(), keepLast: true }) !== "none") this.projectsChanged(root);
    });
  }
  /** Tell a session's agent something before its next turn (best effort). */
  async notify(sessionId, text8) {
    try {
      let agent = this.ctx.get?.("agents")?.get?.(sessionId);
      if (!agent) {
        const resolved = await this.ctx.get?.("sessionController")?.resolveAgent?.(sessionId);
        agent = resolved && !("error" in resolved) ? resolved.agent : void 0;
      }
      if (!agent?.inject) return;
      const { createUserMessage } = await import("@deepseek-ai/dsh-llm");
      agent.inject(createUserMessage({ content: [{ type: "text", text: text8 }], source: { kind: "working-directory" } }));
    } catch {
    }
  }
  /** A fork of `branch` as a host operation of `sessionId`: the successful fork's receipt id and the new Branch's head. */
  async tracedFork(sessionId, project, turn, branch, from, commit) {
    let receipt;
    const forked = await this.hostOperation(sessionId, project, "fork", turn, () => this.forkAt(project, branch, from, commit), (invocation) => {
      if (invocation.operation === "branch.fork" && invocation.outcome === "success") receipt = invocation.id;
    });
    const head = typeof forked.answer?.commit === "string" ? forked.answer.commit : void 0;
    return { ...receipt ? { receipt } : {}, ...head ? { head } : {} };
  }
  /** Fork `branch` at a commit id: from the branch that holds it, else from `main`. */
  async forkAt(project, branch, from, commit) {
    if (!commit) return { from, answer: await this.lfs.branch.fork(project, branch, from) };
    try {
      return { from, answer: await this.lfs.branch.fork(project, branch, from, { at: commit }) };
    } catch (error) {
      if (from === "main" || exists(error)) throw error;
      return { from: "main", answer: await this.lfs.branch.fork(project, branch, "main", { at: commit }) };
    }
  }
  /** Whether the session's live log has a turn open (started, not ended). */
  turnRunning(sessionId) {
    const session = this.ctx.sessions?.get?.(sessionId);
    if (!session) return false;
    const agents = this.ctx.get?.("agents");
    const boundary = typeof agents?.turnBoundaryOf === "function" ? agents.turnBoundaryOf(session) : void 0;
    if (boundary && "openTurnStartSeq" in boundary) return boundary.openTurnStartSeq !== null && boundary.openTurnStartSeq !== void 0;
    let open2 = false;
    for (const e of session.snapshotEvents?.(0) ?? []) {
      if (e?.type === "turn/start") open2 = true;
      else if (e?.type === "turn/end") open2 = false;
    }
    return open2;
  }
  lastTurn(sessionId) {
    const session = this.ctx.sessions?.get?.(sessionId);
    let turn = 0;
    for (const e of session?.snapshotEvents?.(0) ?? []) if (e.type === "turn/end" || e.type === "turn/start") turn = Math.max(turn, Number(e.data?.turn ?? 0));
    return turn;
  }
  /**
   * Branch the conversation and its files at a checkpoint: a DSH fork of the
   * conversation at the checkpoint's turn end, bound to the source's projects;
   * for each entry (the one at `commit`, else all) a `<branch>.r<n>` forked at
   * its head is the new conversation's Branch. The originals never move.
   */
  async branchAt(sessionId, commit, turn) {
    const root = await this.resolveRoot(sessionId);
    const target = this.checkpointAt(root, commit, turn);
    if (!target) throw new CliError("NotFound", "No such checkpoint in this session");
    const controller = this.ctx.get?.("sessionController");
    if (!controller?.fork) throw new CliError("Unavailable", "DSH session forking is not available in this profile");
    const atSeq = target.kind === "base" ? void 0 : target.endSeq;
    if (target.kind !== "base" && atSeq === void 0) throw new CliError("Busy", "That turn has not ended yet");
    const entries2 = (target.entries ?? []).filter((e) => e.head && (commit === null || e.head === commit));
    const created = await this.assertRestorable(target, entries2);
    const title = await this.currentTitle(root);
    const forked = await controller.fork({ sessionId: root, ...atSeq !== void 0 ? { atSeq } : {} });
    const child = String(forked.sessionId);
    if (title && typeof controller.rename === "function") {
      await Promise.resolve(controller.rename({ sessionId: child, title: increasedForkTitle(title) })).catch((error) => this.ctx.logger("layerfs").warn("session %s: fork not titled: %s", child, error?.message ?? error));
    }
    const inherited = atSeq !== void 0 ? atSeq + 1 : 0;
    await this.adoptFrom(child, root, inherited, target.at);
    const made = [];
    await this.lane(child, async () => {
      for (const entry of entries2) {
        const taken = [...this.branchesOf(root, entry.project), ...made.map((m) => m.branch)];
        const forkedBranch = await this.forkEntry(child, entry, 0, taken);
        await this.addBranch(child, entry.project, created.get(entry.project) ?? null, forkedBranch.branch);
        made.push({ project: entry.project, branch: forkedBranch.branch, from: entry.branch });
      }
    });
    this.ctx.layerfs.emit("layerfs-session", { sessionId: child });
    if (made.length) await this.notify(child, `This conversation was branched from turn ${target.turn}. Its LayerFS files are on new Branches: ${made.map((m) => `${m.project} ${m.branch} (from ${m.from})`).join("; ")}. Work on those; the source conversation's Branches are not yours.`);
    return { sessionId: child };
  }
  /** A session's current title: its newest `session/title` event (a rename included). */
  async currentTitle(sessionId) {
    const newest = (events) => {
      for (let i = events.length - 1; i >= 0; i--) {
        const event = events[i];
        if (event?.type === "session/title") return realSessionTitle(event.data?.title);
      }
      return null;
    };
    const live = this.ctx.sessions?.get?.(sessionId);
    if (live?.snapshotEvents) return newest(live.snapshotEvents(0));
    const local = localPersistence(this.ctx);
    if (typeof local?.open !== "function") return null;
    const reader = await local.open(sessionId, "read").catch(() => void 0);
    if (!reader) return null;
    try {
      return newest((await reader.read()).events ?? []);
    } catch {
      return null;
    } finally {
      await reader.close?.()?.catch?.(() => {
      });
    }
  }
  // ------------------------------------------------------------- forks
  /** The session a fork was cut from (recorded when it was adopted, or an earlier build's binding). */
  forkSourceOf(sessionId) {
    return this.state.read().forks?.[sessionId] ?? this.binding(sessionId)?.from?.session;
  }
  /** A fork's copies of the checkpoints its source made inside the inherited prefix (marked with where they came from). */
  inheritedCheckpoints(parent, inherited) {
    if (!Number.isFinite(inherited)) return [];
    return this.checkpoints(parent).filter((c) => c.commit && !c.error && c.kind !== "base" && (c.endSeq ?? c.seq) < inherited).map((c) => ({ ...c, inherited: c.inherited ?? parent }));
  }
  /**
   * A fork's rows: its source's (not removed) — with `until`, only the projects
   * the source's calls up to then used — its source recorded, and the
   * checkpoints its conversation inherited.
   */
  async adoptFrom(child, parent, inherited, until) {
    await this.ready();
    let used;
    if (until !== void 0) {
      const receipts = [];
      for (const id of [parent, ...this.subagentsOf(parent)]) {
        const sidecar = await this.records.readSidecar(id, { cached: true }).catch(() => void 0);
        if (Array.isArray(sidecar?.invocations)) receipts.push(...sidecar.invocations);
      }
      if (receipts.length) used = new Set(receipts.filter((r) => typeof r.at !== "number" || r.at <= until).map((r) => boundProject(r, this.mounts())).filter((p) => !!p));
    }
    if (this.state.read().forks?.[child] !== parent) this.state.update((s) => {
      (s.forks ??= {})[child] ??= parent;
    });
    await this.lane(`projects:${child}`, async () => {
      const rows = this.table.of(parent).filter((r) => !r.removed && (!used || used.has(r.project)));
      if (this.table.insert(rows.map((r) => ({ ...r, session: child })))) this.projectsChanged(child);
    });
    if (!this.checkpoints(child).length) {
      const list3 = this.inheritedCheckpoints(parent, inherited);
      if (list3.length) {
        this.checkpointCache.set(child, list3);
        await this.persistMetadata(child, list3).catch(() => {
        });
      }
    }
  }
  /**
   * The bound session a DSH fork was cut from. DSH records no source for an
   * ordinary fork, but a fork's log starts with exactly `inheritedEventCount`
   * of its source's events: the source is the live session bound to a project
   * whose log holds the same first and last inherited events. Only a fork that
   * has not run a turn of its own is matched.
   */
  async forkParentOf(session) {
    const id = String(session?.id ?? "");
    if (!session?.header?.isSeeded || session.header.origin === "subagent") return void 0;
    const inherited = Number(session.inheritedEventCount);
    if (!Number.isSafeInteger(inherited) || inherited <= 0) return void 0;
    const own2 = session.snapshotEvents?.(inherited) ?? [];
    if (own2.some((e) => e?.type === "turn/start")) return void 0;
    const first = session.snapshotEvents?.(0, 1)?.[0];
    const last = session.snapshotEvents?.(inherited - 1, inherited)?.[0];
    if (!first || !last) return void 0;
    await this.ready();
    const candidates = new Set(this.table.sessions());
    for (const b of Object.values(this.state.read().sessions)) if (b.kind === "project" && b.project) candidates.add(b.sessionId);
    candidates.delete(id);
    for (const candidate of candidates) {
      const live = this.ctx.sessions?.get?.(candidate);
      if (!live?.snapshotEvents || (live.seq ?? 0) < inherited) continue;
      if (sameEvent(live.snapshotEvents(0, 1)[0], first) && sameEvent(live.snapshotEvents(inherited - 1, inherited)[0], last)) return candidate;
    }
    return void 0;
  }
  /**
   * A new DSH fork (Chat's "Branch into a new conversation") of a bound session
   * starts bound to its source's projects with the checkpoints its conversation
   * inherited. No LayerFS call: the Branches stay the source's until the fork's
   * agent forks its own.
   * @returns whether the fork was matched to a source.
   */
  async adoptFork(agent) {
    const session = agent?.session;
    const id = String(agent?.id ?? "");
    if (!session?.header?.isSeeded || this.forkSourceOf(id)) return false;
    const parent = await this.forkParentOf(session);
    if (!parent) return false;
    await this.adoptFrom(id, parent, Number(session.inheritedEventCount));
    this.ctx.layerfs.emit("layerfs-session", { sessionId: id });
    return true;
  }
  // ------------------------------------------------------------- availability
  /**
   * One read-only pass over the Stores of the projects sessions are bound to
   * (records used in the last half hour): their health answers
   * `session.projects` (`unreachable`). Nothing is interrupted or started: no
   * session's turn waits on a project. Emits `layerfs-availability` and the
   * affected sessions' `layerfs-session {projects: true}` when a health changes.
   */
  refreshAvailability() {
    this.availabilityRun ??= this.pollAvailability().finally(() => {
      this.availabilityRun = void 0;
    });
    return this.availabilityRun;
  }
  /** The last observed health of each watched Store. */
  availability() {
    return Object.fromEntries(this.storeHealth);
  }
  /** The Stores of the projects of sessions used or looked at in the last {@link WATCH_MS}. */
  watchedStores() {
    const stores = /* @__PURE__ */ new Set();
    const now = Date.now();
    for (const row of this.table.rows()) {
      if (row.removed) continue;
      if (now - (Date.parse(row.last) || 0) > WATCH_MS && now - (this.viewed.get(row.session) ?? 0) > WATCH_MS) continue;
      const s = storeOf2(row.project);
      if (s) stores.add(s);
    }
    return stores;
  }
  /** Whether any Store is watched (the poll has something to read). */
  watchesAvailability() {
    return this.watchedStores().size > 0;
  }
  async pollAvailability() {
    const stores = this.watchedStores();
    if (!stores.size) return;
    let rows;
    try {
      rows = (await this.lfs.store.list({ detail: true }))?.items ?? [];
    } catch (error) {
      this.ctx.logger("layerfs").warn("availability: store list: %s", String(error?.message ?? error));
      return;
    }
    const changed2 = /* @__PURE__ */ new Set();
    for (const name5 of stores) {
      const row = rows.find((r) => r?.store === name5);
      let live;
      const askServer = row?.engine === "postgresql" && Date.now() - (this.serverChecked.get(name5) ?? 0) >= SERVER_CHECK_MS;
      if (askServer) {
        this.serverChecked.set(name5, Date.now());
        live = await this.lfs.store.get(name5, { detail: true, with: ["live"] }).catch(() => void 0);
      }
      const previous = this.storeHealth.get(name5);
      let health = classifyStore(row, live);
      if (row?.engine === "postgresql" && !askServer && previous?.state === "unavailable" && health.state === "available") health = previous;
      if (previous?.state !== health.state || previous?.reason !== health.reason) changed2.add(name5);
      this.storeHealth.set(name5, health);
      this.healthAt.set(name5, Date.now());
    }
    if (!changed2.size) return;
    this.ctx.layerfs.emit("layerfs-availability", { stores: Object.fromEntries([...stores].map((s) => [s, this.storeHealth.get(s)])) });
    for (const root of new Set(this.table.rows().filter((r) => changed2.has(storeOf2(r.project) ?? "")).map((r) => r.session))) this.projectsChanged(root);
  }
  // ------------------------------------------------------------- earlier builds' Sandboxes
  /**
   * End a leftover Workspace before its Sandbox goes. A forced unmount first, and when that is
   * refused (a gone daemon's overlay with changes answers `Dirty`) one with `--discard --force`.
   */
  async discardLeftover(sessionId, project, handle2) {
    return await this.tracedCall(sessionId, project, "workspace.unmount", () => this.lfs.workspace.unmount(handle2, { force: true, discard: false })).catch(() => this.tracedCall(sessionId, project, "workspace.unmount", () => this.lfs.workspace.unmount(handle2, { force: true, discard: true })));
  }
  /**
   * Retire the session Sandbox an earlier build made (`dsh-<id>`, whose `main` Workspace
   * recorded checkpoints): dsh made it, so dsh ends it. `main` is unmounted (the session Branch
   * keeps every checkpoint) and the Sandbox is removed when nothing else is mounted there; a
   * Workspace an agent mounted there stays, with its Sandbox. A failed read leaves it alone.
   * Only on request (the Sandboxes page's close, a project's removal), never by migration.
   */
  async retireLegacySandbox(binding) {
    const { sessionId, project } = binding;
    if (!project) return;
    const sandbox = binding.sandbox ?? sandboxOf2(sessionId);
    let observed;
    try {
      observed = await sandboxWorkspaces(this.lfs, sandbox);
    } catch {
      return;
    }
    const handle2 = `${sandbox}:${WS_NAME}`;
    const mounted = observed?.workspaces ?? [];
    if (mounted.some((w) => w?.workspace === handle2)) {
      await this.discardLeftover(sessionId, project, handle2).catch(() => void 0);
    }
    if (mounted.every((w) => w?.workspace === handle2)) await this.tracedCall(sessionId, project, "sandbox.remove", () => this.lfs.sandbox.remove(sandbox, { force: true })).catch(() => void 0);
  }
  /** The Sandboxes page's close of an earlier build's session Sandbox: retire it. False when no session made it. */
  async closeSessionSandbox(name5) {
    const owner = Object.values(this.state.read().sessions).find((b) => b.kind === "project" && b.sandbox === name5);
    if (!owner) return false;
    await this.retireLegacySandbox(owner);
    this.state.update((s) => {
      const b = s.sessions[owner.sessionId];
      if (b) {
        delete b.sandbox;
        delete b.ws;
        delete b.mount;
        b.state = "closed";
      }
    });
    return true;
  }
  /**
   * Before a project is removed: the Sandboxes an earlier build made for its
   * conversations (`dsh-<id>`, and the `run-<id>` Sandboxes for commands its
   * agents were told to use) keep the Store's daemon running and LayerFS refuses
   * the removal while one runs, so they go, empty or holding only this project's
   * Workspaces.
   */
  async closeProject(project) {
    const legacy = Object.values(this.state.read().sessions).filter((b) => b.kind === "project" && b.project === project);
    for (const b of legacy) if (b.sandbox || b.ws) await this.retireLegacySandbox(b).catch(() => {
    });
    const conversations = /* @__PURE__ */ new Set();
    for (const b of legacy) conversations.add(legacyRunSandbox(b.sessionId));
    for (const id of this.records.ownedSessionIds(project)) conversations.add(legacyRunSandbox(id));
    const listed = await pages((paging) => this.lfs.sandbox.list({ project, ...paging })).catch(() => []);
    const sessionBoxes = listed.filter((s) => typeof s?.sandbox === "string" && (s.sandbox.startsWith("dsh-") || conversations.has(s.sandbox)));
    if (!sessionBoxes.length) return;
    const named = await workspaceProjects(this.lfs);
    for (const s of sessionBoxes) {
      const own2 = [...named].filter(([ws]) => ws.startsWith(`${s.sandbox}:`));
      const ours = typeof s.project === "string" ? s.project === project : conversations.has(s.sandbox) ? own2.every(([, p]) => p === project) : own2.length > 0 && own2.every(([, p]) => p === project);
      if (ours) await this.lfs.sandbox.remove(s.sandbox, { force: true }).catch(() => {
      });
    }
  }
  /** A project was removed: its rows stay (history is kept) and now read as removed; the pages hear of it. */
  async forgetProject(project) {
    this.records.catalog?.forgetLive();
    for (const root of new Set(this.table.forProject(project).map((r) => r.session))) this.projectsChanged(root);
    this.ctx.layerfs.emit("layerfs-workspaces-changed", { project });
  }
  // ------------------------------------------------------------- conversations of earlier builds
  /**
   * Whether one conversation has never started: it has no user/assistant
   * message, no title and no turn in its log, and no checkpoint, archive or
   * mirror record. False for a subagent, an imported/seeded session and
   * anything that cannot be verified, so a caller may only ever delete what
   * this proves blank.
   */
  async neverStarted(sessionId, known3 = {}) {
    const state = this.state.read();
    const binding = state.sessions[sessionId];
    if (binding?.kind === "shared" || binding?.from || binding?.base || this.checkpoints(sessionId).length || state.mirror[sessionId]) return false;
    const local = localPersistence(this.ctx);
    let unreadable = false;
    const unread = () => {
      unreadable = true;
      return void 0;
    };
    const snapshot = "snapshot" in known3 ? known3.snapshot : await local?.stat?.(sessionId).catch(unread);
    if (snapshot?.header?.origin === "subagent" || snapshot?.header?.isSeeded === true) return false;
    const sidecar = "sidecar" in known3 ? known3.sidecar : await this.records.readSidecar(sessionId, { cached: true }).catch(unread);
    if (unreadable) return false;
    if (realSessionTitle(sidecar?.title) !== null || sidecar?.archive?.count || sidecar?.checkpoints?.length || sidecar?.invocations?.length) return false;
    if (!snapshot) return false;
    if (Number(snapshot.eventCount) > BLANK_EVENTS_MAX) return false;
    const live = this.ctx.get?.("sessions")?.get?.(sessionId);
    if (live) return neverStartedLog(live.snapshotEvents?.(0) ?? []);
    const reader = await local?.open?.(sessionId, "read").catch(() => void 0);
    if (!reader) return false;
    try {
      const read = await reader.read(0, BLANK_EVENTS_MAX + 1);
      return neverStartedLog(read?.events ?? []);
    } catch {
      return false;
    } finally {
      await reader.close?.().catch(() => {
      });
    }
  }
  /**
   * Delete project conversations an earlier build left that never started. A
   * candidate has a legacy binding and is proven blank by {@link neverStarted};
   * the current selection, loaded, archived and excluded ids are kept.
   * `dryRun` defaults to true. A host that cannot name DSH's archive set refuses
   * a real run.
   */
  async pruneNeverStarted(options = {}) {
    const state = this.state.read();
    const only = typeof options.project === "string" && options.project ? options.project : void 0;
    const current = new Set(Array.isArray(options.current) ? options.current : options.current ? [options.current] : []);
    const claimed = this.ctx.workspaceRegistry?.archivedSessionIds;
    const archiveKnown = Array.isArray(claimed);
    if (options.dryRun === false && !archiveKnown) {
      throw new CliError(
        "InvalidInput",
        "Refusing to delete: this host cannot verify DSH's archived conversations (workspaceRegistry.archivedSessionIds is not available), so an archived draft could be mistaken for a candidate. Nothing was deleted; a dry run still lists candidates. Restart DSH to apply.",
        { archiveKnown: false, reason: "archive-unknown" },
        "refusal",
        "Restart DSH so the host exposes workspaceRegistry.archivedSessionIds, then run again with dryRun: false"
      );
    }
    const archived = new Set(archiveKnown ? claimed : []);
    const exclude = /* @__PURE__ */ new Set([...archived, ...Array.isArray(options.exclude) ? options.exclude : options.exclude ? [options.exclude] : []]);
    const catalog = this.ctx.get?.("sessions");
    const candidates = [];
    for (const id of Object.keys(state.sessions).sort()) {
      if (only && state.sessions[id]?.project !== only) continue;
      if (current.has(id) || exclude.has(id) || catalog?.get?.(id)) continue;
      if (await this.neverStarted(id).catch(() => false)) candidates.push(id);
    }
    if (options.dryRun !== false || !candidates.length) return { candidates, deleted: [], archiveKnown };
    const deleted = [];
    const projects = /* @__PURE__ */ new Set();
    for (const id of candidates) {
      const removed = await this.lane(id, async () => {
        if (catalog?.get?.(id)) return false;
        if (!await this.neverStarted(id).catch(() => false)) return false;
        const project = this.state.read().sessions[id]?.project;
        await this.records.deleteSessions([id]);
        this.store?.forget(id);
        this.state.update((s) => {
          delete s.sessions[id];
          delete s.checkpoints[id];
          delete s.mirror[id];
          this.checkpointCache.delete(id);
        });
        if (project) projects.add(project);
        return true;
      });
      if (removed) deleted.push(id);
    }
    for (const id of deleted) this.ctx.layerfs.emit("layerfs-session", { sessionId: id, deleted: true });
    for (const project of projects) this.ctx.layerfs.emit("layerfs-workspaces-changed", { project });
    return { candidates, deleted, archiveKnown };
  }
  /**
   * Delete one project's conversations on this DSH that an earlier build owned
   * by it (by identity when one is recorded, else by address). The project
   * itself is not touched.
   * @returns the deleted session ids.
   */
  async deleteConversationsOfProject(project, projectId) {
    const records = this.records;
    const state = this.state.read();
    const found = /* @__PURE__ */ new Map();
    const mine = (id, key) => {
      const recorded = projectId ? records.projectIdOf(id) : void 0;
      return recorded ? recorded === projectId : key === project;
    };
    for (const id of records.ownedSessionIds() ?? []) {
      const key = records.ownerOf(id)?.project;
      if (key && mine(id, key)) found.set(id, key);
    }
    for (const b of Object.values(state.sessions)) if (b.project && (b.kind === "project" || b.kind === "shared") && mine(b.sessionId, b.project)) found.set(b.sessionId, b.project);
    return this.deleteConversations([...found].map(([id, key]) => ({ id, projects: [key] })).sort((a, b) => a.id.localeCompare(b.id)));
  }
  /**
   * Delete one conversation: any session, bound by use, an earlier build's
   * project conversation or never bound (owner 2026-12-11: a session may be
   * deleted or archived freely). Its records here go; Branches stay.
   * @returns the deleted session ids (this one).
   */
  async deleteConversation(id) {
    const binding = this.state.read().sessions[id];
    const legacy = (binding && (binding.kind === "project" || binding.kind === "shared") ? binding.project : void 0) ?? this.records.ownerOf(id)?.project;
    return this.deleteConversations([{ id, projects: legacy ? [legacy] : [] }]);
  }
  /**
   * A loaded session is archived with its activity stopped first, through DSH's
   * workspace registry; then its log, owner route, binding rows, checkpoints and
   * store progress are removed, and the session Sandbox an earlier build made
   * for it (`dsh-<id>`) is force-closed. Project files, Branches, other
   * Sandboxes and the copies archived inside Stores are not touched.
   */
  async deleteConversations(targets) {
    if (!targets.length) return [];
    const ids = targets.map((t) => t.id);
    for (const id of ids) {
      if (!this.ctx.sessions.get(id)) continue;
      await this.ctx.workspaceRegistry.archiveSession(id, { stopActivity: true }).catch((error) => {
        this.ctx.logger("layerfs").warn("delete: could not stop session %s: %s", id, String(error?.message ?? error));
      });
    }
    await Promise.all(ids.map((id) => this.lane(id, async () => {
    })));
    for (const id of ids) {
      const binding = this.binding(id);
      if (binding?.kind === "project" && binding.sandbox) await this.lfs.sandbox.remove(binding.sandbox, { force: true }).catch(() => {
      });
      this.store?.forget(id);
    }
    await this.records.deleteSessions(ids);
    await this.ready();
    const rows = this.table.removeSessions(ids);
    this.state.update((s) => {
      for (const id of ids) {
        delete s.sessions[id];
        delete s.checkpoints[id];
        delete s.mirror[id];
        delete s.forks?.[id];
        this.checkpointCache.delete(id);
      }
    });
    for (const id of ids) this.ctx.layerfs.emit("layerfs-session", { sessionId: id, deleted: true });
    for (const project of /* @__PURE__ */ new Set([...targets.flatMap((t) => t.projects), ...rows.map((r) => r.project)])) this.ctx.layerfs.emit("layerfs-workspaces-changed", { project });
    return ids;
  }
  // ------------------------------------------------------------- the view
  /**
   * `session.state`: answers for every session, bound or not, never throws for
   * an unbound one and makes no LayerFS call. A subagent answers its root's.
   * `binding`/`project` describe the FIRST bound project (back-compat for
   * one-project readers): the picker's default, the newest bound row; `projects` is every row.
   */
  async view(sessionId, _options = {}) {
    const root = await this.resolveRoot(sessionId);
    await this.ready();
    this.viewed.set(root, Date.now());
    const projects = this.table.of(root).length ? this.entries(root, await this.live({ cached: true })) : [];
    const first = projects.find((p) => p.state === "bound") ?? projects[0];
    const branch = first?.branch ?? null;
    const at = first ? Date.parse(first.last) || 0 : 0;
    const binding = first ? {
      sessionId: root,
      kind: "project",
      project: first.project,
      ...branch ? { branch } : {},
      anchor: "",
      scratch: "",
      projectId: this.records.projectIdOf(root),
      state: "bound",
      executionState: "active",
      createdAt: at,
      updatedAt: at,
      ...branchFields(root, branch)
    } : null;
    const mirror = this.state.read().mirror[root] ?? null;
    const archived = !!mirror || !!this.records.ownerOf(root);
    const live = this.ctx.sessions?.get?.(root);
    const snapshot = archived && !live ? await Promise.resolve(localPersistence(this.ctx)?.stat?.(root)).catch(() => void 0) : void 0;
    return {
      sessionId: root,
      binding,
      checkpoints: this.checkpoints(root),
      project: first?.project ?? null,
      projects,
      execution: first ? { state: "active", available: !first.unreachable, ...first.unreachable ? { reason: first.unreachable } : {}, ...binding?.projectId ? { projectId: binding.projectId } : {} } : void 0,
      status: null,
      mirror,
      archive: archived ? {
        localCount: live ? live.snapshotEvents(0).length : snapshot?.eventCount ?? 0,
        savedCount: mirror?.count ?? 0,
        ...mirror ? { updatedAt: mirror.updatedAt, ...mirror.error ? { error: mirror.error } : {} } : {}
      } : null
    };
  }
};

// src/host/sessions/store.ts
import { constants } from "node:fs";
import { chmod, lstat, mkdir as mkdir3, mkdtemp, open, readdir, rm } from "node:fs/promises";
import { join as join23 } from "node:path";
import { createHash as createHash8 } from "node:crypto";
import { sessionFormatCatalog } from "@deepseek-ai/dsh-session-format-catalog";
var STORE_PREFIX = "dsh.session.";
function branchHead(branch) {
  const id = branch?.commit;
  return typeof id === "string" && id ? id : null;
}
var DIR = "/.dsh/session";
var MISS_MS = 3e4;
var DISCOVERY_MS = 5e3;
var PART_LIMIT = 32;
var COMPACT_FLOOR = 64 * 1024;
var sha2 = (text8) => createHash8("sha256").update(text8).digest("hex");
var joinLines = (lines2, from = 0, to = lines2.length) => to > from ? lines2.slice(from, to).join("\n") + "\n" : "";
var STREAM_FILE = { session: /^session(\.[0-9]+)?\.jsonl$/, invocations: /^invocations(\.[0-9]+)?\.jsonl$/, bindings: /^bindings(\.[0-9]+)?\.jsonl$/ };
function planStream(stem, lines2, mark, remote) {
  const text8 = joinLines(lines2);
  const next = { lines: lines2.length, digest: sha2(text8) };
  const last = remote?.[remote.length - 1];
  if (mark && remote?.length && last.to === mark.lines && lines2.length >= mark.lines && sha2(joinLines(lines2, 0, mark.lines)) === mark.digest) {
    const added = joinLines(lines2, mark.lines);
    if (!added) return { changes: [], pieces: [...remote], mark: next, text: text8 };
    const bytes = Buffer.byteLength(added);
    const parts = remote.length;
    const partBytes = remote.slice(1).reduce((sum, piece) => sum + piece.bytes, 0) + bytes;
    if (parts <= PART_LIMIT && partBytes <= Math.max(remote[0].bytes, COMPACT_FLOOR)) {
      const piece = { file: `${stem}.${mark.lines}.jsonl`, from: mark.lines, to: lines2.length, bytes };
      return { changes: [{ op: "write", path: `${DIR}/${piece.file}`, content: added }], pieces: [...remote, piece], mark: next, text: text8 };
    }
  }
  const base = { file: `${stem}.jsonl`, from: 0, to: lines2.length, bytes: Buffer.byteLength(text8) };
  return {
    changes: [...(remote ?? []).filter((piece) => piece.file !== base.file).map((piece) => ({ op: "rm", path: `${DIR}/${piece.file}` })), { op: "write", path: `${DIR}/${base.file}`, content: text8 }],
    pieces: [base],
    mark: next,
    text: text8
  };
}
var archiveDigest = (logDigest, rest, invocationsDigest, bindingsDigest) => sha2(JSON.stringify([logDigest, sha2(JSON.stringify({ ...rest, archive: void 0 })), invocationsDigest, ...bindingsDigest !== void 0 ? [bindingsDigest] : []]));
function piecesOf(manifest, stream) {
  const pieces = manifest?.[stream === "session" ? "log" : stream];
  if (!Array.isArray(pieces) || !pieces.length) throw new CliError("InvalidInput", "The stored manifest lists no archive files");
  let at = 0;
  for (const piece of pieces) {
    if (typeof piece?.file !== "string" || !STREAM_FILE[stream].test(piece.file) || piece.from !== at || !Number.isSafeInteger(piece.to) || piece.to < at || !Number.isSafeInteger(piece.bytes)) throw new CliError("InvalidInput", "Unsafe or discontinuous session archive file list");
    at = piece.to;
  }
  return pieces;
}
var compact2 = (sessionId) => sessionId.replace(/^session-/, "").replace(/[^A-Za-z0-9]/g, "").toLowerCase();
var storeBranchOf = (sessionId) => `${STORE_PREFIX}${compact2(sessionId)}`;
var storedHeads = (stored) => stored.map((b) => `${b.name}@${branchHead(b) ?? ""}`).join("\n");
var copyRows = (rows) => rows.map((row) => ({ ...row }));
var rowsSignature = (rows) => (rows ?? []).map((row) => [
  row.sessionId,
  row.projectId ?? "",
  row.title ?? "",
  row.branch,
  row.codeBranch ?? "",
  row.events,
  row.checkpoints,
  row.updatedAt ?? "",
  row.local ? 1 : 0,
  row.shared ? 1 : 0
].join("\0")).join("");
var SessionStore = class {
  constructor(ctx, sessions) {
    this.ctx = ctx;
    this.sessions = sessions;
  }
  ctx;
  sessions;
  timers = /* @__PURE__ */ new Map();
  /** Where each stored session found by discovery lives (session id -> project). */
  found = /* @__PURE__ */ new Map();
  syncing = /* @__PURE__ */ new Map();
  /** Session ids discovery did not find, and when: not searched again for {@link MISS_MS}. */
  missed = /* @__PURE__ */ new Map();
  get lfs() {
    return this.ctx.layerfs.lfs;
  }
  /** Mirror soon (debounced): after `turn/end` and on disposal. */
  schedule(sessionId, delay = 1200) {
    clearTimeout(this.timers.get(sessionId));
    this.timers.set(sessionId, setTimeout(() => {
      this.timers.delete(sessionId);
      void this.mirror(sessionId).catch((error) => this.ctx.logger("layerfs").warn("session store %s: %s", sessionId, error?.message ?? error));
    }, delay));
  }
  dispose() {
    for (const t of this.timers.values()) clearTimeout(t);
    this.timers.clear();
  }
  /** Drop a deleted session's pending mirror and discovery memo. */
  forget(sessionId) {
    const project = this.known(sessionId);
    clearTimeout(this.timers.get(sessionId));
    this.timers.delete(sessionId);
    this.found.delete(sessionId);
    if (project) this.invalidateDiscovery(project);
  }
  /** Mirrors queued on their Store's lane that have not started (session id -> run). */
  queued = /* @__PURE__ */ new Map();
  /**
   * Append the session's new events to its project. Saves to one Store run one
   * at a time (concurrent writers only queue on LayerFS's Store lock), and a
   * session already queued is not queued twice: its run reads the latest log.
   */
  mirror(sessionId) {
    const waiting = this.queued.get(sessionId);
    if (waiting) return waiting;
    const project = this.sessions.binding(sessionId)?.project;
    if (!project) return Promise.resolve();
    let started = false;
    const run = this.sessions.lane(`archive:${project.split("/")[0]}`, () => {
      started = true;
      this.queued.delete(sessionId);
      return this.mirrorNow(sessionId);
    });
    if (!started) this.queued.set(sessionId, run);
    return run;
  }
  async mirrorNow(sessionId) {
    const binding = this.sessions.binding(sessionId);
    if (!binding || !binding.project) return;
    const session = this.ctx.get("sessions")?.get(sessionId);
    if (!session && !await localPersistence(this.ctx)?.stat(sessionId)) return;
    const project = binding.project;
    const branch = storeBranchOf(sessionId);
    const state = this.sessions.state.read().mirror[sessionId];
    const persistence = localPersistence(this.ctx);
    await persistence.flush();
    const handle2 = await persistence.open(sessionId, "read");
    let header, inheritedEventCount, events;
    try {
      header = handle2.header;
      inheritedEventCount = handle2.inheritedEventCount ?? 0;
      events = (await handle2.read()).events;
    } finally {
      await handle2.close();
    }
    const at = events.length;
    const from = state?.count ?? 0;
    const checkpoints = this.sessions.checkpoints(sessionId);
    const records = new SessionRecords(this.ctx);
    const annotations = await records.readSidecar(sessionId) ?? { version: 1, sessionId, project, invocations: [] };
    const codeBranch = binding.branch ?? (binding.parent ? this.sessions.binding(binding.parent)?.branch : null) ?? null;
    const title = this.titleOf(session ?? { snapshotEvents: () => events });
    const sidecar = { ...annotations, title, bindingKind: binding.kind, ...binding.parent ? { sharedParent: binding.parent } : {}, codeBranch, checkpoints, archive: { count: at, updatedAt: Date.now() } };
    const { invocations = [], ...rest } = sidecar;
    const logLines = [
      JSON.stringify(sessionFormatCatalog.encodeCurrentHeader({ ...header, delegationDepth: header.delegationDepth ?? 0 }, inheritedEventCount)),
      ...events.map((event) => JSON.stringify(sessionFormatCatalog.encodeCurrentEvent(event)))
    ];
    const invocationLines = (Array.isArray(invocations) ? invocations : []).map((row) => JSON.stringify(row));
    const confirmed = state?.digest ? state : void 0;
    try {
      await records.assertSessionIdentity(sessionId);
      let remote = null;
      if (confirmed) {
        remote = await this.readManifest(project, branch);
        if (remote.digest !== confirmed.digest || remote.count !== from) {
          throw new CliError("ArchiveConflict", "The project archive differs from the last confirmed save, possibly after restore or another writer. Local history is retained; reconcile the archive before saving again.");
        }
      }
      const v3 = remote?.version === 3 || remote?.version === 4;
      const marks = v3 ? confirmed?.streams : void 0;
      const log = planStream("session", logLines, marks?.log, v3 ? piecesOf(remote, "session") : void 0);
      const receipts = planStream("invocations", invocationLines, marks?.invocations, v3 ? piecesOf(remote, "invocations") : void 0);
      const digest3 = archiveDigest(log.mark.digest, rest, receipts.mark.digest);
      if (confirmed?.digest === digest3 && !confirmed.error) return;
      const manifest = {
        version: 4,
        kind: "dsh-session",
        sessionId,
        project,
        projectId: records.projectIdOf(sessionId),
        header,
        inheritedEventCount,
        title,
        codeBranch,
        bindingKind: binding.kind,
        ...binding.parent ? { sharedParent: binding.parent } : {},
        count: at,
        log: log.pieces,
        invocations: receipts.pieces,
        checkpoints,
        digest: digest3,
        updatedAt: Date.now()
      };
      const changes = [
        ...confirmed ? [] : [{ op: "mkdir", path: DIR }],
        ...log.changes,
        ...receipts.changes,
        { op: "write", path: `${DIR}/layerfs.json`, content: JSON.stringify(rest) + "\n" },
        { op: "write", path: `${DIR}/manifest.json`, content: JSON.stringify(manifest) + "\n" }
      ];
      let saved = false;
      if (!confirmed) {
        await withoutTraceContext(() => this.lfs.branch.fork(project, branch, "main")).catch(async (error) => {
          if (error?.code !== "Exists") throw error;
          const existing = await this.readManifest(project, branch).catch((e) => {
            if (e?.code === "NotFound") return null;
            throw e;
          });
          if (existing && existing.digest !== digest3) throw new CliError("ArchiveConflict", "An archive already exists for this conversation. Reconcile it before saving local history.");
          saved = !!existing;
        });
      }
      const bytes = changes.reduce((sum, change) => sum + (typeof change.content === "string" ? Buffer.byteLength(change.content) : 0), 0);
      if (!saved) await withoutTraceContext(() => this.lfs.file.apply(project, branch, changes, { message: `dsh session ${compact2(sessionId).slice(0, 8)}: events ${from}..${at} (${bytes} bytes)` }));
      const streams = { log: log.mark, invocations: receipts.mark };
      this.sessions.state.update((s) => {
        s.mirror[sessionId] = { project, branch, count: at, segments: log.pieces.map(({ file, from: from2, to }) => ({ file, from: from2, to })), streams, updatedAt: Date.now(), digest: digest3 };
      });
      await records.updateSidecar(sessionId, (value) => {
        value.title = sidecar.title;
        value.bindingKind = binding.kind;
        if (binding.parent) value.sharedParent = binding.parent;
        value.codeBranch = codeBranch;
        value.checkpoints = checkpoints;
        value.archive = sidecar.archive;
      });
      this.invalidateDiscovery(project);
      this.ctx.layerfs.emit("layerfs-session", { sessionId });
    } catch (error) {
      this.sessions.state.update((s) => {
        s.mirror[sessionId] = { ...state ?? { project, branch, count: from, segments: [] }, updatedAt: Date.now(), error: String(error?.message ?? error) };
      });
      await records.updateSidecar(sessionId, (value) => {
        value.archive = { count: from, updatedAt: Date.now(), error: String(error?.message ?? error) };
      });
      this.invalidateDiscovery(project);
      throw error;
    }
  }
  titleOf(session) {
    let title = null;
    for (const e of session.snapshotEvents?.(0) ?? []) {
      if (e.type === "session/title" && typeof e.data?.title === "string") title = e.data.title;
      if (!title && e.type === "user/message") {
        const text8 = (e.data?.message?.content ?? e.data?.content ?? []).find?.((p) => p?.type === "text")?.text;
        if (typeof text8 === "string") title = text8.slice(0, 80);
      }
    }
    return title;
  }
  /**
   * Parsed manifests of stored sessions by `project\0branch`, with the Branch head they
   * were read at: a Branch whose head did not move is not read again. The session list
   * is polled by every open project view, and re-reading each manifest per poll stalled
   * host reads during a team run (Quarry v2 FIX-LOG F22).
   */
  manifests = /* @__PURE__ */ new Map();
  /** Discovery walks in flight by project: concurrent callers share one walk. */
  discovering = /* @__PURE__ */ new Map();
  /** How each running walk started: fresh or not, and under which invalidation epoch ({@link epochOf}). */
  walkStart = /* @__PURE__ */ new WeakMap();
  /** Invalidations by project, and of every project: a walk that started before one is stale. */
  epochs = /* @__PURE__ */ new Map();
  allEpoch = 0;
  epochOf(project) {
    return `${this.allEpoch}.${this.epochs.get(project) ?? 0}`;
  }
  /**
   * The last completed discovery answer by `project\0identity`, with the Branch
   * heads it was built from: a listing still lists the Branches (one kept read),
   * and an answer whose heads all still match is reused. When a head moved (a
   * save, a new session, a deletion) the listing answers what this holds and
   * rebuilds behind the call. The short age bound only refreshes a stored row's
   * `local` flag when another process adds the log.
   */
  discoveries = /* @__PURE__ */ new Map();
  /**
   * The sessions stored in a project, joined with what this DSH has locally.
   * `identity` keys the short-lived answer (a listing knows the project's live
   * identity); `fresh` skips it for reads that must find a conversation (open,
   * sync, recovery). A local write invalidates it before it returns.
   *
   * A listing — a caller that names its identity or says what it already stat'ed,
   * as `sessions.list` does — never waits for a walk: it answers what the last
   * walk knew (possibly nothing) and the walk finishes behind it, emitting one
   * `layerfs-session` change event so the client rereads and sees the rows it
   * found (or loses the ones that are gone). A bare or `fresh` call still waits:
   * it is a lookup, not a paint, and it must answer from the Store.
   */
  discover(project, { fresh = false, identity, local } = {}) {
    const key = `${project}\0${identity ?? ""}`;
    if (!fresh && (identity !== void 0 || local !== void 0)) return this.listing(project, key, local);
    const running = this.discovering.get(project);
    const started = running && this.walkStart.get(running);
    if (running && started && started.epoch === this.epochOf(project) && (started.fresh || !fresh)) return running;
    const epoch = this.epochOf(project);
    const walk2 = this.discoverNow(project, key, fresh, local, void 0, epoch).finally(() => {
      if (this.discovering.get(project) === walk2) this.discovering.delete(project);
    });
    this.walkStart.set(walk2, { fresh, epoch });
    this.discovering.set(project, walk2);
    return walk2;
  }
  /**
   * Drop the short-lived discovery answers: one project, or all when the write
   * moved between projects. The known rows stay for the next listing (a Store
   * walk must not make a list blink empty); marking the answer stale forces that
   * listing to walk.
   */
  invalidateDiscovery(project) {
    if (project === void 0) this.allEpoch++;
    else this.epochs.set(project, (this.epochs.get(project) ?? 0) + 1);
    for (const [key, value] of this.discoveries) if (project === void 0 || key.startsWith(`${project}\0`)) this.discoveries.set(key, { ...value, at: 0 });
  }
  /** A list read: one Branch list inline (the change token), the last walk's answer, the walk behind. */
  async listing(project, key, local) {
    const kept2 = this.discoveries.get(key);
    const epoch = this.epochOf(project);
    const stored = await this.storedBranches(project);
    const heads = storedHeads(stored);
    if (kept2 && kept2.heads === heads && Date.now() - kept2.at < DISCOVERY_MS) return copyRows(kept2.value);
    this.walkBehind(project, key, local, { stored, heads, epoch });
    return kept2 ? copyRows(kept2.value) : [];
  }
  /** Start the walk a listing could not wait for, unless one already runs; emit once when it lands with a changed answer. */
  walkBehind(project, key, local, seed) {
    const running = this.discovering.get(project);
    if (running && this.walkStart.get(running)?.epoch === seed.epoch) return;
    const before = this.discoveries.get(key)?.value;
    const walk2 = this.discoverNow(project, key, false, local, seed, seed.epoch);
    this.walkStart.set(walk2, { fresh: false, epoch: seed.epoch });
    this.discovering.set(project, walk2);
    void walk2.then(() => {
      const after = this.discoveries.get(key)?.value;
      if (rowsSignature(before) !== rowsSignature(after)) this.ctx.layerfs.emit("layerfs-session", { project, discovery: true });
    }, (error) => {
      try {
        this.ctx.logger("layerfs").warn("session store: discover %s: %s", project, error?.message ?? error);
      } catch {
      }
    }).finally(() => {
      if (this.discovering.get(project) === walk2) this.discovering.delete(project);
    });
  }
  async storedBranches(project) {
    const branches = (await pages((paging) => this.lfs.branch.list(project, { prefix: STORE_PREFIX, ...paging }))).map((b) => ({ ...b, name: b.branch }));
    return branches.filter((b) => typeof b.name === "string" && b.name.startsWith(STORE_PREFIX));
  }
  async discoverNow(project, key, fresh, local, seed, epoch = this.epochOf(project)) {
    const stored = seed?.stored ?? await this.storedBranches(project);
    const heads = seed?.heads ?? storedHeads(stored);
    const kept2 = fresh ? void 0 : this.discoveries.get(key);
    if (kept2 && kept2.heads === heads && Date.now() - kept2.at < DISCOVERY_MS) return copyRows(kept2.value);
    const out = [];
    const seen = /* @__PURE__ */ new Set();
    for (const b of stored) {
      try {
        const manifestKey = `${project}\0${b.name}`;
        seen.add(manifestKey);
        const head = branchHead(b);
        const keptManifest = head ? this.manifests.get(manifestKey) : void 0;
        const manifest = keptManifest && keptManifest.head === head ? keptManifest.manifest : await this.readManifest(project, b.name);
        if (head) this.manifests.set(manifestKey, { head, manifest });
        else this.manifests.delete(manifestKey);
        out.push({
          sessionId: manifest.sessionId,
          projectId: manifest.projectId,
          title: manifest.title ?? null,
          branch: b.name,
          codeBranch: manifest.codeBranch ?? null,
          events: manifest.count ?? 0,
          checkpoints: (manifest.checkpoints ?? []).filter((c) => c.kind !== "base" && c.kind !== "restore" && c.commit && c.changed > 0).length,
          updatedAt: manifest.updatedAt ?? null,
          // A caller that already stat'ed this id (the session list's own loops) answers
          // here, so one list call never reads the same log twice.
          local: local?.(manifest.sessionId) ?? !!await localPersistence(this.ctx)?.stat(manifest.sessionId).catch(() => void 0),
          shared: manifest.bindingKind === "shared" || manifest.header?.origin === "subagent"
        });
        this.found.set(manifest.sessionId, project);
      } catch {
      }
    }
    for (const name5 of this.manifests.keys()) if (name5.startsWith(`${project}\0`) && !seen.has(name5)) this.manifests.delete(name5);
    this.discoveries.set(key, { at: epoch === this.epochOf(project) ? Date.now() : 0, heads, value: out.map((row) => ({ ...row })) });
    while (this.discoveries.size > 64) this.discoveries.delete(this.discoveries.keys().next().value);
    return out;
  }
  /** Read one pinned Branch export. The windowed file.read API deliberately
   * truncates long lines, so it cannot transport native JSONL or annotations. */
  async withArchive(project, branch, consume) {
    const parent = join23(this.ctx.layerfs.state, "tmp", "archive-imports");
    await mkdir3(parent, { recursive: true, mode: 448 });
    const owned = await mkdtemp(join23(parent, "read-"));
    const destination = join23(owned, "snapshot");
    try {
      await withoutTraceContext(() => this.lfs.project.export(project, destination, { branch }));
      const read = async (path) => {
        const parts = path.split("/").filter(Boolean);
        if (parts[0] !== ".dsh" || parts[1] !== "session" || parts.length < 3 || parts.some((part) => part === "." || part === "..")) throw new CliError("InvalidInput", "Unsafe session archive path");
        let current = destination;
        for (let index = -1; index < parts.length; index++) {
          if (index >= 0) current = join23(current, parts[index]);
          const info2 = await lstat(current);
          if (info2.isSymbolicLink() || (index < parts.length - 1 ? !info2.isDirectory() : !info2.isFile())) throw new CliError("InvalidInput", "Session archive entries must be real directories and regular files");
        }
        const file = await open(current, constants.O_RDONLY | constants.O_NOFOLLOW);
        try {
          if (!(await file.stat()).isFile()) throw new CliError("InvalidInput", "Session archive entry is not a regular file");
          return await file.readFile("utf8");
        } finally {
          await file.close();
        }
      };
      return await consume(read);
    } finally {
      const writable = async (path) => {
        const info2 = await lstat(path).catch(() => void 0);
        if (!info2?.isDirectory() || info2.isSymbolicLink()) return;
        await chmod(path, 448);
        for (const entry of await readdir(path)) await writable(join23(path, entry));
      };
      await writable(owned);
      await rm(owned, { recursive: true, force: true });
    }
  }
  async readManifest(project, branch) {
    const page = await withoutTraceContext(() => this.lfs.file.read(project, branch, `${DIR}/manifest.json`, { line: 1, detail: true }));
    let size;
    if (typeof page.size === "bigint" && page.size >= 0n) size = page.size;
    else if (typeof page.size === "number" && Number.isSafeInteger(page.size) && page.size >= 0) size = BigInt(page.size);
    else if (typeof page.size === "string" && /^[0-9]{1,20}$/.test(page.size)) size = BigInt(page.size);
    if (page.binary !== true && page.start_line === 1 && page.line_truncated === false && page.next_line == null && typeof page.text === "string" && size === BigInt(Buffer.byteLength(page.text))) return JSON.parse(page.text);
    return this.withArchive(project, branch, async (read) => JSON.parse(await read(`${DIR}/manifest.json`)));
  }
  /** Import missing native history and annotations without rewriting identities.
   * Imported cwd remains historical. */
  async import(project, sessionId, workspaceId) {
    return await this.sessions.lane(`import:${sessionId}`, () => this.importNow(project, sessionId, workspaceId));
  }
  async importNow(project, sessionId, workspaceId) {
    const persistence = localPersistence(this.ctx);
    if (!persistence) throw new CliError("Unavailable", "DSH session persistence is not available");
    if (await persistence.stat(sessionId).catch(() => void 0)) {
      await new SessionRecords(this.ctx).assertSessionIdentity(sessionId);
      return { sessionId, imported: false };
    }
    const branch = storeBranchOf(sessionId);
    return this.withArchive(project, branch, (read) => this.importSnapshot(project, sessionId, workspaceId, read));
  }
  async importSnapshot(project, sessionId, workspaceId, read) {
    const persistence = localPersistence(this.ctx);
    const branch = storeBranchOf(sessionId);
    const manifest = JSON.parse(await read(`${DIR}/manifest.json`));
    const records = new SessionRecords(this.ctx);
    if (!manifest.projectId && records.catalog) throw new CliError("BindingRequired", "This legacy archive has no permanent project identity. Local histories are preserved; importing it requires explicit ownership recovery.");
    if (manifest.projectId && records.catalog) {
      const destination = await records.catalog.resolve(project);
      if (manifest.projectId !== destination.projectId) throw new CliError("BindingRequired", "This backup contains history owned by another project identity. Recover the original project explicitly before importing its conversations.");
    }
    if (manifest.sessionId !== sessionId) throw new CliError("InvalidInput", "The stored manifest names another session");
    if (manifest.bindingKind === "shared") {
      if (typeof manifest.sharedParent !== "string" || !manifest.sharedParent) throw new CliError("InvalidInput", "The stored shared session has no parent");
      const seen = /* @__PURE__ */ new Set([sessionId]);
      let parent = manifest.sharedParent;
      while (parent) {
        if (seen.has(parent)) throw new CliError("InvalidInput", "The stored shared session has a cyclic parent dependency");
        seen.add(parent);
        parent = this.sessions.binding(parent)?.parent;
      }
    }
    const anchor = this.sessions.ensureAnchor(project);
    let events = [];
    let header = manifest.header;
    let inheritedEventCount = manifest.inheritedEventCount ?? 0;
    let sidecar;
    let streams;
    let bindingsDigest;
    const restoreLog = (text8) => {
      const lines2 = text8.split("\n").filter((line) => line.trim());
      const restore = sessionFormatCatalog.createRestore(JSON.parse(lines2.shift()), { recovery: "strict", validation: "current" });
      for (const line of lines2) restore.decodeRow(JSON.parse(line));
      const artifact = restore.finish();
      header = artifact.header;
      events = [...artifact.events];
      inheritedEventCount = artifact.inheritedEventCount;
    };
    if (manifest.version === 3 || manifest.version === 4) {
      const stream = async (name5) => {
        let text8 = "";
        for (const piece of piecesOf(manifest, name5)) {
          const part = await read(`${DIR}/${piece.file}`);
          const lines3 = part ? part.split("\n") : [""];
          if (part !== "" && !part.endsWith("\n") || lines3.length - 1 !== piece.to - piece.from) throw new CliError("InvalidInput", "A session archive file does not hold the lines its manifest lists");
          text8 += part;
        }
        return text8;
      };
      const logText = await stream("session");
      const invocationsText = await stream("invocations");
      const bindingsText = manifest.version === 3 && Array.isArray(manifest.bindings) && manifest.bindings.length ? await stream("bindings") : void 0;
      restoreLog(logText);
      const rest = JSON.parse(await read(`${DIR}/layerfs.json`));
      if (rest.sessionId !== sessionId || rest.project !== project) throw new CliError("InvalidInput", "The stored annotations name another session or project");
      const lines2 = { log: logText.split("\n").length - 1, invocations: invocationsText ? invocationsText.split("\n").length - 1 : 0 };
      streams = {
        log: { lines: lines2.log, digest: sha2(logText) },
        invocations: { lines: lines2.invocations, digest: sha2(invocationsText) }
      };
      if (bindingsText !== void 0) bindingsDigest = sha2(bindingsText);
      if (manifest.digest !== archiveDigest(streams.log.digest, rest, streams.invocations.digest, bindingsDigest)) throw new CliError("InvalidInput", "The archived session checksum does not match its manifest");
      sidecar = { ...rest, invocations: invocationsText.split("\n").filter(Boolean).map((line) => JSON.parse(line)) };
    } else if (manifest.version === 2) {
      const text8 = await read(`${DIR}/session.jsonl`);
      restoreLog(text8);
      sidecar = JSON.parse(await read(`${DIR}/layerfs.json`));
      if (sidecar.sessionId !== sessionId || sidecar.project !== project) throw new CliError("InvalidInput", "The stored annotations name another session or project");
      const digest3 = createHash8("sha256").update(text8).update(JSON.stringify({ ...sidecar, archive: void 0 })).digest("hex");
      if (manifest.digest !== digest3) throw new CliError("InvalidInput", "The archived session checksum does not match its manifest");
    } else {
      for (const segment of manifest.segments ?? []) {
        if (!/^segments\/[0-9]+\.jsonl$/.test(segment.file)) throw new CliError("InvalidInput", "Unsafe session segment path");
        const text8 = await read(`${DIR}/${segment.file}`);
        for (const line of text8.split("\n")) if (line.trim()) events.push(JSON.parse(line));
      }
    }
    if (header?.id !== sessionId || events.length !== manifest.count) throw new CliError("InvalidInput", "The stored session identity or event count does not match its manifest");
    await records.migrateProject(sessionId, project);
    const handle2 = await persistence.create(header, inheritedEventCount ? { inheritedEventCount } : void 0);
    try {
      if (events.length) await handle2.append(events);
      await handle2.flush?.();
    } finally {
      await handle2.close?.();
    }
    if (sidecar) await records.updateSidecar(sessionId, (value) => {
      const local = value.invocations;
      Object.assign(value, sidecar);
      value.invocations = mergeInvocations(local, sidecar.invocations);
    });
    this.sessions.state.update((s) => {
      s.checkpoints[sessionId] ??= sidecar?.checkpoints ?? manifest.checkpoints ?? [];
      if (manifest.codeBranch && !s.sessions[sessionId]) {
        s.sessions[sessionId] = {
          sessionId,
          kind: manifest.bindingKind === "shared" && manifest.sharedParent ? "shared" : "project",
          ...manifest.bindingKind === "shared" && manifest.sharedParent ? { parent: manifest.sharedParent } : {},
          project,
          anchor,
          scratch: anchor,
          machine: HOST_MACHINE,
          branch: manifest.codeBranch,
          state: "closed",
          createdAt: Date.now(),
          updatedAt: Date.now()
        };
      }
      s.mirror[sessionId] = { project, branch, count: manifest.count ?? events.length, segments: (manifest.version === 3 ? manifest.log : manifest.segments ?? []).map(({ file, from, to }) => ({ file, from, to })), ...streams ? { streams } : {}, updatedAt: Date.now(), digest: manifest.digest };
    });
    await Promise.resolve(this.sessions.migrateBindings?.([sessionId])).catch((error) => this.ctx.logger("layerfs").warn("session store: bind %s: %s", sessionId, error?.message ?? error));
    this.invalidateDiscovery(project);
    await this.sessions.attach(workspaceId, sessionId);
    return { sessionId, imported: true };
  }
  /**
   * Import every session stored in `project` that this DSH does not have.
   * @returns how many sessions were imported.
   */
  sync(project) {
    const running = this.syncing.get(project);
    if (running) return running;
    const run = (async () => {
      let imported = 0;
      const records = new SessionRecords(this.ctx);
      for (const stored of await this.discover(project, { fresh: true })) {
        if (stored.local || records.isDeleted(stored.sessionId)) continue;
        try {
          if ((await this.import(project, stored.sessionId)).imported) imported++;
        } catch (error) {
          this.ctx.logger("layerfs").warn("session store: import %s from %s: %s", stored.sessionId, project, error?.message ?? error);
        }
      }
      return imported;
    })().finally(() => this.syncing.delete(project));
    this.syncing.set(project, run);
    return run;
  }
  /** Sync every project this DSH has a workspace for. Never throws. */
  async syncAll() {
    for (const project of Object.keys(this.sessions.state.read().projects)) {
      await this.sync(project).catch((error) => this.ctx.logger("layerfs").warn("session store: sync %s: %s", project, error?.message ?? error));
    }
  }
  /** The project this DSH already knows stores a session (no LayerFS calls). */
  known(sessionId) {
    return new SessionRecords(this.ctx).ownerOf(sessionId)?.project ?? this.sessions.state.read().sessions[sessionId]?.project ?? this.sessions.state.read().mirror[sessionId]?.project ?? this.found.get(sessionId);
  }
  /**
   * The project a session missing locally is stored in: known from this DSH's
   * state or an earlier discovery, else found by discovering every known project.
   */
  async locate(sessionId) {
    const known3 = this.known(sessionId);
    if (known3) return known3;
    if (Date.now() - (this.missed.get(sessionId) ?? 0) < MISS_MS) return void 0;
    for (const project of Object.keys(this.sessions.state.read().projects)) {
      await this.discover(project, { fresh: true }).catch(() => []);
      if (this.found.has(sessionId)) return this.found.get(sessionId);
    }
    this.missed.set(sessionId, Date.now());
    if (this.missed.size > 1e3) this.missed.delete(this.missed.keys().next().value);
    return void 0;
  }
};

// src/host/sessions/annotations.ts
function sidecarMetadata(sidecar) {
  const meta = {};
  if (!sidecar) return meta;
  for (const key of Object.keys(sidecar)) if (key !== "invocations") meta[key] = sidecar[key];
  return meta;
}

// node_modules/diff/libesm/diff/base.js
var Diff = class {
  diff(oldStr, newStr, options = {}) {
    let callback;
    if (typeof options === "function") {
      callback = options;
      options = {};
    } else if ("callback" in options) {
      callback = options.callback;
    }
    const oldString = this.castInput(oldStr, options);
    const newString = this.castInput(newStr, options);
    const oldTokens = this.removeEmpty(this.tokenize(oldString, options));
    const newTokens = this.removeEmpty(this.tokenize(newString, options));
    return this.diffWithOptionsObj(oldTokens, newTokens, options, callback);
  }
  diffWithOptionsObj(oldTokens, newTokens, options, callback) {
    var _a2;
    const done = (value) => {
      value = this.postProcess(value, options);
      if (callback) {
        setTimeout(function() {
          callback(value);
        }, 0);
        return void 0;
      } else {
        return value;
      }
    };
    const newLen = newTokens.length, oldLen = oldTokens.length;
    let editLength = 1;
    let maxEditLength = newLen + oldLen;
    if (options.maxEditLength != null) {
      maxEditLength = Math.min(maxEditLength, options.maxEditLength);
    }
    const maxExecutionTime = (_a2 = options.timeout) !== null && _a2 !== void 0 ? _a2 : Infinity;
    const abortAfterTimestamp = Date.now() + maxExecutionTime;
    const bestPath = [{ oldPos: -1, lastComponent: void 0 }];
    let newPos = this.extractCommon(bestPath[0], newTokens, oldTokens, 0, options);
    if (bestPath[0].oldPos + 1 >= oldLen && newPos + 1 >= newLen) {
      return done(this.buildValues(bestPath[0].lastComponent, newTokens, oldTokens));
    }
    let minDiagonalToConsider = -Infinity, maxDiagonalToConsider = Infinity;
    const execEditLength = () => {
      for (let diagonalPath = Math.max(minDiagonalToConsider, -editLength); diagonalPath <= Math.min(maxDiagonalToConsider, editLength); diagonalPath += 2) {
        let basePath;
        const removePath = bestPath[diagonalPath - 1], addPath = bestPath[diagonalPath + 1];
        if (removePath) {
          bestPath[diagonalPath - 1] = void 0;
        }
        let canAdd = false;
        if (addPath) {
          const addPathNewPos = addPath.oldPos - diagonalPath;
          canAdd = addPath && 0 <= addPathNewPos && addPathNewPos < newLen;
        }
        const canRemove = removePath && removePath.oldPos + 1 < oldLen;
        if (!canAdd && !canRemove) {
          bestPath[diagonalPath] = void 0;
          continue;
        }
        if (!canRemove || canAdd && removePath.oldPos < addPath.oldPos) {
          basePath = this.addToPath(addPath, true, false, 0, options);
        } else {
          basePath = this.addToPath(removePath, false, true, 1, options);
        }
        newPos = this.extractCommon(basePath, newTokens, oldTokens, diagonalPath, options);
        if (basePath.oldPos + 1 >= oldLen && newPos + 1 >= newLen) {
          return done(this.buildValues(basePath.lastComponent, newTokens, oldTokens)) || true;
        } else {
          bestPath[diagonalPath] = basePath;
          if (basePath.oldPos + 1 >= oldLen) {
            maxDiagonalToConsider = Math.min(maxDiagonalToConsider, diagonalPath - 1);
          }
          if (newPos + 1 >= newLen) {
            minDiagonalToConsider = Math.max(minDiagonalToConsider, diagonalPath + 1);
          }
        }
      }
      editLength++;
    };
    if (callback) {
      (function exec() {
        setTimeout(function() {
          if (editLength > maxEditLength || Date.now() > abortAfterTimestamp) {
            return callback(void 0);
          }
          if (!execEditLength()) {
            exec();
          }
        }, 0);
      })();
    } else {
      while (editLength <= maxEditLength && Date.now() <= abortAfterTimestamp) {
        const ret = execEditLength();
        if (ret) {
          return ret;
        }
      }
    }
  }
  addToPath(path, added, removed, oldPosInc, options) {
    const last = path.lastComponent;
    if (last && !options.oneChangePerToken && last.added === added && last.removed === removed) {
      return {
        oldPos: path.oldPos + oldPosInc,
        lastComponent: { count: last.count + 1, added, removed, previousComponent: last.previousComponent }
      };
    } else {
      return {
        oldPos: path.oldPos + oldPosInc,
        lastComponent: { count: 1, added, removed, previousComponent: last }
      };
    }
  }
  extractCommon(basePath, newTokens, oldTokens, diagonalPath, options) {
    const newLen = newTokens.length, oldLen = oldTokens.length;
    let oldPos = basePath.oldPos, newPos = oldPos - diagonalPath, commonCount = 0;
    while (newPos + 1 < newLen && oldPos + 1 < oldLen && this.equals(oldTokens[oldPos + 1], newTokens[newPos + 1], options)) {
      newPos++;
      oldPos++;
      commonCount++;
      if (options.oneChangePerToken) {
        basePath.lastComponent = { count: 1, previousComponent: basePath.lastComponent, added: false, removed: false };
      }
    }
    if (commonCount && !options.oneChangePerToken) {
      basePath.lastComponent = { count: commonCount, previousComponent: basePath.lastComponent, added: false, removed: false };
    }
    basePath.oldPos = oldPos;
    return newPos;
  }
  equals(left, right, options) {
    if (options.comparator) {
      return options.comparator(left, right);
    } else {
      return left === right || !!options.ignoreCase && left.toLowerCase() === right.toLowerCase();
    }
  }
  removeEmpty(array) {
    const ret = [];
    for (let i = 0; i < array.length; i++) {
      if (array[i]) {
        ret.push(array[i]);
      }
    }
    return ret;
  }
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  castInput(value, options) {
    return value;
  }
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  tokenize(value, options) {
    return Array.from(value);
  }
  join(chars) {
    return chars.join("");
  }
  postProcess(changeObjects, options) {
    return changeObjects;
  }
  get useLongestToken() {
    return false;
  }
  buildValues(lastComponent, newTokens, oldTokens) {
    const components = [];
    let nextComponent;
    while (lastComponent) {
      components.push(lastComponent);
      nextComponent = lastComponent.previousComponent;
      delete lastComponent.previousComponent;
      lastComponent = nextComponent;
    }
    components.reverse();
    const componentLen = components.length;
    let componentPos = 0, newPos = 0, oldPos = 0;
    for (; componentPos < componentLen; componentPos++) {
      const component = components[componentPos];
      if (!component.removed) {
        if (!component.added && this.useLongestToken) {
          let value = newTokens.slice(newPos, newPos + component.count);
          value = value.map(function(value2, i) {
            const oldValue = oldTokens[oldPos + i];
            return oldValue.length > value2.length ? oldValue : value2;
          });
          component.value = this.join(value);
        } else {
          component.value = this.join(newTokens.slice(newPos, newPos + component.count));
        }
        newPos += component.count;
        if (!component.added) {
          oldPos += component.count;
        }
      } else {
        component.value = this.join(oldTokens.slice(oldPos, oldPos + component.count));
        oldPos += component.count;
      }
    }
    return components;
  }
};

// node_modules/diff/libesm/diff/line.js
var LineDiff = class extends Diff {
  constructor() {
    super(...arguments);
    this.tokenize = tokenize;
  }
  equals(left, right, options) {
    if (options.ignoreWhitespace) {
      if (!options.newlineIsToken || !left.includes("\n")) {
        left = left.trim();
      }
      if (!options.newlineIsToken || !right.includes("\n")) {
        right = right.trim();
      }
    } else if (options.ignoreNewlineAtEof && !options.newlineIsToken) {
      if (left.endsWith("\n")) {
        left = left.slice(0, -1);
      }
      if (right.endsWith("\n")) {
        right = right.slice(0, -1);
      }
    }
    return super.equals(left, right, options);
  }
};
var lineDiff = new LineDiff();
function diffLines(oldStr, newStr, options) {
  return lineDiff.diff(oldStr, newStr, options);
}
function tokenize(value, options) {
  if (options.stripTrailingCr) {
    value = value.replace(/\r\n/g, "\n");
  }
  const retLines = [], linesAndNewlines = value.split(/(\n|\r\n)/);
  if (!linesAndNewlines[linesAndNewlines.length - 1]) {
    linesAndNewlines.pop();
  }
  for (let i = 0; i < linesAndNewlines.length; i++) {
    const line = linesAndNewlines[i];
    if (i % 2 && !options.newlineIsToken) {
      retLines[retLines.length - 1] += line;
    } else {
      retLines.push(line);
    }
  }
  return retLines;
}

// node_modules/diff/libesm/patch/create.js
function structuredPatch(oldFileName, newFileName, oldStr, newStr, oldHeader, newHeader, options) {
  let optionsObj;
  if (!options) {
    optionsObj = {};
  } else if (typeof options === "function") {
    optionsObj = { callback: options };
  } else {
    optionsObj = options;
  }
  if (typeof optionsObj.context === "undefined") {
    optionsObj.context = 4;
  }
  const context2 = optionsObj.context;
  if (optionsObj.newlineIsToken) {
    throw new Error("newlineIsToken may not be used with patch-generation functions, only with diffing functions");
  }
  if (!optionsObj.callback) {
    return diffLinesResultToPatch(diffLines(oldStr, newStr, optionsObj));
  } else {
    const { callback } = optionsObj;
    diffLines(oldStr, newStr, Object.assign(Object.assign({}, optionsObj), { callback: (diff) => {
      const patch = diffLinesResultToPatch(diff);
      callback(patch);
    } }));
  }
  function diffLinesResultToPatch(diff) {
    if (!diff) {
      return;
    }
    diff.push({ value: "", lines: [] });
    function contextLines(lines2) {
      return lines2.map(function(entry) {
        return " " + entry;
      });
    }
    const hunks = [];
    let oldRangeStart = 0, newRangeStart = 0, curRange = [], oldLine = 1, newLine = 1;
    for (let i = 0; i < diff.length; i++) {
      const current = diff[i], lines2 = current.lines || splitLines(current.value);
      current.lines = lines2;
      if (current.added || current.removed) {
        if (!oldRangeStart) {
          const prev = diff[i - 1];
          oldRangeStart = oldLine;
          newRangeStart = newLine;
          if (prev) {
            curRange = context2 > 0 ? contextLines(prev.lines.slice(-context2)) : [];
            oldRangeStart -= curRange.length;
            newRangeStart -= curRange.length;
          }
        }
        for (const line of lines2) {
          curRange.push((current.added ? "+" : "-") + line);
        }
        if (current.added) {
          newLine += lines2.length;
        } else {
          oldLine += lines2.length;
        }
      } else {
        if (oldRangeStart) {
          if (lines2.length <= context2 * 2 && i < diff.length - 2) {
            for (const line of contextLines(lines2)) {
              curRange.push(line);
            }
          } else {
            const contextSize = Math.min(lines2.length, context2);
            for (const line of contextLines(lines2.slice(0, contextSize))) {
              curRange.push(line);
            }
            const hunk = {
              oldStart: oldRangeStart,
              oldLines: oldLine - oldRangeStart + contextSize,
              newStart: newRangeStart,
              newLines: newLine - newRangeStart + contextSize,
              lines: curRange
            };
            hunks.push(hunk);
            oldRangeStart = 0;
            newRangeStart = 0;
            curRange = [];
          }
        }
        oldLine += lines2.length;
        newLine += lines2.length;
      }
    }
    for (const hunk of hunks) {
      for (let i = 0; i < hunk.lines.length; i++) {
        if (hunk.lines[i].endsWith("\n")) {
          hunk.lines[i] = hunk.lines[i].slice(0, -1);
        } else {
          hunk.lines.splice(i + 1, 0, "\\ No newline at end of file");
          i++;
        }
      }
    }
    return {
      oldFileName,
      newFileName,
      oldHeader,
      newHeader,
      hunks
    };
  }
}
function splitLines(text8) {
  const hasTrailingNl = text8.endsWith("\n");
  const result = text8.split("\n").map((line) => line + "\n");
  if (hasTrailingNl) {
    result.pop();
  } else {
    result.push(result.pop().slice(0, -1));
  }
  return result;
}

// src/host/sessions/prompt-diff.ts
var PROMPT_DIFF_MAX_LINES = 2e3;
var PROMPT_DIFF_MAX_BYTES = 64 * 1024;
var PROMPT_DIFF_MAX_INPUT_LINES = 2e4;
var integer2 = (value) => Number.isInteger(value) ? value : void 0;
var rawTools = (value) => Array.isArray(value) ? value : [];
function systemText(event) {
  const content = event?.data?.message?.content;
  if (!Array.isArray(content)) return "";
  let text8 = "";
  for (const block of content) if (block?.type === "text" && typeof block.text === "string") text8 += block.text;
  return text8;
}
function sameTools(a, b) {
  try {
    return JSON.stringify(a) === JSON.stringify(b);
  } catch {
    return false;
  }
}
function promptChanges(events, seed) {
  const changes = /* @__PURE__ */ new Map();
  const flags = /* @__PURE__ */ new Map();
  if (!events?.length) return { changes, flags };
  let placed = [];
  let replacements = /* @__PURE__ */ new Map();
  let firstSeq;
  let effective;
  let last = seed ? { seq: seed.seq, system: "", tools: seed.tools } : void 0;
  for (const event of events) {
    const seq = integer2(event?.seq);
    if (seq === void 0) continue;
    const op = event?.surfaceOp;
    const appended = op === "append";
    const replaced = !!op && typeof op === "object" && op.op === "replace";
    const isSystem2 = event?.type === "system/message";
    const isHeader2 = event?.type === "request/header";
    if (!isSystem2 && !isHeader2 && !replaced) continue;
    if (isSystem2 || replaced) {
      if (firstSeq === void 0) firstSeq = seq;
      const priorEffective = effective;
      let uncertain = false;
      let position = seq;
      if (replaced) {
        const start = integer2(op.startSeq);
        const end = integer2(op.endSeq);
        if (start === void 0 || end === void 0 || start > end) uncertain = true;
        else {
          position = replacements.get(start) ?? start;
          const endPosition = replacements.get(end) ?? end;
          if (firstSeq !== void 0 && (position < firstSeq || endPosition < firstSeq)) uncertain = true;
          else {
            placed = placed.filter((item) => item.position < position || item.position > endPosition);
            replacements = new Map([...replacements].filter(([, value]) => value < position || value > endPosition));
            replacements.set(seq, position);
          }
        }
      }
      if (uncertain) {
        placed = [];
        effective = void 0;
      } else {
        let introduced;
        if (isSystem2) {
          introduced = { seq, text: systemText(event), update: appended && placed.some((item) => item.node.text !== "") };
          placed = [...placed, { position, node: introduced }].sort((a, b) => a.position - b.position);
        }
        const surviving = [...placed].reverse().find((item) => item.node.text !== "")?.node;
        if (surviving !== void 0 && surviving === priorEffective) effective = priorEffective;
        else if (surviving !== void 0 && surviving === introduced) effective = introduced;
        else effective = { seq, text: surviving?.text ?? "", update: false };
        if (introduced?.update && last !== void 0 && introduced.text !== priorEffective?.text) {
          const after = { seq, system: introduced.text, tools: last.tools };
          const change = { seq, kind: "system", before: last, after, systemUpdate: true };
          changes.set(seq, change);
          flags.set(seq, { promptChanged: "system", previousSeq: last.seq });
          last = after;
        }
      }
    }
    if (isHeader2 && event?.data?.header) {
      const header = event.data.header;
      const current = { seq, system: effective?.text ?? "", tools: rawTools(header.tools) };
      const previous = last;
      last = current;
      if (previous === void 0) continue;
      const systemChanged = previous.system !== current.system && effective?.update !== true;
      const toolsChanged = !sameTools(previous.tools, current.tools);
      if (!systemChanged && !toolsChanged) continue;
      const kind = systemChanged ? "system" : "tools";
      const reason = typeof event.data.reason === "string" && event.data.reason ? event.data.reason : void 0;
      const change = { seq, kind, before: previous, after: current, ...reason ? { reason } : {} };
      changes.set(seq, change);
      flags.set(seq, { promptChanged: kind, previousSeq: previous.seq });
    }
  }
  return { changes, flags };
}
function clipBytes(value, max) {
  if (Buffer.byteLength(value, "utf8") <= max) return value;
  if (max <= 1) return "";
  let out = "";
  let size = 0;
  for (const ch of value) {
    const bytes = Buffer.byteLength(ch, "utf8");
    if (size + bytes > max - 3) break;
    out += ch;
    size += bytes;
  }
  return `${out}\u2026`;
}
function capInput(value) {
  if (!value) return { text: value, cut: false };
  const lines2 = value.split("\n");
  if (lines2.length <= PROMPT_DIFF_MAX_INPUT_LINES) return { text: value, cut: false };
  return { text: lines2.slice(0, PROMPT_DIFF_MAX_INPUT_LINES).join("\n"), cut: true };
}
function diffSection(beforeValue, afterValue, budget) {
  const before = capInput(beforeValue);
  const after = capInput(afterValue);
  let truncated = before.cut || after.cut;
  const lines2 = [];
  const push2 = (line) => {
    if (budget.lines <= 0 || budget.bytes <= 0) {
      truncated = true;
      return false;
    }
    const size = Buffer.byteLength(line.text, "utf8") + 1;
    if (size > budget.bytes) {
      lines2.push({ kind: line.kind, text: clipBytes(line.text, Math.max(1, budget.bytes - 1)) });
      budget.lines--;
      budget.bytes = 0;
      truncated = true;
      return false;
    }
    lines2.push(line);
    budget.lines--;
    budget.bytes -= size;
    return true;
  };
  const patch = structuredPatch("", "", before.text, after.text, void 0, void 0, { context: 3 });
  outer: for (const [index, hunk] of patch.hunks.entries()) {
    if (index > 0 && !push2({ kind: "meta", text: "" })) break;
    if (!push2({ kind: "meta", text: `@@ -${hunk.oldStart},${hunk.oldLines} +${hunk.newStart},${hunk.newLines} @@` })) break;
    for (const raw of hunk.lines) {
      if (raw.startsWith("\\")) continue;
      const kind = raw.startsWith("+") ? "added" : raw.startsWith("-") ? "removed" : "context";
      if (!push2({ kind, text: raw })) break outer;
    }
  }
  return { lines: lines2, ...truncated ? { truncated: true } : {} };
}
function promptDiff(events, seq) {
  if (!Number.isInteger(seq)) return void 0;
  const change = promptChanges(events).changes.get(seq);
  if (!change) return void 0;
  const budget = { lines: PROMPT_DIFF_MAX_LINES, bytes: PROMPT_DIFF_MAX_BYTES };
  const system = change.before.system !== change.after.system ? diffSection(change.before.system, change.after.system, budget) : void 0;
  const toolsBefore = JSON.stringify(change.before.tools, null, 2) ?? "";
  const toolsAfter = JSON.stringify(change.after.tools, null, 2) ?? "";
  const tools = toolsBefore !== toolsAfter ? diffSection(toolsBefore, toolsAfter, budget) : void 0;
  if (!system && !tools) return void 0;
  return {
    seq,
    ...system ? { system } : {},
    ...tools ? { tools } : {},
    before: { seq: change.before.seq },
    after: { seq: change.after.seq },
    ...system?.truncated || tools?.truncated ? { truncated: true } : {}
  };
}

// src/host/sessions/trace.ts
function inheritedReceipts(events, source) {
  if (!Array.isArray(source) || !source.length) return [];
  const calls = /* @__PURE__ */ new Set();
  for (const event of events) if (event?.type === "tool/call" && typeof event.data?.callId === "string") calls.add(event.data.callId);
  return calls.size ? source.filter((receipt) => typeof receipt?.toolCallId === "string" && calls.has(receipt.toolCallId)) : [];
}
function receiptCounts(input) {
  const attached = input.invocations?.[RECEIPT_META_FIELD];
  const counts = input.receipts ?? attached;
  return counts && typeof counts === "object" ? counts : void 0;
}
function trajectoryRevision(input) {
  const events = input.events;
  const last = events?.length ? events[events.length - 1] : void 0;
  const checkpoint = input.checkpoints.length ? input.checkpoints[input.checkpoints.length - 1] : void 0;
  const receipt = input.invocations.length ? input.invocations[input.invocations.length - 1] : void 0;
  const counts = receiptCounts(input);
  return [
    events ? "log" : "nolog",
    input.window ? `w:${input.window.fromSeq}:${input.window.prompt?.seq ?? ""}:${input.window.logKey}` : "whole",
    events?.length ?? 0,
    Number.isInteger(last?.seq) ? last.seq : "",
    last?.type ?? "",
    input.project ?? "",
    input.branch ?? "",
    input.checkpoints.length,
    checkpoint ? [checkpoint.kind, checkpoint.turn, checkpoint.changed, checkpoint.endSeq ?? "", checkpoint.commit ?? ""].join(".") : "",
    input.invocations.length,
    receipt && typeof receipt === "object" ? receipt.id ?? "" : "",
    // A folded poll writes no receipt, so the revision carries the counter too:
    // the observation row is never answered as `unchanged` while it moved.
    counts?.readsTotal ?? 0,
    counts?.dropped ?? 0,
    counts?.truncated ? "truncated" : ""
  ].join(":");
}
var essentialOp = (op) => op.versions.length > 0 || op.outcome !== "success" || isWrite(op);
var jsonBytes = (value) => {
  const json = JSON.stringify(value);
  return json === void 0 ? 0 : Buffer.byteLength(json);
};
function pageTrajectory(answer, before) {
  const entries2 = [];
  answer.turns.forEach((turn, index) => {
    for (const record of turn.records) entries2.push({ turn: index, record });
  });
  let end = entries2.length;
  if (before !== void 0) {
    const at = entries2.findIndex((entry) => entry.record.seq >= before);
    end = at < 0 ? entries2.length : at;
  }
  const first = before === void 0;
  const cap = first ? FIRST_PAGE_RECORDS : MAX_RECORDS;
  const budget = first ? FIRST_PAGE_BYTES : OLDER_PAGE_BYTES;
  let count5 = Math.min(cap, end);
  let page = buildPage(answer, entries2, end, count5, first);
  for (; ; ) {
    const size = jsonBytes(page);
    if (size <= budget || count5 <= 1) break;
    const excess = size - budget;
    let drop = 0;
    let bytes = 0;
    for (const turn of page.turns) {
      for (const record of turn.records) {
        bytes += jsonBytes(record) + 1;
        drop++;
        if (bytes >= excess) break;
      }
      if (bytes >= excess) break;
    }
    const next = count5 - Math.max(1, Math.min(drop || 1, count5 - 1));
    if (next >= count5) break;
    count5 = next;
    page = buildPage(answer, entries2, end, count5, first);
  }
  return fitPage(page, budget);
}
function fitPage(page, budget) {
  if (jsonBytes(page) <= budget) return page;
  const turns = page.turns.map((turn) => ({ ...turn, orphanCalls: turn.orphanCalls.map((call) => ({ ...call, ops: call.ops.slice() })), hostOps: turn.hostOps.slice(), checkpoints: turn.checkpoints.slice() }));
  const out = { ...page, turns, checkpoints: page.checkpoints.slice(), elided: true };
  const cut2 = (list3, need2) => {
    let freed = 0, n = 0;
    while (n < list3.length && freed < need2) freed += jsonBytes(list3[n++]) + 1;
    list3.splice(0, n);
    return freed;
  };
  const each2 = (lists) => (need2) => {
    let freed = 0;
    for (const list3 of lists()) if (freed < need2 && list3.length) freed += cut2(list3, need2 - freed);
    return freed;
  };
  const stages = [
    (need2) => {
      let freed = 0;
      for (const turn of turns) for (const call of turn.orphanCalls) {
        if (freed >= need2 || !call.ops.length) continue;
        call.opsTotal ??= call.ops.length;
        freed += cut2(call.ops, need2 - freed);
      }
      return freed;
    },
    each2(function* () {
      for (const turn of turns) yield turn.hostOps;
    }),
    each2(function* () {
      for (const turn of turns) yield turn.orphanCalls;
    }),
    each2(function* () {
      for (const turn of turns) yield turn.checkpoints;
    }),
    each2(function* () {
      yield out.checkpoints;
    }),
    (need2) => {
      let freed = 0;
      const kept2 = turns.filter((turn) => {
        if (freed >= need2 || turn.records.length || turn.orphanCalls.length || turn.hostOps.length || turn.checkpoints.length) return true;
        freed += jsonBytes(turn) + 1;
        return false;
      });
      turns.length = 0;
      for (const turn of kept2) turns.push(turn);
      return freed;
    }
  ];
  let stage = 0;
  for (let size = jsonBytes(out); size > budget && stage < stages.length; size = jsonBytes(out)) {
    if (!stages[stage](size - budget)) stage++;
  }
  return out;
}
function buildPage(answer, entries2, end, count5, first) {
  const start = Math.max(0, end - count5);
  const kept2 = entries2.slice(start, end);
  const wanted = new Set(kept2.map((entry) => entry.record));
  const keepOp = /* @__PURE__ */ new Map();
  for (const { record } of kept2) {
    if (record.kind === "tool") {
      for (const op of record.ops) if (essentialOp(op)) keepOp.set(op, true);
    }
  }
  const pageTurns = kept2.length ? { first: kept2[0].turn, last: kept2[kept2.length - 1].turn } : void 0;
  if (pageTurns) {
    for (let turn = pageTurns.first; turn <= pageTurns.last; turn++) {
      for (const call of answer.turns[turn].orphanCalls) for (const op of call.ops) if (essentialOp(op)) keepOp.set(op, true);
    }
  }
  let budget = first ? FIRST_PAGE_OPS : MAX_OPS;
  const newerFirst = (ops) => {
    let keptHere = 0;
    for (let i = ops.length - 1; i >= 0 && budget > 0; i--) {
      const op = ops[i];
      if (keepOp.get(op)) continue;
      if (keptHere >= MAX_RECORD_OPS) break;
      keepOp.set(op, true);
      budget--;
      keptHere++;
    }
  };
  for (let i = kept2.length - 1; i >= 0; i--) {
    const record = kept2[i].record;
    if (record.kind === "tool") newerFirst(record.ops);
  }
  if (pageTurns) {
    for (let turn = pageTurns.last; turn >= pageTurns.first; turn--) {
      for (const call of answer.turns[turn].orphanCalls) newerFirst(call.ops);
    }
  }
  const prune = (value) => {
    const ops = value.ops.filter((op) => keepOp.get(op));
    return ops.length === value.ops.length ? value : { ...value, ops, opsTotal: value.ops.length };
  };
  let from = 0;
  let to = answer.turns.length - 1;
  if (kept2.length) {
    from = first ? kept2[0].turn : 0;
    to = first ? answer.turns.length - 1 : kept2[kept2.length - 1].turn;
  } else if (!first) {
    from = answer.turns.length;
    to = -1;
  }
  const turns = [];
  for (let i = from; i <= to; i++) {
    const turn = answer.turns[i];
    const records = turn.records.filter((record) => wanted.has(record)).map((record) => boundRecord(record.kind === "tool" ? prune(record) : record));
    const orphanCalls = turn.orphanCalls.map(prune);
    turns.push({
      ...turn,
      records,
      orphanCalls,
      // A first-page-only answer already knows the whole turn's count; a cut
      // here must keep it, not replace it with the page's smaller one.
      ...records.length !== turn.records.length ? { totalRecords: turn.totalRecords ?? turn.records.length } : {}
    });
  }
  const total = answer.recordTotal ?? entries2.length;
  const hasMore = start > 0 || answer.windowed === true || answer.recordTotal !== void 0 && total > end && kept2.length > 0;
  return {
    ...answer,
    turns,
    recordTotal: total,
    ...hasMore && kept2.length ? { hasMore: true, olderBefore: kept2[0].record.seq } : {}
  };
}
var RECORD_TEXT_FIELDS = ["text", "result", "summary"];
function cutToFit(record, field, max) {
  const value = record[field];
  if (typeof value !== "string" || !value) return record;
  if (jsonBytes(record) <= max) return record;
  const mark = field === "text" ? { truncated: true } : field === "result" ? { resultTruncated: true } : { summaryTruncated: true };
  let lo = 0;
  let hi = value.length;
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    if (jsonBytes({ ...record, [field]: value.slice(0, mid), ...mark }) <= max) lo = mid;
    else hi = mid - 1;
  }
  return { ...record, [field]: value.slice(0, lo), ...mark };
}
function boundRecord(record, max = MAX_RECORD_BYTES) {
  if (jsonBytes(record) <= max) return record;
  let out = { ...record };
  if (out.kind === "tool" && out.ops.length) {
    const total = out.opsTotal ?? out.ops.length;
    let ops = out.ops;
    while (ops.length && jsonBytes({ ...out, ops }) > max) {
      const at = ops.findIndex((op) => !essentialOp(op));
      if (at < 0) break;
      ops = ops.slice(0, at).concat(ops.slice(at + 1));
    }
    if (ops.length !== out.ops.length) out = { ...out, ops, opsTotal: total };
  }
  for (const field of RECORD_TEXT_FIELDS) out = cutToFit(out, field, max);
  if (out.kind === "observation" && jsonBytes(out) > max) out = { ...out, top: [] };
  if (out.kind === "request" && jsonBytes(out) > max) {
    const { toolsChanged, ...lean } = out;
    out = lean;
  }
  if (out.kind === "tool" && jsonBytes(out) > max) {
    out = { ...out, ops: out.ops.map((op) => op.argv?.length ? { ...op, argv: void 0 } : op) };
  }
  if (out.kind === "tool" && out.ops.length) {
    const total = out.opsTotal ?? out.ops.length;
    let ops = out.ops;
    while (ops.length > 1 && jsonBytes({ ...out, ops }) > max) ops = ops.slice(1);
    if (ops.length !== out.ops.length) out = { ...out, ops, opsTotal: total };
  }
  return out;
}
function trajectoryReader(memo = 8, build = buildTrajectory) {
  const answers = /* @__PURE__ */ new Map();
  return (input, options = {}) => {
    const revision = trajectoryRevision(input);
    if (options.before === void 0 && options.since !== void 0 && options.since === revision) {
      return { sessionId: input.sessionId, revision, unchanged: true };
    }
    const kept2 = answers.get(input.sessionId);
    const reusable = kept2?.revision === revision && !(kept2.partial && options.before !== void 0);
    let answer;
    if (reusable) {
      answer = kept2.answer;
      answers.delete(input.sessionId);
      answers.set(input.sessionId, kept2);
    } else {
      answers.delete(input.sessionId);
      answer = options.before === void 0 ? build(input, { newest: FIRST_PAGE_RECORDS }) : build(input);
      answers.set(input.sessionId, { revision, answer, partial: answer.recordTotal !== void 0 });
      while (answers.size > memo) answers.delete(answers.keys().next().value);
    }
    return pageTrajectory(answer, options.before);
  };
}
var SUMMARY_MAX = 200;
var SUMMARY_KEYS = ["command", "cmd", "path", "file_path", "pattern", "query", "url", "description", "prompt"];
var text7 = (value) => typeof value === "string" && value.trim() ? value : void 0;
var finite = (value) => typeof value === "number" && Number.isFinite(value) ? value : void 0;
var clip = (value) => {
  const line = value.replace(/\s+/g, " ").trim();
  return line.length > SUMMARY_MAX ? `${line.slice(0, SUMMARY_MAX - 1)}\u2026` : line;
};
function usageOf2(value) {
  if (!value || typeof value !== "object") return void 0;
  const usage = value;
  const out = {};
  if (finite(usage.inputTokens) !== void 0) out.input = usage.inputTokens;
  if (finite(usage.outputTokens) !== void 0) out.output = usage.outputTokens;
  if (finite(usage.cacheReadTokens) !== void 0) out.cacheRead = usage.cacheReadTokens;
  if (finite(usage.cacheWriteTokens) !== void 0) out.cacheWrite = usage.cacheWriteTokens;
  return Object.keys(out).length ? out : void 0;
}
function requestSummary(provider, model, tools) {
  const route2 = provider && model ? `${provider}/${model}` : model ?? provider ?? "unknown model";
  return clip(`${route2} \xB7 ${tools} ${tools === 1 ? "tool" : "tools"}`);
}
function summarize(args) {
  if (typeof args !== "string" || !args.trim()) return void 0;
  let value;
  try {
    value = JSON.parse(args);
  } catch {
    return clip(args);
  }
  if (!value || typeof value !== "object") return text7(String(value)) ? clip(String(value)) : void 0;
  for (const key of SUMMARY_KEYS) if (text7(value[key])) return clip(value[key]);
  for (const field of Object.values(value)) if (text7(field)) return clip(field);
  return void 0;
}
var word2 = (value) => {
  const w = text7(value);
  return w && !w.startsWith("<") && !w.startsWith("-") ? w : void 0;
};
function entriesOf(raw) {
  if (!Array.isArray(raw)) return {};
  const entries2 = raw.flatMap((e) => e && typeof e.project === "string" && typeof e.branch === "string" && typeof e.head === "string" && e.head ? [{ project: e.project, branch: e.branch, head: e.head, ...typeof e.changed === "number" ? { changed: e.changed } : {} }] : []);
  return entries2.length > 1 ? { entries: entries2 } : {};
}
function versionBranch(version2, receipt, checkpoints, current) {
  if (word2(version2.branch)) return version2.branch;
  if (version2.kind === "Layer") return "main";
  const argv = Array.isArray(receipt?.argv) ? receipt.argv : [];
  const operation = String(receipt?.operation ?? "");
  if (operation.startsWith("file.")) return word2(argv[3]);
  if (operation === "branch.merge") return word2(argv[3]);
  if (operation === "branch.fork") return word2(argv[4]) ?? word2(argv[3]);
  const own2 = checkpoints.find((c) => c?.receipt && c.receipt === receipt?.id);
  if (word2(own2?.branch)) return own2.branch;
  const at = finite(receipt?.at) ?? Number.POSITIVE_INFINITY;
  let before;
  for (const c of checkpoints) if (word2(c?.branch) && finite(c?.at) !== void 0 && c.at <= at) before = c.branch;
  return before ?? current ?? void 0;
}
function toOp(receipt, checkpoints, current) {
  const versions = [];
  for (const v of Array.isArray(receipt?.versions) ? receipt.versions : []) {
    if (!v || v.kind !== "Commit" && v.kind !== "Layer" || !text7(v.id) || !["created", "unchanged", "referenced"].includes(v.effect)) continue;
    const branch = versionBranch(v, receipt, checkpoints, current);
    versions.push({ kind: v.kind, id: v.id, effect: v.effect, ...branch ? { branch } : {} });
  }
  return {
    id: String(receipt.id),
    origin: receipt.origin === "host" ? "host" : "tool",
    operation: text7(receipt.operation) ?? "?",
    ...Array.isArray(receipt.argv) ? { argv: receipt.argv.filter((w) => typeof w === "string") } : {},
    outcome: receipt.outcome === "success" || receipt.outcome === "refusal" ? receipt.outcome : "unknown",
    ...text7(receipt.code) ? { code: receipt.code } : {},
    ...text7(receipt.kind) ? { kind: displayKind(receipt.kind) } : {},
    ...finite(receipt.at) !== void 0 ? { at: receipt.at } : {},
    ...finite(receipt.ms) !== void 0 ? { ms: receipt.ms } : {},
    ...receipt.exit === null || Number.isInteger(receipt.exit) ? { exit: receipt.exit } : {},
    versions,
    ...writesCall(Array.isArray(receipt.argv) && receipt.argv.length >= 2 ? receipt.argv : String(receipt.operation ?? "").split(".")) ? { writes: true } : {}
  };
}
function blocks(content, type) {
  const out = [];
  if (Array.isArray(content)) {
    for (const b of content) if (b?.type === type && typeof b.text === "string") out.push(b.text);
  }
  return out;
}
function preview(parts) {
  let out = "";
  let space = false;
  for (const part of parts) {
    if (out) space = true;
    for (let i = 0; i < part.length; i++) {
      const ch = part[i];
      if (/\s/.test(ch)) {
        if (out) space = true;
        continue;
      }
      if (space) {
        out += " ";
        space = false;
      }
      out += ch;
      if (out.length > PREVIEW_MAX) return { text: `${out.slice(0, PREVIEW_MAX - 1)}\u2026`, truncated: true };
    }
  }
  return { text: out, truncated: false };
}
var stepKey = (turn, step) => `${turn}:${step}`;
var integer3 = (value) => Number.isInteger(value) ? value : void 0;
function sortedValue(value) {
  if (Array.isArray(value)) return value.map(sortedValue);
  if (value && typeof value === "object") {
    const out = {};
    const source = value;
    for (const key of Object.keys(source).sort()) out[key] = sortedValue(source[key]);
    return out;
  }
  return value;
}
function toolFingerprint(tool) {
  try {
    return JSON.stringify(sortedValue({ description: tool?.description ?? null, parameters: tool?.parameters ?? null })) ?? "";
  } catch {
    return "";
  }
}
function toolFingerprints(tools) {
  const out = /* @__PURE__ */ new Map();
  if (!Array.isArray(tools)) return out;
  for (const tool of tools) {
    const name5 = text7(tool?.name);
    if (name5) out.set(name5, toolFingerprint(tool));
  }
  return out;
}
function toolsChangeOf(before, after) {
  const added = [];
  const removed = [];
  const changed2 = [];
  for (const [name5, fingerprint] of after) {
    const was = before.get(name5);
    if (was === void 0) added.push(name5);
    else if (was !== fingerprint) changed2.push(name5);
  }
  for (const name5 of before.keys()) if (!after.has(name5)) removed.push(name5);
  return { added, removed, changed: changed2 };
}
function descriptionPreview(value) {
  if (typeof value !== "string") return void 0;
  const line = value.replace(/\s+/g, " ").trim();
  if (!line) return void 0;
  if (line.length <= TOOL_DESCRIPTION_MAX) return { text: line, truncated: false };
  return { text: `${line.slice(0, TOOL_DESCRIPTION_MAX - 1)}\u2026`, truncated: true };
}
function parameterCount(parameters) {
  if (!parameters || typeof parameters !== "object" || Array.isArray(parameters)) return void 0;
  const properties = parameters.properties;
  if (!properties || typeof properties !== "object" || Array.isArray(properties)) return 0;
  return Object.keys(properties).length;
}
function jsonSize(value) {
  try {
    return JSON.stringify(value)?.length ?? 0;
  } catch {
    return Number.POSITIVE_INFINITY;
  }
}
function toolCatalog(tools) {
  const out = [];
  if (!Array.isArray(tools)) return { tools: out, cut: false };
  const budget = DETAIL_MAX;
  let used = 2;
  let cut2 = false;
  for (const raw of tools) {
    const tool = raw && typeof raw === "object" ? raw : void 0;
    const description = descriptionPreview(tool?.description);
    const parameters = tool?.parameters;
    const count5 = parameterCount(parameters);
    const entry = {
      name: text7(tool?.name) ?? "?",
      ...description ? { description: description.text, ...description.truncated ? { descriptionTruncated: true } : {} } : {},
      ...count5 !== void 0 ? { parameterCount: count5 } : {},
      ...parameters !== void 0 ? { parameters } : {}
    };
    const lean = { ...entry };
    delete lean.parameters;
    const comma = out.length ? 1 : 0;
    const withSchema = jsonSize(entry) + comma;
    if (used + withSchema <= budget) {
      out.push(entry);
      used += withSchema;
      continue;
    }
    const without = jsonSize(lean) + comma;
    cut2 = true;
    if (used + without > budget || !Number.isFinite(without)) break;
    out.push(lean);
    used += without;
  }
  return { tools: out, cut: cut2 };
}
function recordEventSeqs(events, seen) {
  const out = [];
  if (!events) return out;
  const calls = new Set(seen);
  for (const event of events) {
    const type = event?.type;
    const data = event?.data;
    const seq = integer3(event?.seq);
    if (seq === void 0) continue;
    if (type === "user/message") {
      if (data) out.push(seq);
    } else if (type === "assistant/message") {
      if (integer3(data?.turn) !== void 0) out.push(seq);
    } else if (type === "system/message") {
      if (data?.message && integer3(data?.turn) !== void 0) out.push(seq);
    } else if (type === "request/header") {
      if (data?.header) out.push(seq);
    } else if (type === "tool/call") {
      if (integer3(data?.turn) !== void 0 && text7(data.callId) && !calls.has(data.callId)) {
        calls.add(data.callId);
        out.push(seq);
      }
    }
  }
  return out;
}
function buildTrajectory(input, scope = {}) {
  const { checkpoints, branch } = input;
  const windowCalls = input.window?.seenCalls?.length ? new Set(input.window.seenCalls) : void 0;
  const allSeqs = scope.newest !== void 0 && scope.newest > 0 ? recordEventSeqs(input.events, windowCalls) : void 0;
  const keepSeqs = allSeqs && allSeqs.length > scope.newest ? new Set(allSeqs.slice(-scope.newest)) : void 0;
  const keep2 = (seq) => keepSeqs === void 0 || keepSeqs.has(seq);
  const prompt = promptChanges(input.events, input.window?.prompt);
  const turns = /* @__PURE__ */ new Map();
  const turn = (n) => {
    let t = turns.get(n);
    if (!t) turns.set(n, t = { turn: n, records: [], orphanCalls: [], hostOps: [], checkpoints: [] });
    return t;
  };
  const tools = /* @__PURE__ */ new Map();
  const stepStarts = /* @__PURE__ */ new Map();
  const stepUsages = /* @__PURE__ */ new Map();
  let open2;
  let last;
  let lastSeq;
  let previousTools = input.window?.prompt ? toolFingerprints(input.window.prompt.tools) : void 0;
  let openStep;
  let pending = [];
  for (const event of input.events ?? []) {
    const type = event?.type;
    const data = event?.data;
    const seq = integer3(event?.seq);
    if (seq !== void 0) lastSeq = seq;
    const at = finite(event?.time);
    if (type === "turn/start") {
      const n = integer3(data?.turn);
      if (n === void 0) continue;
      const t = turn(n);
      t.at ??= at;
      open2 = last = n;
      if (pending.length) {
        for (const r of pending) {
          r.turn = n;
          t.records.push(r);
        }
        pending = [];
      }
    } else if (type === "turn/end") {
      const n = integer3(data?.turn);
      if (n === void 0) continue;
      const t = turn(n);
      if (at !== void 0) t.endAt = at;
      if (open2 === n) open2 = void 0;
      last = Math.max(last ?? n, n);
    } else if (type === "step/start") {
      const n = integer3(data?.turn);
      const step = integer3(data?.step);
      if (at !== void 0 && n !== void 0 && step !== void 0) stepStarts.set(stepKey(n, step), at);
      openStep = n !== void 0 && step !== void 0 ? { turn: n, step } : void 0;
    } else if (type === "step/end") {
      const n = integer3(data?.turn);
      const step = integer3(data?.step);
      if (n !== void 0 && step !== void 0) {
        const usage = usageOf2(data?.usage);
        if (usage) stepUsages.set(stepKey(n, step), usage);
        if (openStep?.turn === n && openStep.step === step) openStep = void 0;
      }
    } else if (type === "user/message") {
      if (seq === void 0 || !data) continue;
      const kind = text7(data.source?.kind) ?? "unknown";
      const p = keep2(seq) ? preview(blocks(data.content, "text")) : void 0;
      const record = {
        kind: kind === "user" ? "user" : "context",
        seq,
        turn: open2 ?? 0,
        source: kind,
        ...at !== void 0 ? { at } : {},
        text: p?.text ?? "",
        ...p?.truncated ? { truncated: true } : {}
      };
      if (open2 !== void 0) turn(open2).records.push(record);
      else pending.push(record);
    } else if (type === "assistant/message") {
      const n = integer3(data?.turn);
      if (seq === void 0 || n === void 0) continue;
      const content = data.message?.content;
      const p = keep2(seq) ? preview(blocks(content, "text")) : void 0;
      const toolCalls = Array.isArray(content) ? content.filter((b) => b?.type === "tool-call").length : 0;
      const step = integer3(data.step);
      const startedAt = step !== void 0 ? stepStarts.get(stepKey(n, step)) : void 0;
      const usage = usageOf2(data.usage);
      const record = {
        kind: "assistant",
        seq,
        turn: n,
        ...step !== void 0 ? { step } : {},
        ...at !== void 0 ? { at } : {},
        text: p?.text ?? "",
        ...p?.truncated ? { truncated: true } : {},
        ...blocks(content, "reasoning").length ? { thinking: true } : {},
        toolCalls,
        ...startedAt !== void 0 ? { startedAt } : {},
        ...data.interrupted === true ? { interrupted: true } : {},
        ...usage ? { usage } : {}
      };
      turn(n).records.push(record);
    } else if (type === "system/message") {
      if (seq === void 0 || !data?.message) continue;
      const n = integer3(data?.turn);
      if (n === void 0) continue;
      const step = integer3(data?.step);
      const p = keep2(seq) ? preview(blocks(data.message.content, "text")) : void 0;
      const source = text7(data.message.source?.name) ?? text7(data.message.source?.kind);
      const changed2 = prompt.flags.get(seq);
      const record = {
        kind: "system",
        seq,
        turn: n,
        ...step !== void 0 ? { step } : {},
        ...at !== void 0 ? { at } : {},
        text: p?.text ?? "",
        ...p?.truncated ? { truncated: true } : {},
        ...source ? { source } : {},
        ...changed2 ? { promptChanged: changed2.promptChanged, previousSeq: changed2.previousSeq } : {}
      };
      turn(n).records.push(record);
    } else if (type === "request/header") {
      if (seq === void 0 || !data?.header) continue;
      const n = openStep?.turn ?? open2 ?? last ?? 0;
      const step = openStep?.step;
      const header = data.header;
      const provider = text7(header?.config?.provider);
      const model = text7(header?.config?.model);
      const tools2 = Array.isArray(header?.tools) ? header.tools.length : 0;
      const reason = text7(data.reason);
      const catalog = toolFingerprints(header?.tools);
      const changed2 = prompt.flags.get(seq);
      const record = {
        kind: "request",
        seq,
        turn: n,
        ...step !== void 0 ? { step } : {},
        ...at !== void 0 ? { at } : {},
        ...provider ? { provider } : {},
        ...model ? { model } : {},
        tools: tools2,
        ...previousTools ? { toolsChanged: toolsChangeOf(previousTools, catalog) } : {},
        ...reason ? { reason } : {},
        summary: requestSummary(provider, model, tools2),
        ...changed2 ? { promptChanged: changed2.promptChanged, previousSeq: changed2.previousSeq } : {}
      };
      previousTools = catalog;
      turn(n).records.push(record);
    } else if (type === "tool/call") {
      const n = integer3(data?.turn);
      if (seq === void 0 || n === void 0 || !text7(data.callId) || tools.has(data.callId)) continue;
      if (windowCalls?.has(data.callId)) continue;
      if (input.window && n < input.window.fromTurn) continue;
      const step = integer3(data.step);
      const summary = keep2(seq) ? summarize(data.arguments) : void 0;
      const record = {
        kind: "tool",
        seq,
        turn: n,
        ...step !== void 0 ? { step } : {},
        ...at !== void 0 ? { at } : {},
        callId: data.callId,
        name: text7(data.name) ?? "?",
        ...summary ? { summary } : {},
        ops: []
      };
      tools.set(data.callId, record);
      turn(n).records.push(record);
    } else if (type === "tool/result") {
      const record = tools.get(data?.message?.toolCallId);
      if (!record || record.resultSeq !== void 0) continue;
      const p = keep2(record.seq) ? preview(blocks(data.message.content, "text")) : void 0;
      if (p) {
        record.result = p.text;
        if (p.truncated) record.resultTruncated = true;
      }
      if (data.message.isError === true) record.isError = true;
      if (seq !== void 0) record.resultSeq = seq;
      if (at !== void 0) record.endedAt = at;
    }
  }
  if (stepUsages.size) {
    for (const t of turns.values()) {
      for (const record of t.records) {
        if (record.kind !== "assistant" || record.usage || record.step === void 0) continue;
        const usage = stepUsages.get(stepKey(record.turn, record.step));
        if (usage) record.usage = usage;
      }
    }
  }
  if (pending.length) {
    const n = (last ?? 0) + 1;
    const t = turn(n);
    for (const r of pending) {
      r.turn = n;
      t.records.push(r);
    }
  }
  const allCheckpoints = [];
  const allCheckpointModels = [];
  const byReceipt = /* @__PURE__ */ new Map();
  for (const c of checkpoints) {
    if (!c || !Number.isInteger(c.turn)) continue;
    const checkpoint = {
      kind: c.kind,
      commit: text7(c.commit) ?? null,
      branch: text7(c.branch) ?? null,
      changed: Number(c.changed) || 0,
      message: String(c.message ?? ""),
      at: Number(c.at) || 0,
      ...c.error && text7(c.error.code) ? { error: { code: c.error.code, message: String(c.error.message ?? "") } } : {},
      ...text7(c.inherited) ? { inherited: c.inherited } : {},
      ...Number.isInteger(c.endSeq) ? { ended: true } : {},
      ...entriesOf(c.entries)
    };
    turn(c.turn).checkpoints.push(checkpoint);
    allCheckpointModels.push({ checkpoint, turn: c.turn });
    allCheckpoints.push({
      turn: c.turn,
      kind: checkpoint.kind,
      commit: checkpoint.commit,
      branch: checkpoint.branch,
      changed: checkpoint.changed,
      message: checkpoint.message,
      at: checkpoint.at,
      ...checkpoint.inherited ? { inherited: checkpoint.inherited } : {},
      ...checkpoint.ended ? { ended: true } : {}
    });
    if (text7(c.receipt)) byReceipt.set(c.receipt, checkpoint);
  }
  const created = /* @__PURE__ */ new Set();
  let unnamed = 0;
  let callsWithVersions = 0;
  const receiptMade = (receipt) => {
    let any = false;
    for (const v of Array.isArray(receipt?.versions) ? receipt.versions : []) {
      if (!v || v.kind !== "Commit" && v.kind !== "Layer" || !text7(v.id) || !["created", "unchanged", "referenced"].includes(v.effect)) continue;
      if (v.effect === "created") {
        created.add(v.id);
        any = true;
      }
    }
    const kind = text7(receipt?.kind);
    if (!any && receipt?.outcome === "success" && kind && kindFamily(displayKind(kind)) === "created") {
      unnamed++;
      any = true;
    }
    return any;
  };
  const orphans = /* @__PURE__ */ new Map();
  const checkpointMade = /* @__PURE__ */ new Map();
  const callMade = /* @__PURE__ */ new Set();
  for (const receipt of input.invocations) {
    if (!receipt || typeof receipt !== "object" || !text7(receipt.id)) continue;
    if (text7(receipt.sessionId) && receipt.sessionId !== input.sessionId) continue;
    const n = integer3(receipt.turn) ?? 0;
    if (keepSeqs) {
      const callId = text7(receipt.toolCallId);
      if (callId && windowCalls?.has(callId)) continue;
      const made = receiptMade(receipt);
      if (callId) {
        if (made) callMade.add(callId);
        const record = tools.get(callId);
        if (record) {
          if (keepSeqs.has(record.seq)) record.ops.push(toOp(receipt, checkpoints, branch));
          continue;
        }
        let orphan = orphans.get(callId);
        if (!orphan) {
          orphans.set(callId, orphan = { callId, ops: [] });
          turn(n).orphanCalls.push(orphan);
        }
        orphan.ops.push(toOp(receipt, checkpoints, branch));
        continue;
      }
      const op2 = toOp(receipt, checkpoints, branch);
      const checkpoint2 = byReceipt.get(op2.id);
      if (checkpoint2) {
        checkpoint2.op = op2;
        checkpointMade.set(checkpoint2, made);
      } else turn(n).hostOps.push(op2);
      continue;
    }
    const op = toOp(receipt, checkpoints, branch);
    if (text7(receipt.toolCallId)) {
      const record = tools.get(receipt.toolCallId);
      if (record) {
        record.ops.push(op);
        continue;
      }
      let orphan = orphans.get(receipt.toolCallId);
      if (!orphan) {
        orphans.set(receipt.toolCallId, orphan = { callId: receipt.toolCallId, ops: [] });
        turn(n).orphanCalls.push(orphan);
      }
      orphan.ops.push(op);
      continue;
    }
    const checkpoint = byReceipt.get(op.id);
    if (checkpoint) checkpoint.op = op;
    else turn(n).hostOps.push(op);
  }
  let firstPageTotal;
  if (keepSeqs) {
    firstPageTotal = allSeqs.length;
    let boundary = Number.POSITIVE_INFINITY;
    for (const t of turns.values()) {
      const full2 = t.records.length;
      const records = t.records.filter((record) => keepSeqs.has(record.seq));
      if (records.length !== full2) {
        t.records = records;
        if (records.length) t.totalRecords = full2;
      }
      if (records.length && t.turn < boundary) boundary = t.turn;
    }
    if (boundary !== Number.POSITIVE_INFINITY) {
      for (const n of [...turns.keys()]) if (n < boundary) turns.delete(n);
    }
  }
  const counts = receiptCounts(input);
  const observation = receiptAggregateLines(counts);
  if (observation.length) {
    const target = last ?? 0;
    const record = {
      kind: "observation",
      seq: (lastSeq ?? 0) + 1,
      turn: target,
      ...finite(counts?.lastAt) !== void 0 ? { at: counts.lastAt } : {},
      text: observation[0],
      top: observation.slice(1),
      reads: counts.readsTotal,
      ...counts.truncated ? { truncated: true } : {}
    };
    turn(target).records.push(record);
    if (keepSeqs) firstPageTotal = (firstPageTotal ?? allSeqs.length) + 1;
  }
  if (keepSeqs) {
    callsWithVersions = callMade.size;
    for (const { checkpoint, turn: turn2 } of allCheckpointModels) {
      if (input.window && turn2 < input.window.fromTurn) continue;
      const linked = checkpointMade.get(checkpoint) ?? false;
      if (!linked && checkpoint.commit && !checkpoint.error && checkpoint.changed > 0) created.add(checkpoint.commit);
    }
  } else {
    const madeBy = (op) => {
      let any = false;
      for (const v of op.versions) if (v.effect === "created") {
        created.add(v.id);
        any = true;
      }
      if (!any && op.outcome === "success" && kindFamily(op.kind) === "created") {
        unnamed++;
        any = true;
      }
      return any;
    };
    const count5 = (ops) => {
      if (ops.map(madeBy).some(Boolean)) callsWithVersions++;
    };
    for (const record of tools.values()) count5(record.ops);
    for (const orphan of orphans.values()) count5(orphan.ops);
    for (const t of turns.values()) {
      if (input.window && t.turn < input.window.fromTurn) continue;
      for (const op of t.hostOps) madeBy(op);
      for (const c of t.checkpoints) {
        const linked = c.op ? madeBy(c.op) : false;
        if (!linked && c.commit && !c.error && c.changed > 0) created.add(c.commit);
      }
    }
  }
  return {
    sessionId: input.sessionId,
    project: input.project,
    branch,
    turns: [...turns.values()].sort((a, b) => a.turn - b.turn),
    // Every page spreads this answer, so every page carries the whole set.
    checkpoints: allCheckpoints,
    logLoaded: input.events !== void 0,
    ...input.window ? { windowed: true, windowFromSeq: input.window.fromSeq, recordTotalKnown: false } : {},
    counts: { versionsCreated: created.size + unnamed, callsWithVersions },
    revision: trajectoryRevision(input),
    ...firstPageTotal !== void 0 ? { recordTotal: firstPageTotal } : {}
  };
}
function full(value, field, cut2) {
  if (value.length <= DETAIL_MAX) return value;
  cut2.push(field);
  return value.slice(0, DETAIL_MAX);
}
function trajectoryDetail(events, seq) {
  if (!events || !Number.isInteger(seq)) return void 0;
  let call;
  let previousRequestSeq;
  for (const event of events) {
    if (event?.type === "request/header" && event?.data?.header && Number.isInteger(event.seq)) {
      if (event.seq === seq) {
        const cut3 = [];
        const value = full(JSON.stringify(event.data.header, null, 2) ?? "", "header", cut3);
        const catalog = toolCatalog(event.data.header?.tools);
        if (catalog.cut) cut3.push("tools");
        return {
          seq,
          kind: "request",
          header: value,
          ...Array.isArray(event.data.header?.tools) ? { tools: catalog.tools } : {},
          ...previousRequestSeq !== void 0 ? { previousRequestSeq } : {},
          ...cut3.length ? { truncated: cut3 } : {}
        };
      }
      if (event.seq < seq) previousRequestSeq = event.seq;
    }
    if (call) {
      if (event?.type === "tool/result" && event.data?.message?.toolCallId === call.callId) {
        const cut3 = [];
        const args2 = full(typeof call.arguments === "string" ? call.arguments : "", "args", cut3);
        const result = full(blocks(event.data.message.content, "text").join("\n"), "result", cut3);
        return { seq, kind: "tool", args: args2, result, ...cut3.length ? { truncated: cut3 } : {} };
      }
      continue;
    }
    if (event?.seq !== seq) continue;
    const data = event.data;
    if (event.type === "system/message" && data?.message) {
      const cut3 = [];
      const value = full(blocks(data.message.content, "text").join("\n"), "text", cut3);
      return { seq, kind: "system", text: value, ...cut3.length ? { truncated: cut3 } : {} };
    }
    if (event.type === "user/message" && data) {
      const cut3 = [];
      const value = full(blocks(data.content, "text").join("\n"), "text", cut3);
      return { seq, kind: data.source?.kind === "user" ? "user" : "context", text: value, ...cut3.length ? { truncated: cut3 } : {} };
    }
    if (event.type === "assistant/message" && Number.isInteger(data?.turn)) {
      const cut3 = [];
      const value = full(blocks(data.message?.content, "text").join("\n"), "text", cut3);
      const reasoning = blocks(data.message?.content, "reasoning");
      const thinking = reasoning.length ? full(reasoning.join("\n"), "thinking", cut3) : void 0;
      return { seq, kind: "assistant", text: value, ...thinking !== void 0 ? { thinking } : {}, ...cut3.length ? { truncated: cut3 } : {} };
    }
    if (event.type === "tool/call" && text7(data?.callId) && Number.isInteger(data?.turn)) {
      call = data;
      continue;
    }
    return void 0;
  }
  if (!call) return void 0;
  const cut2 = [];
  const args = full(typeof call.arguments === "string" ? call.arguments : "", "args", cut2);
  return { seq, kind: "tool", args, ...cut2.length ? { truncated: cut2 } : {} };
}

// src/host/sessions/trajectory-tail.ts
import { closeSync as closeSync4, openSync as openSync4, readSync as readSync4, statSync as statSync10 } from "node:fs";
var TAIL_LOG_BYTES = 8 * 1024 * 1024;
var TAIL_START_BYTES = 2 * 1024 * 1024;
var BACK_SCAN_BYTES = 256 * 1024;
var LINE_MAX_BYTES = 16 * 1024 * 1024;
var ANCHOR_SPANS = 4;
var RECEIPT_SCAN_BYTES = 1024 * 1024;
function identityOf2(path) {
  try {
    const info2 = statSync10(path);
    return { key: `${info2.size}:${info2.mtimeMs}:${info2.ino}:${info2.ctimeMs}`, size: info2.size };
  } catch {
    return void 0;
  }
}
function tailFile(path) {
  const identity = identityOf2(path);
  return identity ? { path, key: identity.key, size: identity.size } : void 0;
}
function mayReadTail(size, state, minBytes = TAIL_LOG_BYTES) {
  return !state.loaded && !!state.splitReceipts && size >= minBytes;
}
function readRange(path, offset, length) {
  let fd;
  try {
    fd = openSync4(path, "r");
  } catch {
    return void 0;
  }
  try {
    const buffer = Buffer.allocUnsafe(length);
    let filled = 0;
    while (filled < length) {
      const n = readSync4(fd, buffer, filled, length - filled, offset + filled);
      if (n <= 0) break;
      filled += n;
    }
    return buffer.subarray(0, filled);
  } catch {
    return void 0;
  } finally {
    closeSync4(fd);
  }
}
function lineAt(path, offset) {
  const parts = [];
  for (let at = 0; at < LINE_MAX_BYTES; at += 64 * 1024) {
    const buffer = readRange(path, offset + at, 64 * 1024);
    if (!buffer?.length) return void 0;
    const newline = buffer.indexOf(10);
    parts.push(newline < 0 ? buffer : buffer.subarray(0, newline));
    if (newline < 0) continue;
    try {
      return JSON.parse(Buffer.concat(parts).toString("utf8"));
    } catch {
      return void 0;
    }
  }
  return void 0;
}
function headerOf(path) {
  const header = lineAt(path, 0);
  return header?.type === "session" && header.version === 4 ? header : void 0;
}
function lineStartAt(path, at, floor) {
  let end = at;
  while (end > floor) {
    const start = Math.max(floor, end - 4096);
    const buffer = readRange(path, start, end - start);
    if (!buffer?.length) return void 0;
    const newline = buffer.lastIndexOf(10);
    if (newline >= 0) return start + newline + 1;
    end = start;
  }
  return void 0;
}
function lastLineWhere(path, needle, before, accept, floor = 0) {
  let end = before;
  while (end > floor) {
    const start = Math.max(floor, end - BACK_SCAN_BYTES);
    const buffer = readRange(path, start, end - start + needle.length);
    if (!buffer?.length) return void 0;
    let at = buffer.length;
    for (; ; ) {
      at = buffer.lastIndexOf(needle, at - 1);
      if (at < 0) break;
      const offset = lineStartAt(path, start + at, 0);
      if (offset === void 0) return void 0;
      if (offset < before && offset > floor) {
        const line = lineAt(path, offset);
        if (line === void 0) return void 0;
        if (accept(line)) return offset;
      }
      at -= 1;
    }
    end = start;
  }
  return null;
}
function parseChunk(buffer, mode) {
  let lines2 = buffer.toString("utf8").split("\n");
  if (mode === "header") {
    let parsed;
    try {
      parsed = JSON.parse(lines2.shift() ?? "");
    } catch {
      return void 0;
    }
    if (parsed?.type !== "session" || parsed.version !== 4) return void 0;
  } else if (mode === "fragment") {
    lines2 = lines2.slice(1);
  }
  const events = [];
  let previous = -1;
  for (let i = 0; i < lines2.length; i++) {
    const line = lines2[i];
    if (!line) continue;
    let event;
    try {
      event = JSON.parse(line);
    } catch {
      if (lines2.slice(i + 1).some((rest) => rest)) return void 0;
      break;
    }
    if (!event || typeof event !== "object" || Array.isArray(event)) return void 0;
    if (typeof event.type !== "string" || !Number.isInteger(event.seq) || event.seq <= previous) return void 0;
    previous = event.seq;
    events.push(event);
  }
  return events;
}
var HEADER = Buffer.from('"type":"request/header"');
var SYSTEM = Buffer.from('"type":"system/message"');
var TURN = Buffer.from('"type":"turn/start"');
var REPLACE = Buffer.from('"surfaceOp":{');
var RECEIPTS_MARKER = "$layerfsReceipts";
var isHeader = (event) => event?.type === "request/header" && !!event.data?.header;
var isSystem = (event) => event?.type === "system/message" && !!event.data?.message;
var isTurn = (event) => event?.type === "turn/start";
var isPromptReplace = (event) => !!event?.surfaceOp && typeof event?.surfaceOp === "object";
function trimIndexOf(events, first, pageStart) {
  let trim = first;
  for (let i = first; i < events.length; i++) {
    if (events[i].seq > pageStart) break;
    if (events[i].type === "turn/start" && Number.isInteger(events[i].data?.turn)) trim = i;
  }
  return trim;
}
function callsBefore(events, end) {
  const calls = /* @__PURE__ */ new Set();
  for (let i = 0; i < end; i++) {
    const event = events[i];
    if (event.type === "tool/call" && Number.isInteger(event.data?.turn) && typeof event.data?.callId === "string") calls.add(event.data.callId);
  }
  return calls;
}
var promptOf = (event) => ({ seq: event.seq, tools: Array.isArray(event.data?.header?.tools) ? event.data.header.tools : [] });
function verdictOf2(events, trimWindow = true) {
  let first = -1;
  for (let i = 0; i < events.length; i++) {
    if (events[i].type === "turn/start" && Number.isInteger(events[i].data?.turn)) {
      first = i;
      break;
    }
  }
  if (first < 0) return { kind: "grow" };
  let trim = first;
  let seed = /* @__PURE__ */ new Set();
  let seqs = recordEventSeqs(events.slice(first));
  if (seqs.length < FIRST_PAGE_RECORDS) return { kind: "grow" };
  for (let pass = 0; pass < 3; pass++) {
    const pageStart2 = seqs[seqs.length - FIRST_PAGE_RECORDS];
    const nextTrim = trimWindow ? trimIndexOf(events, first, pageStart2) : first;
    const nextSeed = callsBefore(events, nextTrim);
    const nextSeqs = recordEventSeqs(events.slice(first), nextSeed);
    if (nextSeqs.length < FIRST_PAGE_RECORDS) return { kind: "grow" };
    const done = nextTrim === trim && nextSeqs.length === seqs.length;
    trim = nextTrim;
    seed = nextSeed;
    seqs = nextSeqs;
    if (done) break;
  }
  const pageStart = seqs[seqs.length - FIRST_PAGE_RECORDS];
  const chunk = events.slice(trim);
  const fromSeq = chunk[0].seq;
  const fromTurn = chunk[0].data.turn;
  const windowOf = (prompt) => ({
    events: chunk,
    fromSeq,
    fromTurn,
    ...prompt ? { prompt } : {},
    ...seed.size ? { seenCalls: [...seed] } : {}
  });
  let firstHeader = -1;
  let firstSystem = -1;
  let promptState = false;
  for (let i = 0; i < chunk.length; i++) {
    const event = chunk[i];
    const op = event.surfaceOp;
    if (op && typeof op === "object") {
      const start = op.startSeq;
      const end = op.endSeq;
      const old = !Number.isInteger(start) || start < fromSeq || Number.isInteger(end) && end < fromSeq;
      if (old && promptState) return { kind: "unsafe" };
    }
    if (isHeader(event)) {
      promptState = true;
      if (firstHeader < 0 && event.seq >= pageStart) firstHeader = i;
    }
    if (isSystem(event)) {
      promptState = true;
      if (firstSystem < 0 && event.seq >= pageStart) firstSystem = i;
    }
  }
  if (firstSystem >= 0 && !chunk.slice(0, firstSystem).some(isSystem)) return { kind: "anchor" };
  if (firstHeader >= 0 && !chunk.slice(0, firstHeader).some(isHeader)) {
    const prefix = events.slice(0, trim).filter(isHeader);
    if (prefix.length) return { kind: "ok", window: windowOf(promptOf(prefix[prefix.length - 1])) };
    if (events.slice(0, trim).some((event) => isSystem(event) || isPromptReplace(event))) return { kind: "unsafe" };
    return { kind: "seed", window: windowOf() };
  }
  return { kind: "ok", window: windowOf() };
}
function settle(path, events, offset, trim = true) {
  const verdict = verdictOf2(events, trim);
  if (verdict.kind === "ok" || verdict.kind === "grow" || verdict.kind === "unsafe") return verdict;
  if (verdict.kind === "anchor") return { kind: "anchor" };
  const anchor = lastLineWhere(path, HEADER, offset, isHeader);
  if (anchor === void 0) return { kind: "unsafe" };
  if (anchor === null) return { kind: "ok", window: verdict.window };
  const line = lineAt(path, anchor);
  if (!line || !isHeader(line)) return { kind: "unsafe" };
  const changed2 = lastLineWhere(path, SYSTEM, offset, isSystem, anchor);
  if (changed2 !== null) return { kind: "unsafe" };
  const replaced = lastLineWhere(path, REPLACE, offset, isPromptReplace, anchor);
  if (replaced !== null) return { kind: "unsafe" };
  return { kind: "ok", window: { ...verdict.window, prompt: promptOf(line) } };
}
function firstEventSeqOf(path) {
  const buffer = readRange(path, 0, 64 * 1024);
  if (!buffer?.length) return void 0;
  const head = buffer.indexOf(10);
  if (head < 0) return void 0;
  let rest = buffer.subarray(head + 1);
  if (rest.indexOf(10) < 0) rest = readRange(path, head + 1, 64 * 1024) ?? rest;
  const end = rest.indexOf(10);
  try {
    const event = JSON.parse((end < 0 ? rest : rest.subarray(0, end)).toString("utf8"));
    return Number.isInteger(event?.seq) ? event.seq : void 0;
  } catch {
    return void 0;
  }
}
function preambleHasRecord(path) {
  const buffer = readRange(path, 0, 64 * 1024);
  if (!buffer?.length) return false;
  const lines2 = buffer.toString("utf8").split("\n").slice(1);
  const events = [];
  for (const line of lines2) {
    if (!line) continue;
    try {
      const event = JSON.parse(line);
      if (event?.type === "turn/start") break;
      events.push(event);
    } catch {
      break;
    }
  }
  return recordEventSeqs(events).length > 0;
}
function readTrajectoryWindow(path, size, limits = {}) {
  const minBytes = limits.minBytes ?? TAIL_LOG_BYTES;
  let total;
  try {
    total = size ?? statSync10(path).size;
  } catch {
    return void 0;
  }
  if (total < minBytes || !headerOf(path)) return void 0;
  const firstSeq = firstEventSeqOf(path);
  const wholeLog = (window, bytes2, key) => window.fromSeq <= (firstSeq ?? Number.NEGATIVE_INFINITY) || window.fromTurn === 1 && !preambleHasRecord(path) ? void 0 : { ...window, bytes: bytes2, key };
  const startBytes = limits.startBytes ?? TAIL_START_BYTES;
  let span = Math.min(total, startBytes);
  let bytes = 0;
  for (let attempt = 0; ; attempt++) {
    const live = identityOf2(path);
    if (!live) return void 0;
    if (live.size !== total) {
      total = live.size;
      span = Math.min(total, startBytes);
      if (attempt > 3) return void 0;
      continue;
    }
    const offset = total - span;
    if (offset === 0) return void 0;
    const buffer = readRange(path, offset, span);
    if (!buffer) return void 0;
    bytes += buffer.length;
    const events = parseChunk(buffer, "fragment");
    let settled2 = events ? settle(path, events, offset) : void 0;
    if (settled2?.kind === "anchor") {
      const floor = Math.max(0, total - ANCHOR_SPANS * startBytes);
      const anchor = lastLineWhere(path, SYSTEM, offset, isSystem, floor);
      if (anchor === void 0 || anchor === null) return void 0;
      const turnStart = lastLineWhere(path, TURN, anchor, isTurn, floor);
      if (turnStart === void 0 || turnStart === null) return void 0;
      const anchored = readRange(path, turnStart, total - turnStart);
      if (!anchored) return void 0;
      bytes += anchored.length;
      const tail = parseChunk(anchored, "line");
      settled2 = tail ? settle(path, tail, turnStart, false) : void 0;
      if (settled2 === void 0 || settled2.kind !== "ok") return void 0;
    }
    if (settled2 !== void 0) {
      const after = identityOf2(path);
      if (!after) return void 0;
      if (after.key !== live.key) {
        total = after.size;
        span = Math.min(total, startBytes);
        if (attempt > 3) return void 0;
        continue;
      }
      if (settled2.kind === "ok") return wholeLog(settled2.window, bytes, live.key);
      if (settled2.kind === "unsafe") return void 0;
    }
    span = Math.min(total, span * 2);
  }
}
function parseReceipts(buffer, offset) {
  let text8 = buffer.toString("utf8");
  if (offset > 0) {
    const newline = text8.indexOf("\n");
    if (newline < 0) return void 0;
    text8 = text8.slice(newline + 1);
  }
  const lines2 = text8.split("\n");
  const out = [];
  const at = /* @__PURE__ */ new Map();
  let firstTurn;
  for (let i = 0; i < lines2.length; i++) {
    const line = lines2[i];
    if (!line) continue;
    let row;
    try {
      row = JSON.parse(line);
    } catch {
      if (lines2.slice(i + 1).some((rest) => rest)) return void 0;
      break;
    }
    if (!row || typeof row !== "object" || Array.isArray(row)) continue;
    if (row[RECEIPTS_MARKER]) continue;
    if (firstTurn === void 0) firstTurn = Number.isInteger(row.turn) ? row.turn : -1;
    if (typeof row.id !== "string") {
      out.push(row);
      continue;
    }
    const kept2 = at.get(row.id);
    if (kept2 !== void 0) {
      out[kept2] = row;
      continue;
    }
    at.set(row.id, out.length);
    out.push(row);
  }
  return { receipts: out, firstTurn };
}
function receiptTurnAfter(path, offset, stop) {
  let skip = offset > 0;
  let carry = Buffer.alloc(0);
  let carryStart = offset;
  for (let at = offset; at < offset + RECEIPT_SCAN_BYTES; ) {
    const buffer = readRange(path, at, 64 * 1024);
    if (!buffer) return void 0;
    if (!buffer.length) return null;
    at += buffer.length;
    let data = carry.length ? Buffer.concat([carry, buffer]) : buffer;
    let lineStart = carryStart;
    for (; ; ) {
      const newline = data.indexOf(10);
      if (newline < 0) break;
      const line = data.subarray(0, newline);
      const start = lineStart;
      data = data.subarray(newline + 1);
      lineStart += newline + 1;
      if (skip) {
        skip = false;
        continue;
      }
      if (start > stop) return null;
      if (!line.length) continue;
      let row;
      try {
        row = JSON.parse(line.toString("utf8"));
      } catch {
        return void 0;
      }
      if (!row || typeof row !== "object" || Array.isArray(row) || row[RECEIPTS_MARKER]) continue;
      if (Number.isInteger(row.turn)) return row.turn;
    }
    carry = data;
    carryStart = lineStart;
  }
  return void 0;
}
function readReceiptsWindow(path, fromTurn, size, limits = {}) {
  let total;
  try {
    total = size ?? statSync10(path).size;
  } catch {
    return void 0;
  }
  if (total === 0) return { receipts: [], bytes: 0, key: identityOf2(path)?.key ?? "" };
  for (let attempt = 0; ; attempt++) {
    const live = identityOf2(path);
    if (!live) return void 0;
    if (live.size !== total) {
      total = live.size;
      if (attempt > 3) return void 0;
      continue;
    }
    const boundary = receiptBoundary(path, fromTurn, total);
    if (boundary === void 0) return void 0;
    const start = Math.max(0, boundary - 64 * 1024);
    const buffer = readRange(path, start, total - start);
    if (!buffer) return void 0;
    const after = identityOf2(path);
    if (!after) return void 0;
    if (after.key !== live.key) {
      total = after.size;
      if (attempt > 3) return void 0;
      continue;
    }
    const parsed = parseReceipts(buffer, start);
    if (!parsed) return void 0;
    return {
      // A receipt without a `turn` (a pre-session host op) is not part of any
      // window's turns; DSH stamps `turn` on every tool receipt, so a window
      // call's ops are never dropped this way. The whole build still attaches
      // such a receipt at turn 0, outside every page.
      receipts: parsed.receipts.filter((row) => Number.isInteger(row?.turn) && row.turn >= fromTurn),
      bytes: buffer.length,
      key: after.key
    };
  }
}
function receiptBoundary(path, fromTurn, total) {
  let lo = 0;
  let hi = total;
  while (hi - lo > 64 * 1024) {
    const mid = Math.floor((lo + hi) / 2);
    const turn = receiptTurnAfter(path, mid, hi);
    if (turn === void 0) return void 0;
    if (turn === null || turn >= fromTurn) hi = mid;
    else lo = mid;
  }
  return lo;
}
function tailPageReader(limit = 2, limits = {}) {
  const logs = /* @__PURE__ */ new Map();
  const receipts = /* @__PURE__ */ new Map();
  const remember = (map, id, value) => {
    map.delete(id);
    map.set(id, value);
    while (map.size > limit) map.delete(map.keys().next().value);
  };
  return (id, files) => {
    const liveLog = tailFile(files.logPath);
    const logKey = liveLog?.key ?? files.logKey;
    let window;
    let logBytes = 0;
    const keptLog = logs.get(id);
    if (keptLog !== void 0 && keptLog.key === logKey) {
      window = keptLog.window;
      remember(logs, id, keptLog);
    } else {
      const read = readTrajectoryWindow(files.logPath, liveLog?.size ?? files.logSize, limits);
      if (!read) return void 0;
      window = read;
      logBytes = read.bytes;
      remember(logs, id, { key: read.key, window });
    }
    let invocations = [];
    let receiptBytes = 0;
    let receiptsCached = false;
    if (files.receiptsPath !== void 0) {
      const liveReceipts = tailFile(files.receiptsPath);
      const receiptsKey = liveReceipts?.key ?? files.receiptsKey;
      const keptReceipts = receipts.get(id);
      if (keptReceipts !== void 0 && keptReceipts.key === receiptsKey && keptReceipts.fromTurn === window.fromTurn) {
        invocations = keptReceipts.rows;
        remember(receipts, id, keptReceipts);
        receiptsCached = true;
      } else {
        const read = readReceiptsWindow(files.receiptsPath, window.fromTurn, liveReceipts?.size ?? files.receiptsSize, limits);
        if (!read) return void 0;
        invocations = read.receipts;
        receiptBytes = read.bytes;
        remember(receipts, id, { key: read.key, fromTurn: window.fromTurn, rows: invocations });
      }
    }
    return {
      events: window.events,
      invocations,
      window: {
        fromSeq: window.fromSeq,
        fromTurn: window.fromTurn,
        logKey: window.key,
        ...window.prompt ? { prompt: window.prompt } : {},
        ...window.seenCalls ? { seenCalls: window.seenCalls } : {}
      },
      logBytes,
      receiptBytes,
      cached: logBytes === 0 && receiptsCached
    };
  };
}

// src/host/sessions/record-store.ts
import { Service as Service3 } from "@deepseek-ai/cordis";
import { randomUUID as randomUUID6 } from "node:crypto";
import { closeSync as closeSync5, existsSync as existsSync14, fsyncSync, fstatSync as fstatSync3, mkdirSync as mkdirSync15, openSync as openSync5, readdirSync as readdirSync4, readFileSync as readFileSync14, readSync as readSync5, renameSync as renameSync11, rmSync as rmSync5, statSync as statSync11, unlinkSync as unlinkSync2, writeFileSync as writeFileSync11, writeSync } from "node:fs";
import { dirname as dirname10, join as join24 } from "node:path";
var INDEX_FILE = "index.json";
var RECEIPTS_FILE = "calls.jsonl";
var SIDECAR_FILE = "binding.json";
var OLD_PROJECTS_FILE = "projects.json";
var RECEIPT_BYTE_BUDGET = 32 * 1024 * 1024;
var RECEIPTS_MARKER2 = "$layerfsReceipts";
var RECEIPT_CACHE_ENTRIES = 8;
var RECEIPT_CACHE_BYTES = 64 * 1024 * 1024;
function receiptsPathOf(sidecar) {
  return join24(dirname10(sidecar), RECEIPTS_FILE);
}
function fileIdentity(path) {
  try {
    const s = statSync11(path, { bigint: true });
    return { key: `${s.dev}:${s.ino}:${s.size}:${s.mtimeNs}:${s.ctimeNs}`, bytes: Number(s.size) };
  } catch {
    return void 0;
  }
}
function atomicBytes(path, data) {
  mkdirSync15(dirname10(path), { recursive: true });
  const tmp = `${path}.${randomUUID6()}.tmp`;
  const fd = openSync5(tmp, "w", 384);
  try {
    writeSync(fd, typeof data === "string" ? Buffer.from(data) : data);
    fsyncSync(fd);
  } finally {
    closeSync5(fd);
  }
  renameSync11(tmp, path);
}
function dedupeReceipts(rows) {
  const out = [];
  const byId = /* @__PURE__ */ new Map();
  for (const row of rows) {
    if (!row || typeof row !== "object" || Array.isArray(row)) continue;
    if (typeof row.id === "string") {
      const at = byId.get(row.id);
      if (at !== void 0) {
        out[at] = row;
        continue;
      }
      byId.set(row.id, out.length);
    }
    out.push(row);
  }
  return out;
}
function receiptLoadOf(buffer) {
  const receipts = [];
  const byId = /* @__PURE__ */ new Map();
  let dropped = 0, skipped = 0;
  for (const line of buffer.toString("utf8").split("\n")) {
    if (!line) continue;
    let row;
    try {
      row = JSON.parse(line);
    } catch {
      skipped++;
      continue;
    }
    if (row && typeof row === "object" && !Array.isArray(row) && row[RECEIPTS_MARKER2]) {
      const count5 = Number(row[RECEIPTS_MARKER2]?.dropped);
      if (Number.isFinite(count5) && count5 > 0) dropped = Math.max(dropped, count5);
      continue;
    }
    if (!row || typeof row !== "object" || Array.isArray(row)) {
      skipped++;
      continue;
    }
    if (typeof row.id === "string") {
      const at = byId.get(row.id);
      if (at !== void 0) {
        receipts[at] = row;
        continue;
      }
      byId.set(row.id, receipts.length);
    }
    receipts.push(row);
  }
  return { receipts, dropped, skipped, bytes: buffer.byteLength };
}
function pageOf(load, from, limit) {
  const total = load.receipts.length;
  let start = from === void 0 || !Number.isFinite(from) ? 0 : Math.trunc(from);
  if (start < 0) start = Math.max(0, total + start);
  start = Math.min(Math.max(0, start), total);
  const count5 = limit === void 0 || !Number.isFinite(limit) ? total - start : Math.max(0, Math.trunc(limit));
  const invocations = load.receipts.slice(start, start + count5);
  return { invocations, total, from: start, truncated: load.dropped > 0 || start > 0 || start + invocations.length < total, dropped: load.dropped, skipped: load.skipped, bytes: load.bytes };
}
function atomicJson(path, value) {
  mkdirSync15(dirname10(path), { recursive: true });
  const tmp = `${path}.${randomUUID6()}.tmp`;
  writeFileSync11(tmp, `${JSON.stringify(value, null, 2)}
`, { mode: 384 });
  renameSync11(tmp, path);
}
function signatureOf(path) {
  try {
    const s = statSync11(path);
    return `${s.ino}:${s.size}:${s.mtimeMs}`;
  } catch {
    return "missing";
  }
}
var PROJECT_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
function assertOwner(owner) {
  if (!owner || !PROJECT_UUID.test(owner.key) || !PROJECT_UUID.test(owner.identity?.id) || typeof owner.project !== "string" || !/^[a-z0-9][a-z0-9_.-]*\/[a-z0-9][a-z0-9_.-]*$/.test(owner.project)) throw new Error("Invalid LayerFS session owner identity");
}
function readIndex(path) {
  const value = existsSync14(path) ? JSON.parse(readFileSync14(path, "utf8")) : { version: 1, sessions: {}, deleted: {} };
  if (value?.version !== 1 || !value.sessions || typeof value.sessions !== "object" || Array.isArray(value.sessions)) throw new Error("Invalid LayerFS session index");
  if (!value.deleted || typeof value.deleted !== "object" || Array.isArray(value.deleted)) value.deleted = {};
  for (const owner of Object.values(value.sessions)) assertOwner(owner);
  return value;
}
var SESSION_DIR = /^[A-Za-z0-9][A-Za-z0-9._-]{0,199}$/;
var pause = new Int32Array(new SharedArrayBuffer(4));
function withFileLock(lock, run, { timeoutMs = 1e4, staleMs = 3e4 } = {}) {
  mkdirSync15(dirname10(lock), { recursive: true });
  const deadline = Date.now() + timeoutMs;
  let fd;
  while (fd === void 0) {
    try {
      fd = openSync5(lock, "wx", 384);
    } catch (error) {
      if (error?.code !== "EEXIST") throw error;
      try {
        if (Date.now() - statSync11(lock).mtimeMs > staleMs) {
          unlinkSync2(lock);
          continue;
        }
      } catch {
        continue;
      }
      if (Date.now() > deadline) throw new Error(`Timed out waiting for ${lock}`);
      Atomics.wait(pause, 0, 0, 10);
    }
  }
  try {
    return run();
  } finally {
    closeSync5(fd);
    try {
      unlinkSync2(lock);
    } catch {
    }
  }
}
var LayerfsRecords = class extends Service3 {
  static inject = ["layerfs"];
  catalogInstance;
  indexCache;
  indexPath;
  indexSignature;
  /**
   * Parsed sidecars kept for the trajectory's frequent reads, by file path and
   * identity. Re-parsing `binding.json` on every event would dominate the
   * Trajectory tab. A rewrite replaces the inode, so a hit is a fresh read.
   * Bounded by count and source bytes.
   */
  sidecars = /* @__PURE__ */ new Map();
  /** Session id -> its sidecar path, so a write can drop exactly that entry. */
  sidecarPaths = /* @__PURE__ */ new Map();
  sidecarBytes = 0;
  /** Parsed receipts files, kept apart from metadata so one never pays for the other. */
  receiptCache;
  get receiptsCache() {
    return this.receiptCache ??= { entries: /* @__PURE__ */ new Map(), bytes: 0 };
  }
  /** Tests may lower the cap; production uses {@link RECEIPT_BYTE_BUDGET}. */
  receiptBudget;
  get receiptBudgetBytes() {
    return this.receiptBudget ?? RECEIPT_BYTE_BUDGET;
  }
  constructor(ctx) {
    super(ctx, "layerfsRecords");
  }
  get service() {
    return this.ctx.get("layerfs");
  }
  get store() {
    return this.ctx.get("layerfsSessions")?.store;
  }
  /** `<state>/sessions`: the index, the catalog and one folder per session. */
  get projectHome() {
    return this.service.projectSessionHome;
  }
  // ---------------------------------------------------------------- the index
  /**
   * `index.json`, reloaded when another process replaced it; writes change it
   * under a lock against the file's current contents, so concurrent writers
   * never drop each other's entries.
   */
  get index() {
    const path = join24(this.projectHome, INDEX_FILE);
    const signature = signatureOf(path);
    if (!this.indexCache || this.indexPath !== path || this.indexSignature !== signature) {
      this.indexCache = readIndex(path);
      this.indexPath = path;
      this.indexSignature = signature;
    }
    return this.indexCache;
  }
  /** Change the index under its lock. */
  writeIndex(change) {
    const path = join24(this.projectHome, INDEX_FILE);
    withFileLock(`${path}.lock`, () => {
      const index = readIndex(path);
      change(index);
      atomicJson(path, index);
      this.indexCache = index;
      this.indexPath = path;
      this.indexSignature = signatureOf(path);
    });
  }
  /** Set (or with `undefined`, remove) one session's owner. */
  setOwner(id, owner) {
    this.writeIndex((index) => {
      if (owner) index.sessions[id] = owner;
      else delete index.sessions[id];
    });
    this.invalidateSidecar(id);
    this.invalidateDiscovery(void 0);
  }
  /** Ownership is local durable metadata, readable without reaching LayerFS. */
  ownerOf(id) {
    if (!this.service) return void 0;
    const owner = this.index.sessions[id];
    return owner ? { project: owner.project } : void 0;
  }
  ownedSessionIds(project, projectId) {
    if (!this.service) return [];
    return Object.entries(this.index.sessions).filter(([, owner]) => (!project || owner.project === project) && (!projectId || owner.identity.id === projectId)).map(([id]) => id);
  }
  projectIdOf(id) {
    return this.index.sessions[id]?.identity.id;
  }
  get catalog() {
    if (this.catalogInstance?.root !== this.projectHome) this.catalogInstance = { root: this.projectHome, catalog: new ProjectCatalog(() => this.service.lfs, this.projectHome) };
    return this.catalogInstance.catalog;
  }
  /** Reading local logs requires no Store. Execution and archive writes must
   * freshly find the owner's project UUID at its address, including on an
   * already mounted session; a missing or different UUID blocks them. */
  async assertSessionIdentity(id) {
    const owner = this.index.sessions[id];
    if (!owner) return void 0;
    const expected = owner.identity.id;
    const row = await this.catalog.resolve(owner.project).catch((error) => {
      if (error?.code === "ProjectIdentityChanged") throw new CliError("ProjectIdentityChanged", "The project identity changed. Conversation history was retained and execution is blocked.");
      throw error;
    });
    if (row.projectId !== expected) throw new CliError("ProjectIdentityChanged", "The project identity changed. Conversation history was retained and execution is blocked.");
    return row;
  }
  async catalogProjects() {
    const rows = await this.catalog.list();
    for (const owner of Object.values(this.index.sessions)) {
      const id = owner.identity.id;
      if (rows.some((row2) => row2.projectId === id)) continue;
      const [store, name5] = owner.project.split("/");
      const row = {
        projectId: id,
        identity: owner.identity,
        key: owner.project,
        name: name5,
        store,
        kind: null,
        machine: null,
        created: owner.identity.created ?? null,
        lastSeen: 0,
        catalogState: "unavailable",
        catalogError: "The original project identity cannot currently be verified.",
        storeState: null
      };
      this.catalog.remember(row);
      rows.push(row);
    }
    return rows;
  }
  /**
   * Record that `session` (a live session or its id) belongs to `project`, or
   * with `null` to none. Ownership only: DSH keeps the log where it is. A
   * session already owned by the same project has its identity checked.
   */
  async migrateProject(session, project) {
    const id = typeof session === "string" ? session : String(session.id);
    const old = this.index.sessions[id];
    if (!project) {
      if (old) this.setOwner(id, void 0);
      return;
    }
    const row = await this.catalog.resolve(project);
    if (old && old.project === project) await this.assertSessionIdentity(id);
    const next = { project, key: row.projectId, identity: row.identity };
    if (old && old.project === next.project && old.key === next.key) return;
    this.setOwner(id, next);
    if (existsSync14(this.sidecarFile(id))) await this.updateSidecar(id, (value) => {
      value.project = project;
    });
  }
  /** Whether this conversation was deleted here. Only an explicit import brings it back. */
  isDeleted(id) {
    return !!this.index.deleted[id];
  }
  /** An explicit import of a deleted conversation lifts its deletion record. */
  undelete(id) {
    if (!this.isDeleted(id)) return;
    this.writeIndex((index) => {
      delete index.deleted[id];
    });
  }
  /**
   * Delete project conversations (docs/specs/stock-session-logs.md §8): DSH
   * archives each one (DSH has no session delete, so its log stays in DSH's
   * store as an archived session), then its LayerFS records and owner entry go
   * and a deletion record keeps store sync and open-by-id from importing it back.
   * A session with no log (a never-started draft) cannot be archived; its
   * records still go.
   * @returns the ids whose owner entry or records were removed.
   */
  async deleteSessions(ids) {
    if (!this.service) return [];
    const registry = this.ctx.get("workspaceRegistry");
    const removed = [];
    const deleted = {};
    for (const id of ids) {
      const owner = this.index.sessions[id];
      if (!owner) {
        await Promise.resolve(registry?.archiveSession?.(id)).catch(() => {
        });
        this.invalidateSidecar(id);
        if (SESSION_DIR.test(id)) rmSync5(join24(this.projectHome, id), { recursive: true, force: true });
        removed.push(id);
        continue;
      }
      await Promise.resolve(registry?.archiveSession?.(id)).catch(() => {
      });
      deleted[id] = { project: owner.project, at: Date.now() };
      this.invalidateSidecar(id);
      if (SESSION_DIR.test(id)) rmSync5(join24(this.projectHome, id), { recursive: true, force: true });
      this.invalidateDiscovery(owner.project);
      removed.push(id);
    }
    if (Object.keys(deleted).length) {
      this.writeIndex((index) => {
        for (const id of Object.keys(deleted)) delete index.sessions[id];
        Object.assign(index.deleted, deleted);
      });
      this.invalidateDiscovery(void 0);
    }
    return removed;
  }
  // ------------------------------------------------------- sidecar and receipts
  /** `<state>/sessions/<id>/binding.json`. */
  sidecarFile(id) {
    if (!SESSION_DIR.test(id)) throw new CliError("InvalidInput", `Not a session id: ${id}`);
    return join24(this.projectHome, id, SIDECAR_FILE);
  }
  /** The sidecar path, by id (async for the callers written against a log lookup). */
  async sidecarPath(id, _snapshot) {
    return this.sidecarFile(String(id));
  }
  sidecarIdentity(path) {
    return fileIdentity(path);
  }
  /** Drop only the sidecar entry: its receipts file did not change with the metadata. */
  forgetSidecarEntry(path) {
    const kept2 = this.sidecars.get(path);
    if (!kept2) return;
    this.sidecars.delete(path);
    this.sidecarBytes -= kept2.bytes;
    if (this.sidecarPaths.get(kept2.id) === path) this.sidecarPaths.delete(kept2.id);
  }
  forgetSidecar(path) {
    this.forgetReceipts(receiptsPathOf(path));
    this.forgetSidecarEntry(path);
  }
  forgetReceipts(path) {
    const kept2 = this.receiptsCache.entries.get(path);
    if (!kept2) return;
    this.receiptsCache.entries.delete(path);
    this.receiptsCache.bytes -= kept2.load.bytes;
  }
  rememberReceipts(path, key, load) {
    this.forgetReceipts(path);
    this.receiptsCache.entries.set(path, { key, load });
    this.receiptsCache.bytes += load.bytes;
    while (this.receiptsCache.entries.size > RECEIPT_CACHE_ENTRIES || this.receiptsCache.bytes > RECEIPT_CACHE_BYTES && this.receiptsCache.entries.size > 1) {
      const oldest = this.receiptsCache.entries.keys().next().value;
      if (oldest === void 0) break;
      this.forgetReceipts(oldest);
    }
  }
  rememberSidecar(path, id, key, bytes, meta) {
    this.forgetSidecarEntry(path);
    this.sidecars.set(path, { id, key, bytes, meta, value: this.sidecarValue(path, meta) });
    this.sidecarPaths.set(id, path);
    this.sidecarBytes += bytes;
    while (this.sidecars.size > 1024 || this.sidecarBytes > 64 * 1024 * 1024 && this.sidecars.size > 1) {
      const oldest = this.sidecars.keys().next().value;
      this.forgetSidecar(oldest);
    }
  }
  /** Drop one session's cached sidecar after its file, its log or its route changed. */
  invalidateSidecar(id) {
    const path = this.sidecarPaths.get(id);
    if (path !== void 0) this.forgetSidecar(path);
    this.sidecarPaths.delete(id);
  }
  /** A local write changed what a project's stored-session list shows (save, import, delete). */
  invalidateDiscovery(project) {
    try {
      this.store?.invalidateDiscovery?.(project);
    } catch {
    }
  }
  /** Read one sidecar file; overridable so a test can count real file reads. */
  readSidecarFile(path) {
    return existsSync14(path) ? JSON.parse(readFileSync14(path, "utf8")) : void 0;
  }
  /** Read one receipts file; overridable so a test can count real receipts reads. */
  readReceiptsFile(path) {
    try {
      return readFileSync14(path);
    } catch (error) {
      if (error?.code === "ENOENT") return void 0;
      throw error;
    }
  }
  /** One parsed receipts file while its identity holds (an append moves size/mtime). */
  receiptLoadAt(sidecarPath) {
    const path = receiptsPathOf(sidecarPath);
    const identity = fileIdentity(path);
    if (identity === void 0) {
      this.forgetReceipts(path);
      return void 0;
    }
    const kept2 = this.receiptsCache.entries.get(path);
    if (kept2?.key === identity.key) {
      this.receiptsCache.entries.delete(path);
      this.receiptsCache.entries.set(path, kept2);
      return kept2.load;
    }
    const buffer = this.readReceiptsFile(path);
    if (buffer === void 0) {
      this.forgetReceipts(path);
      return void 0;
    }
    const load = receiptLoadOf(buffer);
    this.rememberReceipts(path, identity.key, load);
    return load;
  }
  /** Receipts for a sidecar: its sibling `calls.jsonl`. */
  receiptsFor(sidecarPath) {
    return this.receiptLoadAt(sidecarPath) ?? { receipts: [], dropped: 0, skipped: 0, bytes: 0 };
  }
  /** What a `cached: true` read shares: metadata plus a lazy receipts property. */
  sidecarValue(path, meta) {
    const value = { ...meta };
    Object.defineProperty(value, "invocations", {
      enumerable: true,
      configurable: true,
      // Metadata consumers (sessions.list) never pay for this; receipt readers do.
      get: () => withReceiptMeta(this.receiptsFor(path).receipts, meta[RECEIPT_META])
    });
    return value;
  }
  /** What an ordinary read returns: metadata deep-copied, receipts copied on access. */
  sidecarCopy(path, meta) {
    const copy = structuredClone(meta);
    let memo;
    Object.defineProperty(copy, "invocations", {
      enumerable: true,
      configurable: true,
      get: () => memo ??= withReceiptMeta(structuredClone(this.receiptsFor(path).receipts), meta[RECEIPT_META])
    });
    return copy;
  }
  /**
   * The session's `binding.json`, kept while the file's identity holds. `cached`
   * shares the value (the Trajectory tab rereads on every event); every other
   * caller gets a copy, so it can keep or mutate it freely. A sidecar passed in
   * by a caller that has already stat'ed the log (`snapshot`) avoids that stat.
   * An absent sidecar is never cached, so one written later shows next read.
   *
   * A metadata read never opens `calls.jsonl`: `invocations` is lazy. A caller
   * that touches it pays for the retained receipts; paged readers use
   * {@link readReceipts}.
   */
  async readSidecar(id, options = {}) {
    const path = await this.sidecarPath(id, options.snapshot);
    const identity = this.sidecarIdentity(path);
    if (identity === void 0) {
      this.invalidateSidecar(id);
      return void 0;
    }
    const kept2 = this.sidecars.get(path);
    if (kept2?.key === identity.key) {
      this.sidecars.delete(path);
      this.sidecars.set(path, kept2);
      return options.cached ? kept2.value : this.sidecarCopy(path, kept2.meta);
    }
    const meta = this.readSidecarFile(path);
    if (meta === void 0) {
      this.invalidateSidecar(id);
      return void 0;
    }
    this.rememberSidecar(path, id, identity.key, identity.bytes, meta);
    const entry = this.sidecars.get(path);
    return options.cached ? entry.value : this.sidecarCopy(path, entry.meta);
  }
  /**
   * One session's receipts, paged: `from` indexes retained order, oldest first
   * (a negative value counts back from the newest, so `{ from: -50 }` is the
   * newest page), and `limit` bounds the result. The file is streamed from disk
   * once per identity; stale entries are never served after a write.
   */
  /** The session's receipts file (`layerfs/calls.jsonl`), found by id; it may not exist yet. */
  async receiptsPath(id) {
    return receiptsPathOf(await this.sidecarPath(id));
  }
  async readReceipts(id, options = {}) {
    const path = await this.sidecarPath(id, options.snapshot);
    return pageOf(this.receiptsFor(path), options.from, options.limit);
  }
  /** Write all receipts (an assigned array, import merge and the count cap), atomically and durably. */
  writeReceipts(sidecarPath, rows, dropped = 0) {
    let text8 = dropped > 0 ? `${JSON.stringify({ [RECEIPTS_MARKER2]: { version: 1, truncated: true, dropped, at: Date.now() } })}
` : "";
    for (const row of rows) text8 += `${JSON.stringify(row)}
`;
    const path = receiptsPathOf(sidecarPath);
    atomicBytes(path, text8);
    const identity = fileIdentity(path);
    if (identity) this.rememberReceipts(path, identity.key, { receipts: dedupeReceipts(rows), dropped, skipped: 0, bytes: identity.bytes });
    else this.forgetReceipts(path);
  }
  /** Receipts kept per session; overridable so a test can use a small cap. */
  receiptCap;
  get receiptLimit() {
    return this.receiptCap ?? RECEIPT_CAP;
  }
  /**
   * The per-session cap: keep the newest {@link receiptLimit} receipts, drop the
   * oldest and record the cumulative count in the file's marker. Runs after an
   * append (the parsed file is already cached, so a steady session costs no
   * re-read); returns whether it trimmed.
   */
  trimReceipts(sidecarPath) {
    const load = this.receiptsFor(sidecarPath);
    const cap = this.receiptLimit;
    if (load.receipts.length <= cap) return false;
    const drop = load.receipts.length - cap;
    this.writeReceipts(sidecarPath, load.receipts.slice(drop), load.dropped + drop);
    return true;
  }
  /**
   * Fold one append into the parsed cache, but only when that cache was current
   * right before the write (same identity): otherwise a foreign append would be
   * hidden. A metadata rewrite alone no longer drops this cache.
   */
  noteReceiptAppend(sidecarPath, receipt, previousKey) {
    const path = receiptsPathOf(sidecarPath);
    const kept2 = this.receiptsCache.entries.get(path);
    if (!kept2) return;
    if (previousKey === void 0 || kept2.key !== previousKey) {
      this.forgetReceipts(path);
      return;
    }
    const rows = kept2.load.receipts;
    if (receipt && typeof receipt === "object" && typeof receipt.id === "string") {
      const at = rows.findIndex((row) => row?.id === receipt.id);
      if (at >= 0) rows[at] = receipt;
      else rows.push(receipt);
    } else rows.push(receipt);
    const identity = fileIdentity(path);
    if (identity === void 0) {
      this.forgetReceipts(path);
      return;
    }
    this.receiptsCache.bytes += identity.bytes - kept2.load.bytes;
    kept2.load.bytes = identity.bytes;
    kept2.key = identity.key;
  }
  /**
   * Append one receipt with a single `O_APPEND` write and no fsync: the call
   * already happened and its tagged call-log line can rebuild the receipt, so
   * paying a disk flush per tool call would slow every turn for no recoverable
   * data. A tail left without a newline by a crash gets one first.
   */
  appendReceipt(sidecarPath, receipt) {
    const path = receiptsPathOf(sidecarPath);
    let compacted = false;
    try {
      if (statSync11(path).size > this.receiptBudgetBytes) {
        this.compactReceipts(path);
        compacted = true;
      }
    } catch {
    }
    const fd = openSync5(path, "a+", 384);
    try {
      const size = Number(fstatSync3(fd).size);
      if (size > 0) {
        const last = Buffer.alloc(1);
        readSync5(fd, last, 0, 1, size - 1);
        if (last[0] !== 10) writeSync(fd, "\n");
      }
      writeSync(fd, `${JSON.stringify(receipt)}
`);
    } finally {
      closeSync5(fd);
    }
    return compacted;
  }
  /**
   * Bound one outlier session: keep the newest complete lines up to the byte
   * budget and prepend a marker with the cumulative dropped count. The rewrite
   * is atomic (tmp, fsync, rename), so a crash keeps the old file intact.
   */
  compactReceipts(path) {
    const buffer = readFileSync14(path);
    if (!buffer.byteLength) return;
    let dropped = 0;
    let bodyStart = 0;
    const firstNewline = buffer.indexOf(10);
    if (buffer[0] === 123 && firstNewline > 0) {
      try {
        const first = JSON.parse(buffer.subarray(0, firstNewline).toString("utf8"));
        if (first?.[RECEIPTS_MARKER2]) {
          dropped = Math.max(0, Number(first[RECEIPTS_MARKER2].dropped) || 0);
          bodyStart = firstNewline + 1;
        }
      } catch {
      }
    }
    const keepFrom = Math.max(bodyStart, buffer.byteLength - this.receiptBudgetBytes);
    let cut2 = keepFrom;
    if (cut2 > bodyStart) {
      const newline = buffer.indexOf(10, cut2);
      cut2 = newline < 0 ? buffer.byteLength : newline + 1;
    } else cut2 = bodyStart;
    let lines2 = 0;
    for (let at = bodyStart; at < cut2; at++) if (buffer[at] === 10) lines2++;
    const marker = { [RECEIPTS_MARKER2]: { version: 1, truncated: true, dropped: dropped + lines2, at: Date.now() } };
    atomicBytes(path, Buffer.concat([Buffer.from(`${JSON.stringify(marker)}
`), buffer.subarray(cut2)]));
    this.forgetReceipts(path);
  }
  async updateSidecar(id, fn) {
    const path = await this.sidecarPath(id);
    const owner = this.index.sessions[id];
    const project = owner?.project;
    withFileLock(`${path}.lock`, () => {
      const text8 = existsSync14(path) ? readFileSync14(path, "utf8") : void 0;
      const value = text8 === void 0 ? { version: 1, sessionId: id, ...project ? { project } : {} } : JSON.parse(text8);
      if (!value.version) value.version = 1;
      if (!value.sessionId) value.sessionId = id;
      if (!value.project && project) value.project = project;
      let assigned;
      let assignedFlag = false;
      Object.defineProperty(value, "invocations", {
        enumerable: true,
        configurable: true,
        get: () => assigned !== void 0 ? assigned : this.receiptsFor(path).receipts,
        set: (next) => {
          assignedFlag = true;
          assigned = Array.isArray(next) ? next : [];
        }
      });
      fn(value);
      const descriptor = Object.getOwnPropertyDescriptor(value, "invocations");
      if (!assignedFlag && descriptor && descriptor.get === void 0 && Array.isArray(descriptor.value)) {
        assignedFlag = true;
        assigned = descriptor.value;
      }
      if (assignedFlag) {
        this.writeReceipts(path, assigned);
        this.trimReceipts(path);
      }
      delete value.invocations;
      if (owner) {
        value.projectId = this.projectIdOf(id);
        value.projectIdentity = owner.identity;
      }
      atomicJson(path, value);
      const identity = this.sidecarIdentity(path);
      if (identity) this.rememberSidecar(path, id, identity.key, identity.bytes, value);
      else this.forgetSidecar(path);
    });
  }
  /**
   * Fold one read-only host call into the session's receipt counter instead of
   * writing a receipt: called by `traceInvocation` through the process-wide
   * sink. The metadata counter is bumped under the sidecar lock and the cached
   * read sees it immediately (no TTL). A refusal is
   * recorded separately as a receipt but still moves the counter's last
   * outcome, so the aggregate line stays truthful.
   */
  async aggregateInvocation(invocation) {
    const id = String(invocation?.sessionId ?? "");
    const operation = typeof invocation?.operation === "string" ? invocation.operation : "";
    if (!id || !operation) return;
    const path = await this.sidecarPath(id);
    const owner = this.index.sessions[id];
    const at = Number.isFinite(invocation.at) ? invocation.at : Date.now();
    const outcome2 = invocation.outcome === "refusal" || invocation.outcome === "unknown" ? invocation.outcome : "success";
    withFileLock(`${path}.lock`, () => {
      const text8 = existsSync14(path) ? readFileSync14(path, "utf8") : void 0;
      const meta = text8 === void 0 ? { version: 1, sessionId: id, ...owner ? { project: owner.project } : {} } : JSON.parse(text8);
      if (!meta.version) meta.version = 1;
      if (!meta.project && owner) meta.project = owner.project;
      meta[RECEIPT_META] = foldRead(meta[RECEIPT_META], { operation, at, outcome: outcome2 }, { count: outcome2 === "success", cap: this.receiptLimit });
      if (owner) {
        meta.projectId = this.projectIdOf(id);
        meta.projectIdentity = owner.identity;
      }
      atomicJson(path, meta);
      const identity = this.sidecarIdentity(path);
      if (identity) this.rememberSidecar(path, id, identity.key, identity.bytes, meta);
      else this.forgetSidecar(path);
    });
  }
  async recordInvocation(invocation) {
    const id = String(invocation.sessionId);
    const path = await this.sidecarPath(id);
    const owner = this.index.sessions[id];
    const operation = typeof invocation.operation === "string" ? invocation.operation : "";
    const readOnly = !!operation && readOnlyOperation(operation, Array.isArray(invocation.argv) ? invocation.argv : void 0);
    const observe = readOnly && receiptDisposition(invocation, invocation.origin === "tool" ? "tool" : "host") === "aggregate";
    withFileLock(`${path}.lock`, () => {
      const text8 = existsSync14(path) ? readFileSync14(path, "utf8") : void 0;
      const meta = text8 === void 0 ? { version: 1, sessionId: id, ...owner ? { project: owner.project } : {} } : JSON.parse(text8);
      if (!meta.version) meta.version = 1;
      if (!meta.project && owner) meta.project = owner.project;
      if (owner) {
        meta.projectId = this.projectIdOf(id);
        meta.projectIdentity = owner.identity;
      }
      if (observe) {
        meta[RECEIPT_META] = foldRead(meta[RECEIPT_META], { operation, at: Number.isFinite(invocation.at) ? invocation.at : Date.now(), outcome: "success" }, { cap: this.receiptLimit });
        atomicJson(path, meta);
        const foldedIdentity = this.sidecarIdentity(path);
        if (foldedIdentity) this.rememberSidecar(path, id, foldedIdentity.key, foldedIdentity.bytes, meta);
        else this.forgetSidecar(path);
        return;
      }
      atomicJson(path, meta);
      const receiptKey = fileIdentity(receiptsPathOf(path))?.key;
      const compacted = this.appendReceipt(path, invocation);
      const identity = this.sidecarIdentity(path);
      if (identity) this.rememberSidecar(path, id, identity.key, identity.bytes, meta);
      else this.forgetSidecar(path);
      if (compacted) this.forgetReceipts(receiptsPathOf(path));
      else this.noteReceiptAppend(path, invocation, receiptKey);
      this.trimReceipts(path);
    });
  }
  // ------------------------------------------- an earlier build's projects records
  /** The session folders still holding an earlier build's `projects.json` (the bindings migration reads them once). */
  oldProjectsIds() {
    const home = this.projectHome;
    let names;
    try {
      names = readdirSync4(home);
    } catch {
      return [];
    }
    return names.filter((name5) => SESSION_DIR.test(name5) && existsSync14(join24(home, name5, OLD_PROJECTS_FILE)));
  }
  /** `<state>/sessions/<id>/projects.json` as stored; undefined when missing or unreadable. */
  readOldProjects(id) {
    const path = join24(dirname10(this.sidecarFile(id)), OLD_PROJECTS_FILE);
    try {
      return existsSync14(path) ? JSON.parse(readFileSync14(path, "utf8")) : void 0;
    } catch {
      return void 0;
    }
  }
  /** Remove a migrated `projects.json` (and the lock file beside it). */
  removeOldProjects(id) {
    const path = join24(dirname10(this.sidecarFile(id)), OLD_PROJECTS_FILE);
    rmSync5(path, { force: true });
    rmSync5(`${path}.lock`, { force: true });
  }
};

// src/host/sessions/layout3.ts
import * as jsonl from "@deepseek-ai/dsh-session-persistence-jsonl";
import { copyFileSync, existsSync as existsSync15, mkdirSync as mkdirSync16, readFileSync as readFileSync15 } from "node:fs";
import { dirname as dirname11, join as join25 } from "node:path";
var LAYOUT_3 = 3;
var RECORD_FILES = ["binding.json", "calls.jsonl", "bindings.jsonl"];
function readJsonFile(path) {
  return existsSync15(path) ? JSON.parse(readFileSync15(path, "utf8")) : void 0;
}
function layout2Index(home) {
  const owners = readJsonFile(join25(home, "owners.json")) ?? { version: 1, sessions: {} };
  if (owners?.version !== 1 || !owners.sessions || typeof owners.sessions !== "object") throw new Error("Invalid layout-2 owners.json");
  for (const owner of Object.values(owners.sessions)) assertOwner(owner);
  const deleted = readJsonFile(join25(home, "deleted.json"));
  return { version: 1, sessions: owners.sessions, deleted: deleted?.version === 1 && deleted.sessions && typeof deleted.sessions === "object" ? deleted.sessions : {} };
}
var sameEvents = (a, b) => a.length === b.length && JSON.stringify(a) === JSON.stringify(b);
async function migrateToLayout3(ctx, state) {
  const report = { copied: [], present: [], noLog: [], failed: [], done: false };
  const record = readDshRecord(state);
  if (record && (record.layout ?? 2) >= LAYOUT_3) return { ...report, skipped: true, done: true };
  const home = join25(state, "sessions");
  const stock = ctx.get("sessionPersistence");
  if (!stock || typeof stock.create !== "function") throw new Error("DSH session persistence is not available for the layout migration");
  const old = layout2Index(home);
  const indexPath = join25(home, INDEX_FILE);
  mkdirSync16(home, { recursive: true });
  withFileLock(`${indexPath}.lock`, () => {
    const index = readIndex(indexPath);
    for (const [id, owner] of Object.entries(old.sessions)) index.sessions[id] ??= owner;
    for (const [id, entry] of Object.entries(old.deleted)) if (!index.sessions[id]) index.deleted[id] ??= entry;
    writeJson(indexPath, index);
  });
  const ids = Object.keys(old.sessions);
  const storeRoot = join25(home, "store");
  if (ids.length && existsSync15(storeRoot)) {
    const inner = ctx.isolate("sessionPersistence");
    const fork = inner.plugin(jsonl, { root: storeRoot, compression: "none" });
    await fork.await();
    const source = inner.get("sessionPersistence");
    try {
      const snapshots = /* @__PURE__ */ new Map();
      for (const id of ids) {
        const snapshot = await source.stat(id).catch((error) => {
          report.failed.push({ id, error: `read: ${error?.message ?? error}` });
          return null;
        });
        if (snapshot === null) continue;
        if (!snapshot) {
          report.noLog.push(id);
          continue;
        }
        snapshots.set(id, snapshot);
      }
      const depth = (id, seen = /* @__PURE__ */ new Set()) => {
        const parent = snapshots.get(id)?.header?.parentSession;
        if (!parent || !snapshots.has(String(parent)) || seen.has(id)) return 0;
        seen.add(id);
        return 1 + depth(String(parent), seen);
      };
      const order = [...snapshots.keys()].sort((a, b) => depth(a) - depth(b));
      for (const id of order) {
        try {
          const snapshot = snapshots.get(id);
          const reader = await source.open(id, "read");
          let events, inherited;
          try {
            events = (await reader.read()).events;
            inherited = reader.inheritedEventCount ?? 0;
          } finally {
            await reader.close();
          }
          if (await stock.stat(id)) {
            const existing = await stock.open(id, "read");
            try {
              const same = JSON.stringify(existing.header) === JSON.stringify(snapshot.header) && existing.inheritedEventCount === inherited && sameEvents((await existing.read()).events, events);
              if (!same) throw new Error("DSH already stores a different history under this id; left both in place");
            } finally {
              await existing.close();
            }
            report.present.push(id);
          } else {
            const created = await stock.create(snapshot.header, inherited ? { inheritedEventCount: inherited } : void 0);
            try {
              if (events.length) await created.append(events);
              await created.flush();
            } finally {
              await created.close();
            }
            const verify = await stock.open(id, "read");
            try {
              if (!sameEvents((await verify.read()).events, events)) throw new Error("the copy read back differently");
            } finally {
              await verify.close();
            }
            report.copied.push(id);
          }
          const from = snapshot.location?.path ? join25(dirname11(snapshot.location.path), "layerfs") : void 0;
          const to = join25(home, id);
          for (const name5 of RECORD_FILES) {
            if (!from || !existsSync15(join25(from, name5)) || existsSync15(join25(to, name5))) continue;
            mkdirSync16(to, { recursive: true });
            copyFileSync(join25(from, name5), join25(to, name5));
          }
        } catch (error) {
          report.failed.push({ id, error: String(error?.message ?? error) });
        }
      }
    } finally {
      await fork.dispose();
    }
  }
  if (!report.failed.length) {
    const current = readDshRecord(state);
    if (current) writeJson(dshRecordPath(state), { ...current, layout: LAYOUT_3 });
    report.done = !!current;
  }
  return report;
}

// src/host/sessions/layout4.ts
import * as jsonl2 from "@deepseek-ai/dsh-session-persistence-jsonl";
import { existsSync as existsSync16, mkdirSync as mkdirSync17, readdirSync as readdirSync5, readFileSync as readFileSync16, renameSync as renameSync12, rmSync as rmSync6, unlinkSync as unlinkSync3, writeFileSync as writeFileSync12 } from "node:fs";
import { dirname as dirname12, join as join26 } from "node:path";
var LAYOUT_4 = 4;
var readJson2 = (path) => {
  try {
    return JSON.parse(readFileSync16(path, "utf8"));
  } catch {
    return void 0;
  }
};
function writeState(path, value) {
  mkdirSync17(dirname12(path), { recursive: true });
  const tmp = `${path}.${process.pid}.tmp`;
  writeFileSync12(tmp, `${JSON.stringify(value, null, 2)}
`, { mode: 384 });
  renameSync12(tmp, path);
}
function sessionDirs(home) {
  try {
    return readdirSync5(home, { withFileTypes: true }).filter((entry) => entry.isDirectory() && entry.name !== "store" && entry.name !== "backups").map((entry) => entry.name);
  } catch {
    return [];
  }
}
function pruneEmptyDirs(path, root) {
  let current = path;
  while (current.startsWith(root) && current !== root) {
    try {
      if (readdirSync5(current).length) return;
      rmSync6(current, { recursive: true });
    } catch {
      return;
    }
    current = dirname12(current);
  }
}
async function migrateToLayout4(ctx, state) {
  const report = {
    bindingsRemoved: [],
    mirrorsUpdated: [],
    checkpointsMoved: [],
    checkpointsDropped: [],
    leftoversRemoved: [],
    leftoversKept: [],
    rollbackRemoved: [],
    failed: [],
    done: false
  };
  const record = readDshRecord(state);
  if (record && (record.layout ?? 2) >= LAYOUT_4) return { ...report, skipped: true, done: true };
  if ((record?.layout ?? 2) < 3) return report;
  const stock = ctx.get("sessionPersistence");
  if (!stock || typeof stock.stat !== "function") throw new Error("DSH session persistence is not available for the layout migration");
  const home = join26(state, "sessions");
  const indexPath = join26(home, INDEX_FILE);
  mkdirSync17(home, { recursive: true });
  withFileLock(`${indexPath}.lock`, () => {
    const statePath = join26(home, "state.json");
    const sessionsState = readJson2(statePath);
    for (const id of sessionDirs(home)) {
      const bindings = join26(home, id, "bindings.jsonl");
      if (!existsSync16(bindings)) continue;
      try {
        unlinkSync3(bindings);
        report.bindingsRemoved.push(id);
      } catch (error) {
        report.failed.push({ id, error: `bindings.jsonl: ${error?.message ?? error}` });
      }
    }
    if (sessionsState && typeof sessionsState === "object") {
      for (const [id, mirror] of Object.entries(sessionsState.mirror ?? {})) {
        if (!mirror?.streams || !("bindings" in mirror.streams)) continue;
        delete mirror.streams.bindings;
        report.mirrorsUpdated.push(id);
      }
      for (const [id, checkpoints] of Object.entries(sessionsState.checkpoints ?? {})) {
        const list3 = Array.isArray(checkpoints) ? checkpoints : [];
        const sidecarPath = join26(home, id, "binding.json");
        try {
          if (existsSync16(sidecarPath)) {
            const sidecar = readJson2(sidecarPath) ?? {};
            if (!Array.isArray(sidecar.checkpoints) || sidecar.checkpoints.length === 0) {
              if (list3.length) {
                sidecar.checkpoints = list3;
                writeJson(sidecarPath, sidecar);
                report.checkpointsMoved.push(id);
              }
            }
            delete sessionsState.checkpoints[id];
            report.checkpointsDropped.push(id);
          } else if (!list3.length) {
            delete sessionsState.checkpoints[id];
            report.checkpointsDropped.push(id);
          } else {
            report.failed.push({ id, error: "binding.json is missing; state.json checkpoints were kept" });
          }
        } catch (error) {
          report.failed.push({ id, error: `checkpoints: ${error?.message ?? error}` });
        }
      }
      writeState(statePath, sessionsState);
    }
  });
  const storeRoot = join26(home, "store");
  if (existsSync16(storeRoot)) {
    const inner = ctx.isolate("sessionPersistence");
    const fork = inner.plugin(jsonl2, { root: storeRoot, compression: "none" });
    await fork.await();
    const source = inner.get("sessionPersistence");
    try {
      const snapshots = await source.list().catch((error) => {
        report.failed.push({ error: `layout-2 store list: ${error?.message ?? error}` });
        return [];
      });
      for (const snapshot of snapshots) {
        const id = String(snapshot?.header?.id ?? "");
        if (!id) continue;
        try {
          if (!await stock.stat(id)) {
            report.leftoversKept.push({ id, reason: "DSH session persistence has no log under this id" });
            continue;
          }
          const path = snapshot?.location?.path;
          if (typeof path !== "string" || !path.startsWith(storeRoot)) throw new Error("the old log path is outside sessions/store");
          const dir = dirname12(path);
          rmSync6(dir, { recursive: true, force: true });
          pruneEmptyDirs(dirname12(dir), storeRoot);
          report.leftoversRemoved.push(id);
        } catch (error) {
          report.leftoversKept.push({ id, reason: String(error?.message ?? error) });
        }
      }
    } finally {
      await fork.dispose();
    }
  }
  if (!report.leftoversKept.length && !report.failed.length) {
    if (existsSync16(storeRoot)) {
      rmSync6(storeRoot, { recursive: true, force: true });
      report.rollbackRemoved.push("store");
    }
    for (const name5 of ["owners.json", "deleted.json", "backups"]) {
      const path = join26(home, name5);
      if (!existsSync16(path)) continue;
      try {
        rmSync6(path, { recursive: true, force: true });
        report.rollbackRemoved.push(name5);
      } catch (error) {
        report.failed.push({ error: `${name5}: ${error?.message ?? error}` });
      }
    }
  }
  if (!report.failed.length) {
    const current = readDshRecord(state);
    if (current) writeJson(dshRecordPath(state), { ...current, layout: LAYOUT_4 });
    report.done = !!current;
  }
  return report;
}

// src/host/layerfs/broker.ts
import { spawn as spawn4 } from "node:child_process";
import { createWriteStream, existsSync as existsSync17, mkdirSync as mkdirSync18, readdirSync as readdirSync6, readFileSync as readFileSync17, renameSync as renameSync13, rmSync as rmSync7, watch as watch2, writeFileSync as writeFileSync13 } from "node:fs";
import { join as join27 } from "node:path";
var BROKERED = /* @__PURE__ */ new Set(["sandbox create", "sandbox remove", "workspace mount"]);
var RESERVED = /* @__PURE__ */ new Set(["native", "docker", "host"]);
var option = (args, name5) => {
  const at = args.findIndex((a) => a === `--${name5}` || a.startsWith(`--${name5}=`));
  if (at < 0) return void 0;
  const word3 = args[at];
  return word3.includes("=") ? word3.slice(word3.indexOf("=") + 1) : args[at + 1];
};
var has = (args, name5) => args.some((a) => a === `--${name5}` || a.startsWith(`--${name5}=`));
function brokerCheck(args, session, owned) {
  const call = `${args[0]} ${args[1]}`;
  if (!BROKERED.has(call)) return `${call} is not one of the calls dsh makes for agents`;
  if (call === "sandbox create") {
    const name5 = args[2];
    if (!name5 || name5.startsWith("-")) return "name the Sandbox to create";
    if (name5.startsWith("dsh-") || RESERVED.has(name5)) return `the Sandbox name ${name5} is reserved`;
    return null;
  }
  if (call === "sandbox remove") {
    const name5 = args[2];
    if (!name5 || name5.startsWith("-")) return "name the Sandbox to remove";
    return owned.includes(name5) ? null : `Sandbox ${name5} was not created by this conversation: only Sandboxes it created can be removed`;
  }
  if (!args[2] || args[2].startsWith("-")) return "name the project to mount";
  if (session.project && args[2] !== session.project) return `mount only this conversation's project, ${session.project}`;
  if (has(args, "force")) return "mount without --force: it ends other Workspaces";
  if (has(args, "path")) return "mount without --path: the Workspace goes in its default folder";
  const sandbox = option(args, "sandbox");
  if (sandbox !== void 0) return owned.includes(sandbox) ? null : `mount in a Sandbox this conversation created (or --host), not ${sandbox}`;
  return has(args, "host") ? null : "mount with --sandbox <a Sandbox you created> or --host";
}
var atomic = (path, text8) => {
  writeFileSync13(`${path}.tmp`, text8, { mode: 384 });
  renameSync13(`${path}.tmp`, path);
};
var Broker = class {
  constructor(host) {
    this.host = host;
  }
  host;
  watcher;
  running = /* @__PURE__ */ new Set();
  start() {
    mkdirSync18(this.host.dir, { recursive: true, mode: 448 });
    for (const name5 of readdirSync6(this.host.dir)) if (name5.endsWith(".ready")) this.refuseStale(name5.slice(0, -".ready".length));
    this.watcher = watch2(this.host.dir, (_event, file) => {
      const name5 = String(file ?? "");
      if (name5.endsWith(".ready")) void this.handle(name5.slice(0, -".ready".length));
    });
    this.watcher.on("error", (error) => this.host.warn(`broker watch: ${String(error)}`));
    this.watcher.unref?.();
  }
  stop() {
    this.watcher?.close();
    this.watcher = void 0;
  }
  path(base, ext) {
    return join27(this.host.dir, `${base}.${ext}`);
  }
  owned() {
    try {
      return JSON.parse(readFileSync17(join27(this.host.dir, "owned.json"), "utf8"));
    } catch {
      return {};
    }
  }
  own(owner, name5, add) {
    const all = this.owned();
    const list3 = new Set(all[owner] ?? []);
    if (add) list3.add(name5);
    else list3.delete(name5);
    all[owner] = [...list3];
    if (!all[owner].length) delete all[owner];
    atomic(join27(this.host.dir, "owned.json"), JSON.stringify(all, null, 2));
  }
  answer(base, code, err) {
    try {
      writeFileSync13(this.path(base, "out"), "");
      writeFileSync13(this.path(base, "err"), err);
      atomic(this.path(base, "code"), String(code));
    } catch (error) {
      this.host.warn(`broker answer ${base}: ${String(error)}`);
    }
  }
  refuseStale(base) {
    try {
      writeFileSync13(this.path(base, "taken"), "", { flag: "wx" });
    } catch {
      return;
    }
    this.answer(base, 125, "error: dsh restarted before it ran this call; run it again  (Unavailable)\n");
  }
  async handle(base) {
    if (this.running.has(base) || !existsSync17(this.path(base, "ready"))) return;
    try {
      writeFileSync13(this.path(base, "taken"), "", { flag: "wx" });
    } catch {
      return;
    }
    this.running.add(base);
    try {
      const args = readFileSync17(this.path(base, "args"), "utf8").split("\0");
      if (args.at(-1) === "") args.pop();
      const tag = readFileSync17(this.path(base, "tag"), "utf8").trim();
      const caller = readFileSync17(this.path(base, "caller"), "utf8").trim();
      const id = parseDshCaller(caller)?.sessionId;
      const session = id ? this.host.session(id) : null;
      const target = this.host.target();
      if (!session || !target) return this.answer(base, 125, `error: ${!target ? "no LayerFS CLI is pinned" : "this call names no conversation"}  (Unavailable)
`);
      const why = brokerCheck(args, session, this.owned()[session.owner] ?? []);
      if (why) return this.answer(base, 125, `error: ${why}  (InvalidInput)
`);
      const env = { ...process.env, LAYERFS_ROOT: rootOf(target.home), LAYERFS_LOGS_TAG: tag, LAYERFS_CALLER: caller || "dsh-admin" };
      for (const k of ["LAYERFS_BUNDLE", "LAYERFS_BUILD", "LAYERFS_DAEMON"]) delete env[k];
      env.LAYERFS_AUTHOR = env.LAYERFS_CALLER;
      if (target.cacheHome) env.XDG_CACHE_HOME = target.cacheHome;
      const out = createWriteStream(this.path(base, "out")), err = createWriteStream(this.path(base, "err"));
      const code = await new Promise((resolve6) => {
        const child = spawn4(target.cli, args, { env, stdio: ["ignore", "pipe", "pipe"] });
        child.stdout.pipe(out);
        child.stderr.pipe(err);
        child.on("error", (error) => {
          err.write(`error: ${error.message}  (Failed)
`);
          resolve6(125);
        });
        child.on("close", (c, signal) => resolve6(c ?? (signal ? 128 + 15 : 125)));
      });
      await Promise.all([new Promise((r) => out.end(r)), new Promise((r) => err.end(r))]);
      if (code === 0 && args[0] === "sandbox") this.own(session.owner, args[2], args[1] === "create");
      atomic(this.path(base, "code"), String(code));
    } catch (error) {
      this.answer(base, 125, `error: ${String(error?.message ?? error)}  (Failed)
`);
    } finally {
      this.running.delete(base);
    }
  }
};

// src/shared/project-reference.ts
var KEY = /^[^\s/()[\]\\]+\/[^\s/()[\]\\]+$/u;
function isProjectKey(key) {
  return KEY.test(key);
}
function readableProjectMention(key) {
  return `@${key}`;
}
var MENTION = /@\[((?:\\.|[^\\\]])*)\]\(layerfs-project:([^\s)]*)\)/gu;
function parseProjectMentions(text8) {
  const projects = [];
  const out = text8.replace(MENTION, (match, _label, key) => {
    if (!isProjectKey(key)) return match;
    if (!projects.includes(key)) projects.push(key);
    return readableProjectMention(key);
  });
  return { text: out, projects };
}

// src/host/sessions/project-reference.ts
var PROJECT_REFERENCE_KIND = "layerfs-project-reference";
var MAX_PROJECTS = 8;
var MAX_BRANCHES = 8;
var BRANCH_READ_MS = 4e3;
var SUMMARY_MAX2 = 120;
var PLUMBING = /^dsh\.(?:project|session)\./;
var ENGINES = { sqlite: "SQLite", postgresql: "PostgreSQL" };
function projectLine(p) {
  if (!p.row) return `- \`${p.key}\`: not in this app's LayerFS catalog (removed, on a Store this app does not connect, or misnamed).`;
  const store = p.key.split("/")[0];
  const engine = p.row.kind ? ` (${ENGINES[p.row.kind] ?? p.row.kind})` : "";
  const parts = [`Store \`${p.row.store || store}\`${engine}`];
  if (p.row.machine) parts.push(`machine \`${p.row.machine}\``);
  let line = `- \`${p.key}\`: ${parts.join(", ")}`;
  if (p.row.catalogState === "unavailable" || p.row.catalogState === "identity-mismatch") line += "; its Store is not reachable now";
  const branches = (p.branches ?? []).filter((b) => !PLUMBING.test(b));
  if (branches.length) {
    const sorted = [...branches].sort((a, b) => a === "main" ? -1 : b === "main" ? 1 : 0);
    const shown = sorted.slice(0, MAX_BRANCHES).map((b) => `\`${b}\``).join(", ");
    line += `; Branches: ${shown}${sorted.length > MAX_BRANCHES ? ` (+${sorted.length - MAX_BRANCHES} more)` : ""}`;
  }
  return `${line}.`;
}
function renderProjectContext(projects, more = 0) {
  return [
    "## LayerFS project reference",
    `The person referenced ${projects.length + more === 1 ? "this LayerFS project" : "these LayerFS projects"} in the message above. A reference binds nothing: a project joins this conversation only when your own \`"$DSH_LAYERFS_CLI"\` calls use it.`,
    "",
    ...projects.map(projectLine),
    ...more > 0 ? [`- and ${more} more referenced project${more === 1 ? "" : "s"}, named in the message.`] : [],
    "",
    'Work in a project with `"$DSH_LAYERFS_CLI"` in bash (or `$DSH_LAYERFS_SDK`), never a bare `layerfs`; read LayerFS\'s skill `develop-in-layerfs` first (its `references/cli.md` lists the calls).'
  ].join("\n");
}
function projectSummary(keys) {
  const text8 = `${keys.length === 1 ? "LayerFS project" : "LayerFS projects"} ${keys.join(", ")}`;
  return text8.length <= SUMMARY_MAX2 ? text8 : `${text8.slice(0, SUMMARY_MAX2 - 1)}\u2026`;
}
async function within(promise, ms) {
  let timer;
  try {
    return await Promise.race([promise.catch(() => null), new Promise((resolve6) => {
      timer = setTimeout(() => resolve6(null), ms);
    })]);
  } finally {
    clearTimeout(timer);
  }
}
async function expandProjectReferences(messages, deps, signal) {
  if (!messages.some(hasMention)) return [...messages];
  const kit = await deps.kit();
  let catalog = null;
  const rows = () => catalog ??= deps.catalog().catch(() => []);
  const out = [];
  for (const message of messages) {
    if (!hasMention(message)) {
      out.push(message);
      continue;
    }
    const keys = [];
    const content = message.content.map((block) => {
      if (block?.type !== "text") return block;
      const parsed = parseProjectMentions(block.text);
      for (const key of parsed.projects) if (!keys.includes(key)) keys.push(key);
      return { ...block, text: parsed.text };
    });
    if (!keys.length) {
      out.push(message);
      continue;
    }
    signal?.throwIfAborted();
    const listed = await rows();
    const described = keys.slice(0, MAX_PROJECTS);
    const projects = await Promise.all(described.map(async (key) => {
      const row = listed.find((r) => r.key === key && r.catalogState !== "removed");
      if (!row) return { key };
      const branches = await within(deps.branches(key, signal), BRANCH_READ_MS);
      return { key, row, branches };
    }));
    signal?.throwIfAborted();
    out.push(kit.freezeMessage({ ...message, content }));
    out.push(kit.createUserMessage({
      source: { kind: PROJECT_REFERENCE_KIND, form: "notice", summary: projectSummary(keys), projects: keys },
      content: [{ type: "text", text: renderProjectContext(projects, keys.length - described.length) }]
    }));
  }
  return out;
}
function hasMention(message) {
  return message?.source?.kind === "user" && Array.isArray(message.content) && message.content.some((block) => block?.type === "text" && typeof block.text === "string" && block.text.includes("](layerfs-project:"));
}
function registerProjectReference(ctx, deps) {
  const log = ctx.logger("layerfs");
  ctx.on("agent/pre-step", async ({ signal }, next) => {
    const decision = await next();
    if (decision?.kind !== "enter") return decision;
    try {
      return { ...decision, messages: await expandProjectReferences(decision.messages, deps, signal) };
    } catch (error) {
      if (signal?.aborted) throw error;
      log.warn("project reference: %s", error?.message ?? error);
      return decision;
    }
  });
}

// src/host/sessions/index.ts
var LAYERFS_NOTE = [
  "## LayerFS",
  'Projects named `<store>/<project>` live in LayerFS, not in this folder. Run LayerFS as `"$DSH_LAYERFS_CLI"` in bash (or import `$DSH_LAYERFS_SDK`), never a bare `layerfs`, and keep `DSH_LAYERFS_CALLER` and `DSH_LAYERFS_TAG` as they are: those calls are what bind a project to this conversation.',
  "Before working in a LayerFS project, read LayerFS's skill `develop-in-layerfs` (its `references/cli.md` lists the calls): edit with `file` calls and run commands with `workspace exec` in a Sandbox; this folder and your own tools are for notes and throwaway output."
].join("\n");
var STORED_LOGS = 16;
var name3 = "dsh-layerfs-sessions";
var inject3 = ["layerfs", "layerfsRemote"];
var need = (args, key) => {
  const v = args?.[key];
  if (typeof v !== "string" || !v) throw new CliError("InvalidInput", `${key} is required`);
  return v;
};
var AVAILABILITY_POLL_MS = 6e4;
var RECEIPTS_PAGE_MAX = 1e3;
var RECENT_FACT_MS = 1e4;
var RECENT_FACTS_MAX = 4096;
function sidecarIdentity(path) {
  try {
    const s = statSync12(join28(dirname13(path), "layerfs", "binding.json"), { bigint: true });
    return `${s.dev}:${s.ino}:${s.size}:${s.mtimeNs}:${s.ctimeNs}`;
  } catch {
    return void 0;
  }
}
function callLogMark(home) {
  try {
    const s = statSync12(join28(home, "trace", "calls.jsonl"));
    return `${s.ino}:${s.size}:${s.mtimeMs}`;
  } catch {
    return "";
  }
}
var turnOf = (session) => {
  const events = session?.snapshotEvents(0) ?? [];
  for (let i = events.length - 1; i >= 0; i--) if (events[i].type === "turn/start") return Number(events[i].data?.turn);
  return void 0;
};
function apply3(ctx) {
  ctx.plugin({
    name: "dsh-layerfs-records",
    inject: ["layerfs", "sessionPersistence"],
    async apply(ctx2) {
      const log = ctx2.logger("layerfs");
      try {
        const report = await migrateToLayout3(ctx2, ctx2.layerfs.state);
        if (!report.skipped) {
          log.info("layout 3: %d conversation logs copied into DSH, %d already there, %d drafts without a log", report.copied.length, report.present.length, report.noLog.length);
          for (const failure of report.failed) log.warn("layout 3: session %s not migrated: %s", failure.id, failure.error);
          if (!report.done) log.warn("layout 3: %d sessions failed; the layout stays 2 and the migration runs again on the next start", report.failed.length);
        }
      } catch (error) {
        log.warn("layout 3 migration did not run: %s", error?.message ?? error);
      }
      try {
        const report = await migrateToLayout4(ctx2, ctx2.layerfs.state);
        if (!report.skipped) {
          log.info("layout 4: %d binding-event files removed, %d checkpoint lists moved, %d layout-2 logs removed, %d kept", report.bindingsRemoved.length, report.checkpointsMoved.length, report.leftoversRemoved.length, report.leftoversKept.length);
          for (const kept2 of report.leftoversKept) log.warn("layout 4: layout-2 session %s kept: %s", kept2.id, kept2.reason);
          for (const failure of report.failed) log.warn("layout 4: %snot migrated: %s", failure.id ? `session ${failure.id} ` : "", failure.error);
          if (!report.done) log.warn("layout 4: the migration did not complete; it runs again on the next start");
        }
      } catch (error) {
        log.warn("layout 4 migration did not run: %s", error?.message ?? error);
      }
      ctx2.plugin(LayerfsRecords);
    }
  });
  ctx.plugin(LayerfsSessions);
  ctx.inject(["layerfsSessions", "layerfsRecords", "layerfs", "layerfsRemote", "workspaceRegistry"], (ctx2) => {
    const sessions = ctx2.layerfsSessions;
    const sessionRecords = new SessionRecords(ctx2);
    void sessions.ready();
    const record = async (invocation) => {
      const records = sessionRecords;
      if (!records.supports("recordInvocation")) throw new Error("Project session records are not available to record the invocation");
      await records.recordInvocation(invocation);
      ctx2.layerfs.emit("layerfs-operation", { sessionId: invocation.sessionId });
    };
    const aggregate = async (invocation) => {
      await sessionRecords.aggregateInvocation(invocation);
    };
    const turnCalls = /* @__PURE__ */ new Map();
    const collect = async (sessionId, calls, force = false) => {
      if (!calls.length) return;
      if (!force && calls.every((c) => c.mark && c.mark === callLogMark(ctx2.layerfs.home))) return;
      const since = Math.min(...calls.map((c) => c.since)) - 1e3;
      const prefixes = [...new Set(calls.map((c) => c.identity.toolCallId).filter((id) => typeof id === "string" && !!id))];
      if (!prefixes.length) return;
      const lines2 = [...new Map((await Promise.all(prefixes.map((prefix) => callsSince(ctx2.layerfs, `${prefix}:`, since)))).flat().map((line) => [`${line.at}|${line.tag ?? ""}|${line.argv.join("\0")}`, line])).values()];
      if (!lines2.length) return;
      const sidecar = await sessionRecords.readSidecar(sessionId).catch(() => void 0);
      const known3 = new Set((sidecar?.invocations ?? []).map((i) => i?.id));
      for (const line of [...lines2].reverse()) {
        const receiptId = receiptOfTag(line.tag);
        if (!receiptId || parseDshCaller(line.caller)?.sessionId !== sessionId || known3.has(receiptId)) continue;
        const step = stepOfTag(line.tag);
        const call = calls.find((c) => c.identity.toolCallId === step && line.at >= c.since - 1e3);
        if (!call) continue;
        known3.add(receiptId);
        const exit = line.argv[0] === "workspace" && line.argv[1] === "exec" && line.tag ? exitOfOutput(readOutput(ctx2.layerfs.outputs, line.tag), line.outcome === "ok") : void 0;
        const fastForward = line.argv[0] === "branch" && line.argv[1] === "merge" && normalizeKind(line.kind ?? "") === "merged" && line.tag ? fastForwardOfOutput(readOutput(ctx2.layerfs.outputs, line.tag)) : void 0;
        const receipt = receiptFromLine(line, call.identity, receiptId, exit, fastForward);
        await record(receipt);
        await sessions.noteCall(receipt).catch((e) => ctx2.logger("layerfs").warn("bind by use: %s", String(e)));
      }
    };
    const settle2 = async (sessionId) => {
      const calls = turnCalls.get(sessionId) ?? [];
      turnCalls.delete(sessionId);
      await collect(sessionId, calls, true).catch((e) => ctx2.logger("layerfs").warn("collect invocations: %s", String(e)));
    };
    ctx2.on("tools/execute", async (execution, next) => {
      const agent = execution.agent;
      if (!agent) return next();
      const id = String(agent.id);
      const root = sessions.rootOf(id);
      const identity = { origin: "tool", sessionId: id, project: "", turn: turnOf(agent.session), toolCallId: execution.callId, caller: callerFor(id, root) };
      const call = { identity, since: Date.now(), mark: callLogMark(ctx2.layerfs.home) };
      const calls = turnCalls.get(id) ?? [];
      calls.push(call);
      turnCalls.set(id, calls);
      try {
        return await withTraceContext({ ...identity, record, aggregate, onError: (e) => ctx2.logger("layerfs").warn("record invocation: %s", String(e)) }, next);
      } finally {
        await collect(id, [call]).catch((e) => ctx2.logger("layerfs").warn("collect invocations: %s", String(e)));
      }
    });
    const store = new SessionStore(ctx2, sessions);
    sessions.store = store;
    ctx2.effect(() => () => {
      store.dispose();
      if (sessions.store === store) sessions.store = void 0;
    }, "dsh-layerfs: session store");
    ctx2.effect(() => {
      const timer = setTimeout(() => {
        void store.syncAll().then(async () => {
          const legacy = [...Object.keys(sessions.state.read().sessions), ...sessionRecords.ownedSessionIds()];
          const back = await sessions.unhide(legacy);
          if (back.length) ctx2.logger("layerfs").info("%d project sessions listed in their workspaces again", back.length);
        }).catch((e) => ctx2.logger("layerfs").warn("session recovery: %s", String(e)));
      }, 1500);
      return () => clearTimeout(timer);
    }, "dsh-layerfs: session store sync");
    ctx2.effect(() => {
      const timer = setInterval(() => {
        if (sessions.watchesAvailability()) void sessions.refreshAvailability().catch((e) => ctx2.logger("layerfs").warn("availability: %s", String(e?.message ?? e)));
      }, AVAILABILITY_POLL_MS);
      const off = ctx2.layerfs.changes.on((change) => {
        if (touches(change, ["store", "machine"]) && sessions.watchesAvailability()) void sessions.refreshAvailability().catch((e) => ctx2.logger("layerfs").warn("availability: %s", String(e?.message ?? e)));
      });
      return () => {
        clearInterval(timer);
        off();
        sessions.disposeEvents();
      };
    }, "dsh-layerfs: store availability");
    ctx2.effect(() => ctx2.layerfs.changes.on((change) => {
      if (touches(change, ["branch", "project"])) sessionRecords.catalog?.changed(change.unknown ? null : change.projects);
      if (touches(change, ["project", "store"])) sessionRecords.catalog?.forgetLive();
    }), "dsh-layerfs: catalog follows LayerFS changes");
    ctx2.effect(() => {
      const broker = new Broker({
        dir: ctx2.layerfs.brokerDir,
        target: () => ctx2.layerfs.brokerTarget(),
        // Any session: what it creates belongs to its root, and it may mount any project it names.
        session: (id) => id ? { owner: sessions.rootOf(id) } : null,
        warn: (message) => ctx2.logger("layerfs").warn(message)
      });
      try {
        broker.start();
      } catch (error) {
        ctx2.logger("layerfs").warn("broker: %s", String(error));
      }
      return () => broker.stop();
    }, "dsh-layerfs: host broker");
    ctx2.on("agent/created", async ({ agent }) => {
      const header = agent?.session?.header;
      if (header?.origin === "subagent" && typeof header.parentSession === "string" && header.parentSession) sessions.noteParent(String(agent.id), header.parentSession);
      else if (header?.isSeeded) await sessions.adoptFork(agent).catch((e) => ctx2.logger("layerfs").warn("fork %s: %s", String(agent.id), String(e?.message ?? e)));
      return void 0;
    });
    ctx2.on("agent/turn-stopping", async ({ agent, turn }) => {
      const id = String(agent.id);
      await settle2(id);
      if (ctx2.layerfs.checkpoints === "off") return;
      if (agent?.session?.header?.origin === "subagent" || sessions.rootOf(id) !== id) return;
      await sessions.lane(id, () => sessions.checkpointTurn(id, Number(turn))).catch((e) => ctx2.logger("layerfs").warn("checkpoint %s: %s", id, String(e?.message ?? e)));
    });
    ctx2.on("session/event", (session, event) => {
      const id = String(session.id);
      if (event?.type !== "turn/end") return;
      sessions.markTurnEnd(id, Number(event.data?.turn), Number(event.seq));
      store.schedule(id);
    });
    ctx2.on("agent/disposed", ({ agent }) => {
      const id = String(agent.id);
      void settle2(id);
      store.schedule(id, 0);
    });
    ctx2.inject(["shellEnv"], (scope) => {
      const dispose = scope.shellEnv.register({
        name: "layerfs",
        variables: {
          DSH_LAYERFS_CLI: { description: "The LayerFS CLI bound to this app's LayerFS home. Run LayerFS as \"$DSH_LAYERFS_CLI\" (or import $DSH_LAYERFS_SDK), never a bare `layerfs`. How to work in LayerFS: LayerFS's skill `develop-in-layerfs` (its `references/cli.md` for the calls)" },
          DSH_LAYERFS_SDK: { description: 'File URL of the LayerFS Node SDK (`@layerfs/node`), bound to this app\'s LayerFS home: `const { default: layerfs } = await import(process.env.DSH_LAYERFS_SDK)`. Use it or "$DSH_LAYERFS_CLI", never a bare `layerfs`' },
          DSH_LAYERFS_CALLER: { description: "The caller LayerFS records for this conversation's calls; keep it unchanged" },
          DSH_LAYERFS_TAG: { description: "The tool call id LayerFS calls use as their log-tag step; keep it unchanged" }
        },
        resolve: (execution) => {
          const agent = execution?.agent;
          if (!agent) return {};
          const id = String(agent.id);
          const cli = ctx2.layerfs.agentCli();
          if (!cli) return {};
          const sdk = ctx2.layerfs.agentSdk();
          const step = typeof execution.callId === "string" && execution.callId && Buffer.byteLength(execution.callId, "utf8") <= 128 ? execution.callId : void 0;
          return {
            DSH_LAYERFS_CLI: cli,
            ...sdk ? { DSH_LAYERFS_SDK: pathToFileURL2(sdk).href } : {},
            DSH_LAYERFS_CALLER: callerFor(id, sessions.rootOf(id)),
            ...step ? { DSH_LAYERFS_TAG: step } : {}
          };
        }
      });
      ctx2.effect(() => () => dispose(), "dsh-layerfs: shell env");
    });
    ctx2.inject(["systemPrompt"], (scope) => {
      const sp = scope.systemPrompt;
      sp.context({
        name: "layerfs:cli",
        order: sp.getContextOrder("WORKING_DIRECTORY"),
        interpolate: false,
        text: () => ctx2.layerfs.agentCli() ? LAYERFS_NOTE : ""
      });
      sp.context({
        name: "layerfs:workspaces",
        order: sp.getContextOrder("WORKING_DIRECTORY"),
        interpolate: false,
        text: (assembly) => {
          const id = assembly?.agent?.id;
          if (!id || !ctx2.layerfs.agentCli() || sessions.rootOf(String(id)) !== String(id)) return "";
          return ownWorkspacesNote(ownWorkspaces.rows(String(id)));
        }
      });
    });
    const ownWorkspaces = new OwnWorkspaces((caller) => pages((p) => ctx2.layerfs.lfs.workspace.list({ detail: true, by: caller, ...p })));
    ctx2.effect(() => ctx2.layerfs.changes.on((change) => {
      if (hasCall(change, ["workspace.mount", "workspace.unmount"])) ownWorkspaces.stale();
    }), "dsh-layerfs: own Workspaces");
    ctx2.on("agent/pre-step", async ({ agent }, next) => {
      const id = agent?.id != null ? String(agent.id) : "";
      if (id && ctx2.layerfs.agentCli() && sessions.rootOf(id) === id) await ownWorkspaces.warm(id, callerFor(id, id));
      return next();
    });
    registerProjectReference(ctx2, {
      catalog: () => sessionRecords.catalogProjects(),
      branches: async (key) => ((await ctx2.layerfs.lfs.branch.list(key, { limit: 100 }))?.items ?? []).map((b) => String(b.branch ?? b.name)),
      kit: () => import("@deepseek-ai/dsh-llm")
    });
    const storedLogs = /* @__PURE__ */ new Map();
    const titles = /* @__PURE__ */ new Map();
    const loadedSessionEvents = (id) => {
      try {
        const events = ctx2.get("sessions")?.get?.(id)?.snapshotEvents?.(0);
        if (Array.isArray(events)) return events;
      } catch {
      }
      return void 0;
    };
    const logFile = async (id) => {
      const persistence = localPersistence(ctx2);
      const snapshot = await Promise.resolve(persistence?.stat?.(id)).catch(() => void 0);
      const path = snapshot?.location?.path;
      return path ? tailFile(path) : void 0;
    };
    const readTrajectory = trajectoryReader();
    const tailPages = tailPageReader();
    const recentFacts = /* @__PURE__ */ new Map();
    const sessionEvents = async (id) => {
      const loaded = loadedSessionEvents(id);
      if (loaded) return loaded;
      try {
        const persistence = localPersistence(ctx2);
        const snapshot = await persistence?.stat(id);
        if (!snapshot) return void 0;
        const path = snapshot.location?.path;
        const info2 = path && existsSync18(path) ? statSync12(path) : void 0;
        const key = info2 ? `${info2.size}:${info2.mtimeMs}` : "";
        const kept2 = storedLogs.get(id);
        if (key && kept2?.key === key) return kept2.events;
        const reader = await persistence.open(id, "read");
        let read;
        try {
          read = (await reader.read()).events;
        } finally {
          await reader.close();
        }
        if (!Array.isArray(read)) return void 0;
        if (key) {
          storedLogs.delete(id);
          storedLogs.set(id, { key, events: read });
          while (storedLogs.size > STORED_LOGS) storedLogs.delete(storedLogs.keys().next().value);
        }
        return read;
      } catch {
        return void 0;
      }
    };
    const trajectoryInput = async (id, options = {}) => {
      const records = sessionRecords;
      const sidecar = await records.readSidecar(id, { cached: true }).catch(() => void 0);
      const bound = await sessions.defaultProject(id, { cached: true });
      const local = sessions.checkpoints(id);
      let events;
      let window;
      let invocations;
      if (!options.whole && !loadedSessionEvents(id)) {
        const file = await logFile(id);
        const receiptsPath = file ? await records.receiptsPath(id) : void 0;
        const receiptsFile = receiptsPath ? tailFile(receiptsPath) : void 0;
        if (file && mayReadTail(file.size, { loaded: false, splitReceipts: receiptsFile !== void 0 })) {
          const page = tailPages(id, {
            logPath: file.path,
            logKey: file.key,
            logSize: file.size,
            ...receiptsFile ? { receiptsPath: receiptsFile.path, receiptsKey: receiptsFile.key, receiptsSize: receiptsFile.size } : {}
          });
          if (page) {
            window = page.window;
            events = page.events;
            invocations = withReceiptMeta(page.invocations, sidecar?.[RECEIPT_META]);
          }
        }
      }
      if (!events) {
        events = await sessionEvents(id);
        invocations = Array.isArray(sidecar?.invocations) ? sidecar.invocations : [];
      }
      const source = sessions.forkSourceOf(id);
      if (source && events?.length) {
        const parent = await records.readSidecar(source, { cached: true }).catch(() => void 0);
        const inherited = inheritedReceipts(events, parent?.invocations);
        if (inherited.length) invocations = withReceiptMeta([...inherited, ...invocations ?? []], sidecar?.[RECEIPT_META]);
      }
      return {
        sessionId: id,
        project: bound?.project ?? null,
        branch: bound?.branch ?? null,
        ...events ? { events } : {},
        ...window ? { window } : {},
        invocations: invocations ?? [],
        checkpoints: local.length ? local : Array.isArray(sidecar?.checkpoints) ? sidecar.checkpoints : []
      };
    };
    const publishSession = (sessionId, agent) => {
      const sessionsService = ctx2.get("sessions");
      const session = agent?.session ?? sessionsService?.get?.(sessionId);
      const controller = ctx2.get("sessionController");
      let summary;
      try {
        summary = session && controller?.listState?.summaryFor?.(session);
      } catch (error) {
        ctx2.logger("layerfs").warn("session %s: could not build its catalog summary: %s", sessionId, String(error?.message ?? error));
      }
      summary ??= {
        sessionId,
        updatedAt: Number(session?.header?.createdAt ?? Date.now()),
        agentAvailable: !!agent,
        running: String(agent?.status ?? "") === "running",
        blank: false
      };
      try {
        ctx2.emit("api-session/added", summary);
      } catch (error) {
        ctx2.logger("layerfs").warn("session %s: could not announce it to clients: %s", sessionId, String(error?.message ?? error));
      }
      return summary;
    };
    ctx2.layerfsRemote.operate(ctx2, {
      // a page's read: answered from what was read since the last change (cli.ts PAGE_KEEP_MS)
      "projects.catalog": () => pageRead(async () => ({ rows: await sessionRecords.catalogProjects() })),
      // Projects with sessions on this DSH, newest activity first (docs/specs/layerfs-workspaces.md §4).
      // Local records only: no LayerFS call, so listing never resolves or claims a project.
      "projects.recent": async () => {
        const records = sessionRecords;
        const persistence = localPersistence(ctx2);
        const state = sessions.state.read();
        const rows = /* @__PURE__ */ new Map();
        const add = (id, project, at, created = at, recorded = records.projectIdOf(id)) => {
          if (!project) return;
          const projectId = recorded || void 0;
          const key = projectId ?? project;
          const row = rows.get(key) ?? { project, ...projectId ? { projectId } : {}, lastActivity: 0, newestSession: 0, sessionIds: [] };
          if (!row.sessionIds.includes(id)) row.sessionIds.push(id);
          row.lastActivity = Math.max(row.lastActivity, at || 0);
          row.newestSession = Math.max(row.newestSession, created || 0);
          rows.set(key, row);
        };
        const factsOf = async (id, hinted) => {
          const snap = await persistence?.stat(id).catch(() => void 0);
          if (!snap || snap.header?.origin === "subagent") {
            recentFacts.delete(id);
            return void 0;
          }
          const project = hinted ?? records.ownerOf(id)?.project;
          if (!project) {
            recentFacts.delete(id);
            return void 0;
          }
          const projectId = records.projectIdOf(id);
          const path = snap.location?.path;
          const sidecar = path ? sidecarIdentity(path) : void 0;
          const createdAt = Number(snap.header?.createdAt ?? 0);
          const stat = typeof snap.revision === "string" && snap.revision ? snap.revision : `${snap.sizeBytes ?? ""}:${createdAt}`;
          const key = `${stat}|${sidecar ?? ""}|${projectId ?? ""}|${project}|${createdAt}`;
          const kept2 = recentFacts.get(id);
          if (kept2 && kept2.key === key && Date.now() - kept2.at < RECENT_FACT_MS) return kept2;
          const value = await records.readSidecar(id, { cached: true, snapshot: snap }).catch(() => void 0);
          if (value?.bindingKind === "shared") {
            recentFacts.delete(id);
            return void 0;
          }
          const fact = { key, project, ...projectId ? { projectId } : {}, lastActivity: createdAt, created: createdAt, at: Date.now() };
          if (path && sidecar) {
            recentFacts.delete(id);
            recentFacts.set(id, fact);
            while (recentFacts.size > RECENT_FACTS_MAX) recentFacts.delete(recentFacts.keys().next().value);
          } else recentFacts.delete(id);
          return fact;
        };
        const seen = /* @__PURE__ */ new Set();
        for (const b of Object.values(state.sessions)) {
          if (b.kind === "shared" || !b.project) continue;
          seen.add(b.sessionId);
          add(b.sessionId, b.project, b.updatedAt ?? b.createdAt, b.createdAt);
        }
        await sessions.ready();
        for (const row of sessions.table.rows()) {
          if (seen.has(row.session) || row.removed) continue;
          const at = Date.parse(row.last) || 0;
          add(row.session, row.project, at, at, "");
        }
        for (const row of sessions.table.rows()) seen.add(row.session);
        for (const id of records.ownedSessionIds() ?? []) {
          if (seen.has(id)) continue;
          const fact = await factsOf(id, records.ownerOf(id)?.project);
          if (fact) add(id, fact.project, fact.lastActivity, fact.created, fact.projectId);
        }
        return { projects: [...rows.values()].sort((a, b) => b.lastActivity - a.lastActivity) };
      },
      "sessions.prepareScratch": async (args) => {
        const out = await sessions.ensureScratchWorkspace();
        return { ...out, ...args?.navigate === false ? {} : { navigate: { workspaceId: out.workspaceId } } };
      },
      // a page's read: answered from what was read since the last change (cli.ts PAGE_KEEP_MS)
      "sessions.list": (args) => pageRead(async () => {
        const project = need(args, "project");
        const projectId = typeof args?.projectId === "string" ? args.projectId : void 0;
        const records = sessionRecords;
        let liveId = projectId;
        let identityError;
        if (projectId && !args?.localOnly) {
          liveId = await records.catalog.assert(project, projectId).then((row) => row.projectId, (error) => {
            identityError = error;
            return projectId;
          });
        }
        const unclaimed = !!liveId?.startsWith(UNCLAIMED);
        const belongs = (id) => !liveId || (unclaimed ? !records.projectIdOf(id) : records.projectIdOf(id) === liveId);
        const state = sessions.state.read();
        const persistence = localPersistence(ctx2);
        const rows = /* @__PURE__ */ new Map();
        const debug = args?.debug === true ? { t0: performance.now(), phases: {} } : void 0;
        const mark = (name5) => {
          if (debug) debug.phases[name5] = +(performance.now() - debug.t0).toFixed(1);
        };
        const add = (name5, ms) => {
          if (debug) debug.phases[name5] = +((debug.phases[name5] ?? 0) + ms).toFixed(1);
        };
        const snapshots = /* @__PURE__ */ new Map();
        const statted = /* @__PURE__ */ new Set();
        const localIds = /* @__PURE__ */ new Set();
        const snapshotOf = (id) => {
          let snapshot = snapshots.get(id);
          if (!snapshot) {
            snapshot = Promise.resolve(persistence?.stat(id, { restore: false }));
            snapshots.set(id, snapshot);
            statted.add(id);
            void snapshot.then((snap) => {
              if (snap) localIds.add(id);
            }, () => {
            });
          }
          return snapshot;
        };
        const knownLocal = (id) => statted.has(id) ? localIds.has(id) : void 0;
        const sidecars = /* @__PURE__ */ new Map();
        const sidecarOf = (id) => {
          let sidecar = sidecars.get(id);
          if (!sidecar) {
            sidecar = snapshotOf(id).then((snap) => records.readSidecar(id, { snapshot: snap, cached: true }));
            sidecars.set(id, sidecar);
          }
          return sidecar;
        };
        const liveTitle = (id) => {
          const live = ctx2.get("sessions")?.get?.(id);
          if (!live) return null;
          const seq = typeof live.seq === "number" ? live.seq : -1;
          const kept2 = titles.get(id);
          if (kept2 && kept2.seq === seq) return kept2.title;
          const tSnap = performance.now();
          const events = live.snapshotEvents?.(0) ?? [];
          add("title.snapshot", performance.now() - tSnap);
          const tScan = performance.now();
          let title = null;
          for (let i = events.length - 1; i >= 0; i--) {
            const event = events[i];
            if (event?.type === "session/title" && typeof event.data?.title === "string") {
              title = realSessionTitle(event.data.title);
              break;
            }
          }
          add("title.scan", performance.now() - tScan);
          titles.set(id, { seq, title });
          while (titles.size > 1024) titles.delete(titles.keys().next().value);
          return title;
        };
        const titleOf = async (id, sidecar) => {
          const live = liveTitle(id);
          if (typeof live === "string") return live;
          const value = sidecar !== void 0 ? sidecar : await sidecarOf(id).catch(() => void 0);
          return realSessionTitle(value?.title);
        };
        const timed = async (name5, run) => {
          if (!debug) return await run();
          const t = performance.now();
          try {
            return await run();
          } finally {
            add(name5, performance.now() - t);
          }
        };
        for (const b of Object.values(state.sessions)) {
          if (b.project !== project || b.kind === "shared" || !belongs(b.sessionId)) continue;
          const snap = await timed("stat", () => snapshotOf(b.sessionId).catch(() => void 0));
          rows.set(b.sessionId, {
            sessionId: b.sessionId,
            title: snap ? await timed("title", () => titleOf(b.sessionId)) : null,
            branch: b.branch ?? null,
            state: b.state,
            local: !!snap,
            executionState: b.executionState ?? (b.state === "bound" ? "active" : "inactive"),
            error: b.error ?? null,
            failure: b.failure ?? null,
            checkpoints: sessions.checkpoints(b.sessionId).filter((c) => c.commit && c.changed > 0).length,
            updatedAt: b.updatedAt,
            stored: !!state.mirror[b.sessionId] && !state.mirror[b.sessionId].error
          });
        }
        for (const entry of await timed("bindings", () => sessions.sessionsOf(project, { cached: !!args?.localOnly }))) {
          const id = entry.session;
          if (rows.has(id)) continue;
          const snap = await timed("stat", () => snapshotOf(id).catch(() => void 0));
          if (!snap || snap.header?.origin === "subagent") continue;
          rows.set(id, {
            sessionId: id,
            title: await timed("title", () => titleOf(id)),
            branch: entry.branch,
            state: "bound",
            local: true,
            executionState: "active",
            checkpoints: sessions.checkpoints(id).filter((c) => c.commit && c.changed > 0).length,
            updatedAt: Date.parse(entry.last) || snap.header.createdAt,
            stored: false
          });
        }
        for (const id of records.ownedSessionIds(project, unclaimed ? void 0 : liveId) ?? []) {
          if (rows.has(id) || !belongs(id)) continue;
          const snap = await timed("stat", () => snapshotOf(id));
          if (!snap || snap.header.origin === "subagent") continue;
          const sidecar = await timed("sidecar", () => sidecarOf(id));
          if (sidecar?.bindingKind === "shared") continue;
          rows.set(id, {
            sessionId: id,
            title: await timed("title", () => titleOf(id, sidecar)),
            state: "local",
            local: true,
            checkpoints: (sidecar?.checkpoints ?? []).filter((c) => c.commit && c.changed > 0).length,
            updatedAt: snap.header.createdAt,
            stored: !!sidecar?.archive && !sidecar.archive.error
          });
        }
        mark("owned");
        mark("pending");
        let discoveryError = null;
        const discover2 = async () => {
          if (identityError) throw identityError;
          return store.discover(project, { identity: liveId, local: knownLocal });
        };
        const discovered = args?.localOnly ? [] : await discover2().catch((error) => {
          discoveryError = { code: error?.code ?? "Unavailable", message: String(error?.message ?? error) };
          return [];
        });
        for (const s of discovered) {
          if (s.shared) continue;
          if (liveId && s.projectId && s.projectId !== liveId) {
            discoveryError = { code: "BindingRequired", message: "This restored copy contains conversations owned by another project identity. The original histories remain separate." };
            continue;
          }
          const row = rows.get(s.sessionId);
          rows.set(s.sessionId, {
            ...row ?? { sessionId: s.sessionId, branch: s.codeBranch, state: "stored", local: s.local, checkpoints: s.checkpoints, updatedAt: s.updatedAt },
            title: s.title,
            stored: true
          });
        }
        mark("discover");
        const archived = new Set(ctx2.workspaceRegistry?.archivedSessionIds ?? []);
        const listed = [...rows.values()].filter((r) => !archived.has(r.sessionId)).sort((a, b) => (b.updatedAt ?? 0) - (a.updatedAt ?? 0));
        const liveSessions = ctx2.get("sessions");
        const currentId = typeof args?.current === "string" && args.current ? args.current : typeof args?.sessionId === "string" && args.sessionId ? args.sessionId : void 0;
        const visible = [];
        for (const row of listed) {
          if (row.title || row.sessionId === currentId || liveSessions?.get?.(row.sessionId)) {
            visible.push(row);
            continue;
          }
          if (row.state === "stored" || row.stored === true || row.local === false) {
            visible.push(row);
            continue;
          }
          let unreadable = false;
          const snapshot = await snapshotOf(row.sessionId).catch(() => {
            unreadable = true;
            return void 0;
          });
          const sidecar = await sidecarOf(row.sessionId).catch(() => {
            unreadable = true;
            return void 0;
          });
          if (unreadable) {
            visible.push(row);
            continue;
          }
          const blank = typeof sessions.neverStarted === "function" ? await sessions.neverStarted(row.sessionId, { snapshot, sidecar }).catch(() => false) : false;
          if (!blank) visible.push(row);
        }
        mark("rows");
        return { project, discoveryError, ...debug ? { timing: debug.phases } : {}, sessions: visible.map((row) => ({ ...row, ...branchFields(row.sessionId, row.branch) })) };
      }),
      // Delete the empty New Session rows for good (the owner's one-off cleanup):
      // a dry run (the default) lists them; `dryRun: false` deletes them. A host
      // that cannot name DSH's archived conversations (no workspaceRegistry
      // field) still lists a dry run, with `archiveKnown: false`, but refuses the
      // delete rather than treat the unknown set as empty.
      "sessions.pruneNeverStarted": async (args) => {
        const dryRun = args?.dryRun !== false;
        const project = typeof args?.project === "string" && args.project ? args.project : void 0;
        const current = Array.isArray(args?.current) ? args.current.filter((id) => typeof id === "string" && id) : typeof args?.current === "string" && args.current ? args.current : void 0;
        const exclude = Array.isArray(args?.exclude) ? args.exclude.filter((id) => typeof id === "string" && id) : typeof args?.exclude === "string" && args.exclude ? args.exclude : void 0;
        return await sessions.pruneNeverStarted({ dryRun, ...project ? { project } : {}, ...current ? { current } : {}, ...exclude ? { exclude } : {} });
      },
      "sessions.open": async (args) => {
        const sessionId = need(args, "sessionId");
        const workspaceId = typeof args?.workspaceId === "string" && args.workspaceId ? args.workspaceId : void 0;
        const local = await localPersistence(ctx2)?.stat(sessionId).catch(() => void 0);
        if (local) {
          const open2 = ctx2.get("sessionController");
          const resolved2 = open2?.resolveAgent ? await open2.resolveAgent(sessionId) : void 0;
          if (resolved2 && "error" in resolved2 && resolved2.error?.code === "session/not-found") {
            throw new CliError("NotFound", "This session is not stored locally or in any LayerFS project this DSH knows");
          }
          const summary2 = publishSession(sessionId, resolved2?.agent);
          await sessions.attach(workspaceId, sessionId);
          return { sessionId, imported: false, navigate: { sessionId }, ...summary2 ? { session: summary2 } : {} };
        }
        sessionRecords.undelete(sessionId);
        const source = args?.project ? String(args.project) : await store.locate(sessionId);
        const out = source ? await store.import(source, sessionId, workspaceId) : { sessionId, imported: false };
        const controller = ctx2.get("sessionController");
        if (!controller?.resolveAgent) throw new CliError("Unavailable", "DSH's session controller is not available");
        const resolved = await controller.resolveAgent(sessionId);
        if (resolved && "error" in resolved) {
          if (resolved.error?.code === "session/not-found") throw new CliError("NotFound", "This session is not stored locally or in any LayerFS project this DSH knows");
          throw resolved.error;
        }
        const summary = publishSession(sessionId, resolved?.agent);
        await sessions.attach(workspaceId, sessionId);
        return { ...out, navigate: { sessionId }, ...summary ? { session: summary } : {} };
      },
      // Every session answers (bound or not); a read that changes nothing and makes no LayerFS call
      "session.state": (args) => sessions.view(need(args, "sessionId"), { observe: args?.observe === true, debug: args?.debug === true }),
      "session.projects": (args) => sessions.projectsView(need(args, "sessionId")),
      "sessions.count": () => ({ project: sessions.projectCount() }),
      "sessions.availability": async () => {
        await sessions.refreshAvailability();
        return { stores: sessions.availability() };
      },
      // Metadata only. The receipts array is deliberately omitted, not
      // materialized: `readSidecar` keeps it lazy (a long session holds tens of
      // MB), and no live surface wants the whole projection. A caller that
      // needs receipts pages `session.receipts` instead.
      "session.annotations": async (args) => {
        const id = need(args, "sessionId");
        const sidecar = await sessionRecords.readSidecar(id, { cached: true });
        return sidecar ? sidecarMetadata(sidecar) : { version: 1, sessionId: id };
      },
      // The paged receipts reader (`readReceipts`) behind a bounded op: the
      // whole sidecar projection is never an answer, and a page is at most
      // RECEIPTS_PAGE_MAX rows.
      "session.receipts": async (args) => {
        const id = need(args, "sessionId");
        const from = args?.from;
        if (from !== void 0 && !Number.isSafeInteger(from)) throw new CliError("InvalidInput", "from must be an integer receipt index");
        const limit = args?.limit === void 0 ? RECEIPTS_PAGE_MAX : args.limit;
        if (!Number.isSafeInteger(limit) || limit < 1 || limit > RECEIPTS_PAGE_MAX) {
          throw new CliError("InvalidInput", `limit must be an integer from 1 to ${RECEIPTS_PAGE_MAX}`);
        }
        return await sessionRecords.readReceipts(id, { ...from !== void 0 ? { from } : {}, limit });
      },
      "session.trajectory": async (args) => {
        const id = need(args, "sessionId");
        const since = typeof args.since === "string" ? args.since : void 0;
        let before;
        if (args.before !== void 0) {
          if (!Number.isSafeInteger(args.before) || args.before < 0) throw new CliError("InvalidInput", "before must be a record seq");
          before = args.before;
        }
        return readTrajectory(await trajectoryInput(id, { whole: before !== void 0 }), { ...since ? { since } : {}, ...before !== void 0 ? { before } : {} });
      },
      "session.trajectory.record": async (args) => {
        const id = need(args, "sessionId");
        const seq = Number(args?.seq);
        if (!Number.isInteger(seq)) throw new CliError("InvalidInput", "seq must be an integer");
        const detail = trajectoryDetail(await sessionEvents(id), seq);
        if (!detail) throw new CliError("NotFound", `No trajectory record ${seq} in this session's log`);
        return detail;
      },
      "session.trajectory.prompt-diff": async (args) => {
        const id = need(args, "sessionId");
        const seq = Number(args?.seq);
        if (!Number.isInteger(seq)) throw new CliError("InvalidInput", "seq must be an integer");
        const diff = promptDiff(await sessionEvents(id), seq);
        if (!diff) throw new CliError("NotFound", `No recorded prompt change at trajectory record ${seq}`);
        return diff;
      },
      // B2 #7: a project session row's one action, Archive (DSH's own archive set; Unarchive in DSH brings it back)
      "sessions.archive": async (args) => {
        const id = need(args, "sessionId");
        await ctx2.workspaceRegistry.archiveSession(id);
        ctx2.layerfs.emit("layerfs-session", { sessionId: id });
        return { sessionId: id, archived: true };
      },
      // The sidebar's Remove on a project row: its conversations on this DSH are
      // deleted for good; the project itself stays (or is already gone).
      "projects.removeConversations": async (args) => {
        const project = need(args, "project");
        const projectId = typeof args?.projectId === "string" && args.projectId ? args.projectId : void 0;
        return { project, deleted: await sessions.deleteConversationsOfProject(project, projectId) };
      },
      // A project conversation row's Delete: that conversation, for good.
      "sessions.delete": async (args) => ({ deleted: await sessions.deleteConversation(need(args, "sessionId")) }),
      "session.mirror": async (args) => {
        await store.mirror(need(args, "sessionId"));
        return { ok: true };
      },
      "checkpoints.create": async (args) => {
        const id = await sessions.resolveRoot(need(args, "sessionId"));
        const checkpoint = await sessions.lane(id, () => sessions.checkpointNow(id, String(args?.message ?? "Checkpoint"), Number(args?.turn ?? 0)));
        store.schedule(id);
        return { checkpoint: checkpoint ?? null };
      },
      "checkpoints.diff": async (args) => {
        const id = await sessions.resolveRoot(need(args, "sessionId"));
        const to = need(args, "to");
        const project = typeof args?.project === "string" && args.project ? args.project : sessions.projectOfCommit(id, to) ?? (await sessions.defaultProject(id))?.project;
        if (!project) throw new CliError("InvalidInput", "This session is bound to no LayerFS project");
        const from = typeof args?.from === "string" && args.from ? args.from : null;
        if (!from) return { files: [], from, to };
        return await ctx2.layerfs.lfs.commit.diff(project, to, { from, ...args?.paths_only ? {} : { with: ["patch"] } });
      },
      "checkpoints.restore": async (args) => {
        const out = await sessions.restore(need(args, "sessionId"), need(args, "commit"), { all: args?.all === true });
        store.schedule(out.sessionId);
        return out;
      },
      "checkpoints.branch": async (args) => {
        const out = await sessions.branchAt(need(args, "sessionId"), typeof args?.commit === "string" ? args.commit : null, Number(args?.turn ?? 0));
        return { ...out, navigate: { sessionId: out.sessionId } };
      },
      "projects.branches": async (args) => ({ items: await pages((p) => ctx2.layerfs.lfs.branch.list(need(args, "project"), { ...p, detail: true })) })
    });
  });
}

// src/host/index.ts
var name4 = "dsh-layerfs";
function apply4(ctx, config = {}) {
  ctx.plugin(LayerfsRemote);
  ctx.plugin(LayerfsService, config);
  ctx.effect(() => () => {
    for (const child of children) child.kill("SIGTERM");
  }, "dsh-layerfs: cli children");
  ctx.inject(["layerfsRemote", "layerfs"], (ctx2) => {
    ctx2.layerfs.startSetup();
    ctx2.layerfsRemote.operate(ctx2, {
      "runtime.status": () => ctx2.layerfs.status(),
      "runtime.save": (args) => ctx2.layerfs.savePin({ cli: args?.cli ?? null, ...args && "cacheHome" in args ? { cacheHome: args.cacheHome ?? null } : {} }),
      // the setup check (docs/specs/layerfs-setup.md §3): runtime, LayerFS folder, one build
      "setup.status": () => ctx2.layerfs.setup(),
      // a refusal's `layerfs home init` fix (a missing folder); an older LayerFS's folder is never converted
      "setup.init": () => ctx2.layerfs.initHome(),
      // the setup modal's Open (the LayerFS folder, a home, or a home's listed folder by name) and Change… on the folder row
      "setup.open": (args) => ctx2.layerfs.openFolder(args?.which, args?.part),
      // the setup modal's folder tree: what each home holds (one listing per listed folder)
      "setup.contents": () => ctx2.layerfs.folderContents(),
      "setup.folder": (args) => ({ next: ctx2.layerfs.saveFolder(args?.path) })
    });
    ctx2.plugin(routes_exports);
    ctx2.plugin(sessions_exports);
    ctx2.plugin(logs_exports);
  });
}
export {
  apply4 as apply,
  name4 as name
};
//# sourceMappingURL=index.js.map
