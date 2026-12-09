import { spawn } from "node:child_process";
import { appendFileSync, existsSync, readFileSync, readdirSync } from "node:fs";
import { resolve, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

// Both statically linked ggml copies must use the same portable x86_64 floor.
// GGML_NATIVE lets MSVC enable the build host's ISA, including AVX-512.
export const windowsCpuFlags = Object.freeze({
  GGML_NATIVE: "OFF",
  GGML_SSE42: "OFF",
  GGML_AVX: "OFF",
  GGML_AVX2: "OFF",
  GGML_AVX_VNNI: "OFF",
  GGML_AVX512: "OFF",
  GGML_AVX512_VBMI: "OFF",
  GGML_AVX512_VNNI: "OFF",
  GGML_AVX512_BF16: "OFF",
  GGML_FMA: "OFF",
  GGML_F16C: "OFF",
  GGML_BMI2: "OFF",
  GGML_AMX_TILE: "OFF",
  GGML_AMX_INT8: "OFF",
  GGML_AMX_BF16: "OFF",
  GGML_CPU_ALL_VARIANTS: "OFF",
  GGML_BACKEND_DL: "OFF",
});

export function windowsBuildEnvironment(env = process.env) {
  const cmakeFlags = Object.entries(windowsCpuFlags)
    .map(([key, value]) => `-D${key}=${value}`).join(" ");
  const safeArgs = `-DTRANSCRIBE_X86_CONSERVATIVE=ON ${cmakeFlags}`;
  return {
    ...env,
    ...windowsCpuFlags,
    // Never reuse caches from an ordinary native tauri build.
    CARGO_TARGET_DIR: resolve(env.CARGO_TARGET_DIR ?? "src-tauri/target/windows-baseline"),
    TRANSCRIBE_CMAKE_ARGS: `${env.TRANSCRIBE_CMAKE_ARGS ?? ""} ${safeArgs}`.trim(),
    // transcribe-cpp processes CMAKE_ARGS after TRANSCRIBE_CMAKE_ARGS.
    CMAKE_ARGS: `${env.CMAKE_ARGS ?? ""} ${safeArgs}`.trim(),
  };
}

export function verifyWindowsCpuCaches(targetDir) {
  const buildDir = join(targetDir, "release", "build");
  const entries = existsSync(buildDir) ? readdirSync(buildDir) : [];
  for (const engine of ["whisper-rs-sys", "transcribe-cpp-sys"]) {
    const legacyCaches = entries
      .filter(name => name.startsWith(`${engine}-`))
      .map(name => join(buildDir, name, "out", "build", "CMakeCache.txt"));
    const engineDir = join(buildDir, engine);
    const nestedCaches = existsSync(engineDir)
      ? readdirSync(engineDir).map(hash => join(engineDir, hash, "out", "build", "CMakeCache.txt"))
      : [];
    const caches = [...legacyCaches, ...nestedCaches].filter(existsSync);
    if (caches.length === 0) throw new Error(`Missing ${engine} release CMake cache`);
    for (const path of caches) {
      const cache = readFileSync(path, "utf8");
      for (const key of Object.keys(windowsCpuFlags)) {
        const value = cache.match(new RegExp(`^${key}:[^=\\r\\n]+=(.*)$`, "m"))?.[1].trim();
        if (!["OFF", "FALSE", "0", "NO"].includes(value?.toUpperCase())) {
          throw new Error(`${path}: ${key}=${value ?? "missing"}; portable Windows build required`);
        }
      }
      if (/\/arch:(?!SSE2\b)\S+|-march=native|-mavx\S*/i.test(cache)) {
        throw new Error(`${path}: nonportable compiler flags found`);
      }
    }
  }
}

function main() {
  if (process.platform !== "win32") throw new Error("Windows builds must run on Windows.");
  const env = windowsBuildEnvironment();
  const args = process.argv.slice(2);
  if (args[0] === "--ci-env") {
    if (!process.env.GITHUB_ENV) throw new Error("GITHUB_ENV is required for --ci-env.");
    const keys = [...Object.keys(windowsCpuFlags), "CARGO_TARGET_DIR", "TRANSCRIBE_CMAKE_ARGS", "CMAKE_ARGS"];
    const lines = keys.map(key => {
      if (/[\r\n]/.test(env[key])) throw new Error(`Unexpected newline in ${key}`);
      return `${key}=${env[key]}`;
    });
    appendFileSync(process.env.GITHUB_ENV, `${lines.join("\n")}\n`);
    return;
  }
  const tauriCli = fileURLToPath(new URL("../node_modules/@tauri-apps/cli/tauri.js", import.meta.url));
  const child = spawn(process.execPath, [tauriCli, "build", ...args], { stdio: "inherit", env });
  child.on("error", error => { console.error(error.message); process.exitCode = 1; });
  child.on("exit", code => {
    process.exitCode = code ?? 1;
    if (code === 0) {
      try {
        verifyWindowsCpuCaches(env.CARGO_TARGET_DIR);
        console.log("Both Windows ggml CPU profiles verified: portable x86_64.");
      } catch (error) {
        console.error(error.message);
        process.exitCode = 1;
      }
    }
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try { main(); } catch (error) { console.error(error.message); process.exitCode = 1; }
}
