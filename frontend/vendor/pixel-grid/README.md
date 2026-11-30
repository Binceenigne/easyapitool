# 像素网格恢复

Android 在本地 Worker 中运行 Rust 编译的 WebAssembly。Rust 源码位于同项目 `codex/mirra-windows` 分支的 `native/pixel-grid`。使用 `cargo build --locked --release --target wasm32-unknown-unknown` 后，将 `mirra_pixel_grid.wasm` 放在本目录。
