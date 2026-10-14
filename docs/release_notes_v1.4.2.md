## What's changed

**Fixed**
- Windows dictation no longer depends on the build server's CPU instruction set. Both native recognition engines are built for a portable x86_64 baseline, addressing the `0xc000001d` crash caused by AVX-512 instructions on processors such as Intel Core i7-1355U and AMD Ryzen 5 5600.
- Windows installer builds verify both native CPU profiles and reject incompatible compiler flags or cached native builds before uploading artifacts.

---
📥 Download the installer from the Assets below.
ℹ️ First time here? See the [README](https://github.com/V2P-Dev/Vispeak#readme)
for features, privacy, and installation.
