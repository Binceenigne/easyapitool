# 像素网格恢复

Windows 与 Android 使用同一 Rust 源码。边缘投影与网格边界调整参考 [Sprite Fusion Pixel Snapper](https://github.com/Hugo-Dz/spritefusion-pixel-snapper/tree/02f9315d73d3219274d17767b36d9a231a6b1f4b)。Mirra 在网格恢复后映射色板，使用统一的网格处理 GIF 的各帧。

Windows 使用 cargo build --locked --release，产物放在 resources/pixel-grid/mirra_pixel_grid.dll。Android 使用 cargo build --locked --release --target wasm32-unknown-unknown，产物放在 frontend/vendor/pixel-grid/mirra_pixel_grid.wasm。

两端将第三方许可和二进制放在同一目录。PNG 保留原生网格、精确色板和透明像素；JPEG 与 WebP 使用客户端的 75 编码质量。
