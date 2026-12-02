# 工程与技术视觉配方

本次新增 8 个入口、83 张不同选项的方形预览。9 张示例来自有 MIT 许可的原仓库，74 张预览由内置 image_gen 逐张独立生成，所有预览均裁剪为 192×192 WebP。主入口直接引用对应的真实选项预览。

## 入口

| 入口 | 可选内容 | 运行方式 |
| --- | --- | --- |
| 工程蓝图 | 4 种图面 × 3 种纸张 × 3 种印刷质感 | 视觉配方 |
| 技术插画 | 工程网格、极简白底、动态等轴、实验编辑 | 视觉配方 |
| 机械解构 | 随主题及腕表、火箭、键盘、动力总成、手机方向 | 视觉配方 |
| 工业手稿 | 4 种内容 × 3 种媒介 | 视觉配方 |
| 科研示意 | 8 个学科、24 类图解、4 种风格；按学科展开图解分支 | Agent 规划 |
| 产品工程 | 概念渲染、使用场景、爆炸装配、内部剖面 | Agent 规划 |
| 建筑表现 | 12 种草图、白模、平面与方案的表现路径 | Agent 规划，标注适合改图 |
| 三维渲染 | 棚拍、材质光照、结构可视、动画分镜 | Agent 规划 |

保持用户当前选择的生图模型、比例、分辨率和输出格式。Agent 配方沿用 Mirra 当前 Agent SDK、图片工作区和档位权限。改图标签是提示，不要求必须输入参考图。

三维部分仅将形体、相机、材质、灯光和画面检查的思路用于图像规划，按用户要求去除了 Blender 执行。这里生成效果图或单张分镜，不创建 `.blend` 文件，也不调用 Blender、MCP 或外部渲染器。产品工程复用同一 Agent，不宣称实现上游完整的五代理、BOM、专利或工程验证流程。科研配方用于解释性插画，未移植上游定量绘图执行器。

## 来源与改编

- [Phil Design Skills](https://github.com/FANzR-arch/Phil-design-skills)：参考工程蓝图的图面、纸张和质感分类，使用独立撰写的配方和新生成预览。
- [Tech Illustration](https://github.com/Nayuta403/tech-illustration)：改编四种视觉体系，并裁剪其 `examples/{blueprint,clean,dynamic,bold}.png`。许可见 `LICENSE-TECH-ILLUSTRATION.txt`。
- [GPT Image 2 Skill](https://github.com/wuyoscar/GPT-Image2-Skill)：独立整理技术插画 113–117 的题材与结构表达，并裁剪五张对应示例。许可见 `LICENSE-GPT-IMAGE-TECHNICAL.txt`。
- [GPT Image 2 PPT Skills](https://github.com/chujianyun/awesome-gpt-image2-ppt-skills)：参考工业手稿视觉方向，独立撰写配方与生成预览。
- [STEM Illustration](https://github.com/liangdabiao/stem-illustration-skill)：参考学科分类、24 类图解和 4 类视觉风格，补充电子电路和技术架构入口，独立撰写配方与生成预览。
- [Product Engineer Agent](https://github.com/michaelboeding/skills/tree/main/skills/product-engineer-agent)：改编四类视觉交付与工业设计、机械结构检查视角。许可见 `LICENSE-PRODUCT-ENGINEER.txt`。
- [GPT Image Design Prompts](https://github.com/linlhf/gptimage-design-prompts)：改编 12 类建筑、景观和室内表现路径。许可见 `LICENSE-ARCHITECTURE.txt`。
- [Blender Production](https://github.com/per-simmons/blender-production)：仅参考视觉规划与检查思路。许可见 `LICENSE-BLENDER-PRODUCTION.txt`。

## 参考快照

- `FANzR-arch/Phil-design-skills`：`c4d74a0c731aeac2a87ade7832293adfcebd03ed`

- `Nayuta403/tech-illustration`：`1b9d6c918c514c164bc4461a9b292e7db020a1f0`
- `wuyoscar/GPT-Image2-Skill`：`8a1e114104a5c0eb4cdccaad21d90ba7819379a5`
- `chujianyun/awesome-gpt-image2-ppt-skills`：`aa5fec05a1d1991d7653ed31c0407d513d0fa6d3`
- `liangdabiao/stem-illustration-skill`：`8954945506b7da8a547fc01f85d724871ae4345c`
- `michaelboeding/skills`：`9e7cf764f36cc2bfe187280dd00517d4257f7432`
- `linlhf/gptimage-design-prompts`：`d8225eaacb81da9f128d7e23b1cbae476a6b4901`
- `per-simmons/blender-production`：`941f74d39888e4f9cad3f804ab8807a6824c1058`
