## What's changed

**Added**
- GigaAM v3 E2E RNN-T for Russian dictation with punctuation, capitalization and number normalization.
- Orukeet 0.6B for multilingual dictation with automatic language detection and punctuation.
- Qwen3-ASR 1.7B alongside the existing 0.6B variant. Both are available separately and keep their own language and prompt settings.

**Fixed**
- Interrupted model downloads no longer appear complete: downloads use temporary files, verify response sizes and publish completed files only after all parts finish. Existing incomplete Qwen downloads are detected and can be downloaded again.
- Model loading and transcription errors stop the current capture, reset the processing state and report the actual engine error in the diagnostic log. Cancelled capture is not queued again for recognition. Retranscription errors are routed to the history entry.
- Cancelling Whisper or switching models requests cancellation of the current transcription and discards stale requests and results. Short recordings have a two-minute processing threshold; longer recordings allow ten times their audio duration. Cancellation and this threshold are checked between engine stages, so an already running stage may delay stopping.
- Qwen model descriptions display correctly in both languages when the model ID contains a dot, such as `0.6b` or `1.7b`.

**Changed**
- The Recommended badges and priority in the model list now belong to GigaAM v3 E2E RNN-T and Orukeet 0.6B, replacing GigaAM E2E CTC and Parakeet.
- The previous model is released before loading a replacement. Downloaded models are checked before activation.
- Linux source builds can explicitly opt into AVX2/FMA/F16C with `VISPEAK_CPU=avx2 npm run build:linux`. Published Linux packages retain the portable baseline; large Whisper and Qwen variants can still be slow on CPU.

**Updates and compatibility**
- Installed Fedora RPM and Ubuntu/Debian DEB versions 1.4.0 can receive this signed update from Settings → Check for updates. Windows continues to use the existing signed updater. Arch and source builds use their package manager or a manual rebuild.
- Models are downloaded separately and are not bundled with the application. Existing downloaded models and settings are retained.
- Desktop runtime testing remains limited to Fedora 44 KDE Plasma / KWin 6.7.5, Wayland. The KWin caret bridge requires the matching compositor version.

---
📥 Download an installer from Assets below, or check for updates in a supported installed version.
ℹ️ See the [README](https://github.com/V2P-Dev/Vispeak#readme) and [Linux guide](https://github.com/V2P-Dev/Vispeak/blob/v1.4.1/docs/LINUX.md) for installation and desktop limitations.
