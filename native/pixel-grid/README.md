# 像素网格恢复

Windows 与 Android 使用同一 Rust 源码。边缘投影与网格边界调整参考 [Sprite Fusion Pixel Snapper](https://github.com/Hugo-Dz/spritefusion-pixel-snapper/tree/02f9315d73d3219274d17767b36d9a231a6b1f4b)。引擎从源图的边缘间距匹配两轴共有的主网格，每格从原图取一个代表色。边界较完整时，同时拟合整段边界序列。初始估计仍保留既有的细节取向。将画面分区独立投票，只有少数区域使用半格、且多数有效区域的两轴主间距和边界位置均一致时，才修正全图网格及其对齐位置，避免高对比度的局部半像素主导全图。未匹配时使用内置的 MIT 许可 Retro Diffusion 检测器提出候选；两轴不一致时保留源图。大图检测时缩小分析图以限制内存，再映射到原图。该候选是启发式估计，不能保证 AI 图像存在统一的真实网格。画面类型用于生图提示词。GIF 使用统一的网格处理各帧。

Windows 使用 cargo build --locked --release，产物放在 resources/pixel-grid/mirra_pixel_grid.dll。Android 使用 cargo build --locked --release --target wasm32-unknown-unknown，产物放在 frontend/vendor/pixel-grid/mirra_pixel_grid.wasm。

两端将第三方许可和二进制放在同一目录。PNG 保留原生网格、精确色板和透明像素；JPEG 与 WebP 使用客户端的 75 编码质量。

匹配成功时同时保存标准版、原生版和未处理源图。标准版取不超过所选最长边的最大整数倍率。结果区只显示标准版和原生版。
