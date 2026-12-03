# Profiler — Performance & Memory Analyzer

An open-source VS Code extension for live Extension Host resource monitoring and workspace-aware performance analysis.

## Current scope (0.1.0)

- Live Extension Host CPU sampling and memory metrics (RSS, V8 heap, external memory).
- A lightweight dashboard with recent CPU history.
- Eco Mode reduces Profiler's own sampling frequency.
- Configurable sampling interval (500–10,000 ms).
- GitHub Actions build check.

## Install from source

1. Install Node.js 20+ and a supported VS Code version.
2. Clone this repository and run `npm install`.
3. Run `npm run compile`.
4. Open the folder in VS Code and press F5 to launch the Extension Development Host.
5. Run **Profiler: Open Performance Dashboard**.

## Measurement honesty

VS Code's Extension Host may run multiple extensions in one process. The process-level values shown here must not be interpreted as per-extension CPU/RAM attribution. The current Eco Mode only throttles Profiler's own sampling; it does not suspend or terminate other extensions or language servers. Per-extension profiling and safe idle-workspace optimization are planned capabilities, subject to VS Code API limitations.

## Roadmap

- [x] Extension Host process metrics and dashboard
- [x] Eco Mode for Profiler's own monitoring overhead
- [ ] VS Code extension host profiling integration and attribution reports
- [ ] Idle-workspace detection and safe, opt-in optimizations
- [ ] Windows process-level metrics adapter
- [ ] Linux/macOS support and packaged VSIX release

## License

MIT
