import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { verifyWindowsCpuCaches, windowsBuildEnvironment, windowsCpuFlags } from "./build-windows.mjs";

function fixture(t) {
  const dir = mkdtempSync(join(tmpdir(), "vispeak-windows-cpu-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const paths = {};
  for (const engine of ["whisper-rs-sys", "transcribe-cpp-sys"]) {
    const out = join(dir, "release", "build", `${engine}-fixture`, "out", "build");
    mkdirSync(out, { recursive: true });
    paths[engine] = join(out, "CMakeCache.txt");
    writeFileSync(paths[engine], Object.entries(windowsCpuFlags)
      .map(([key, value]) => `${key}:BOOL=${value}`).join("\n"));
  }
  return { dir, paths };
}

test("host ISA preferences cannot override the portable Windows profile", () => {
  const env = windowsBuildEnvironment({
    GGML_NATIVE: "ON", GGML_AVX512: "ON", GGML_AVX2: "ON",
    TRANSCRIBE_CMAKE_ARGS: "-DGGML_NATIVE=ON -DGGML_AVX512=ON",
    CMAKE_ARGS: "-DGGML_AVX2=ON",
    CARGO_TARGET_DIR: "custom windows target",
  });
  assert.equal(env.GGML_NATIVE, "OFF");
  assert.equal(env.GGML_AVX512, "OFF");
  assert.equal(env.GGML_AVX2, "OFF");
  for (const args of [env.TRANSCRIBE_CMAKE_ARGS, env.CMAKE_ARGS]) {
    for (const [key, value] of Object.entries(windowsCpuFlags)) {
      const values = [...args.matchAll(new RegExp(`-D${key}=([^ ]+)`, "g"))];
      assert.equal(values.at(-1)?.[1], value, key);
    }
  }
  assert.ok(env.CARGO_TARGET_DIR.endsWith("custom windows target"));
});

test("both native engines must have a verified release cache", t => {
  const { dir, paths } = fixture(t);
  assert.doesNotThrow(() => verifyWindowsCpuCaches(dir));
  rmSync(paths["whisper-rs-sys"]);
  assert.throws(() => verifyWindowsCpuCaches(dir), /Missing whisper-rs-sys/);
});

test("cached native or AVX-512 builds are rejected in either engine", t => {
  const { dir, paths } = fixture(t);
  for (const engine of Object.keys(paths)) {
    for (const flag of ["GGML_NATIVE", "GGML_AVX512"]) {
      const cache = Object.entries(windowsCpuFlags)
        .map(([key, value]) => `${key}:BOOL=${key === flag ? "ON" : value}`).join("\n");
      writeFileSync(paths[engine], cache);
      assert.throws(() => verifyWindowsCpuCaches(dir), new RegExp(`${flag}=ON`));
      writeFileSync(paths[engine], cache.replace(`${flag}:BOOL=ON`, `${flag}:BOOL=OFF`));
    }
  }
});

test("compiler ISA flags are rejected even when ggml options say OFF", t => {
  const { dir, paths } = fixture(t);
  for (const flags of ["/O2 /arch:AVX512", "/arch:AVX2", "-march=native", "-mavx2"]) {
    writeFileSync(paths["transcribe-cpp-sys"], Object.entries(windowsCpuFlags)
      .map(([key, value]) => `${key}:BOOL=${value}`).join("\n")
      + `\nCMAKE_CXX_FLAGS_RELEASE:STRING=${flags}\n`);
    assert.throws(() => verifyWindowsCpuCaches(dir), /nonportable compiler flags/);
  }
});

test("Cargo 1.100 nested build layout is verified for both engines", t => {
  const dir = mkdtempSync(join(tmpdir(), "vispeak-windows-cpu-nested-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const paths = {};
  for (const engine of ["whisper-rs-sys", "transcribe-cpp-sys"]) {
    const out = join(dir, "release", "build", engine, "0123456789abcdef", "out", "build");
    mkdirSync(out, { recursive: true });
    paths[engine] = join(out, "CMakeCache.txt");
    writeFileSync(paths[engine], Object.entries(windowsCpuFlags)
      .map(([key, value]) => `${key}:BOOL=${value}`).join("\n"));
  }
  assert.doesNotThrow(() => verifyWindowsCpuCaches(dir));
  writeFileSync(paths["transcribe-cpp-sys"], Object.entries(windowsCpuFlags)
    .map(([key, value]) => `${key}:BOOL=${key === "GGML_NATIVE" ? "ON" : value}`).join("\n"));
  assert.throws(() => verifyWindowsCpuCaches(dir), /GGML_NATIVE=ON/);
});
