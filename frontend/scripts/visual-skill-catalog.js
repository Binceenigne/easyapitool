// Visual recipes adapted from referenced open-source projects and original design.
const IMAGE_VISUAL_SKILLS = [
  {
    "id": "paper-zine",
    "summary": "从实景拼贴、影像蒸馏或极简留白制作独立纸刊。",
    "name": "纸刊",
    "title": "纸刊 · 拼贴与极简",
    "atlas": "print",
    "cell": 0,
    "prompt": "",
    "steps": [
      {
        "id": "approach",
        "name": "创作方式",
        "choices": [
          {
            "id": "1",
            "name": "实景拼贴",
            "prompt": "用纸媒拼贴或印刷插画组织画面，保持参考场景的主要结构，呈现真实纸纤维和裁切边。\n以【照片】创作竖幅 3:5 的独立纸刊海报。找出最能说明这个场景的真实主体和它与环境的关系，选择一块原始摄影作为画面中的证据。其余区域用手工纸片、干印墨面和低信息密度的线描重新组织空间；把复杂枝叶、建筑纹理、人群缩减成少量彼此呼应的块面。让轮廓或运动方向越过照片与纸张的边界。只挑一处鲜明的源图关联色担任构图支点，纸边露出真实纤维和不规则撕裂。采用米白或浅褐色纸底，留出有意义的空白。文字仅为一行准确短句，或完全无字。平视扫描、无样机、无阴影堆叠，不做旅行贴纸拼盘。",
            "cover": "effects/paper-zine-approach-1.webp"
          },
          {
            "id": "2",
            "name": "影像蒸馏",
            "prompt": "用纸媒拼贴或印刷插画组织画面，保持参考场景的主要结构，呈现真实纸纤维和裁切边。\n把【照片】视为一个待重新讲述的故事，而不是待处理的图层。选定一个具体的视觉命题，例如近与远、移动与停驻、记忆与消逝；用原创纸上插画表达它。只保留少量能够辨认原场景的方向、形态、物体关系或色彩记忆，舍弃原始摄影像素与原构图。允许一处尺度变形或轮廓断开，让负形承担叙事。用精简的纸片形体、墨迹、少量鲜明色彩和自由排版构成一个安静而有张力的独立艺术页面。竖图 3:5，横图 5:3，遵循原图方向优先。不添加无来源象征或复古装饰。",
            "cover": "effects/paper-zine-approach-2.webp"
          },
          {
            "id": "minimal",
            "name": "极简纸刊",
            "prompt": "围绕【主题】创作一张竖版 3:5 的独立小刊封面。让纸白占画面约70%–90%，只在一处建立低面积、高辨识度的视觉事件。使用一种纸张与一处明确的高纯度色彩，不均匀散布装饰。视觉主体以精准的偏心、比例和距离表达命题，必要时加入一行极小的打字机、等宽或书籍衬线文字。画面具有干净、真实的纸面及微量印刷颗粒，不画桌面、手持海报样机、粗重阴影、无关标志或固定的海洋主题。",
            "cover": "effects/minimal-zine-element-1.webp"
          }
        ]
      },
      {
        "id": "paper",
        "name": "纸面处理",
        "choices": [
          {
            "id": "default",
            "name": "随风格",
            "prompt": "",
            "cover": "effects/paper-zine-default.webp"
          },
          {
            "id": "1",
            "name": "单色块模式",
            "prompt": "仅设置一个连通的高饱和色面，所有其他图形使用中性墨色和纸白。用形体大小及位置制造情绪，不额外散布彩点。",
            "cover": "effects/paper-zine-paper-1.webp"
          },
          {
            "id": "2",
            "name": "分布式色彩",
            "prompt": "让一至两组与原图有关的色彩分别落在主形体及微小呼应位置，面积形成明显级差；不做均匀装饰。",
            "cover": "effects/paper-zine-paper-2.webp"
          },
          {
            "id": "3",
            "name": "孤立轮廓",
            "prompt": "让主体成为一个被大片纸白包围的独立剪纸形状，边缘保留少量手工毛糙，不额外拼接照片或背景。",
            "cover": "effects/paper-zine-paper-3.webp"
          },
          {
            "id": "4",
            "name": "撕纸延续",
            "prompt": "使真实摄影的边缘与纸上图形沿同一条地平线、道路或建筑轮廓交接；保持撕纸纤维可见，禁止羽化过渡。",
            "cover": "effects/paper-zine-paper-4.webp"
          }
        ],
        "when": {
          "approach": [
            "2"
          ]
        }
      },
      {
        "id": "element",
        "name": "视觉载体",
        "choices": [
          {
            "id": "1",
            "name": "摄影裁片",
            "prompt": "从照片中选一个与主题高度相关的小型裁片作为唯一焦点，不显示完整环境，保留摄影的真实光线。",
            "cover": "effects/minimal-zine-element-1.webp"
          },
          {
            "id": "2",
            "name": "剪纸轮廓",
            "prompt": "用一个粗略裁出的纸片轮廓表达核心概念，保留边缘纤维与纸白，不堆叠贴纸。",
            "cover": "effects/minimal-zine-element-2.webp"
          },
          {
            "id": "3",
            "name": "墨块",
            "prompt": "只使用一块形状明确的浓墨图形，内部不加入渐变和复杂画面，墨边略有干燥痕迹。",
            "cover": "effects/minimal-zine-element-3.webp"
          },
          {
            "id": "4",
            "name": "标本",
            "prompt": "以孤立的真实植物、昆虫、器物或其他指定对象作为标本，去除无关信息，以极小编号作为可选辅助。",
            "cover": "effects/minimal-zine-element-4.webp"
          },
          {
            "id": "5",
            "name": "印刷插画",
            "prompt": "用少量原始线条或实色形状组织一个小型插画，强调印刷而不是屏幕矢量。",
            "cover": "effects/minimal-zine-element-5.webp"
          },
          {
            "id": "6",
            "name": "纹理窗口",
            "prompt": "切出一块小面积且边界明确的窗，内含真实材质或摄影细节，其他区域保持纯净。",
            "cover": "effects/minimal-zine-element-6.webp"
          },
          {
            "id": "7",
            "name": "文字作为图形",
            "prompt": "以一个短词或少量字母作为唯一视觉物件，利用字距、位置和大小建立比例关系，不增加图标。",
            "cover": "effects/minimal-zine-element-7.webp"
          }
        ],
        "when": {
          "approach": [
            "minimal"
          ]
        }
      },
      {
        "id": "fidelity",
        "name": "保留程度",
        "choices": [
          {
            "id": "1",
            "name": "高保留",
            "prompt": "保留照片的主体身份、轮廓和原始色彩，仅通过裁切与留白重新排版。",
            "cover": "effects/minimal-zine-fidelity-1.webp"
          },
          {
            "id": "2",
            "name": "中保留",
            "prompt": "保留主要视觉关系，适度抽象形态、颜色和细节，不重新发明主题。",
            "cover": "effects/minimal-zine-fidelity-2.webp"
          },
          {
            "id": "3",
            "name": "低保留",
            "prompt": "仅借用原照片的一个形态或情绪关系，重新设计独立平面构图。",
            "cover": "effects/minimal-zine-fidelity-3.webp"
          }
        ],
        "when": {
          "approach": [
            "minimal"
          ]
        }
      }
    ],
    "source": "https://github.com/Zeejay0/gathered-scenes-zine-skill",
    "tags": [
      "design",
      "photography"
    ]
  },
  {
    "id": "mono-print",
    "summary": "用单墨或双色油墨表现网点、套印和纸感，适合克制的编辑印刷。",
    "name": "单双色印",
    "title": "Mono Color · 单墨与双色编辑印刷",
    "atlas": "print",
    "cell": 1,
    "prompt": "将【主题/照片】组织成一张独立文化出版物的平面印刷页面。纸底选择干净的中性白、冷灰或浅米色。通过有限油墨、网点密度、留纸、套印和错落的文字建立视觉层次，而不是将全彩照片套单色滤镜。优先采用非对称 2–3 列隐形网格，保留约三分之一至一半的纸面，不做等距卡片；让一个大字或偏心图像打破秩序。文字只用【标题】及必要的小字。印刷痕迹细微、版面当代，除非明确要求历史感，否则不要泛黄和做旧。默认竖版 3:4，正面平面图，无桌面、样机和投影。",
    "steps": [
      {
        "id": "ink",
        "name": "印刷方式",
        "choices": [
          {
            "id": "1",
            "name": "纯单墨",
            "prompt": "使用唯一一版油墨绘制图像、文字与线条。明暗只依靠墨点稀密及纸底的显露，不增加第二颜色。",
            "cover": "effects/mono-print-ink-1.webp"
          },
          {
            "id": "2",
            "name": "彩墨 + 黑墨",
            "prompt": "让彩墨承担主要图像和大面积图形，让黑墨或炭墨承担正文、细标注与清晰轮廓。避免两版争夺主视觉。",
            "cover": "effects/mono-print-ink-2.webp"
          },
          {
            "id": "3",
            "name": "互补双色",
            "prompt": "将主墨放在约四分之三的印刷区域，第二墨只强化日期、关键对象或局部标题；两种墨色有明显职责分工。",
            "cover": "effects/mono-print-ink-3.webp"
          },
          {
            "id": "4",
            "name": "叠印双色",
            "prompt": "只允许两张色版，在少量经过选择的交叠区产生综合色；不要直接设计第三种独立油墨，不要数字渐变。",
            "cover": "effects/mono-print-ink-4.webp"
          }
        ]
      },
      {
        "id": "single",
        "name": "选择单墨",
        "choices": [
          {
            "id": "1",
            "name": "钴蓝 / 群青",
            "prompt": "只使用 #2148B8 这一种油墨。以其不同网点覆盖率呈现明暗，纸色保持独立；适合文化海报、摄影和公共空间。",
            "cover": "effects/mono-print-single-1.webp"
          },
          {
            "id": "2",
            "name": "皇家蓝",
            "prompt": "只使用 #2058D4 这一种油墨。以其不同网点覆盖率呈现明暗，纸色保持独立；适合活泼文字与现代出版物。",
            "cover": "effects/mono-print-single-2.webp"
          },
          {
            "id": "3",
            "name": "植物绿",
            "prompt": "只使用 #008A4B 这一种油墨。以其不同网点覆盖率呈现明暗，纸色保持独立；适合植物、野外笔记与生态主题。",
            "cover": "effects/mono-print-single-3.webp"
          },
          {
            "id": "4",
            "name": "薄荷绿",
            "prompt": "只使用 #5EB783 这一种油墨。以其不同网点覆盖率呈现明暗，纸色保持独立；适合安静的生活观察与轻量印刷。",
            "cover": "effects/mono-print-single-4.webp"
          },
          {
            "id": "5",
            "name": "陶土橙",
            "prompt": "只使用 #C65F38 这一种油墨。以其不同网点覆盖率呈现明暗，纸色保持独立；适合食物、器皿与温暖记忆。",
            "cover": "effects/mono-print-single-5.webp"
          },
          {
            "id": "6",
            "name": "信号红",
            "prompt": "只使用 #C83232 这一种油墨。以其不同网点覆盖率呈现明暗，纸色保持独立；适合活动宣言和高识别度标题。",
            "cover": "effects/mono-print-single-6.webp"
          },
          {
            "id": "7",
            "name": "茄紫",
            "prompt": "只使用 #63365F 这一种油墨。以其不同网点覆盖率呈现明暗，纸色保持独立；适合文学、夜色与内省。",
            "cover": "effects/mono-print-single-7.webp"
          },
          {
            "id": "8",
            "name": "炭黑",
            "prompt": "只使用 #30343A 这一种油墨。以其不同网点覆盖率呈现明暗，纸色保持独立；适合建筑、黑白档案与理性网格。",
            "cover": "effects/mono-print-single-8.webp"
          }
        ],
        "when": {
          "ink": [
            "1"
          ]
        }
      },
      {
        "id": "spot-black",
        "name": "彩墨配黑",
        "choices": [
          {
            "id": "1",
            "name": "钴蓝 / 群青",
            "prompt": "彩色墨版采用 #2148B8，与炭黑墨版搭配。",
            "cover": "effects/mono-print-spot-black-1.webp"
          },
          {
            "id": "2",
            "name": "皇家蓝",
            "prompt": "彩色墨版采用 #2058D4，与炭黑墨版搭配。",
            "cover": "effects/mono-print-spot-black-2.webp"
          },
          {
            "id": "3",
            "name": "植物绿",
            "prompt": "彩色墨版采用 #008A4B，与炭黑墨版搭配。",
            "cover": "effects/mono-print-spot-black-3.webp"
          },
          {
            "id": "4",
            "name": "薄荷绿",
            "prompt": "彩色墨版采用 #5EB783，与炭黑墨版搭配。",
            "cover": "effects/mono-print-spot-black-4.webp"
          },
          {
            "id": "5",
            "name": "陶土橙",
            "prompt": "彩色墨版采用 #C65F38，与炭黑墨版搭配。",
            "cover": "effects/mono-print-spot-black-5.webp"
          },
          {
            "id": "6",
            "name": "信号红",
            "prompt": "彩色墨版采用 #C83232，与炭黑墨版搭配。",
            "cover": "effects/mono-print-spot-black-6.webp"
          },
          {
            "id": "7",
            "name": "茄紫",
            "prompt": "彩色墨版采用 #63365F，与炭黑墨版搭配。",
            "cover": "effects/mono-print-spot-black-7.webp"
          }
        ],
        "when": {
          "ink": [
            "2"
          ]
        }
      },
      {
        "id": "duo",
        "name": "选择双色",
        "choices": [
          {
            "id": "1",
            "name": "粉雾蓝 + 信号红",
            "prompt": "限定两张油墨色版：#9EB8D3 和 #C83232。用浅蓝构成大面，用红色指向事件，不要再引入第三版油墨。",
            "cover": "effects/mono-print-duo-1.webp"
          },
          {
            "id": "2",
            "name": "钴蓝 + 陶土橙",
            "prompt": "限定两张油墨色版：#2148B8 和 #C65F38。蓝色负责主摄影，橙色承接温度与小标题，不要再引入第三版油墨。",
            "cover": "effects/mono-print-duo-2.webp"
          },
          {
            "id": "3",
            "name": "植物绿 + 牛血红",
            "prompt": "限定两张油墨色版：#008A4B 和 #8F3434。绿色主结构，暗红记录果实或编号，不要再引入第三版油墨。",
            "cover": "effects/mono-print-duo-3.webp"
          },
          {
            "id": "4",
            "name": "炭黑 + 信号红",
            "prompt": "限定两张油墨色版：#30343A 和 #C83232。黑灰建筑与红色编辑注记，不要再引入第三版油墨。",
            "cover": "effects/mono-print-duo-4.webp"
          },
          {
            "id": "5",
            "name": "电光蓝 + 碳黑",
            "prompt": "限定两张油墨色版：#173AE3 和 #242321。蓝色主图和高对比信息，不要再引入第三版油墨。",
            "cover": "effects/mono-print-duo-5.webp"
          },
          {
            "id": "6",
            "name": "薄荷绿 + 炭黑",
            "prompt": "限定两张油墨色版：#5EB783 和 #302D2E。绿色图版与深色阅读文字，不要再引入第三版油墨。",
            "cover": "effects/mono-print-duo-6.webp"
          },
          {
            "id": "7",
            "name": "群青 + 安全橙",
            "prompt": "限定两张油墨色版：#263E99 和 #E55D2B。群青承载运动主体，橙色强调路径，不要再引入第三版油墨。",
            "cover": "effects/mono-print-duo-7.webp"
          },
          {
            "id": "8",
            "name": "青蓝 + 砖红",
            "prompt": "限定两张油墨色版：#159DDA 和 #B64032。重复物件或轻快图文结构，不要再引入第三版油墨。",
            "cover": "effects/mono-print-duo-8.webp"
          },
          {
            "id": "9",
            "name": "橘橙 + 岩蓝",
            "prompt": "限定两张油墨色版：#E46C2D 和 #4773A5。节日、市场与大字排版，不要再引入第三版油墨。",
            "cover": "effects/mono-print-duo-9.webp"
          }
        ],
        "when": {
          "ink": [
            "3",
            "4"
          ]
        }
      },
      {
        "id": "layout",
        "name": "印刷版式",
        "choices": [
          {
            "id": "default",
            "name": "随风格",
            "prompt": "",
            "cover": "effects/mono-print-default.webp"
          },
          {
            "id": "1",
            "name": "图像主导",
            "prompt": "以一幅粗网点摄影建立视觉重心，标题在相邻空白处，边缘对齐而不强制居中。",
            "cover": "effects/mono-print-layout-1.webp"
          },
          {
            "id": "2",
            "name": "标本",
            "prompt": "一个或一组同类物件像研究标本一样摆放，采用精确小编号和少量说明。",
            "cover": "effects/mono-print-layout-2.webp"
          },
          {
            "id": "3",
            "name": "宣言",
            "prompt": "以一句短语作为主要图形，控制字间距和行距，极小图像只做反衬。",
            "cover": "effects/mono-print-layout-3.webp"
          },
          {
            "id": "4",
            "name": "物件场",
            "prompt": "从同一主题提取少量重复对象，改变尺寸、方向与间隔，保留一个稳定阅读区。",
            "cover": "effects/mono-print-layout-4.webp"
          },
          {
            "id": "5",
            "name": "叠印",
            "prompt": "让大字与图像局部发生物理套印，显出两色重叠的墨面与层次。",
            "cover": "effects/mono-print-layout-5.webp"
          },
          {
            "id": "6",
            "name": "观察手记",
            "prompt": "小图、细字与充足纸白形成从上到下的缓慢阅读节奏。",
            "cover": "effects/mono-print-layout-6.webp"
          },
          {
            "id": "7",
            "name": "封面",
            "prompt": "将一个有记忆度的主形状与短标题组合成可在缩略图中阅读的出版物封面。",
            "cover": "effects/mono-print-layout-7.webp"
          }
        ]
      },
      {
        "id": "texture",
        "name": "纸面质感",
        "choices": [
          {
            "id": "default",
            "name": "随风格",
            "prompt": "",
            "cover": "effects/mono-print-default.webp"
          },
          {
            "id": "1",
            "name": "半色调",
            "prompt": "用规则细网点表现连续调，深处网点密集，亮处露纸，不加真实彩色渐变。",
            "cover": "effects/mono-print-texture-1.webp"
          },
          {
            "id": "2",
            "name": "Risograph 孔版",
            "prompt": "颗粒状墨层、局部套色轻微错位和露纸，保持细字清晰。",
            "cover": "effects/mono-print-texture-2.webp"
          },
          {
            "id": "3",
            "name": "Cyanotype 蓝晒",
            "prompt": "以深蓝曝光色和浅色负形表现光敏印相，轮廓有微妙的不完全接触。",
            "cover": "effects/mono-print-texture-3.webp"
          },
          {
            "id": "4",
            "name": "Photocopy 复印",
            "prompt": "极少量颗粒团簇与边缘墨粉脱落，保持干净的当代页式构图。",
            "cover": "effects/mono-print-texture-4.webp"
          }
        ]
      }
    ],
    "source": "https://github.com/yanliudesign/mono-color-skill",
    "tags": [
      "illustration",
      "design"
    ]
  },
  {
    "id": "stamp",
    "summary": "把照片与定制图章并排呈现，可选印章轮廓和档案版式。",
    "name": "印章档案",
    "title": "Photo Stamp Archive · 印章摄影档案",
    "atlas": "print",
    "cell": 2,
    "prompt": "将【照片】和一块暖白档案纸直接并置，照片约占 55%，纸区约占 45%。两区以一条直线无缝相接，不相互覆盖。摄影区域忠实保留原图人物、色彩、动作和空间，不增加新物体。纸面仅保留一枚小印章和邻近的短打字机文字，印章组放在指定角落，纸区约七成空白。印章把原图最有辨识度的轮廓变为粗细不均的凸版印迹，具有干墨、局部漏印和磨损边缘；主墨来自源图或指定色。纸面轻微纤维，不污损。平面正视，无渐变、书页、影框、贴纸效果或假水印。",
    "steps": [
      {
        "id": "shape",
        "name": "印章形状",
        "choices": [
          {
            "id": "1",
            "name": "圆印",
            "prompt": "圆形墨圈围合简洁场景剪影，局部断墨但环形仍可辨。",
            "cover": "effects/stamp-shape-1.webp"
          },
          {
            "id": "2",
            "name": "方框印",
            "prompt": "四边完整的正方形墨框内承载压缩后的主体轮廓，角部自然磨损，不画成矩形照片。",
            "cover": "effects/stamp-shape-2.webp"
          },
          {
            "id": "3",
            "name": "全景长印",
            "prompt": "细长横向印章压缩地平线、街道或建筑群，不用细碎写实纹理。",
            "cover": "effects/stamp-shape-3.webp"
          },
          {
            "id": "4",
            "name": "拱形印",
            "prompt": "以拱门或顶部弧形边界形成档案印，内部保留最具身份的景物。",
            "cover": "effects/stamp-shape-4.webp"
          },
          {
            "id": "5",
            "name": "主体异形印",
            "prompt": "不加外框，沿代表性主体轮廓制作小型异形印迹，形状紧凑清晰。",
            "cover": "effects/stamp-shape-5.webp"
          }
        ]
      },
      {
        "id": "layout",
        "name": "拼接方向",
        "choices": [
          {
            "id": "1",
            "name": "左右直拼",
            "prompt": "横幅 4:3，照片居左、档案纸居右；选择右上或右下角放印。",
            "cover": "effects/stamp-layout-1.webp"
          },
          {
            "id": "2",
            "name": "上下直拼",
            "prompt": "竖幅 3:4，照片位于上方，纸面在下；选择左下或右下角。",
            "cover": "effects/stamp-layout-2.webp"
          },
          {
            "id": "3",
            "name": "局部修改",
            "prompt": "仅修改【印章形状/大小/墨色/位置/文字】。原照片、现有裁切、拼接边界、其他区域、画幅及所有未提及细节保持不变。",
            "cover": "effects/stamp-layout-3.webp"
          }
        ]
      }
    ],
    "source": "https://github.com/Dlcccc71913/skill-make-photo-stamp-archive",
    "tags": [
      "illustration",
      "design"
    ]
  },
  {
    "id": "photo-abstract",
    "summary": "从照片或旅途画面提炼色彩、结构与空间节奏。",
    "name": "影像抽象",
    "title": "影像抽象 · 摄影与旅行",
    "atlas": "print",
    "cell": 3,
    "prompt": "",
    "steps": [
      {
        "id": "origin",
        "name": "创作方向",
        "choices": [
          {
            "id": "photo",
            "name": "摄影抽象",
            "prompt": "把【照片】与一张原创极简抽象画组成连续的竖向艺术页。上区展示原照片本身；下区使用干净温暖的浅色纸面。不要用插画描摹照片，而是观察原图的几处重要空间关系：物体间距、方向、前后遮挡、色彩面积与重心。选择一种主要抽象语言，将这些关系重排为少量颜色和形体，必要时加入一两种辅助线迹。让人先看见独立抽象构成，再发现它与照片的联系。原照片不能被重绘、扩展或调色。下区只写一行简短原创标题或无字；纸面保留呼吸空间，不加入无关图标和随机装饰。",
            "cover": "effects/photo-abstract-mark-1.webp"
          },
          {
            "id": "travel",
            "name": "旅行抽象",
            "prompt": "将【旅行照片】中的空间和感受转化为一张独立抽象艺术页。先选择地平线、最重要的建筑或自然形态、运动方向与光线之间的一种关系，提取少量源图颜色，使用大小不同的色面、细线、透叠形状和留白进行重新组合。抽象画应首先具有自洽的构图，不应只是低多边形滤镜或照片描摹。若需要摄影与艺术并排展示，保留原始照片不变，在独立区域放置抽象画，最后无缝拼接。",
            "cover": "effects/travel-scene-1.webp"
          }
        ]
      },
      {
        "id": "mark",
        "name": "抽象标记",
        "choices": [
          {
            "id": "1",
            "name": "几何质量",
            "prompt": "用少量大小不等的平面色块对应主要物体体量、位置和关系，不描摹物体外轮廓。",
            "cover": "effects/photo-abstract-mark-1.webp"
          },
          {
            "id": "2",
            "name": "有机质量",
            "prompt": "以重叠的不规则圆形和柔和色团表达植物、云、灯光或群体的密度与方向。",
            "cover": "effects/photo-abstract-mark-2.webp"
          },
          {
            "id": "3",
            "name": "弧形笔触",
            "prompt": "将原照片中明确的曲线运动变成几笔大小不一的抽象弧线或锥形墨迹。",
            "cover": "effects/photo-abstract-mark-3.webp"
          },
          {
            "id": "4",
            "name": "横向色带",
            "prompt": "利用一至数条间隔不同的细长平面色带记录地平线、水面、楼层与远近关系。",
            "cover": "effects/photo-abstract-mark-4.webp"
          },
          {
            "id": "5",
            "name": "建筑剪影",
            "prompt": "用一两个低细节几何形体保留地标檐线、拱口或塔身的关键识别特征，不描绘砖瓦。",
            "cover": "effects/photo-abstract-mark-5.webp"
          },
          {
            "id": "6",
            "name": "群体节奏",
            "prompt": "把人物缩成连续小墨块，通过高低、疏密和遮挡表达群体关系，不画五官和四肢。",
            "cover": "effects/photo-abstract-mark-6.webp"
          },
          {
            "id": "7",
            "name": "细线与点",
            "prompt": "只保留关键结构轴和少量位置点，适用于低信息场景，不做完整图标系统。",
            "cover": "effects/photo-abstract-mark-7.webp"
          }
        ],
        "when": {
          "origin": [
            "photo"
          ]
        }
      },
      {
        "id": "scene",
        "name": "旅途视角",
        "choices": [
          {
            "id": "1",
            "name": "孤立形态",
            "prompt": "把照片中最清楚的物体转为一个几何或有机形状，置于大面积中性背景，以少量源色体现材质。",
            "cover": "effects/travel-scene-1.webp"
          },
          {
            "id": "2",
            "name": "建筑剪影",
            "prompt": "提炼一栋建筑最鲜明的檐口、塔身或轮廓，减为平面结构，用负形表现门窗和空间关系。",
            "cover": "effects/travel-scene-2.webp"
          },
          {
            "id": "3",
            "name": "固定结构与瞬间光线",
            "prompt": "将建筑主体简化为稳定的几何块面，另以一束颜色、半透明斜带或浮动色斑表达短暂的自然光。",
            "cover": "effects/travel-scene-3.webp"
          },
          {
            "id": "4",
            "name": "安静交错",
            "prompt": "用少量相交但不完全对称的线段与色带传达道路、旅人、桥梁及视线的错过。",
            "cover": "effects/travel-scene-4.webp"
          },
          {
            "id": "5",
            "name": "花雾薄纱",
            "prompt": "从花丛、树影或柔光提取数片低边界感有机色形，形成轻薄遮蔽与透叠，不重画全部花瓣。",
            "cover": "effects/travel-scene-5.webp"
          },
          {
            "id": "6",
            "name": "交叉流",
            "prompt": "让两组色带或线形沿不同方向流动，用相遇、穿越和间隔表现水流、人流或道路。",
            "cover": "effects/travel-scene-6.webp"
          },
          {
            "id": "7",
            "name": "俯瞰城市",
            "prompt": "将远景楼群压缩成高低错落的少量几何区块，用近处大片形态与密集远处形成高度差。",
            "cover": "effects/travel-scene-7.webp"
          },
          {
            "id": "8",
            "name": "岩石海岸",
            "prompt": "用几个有重量的不规则深色体块与一片开阔冷色形成陆海对照，保留真实的岸线方向。",
            "cover": "effects/travel-scene-8.webp"
          },
          {
            "id": "9",
            "name": "冬日塔影",
            "prompt": "以一个纤细垂直形体为轴，大面积冷灰或暖白留空，少量低饱和色点表现冬天的光和地面。",
            "cover": "effects/travel-scene-9.webp"
          }
        ],
        "when": {
          "origin": [
            "travel"
          ]
        }
      }
    ],
    "source": "https://github.com/ZzzLc0405/photo-abstract-editorial",
    "tags": [
      "photography",
      "design"
    ]
  },
  {
    "id": "imagebook",
    "summary": "把照片重绘成蜡笔、水彩、孔版、像素等 24 种媒介风格，支持原图对照。",
    "name": "影像风格书",
    "title": "Albert Imagebook · 照片艺术风格书（24 种）",
    "atlas": "print",
    "cell": 4,
    "prompt": "从【照片】识别真正重要的人、物、动作、相对位置和故事，不改变人物数量或身份。选择下方一种媒介，重新安排画面而不是给全图套滤镜。让简化的环境与可见纸底自然融合，作品内容通常只占画幅的半数左右，避免背景变成满版风景。保持主体自然比例，给形体之间留出空气。默认暖白底、无新增文字、竖版 3:4；除非该风格需要，禁止统一矩形照片框、杂乱贴纸或人工外发光。",
    "steps": [
      {
        "id": "medium",
        "name": "绘画媒介",
        "choices": [
          {
            "id": "1",
            "name": "蜡笔小记",
            "prompt": "以干燥蜡笔、彩铅和不完整的粗线重新绘制原场景；大块松散涂色让纸纹透出，局部略越出轮廓。保留人物姿态和关系，用几笔环境线索而非完整背景。不要光滑矢量或幼儿简笔画。",
            "cover": "imagebook-01.webp"
          },
          {
            "id": "2",
            "name": "轻线丙烯",
            "prompt": "在暖白艺术纸上用纤细铅笔结构和少量不透明丙烯轻刷表达主体；色面小而明确，边缘保留断笔与裸纸。构图轻、稀疏，光线由纸白表现，不铺满背景。",
            "cover": "imagebook-02.webp"
          },
          {
            "id": "3",
            "name": "珐琅拾光",
            "prompt": "将照片关键物件转化为具有细金属分隔线和低调釉面反光的珐琅纪念品插画；使用几种色釉区域和精简外轮廓，小规模布置在纸上。避免塑料玩具质感或复杂徽章文字。",
            "cover": "imagebook-03.webp"
          },
          {
            "id": "4",
            "name": "颜料小岛",
            "prompt": "将关键场景构成一座小型厚涂颜料世界，堆叠的油彩刀痕表现地形、建筑或人物体量。保留真实关系，露出未涂纸底；颜料边缘厚实、局部有实体反光，不画成3D模型或玩具场景。",
            "cover": "imagebook-04.webp"
          },
          {
            "id": "5",
            "name": "笔触叙事",
            "prompt": "用宽松画笔和大小不同的不透明色面重构人物与景物的叙事。使几笔精准的动作轮廓与大片略带纹理的颜料发生关系，保留纸白与绘画节奏；不要机械描边或逼真滤镜。",
            "cover": "imagebook-05.webp"
          },
          {
            "id": "6",
            "name": "照片奇遇",
            "prompt": "保留原照片真实人物、衣物与材质，选择主要主体在浅暖纸面上重新布局，邀请少量细黑线小人围绕它进行一个有趣动作。小人可扶、抬、观察、模仿，但必须与真实对象的接触点和视线一致。让残留背景和色笔边缘逐渐散入纸面，不留完整矩形照片贴片。禁止把真实主体卡通化。",
            "cover": "imagebook-06.webp"
          },
          {
            "id": "7",
            "name": "旅途印记",
            "prompt": "把场景压缩成少量手工橡皮印章式印迹，使用源图主色、干墨缺口、可见套印与手压边缘。使各印迹形成一个旅行记忆主题，不出现伪造邮戳、日期或地名。",
            "cover": "imagebook-07.webp"
          },
          {
            "id": "8",
            "name": "日常贴贴",
            "prompt": "制作一枚主体异形贴纸与最多两枚小型辅助贴纸，使用暖黄、暗蓝、珊瑚或柔绿平涂，深色细描边和浅色切割边。保持自然比例、足够间隔与微弱接触阴影，不做夸张大头表情包。",
            "cover": "imagebook-08.webp"
          },
          {
            "id": "9",
            "name": "粉彩微风",
            "prompt": "使用干性粉彩与柔和色铅笔表现光线，粉末与象牙纸纹交融。以少量桃色、灰紫和淡金色刻画人物关系，边缘自然断开，避免厚涂、塑料光泽及完整背景。",
            "cover": "imagebook-09.webp"
          },
          {
            "id": "10",
            "name": "细线织忆",
            "prompt": "将场景变为象牙色亚麻上的细密丝线刺绣，沿形体方向安排短针与缎面针脚，少量丝线反光。用露出织物表达空白，不添加绣绷、补丁边框或无关花纹。",
            "cover": "imagebook-10.webp"
          },
          {
            "id": "11",
            "name": "水彩晴光",
            "prompt": "用透明水彩薄染和淡铅笔结构重现动作及光线。纸白表现高光，水渍、颜料沉积与干笔边缘自然分布；避免厚实油画、满版铺色和墨线覆盖。",
            "cover": "imagebook-11.webp"
          },
          {
            "id": "12",
            "name": "叠纸诗篇",
            "prompt": "用几层真实彩纸剪切出原景物的主要形状，保留剪切边缘与细微纸厚，色面之间略有重叠。用纸白当背景，阴影只来自层间接触，不变成复杂立体手工模型。",
            "cover": "imagebook-12.webp"
          },
          {
            "id": "13",
            "name": "孔版周末",
            "prompt": "用少量鲜明色版与粗细印刷网点重构场景，让套印偶尔错开，形成具有手作出版物气质的平面构图。主体轮廓明确，不画数字渐变或过度复古污点。",
            "cover": "imagebook-13.webp"
          },
          {
            "id": "14",
            "name": "蓝晒时光",
            "prompt": "将照片关系转化成光敏蓝晒的蓝色印相，深浅蓝和未曝光的纸白建立形体；局部边缘像原物与感光纸接触产生的影子。避免普通蓝色照片滤镜，不用其他鲜艳颜色。",
            "cover": "imagebook-14.webp"
          },
          {
            "id": "15",
            "name": "几笔之间",
            "prompt": "只用少量敏感的手绘线条捕捉关键动作、轮廓和人物距离，保留大片空白；可有一个源图取色的小墨块。不要补齐所有细节，也不要几何矢量般均匀描边。",
            "cover": "imagebook-15.webp"
          },
          {
            "id": "16",
            "name": "周末剪贴",
            "prompt": "像手工剪纸与杂志剪贴一样选择几枚主要图形，保留不规则切边、简洁色面与少量纸片重叠，构成一个轻松故事。避免无关标签和密集 scrapbook。",
            "cover": "imagebook-16.webp"
          },
          {
            "id": "17",
            "name": "字里有海",
            "prompt": "以用户给出的准确短词【文字】作为主体构图，选择与照片记忆有关的少量物件穿插或形成字内空间。色彩克制、字形醒目且完整，不添加额外文案；无指定文字时先提供文字变量。",
            "cover": "imagebook-17.webp"
          },
          {
            "id": "18",
            "name": "清爽漫画",
            "prompt": "用干净清晰的手绘漫画外轮廓和有限平涂色重建真实关系，适度简化五官，保持自然动作。画面具有留白与阅读节奏，不添加对白框、拟声字或多格分镜，除非明确要求。",
            "cover": "imagebook-18.webp"
          },
          {
            "id": "19",
            "name": "复古海报",
            "prompt": "将场景压缩成复古旅游海报式的平面形体，用有限哑光色彩、硬边轮廓与精简透视形成清晰层级；默认无字，不借用现成旅行广告版式。",
            "cover": "imagebook-19.webp"
          },
          {
            "id": "20",
            "name": "夏日套色",
            "prompt": "采用复古有限色套色印刷，细密颗粒、局部油墨套叠及略有错位的形体表现阳光和活动。比孔版周末更侧重均衡的大色块与印刷图像，而不是粗网点装饰。",
            "cover": "imagebook-20.webp"
          },
          {
            "id": "21",
            "name": "几何卡纸",
            "prompt": "以硬边纸形、弧线、矩形、三角和少量颜色概括原始空间。保留人物或物件在场景中的相对尺度；卡纸质感轻微，不做复杂立体阴影。",
            "cover": "imagebook-21.webp"
          },
          {
            "id": "22",
            "name": "像素假日",
            "prompt": "将原图关系改绘成一个小型整齐像素场景，限定色板，所有像素为同一尺寸的方形，不抗锯齿。保留动作、人数和主体轮廓，图像周围为充足留白，不直接对照片马赛克化。",
            "cover": "imagebook-22.webp"
          },
          {
            "id": "23",
            "name": "一扇海风",
            "prompt": "把照片的故事重构在一个简洁的拱形视窗中，以柔和色面或少量绘画质地建立层次；拱形之外为开阔纸白。不要加欧式雕花框或多重相框。",
            "cover": "imagebook-23.webp"
          },
          {
            "id": "24",
            "name": "蓝线贴纸",
            "prompt": "使用深海军蓝的手绘外轮廓和浅色留纸绘制主体，少量源图色点缀，形成边界明确的小型异形贴纸图案。不要黑色粗线、过度卡通化或大面积立体阴影。",
            "cover": "imagebook-24.webp"
          }
        ]
      },
      {
        "id": "layout",
        "name": "输出布局",
        "choices": [
          {
            "id": "1",
            "name": "纯作品",
            "prompt": "只生成艺术作品，无新增文字，画面内容集中且留出纸白。",
            "cover": "effects/imagebook-layout-1.webp"
          },
          {
            "id": "2",
            "name": "上下对照",
            "prompt": "原照片放在上半幅，艺术作品放在下半幅，各占最终画布一半。艺术部分独立生成，再与原文件拼接。",
            "cover": "effects/imagebook-layout-2.webp"
          },
          {
            "id": "3",
            "name": "左右对照",
            "prompt": "原照片在左，艺术作品在右，各占一半，不重画原照片。",
            "cover": "effects/imagebook-layout-3.webp"
          }
        ]
      }
    ],
    "source": "https://github.com/AlbertAZ1992/albert-imagebook",
    "cover": "imagebook-11.webp",
    "tags": [
      "photography",
      "design"
    ]
  },
  {
    "id": "fruit-doodle",
    "summary": "用稚拙的手绘线条画角色和物件，适合俏皮的产品小故事。",
    "name": "稚拙手绘",
    "title": "Heytea-style · 稚拙手绘与产品互动",
    "atlas": "print",
    "cell": 5,
    "prompt": "采用有手绘纸感的稚拙插画，突出主体和材料关系。根据用户指定的产品或角色工作。",
    "steps": [
      {
        "id": "deliverable",
        "name": "作品类型",
        "choices": [
          {
            "id": "1",
            "name": "带字图文海报",
            "prompt": "把【真实产品或生活照片】作为主要视觉，背景转成简洁暖白纸面。让歪扭黑色手绘大字【准确标题】参与构图，周围一两处稚拙小人用动作解释产品的口味或特性。保留实物纹理与识别度，拒绝品牌现成图标、矢量平滑线条、满版涂鸦和广告模板。",
            "cover": "effects/fruit-doodle-deliverable-1.webp"
          },
          {
            "id": "2",
            "name": "无字故事海报",
            "prompt": "不写任何新字，使用几位极小的黑线角色与真实物体展开一个明确小故事，例如扶住杯子、搬运果实或偷看光影。让动作和接触点承担原本标题的含义，重新构图而不是简单删除带字版文字。",
            "cover": "effects/fruit-doodle-deliverable-2.webp"
          },
          {
            "id": "3",
            "name": "风味小怪兽身份稿",
            "prompt": "观察【食物/饮品】的味道、主要色彩、材质、内部层次与配料关系；设计一只独立虚构小怪兽，采用不规则手绘轮廓、两手两腿、简洁五官和固定的风味特征。不要直接把容器当身体，也不要套用既有商业 IP。干净背景、全身清楚、无字，便于后续复用。",
            "cover": "effects/fruit-doodle-deliverable-3.webp"
          },
          {
            "id": "4",
            "name": "写实卡通桌宠身份稿",
            "prompt": "将【实物】的关键外形转化为一个亲切但不幼态的卡通角色，保留可辨识的实物结构、质地和色彩。赋予简单脸与合理肢体，正面全身站立，透明或纯色干净背景。",
            "cover": "effects/fruit-doodle-deliverable-4.webp"
          },
          {
            "id": "5",
            "name": "小怪兽与真实产品融合",
            "prompt": "使用已确认的小怪兽角色参考和原始实物照片，保持角色的体型、脸、颜色、材质和肢体数量不变，仅调整姿态。设计一个明确动作与真实产品互动，接触点、视线及局部遮挡合理。产品依然是写实照片，角色仍为手绘。可选择有字/无字，不让角色成为随机贴纸。",
            "agent": "查看工作区中的产品参考图，先确认真实材质、比例和主次，再规划角色与产品的互动。",
            "cover": "effects/fruit-doodle-deliverable-5.webp"
          },
          {
            "id": "6",
            "name": "动作参考图",
            "prompt": "依据已确认角色制作同一身份的动作帧参考，选择一个指定动作，如待机、挥手、行走或开心跳跃。每帧等尺寸，背景一致，角色体型及配色不变，动作清晰且不裁切。实际可运行桌宠需原仓库运行器、透明角色包及动作验证，单张生成图不能替代。",
            "agent": "根据现有角色资料整理可复用的姿态和表情，保持各动作中的角色身份一致。",
            "cover": "effects/fruit-doodle-deliverable-6.webp"
          }
        ]
      }
    ],
    "source": "https://github.com/Hchen1218/heytea-style",
    "tags": [
      "illustration",
      "design"
    ]
  },
  {
    "id": "crt",
    "summary": "用早期电脑的位图、窗口和荧光配色组织主视觉。",
    "name": "复古屏幕",
    "title": "TaiT CRT Interface · 复古计算机界面",
    "atlas": "print",
    "cell": 6,
    "prompt": "把【主体或参考照片】重构为一张早期 Macintosh / Minitel 时代的成熟位图编辑插画。每个主要人物或物件只保留几个身份线索，重新设计为鲜明的方形像素轮廓、面具般的五官和相互咬合的大色面，不直接把照片像素化。人物比例允许有表现力的夸张，保持原有主体数量和动作关系。主角作为无边框的系统壁纸，大约覆盖画面的六至八成；前景布置 3–6 个不等大的系统窗口，其中 1–3 个窗口仅显示有意义的局部特征，不重复完整主体。顶端设置连续菜单条、一个打开的法语下拉菜单和唯一光标；右上标题栏保留准确小写署名 tait-crt-interface-skill。所有形体、窗口边框、文字、图标与数据共享一个方形像素网格，色彩严格限定为指定色卡。以硬边色面表现体积，必要时仅在非皮肤表面用局部棋盘格；脸、手等皮肤完全平涂。让外缘出现清楚的 CRT 球面弯曲与压缩，屏幕内保留扫描线、轻微错位和短拖影。光效通过有限色版而不是柔滑渐变表达。不画显示器外壳、房间、现代软件 UI、写实像素人像或可爱游戏精灵。输出【比例】。",
    "steps": [
      {
        "id": "template",
        "name": "主体模板",
        "choices": [
          {
            "id": "1",
            "name": "街头怪诞",
            "prompt": "主体采用地下街头朋克刊物的怪诞编辑漫画。以原有发型、衣着轮廓或物件中一个关键特征夸张放大，四肢钝而不对称，脸像面具，轮廓带硬折角；紧凑全身约占七成，图形带有荒诞的成年时尚态度。仅在必要形体使用一段粗阶梯弧，不用棋盘中间调，不凭空增加时尚道具。",
            "cover": "effects/crt-template-1.webp"
          },
          {
            "id": "2",
            "name": "巨像符号",
            "prompt": "采用极近的头部、现有手部或关键物件裁切，最强的识别特征放大到近乎图腾化，躯干和辅助轮廓压缩为几块色面；主体约占八成。将表情设计成硬边、偏心的面具式符号，允许一处夸张动作，避免萌系大头。配三到四个小窗口，不用棋盘中间调。若是物件或动物，不强行发明手或眼。",
            "cover": "effects/crt-template-2.webp"
          },
          {
            "id": "3",
            "name": "冷面几何",
            "prompt": "以冷静、疏离的编辑式几何剪影重绘主体，细长钝直的肢体、窄面具、矩形、梯形和斜切平面互相连接。完整或紧凑全身约占七成；同组人物使用统一几何语言但保持身份区分，删除曲线、装饰纹样和情绪化细节，不用棋盘中间调。",
            "cover": "effects/crt-template-3.webp"
          },
          {
            "id": "4",
            "name": "自由变体",
            "prompt": "不锁定三种模板中的任意一个，根据参考对象选取最合适的比例夸张、轮廓形状与空间关系；保持成熟位图编辑漫画，而非照片滤镜。",
            "cover": "effects/crt-template-4.webp"
          }
        ]
      },
      {
        "id": "palette",
        "name": "屏幕配色",
        "choices": [
          {
            "id": "1",
            "name": "经典",
            "prompt": "色彩严格限定为 #dee4e0 / #2e382d。灰白底与深苔绿强对比，两色塑造早期终端。用其中最亮和最暗的颜色建立结构，其他颜色分配给辅助平面及 UI；无独立中间灰、额外色相或平滑渐变。",
            "cover": "effects/crt-palette-1.webp"
          },
          {
            "id": "2",
            "name": "粉黛",
            "prompt": "色彩严格限定为 #f2d1d7 / #7a3f43。浅粉与暗红褐，柔色但硬几何。用其中最亮和最暗的颜色建立结构，其他颜色分配给辅助平面及 UI；无独立中间灰、额外色相或平滑渐变。",
            "cover": "effects/crt-palette-2.webp"
          },
          {
            "id": "3",
            "name": "极客01",
            "prompt": "色彩严格限定为 #f2fcf6 / #485446 / #111e16 / #13f81f。近黑绿色结构，荧光绿只做关键激活信号。用其中最亮和最暗的颜色建立结构，其他颜色分配给辅助平面及 UI；无独立中间灰、额外色相或平滑渐变。",
            "cover": "effects/crt-palette-3.webp"
          },
          {
            "id": "4",
            "name": "极客02",
            "prompt": "色彩严格限定为 #e8e5df / #2ca770 / #0d3d2d / #3e6a9e。米白、双绿与沉静蓝，实验室式冷感。用其中最亮和最暗的颜色建立结构，其他颜色分配给辅助平面及 UI；无独立中间灰、额外色相或平滑渐变。",
            "cover": "effects/crt-palette-4.webp"
          },
          {
            "id": "5",
            "name": "复古01",
            "prompt": "色彩严格限定为 #efca54 / #5d9f58 / #e870a1 / #bbb8a5 / #49473c。黄、绿、粉形成复古印刷对比，灰褐稳定结构。用其中最亮和最暗的颜色建立结构，其他颜色分配给辅助平面及 UI；无独立中间灰、额外色相或平滑渐变。",
            "cover": "effects/crt-palette-5.webp"
          },
          {
            "id": "6",
            "name": "复古02",
            "prompt": "色彩严格限定为 #e5e2be / #ef8a45 / #317e50 / #8e6442 / #35342f。淡米、橙、绿和褐色的旧终端色调。用其中最亮和最暗的颜色建立结构，其他颜色分配给辅助平面及 UI；无独立中间灰、额外色相或平滑渐变。",
            "cover": "effects/crt-palette-6.webp"
          },
          {
            "id": "7",
            "name": "游戏01",
            "prompt": "色彩严格限定为 #22e6da / #fabf37 / #e90cbe / #2a4ac5 / #1d2c6b。青、黄、洋红与双蓝的高饱和游戏色。用其中最亮和最暗的颜色建立结构，其他颜色分配给辅助平面及 UI；无独立中间灰、额外色相或平滑渐变。",
            "cover": "effects/crt-palette-7.webp"
          },
          {
            "id": "8",
            "name": "游戏02",
            "prompt": "色彩严格限定为 #e7f5fe / #7bd699 / #3bc4c4 / #c97979 / #29383a。浅蓝白、柔绿、青色、灰红和深灰绿。用其中最亮和最暗的颜色建立结构，其他颜色分配给辅助平面及 UI；无独立中间灰、额外色相或平滑渐变。",
            "cover": "effects/crt-palette-8.webp"
          },
          {
            "id": "9",
            "name": "如图",
            "prompt": "从【参考照片】的氛围、明暗与原生色中挑选 2–5 个离散颜色，必须包含一个足够清楚的明暗对比组合。不直接继承照片所有色彩；主体、文字、界面和信号效果全部使用这套色板。",
            "cover": "effects/crt-palette-9.webp"
          }
        ]
      },
      {
        "id": "variation",
        "name": "画面变体",
        "choices": [
          {
            "id": "default",
            "name": "随风格",
            "prompt": "",
            "cover": "effects/crt-default.webp"
          },
          {
            "id": "1",
            "name": "壁纸位置",
            "prompt": "主视觉靠左 / 靠右 / 上方裁切 / 从下方升起 / 左斜线 / 右斜线。",
            "cover": "effects/crt-variation-1.webp"
          },
          {
            "id": "2",
            "name": "主体裁切",
            "prompt": "头部与现有手势 / 头肩 / 半身 / 紧凑全身 / 侧面大色块 / 物件展开。",
            "cover": "effects/crt-variation-2.webp"
          },
          {
            "id": "3",
            "name": "主体覆盖率",
            "prompt": "60% / 70% / 80%；80% 主体配 3–4 窗口，6 窗口配 60%–70% 主体。",
            "cover": "effects/crt-variation-3.webp"
          },
          {
            "id": "4",
            "name": "窗口数量",
            "prompt": "稀疏3窗 / 平衡4窗 / 分层5窗 / 受控6窗。",
            "cover": "effects/crt-variation-4.webp"
          },
          {
            "id": "5",
            "name": "窗口分布",
            "prompt": "对角角落 / 不对称 L 形 / 阶梯错落 / 稀疏环绕 / 分离诊断区 / 角部爆发 / 底层交叉。",
            "cover": "effects/crt-variation-5.webp"
          },
          {
            "id": "6",
            "name": "窗口层级",
            "prompt": "一大一中一小 / 一大两中一小 / 一大一中三小 / 一大两中三小。",
            "cover": "effects/crt-variation-6.webp"
          },
          {
            "id": "7",
            "name": "主应用",
            "prompt": "命令终端 / 文件浏览器 / 数据表 / 图表 / 警告弹窗 / 设置窗。",
            "cover": "effects/crt-variation-7.webp"
          },
          {
            "id": "8",
            "name": "局部提取数量",
            "prompt": "一个特征 / 两个不等大的特征 / 三个递减特征。局部窗算入总窗数，不重复完整人物。",
            "cover": "effects/crt-variation-8.webp"
          },
          {
            "id": "9",
            "name": "局部窗形状",
            "prompt": "方形+宽窗 / 竖窗+方形 / 宽窗+竖窗 / 方形+宽窗+竖窗。",
            "cover": "effects/crt-variation-9.webp"
          },
          {
            "id": "10",
            "name": "漫画处理",
            "prompt": "角形终端漫画 / 位图编辑剪影 / 工业怪诞人物 / 面具式象征肖像。",
            "cover": "effects/crt-variation-10.webp"
          },
          {
            "id": "11",
            "name": "夸张方式",
            "prompt": "主特征放大+身体压缩 / 五官间距+偏心头形 / 方块肢体+姿态折角 / 识别物件放大+身体简化 / 怪诞面具+漫画失衡。",
            "cover": "effects/crt-variation-11.webp"
          },
          {
            "id": "12",
            "name": "几何语言",
            "prompt": "直角正交 / 对角斜切 / 低面数倒角 / 必要的一段粗阶梯弧。",
            "cover": "effects/crt-variation-12.webp"
          },
          {
            "id": "13",
            "name": "中间调",
            "prompt": "无（默认）/ 非皮肤曲面局部 / 相接平面区分 / 遮挡前后区分 / 非皮肤背景块。仅用最亮最暗两色规则棋盘，不铺满画面。",
            "cover": "effects/crt-variation-13.webp"
          },
          {
            "id": "14",
            "name": "明暗极性",
            "prompt": "浅底深图 / 深底浅图 / 局部明暗分区。色卡并不强制明暗极性。",
            "cover": "effects/crt-variation-14.webp"
          },
          {
            "id": "15",
            "name": "信号侧重",
            "prompt": "短暂残影 / 行抖动 / 同步故障带 / 边缘噪点 / 一像素错位。无论选什么，外侧 CRT 曲率保留。",
            "cover": "effects/crt-variation-15.webp"
          },
          {
            "id": "16",
            "name": "窗口内信息",
            "prompt": "选择与主题有关的终端代码、抽象图表、六轴能力图、剖面、化学符号、场记板等。没有真实数据时只生成示意符号，不伪造具体检测结果。",
            "cover": "effects/crt-variation-16.webp"
          }
        ]
      }
    ],
    "source": "https://github.com/TaiT-tt/tait-crt-interface-skill",
    "tags": [
      "illustration",
      "games"
    ]
  },
  {
    "id": "americana",
    "summary": "用胶片色调和电影构图写出美式复古氛围，可选五种叙事方向。",
    "name": "美式复古",
    "title": "Cinematic Americana · 电影美式复古五谱系",
    "atlas": "print",
    "cell": 7,
    "prompt": "围绕【主题】创作一张原创电影感影像或海报，让一个真实可拍摄的场景同时容纳两种矛盾情绪。人物为虚构或授权主体。优先明确场景中的一处物件、一种光线和一条构图关系，而不是堆砌复古符号。选择下列一种摄影谱系，结合实际环境决定焦距、曝光、印相和色彩。保持克制的胶片颗粒和有目的的留白。若加标题，提前规划文字区域，只保留指定文字；不借用现成专辑排版、不加歌词、名人肖像或官方品牌标记。",
    "steps": [
      {
        "id": "genre",
        "name": "电影谱系",
        "choices": [
          {
            "id": "1",
            "name": "仪式化郊区",
            "prompt": "构建一个阳光明亮却情绪空旷的美国郊区场景：虚构人物在住宅前、花园或泳池旁，以庄重正面姿态或无人对称构图呈现。让精致旧式服饰与平凡建筑形成反差。晴空蓝、奶白、墨蓝和少量暗红组织色彩；低视平线使主体具有纪念碑感。使用干净的模拟胶片光线、轻微印相质感。海报标题采用开阔字距的罗马式衬线大写。避免棕黄滤镜或豪华旅行广告。",
            "cover": "effects/americana-genre-1.webp"
          },
          {
            "id": "2",
            "name": "公路黑色电影",
            "prompt": "将【主题】置于干燥公路边的真实建筑、车身或荒漠坡地中，以部分遮挡、偏心裁切与大片不安的空地表现距离。强烈日照产生硬阴影，照片为高反差黑白，带极淡烟草色化学暖调和真实颗粒。主体脆弱而保持尊严，构图不对称，焦点处于被环境压迫的位置。可用窄体大写或朴素衬线标题；不要霓虹、恐怖妆效、舞台烟雾或普通时尚黑白大片。",
            "cover": "effects/americana-genre-2.webp"
          },
          {
            "id": "3",
            "name": "复古彩色梦境",
            "prompt": "在虚构的旧汽车旅馆、海滨公路或池畔搭建一个静止而略显荒诞的场面。以褪珊瑚色、泳池青、奶油色和少量粉黄交织成有距离感的夏日彩色胶片；人物采用从容侧身或无人物静物，利用一个花卉、望远镜或真实出行物件组织叙事。柔焦只出现在光晕与远处，主物件仍清楚。标题可使用高反差细衬线，拒绝甜美度假宣传、怀旧贴纸或艳俗拼贴。",
            "cover": "effects/americana-genre-3.webp"
          },
          {
            "id": "4",
            "name": "海岸绘画感",
            "prompt": "用开阔海面、旧木甲板或海岸线建立大尺度，与近处一个人物手势或私人遗留物形成亲密对照。以海蓝、帆布白、旧青绿、灰红及烟灰组成节制色彩。基础是模拟摄影，局部天空或远景允许一处清晰可见的手绘颜料介入，使摄影与绘画产生有意冲突。以不对称留白和开放地平线安排文字。拒绝海滨旅游广告、航海图标或纯粹插画滤镜。",
            "cover": "effects/americana-genre-4.webp"
          },
          {
            "id": "5",
            "name": "家庭记忆",
            "prompt": "用朴素私人视角观察【人物或物件】，例如门廊、家中桌面、旧座椅、匿名家庭照片或花园。光线来自家庭照明、阴天窗光或轻微直闪，裁切允许不完美。配色以淡牛仔蓝、木褐、旧白、蜡烛色和一点暗红构成；纸面微褪但不过度泛黄。让一个普通物件承担离别、信仰、继承或记忆，而不是用文字解释。标题小而文学化，避免婚礼风、乡村布景和怀旧贴纸。",
            "cover": "effects/americana-genre-5.webp"
          }
        ]
      },
      {
        "id": "intensity",
        "name": "复古强度",
        "choices": [
          {
            "id": "1",
            "name": "轻量",
            "prompt": "只选一种年代视觉线索，材质和色彩轻度介入，整体保持现代、中性。",
            "cover": "effects/americana-intensity-1.webp"
          },
          {
            "id": "2",
            "name": "明显",
            "prompt": "设置一个可见的情绪矛盾，再用两种不同类别的线索和自然模拟胶片表面强化它。",
            "cover": "effects/americana-intensity-2.webp"
          },
          {
            "id": "3",
            "name": "浓郁",
            "prompt": "让场景、构图和色彩至少三个维度共同表达同一情绪，不加入与主风格无关的装饰；仍然不复制现成作品。",
            "cover": "effects/americana-intensity-3.webp"
          }
        ]
      },
      {
        "id": "blend",
        "name": "叠加谱系",
        "choices": [
          {
            "id": "default",
            "name": "随风格",
            "prompt": "",
            "cover": "effects/americana-default.webp"
          },
          {
            "id": "1",
            "name": "仪式化郊区",
            "prompt": "构建一个阳光明亮却情绪空旷的美国郊区场景：虚构人物在住宅前、花园或泳池旁，以庄重正面姿态或无人对称构图呈现。让精致旧式服饰与平凡建筑形成反差。晴空蓝、奶白、墨蓝和少量暗红组织色彩；低视平线使主体具有纪念碑感。使用干净的模拟胶片光线、轻微印相质感。海报标题采用开阔字距的罗马式衬线大写。避免棕黄滤镜或豪华旅行广告。",
            "cover": "effects/americana-blend-1.webp"
          },
          {
            "id": "2",
            "name": "公路黑色电影",
            "prompt": "将【主题】置于干燥公路边的真实建筑、车身或荒漠坡地中，以部分遮挡、偏心裁切与大片不安的空地表现距离。强烈日照产生硬阴影，照片为高反差黑白，带极淡烟草色化学暖调和真实颗粒。主体脆弱而保持尊严，构图不对称，焦点处于被环境压迫的位置。可用窄体大写或朴素衬线标题；不要霓虹、恐怖妆效、舞台烟雾或普通时尚黑白大片。",
            "cover": "effects/americana-blend-2.webp"
          },
          {
            "id": "3",
            "name": "复古彩色梦境",
            "prompt": "在虚构的旧汽车旅馆、海滨公路或池畔搭建一个静止而略显荒诞的场面。以褪珊瑚色、泳池青、奶油色和少量粉黄交织成有距离感的夏日彩色胶片；人物采用从容侧身或无人物静物，利用一个花卉、望远镜或真实出行物件组织叙事。柔焦只出现在光晕与远处，主物件仍清楚。标题可使用高反差细衬线，拒绝甜美度假宣传、怀旧贴纸或艳俗拼贴。",
            "cover": "effects/americana-blend-3.webp"
          },
          {
            "id": "4",
            "name": "海岸绘画感",
            "prompt": "用开阔海面、旧木甲板或海岸线建立大尺度，与近处一个人物手势或私人遗留物形成亲密对照。以海蓝、帆布白、旧青绿、灰红及烟灰组成节制色彩。基础是模拟摄影，局部天空或远景允许一处清晰可见的手绘颜料介入，使摄影与绘画产生有意冲突。以不对称留白和开放地平线安排文字。拒绝海滨旅游广告、航海图标或纯粹插画滤镜。",
            "cover": "effects/americana-blend-4.webp"
          },
          {
            "id": "5",
            "name": "家庭记忆",
            "prompt": "用朴素私人视角观察【人物或物件】，例如门廊、家中桌面、旧座椅、匿名家庭照片或花园。光线来自家庭照明、阴天窗光或轻微直闪，裁切允许不完美。配色以淡牛仔蓝、木褐、旧白、蜡烛色和一点暗红构成；纸面微褪但不过度泛黄。让一个普通物件承担离别、信仰、继承或记忆，而不是用文字解释。标题小而文学化，避免婚礼风、乡村布景和怀旧贴纸。",
            "cover": "effects/americana-blend-5.webp"
          }
        ],
        "exclude": "genre"
      },
      {
        "id": "media",
        "name": "输出媒介",
        "choices": [
          {
            "id": "default",
            "name": "随风格",
            "prompt": "",
            "cover": "effects/americana-default.webp"
          },
          {
            "id": "1",
            "name": "普通摄影",
            "prompt": "照片为唯一视觉主体，无标题或图形覆盖；以真实物件与光线产生电影叙事。",
            "cover": "effects/americana-media-1.webp"
          },
          {
            "id": "2",
            "name": "竖版电影海报",
            "prompt": "2:3；事先安排一块不抢主体的标题区，仅使用准确标题与必要信息，衬线展示字体配克制的小字。",
            "cover": "effects/americana-media-2.webp"
          },
          {
            "id": "3",
            "name": "手机壁纸",
            "prompt": "9:19.5 或指定屏幕比；顶部约四分之一留给时钟，底部留给 Dock，主物件位于中部，不添加文字和假系统图标。",
            "cover": "effects/americana-media-3.webp"
          },
          {
            "id": "4",
            "name": "桌面壁纸",
            "prompt": "16:9；使图标区域安静，在侧边保留清晰视觉支点，避免标题和 Dock 模拟。",
            "cover": "effects/americana-media-4.webp"
          },
          {
            "id": "5",
            "name": "网站视觉方向稿",
            "prompt": "16:9 桌面 UI 视觉稿，内容围绕清楚的导航、主标题、主体图像、正文、产品或作品预览和可读按钮。把主风格转化为字体、色彩和图片材质，不把网页画成一张难阅读的海报。只生成静态效果图，实际响应式交互需另行实现。",
            "cover": "effects/americana-media-5.webp"
          }
        ]
      }
    ],
    "source": "https://github.com/shirleylana/cinematic-americana-design-skill",
    "tags": [
      "photography",
      "illustration"
    ]
  },
  {
    "id": "restaged",
    "summary": "以真实摄影质感呈现尺度、空间或重力的反常变化。",
    "name": "现实重构",
    "title": "Reality Restaged · 现实重构",
    "atlas": "print",
    "cell": 8,
    "prompt": "根据【照片或主题】创作一幅具有纪实摄影可信度的超现实影像。保留主体可辨认的身份、衣物、姿态与文化语境，删除无意义的环境杂物，将场景重构为由少量巨大平面、建筑结构及精确光线组成的舞台。选择一个唯一的不可能关系作为画面命题：尺度、空间、建筑、影子、重复、重力、反射或缺席。其他一切仍符合现实摄影逻辑。使用两至四色建立整体秩序，保留大片负空间与可读的空间距离。自然镜头透视、真实材质、接触阴影和模拟摄影微粒；不要生成廉价奇幻CG、无缘由的巨物、文字和水印。",
    "steps": [
      {
        "id": "mechanism",
        "name": "重构机制",
        "choices": [
          {
            "id": "1",
            "name": "尺度",
            "prompt": "把场景中一个本来很普通但与主体有关的实物放大至纪念碑尺度，或压缩主体在场地中的相对尺寸。用真实的透视、地面接触与光照建立可信比例；不额外增加第二处尺度奇观。",
            "cover": "effects/restaged-mechanism-1.webp"
          },
          {
            "id": "2",
            "name": "空间",
            "prompt": "将原环境延展为看似真实却超出常规距离的空间，利用异常漫长的道路、墙面、色场或地平线改变人物与世界的关系。保持原主体尺度及动作。",
            "cover": "effects/restaged-mechanism-2.webp"
          },
          {
            "id": "3",
            "name": "建筑",
            "prompt": "以极少的巨型门洞、楼板、坡道或立面重建真实场景，使建筑本身成为概念性装置。结构边缘严格、表面可信，人和建筑之间具有明确尺度与动线。",
            "cover": "effects/restaged-mechanism-3.webp"
          },
          {
            "id": "4",
            "name": "影子",
            "prompt": "主体与光源依然写实，让唯一一处阴影产生有意义的错位、延伸或形态反转。保留其他影子的正常投射方向和软硬变化，不使用随意黑色图形。",
            "cover": "effects/restaged-mechanism-4.webp"
          },
          {
            "id": "5",
            "name": "重复",
            "prompt": "围绕同一个来源于真实场景的对象建立有节奏的重复结构，通过间距、消失点与疏密产生一种近乎不可能的秩序。保持一位主要人物或唯一事件，不随意克隆人物。",
            "cover": "effects/restaged-mechanism-5.webp"
          },
          {
            "id": "6",
            "name": "重力",
            "prompt": "仅让一个关键物体以异常方向悬停、倒置或失去支撑；其材质重量、光线及周围环境仍为真实世界，避免漂浮碎片堆砌。",
            "cover": "effects/restaged-mechanism-6.webp"
          },
          {
            "id": "7",
            "name": "反射",
            "prompt": "选择水面、镜面或抛光表面，使其映出一个与现实存在明确差异但语义相关的场景。透视、边缘、物理反光在其他部分保持合理。",
            "cover": "effects/restaged-mechanism-7.webp"
          },
          {
            "id": "8",
            "name": "缺席",
            "prompt": "删除一个本应存在的核心物件或人物，仅保留由它留下的空位、轮廓、物理痕迹或环境反应。让空白成为主角，而不是依靠文字解释。",
            "cover": "effects/restaged-mechanism-8.webp"
          }
        ]
      },
      {
        "id": "palette",
        "name": "选择配色",
        "choices": [
          {
            "id": "default",
            "name": "随风格",
            "prompt": "",
            "cover": "effects/restaged-palette-default.webp"
          },
          {
            "id": "1",
            "name": "钴蓝 × 朱红",
            "prompt": "用钴蓝建立主空间，朱红只用于关键结构或叙事锚点；可保留黑白中性色，表现冷静巨幕与紧张焦点，不要平均分色。",
            "cover": "effects/restaged-palette-1.webp"
          },
          {
            "id": "2",
            "name": "深青 × 陶土红",
            "prompt": "用深青建立主空间，陶土红只用于关键结构或叙事锚点；可保留黑白中性色，表现城市与地景的对照，不要平均分色。",
            "cover": "effects/restaged-palette-2.webp"
          },
          {
            "id": "3",
            "name": "赭黄 × 酒红",
            "prompt": "用赭黄建立主空间，酒红只用于关键结构或叙事锚点；可保留黑白中性色，表现干燥地表与深层情绪，不要平均分色。",
            "cover": "effects/restaged-palette-3.webp"
          },
          {
            "id": "4",
            "name": "安全橙 × 近黑",
            "prompt": "用安全橙建立主空间，近黑只用于关键结构或叙事锚点；可保留黑白中性色，表现工业尺度与硬阴影，不要平均分色。",
            "cover": "effects/restaged-palette-4.webp"
          },
          {
            "id": "5",
            "name": "奶白 × 深蓝",
            "prompt": "用奶白建立主空间，深蓝只用于关键结构或叙事锚点；可保留黑白中性色，表现纪念碑式极简，不要平均分色。",
            "cover": "effects/restaged-palette-5.webp"
          },
          {
            "id": "6",
            "name": "蓝绿 × 暖红",
            "prompt": "用蓝绿建立主空间，暖红只用于关键结构或叙事锚点；可保留黑白中性色，表现人与现代建筑的对比，不要平均分色。",
            "cover": "effects/restaged-palette-6.webp"
          },
          {
            "id": "7",
            "name": "灰黄 × 暗绯红",
            "prompt": "用灰黄建立主空间，暗绯红只用于关键结构或叙事锚点；可保留黑白中性色，表现旧印刷与孤独感，不要平均分色。",
            "cover": "effects/restaged-palette-7.webp"
          },
          {
            "id": "8",
            "name": "沙米色 × 饱和蓝",
            "prompt": "用沙米色建立主空间，饱和蓝只用于关键结构或叙事锚点；可保留黑白中性色，表现荒漠和空旷空间，不要平均分色。",
            "cover": "effects/restaged-palette-8.webp"
          }
        ]
      }
    ],
    "source": "https://github.com/traveler0621/reality-restaged",
    "tags": [
      "photography"
    ]
  },
  {
    "id": "culture",
    "summary": "用中文编辑排版、摄影与留白呈现建筑、器物和地方文化。",
    "name": "文化营造",
    "title": "归藏营造 · 东方文化编辑设计",
    "atlas": "editorial",
    "cell": 2,
    "prompt": "以【照片/文化主题】制作一张当代中文文化出版物海报。尊重真实建筑、器物、地方工艺及人物的身份，保留具有辨识度的结构、尺度、材料和时代信息；不得把不同朝代的建筑细节随机拼合。以一个明确视觉主角组织背景色块、留白及中文标题，让摄影、文字和图形存在有意的空间穿插。字体采用有设计感的中文展示字形，笔画、字面、行列与主题气质统一；不伪造古文、地点、年代或题记。文字仅使用【准确标题和信息】。颜色来自原始实景或指定文化语境，克制并具有现代秩序，不堆积祥云、灯笼、印章和伪古董纹样。",
    "steps": [
      {
        "id": "framing",
        "name": "构图方向",
        "choices": [
          {
            "id": "default",
            "name": "随风格",
            "prompt": "",
            "cover": "effects/culture-framing-default.webp"
          },
          {
            "id": "1",
            "name": "正立面",
            "prompt": "保留建筑的真实对称轴、屋檐层级与开间，以正面结构建立秩序，让大标题与建筑轴线形成错位。",
            "cover": "effects/culture-framing-1.webp"
          },
          {
            "id": "2",
            "name": "仰视",
            "prompt": "强调真实檐口、柱梁、斗拱与向上的透视关系，以天空留白安排文字，不虚构结构。",
            "cover": "effects/culture-framing-2.webp"
          },
          {
            "id": "3",
            "name": "对角",
            "prompt": "借助原照片中的斜向屋顶、坡道或街巷建立动势，辅以少量大色面。",
            "cover": "effects/culture-framing-3.webp"
          },
          {
            "id": "4",
            "name": "框景",
            "prompt": "利用实际存在的门洞、窗格、柱列或枝叶组织内外层次，保留远处主体的身份。",
            "cover": "effects/culture-framing-4.webp"
          },
          {
            "id": "5",
            "name": "局部构件",
            "prompt": "聚焦一个真实的梁枋、瓦当、门钉、雕花或其他器物细节，利用极近摄影与简单放大图形揭示结构。",
            "cover": "effects/culture-framing-5.webp"
          },
          {
            "id": "6",
            "name": "环境叙事",
            "prompt": "保留建筑与山水、街道、人群的真实尺度关系，用最少的字体及色面呈现地方感。",
            "cover": "effects/culture-framing-6.webp"
          },
          {
            "id": "7",
            "name": "地方店铺与饮食",
            "prompt": "真实店面或食物成为主体，保留其材料、容器、招牌和生活痕迹，只写用户确认的信息，排版现代简洁。",
            "cover": "effects/culture-framing-7.webp"
          },
          {
            "id": "8",
            "name": "多图合一",
            "prompt": "分析多个照片的方向、光线和身份线索，围绕同一主题构成单一连贯的视觉场景，而非等大九宫格；无法确定真实关系时明确采用拼贴。",
            "agent": "查看已上传的照片，识别共享的主体、光线及视角，安排可理解的组合关系。",
            "cover": "effects/culture-framing-8.webp"
          },
          {
            "id": "9",
            "name": "3×3 分镜探索",
            "prompt": "用同一主题、字体、色板和视觉身份建立九个小型概念分镜，每格探索不同景别及主体位置；这是构图探索稿，不是最终海报。",
            "agent": "维持同一套视觉身份，规划九个各自可辨的取景和景别，再整理成一份连贯分镜提示词。",
            "cover": "effects/culture-framing-9.webp"
          }
        ]
      }
    ],
    "source": "https://github.com/op7418/guizang-yingzao-skill",
    "tags": [
      "photography",
      "design"
    ]
  },
  {
    "id": "editorial",
    "summary": "用清晰的主视觉和精细的排版设计科技或文化主题封面。",
    "name": "编辑封面",
    "title": "OpenAI Editorial Cover · 编辑封面九式",
    "atlas": "editorial",
    "cell": 3,
    "prompt": "围绕【概念/产品/文章主题】制作一张现代科技与文化编辑封面。使用明确主视觉、成熟的无衬线字体、精确的字距与充足留白。将主题转译成一个具有真实材质或明确语义的图形，避免一般科技模板的无意义电路和渐变球。使用指定色彩、画幅【1:1 / 16:9 / 4:5】与内容模式【纯图片 / 准确标题 / 已上传品牌或界面素材】。只保留用户提供的文字；如使用标志，须由用户提供并获授权。",
    "steps": [
      {
        "id": "family",
        "name": "封面风格",
        "choices": [
          {
            "id": "1",
            "name": "Cool Optical 冷色光学",
            "prompt": "使用冰蓝、青、钴蓝及冷白，构建像磨砂玻璃、透明折叠薄片或折射光束的单一光学形体。通过折面明暗及局部通透性形成空间，不制造科幻仪表。",
            "cover": "effects/editorial-family-1.webp"
          },
          {
            "id": "2",
            "name": "Organic Bloom 有机花卉",
            "prompt": "以花瓣、叶片或自然生长的柔性形态作为构成，使用暖粉、奶油色、植物绿或青绿。画面柔软但克制，形态交叠清楚，不做满版植物装饰。",
            "cover": "effects/editorial-family-2.webp"
          },
          {
            "id": "3",
            "name": "Aurora Film 极光薄膜",
            "prompt": "以一片弯曲的半透明薄膜作为核心，呈现薰衣草紫、粉、冰蓝之间的细腻光谱变化，边缘具有折射与真实透光，保留宁静的浅色空间。",
            "cover": "effects/editorial-family-3.webp"
          },
          {
            "id": "4",
            "name": "Minimal Type 极简字体",
            "prompt": "选择纯浅色或粉彩背景，用一个极大的准确标题建立整个构图。字体裁切或错位有意，辅助信息极少，无无关物件。",
            "cover": "effects/editorial-family-4.webp"
          },
          {
            "id": "5",
            "name": "Utility Cards 功能卡片",
            "prompt": "在具有空气感的柔和背景上放置少量白色圆角或胶囊功能卡片，卡片内部仅有清晰图标及短标签，保持主次与对齐，不把画面变成复杂仪表盘。",
            "cover": "effects/editorial-family-5.webp"
          },
          {
            "id": "6",
            "name": "Brand Lockup 品牌锁定",
            "prompt": "使用用户提供且授权的标识，精确保持其形状和比例，居中或沿明确网格与准确标题组成品牌组合；背景具有节制的光学或单色材质。",
            "cover": "effects/editorial-family-6.webp"
          },
          {
            "id": "7",
            "name": "Product UI 产品界面",
            "prompt": "以用户提供的真实 UI 截图或明确的界面结构作为主视觉，保持文本可读、几何边缘精确和层级完整。在背景加入适量色彩或光学效果，而不重新发明产品功能。",
            "cover": "effects/editorial-family-7.webp"
          },
          {
            "id": "8",
            "name": "Semantic Object 语义实物",
            "prompt": "用一个真实可拍摄的物件或微距材质直接表达【概念】。物件、光线、裁切和背景相互服务，质感清晰，避免普通图库和随机象征。",
            "cover": "effects/editorial-family-8.webp"
          },
          {
            "id": "9",
            "name": "Signal Poster 强信号海报",
            "prompt": "采用充满画布的强烈摄影或能量形态，将准确的短标题用粗体居中或沿主轴布置。背景负责强烈情绪，文字负责清晰识别，避免额外标签和装饰。",
            "cover": "effects/editorial-family-9.webp"
          }
        ]
      }
    ],
    "source": "https://github.com/Niall-Young/openai-cover-skill",
    "tags": [
      "illustration",
      "design"
    ]
  },
  {
    "id": "phosphor",
    "summary": "模拟相机重拍荧光屏的点阵、余辉、重影与摩尔纹。",
    "name": "荧光重摄",
    "title": "Phosphor Relay Style · 荧光屏再摄影",
    "atlas": "editorial",
    "cell": 4,
    "prompt": "创作一张仿佛由相机再次拍摄发光屏幕得到的照片。内容为【主题】。图像由发光的细密点阵、离散栅格、细微摩尔纹和局部溢光构成；点阵本身清晰，画面中的人或物略软，像透过一层发光物质看见远方事件。以深青、青绿或冷蓝形成连续色场，允许一个暖色信号成为焦点。细节被亮度、曝光和屏幕结构有选择地压缩，而非全图均匀加噪。保留现实物体的轮廓、真实动作与光线关系，默认4:3。图像充满画布，不显示物理电视机、扫描软件窗口、装饰性 HUD 或边框。",
    "steps": [
      {
        "id": "input",
        "name": "影像来源",
        "choices": [
          {
            "id": "1",
            "name": "处理原照片",
            "prompt": "使用【照片】的现有构图、主体身份、动作和裁切，不添加新内容。仅把图像转译为被再次拍摄的发光屏幕影像，改变光学表面而非场景结构。",
            "cover": "effects/phosphor-input-1.webp"
          },
          {
            "id": "2",
            "name": "原创场景",
            "prompt": "依据【简述】创造一帧具有屏幕传播和二次摄影感的原创场景。优先选择等待、行走背影或事件结束后的非决定性时刻，令画面像不经意记录而非摆拍。",
            "cover": "effects/phosphor-input-2.webp"
          }
        ]
      },
      {
        "id": "view",
        "name": "叙事距离",
        "choices": [
          {
            "id": "1",
            "name": "近距离信号",
            "prompt": "仅截取一个面部、手部或物件细节，点阵和被压缩的明暗成为主要画面信息。",
            "cover": "effects/phosphor-view-1.webp"
          },
          {
            "id": "2",
            "name": "场域动作",
            "prompt": "在开阔环境中保留一位行动主体或明确事件，运动轮廓略软，与稳定点阵形成反差。",
            "cover": "effects/phosphor-view-2.webp"
          },
          {
            "id": "3",
            "name": "静止凝视",
            "prompt": "保留一位静立的人物或不动的物件，弱化背景噪声，以稳定、长时间凝视般的光场表达情绪。",
            "cover": "effects/phosphor-view-3.webp"
          },
          {
            "id": "4",
            "name": "人群与结构",
            "prompt": "以人群密度、建筑轮廓或重复排列形成疏密节奏，不突出随机单人特写。",
            "cover": "effects/phosphor-view-4.webp"
          },
          {
            "id": "5",
            "name": "消融",
            "prompt": "让主体的部分轮廓逐渐淹没在连续发光色场和点阵中，只保留足以辨识的几处形状。",
            "cover": "effects/phosphor-view-5.webp"
          }
        ]
      },
      {
        "id": "frame",
        "name": "画框结构",
        "choices": [
          {
            "id": "1",
            "name": "单画面",
            "prompt": "使用一幅充满画布的再摄影影像，保持内部连续性。",
            "cover": "effects/phosphor-frame-1.webp"
          },
          {
            "id": "2",
            "name": "等分双联",
            "prompt": "两幅同一主题、相同点阵密度和色调的影像左右等分并置，窄直分界。",
            "cover": "effects/phosphor-frame-2.webp"
          },
          {
            "id": "3",
            "name": "错位双联",
            "prompt": "将两帧按不等比例或轻微错位组织，仍保持统一发光色场，不做复杂拼贴。",
            "cover": "effects/phosphor-frame-3.webp"
          },
          {
            "id": "4",
            "name": "上下叠置",
            "prompt": "两幅关联画面上下直线拼接，共享点阵尺度、颜色和曝光逻辑。",
            "cover": "effects/phosphor-frame-4.webp"
          }
        ]
      },
      {
        "id": "signal",
        "name": "信号状态",
        "choices": [
          {
            "id": "1",
            "name": "稳定信号",
            "prompt": "栅格固定，轮廓连续，仅有可见屏幕点阵和轻微溢光。",
            "cover": "effects/phosphor-signal-1.webp"
          },
          {
            "id": "2",
            "name": "重影",
            "prompt": "主体或亮边产生三至五层很轻的短距离偏移残影，底层点阵仍然连贯。",
            "cover": "effects/phosphor-signal-2.webp"
          },
          {
            "id": "3",
            "name": "拖",
            "prompt": "只沿一个方向在运动轮廓处拉出连续短拖痕，静态结构不变。",
            "cover": "effects/phosphor-signal-3.webp"
          },
          {
            "id": "4",
            "name": "撕裂",
            "prompt": "在一处窄横向区域发生信号错行，画面其余部分保持稳定。",
            "cover": "effects/phosphor-signal-4.webp"
          },
          {
            "id": "5",
            "name": "消散信号",
            "prompt": "将某些边缘或暗部逐渐分解为发光点群，消失处仍保留色场和屏幕格。",
            "cover": "effects/phosphor-signal-5.webp"
          }
        ]
      },
      {
        "id": "color",
        "name": "荧光色场",
        "choices": [
          {
            "id": "1",
            "name": "纯青色场",
            "prompt": "严格使用青色、蓝绿与其明暗，保留近黑，不额外加入暖色。",
            "cover": "effects/phosphor-color-1.webp"
          },
          {
            "id": "2",
            "name": "红色事件",
            "prompt": "在连续冷青场中保留唯一一处小红色物体或发光信号，建立注意中心。",
            "cover": "effects/phosphor-color-2.webp"
          },
          {
            "id": "3",
            "name": "深绿信号",
            "prompt": "主色转向深绿、荧光黄绿及近黑，像旧发光材料低亮度工作。",
            "cover": "effects/phosphor-color-3.webp"
          },
          {
            "id": "4",
            "name": "溢光",
            "prompt": "提高关键亮区的发光溢出，让颜色越过原本轮廓但不覆盖整个画面。",
            "cover": "effects/phosphor-color-4.webp"
          },
          {
            "id": "5",
            "name": "暗部压缩",
            "prompt": "压缩低亮度细节为深色平面，只让少数边缘点阵和亮区保持可辨。",
            "cover": "effects/phosphor-color-5.webp"
          }
        ]
      },
      {
        "id": "focus",
        "name": "对焦层级",
        "choices": [
          {
            "id": "default",
            "name": "随风格",
            "prompt": "",
            "cover": "effects/phosphor-default.webp"
          },
          {
            "id": "1",
            "name": "点阵焦点",
            "prompt": "对焦落在屏幕格上，内容略失焦，细密点阵最锐利。",
            "cover": "effects/phosphor-focus-1.webp"
          },
          {
            "id": "2",
            "name": "局部信号焦点",
            "prompt": "只有一个发光内容区域较清楚，其他轮廓由屏幕表面及轻微离焦模糊。",
            "cover": "effects/phosphor-focus-2.webp"
          },
          {
            "id": "3",
            "name": "消融焦点",
            "prompt": "整体降低内容边缘的清晰度，让色场和点阵主导，仍留存最基本的形体。",
            "cover": "effects/phosphor-focus-3.webp"
          }
        ]
      }
    ],
    "source": "https://github.com/fihaaade/skills/tree/main/phosphor-relay-style",
    "tags": [
      "illustration",
      "design"
    ]
  },
  {
    "id": "pop",
    "summary": "把纪实黑白摄影和高饱和图形拼接起来，制造反差和尺度错觉。",
    "name": "波普拼贴",
    "title": "Surreal Pop Collage · 超现实波普拼贴",
    "atlas": "editorial",
    "cell": 5,
    "prompt": "根据【照片/主题】构成一张超现实波普艺术拼贴。真实人物、城市或风景保留黑白摄影的层次和纪实质感；从场景或可验证的文化语境中选一个有意义的物体，使它以异常尺度出现，并以几何化的高纯度平面图形表达。使用干净、明确的图形边缘以及少量大色面，保持单一视觉命题与一处主要的不可能关系。避免将摄影重新涂成彩色，不添加标题、水印、无关贴纸和多个竞争奇观。",
    "steps": [
      {
        "id": "color",
        "name": "色彩策略",
        "choices": [
          {
            "id": "1",
            "name": "色彩纯化",
            "prompt": "从主题中选择一个最有代表性的色相，提升纯度，去除其他彩色，让摄影黑白成为反衬。",
            "cover": "effects/pop-color-1.webp"
          },
          {
            "id": "2",
            "name": "互补对撞",
            "prompt": "将主题色与其互补色分配给少数巨大平面；彩色物件之间有主次，摄影继续为黑白。",
            "cover": "effects/pop-color-2.webp"
          },
          {
            "id": "3",
            "name": "情绪反转",
            "prompt": "使用与纪实内容情绪相反的单一鲜亮色，例如冷漠场景中的温暖颜色，让色彩带来矛盾而不依赖文字。",
            "cover": "effects/pop-color-3.webp"
          }
        ]
      },
      {
        "id": "scale",
        "name": "尺度策略",
        "choices": [
          {
            "id": "1",
            "name": "微物巨型化",
            "prompt": "放大来源于真实场景的小物件，使其压倒周围空间，黑白摄影与平面色块在同一画面相遇。",
            "cover": "effects/pop-scale-1.webp"
          },
          {
            "id": "2",
            "name": "语义对撞",
            "prompt": "选择一个与场所、记忆或人物经历有明确联系但通常不在现场的物体，形成一个有理由的超现实相遇。",
            "cover": "effects/pop-scale-2.webp"
          },
          {
            "id": "3",
            "name": "尺度倒置",
            "prompt": "缩小本应巨大的结构，或放大本应微小的形状，使原先主次反转；不额外加入无关元素。",
            "cover": "effects/pop-scale-3.webp"
          }
        ]
      }
    ],
    "source": "https://github.com/2998980-hue/surreal-pop-collage",
    "tags": [
      "illustration",
      "design"
    ]
  },
  {
    "id": "cinema",
    "summary": "从人物、字体、场景和概念四类海报中选版式，交给 Agent 规划画面。",
    "name": "电影海报",
    "title": "Vane Cinematic Poster · 电影海报 36 式",
    "atlas": "editorial",
    "cell": 6,
    "prompt": "为【虚构电影/角色/主题】设计一张具有电影发行级视觉秩序的原创海报。先确定核心情节、情绪、年代、人物身份及一个可视化概念，再选择下列一项构图。利用明确的前中后景、真实光照和统一色彩形成主视觉。角色与环境不是独立素材堆叠，而是由同一光场和叙事关系连接。片名为【准确片名】，其他文案仅使用用户提供的信息；不虚构真实奖项、演职员或制片商。标题形态服从题材，可选窄体无衬线、书刊衬线或定制展示字，不默认使用金色立体字。竖版2:3，完整平面成图，无样机、无水印。",
    "steps": [
      {
        "id": "family",
        "name": "海报方向",
        "choices": [
          {
            "id": "1",
            "name": "人物主导",
            "summary": "以角色、姿态或人物关系为海报主视觉，接着选择人物版式。",
            "prompt": "",
            "cover": "effects/cinema-family-1.webp"
          },
          {
            "id": "2",
            "name": "字体主导",
            "summary": "让片名和字形参与构图，可选大字覆盖、字形开窗等版式。",
            "prompt": "",
            "cover": "effects/cinema-family-2.webp"
          },
          {
            "id": "3",
            "name": "场景主导",
            "summary": "用地平线、空间尺度或环境光讲故事，人物可作为场景中的一部分。",
            "prompt": "",
            "cover": "effects/cinema-family-3.webp"
          },
          {
            "id": "4",
            "name": "概念主导",
            "summary": "用一件物品、视觉隐喻或图形聚焦影片的核心概念。",
            "prompt": "",
            "cover": "effects/cinema-family-4.webp"
          }
        ]
      },
      {
        "id": "layout-1",
        "name": "人物主导",
        "choices": [
          {
            "id": "1",
            "name": "中央英雄",
            "prompt": "主角占画面约三分之二，以居中或近居中的标志性姿态构成清楚剪影，片名置于下方安静区。",
            "cover": "effects/cinema-layout-1-1.webp"
          },
          {
            "id": "2",
            "name": "超近景面孔",
            "prompt": "面部几乎占满画布，用眼神、真实皮肤细节和一处主要光线表达情绪。文字不遮挡眼睛及关键表情。",
            "cover": "effects/cinema-layout-1-2.webp"
          },
          {
            "id": "3",
            "name": "背影望远",
            "prompt": "将小型人物背影置于下三分之一，面向遥远的地平线或宏大建筑，大片天空或环境承担叙事。",
            "cover": "effects/cinema-layout-1-3.webp"
          },
          {
            "id": "4",
            "name": "侧脸与留白",
            "prompt": "大型侧脸靠一侧裁切，朝向另一侧宽阔的留白；标题在该空白区与视线呼应。",
            "cover": "effects/cinema-layout-1-4.webp"
          },
          {
            "id": "5",
            "name": "双人对峙",
            "prompt": "两个关键人物位于左右，朝向或背离彼此，中间空间表现矛盾；不能仅把两张头像平均拼在一起。",
            "cover": "effects/cinema-layout-1-5.webp"
          },
          {
            "id": "6",
            "name": "上下双肖像",
            "prompt": "用上下不同景别的两张肖像建立主次，光线和色调统一，由一个片名串联两段情绪。",
            "cover": "effects/cinema-layout-1-6.webp"
          },
          {
            "id": "7",
            "name": "中心人物环绕配角",
            "prompt": "主角以最大比例承担核心视线，配角按叙事关系环绕或从属分布，避免所有脸等大。",
            "cover": "effects/cinema-layout-1-7.webp"
          },
          {
            "id": "8",
            "name": "人物切片并列",
            "prompt": "以3–5条不等宽人物切片呈现不同角色或同一角色的不同状态，共用色彩与阅读轴。",
            "cover": "effects/cinema-layout-1-8.webp"
          },
          {
            "id": "9",
            "name": "人物俯视构图",
            "prompt": "高角度垂直俯看人物及地面，利用地板、街道或物件形成有叙事意味的图案和留字位置。",
            "cover": "effects/cinema-layout-1-9.webp"
          }
        ],
        "when": {
          "family": [
            "1"
          ]
        }
      },
      {
        "id": "layout-2",
        "name": "字体主导",
        "choices": [
          {
            "id": "1",
            "name": "巨型片名压画",
            "prompt": "将片名扩展至画面一半以上，用大字和主体有意识地遮挡穿插，保持文字辨识度。",
            "cover": "effects/cinema-layout-2-1.webp"
          },
          {
            "id": "2",
            "name": "纵向文字轴",
            "prompt": "以竖向排列的大标题建立一条贯穿画面的阅读轴，人物及环境在两侧组织不对称平衡。",
            "cover": "effects/cinema-layout-2-2.webp"
          },
          {
            "id": "3",
            "name": "顶部大字与下方场景",
            "prompt": "画面上部设置显著大字，场景及人物置于下部，使上部字重与下方空间形成对照。",
            "cover": "effects/cinema-layout-2-3.webp"
          },
          {
            "id": "4",
            "name": "中心文字与四周留白",
            "prompt": "把标题放在视觉中心，背景保持宽阔、低信息，仅使用一个次要形象提示故事。",
            "cover": "effects/cinema-layout-2-4.webp"
          },
          {
            "id": "5",
            "name": "字中有画",
            "prompt": "将片名作为大型图像容器，在字形内部显示主题相关的风景或人物片段，字外保持秩序。",
            "cover": "effects/cinema-layout-2-5.webp"
          },
          {
            "id": "6",
            "name": "阶梯式片名",
            "prompt": "按词义和阅读节奏错开标题行列，形成阶梯式大字结构，使人物位置与之呼应。",
            "cover": "effects/cinema-layout-2-6.webp"
          },
          {
            "id": "7",
            "name": "片名遮挡人物",
            "prompt": "让大标题部分覆盖人物胸部或身体，保留面部与关键手势，字与摄影共享前后关系。",
            "cover": "effects/cinema-layout-2-7.webp"
          },
          {
            "id": "8",
            "name": "细长压缩字带",
            "prompt": "以细长压缩字形构成一条稳定标题带，借助高低、密度与方向强化紧张感，不压扁主体。",
            "cover": "effects/cinema-layout-2-8.webp"
          },
          {
            "id": "9",
            "name": "重复字纹",
            "prompt": "将主题中的一个词重复为有节奏的背景字纹，再用一次清楚标题承担正式信息；减少文字数量以免拥挤。",
            "cover": "effects/cinema-layout-2-9.webp"
          }
        ],
        "when": {
          "family": [
            "2"
          ]
        }
      },
      {
        "id": "layout-3",
        "name": "场景主导",
        "choices": [
          {
            "id": "1",
            "name": "地平线三分法",
            "prompt": "用地平线按约三分之一位置分隔天空与地面，人物或关键物件处于能表达尺度的区域。",
            "cover": "effects/cinema-layout-3-1.webp"
          },
          {
            "id": "2",
            "name": "建筑框景",
            "prompt": "由真实门洞、柱列、窗、隧道等结构框住主要场景，利用框内外明暗差组织焦点。",
            "cover": "effects/cinema-layout-3-2.webp"
          },
          {
            "id": "3",
            "name": "强透视消失点",
            "prompt": "让道路、楼梯或走廊的主要线条指向同一消失点，人物与文字避开无意义的视觉拥堵。",
            "cover": "effects/cinema-layout-3-3.webp"
          },
          {
            "id": "4",
            "name": "巨物与微小人物",
            "prompt": "一个巨大建筑、自然物或故事物件承担绝对空间尺度，极小人物提供比例和情绪反差。",
            "cover": "effects/cinema-layout-3-4.webp"
          },
          {
            "id": "5",
            "name": "前景剪影窗口",
            "prompt": "在近景使用清楚的深色轮廓或遮挡作为观察窗口，远景事件在框中可读。",
            "cover": "effects/cinema-layout-3-5.webp"
          },
          {
            "id": "6",
            "name": "俯瞰地图式",
            "prompt": "从高处观看道路、地形和城市结构，形成可读的大尺度空间组织，人物可缩小为故事中的一个节点。",
            "cover": "effects/cinema-layout-3-6.webp"
          },
          {
            "id": "7",
            "name": "上下空间分界",
            "prompt": "用一条有叙事意义的分界线把两个空间上下组织，例如水面上下、地上地下、现实与记忆。",
            "cover": "effects/cinema-layout-3-7.webp"
          },
          {
            "id": "8",
            "name": "画中画嵌套",
            "prompt": "在主要场景内设置一层有逻辑的观看容器，例如门内景象、投影或照片，形成第二段叙事。",
            "cover": "effects/cinema-layout-3-8.webp"
          },
          {
            "id": "9",
            "name": "对角线动势",
            "prompt": "用一条显著对角运动轴连接主体、环境与视觉方向，片名放入剩余平衡区域。",
            "cover": "effects/cinema-layout-3-9.webp"
          }
        ],
        "when": {
          "family": [
            "3"
          ]
        }
      },
      {
        "id": "layout-4",
        "name": "概念主导",
        "choices": [
          {
            "id": "1",
            "name": "单一物件静物",
            "prompt": "只展示一个承担电影核心含义的实物，精准光线和材质让它具有叙事重量，背景极简。",
            "cover": "effects/cinema-layout-4-1.webp"
          },
          {
            "id": "2",
            "name": "剪影双重曝光",
            "prompt": "以人物或物件清晰剪影作为容器，内部叠入与故事有关的第二场景；外缘保持可读。",
            "cover": "effects/cinema-layout-4-2.webp"
          },
          {
            "id": "3",
            "name": "撕裂揭示",
            "prompt": "通过纸面或图像的一道清晰撕裂揭示隐藏的场景或角色，不添加无意义破损。",
            "cover": "effects/cinema-layout-4-3.webp"
          },
          {
            "id": "4",
            "name": "碎片拼贴",
            "prompt": "选取少量相关影像碎片，以不同尺度和有意识的断裂构成一个核心概念，拒绝无序贴图。",
            "cover": "effects/cinema-layout-4-4.webp"
          },
          {
            "id": "5",
            "name": "镜像倒影",
            "prompt": "使用镜面、水面或对称结构形成现实与倒影的对照，唯一差异承担叙事。",
            "cover": "effects/cinema-layout-4-5.webp"
          },
          {
            "id": "6",
            "name": "负空间隐喻",
            "prompt": "使用物件轮廓之间的空隙组成第二个有意义的形象，让观众在主视觉之后发现隐喻。",
            "cover": "effects/cinema-layout-4-6.webp"
          },
          {
            "id": "7",
            "name": "圆形视觉容器",
            "prompt": "用圆形结构、天体、镜头或观察口限制主画面，将圆外留白用于对比与标题。",
            "cover": "effects/cinema-layout-4-7.webp"
          },
          {
            "id": "8",
            "name": "网格档案墙",
            "prompt": "用统一网格组织角色、物件、场景证据或纪实图像，其中一格明显突出，避免伪造真实档案。",
            "cover": "effects/cinema-layout-4-8.webp"
          },
          {
            "id": "9",
            "name": "色块几何分区",
            "prompt": "以少量大几何色面划分画面，把人物或场景放入最有意义的区域，利用边界穿插连接主视觉和文字。",
            "cover": "effects/cinema-layout-4-9.webp"
          }
        ],
        "when": {
          "family": [
            "4"
          ]
        }
      }
    ],
    "source": "https://github.com/VaneAi888/vane-gpt-image-skills",
    "agent": "把选中的海报版式和用户给出的主题、标题、角色及参考图转为一套连贯的视觉方案。为人物、场景和文字分配清楚的层级。",
    "tags": [
      "photography"
    ]
  },
  {
    "id": "candid",
    "summary": "模拟手机随手抓拍，保留生活化构图、轻微手抖和自然曝光。",
    "name": "手机随拍",
    "title": "iPhone Candid Snapshot · 随手微糊手机照片",
    "atlas": "editorial",
    "cell": 7,
    "prompt": "生成一张普通人手机相册中的真实照片。主体【人物或物体】位于【场景】，没有精心摆拍，动作和表情像聊天或行走间被朋友偶然记录。使用手机主摄的约24–28mm等效视角、正常自动曝光和自然色彩。轻微运动模糊只发生在移动的边缘，自动对焦略有偏差，构图偏心或略倾斜，允许非关键对象被边缘截断。背景包含合理的生活细节、混合色温和局部高光。保留自然皮肤、细小毛发和微弱数字噪点，不进行磨皮、电影调色、专业补光或夸张人像模式虚化。不生成手机外框、相机界面、假EXIF水印。9:16竖图。",
    "steps": [
      {
        "id": "variant",
        "name": "拍摄情境",
        "choices": [
          {
            "id": "default",
            "name": "随风格",
            "prompt": "",
            "cover": "effects/candid-variant-default.webp"
          },
          {
            "id": "1",
            "name": "夜晚街头",
            "prompt": "环境为真实夜间城市，手机自动提高感光度，灯牌或路灯出现少量过曝与混合色温，主体有细微手持拖影。",
            "cover": "effects/candid-variant-1.webp"
          },
          {
            "id": "2",
            "name": "室内生活",
            "prompt": "使用室内现有灯具和窗光，背景为自然使用中的空间，白平衡稍有偏暖或不一致，姿势不看镜头也可。",
            "cover": "effects/candid-variant-2.webp"
          },
          {
            "id": "3",
            "name": "行走抓拍",
            "prompt": "摄影者在移动，衣物和头发边缘带极轻微方向性拖影，地平线略偏，主体核心细节仍可识别。",
            "cover": "effects/candid-variant-3.webp"
          },
          {
            "id": "4",
            "name": "前置自拍",
            "prompt": "使用手机前置摄像头的短距离透视、随意持机高度与普通环境光，面部真实，无美颜、无故意丑化。",
            "cover": "effects/candid-variant-4.webp"
          }
        ]
      }
    ],
    "source": "https://github.com/ych-chen/awesome-gpt-image-2-prompts",
    "tags": [
      "photography"
    ]
  },
  {
    "id": "realism",
    "summary": "用真实镜头透视、材质和光线塑造照片级画面，可选焦段。",
    "name": "超写实",
    "title": "Hyperrealistic Photography · 超写实照片级画质",
    "atlas": "editorial",
    "cell": 8,
    "prompt": "生成一幅具有极高摄影真实性的【主体】照片，位于【真实环境】。以全画幅相机的真实光学效果为目标，选择符合题材的【焦距/光圈】，保持合理透视、焦内解析力和自然焦外过渡。真实人体结构、自然面部不对称、毛孔、细小绒毛、皮肤色素差异、轻微泛红和微小皮肤褶皱；反光受光源方向、表面粗糙度和环境影响。头发具有不均匀的发丝粗细、自然缠绕和边缘透光。服饰保留可辨纤维、接缝、受力褶皱与材料差异。自然光照遵循漫反射、镜面反射、接触阴影、遮挡及距离衰减；暗部有层次，高光不过度硬截断。色彩像克制的 RAW 照片，微反差自然，焦内细节清晰但无数字锐化光晕，只保留极细微传感器噪声。不生成蜡像皮肤、塑料材质、渲染感、全局磨皮、假HDR、涂抹细节、异常手指或夸张散景。",
    "steps": [
      {
        "id": "variant",
        "name": "镜头选择",
        "choices": [
          {
            "id": "default",
            "name": "随风格",
            "prompt": "",
            "cover": "effects/realism-variant-default.webp"
          },
          {
            "id": "1",
            "name": "85mm 人像",
            "prompt": "全画幅等效85mm，f/2.8，自然窗光或阴天散射光，中近景。眼睛及关键皮肤细节清楚，耳部与背景自然离焦。",
            "cover": "effects/realism-variant-1.webp"
          },
          {
            "id": "2",
            "name": "35mm 环境人像",
            "prompt": "全画幅等效35mm，f/4–f/5.6，将人物与真实环境一起呈现；保持合理相机距离，不夸张面部透视。",
            "cover": "effects/realism-variant-2.webp"
          },
          {
            "id": "3",
            "name": "135mm 长焦叙事",
            "prompt": "全画幅等效135mm，f/2.8–f/4，保持较长拍摄距离及真实空间压缩，背景光斑与边缘透视自然。",
            "cover": "effects/realism-variant-3.webp"
          },
          {
            "id": "4",
            "name": "90–105mm 微距",
            "prompt": "以微距镜头呈现小物体、植物或材料细节，清晰表面与前后离焦符合真实倍率及光圈，不能让所有不同距离表面同时异常清楚。",
            "cover": "effects/realism-variant-4.webp"
          },
          {
            "id": "5",
            "name": "低照度写实",
            "prompt": "在真实弱光下允许少量噪声、高光溢出及适度局部运动模糊，保持夜色和真实光源方向，不把暗处全部提亮成HDR。",
            "cover": "effects/realism-variant-5.webp"
          }
        ]
      }
    ],
    "source": "https://apiko.app/zh/gpt-image-2-prompts",
    "tags": [
      "photography"
    ]
  },
  {
    "id": "ccd",
    "summary": "模拟千禧年卡片机直闪，突出硬阴影、近处高光和轻微数码颗粒。",
    "name": "卡片机",
    "title": "CCD Direct Flash · 千禧年卡片机直闪",
    "atlas": "camera",
    "cell": 0,
    "prompt": "使用2000年代早期消费级 CCD 卡片数码相机的影像语言拍摄【主体】。在室内或夜间，内置闪光灯从相机方向直射，近处人物及反光物有明显高光，远处环境自然偏暗。色彩呈现轻微白平衡偏移、有限动态范围、低照度彩噪与细微 JPEG 压缩。保留随意抓拍、自然皮肤、真实服装及少量视角不完美。画面像私人旧相册或早期个人博客中的照片，而非复古棚拍。禁止柔光箱、现代HDR、过量颗粒、仿旧刮痕和夸张色差。",
    "steps": [
      {
        "id": "variant",
        "name": "补光情境",
        "choices": [
          {
            "id": "default",
            "name": "随风格",
            "prompt": "",
            "cover": "effects/ccd-variant-default.webp"
          },
          {
            "id": "1",
            "name": "室内聚会",
            "prompt": "直接闪光照亮近处人物，背景中的真实暖色灯光略暗，姿势和构图像朋友随手抓拍。",
            "cover": "effects/ccd-variant-1.webp"
          },
          {
            "id": "2",
            "name": "街头夜拍",
            "prompt": "相机内闪与真实街灯共同曝光，局部金属及皮肤有闪亮高光，远处建筑略暗且保留环境线索。",
            "cover": "effects/ccd-variant-2.webp"
          },
          {
            "id": "3",
            "name": "白天补闪",
            "prompt": "自然日光下以弱直闪补足面部阴影，出现轻微亮度差和旧数码色彩，不让背景无故变黑。",
            "cover": "effects/ccd-variant-3.webp"
          }
        ]
      }
    ],
    "tags": [
      "photography"
    ]
  },
  {
    "id": "luxury-anime",
    "summary": "用高级时装插画和编辑摄影构图呈现角色，突出布料与剪裁。",
    "name": "时装动漫",
    "title": "Luxury Anime Editorial · 高级时装角色海报",
    "atlas": "camera",
    "cell": 1,
    "prompt": "为【角色名称/角色参考】设计一幅具有收藏级时装插画与当代艺术出版物气质的竖版海报。保留角色原有发型、五官、服饰、配件、体态与性格，使用高精度日系人物绘画、富有体积的细腻笔触和真实材质表现。选择侧面或四分之三侧面构图，使人物轮廓具有雕塑感；光线柔和而方向明确，头发、布料、金属细节重点刻画。大面积象牙白、浅灰或指定中性色留白，用超大高级衬线字【标题】和极少量现代无衬线辅助文字构建版式。文字与角色允许有节制遮挡，不能破坏五官和关键标识。禁止抽卡 UI、廉价动漫宣传模板、无意义特效、密集小字及水印。9:16。",
    "steps": [
      {
        "id": "variant",
        "name": "时装构图",
        "choices": [
          {
            "id": "default",
            "name": "随风格",
            "prompt": "",
            "cover": "effects/luxury-anime-default.webp"
          },
          {
            "id": "1",
            "name": "雕塑肖像",
            "prompt": "以头肩近景表现复杂的发丝与侧面轮廓，标题在背景沿竖轴组织，保留大块纸白。",
            "cover": "effects/luxury-anime-variant-1.webp"
          },
          {
            "id": "2",
            "name": "全身时装档案",
            "prompt": "完整展示原角色服饰结构及比例，以细小编号或系列名称形成时装档案感，避免随机增加配饰。",
            "cover": "effects/luxury-anime-variant-2.webp"
          },
          {
            "id": "3",
            "name": "局部裁切",
            "prompt": "只保留人物半张脸、肩部和最具辨识度的服饰区域，让大字与局部画面形成比例差。",
            "cover": "effects/luxury-anime-variant-3.webp"
          }
        ]
      }
    ],
    "source": "https://vanetools.com/prompts/luxury-anime-editorial-poster",
    "tags": [
      "illustration"
    ]
  },
  {
    "id": "type-anime",
    "summary": "把大字形当作构图元素，让文字与角色的动作和轮廓交错。",
    "name": "字体动漫",
    "title": "Typographic Anime Editorial · 巨型字体角色海报",
    "atlas": "camera",
    "cell": 2,
    "prompt": "为【角色】制作具有强烈图形冲击力的角色编辑海报。用【准确英文短标题】作为超大字形，占据画面的主要结构，允许笔画延伸到画布之外并裁切。角色采取符合性格的明确动作，身体、衣物与象征物穿越字形，形成清楚的前后遮挡；重要脸部和识别特征始终清楚。可在部分大字内部嵌入与角色世界观一致的场景片段，控制其数量。以黑白加一种高纯度主题色建立色彩系统，人物细节精致，背景高度平面化。使用精确网格、少量细印刷颗粒与有限辅助文字。拒绝无意义乱码、多种互相竞争字体和手游广告模板。9:16。",
    "steps": [
      {
        "id": "variant",
        "name": "字体结构",
        "choices": [
          {
            "id": "default",
            "name": "随风格",
            "prompt": "",
            "cover": "effects/type-anime-default.webp"
          },
          {
            "id": "1",
            "name": "字中有景",
            "prompt": "让大字笔画内部容纳一个具有叙事关系的城市、自然场景或材质，字外简洁，字形仍能阅读。",
            "cover": "effects/type-anime-variant-1.webp"
          },
          {
            "id": "2",
            "name": "角色穿字",
            "prompt": "角色同时处于部分字形之前与之后，以合理遮挡强化立体层次，不把标题变为随机背景。",
            "cover": "effects/type-anime-variant-2.webp"
          },
          {
            "id": "3",
            "name": "压缩字带",
            "prompt": "用窄高字形形成背景的纵向节奏，角色动作跨过轴线，辅助信息极少。",
            "cover": "effects/type-anime-variant-3.webp"
          }
        ]
      }
    ],
    "tags": [
      "illustration",
      "design"
    ]
  },
  {
    "id": "geometry",
    "summary": "用少量几何形体重构人物，突出姿态和服装轮廓。",
    "name": "几何人物",
    "title": "Geometric Editorial Character · 几何人物编辑插画",
    "atlas": "camera",
    "cell": 3,
    "prompt": "以【人物/主题】为核心设计当代编辑插画海报。把人物重构为少量有表现力的几何形体：细长或方钝的肢体、明确头部、夸张衣物体量、简洁五官和抽象手势。利用人物与一个巨大的相关物件之间的动作关系构建独特剪影。背景暖白，使用钴蓝、朱红、玫红、植物绿及近黑中的三至四种组成平涂色面。局部交叠处允许少量细密印刷颗粒或喷枪阴影，但形体边界仍清晰。采用非对称网格和大量留白，仅在需要时加入准确的粗体无衬线短标题。禁止写实皮肤、复杂五官、3D塑料玩具、无关背景杂物和普通扁平商用插画模板。",
    "steps": [
      {
        "id": "variant",
        "name": "造型方向",
        "choices": [
          {
            "id": "default",
            "name": "随风格",
            "prompt": "",
            "cover": "effects/geometry-default.webp"
          },
          {
            "id": "1",
            "name": "硬边几何",
            "prompt": "以矩形、斜切面与方钝轮廓组织人物，纯平涂，无平滑渐变。",
            "cover": "effects/geometry-variant-1.webp"
          },
          {
            "id": "2",
            "name": "胶囊有机几何",
            "prompt": "以圆弧、拉长胶囊和厚实的有机块面组织四肢及衣物，保持轮廓不对称。",
            "cover": "effects/geometry-variant-2.webp"
          },
          {
            "id": "3",
            "name": "印刷喷枪",
            "prompt": "在形体交接处局部添加细喷枪颗粒，其他区域为大面积纯色，像精心印制的独立插画。",
            "cover": "effects/geometry-variant-3.webp"
          }
        ]
      }
    ],
    "tags": [
      "illustration",
      "design"
    ]
  },
  {
    "id": "pixel-art",
    "name": "像素画",
    "title": "像素画 · 网格恢复",
    "summary": "选择画面类型和色板，成品自动对齐像素网格。PNG 可保留精确色板。",
    "postprocess": "pixel-grid",
    "prompt": "用统一方形像素和清晰的色块组织画面，按题材设计轮廓、受光面和阴影，保留必要的有序抖动。优先让主体在小尺寸下可辨，文字仅在用户明确提供时加入。输出应当像原生像素绘制的作品。",
    "agent": "确定主体、像素密度、构图和色板，先让生图模型绘制干净的原生像素风素材。客户端会在出图后恢复网格并按所选色板映射，无需让模型模拟色板标注、示意网格或后处理过程。",
    "source": "https://github.com/sorawit-w/agent-skills/tree/main/skills/pixel-art",
    "cover": "effects/pixel-cover.webp",
    "steps": [
      {
        "id": "style",
        "name": "画面类型",
        "choices": [
          {
            "id": "auto",
            "name": "随风格",
            "prompt": "按主体和构图选合适的像素密度，优先保持轮廓清晰。",
            "cover": "effects/pixel-auto.webp"
          },
          {
            "id": "close",
            "name": "特写",
            "prompt": "用少量大像素块表现单个角色的脸、道具或物品，聚焦一个强轮廓，尽量减少背景细节。",
            "cover": "effects/pixel-close.webp"
          },
          {
            "id": "flat",
            "name": "2D 像素画",
            "prompt": "平面或正面视角，按前景、主体、背景分层。用像素簇和有限的明暗层级建立材质。",
            "cover": "effects/pixel-flat.webp"
          },
          {
            "id": "perspective",
            "name": "3D 像素画",
            "prompt": "在同一像素网格上表现明确的消失点、空间遮挡及透视缩短。远景减少细节，近景用整齐的独立像素簇。",
            "cover": "effects/pixel-perspective.webp"
          },
          {
            "id": "rpg",
            "name": "RPG 游戏",
            "prompt": "构成可读的俯视或斜俯视 RPG 场景，角色与可行走路径清楚，地块、障碍和交互目标有明确边界。",
            "cover": "effects/pixel-rpg.webp"
          }
        ]
      },
      {
        "id": "palette",
        "name": "配色色板",
        "choices": [
          {
            "id": "auto",
            "name": "随风格",
            "prompt": "按主题决定主色和强调色，保留小面积的亮色和暗部层次，后处理会合并非常接近的色调。",
            "cover": "effects/pixel-adaptive.webp"
          },
          {
            "id": "lcd",
            "name": "液晶屏配色",
            "prompt": "使用四阶橄榄绿表现早期单色掌机液晶屏。最深色用于轮廓，浅色用于背景或高光。",
            "cover": "effects/pixel-lcd.webp"
          },
          {
            "id": "ega",
            "name": "古早16色",
            "prompt": "使用 EGA 十六色，以高对比的青、紫、蓝和中性色组织画面。色阶用规则像素抖动衔接。",
            "cover": "effects/pixel-ega.webp"
          },
          {
            "id": "mono",
            "name": "黑白配色",
            "prompt": "仅使用黑和白表现形体，靠轮廓、负形或有序抖动传达明暗。",
            "cover": "effects/pixel-mono.webp"
          },
          {
            "id": "true-color",
            "name": "真彩色",
            "prompt": "保留丰富色阶和局部色相变化，仍使用整齐的方形硬边像素。后处理只恢复网格。",
            "cover": "effects/pixel-true.webp"
          }
        ]
      }
    ],
    "tags": [
      "illustration",
      "games"
    ]
  },
  {
    "id": "retro-game",
    "name": "古早游戏",
    "title": "古早游戏 · 早期主机与 PC",
    "summary": "八种早期主机和 PC 游戏画面，涵盖贴图、光照和界面风格。",
    "prompt": "把用户的主题设计成原创古早游戏的原生截图，以当时的几何、贴图、角色和界面表现构成统一画面。继承用户的比例和分辨率。画面不使用现有游戏的角色、地图、界面或标志。",
    "source": "https://github.com/SummerEngine/summer/tree/main/library/skills/psx-retro-rendering",
    "cover": "effects/retro-cover.webp",
    "steps": [
      {
        "id": "era",
        "name": "渲染时代",
        "choices": [
          {
            "id": "ps1",
            "name": "随风格",
            "prompt": "采用一般 PS1 风格：简化低多边形模型、低细节位图贴图、克制的顶点光照与距离雾。保持用户所选分辨率和干净边缘，不额外制造锯齿。",
            "cover": "effects/retro-ps1.webp"
          },
          {
            "id": "dos",
            "name": "DOS VGA",
            "prompt": "让画面呈现较少色域、明显硬像素和抖动。场景中的物体用面片精灵，保留较大的原创状态栏、物品格和仪表。",
            "cover": "effects/retro-dos.webp"
          },
          {
            "id": "rts",
            "name": "90s RTS",
            "prompt": "等轴测战术地图，以预渲染精灵表现单位和建筑。地形、碰撞边界、道路与设施在小比例下可辨，可用简洁战术界面。",
            "cover": "effects/retro-rts.webp"
          },
          {
            "id": "quake",
            "name": "Quake",
            "prompt": "用第一人称构图表现原创建筑，设置分段墙体、粗糙低分辨率平铺贴图和烘焙的光暗区域，让 BSP 式转角和空间纵深可读。",
            "cover": "effects/retro-quake.webp"
          },
          {
            "id": "nds",
            "name": "NDS",
            "prompt": "以轻快的掌机色板、低精度 3D 表面与像素纹理绘制场景。角色使用清晰描边、Q 版日系比例和少量明暗面。",
            "cover": "effects/retro-nds.webp"
          },
          {
            "id": "pc98",
            "name": "PC-98",
            "prompt": "做成原创复古视觉小说画面，用约十六色、细密有序抖动和插画分镜表现人物与环境，保留有留白的对白框。",
            "cover": "effects/retro-pc98.webp"
          },
          {
            "id": "ps2",
            "name": "PS2",
            "prompt": "采用早期 3D 游戏材质、低精度动态光源、克制的泛光与运动感，模型比早期主机更细但保留时代纹理。",
            "cover": "effects/retro-ps2.webp"
          },
          {
            "id": "saturn",
            "name": "土星",
            "prompt": "做成早期街机式多边形 3D 画面，使用大量面片和公告板精灵，半透明区表现为棋盘网点，强调速度、几何和游戏感。",
            "cover": "effects/retro-saturn.webp"
          }
        ]
      }
    ],
    "tags": [
      "games"
    ]
  },
  {
    "id": "voxel-world",
    "name": "方块世界",
    "title": "方块世界 · Voxel It",
    "summary": "选定方块化范围、镜头和光影，保有参考图的空间与人物关系。",
    "edit": true,
    "prompt": "用规则的立方体几何和低分辨率像素材质构造方块世界。按所选范围保留未转换的部分及身份、位置、主要轮廓和接触阴影。无参考图时以文字描述建立主体和环境，再应用相同的范围、镜头和光影规则。",
    "source": "https://github.com/Pika-Labs/Pika-Plugins/tree/main/skills/voxel-it",
    "cover": "effects/voxel-cover.webp",
    "steps": [
      {
        "id": "scope",
        "name": "作用范围",
        "choices": [
          {
            "id": "all",
            "name": "不限制",
            "prompt": "可将人物、物件、环境都用体素重建。根据题目选择自然的转换范围。",
            "cover": "effects/voxel-all.webp"
          },
          {
            "id": "object",
            "name": "仅物件",
            "prompt": "只把指定的物件及其直接接触的配件方块化，人物和环境维持原本的表现。",
            "cover": "effects/voxel-object.webp",
            "edit": true
          },
          {
            "id": "background",
            "name": "仅背景",
            "prompt": "将建筑、地形和植物方块化，人物、宠物及其持有的物品保持原有表现。",
            "cover": "effects/voxel-background.webp",
            "edit": true
          },
          {
            "id": "except-people",
            "name": "人物保留",
            "prompt": "将物件和环境一起方块化，保持真人的脸、身形、服装和动作，匹配光线与接触关系。",
            "cover": "effects/voxel-except.webp",
            "edit": true
          }
        ]
      },
      {
        "id": "view",
        "name": "画面样式",
        "choices": [
          {
            "id": "isometric",
            "name": "等轴测 2.5D",
            "prompt": "以斜上方等轴测构图形成微缩模型或切块地形。面与边保持统一方向，保留位于不同高度的物件关系。",
            "cover": "effects/voxel-isometric.webp"
          },
          {
            "id": "first-person",
            "name": "第一人称",
            "prompt": "采用玩家眼高和游戏截图式透视，可保留简洁的状态元素。只有文字输入时从视线方向组织可进入的空间。",
            "cover": "effects/voxel-first-person.webp"
          },
          {
            "id": "spectator",
            "name": "旁观场景",
            "prompt": "使用自由镜头表现大场景及其空间层次，画面保持干净，无第一人称手部或界面遮挡。",
            "cover": "effects/voxel-spectator.webp"
          }
        ]
      },
      {
        "id": "look",
        "name": "画面风格",
        "choices": [
          {
            "id": "vanilla",
            "name": "原版风格",
            "prompt": "使用朴素的原版式明亮色板、平直的直接光和清晰低分辨率材质，保留辨认度高的立方体边界。",
            "cover": "effects/voxel-vanilla.webp"
          },
          {
            "id": "beta",
            "name": "Beta 风格",
            "prompt": "使用旧版感的平坦照明、克制的草地与天空色板、线性距离雾和简单重复纹理。",
            "cover": "effects/voxel-beta.webp"
          },
          {
            "id": "cinematic",
            "name": "Cine 风格",
            "prompt": "采用有表现力的体积光、软阴影、接触光遮蔽和可信材质。保留清楚的方块几何与像素贴图。",
            "cover": "effects/voxel-cinematic.webp"
          },
          {
            "id": "remix",
            "name": "Remix 风格",
            "prompt": "有参考时尽量匹配原图曝光、色温、光源方向、反射和阴影形状，转换指定内容本身。无参考时用自然摄影的曝光与光影组织体素画面。",
            "cover": "effects/voxel-remix.webp",
            "edit": true
          }
        ]
      }
    ],
    "tags": [
      "games",
      "spaces"
    ]
  },
  {
    "id": "liminal-space",
    "name": "阈限空间",
    "title": "阈限空间 · 梦核、池核与巨构",
    "summary": "用熟悉的过渡空间、静默秩序和尺度落差，描绘梦核、砼核、池核和巨构。",
    "prompt": "围绕用户的主题选定一种空间规则，并用重复、失真的距离或意外的安静营造阈限感。主体轮廓清楚，材质与光线符合该空间。需要尺度对比时可用远处小人物、门、护栏或台阶作参照。遵循用户指定比例。",
    "source": "https://github.com/Transcendo/gpt-img-skills/tree/main/skills/megastructure-img",
    "cover": "effects/liminal-cover.webp",
    "steps": [
      {
        "id": "family",
        "name": "空间方向",
        "choices": [
          {
            "id": "dream",
            "name": "梦核",
            "prompt": "把熟悉的童年场所放进不合理但平静的地平线、灯光或门洞关系中。使用柔和旧影像色泽及漫长空白。",
            "cover": "effects/liminal-dream.webp"
          },
          {
            "id": "concrete",
            "name": "砼核",
            "prompt": "突出清水混凝土的板缝、水迹、细孔与修补纹理。构造沉重的承重关系、令人疏离的制度性秩序和低饱和天气。",
            "cover": "effects/liminal-concrete.webp"
          },
          {
            "id": "pool",
            "name": "池核",
            "prompt": "在空旷的室内池馆中安排瓷砖、圆拱、澄清的浅水和彼此连通的空间。以水面倒影、真实焦散和回声感建立气氛。",
            "cover": "effects/liminal-pool.webp"
          },
          {
            "id": "backrooms",
            "name": "后室",
            "prompt": "描写无人使用却一直亮着灯的普通室内区域，荧光灯、过时墙纸、地毯和重复转角让一个空间关系悄悄变得不合理。",
            "cover": "effects/liminal-backrooms.webp",
            "edit": true
          },
          {
            "id": "mega",
            "name": "巨构",
            "prompt": "将一座几乎无法丈量的结构置于自然或城市尺度之上。选一条主轮廓，由空气透视和可观察的参照揭示体量。",
            "cover": "effects/liminal-mega.webp"
          },
          {
            "id": "mall",
            "name": "空商场",
            "prompt": "停运的扶梯、旧天窗、关门铺面和曾经热闹的装修留在空地里，明亮的材质与寂静形成落差。",
            "cover": "effects/liminal-mall.webp"
          },
          {
            "id": "industrial",
            "name": "工业崇高",
            "prompt": "用水坝、重工业和维护构件形成崇高感。展示真实的排水、锈迹和雾，尺度由护栏和检修路径建立。",
            "cover": "effects/liminal-industrial.webp"
          },
          {
            "id": "station",
            "name": "末班站台",
            "prompt": "无人的夜站、反复延伸的顶灯和远端轨道构成过渡空间。使用真实地砖、低亮度和静默的时间感。",
            "cover": "effects/liminal-station.webp"
          }
        ]
      },
      {
        "id": "concrete-kind",
        "name": "砼核构型",
        "when": {
          "family": [
            "concrete"
          ]
        },
        "choices": [
          {
            "id": "soviet",
            "name": "苏式纪念碑",
            "prompt": "厚重石材与混凝土构成去装饰的公共建筑，宽台阶、深窗洞、轴线和石材分缝表达纪念性。",
            "cover": "effects/liminal-soviet.webp"
          },
          {
            "id": "boundary",
            "name": "巨墙巨门",
            "prompt": "将一道雨湿的巨墙贯穿画幅，在很远距离开出狭窄入口。风吹的地面和近处检修物能提供真实尺度。",
            "cover": "effects/liminal-boundary.webp"
          },
          {
            "id": "order",
            "name": "纪念广场",
            "prompt": "用冷灰悬挑板、巨大的基座、开阔的公共台阶和模数一致的缝隙，形成静态空间秩序。",
            "cover": "effects/liminal-order.webp"
          }
        ]
      },
      {
        "id": "pool-kind",
        "name": "池馆情境",
        "when": {
          "family": [
            "pool"
          ]
        },
        "choices": [
          {
            "id": "day",
            "name": "日光池馆",
            "prompt": "以高窗或天窗的柔亮自然光照亮浅水和瓷砖，水底有清晰焦散，阴影轻而安静。",
            "cover": "effects/liminal-pool-day.webp"
          },
          {
            "id": "night",
            "name": "深夜泳池",
            "prompt": "让昏暗池馆只有一两盏蓝白灯，保留扶手、泳道与静水，深色中仍读得出方向。",
            "cover": "effects/liminal-pool-night.webp"
          },
          {
            "id": "infinite",
            "name": "无限池廊",
            "prompt": "用重复拱券、侧向开口与无尽的浅水形成安静的空间迷宫。让倒影、薄雾和开口节奏有层次。",
            "cover": "effects/liminal-pool-infinite.webp"
          }
        ]
      },
      {
        "id": "mega-kind",
        "name": "巨构路线",
        "when": {
          "family": [
            "mega"
          ]
        },
        "choices": [
          {
            "id": "waste",
            "name": "废土遗迹",
            "prompt": "干涸盐沼里的旧世界铁道、干渠或断桥遗留超出当下用途的尺度，主体安静、少量自然侵蚀。",
            "cover": "effects/liminal-waste.webp"
          },
          {
            "id": "alien",
            "name": "异星遗迹",
            "prompt": "用非人尺度和难以辨认用途的矿物几何构造沉默遗迹，保留可信的地形、冰尘或自然旧化。",
            "cover": "effects/liminal-alien.webp"
          },
          {
            "id": "pilgrimage",
            "name": "朝圣长路",
            "prompt": "从近处一条长路起笔，延伸至几乎不可抵达的远方结构。用极小的行者和层层距离雾表现路程。",
            "cover": "effects/liminal-pilgrimage.webp"
          },
          {
            "id": "unreturnable",
            "name": "失归故居",
            "prompt": "一栋熟悉居所位于无法到达的楼层、悬空位置或重复街区中，保持普通建筑细节与异常空间的对照。",
            "cover": "effects/liminal-unreturnable.webp"
          },
          {
            "id": "cosmic",
            "name": "宇宙工程",
            "prompt": "以轨道环、巨型设施和行星地平线表现尺度，工业结构简洁，光和阴影提供清晰方向。",
            "cover": "effects/liminal-cosmic.webp"
          },
          {
            "id": "luminous",
            "name": "明亮遗迹",
            "prompt": "在明亮自然天气中描写白石遗迹、柔软薄雾与银色边缘光，保持崇高感和充足的可读细节。",
            "cover": "effects/liminal-luminous.webp"
          },
          {
            "id": "city",
            "name": "无限都市",
            "prompt": "层叠的工业楼体、轨道和跨距向远处递进，每层有可读的运输、通风或维护结构。",
            "cover": "effects/liminal-city.webp"
          },
          {
            "id": "fear",
            "name": "巨物恐惧",
            "prompt": "让巨大的未知形体延伸出画幅，克制光色、保持水面或荒地平静，用微小标记突显不可测尺寸。",
            "cover": "effects/liminal-fear.webp"
          }
        ]
      }
    ],
    "tags": [
      "photography",
      "spaces"
    ]
  },
  {
    "id": "disaster-documentary",
    "cover": "effects/new-disaster-storm.webp",
    "name": "灾变纪实",
    "title": "自然灾害与极端天气",
    "summary": "用纪实视角表现风暴、洪水、火山与灾后世界。",
    "prompt": "创作虚构的灾害纪实影像，遵循合理的天气、地貌、光线和尺度；不要将画面伪称真实新闻。",
    "steps": [
      {
        "id": "event",
        "name": "灾害类型",
        "choices": [
          {
            "id": "disaster-storm",
            "name": "风暴追逐",
            "prompt": "超级单体风暴、层叠积雨云与远处龙卷，平原道路及车辆提供尺度。",
            "cover": "effects/new-disaster-storm.webp"
          },
          {
            "id": "disaster-apocalypse",
            "name": "异常天空",
            "prompt": "异常低压云幕、压迫的天空与安静城市，遵循真实空气透视。",
            "cover": "effects/new-disaster-apocalypse.webp"
          },
          {
            "id": "disaster-volcano",
            "name": "火山灾变",
            "prompt": "喷发火山、火山灰柱与闪电，暗红熔岩照亮远处地貌。",
            "cover": "effects/new-disaster-volcano.webp"
          },
          {
            "id": "disaster-tsunami",
            "name": "海啸巨浪",
            "prompt": "巨浪逼近海岸城市，水体规模、浪形及海岸视角可信。",
            "cover": "effects/new-disaster-tsunami.webp"
          },
          {
            "id": "disaster-dust",
            "name": "沙尘风暴",
            "prompt": "巨大的沙尘墙逼近公路，天空被尘埃遮蔽，保持自然能见度。",
            "cover": "effects/new-disaster-dust.webp"
          },
          {
            "id": "disaster-wildfire",
            "name": "山火烟霾",
            "prompt": "山林火线与大片烟幕，橙色火光映照疏散道路与树木。",
            "cover": "effects/new-disaster-wildfire.webp"
          },
          {
            "id": "disaster-winter",
            "name": "极寒暴雪",
            "prompt": "被暴风雪和积冰覆盖的城市街道，寒雾和路灯呈现低能见度。",
            "cover": "effects/new-disaster-winter.webp"
          },
          {
            "id": "disaster-flood",
            "name": "洪水纪实",
            "prompt": "暴雨后的洪水淹没街道和建筑，水位、漂浮物及反射真实。",
            "cover": "effects/new-disaster-flood.webp"
          },
          {
            "id": "disaster-earthquake",
            "name": "震后纪实",
            "prompt": "地震后的受损街区、混凝土碎片与搜救现场，采用克制纪实视角。",
            "cover": "effects/new-disaster-earthquake.webp"
          },
          {
            "id": "disaster-cosmic",
            "name": "天体灾变",
            "prompt": "虚构的小行星接近地平线，真实尺度的天空和自然光。",
            "cover": "effects/new-disaster-cosmic.webp"
          },
          {
            "id": "disaster-ocean",
            "name": "风暴海洋",
            "prompt": "风暴中的巨大海浪与渺小船只，水汽和风向连贯。",
            "cover": "effects/new-disaster-ocean.webp"
          },
          {
            "id": "disaster-quiet",
            "name": "灾后静寂",
            "prompt": "灾难后空旷街道与逐渐恢复的自然，安静晨光而非爆炸场面。",
            "cover": "effects/new-disaster-quiet.webp"
          }
        ]
      }
    ],
    "tags": [
      "photography"
    ]
  },
  {
    "id": "photography-director",
    "cover": "effects/new-phototype-portrait.webp",
    "name": "摄影导演",
    "title": "摄影导演 · 场景与氛围",
    "summary": "组合人像、纪实、时尚和镜头氛围，强调真实动作与光线。",
    "prompt": "依据主体和场景设计摄影视角、动作和自然光，镜头参数服务视觉目标，保持真实材质与自然的细节。",
    "steps": [
      {
        "id": "type",
        "name": "摄影类型",
        "choices": [
          {
            "id": "phototype-portrait",
            "name": "自然人像",
            "prompt": "亲密但不摆拍的人像，自然表情、真实皮肤和环境光。",
            "cover": "effects/new-phototype-portrait.webp"
          },
          {
            "id": "phototype-editorial",
            "name": "时尚人像",
            "prompt": "服装编辑摄影，明确姿态、材质、柔和而有方向的布光。",
            "cover": "effects/new-phototype-editorial.webp"
          },
          {
            "id": "phototype-street",
            "name": "街头纪实",
            "prompt": "街头人物及其环境，在自然发生的瞬间抓拍。",
            "cover": "effects/new-phototype-street.webp"
          },
          {
            "id": "phototype-couple",
            "name": "伴侣视角",
            "prompt": "旅行中的伴侣视角，自然互动和第一人称距离。",
            "cover": "effects/new-phototype-couple.webp"
          },
          {
            "id": "phototype-summer",
            "name": "夏日生命感",
            "prompt": "夏日阳光、鲜活动作、自然肤色与偶然的构图。",
            "cover": "effects/new-phototype-summer.webp"
          },
          {
            "id": "phototype-cosplay",
            "name": "角色写真",
            "prompt": "将参考角色的造型转译为可信的真人摄影，保留服装和身份特征。",
            "cover": "effects/new-phototype-cosplay.webp"
          },
          {
            "id": "phototype-macro",
            "name": "微距细节",
            "prompt": "细致的微距摄影，用真实景深突出材质与细节。",
            "cover": "effects/new-phototype-macro.webp"
          },
          {
            "id": "phototype-film",
            "name": "胶片叙事",
            "prompt": "自然的胶片颗粒、色彩和光影，保留现场感。",
            "cover": "effects/new-phototype-film.webp"
          }
        ]
      },
      {
        "id": "mood",
        "name": "光色氛围",
        "choices": [
          {
            "id": "photomood-natural",
            "name": "自然光",
            "prompt": "以场景真实自然光为主，不添加不合理的棚拍灯光。",
            "cover": "effects/new-photomood-natural.webp"
          },
          {
            "id": "photomood-blue",
            "name": "日系蓝调",
            "prompt": "蓝调时刻、雨雾、安静而克制的日常情绪。",
            "cover": "effects/new-photomood-blue.webp"
          },
          {
            "id": "photomood-ethereal",
            "name": "空灵柔光",
            "prompt": "适度柔焦与高光晕散，保留清晰主体。",
            "cover": "effects/new-photomood-ethereal.webp"
          },
          {
            "id": "photomood-sodium",
            "name": "钠灯夜雾",
            "prompt": "暖色钠灯、夜雾与孤独的城市氛围。",
            "cover": "effects/new-photomood-sodium.webp"
          },
          {
            "id": "photomood-expired",
            "name": "过期胶片",
            "prompt": "轻微褪色、色偏及胶片颗粒，避免过度滤镜。",
            "cover": "effects/new-photomood-expired.webp"
          },
          {
            "id": "photomood-infrared",
            "name": "红外胶片",
            "prompt": "红外摄影的洋红植被与清晰环境层次。",
            "cover": "effects/new-photomood-infrared.webp"
          },
          {
            "id": "photomood-anamorphic",
            "name": "宽银幕",
            "prompt": "宽银幕电影镜头、椭圆焦外与自然横向光晕。",
            "cover": "effects/new-photomood-anamorphic.webp"
          },
          {
            "id": "photomood-bleach",
            "name": "银残留",
            "prompt": "银残留工艺般的低饱和、高反差与保留的肤色。",
            "cover": "effects/new-photomood-bleach.webp"
          }
        ]
      }
    ],
    "tags": [
      "photography"
    ]
  },
  {
    "id": "poster-design",
    "cover": "effects/poster-source-swiss-editorial.webp",
    "name": "海报设计",
    "title": "设计师海报 · 视觉风格",
    "summary": "二十种专业海报方向，按内容组织字级、图形与版面。",
    "prompt": "围绕用户主题构建有层次的海报。只使用用户提供的文字，保持版式清晰；输出为平面作品。",
    "source": "https://github.com/howardz27/poster-generator-skill",
    "steps": [
      {
        "id": "style",
        "name": "海报风格",
        "choices": [
          {
            "id": "swiss-editorial",
            "name": "瑞士编辑",
            "prompt": "Create a 瑞士编辑 poster. Use clean neo-grotesk or grotesk sans-serif direction.; Favor strong scale contrast: oversized headline, compact metadata.; Use left alignment, asymmetric placement, and disciplined baseline rhythm.; Avoid decorative fonts and excessive type effects.; Use visible or implied grid columns.; Keep text blocks aligned and intentional.; Use rules, numbers, or small labels sparingly.",
            "cover": "effects/poster-source-swiss-editorial.webp"
          },
          {
            "id": "neo-brutalist",
            "name": "新粗野",
            "prompt": "Create a 新粗野 poster. Use heavy sans-serif, compressed type, monospace accents, or rough system typography.; Let type be oversized, cropped, boxed, repeated, or intentionally awkward.; Keep critical details readable despite the raw treatment.; Use chunky blocks and hard edges.; Embrace tension, overlap, and deliberate imbalance.; Make the headline feel immediate and unavoidable.; Keep source-supplied details in a brutally clear footer. Never turn action copy into a UI label or button.",
            "cover": "effects/poster-source-neo-brutalist.webp"
          },
          {
            "id": "luxury-minimal",
            "name": "奢华极简",
            "prompt": "Create a 奢华极简 poster. Use refined serif, elegant sans-serif, or subtle serif/sans contrast.; Use generous tracking and careful line spacing.; Keep headline short, calm, and spacious.; Metadata should feel like a luxury label, not a flyer block.; Use large negative space.; Place subject with confidence; do not over-explain.; Make every element feel intentional and expensive.",
            "cover": "effects/poster-source-luxury-minimal.webp"
          },
          {
            "id": "constructivist-impact",
            "name": "构成主义",
            "prompt": "Create a 构成主义 poster. Use bold condensed sans-serif or slab-like display type.; Set type at strong angles or in assertive blocks.; Use uppercase sparingly for impact.; Keep details in stable horizontal areas.; Use diagonals to create momentum.; Build contrast between massive shapes and precise text.; Use geometric framing and directional emphasis.",
            "cover": "effects/poster-source-constructivist-impact.webp"
          },
          {
            "id": "bauhaus-modular",
            "name": "包豪斯",
            "prompt": "Create a 包豪斯 poster. Use geometric sans-serif direction.; Favor clean hierarchy, numbers, labels, and modular text placement.; Keep type functional and balanced with shapes.; Build with clear modules and geometric relationships.; Use repetition, alignment, and proportional spacing.; Make ornament functional.; Let shapes carry rhythm and direction.",
            "cover": "effects/poster-source-bauhaus-modular.webp"
          },
          {
            "id": "pop-commercial",
            "name": "波普商业",
            "prompt": "Create a 波普商业 poster. Use bold friendly display sans-serif or chunky headline type.; Make offer/product names highly readable.; Use badges, bursts, labels, or repeated words only with discipline.; Put the product or offer in the first read.; Use clear source-supplied price and offer placement. If action copy is supplied, render it as plain promotional typography without button styling.; Keep energy high but hierarchy simple.; Use repetition to amplify, not clutter.",
            "cover": "effects/poster-source-pop-commercial.webp"
          },
          {
            "id": "cinematic-key-art",
            "name": "电影主视觉",
            "prompt": "Create a 电影主视觉 poster. Use cinematic title typography with strong spacing and controlled effects.; Keep credits/details small but legible in a footer or lower lockup.; Avoid excessive font variety.; Establish one dramatic focal subject.; Place title lockup in a classic poster zone.; Use atmospheric negative space for text.; Make lighting guide the eye.",
            "cover": "effects/poster-source-cinematic-key-art.webp"
          },
          {
            "id": "data-editorial",
            "name": "数据编辑",
            "prompt": "Create a 数据编辑 poster. Use crisp sans-serif hierarchy with numeric emphasis.; Make key numbers large and editorial.; Use labels and captions sparingly.; Keep chart text readable and minimal.; Start with a strong headline insight.; Use data visuals as supporting evidence, not decoration.; Keep chart forms simple and legible.",
            "cover": "effects/poster-source-data-editorial.webp"
          },
          {
            "id": "organic-craft",
            "name": "有机手作",
            "prompt": "Create a 有机手作 poster. Use friendly serif, soft sans-serif, or carefully controlled hand-lettered direction.; Keep handmade type readable and not overly whimsical.; Use small labels like tags, stamps, or notes.; Use slight irregularity while preserving alignment.; Let materials and texture create warmth.; Keep focal point simple and friendly.",
            "cover": "effects/poster-source-organic-craft.webp"
          },
          {
            "id": "futurist-gradient",
            "name": "未来渐变",
            "prompt": "Create a 未来渐变 poster. Use modern geometric or neo-grotesk sans-serif direction.; Keep type crisp, minimal, and high-contrast.; Avoid overly sci-fi fonts; let composition feel advanced rather than gimmicky.; Use one luminous focal field or abstract object.; Keep text in calm high-contrast zones.; Use glow as accent, not decoration everywhere.; Preserve a premium sense of space and depth.",
            "cover": "effects/poster-source-futurist-gradient.webp"
          },
          {
            "id": "editorial-collage",
            "name": "编辑拼贴",
            "prompt": "Create a 编辑拼贴 poster. Use bold editorial serif/sans contrast or confident magazine display type.; Combine large headline with smaller caption-like labels.; Allow controlled overlap between type and image fragments.; Keep required details in a clean label or footer.; Use one dominant cutout or headline as anchor.; Let layers create depth while preserving reading zones.; Balance dense collage with open negative space.",
            "cover": "effects/poster-source-editorial-collage.webp"
          },
          {
            "id": "japanese-ma",
            "name": "日式留白",
            "prompt": "Create a 日式留白 poster. Use elegant Mincho-style serif, restrained sans-serif, or vertical text direction where appropriate.; Keep copy sparse and calm.; Use small metadata with precise placement.; Avoid decorative faux-Asian type.; Use emptiness as the main design element.; Place focal subject off-center.; Use asymmetry and quiet scale contrast.",
            "cover": "effects/poster-source-japanese-ma.webp"
          },
          {
            "id": "monochrome-typographic",
            "name": "单色字体",
            "prompt": "Create a 单色字体 poster. Use large typographic scale, weight contrast, tracking, and line breaks.; Combine sans-serif weights or serif/sans contrast with discipline.; Treat text as image.; Keep small text minimal and sharply aligned.; Build strong hierarchy through scale alone.; Use tension between dense type and empty space.; Crop type only when meaning remains clear.",
            "cover": "effects/poster-source-monochrome-typographic.webp"
          },
          {
            "id": "art-deco-luxe",
            "name": "装饰艺术",
            "prompt": "Create a 装饰艺术 poster. Use elegant geometric display type inspired by Art Deco proportions.; Pair title with refined small caps or clean sans-serif metadata.; Keep lettering sharp and symmetrical.; Favor symmetry, vertical central axis, and ornamental framing.; Use gold/metal accents sparingly and precisely.; Keep poster elegant, not overloaded.; Details should sit in a formal lockup.",
            "cover": "effects/poster-source-art-deco-luxe.webp"
          },
          {
            "id": "risograph-zine",
            "name": "孔版小志",
            "prompt": "Create a 孔版小志 poster. Use friendly bold sans-serif, hand-rendered display type, or typewriter/mono accents.; Keep copy short and punchy.; Allow slight misregistration or handmade unevenness.; Use 2-3 ink colors maximum.; Embrace print imperfection but keep hierarchy readable.; Use playful blocks and repeated motifs.; Make it feel locally printed and tactile.",
            "cover": "effects/poster-source-risograph-zine.webp"
          },
          {
            "id": "glassmorphism-ui",
            "name": "玻璃拟态",
            "prompt": "Create a 玻璃拟态 poster. Use crisp modern sans-serif typography.; Place text inside translucent panels with strong contrast.; Keep labels minimal. Use glass as a compositional material, not as fake interactive UI.; Use one hero panel and a few supporting cards.; Keep transparency effects legible.; Maintain generous padding and rounded geometry.; Use depth to guide attention, not decorate everything.",
            "cover": "effects/poster-source-glassmorphism-ui.webp"
          },
          {
            "id": "surreal-3d-editorial",
            "name": "超现实3D",
            "prompt": "Create a 超现实3D poster. Use clean editorial sans-serif or refined serif paired with strong object composition.; Keep type secondary to the surreal visual unless the headline is the concept.; Place text in calm negative space.; Use one clear surreal idea.; Make the impossible object feel physically believable.; Preserve strong negative space for typography.; Use lighting and shadow to create premium realism.",
            "cover": "effects/poster-source-surreal-3d-editorial.webp"
          },
          {
            "id": "retro-futurism",
            "name": "复古未来",
            "prompt": "Create a 复古未来 poster. Use rounded geometric type, vintage sci-fi display, or clean sans-serif with retro spacing.; Keep typography bold and readable.; Use small metadata like a vintage label or mission tag.; Combine vintage motifs with modern spacing.; Use one strong retro-future symbol.; Keep the poster optimistic, cinematic, and clean.; Avoid pure nostalgia by preserving contemporary hierarchy.",
            "cover": "effects/poster-source-retro-futurism.webp"
          },
          {
            "id": "botanical-premium",
            "name": "植物高端",
            "prompt": "Create a 植物高端 poster. Use elegant serif or refined sans-serif with generous spacing.; Keep text quiet and polished.; Pair product/event name with botanical Latin-style label only if relevant.; Use botanical forms as elegant framing or central subject.; Preserve airy negative space.; Keep palette muted and expensive.; Avoid rustic clutter; aim for boutique editorial.",
            "cover": "effects/poster-source-botanical-premium.webp"
          },
          {
            "id": "hyperreal-product",
            "name": "超写实产品",
            "prompt": "Create a 超写实产品 poster. Use clean commercial sans-serif typography.; Keep the product name and supplied benefits direct. Include action copy only when explicitly provided in the source.; Use callouts sparingly and align them with product geometry.; Product is the main hero and must look accurate and desirable.; Use benefit callouts only where they support conversion.; Keep background premium and uncluttered.; When action copy is supplied, integrate it as a plain typographic footer or caption without button styling.",
            "cover": "effects/poster-source-hyperreal-product.webp"
          }
        ]
      }
    ],
    "tags": [
      "design"
    ]
  },
  {
    "id": "brand-visual",
    "cover": "effects/new-brand-identity.webp",
    "name": "品牌视觉",
    "title": "品牌与中文视觉",
    "summary": "从标志、包装到社媒物料，建立统一的品牌视觉语言。",
    "prompt": "根据主题建立统一的品牌概念、色彩和版式，仅使用用户提供的名称与文案。",
    "steps": [
      {
        "id": "deliverable",
        "name": "设计内容",
        "choices": [
          {
            "id": "brand-identity",
            "name": "品牌识别",
            "prompt": "在同一画面中呈现品牌标志、字体、色彩与视觉应用，保持系统一致。",
            "cover": "effects/new-brand-identity.webp"
          },
          {
            "id": "brand-logo",
            "name": "标志设计",
            "prompt": "围绕品牌核心设计简洁易识别的原创标志，避免多余装饰。",
            "cover": "effects/new-brand-logo.webp"
          },
          {
            "id": "brand-packaging",
            "name": "包装系统",
            "prompt": "统一品牌色彩、字体与材质的产品包装视觉。",
            "cover": "effects/new-brand-packaging.webp"
          },
          {
            "id": "brand-social",
            "name": "社媒物料",
            "prompt": "为品牌制作一致的社交媒体宣传视觉。",
            "cover": "effects/new-brand-social.webp"
          },
          {
            "id": "brand-icon",
            "name": "图标系统",
            "prompt": "设计几何一致、视觉统一的原创图标系统。",
            "cover": "effects/new-brand-icon.webp"
          },
          {
            "id": "brand-chinese",
            "name": "中文视觉",
            "prompt": "用中文文字结构和文化意象组织当代海报。",
            "cover": "effects/new-brand-chinese.webp"
          },
          {
            "id": "brand-blueprint",
            "name": "轴测信息",
            "prompt": "以轴测网格、模块和清晰说明表现结构信息。",
            "cover": "effects/new-brand-blueprint.webp"
          },
          {
            "id": "brand-diorama",
            "name": "微缩叙事",
            "prompt": "用精细微缩场景和材质表达品牌故事。",
            "cover": "effects/new-brand-diorama.webp"
          }
        ]
      }
    ],
    "tags": [
      "design",
      "commerce"
    ]
  },
  {
    "id": "ecommerce-studio",
    "cover": "effects/new-ecom-website-home.webp",
    "name": "电商创作",
    "title": "电商创作 · 商品与广告",
    "summary": "商品主图、广告、详情说明与基于参考图的编辑。",
    "prompt": "尽量保留参考商品的形状、材质、颜色和标识；仅使用用户提供的商品事实与文字。套图保持用户给出的视觉体系。",
    "source": "https://github.com/buluslan/gpt-image2-ecommerce",
    "steps": [
      {
        "id": "kind",
        "name": "创作方向",
        "choices": [
          {
            "id": "product",
            "name": "商品拍摄",
            "prompt": "",
            "cover": "effects/new-ecom-group-product.webp"
          },
          {
            "id": "campaign",
            "name": "营销广告",
            "prompt": "",
            "cover": "effects/new-ecom-group-campaign.webp"
          },
          {
            "id": "explain",
            "name": "说明展示",
            "prompt": "",
            "cover": "effects/new-ecom-group-explain.webp"
          },
          {
            "id": "edit",
            "name": "商品编辑",
            "prompt": "",
            "cover": "effects/new-ecom-group-edit.webp"
          }
        ]
      },
      {
        "id": "scenario-product",
        "name": "选择场景",
        "when": {
          "kind": [
            "product"
          ]
        },
        "choices": [
          {
            "id": "ecom-hero-image",
            "name": "白底",
            "prompt": "制作白底/纯色底产品主图。视觉方向：type: product photography; background: clean white background; lighting: soft diffused studio lighting, even illumination; composition: centered, front view。根据用户提供的商品、文案和素材完成单张画面；不得虚构商品规格。",
            "cover": "effects/new-ecom-hero-image.webp",
            "edit": false
          },
          {
            "id": "ecom-lifestyle-scene",
            "name": "场景化生活图",
            "prompt": "制作场景化生活图。视觉方向：type: lifestyle product photography; setting: 用户提供的信息; lighting: natural 用户提供的信息 light; composition: 用户提供的信息; mood: 用户提供的信息。根据用户提供的商品、文案和素材完成单张画面；不得虚构商品规格。",
            "cover": "effects/new-ecom-lifestyle-scene.webp",
            "edit": false
          },
          {
            "id": "ecom-flat-lay",
            "name": "平铺图",
            "prompt": "制作平铺图。视觉方向：type: flat lay photography, top-down view; props: 用户提供的信息; background: 用户提供的信息; color_palette: 用户提供的信息; lighting: soft natural window light from top-left at 45 degrees。根据用户提供的商品、文案和素材完成单张画面；不得虚构商品规格。",
            "cover": "effects/new-ecom-flat-lay.webp",
            "edit": false
          },
          {
            "id": "ecom-detail-macro",
            "name": "细节微距图",
            "prompt": "制作细节微距图。视觉方向：type: macro product photography; detail: visible 用户提供的信息; lighting: 用户提供的信息; camera: shot with 用户提供的信息。根据用户提供的商品、文案和素材完成单张画面；不得虚构商品规格。",
            "cover": "effects/new-ecom-detail-macro.webp",
            "edit": false
          },
          {
            "id": "ecom-multi-product",
            "name": "多产品套装",
            "prompt": "制作多产品套装/组合展示。视觉方向：type: multi-product bundle photography; arrangement: organized composition, all products clearly visible; background: 用户提供的信息; decorative: 用户提供的信息。根据用户提供的商品、文案和素材完成单张画面；不得虚构商品规格。",
            "cover": "effects/new-ecom-multi-product.webp",
            "edit": false
          },
          {
            "id": "ecom-packaging",
            "name": "包装设计展示",
            "prompt": "制作包装设计展示。视觉方向：type: packaging design visualization; display: 用户提供的信息; surface: premium marble surface; decorative: scattered luxury elements; lighting: soft directional with metallic reflections。根据用户提供的商品、文案和素材完成单张画面；不得虚构商品规格。",
            "cover": "effects/new-ecom-packaging.webp",
            "edit": false
          },
          {
            "id": "ecom-packaging-unbox",
            "name": "包装拆箱流程图",
            "prompt": "制作包装拆箱流程图（开箱步骤/层次展示）。视觉方向：type: unboxing sequence / packaging layer reveal; sequence: 用户提供的信息; presentation: step-by-step reveal OR exploded layer view; surface: premium neutral surface。根据用户提供的商品、文案和素材完成单张画面；不得虚构商品规格。",
            "cover": "effects/new-ecom-packaging-unbox.webp",
            "edit": false
          },
          {
            "id": "ecom-gift-set",
            "name": "节日礼盒场景图",
            "prompt": "制作节日礼盒场景图（节庆送礼套装）。视觉方向：type: festive gift set scene photography; occasion: 用户提供的信息; arrangement: gift box presentation with ribbon, card, festive props; mood: warm celebratory gifting atmosphere。根据用户提供的商品、文案和素材完成单张画面；不得虚构商品规格。",
            "cover": "effects/new-ecom-gift-set.webp",
            "edit": false
          }
        ]
      },
      {
        "id": "scenario-campaign",
        "name": "选择场景",
        "when": {
          "kind": [
            "campaign"
          ]
        },
        "choices": [
          {
            "id": "ecom-poster-banner",
            "name": "促销海报",
            "prompt": "制作促销海报/Banner。视觉方向：type: promotional poster design; background: 用户提供的信息; headline: 用户提供的信息; subtitle: 用户提供的信息; price: 用户提供的信息; cta: 用户提供的信息; style: 用户提供的信息。根据用户提供的商品、文案和素材完成单张画面；不得虚构商品规格。",
            "cover": "effects/new-ecom-poster-banner.webp",
            "edit": false
          },
          {
            "id": "ecom-social-media",
            "name": "社交媒体素材",
            "prompt": "制作社交媒体素材。视觉方向：type: social media content; platform: 用户提供的信息; composition: phone camera perspective, slightly off-center; lighting: natural indoor lighting; overlay: 用户提供的信息。根据用户提供的商品、文案和素材完成单张画面；不得虚构商品规格。",
            "cover": "effects/new-ecom-social-media.webp",
            "edit": false
          },
          {
            "id": "ecom-ugc-style",
            "name": "UGC风格",
            "prompt": "制作UGC风格/买家秀。视觉方向：type: authentic UGC snapshot; style: smartphone front camera selfie, casual snapshot, NOT professional photography; environment: real lived-in space, slightly messy, NOT styled; lighting: indoor lighting with warm yellow cast, uneven; imperfection: visible noise/grain, imperfect framing, off-center, slightly tilted。根据用户提供的商品、文案和素材完成单张画面；不得虚构商品规格。",
            "cover": "effects/new-ecom-ugc-style.webp",
            "edit": false
          },
          {
            "id": "ecom-model-showcase",
            "name": "模特展示图",
            "prompt": "制作模特展示图。视觉方向：type: editorial beauty/fashion photography; camera: shot with 用户提供的信息; lighting: natural window light creating realistic highlights; skin_detail: visible pores, natural skin texture, NOT retouched; expression: 用户提供的信息。根据用户提供的商品、文案和素材完成单张画面；不得虚构商品规格。",
            "cover": "effects/new-ecom-model-showcase.webp",
            "edit": false
          },
          {
            "id": "ecom-creative-concept",
            "name": "创意概念广告图",
            "prompt": "制作创意概念广告图。视觉方向：type: creative advertising photography; concept: 用户提供的信息; effects: 用户提供的信息; color_palette: 用户提供的信息; art_direction: 用户提供的信息。根据用户提供的商品、文案和素材完成单张画面；不得虚构商品规格。",
            "cover": "effects/new-ecom-creative-concept.webp",
            "edit": false
          },
          {
            "id": "ecom-luxury-atmospherics",
            "name": "奢华氛围渲染",
            "prompt": "制作奢华氛围渲染。视觉方向：type: luxury product photography with atmospheric effects; surface: polished dark reflective surface; atmosphere: wisps of smoke, floating petals, light particles; lighting: dramatic rim light + cool ambient fill; background: infinite dark void with subtle gradient。根据用户提供的商品、文案和素材完成单张画面；不得虚构商品规格。",
            "cover": "effects/new-ecom-luxury-atmospherics.webp",
            "edit": false
          },
          {
            "id": "ecom-magazine-editorial",
            "name": "杂志大片",
            "prompt": "制作杂志大片/封面。视觉方向：type: fashion/beauty magazine cover editorial; model: person holding or wearing product in editorial pose; makeup_hair: polished editorial beauty look; background: studio backdrop in warm/tonal color; lighting: beauty dish + rim light, editorial setup; layout: magazine masthead area at top, barcode space at bottom。根据用户提供的商品、文案和素材完成单张画面；不得虚构商品规格。",
            "cover": "effects/new-ecom-magazine-editorial.webp",
            "edit": false
          },
          {
            "id": "ecom-seasonal-campaign",
            "name": "季节主题网格",
            "prompt": "制作季节主题网格。视觉方向：type: seasonal product campaign grid; layout: 2x2 grid, one product in four seasonal settings; spring: pastel tones, blossoms, morning dew, soft light; summer: bright warm tones, tropical elements, golden light; autumn: warm amber, dried leaves, cinnamon, window light; winter: cool blues, pine branches, frost, moonlight。根据用户提供的商品、文案和素材完成单张画面；不得虚构商品规格。",
            "cover": "effects/new-ecom-seasonal-campaign.webp",
            "edit": false
          },
          {
            "id": "ecom-sports-campaign",
            "name": "运动",
            "prompt": "制作运动/健身广告。视觉方向：type: sports/fitness advertising campaign photography; athlete: athletic model in dynamic pose with product; props: sports equipment as visual anchor, exaggerated scale; background: minimal dark studio with reflective floor; typography: bold condensed headline + subtitle。根据用户提供的商品、文案和素材完成单张画面；不得虚构商品规格。",
            "cover": "effects/new-ecom-sports-campaign.webp",
            "edit": false
          },
          {
            "id": "ecom-storefront",
            "name": "店铺门面",
            "prompt": "制作店铺门面/空间摄影。视觉方向：type: retail/storefront architectural photography; exterior: clean facade with signage and window display; interior: curated display shelving, consultation area, ambient lighting; lighting: golden hour exterior or warm ambient interior。根据用户提供的商品、文案和素材完成单张画面；不得虚构商品规格。",
            "cover": "effects/new-ecom-storefront.webp",
            "edit": false
          },
          {
            "id": "ecom-device-mockup",
            "name": "设备界面模型",
            "prompt": "制作设备界面模型。视觉方向：type: product device mockup photography; device: laptop or smartphone on desk; screen_content: modern clean app/dashboard interface; desk_accessories: coffee cup, plant, notebook, natural work environment; lighting: natural window light with warm fill。根据用户提供的商品、文案和素材完成单张画面；不得虚构商品规格。",
            "cover": "effects/new-ecom-device-mockup.webp",
            "edit": false
          },
          {
            "id": "ecom-livestream",
            "name": "电商直播间场景",
            "prompt": "制作电商直播间场景。视觉方向：type: e-commerce livestream screenshot; product_action: 用户提供的信息; background: real home-style livestream setup; ui_overlay: live commerce UI elements; lighting: ring light from front, warm indoor overhead mixing in。根据用户提供的商品、文案和素材完成单张画面；不得虚构商品规格。",
            "cover": "effects/new-ecom-livestream.webp",
            "edit": false
          },
          {
            "id": "ecom-website-home",
            "name": "电商首页",
            "prompt": "围绕用户的品牌和商品设计一张完整的电商网站首页视觉稿，包含清晰的导航、主视觉、商品推荐与购买入口，统一版式、色彩和产品图片。只使用用户提供的品牌和文案；这是一张视觉设计图。",
            "cover": "effects/new-ecom-website-home.webp"
          }
        ]
      },
      {
        "id": "scenario-explain",
        "name": "选择场景",
        "when": {
          "kind": [
            "explain"
          ]
        },
        "choices": [
          {
            "id": "ecom-before-after",
            "name": "使用前后对比图",
            "prompt": "制作使用前后对比图。视觉方向：type: before/after comparison visualization; before_state: 用户提供的信息; after_state: 用户提供的信息; metrics: 用户提供的信息; divider: elegant center divider。根据用户提供的商品、文案和素材完成单张画面；不得虚构商品规格。",
            "cover": "effects/new-ecom-before-after.webp",
            "edit": false
          },
          {
            "id": "ecom-infographic",
            "name": "信息图",
            "prompt": "制作信息图/A+Content。视觉方向：type: e-commerce product infographic; features: 用户提供的信息; layout: structured sections with clear hierarchy; data_vis: 用户提供的信息; color_scheme: 用户提供的信息。根据用户提供的商品、文案和素材完成单张画面；不得虚构商品规格。",
            "cover": "effects/new-ecom-infographic.webp",
            "edit": false
          },
          {
            "id": "ecom-size-spec",
            "name": "尺寸规格+使用步骤图",
            "prompt": "制作尺寸规格+使用步骤图。视觉方向：type: product specification and usage guide infographic; dimensions: 用户提供的信息; steps: 用户提供的信息; extras: 用户提供的信息; style: clean professional layout。根据用户提供的商品、文案和素材完成单张画面；不得虚构商品规格。",
            "cover": "effects/new-ecom-size-spec.webp",
            "edit": false
          },
          {
            "id": "ecom-comparison-chart",
            "name": "竞品对比图",
            "prompt": "制作竞品对比图（横向 vs 对比）。视觉方向：type: side-by-side competitor comparison graphic; layout: split comparison with our brand highlighted; criteria: 用户提供的信息; visual_cue: checkmark vs cross / filled vs empty / glowing vs muted。根据用户提供的商品、文案和素材完成单张画面；不得虚构商品规格。",
            "cover": "effects/new-ecom-comparison-chart.webp",
            "edit": false
          },
          {
            "id": "ecom-a-plus-modules",
            "name": "亚马逊 A+ 模块图",
            "prompt": "制作亚马逊 A+ 模块图（精确尺寸）。视觉方向：type: Amazon A+ Content module graphic (precise platform dimensions); module_size: 用户提供的信息; layout: modular brand story with header, feature blocks, comparison, lifestyle; brand_system: 用户提供的信息 palette, 用户提供的信息 typography。根据用户提供的商品、文案和素材完成单张画面；不得虚构商品规格。",
            "cover": "effects/new-ecom-a-plus-modules.webp",
            "edit": false
          },
          {
            "id": "ecom-multi-angle-grid",
            "name": "产品多角度网格",
            "prompt": "制作产品多角度网格。视觉方向：type: product photography grid layout; grid: 2x2 or 3x3 equal squares; variation: different angles or colorways; background: clean white in each cell; separators: thin white borders between cells。根据用户提供的商品、文案和素材完成单张画面；不得虚构商品规格。",
            "cover": "effects/new-ecom-multi-angle-grid.webp",
            "edit": false
          },
          {
            "id": "ecom-exploded-view",
            "name": "技术拆解",
            "prompt": "制作技术拆解/爆炸图。视觉方向：type: technical product exploded view; components: 用户提供的信息; arrangement: vertical stack with increasing spacing; background: clean light gray or white; labels: thin leader lines to callout labels with name and key spec。根据用户提供的商品、文案和素材完成单张画面；不得虚构商品规格。",
            "cover": "effects/new-ecom-exploded-view.webp",
            "edit": false
          },
          {
            "id": "ecom-brand-story",
            "name": "品牌故事图",
            "prompt": "制作品牌故事图（创始人/工艺/传承叙事）。视觉方向：type: brand story / heritage narrative graphic; narrative_angle: 用户提供的信息; visual_elements: 用户提供的信息; mood: editorial documentary tone, authentic human touch。根据用户提供的商品、文案和素材完成单张画面；不得虚构商品规格。",
            "cover": "effects/new-ecom-brand-story.webp",
            "edit": false
          }
        ]
      },
      {
        "id": "scenario-edit",
        "name": "选择场景",
        "when": {
          "kind": [
            "edit"
          ]
        },
        "choices": [
          {
            "id": "ecom-try-on-virtual",
            "name": "虚拟试穿",
            "prompt": "制作虚拟试穿/产品融入场景。视觉方向：type: product integration / virtual try-on; setting: 用户提供的信息; atmosphere: 用户提供的信息; integration: product prominently displayed, naturally belonging in scene。根据用户提供的商品、文案和素材完成单张画面；不得虚构商品规格。",
            "cover": "effects/new-ecom-try-on-virtual.webp",
            "edit": true
          },
          {
            "id": "ecom-ghost-mannequin",
            "name": "隐形模特",
            "prompt": "制作隐形模特。视觉方向：type: ghost mannequin product photography; form: invisible mannequin creating natural 3D body shape; details: natural shoulder slope, bust/chest contour, waist curve visible; background: clean white or soft gray gradient; lighting: three-point studio setup, gentle dimension。根据用户提供的商品、文案和素材完成单张画面；不得虚构商品规格。",
            "cover": "effects/new-ecom-ghost-mannequin.webp",
            "edit": true
          },
          {
            "id": "ecom-edit-bg-swap",
            "name": "换背景",
            "prompt": "制作换背景（保产品换场景）。视觉方向：type: edit the supplied real product photograph; replace only the surrounding scene; preserve: Keep the product itself unchanged: preserve its exact shape, proportions, packaging, cap, logo, label text, material and visible details; integration: match the new background lighting and contact shadows naturally; constraints_edit: do not redesign, relabel, duplicate, or obscure the product。根据用户提供的商品、文案和素材完成单张画面；不得虚构商品规格。",
            "cover": "effects/new-ecom-edit-bg-swap.webp",
            "edit": true
          },
          {
            "id": "ecom-edit-recolor",
            "name": "换色",
            "prompt": "制作换色（产品多色变体）。视觉方向：type: product recolor variant (preserve form, change only color/finish); preservation: identical form factor, silhouette, proportions, logo, label, material texture pattern as reference; color_application: 用户提供的信息 applied with realistic material response (matte/metallic/glossy as original)。根据用户提供的商品、文案和素材完成单张画面；不得虚构商品规格。",
            "cover": "effects/new-ecom-edit-recolor.webp",
            "edit": true
          },
          {
            "id": "ecom-edit-seasonal",
            "name": "换季",
            "prompt": "制作换季（同产品不同季节氛围）。视觉方向：type: seasonal atmosphere swap (preserve product, change season/holiday mood); seasonal_setting: 用户提供的信息 setting with thematic props; lighting: season-matched color temperature and lighting。根据用户提供的商品、文案和素材完成单张画面；不得虚构商品规格。",
            "cover": "effects/new-ecom-edit-seasonal.webp",
            "edit": true
          },
          {
            "id": "ecom-edit-localization",
            "name": "本地化",
            "prompt": "制作本地化（同产品不同市场视觉调整）。视觉方向：type: market localization edit (preserve product, adapt aesthetic/text/model for target region); region: 用户提供的信息; adaptation: 用户提供的信息; text_overlay: 用户提供的信息。根据用户提供的商品、文案和素材完成单张画面；不得虚构商品规格。",
            "cover": "effects/new-ecom-edit-localization.webp",
            "edit": true
          },
          {
            "id": "ecom-edit-mask",
            "name": "蒙版",
            "prompt": "制作蒙版/局部编辑（保区域改区域）。视觉方向：type: masked regional edit (preserve specified region, modify target region); preserve_region: 用户提供的信息; edit_region: 用户提供的信息; edit_instruction: 用户提供的信息。根据用户提供的商品、文案和素材完成单张画面；不得虚构商品规格。",
            "cover": "effects/new-ecom-edit-mask.webp",
            "edit": true
          },
          {
            "id": "ecom-bulk-product-swap",
            "name": "爆款图换品",
            "prompt": "制作爆款图换品（保版式批量替换产品）。视觉方向：type: bulk product replacement across a reference image set, preserving everything except the product itself; preserve: the new product's shape, proportions, 用户提供的信息 packaging, logo, and label text come ONLY from image 1; scale it naturally to fit each scene's perspective and contact shadows。根据用户提供的商品、文案和素材完成单张画面；不得虚构商品规格。",
            "cover": "effects/new-ecom-bulk-product-swap.webp",
            "edit": true
          },
          {
            "id": "ecom-bulk-translate",
            "name": "保版式批量翻译",
            "prompt": "制作保版式批量翻译（多市场图集一键换语言）。视觉方向：type: layout-preserving text translation across an image set; integration: translated text must fit naturally in the original text areas — adjust tracking/leading minimally if needed, never reflow or resize design elements。根据用户提供的商品、文案和素材完成单张画面；不得虚构商品规格。",
            "cover": "effects/new-ecom-bulk-translate.webp",
            "edit": true
          },
          {
            "id": "ecom-transparent-cutout",
            "name": "透明抠图",
            "prompt": "制作透明抠图（PNG/WebP 透明底产品提取）。视觉方向：type: product extraction onto fully transparent background (official GPT-Image-2.5 cutout recipe, verbatim); output: centered product, crisp silhouette, no halos/fringing; preserve: product geometry and label legibility exactly; constraints: Add only light polishing. Do not add a solid backdrop, checkerboard, scenery, or shadow. Do not restyle the product; remove the background and preserve clean alpha transparency.。根据用户提供的商品、文案和素材完成单张画面；不得虚构商品规格。",
            "cover": "effects/new-ecom-transparent-cutout.webp",
            "edit": true
          },
          {
            "id": "ecom-motion-gif",
            "name": "产品动图",
            "prompt": "制作产品动图（多格帧图合成 GIF/WebP 动效）。视觉方向：type: 16-frame contact sheet for stop-motion style product animation, arranged as a 4x4 grid, frames read left-to-right top-to-bottom; motion: camera orbits the product 用户提供的信息 by 60 degrees total across the sequence (start 30 degrees left, end 30 degrees right), product stays centered and stationary, background elements slide horizontally to convey rotation; grid: equal square cells, consistent margins, consistent lighting from frame 1 to frame 16, no frame borders or numbering。根据用户提供的商品、文案和素材完成单张画面；不得虚构商品规格。",
            "cover": "effects/new-ecom-motion-gif.webp",
            "edit": true
          }
        ]
      }
    ],
    "tags": [
      "commerce",
      "design"
    ]
  },
  {
    "id": "commercial-photo",
    "cover": "effects/new-commercial-dark.webp",
    "name": "商业摄影",
    "title": "商业摄影 · 商品与材质",
    "summary": "面向商品的静物布光、材质和创意广告。",
    "prompt": "以用户提供的商品信息为准，保留商品外观并为创作方向设计合理的布光与场景。",
    "steps": [
      {
        "id": "direction",
        "name": "摄影方向",
        "choices": [
          {
            "id": "commercial-architecture",
            "name": "建筑静物",
            "prompt": "几何建筑台座与克制的影棚产品静物。",
            "cover": "effects/new-commercial-architecture.webp"
          },
          {
            "id": "commercial-dark",
            "name": "暗调奢华",
            "prompt": "深色背景、轮廓光与精致材质的高端商品摄影。",
            "cover": "effects/new-commercial-dark.webp"
          },
          {
            "id": "commercial-splash",
            "name": "高速水花",
            "prompt": "高速凝固的水花和流体环绕商品，物理关系可信。",
            "cover": "effects/new-commercial-splash.webp"
          },
          {
            "id": "commercial-texture",
            "name": "材质微距",
            "prompt": "微距表现材料表面、光泽与触感。",
            "cover": "effects/new-commercial-texture.webp"
          },
          {
            "id": "commercial-exploded",
            "name": "结构拆解",
            "prompt": "有序展示产品真实组成和结构关系，不虚构功能。",
            "cover": "effects/new-commercial-exploded.webp"
          },
          {
            "id": "commercial-surreal",
            "name": "巨物广告",
            "prompt": "通过商品与环境的比例对比创造超现实广告。",
            "cover": "effects/new-commercial-surreal.webp"
          },
          {
            "id": "commercial-japan",
            "name": "日式极简",
            "prompt": "自然材质、留白与柔和日光的日式商业摄影。",
            "cover": "effects/new-commercial-japan.webp"
          },
          {
            "id": "commercial-acid",
            "name": "酸性商业",
            "prompt": "大胆色彩、动势排版与潮流商业图形。",
            "cover": "effects/new-commercial-acid.webp"
          }
        ]
      }
    ],
    "tags": [
      "photography",
      "commerce"
    ]
  },
  {
    "id": "content-visual",
    "cover": "effects/cc2-handdrawn_knowledge_card.webp",
    "name": "内容配图",
    "title": "内容配图 · 中文视觉与图标",
    "summary": "知识图解、东方插画、材质字体、微缩场景及图标风格。",
    "prompt": "围绕用户提供的主题与文字创作一张内容视觉作品，保持信息层级清楚。",
    "source": "https://github.com/izscc/cc2image",
    "steps": [
      {
        "id": "category",
        "name": "内容类型",
        "choices": [
          {
            "id": "A",
            "name": "知识图解",
            "prompt": "",
            "cover": "effects/cc2-handdrawn_knowledge_card.webp"
          },
          {
            "id": "B",
            "name": "东方人文",
            "prompt": "",
            "cover": "effects/cc2-oriental_editorial_illustration.webp"
          },
          {
            "id": "C",
            "name": "极简材质",
            "prompt": "",
            "cover": "effects/cc2-premium_product_ad_poster.webp"
          },
          {
            "id": "D",
            "name": "字体材质",
            "prompt": "",
            "cover": "effects/cc2-acrylic_dimensional_type.webp"
          },
          {
            "id": "E",
            "name": "纸艺拼贴",
            "prompt": "",
            "cover": "effects/cc2-retro_minimal_poster_illustration.webp"
          },
          {
            "id": "F",
            "name": "微缩广告",
            "prompt": "",
            "cover": "effects/cc2-miniature_map_life_scene.webp"
          },
          {
            "id": "Z",
            "name": "其他视觉",
            "prompt": "",
            "cover": "effects/cc2-dark_neon_search_ui.webp"
          },
          {
            "id": "H",
            "name": "图标设计",
            "prompt": "",
            "cover": "effects/cc2-cute_3d_plastic_icon.webp"
          }
        ]
      },
      {
        "id": "style-A",
        "name": "视觉风格",
        "when": {
          "category": [
            "A"
          ]
        },
        "choices": [
          {
            "id": "cc2-handdrawn_knowledge_card",
            "name": "手绘知识风",
            "prompt": "整体风格像高质量中文知识博主的手绘知识图解系统：暖白纸感背景，黑灰细线手绘，低饱和浅色块，中文手写字，自然成熟，克制精致，留白充足，轻商业内容资产感。",
            "cover": "effects/cc2-handdrawn_knowledge_card.webp"
          },
          {
            "id": "cc2-study_note_card",
            "name": "学习笔记风",
            "prompt": "整体风格为学习笔记风：米白纸张背景，中间是一张带轻微阴影的笔记纸卡片，周围有胶带、回形针、便签、贴纸等学习手账元素。使用低饱和浅紫、浅黄、奶油白、深绿色配色。标题醒目，正文分区清晰，搭配少量手绘学习图标和简笔插画。整体像精心整理的学习笔记、小红书知识卡片或高质量学习手账，",
            "cover": "effects/cc2-study_note_card.webp"
          },
          {
            "id": "cc2-pastel_learning_pyramid",
            "name": "粉彩金字塔风",
            "prompt": "整体风格为粉彩金字塔风：白色或米白纸张纹理背景，主体是柔和粉彩笔刷绘制的分层金字塔、阶梯或漏斗。每层使用低饱和粉色、橙色、黄色、薄荷绿、浅蓝、浅紫等色块。文字像手写笔记，搭配虚线、箭头、百分比、小标签。整体轻松、清楚、学习感强，像手绘学习方法海报。",
            "cover": "effects/cc2-pastel_learning_pyramid.webp"
          },
          {
            "id": "cc2-childlike_cultural_infographic",
            "name": "童趣科普风",
            "prompt": "整体风格为童趣科普风：白色纸张背景，黑色手绘边框，水彩手绘插画，线条自然、有童趣。画面包含多个文化物件、可爱人物、虚线箭头、标签说明和气泡旁白。配色温和，像少儿文化科普海报、儿童绘本知识页或课堂小报。文字清楚但",
            "cover": "effects/cc2-childlike_cultural_infographic.webp"
          },
          {
            "id": "cc2-quirky_doodle_character_flow",
            "name": "怪诞小人风",
            "prompt": "整体风格为怪诞小人风：16:9 横版，纯白背景，大量留白，黑色细线手绘，线条自然略带抖动。画面中有一个或多个怪诞小人角色；优先参考内置校准样图目录 assets/examples/xiaohei/ 的小黑 IP 稳定特征，但",
            "cover": "effects/cc2-quirky_doodle_character_flow.webp"
          },
          {
            "id": "cc2-real_object_doodle_composite",
            "name": "实物涂鸦风",
            "prompt": "整体风格为实物涂鸦风：干净白色或暖白纸张背景，真实日常物品被物理放置在画面中，并与黑色手绘线稿角色无缝结合。真实物品必须成为角色或场景的关键部分，例如头、头发、大脑、身体、负担、心脏、武器、衣服、道具或爆炸效果。手绘部分使用简单黑色墨线，像快速漫画草图，表情夸张、动作明确、幽默而有情绪。画面通过真实物品和线稿之间的语义错位形成视觉双关，既聪明又易懂。背景极简，大量留白，真实物品有自然光影和摄影质感。可以加入一句短手写吐槽文字。",
            "cover": "effects/cc2-real_object_doodle_composite.webp"
          },
          {
            "id": "cc2-editorial_line_infographic_poster",
            "name": "竖版线稿长图风",
            "prompt": "整体风格为竖版线稿长图风：适合把流程、教程、规则、方法论、SOP、AI 工作流和项目复盘做成竖版 9:16 中文知识长图。画面使用白色或暖白纸张背景，顶部是粗黑大标题和短副标题，中段用 2x2 或纵向多面板卡片组织信息，底部放总结区或行动清单。视觉语言参考 modern editorial line system：黑白线稿人物、几何扁平比例、简单表情、城市生活/办公场景、代码窗口、文件夹、便签、放大镜、箭头、图标和规则卡。排版像中文杂志信息图：粗细线对比、圆角边框、编号黑色圆点、强层级、大留白，少量低饱和浅黄色、淡紫色、浅橙或浅绿色只用于强调块、提示框和状态标记。文字可以比普通配图更多，但必须短句化、分区清楚、可读；优先 4-6 个模块，每个模块只讲一个动作或判断。",
            "cover": "effects/cc2-editorial_line_infographic_poster.webp"
          }
        ]
      },
      {
        "id": "style-B",
        "name": "视觉风格",
        "when": {
          "category": [
            "B"
          ]
        },
        "choices": [
          {
            "id": "cc2-oriental_editorial_illustration",
            "name": "典籍山水风",
            "prompt": "整体风格为典籍山水风：暖白宣纸质感背景，低饱和蓝金配色，石青、金色、米白、墨灰为主，画面像高端文化杂志或图书封面。主体使用巨大文化隐喻物，例如打开的古籍、卷轴、山河、地图、书页、河流。加入少量微缩人物，人物像行走在典籍和山水之间。整体诗意、克制、留白充足，有历史感、文化感、东方美学和高级出版物质感。",
            "cover": "effects/cc2-oriental_editorial_illustration.webp"
          },
          {
            "id": "cc2-minimal_healing_metaphor_comic",
            "name": "治愈漫画风",
            "prompt": "整体风格为极简治愈隐喻漫画风：暖白纸张纹理背景，大量留白，黑色手绘线条，线条自然略带抖动。画面中有一个小小的圆脸小孩，黑色短发，穿黄色连帽衫或黄色上衣，黑色短裤，白色小鞋，脸颊有浅粉色腮红。用极少的道具表达情绪隐喻，例如花、浇水壶、充电线、爱心、磁铁、云朵、太阳、旗子、文字雨。配色极简，只使用黑白、黄色、少量红色和浅粉。画面安静、温柔、治愈、像成人内在小孩漫画或极简情绪绘本。",
            "cover": "effects/cc2-minimal_healing_metaphor_comic.webp"
          },
          {
            "id": "cc2-black_void_glowing_hands",
            "name": "黑场肢体风",
            "prompt": "整体风格为黑场肢体风：纯黑背景，大量留黑，画面中只有几只手、手臂或身体局部从黑暗中浮现，边缘有柔和白色轮廓光，主体部分渐隐到黑暗里。构图极简但有强烈心理隐喻，表达触达、连接、孤独、寻找、求助、关系张力。文字极少，像艺术展海报或心理主题封面。",
            "cover": "effects/cc2-black_void_glowing_hands.webp"
          },
          {
            "id": "cc2-oriental_floral_minimal_editorial",
            "name": "花艺留白风",
            "prompt": "整体风格为花艺留白风：浅色纸张或墙面肌理背景，大面积留白，画面中使用红色花瓣、花枝、圆月、水面倒影、小鸟、女性侧脸或优雅剪影作为核心意象。色彩克制，以象牙白、浅青、灰绿、墨色、红色和淡粉为主。构图安静、诗意、精致，有东方美学、文学杂志和高端花艺海报质感。",
            "cover": "effects/cc2-oriental_floral_minimal_editorial.webp"
          },
          {
            "id": "cc2-zen_ink_philosophy_poster",
            "name": "禅意水墨风",
            "prompt": "整体风格为禅意水墨风：米白宣纸质感背景，大面积留白，黑色水墨笔触作为主体，搭配一个红色或粉色圆日。画面中可以有极小的人物剪影、行者、武士、僧人、松树、山石、路径或远山。构图极简，文字像哲学格言或书页排版，可以中英混排，少量红色印章点缀。整体安静、克制、东方、内省、有修行感。",
            "cover": "effects/cc2-zen_ink_philosophy_poster.webp"
          },
          {
            "id": "cc2-minimal_line_art",
            "name": "线条艺术风",
            "prompt": "整体风格为线条艺术风：纯白或暖白背景，大量留白，用极简黑色线条表达主体。线条可以是连续一笔画，也可以是少量克制的轮廓线，线条自然流动、干净、轻盈。画面只保留最关键的人物姿态、关系动作、场景轮廓或概念符号，不画复杂细节。允许根据主题加入少量点缀色，例如浅粉爱心、黄色灯泡、浅蓝远方、红色重点或浅灰阴影。整体安静、优雅、克制、有情绪和概念感。",
            "cover": "effects/cc2-minimal_line_art.webp"
          },
          {
            "id": "cc2-expressive_3d_quirky_character",
            "name": "3D怪表情风",
            "prompt": "整体风格为3D怪表情风：极简白色、浅灰或浅米色背景，大量留白，一个圆润夸张的 3D 小人角色作为主视觉。参考内置校准样图 assets/examples/3d_quirky/ 的角色质感、表情强度、动作夸张度和极简背景，但",
            "cover": "effects/cc2-expressive_3d_quirky_character.webp"
          },
          {
            "id": "cc2-giant_chinese_concept_poster",
            "name": "大字海报风",
            "prompt": "整体风格为大字海报风：高级中文概念海报，竖版 3:4 或 4:5，巨大中文主标题是绝对主体，字形清晰完整、无错字、无缺笔，占据画面 45%-75%。画面必须先理解输入文字的表层含义、深层寓意、情绪气质、文化联想、人物命运感和隐含张力，再自动决定最适合的字体气质、构图、色彩和视觉隐喻。人物、物体、空间或象征元素必须与大字发生关系，例如字中开门、字里藏城市、字的缝隙透出风景、字像建筑、字像墙、字像路、字像牢笼、字像窗、字像裂缝、字被光穿透、人物站在字下或走入字中。大字是第一视觉，隐喻图像是第二视觉，小字是第三视觉。小字只保留三处：左上角 2-4 个关键词，右侧竖排一句命运感短句，左下角一句传播力总结句。整体高级、极简、克制、展览级，有强排版、强隐喻、强情绪、强记忆点。",
            "cover": "effects/cc2-giant_chinese_concept_poster.webp"
          }
        ]
      },
      {
        "id": "style-C",
        "name": "视觉风格",
        "when": {
          "category": [
            "C"
          ]
        },
        "choices": [
          {
            "id": "cc2-premium_product_ad_poster",
            "name": "产品海报风",
            "prompt": "整体风格为产品海报风：竖版高级商业广告海报，产品是绝对主角，使用高质量商业摄影或超真实 CGI 渲染，产品清晰锐利、材质真实、细节丰富、光影专业。产品占画面 35%-70%，边缘锐利、结构可信，不能被人物或文字抢走主体地位。根据产品属性自动选择最适合的广告创意方向：英雄近景、时尚巨物、极端场景、爆炸拆解、微缩人物互动或生活方式大片。画面需要具有强第一视觉、强产品质感、强卖点表达和高级品牌感。可使用巨大标题、功能卖点标注、细线说明、图标、数字信息、品牌式排版。背景干净、有设计感，色彩根据产品和品牌气质自动选择。整体像高端电商首图、科技新品发布海报、时尚杂志广告或产品工程解析图。",
            "cover": "effects/cc2-premium_product_ad_poster.webp"
          },
          {
            "id": "cc2-frosted_glass_editorial",
            "name": "磨砂情绪风",
            "prompt": "整体风格为磨砂情绪风：画面像隔着一层半透明磨砂玻璃观看人物、身体局部或情绪化物体，主体轮廓被柔和模糊，只露出局部阴影、形状和深色轮廓。背景为低饱和冷灰、灰绿、雾白或浅蓝色，大量留白，构图极简。文字采用现代极简排版，可以用少量亮黄色或黑色作为强调。整体像艺术节、音乐节、设计展或高级品牌海报，安静、神秘、克制、疏离。",
            "cover": "effects/cc2-frosted_glass_editorial.webp"
          },
          {
            "id": "cc2-translucent_object_editorial",
            "name": "透明物件风",
            "prompt": "整体风格为透明物件风：低饱和米灰、浅灰绿或雾白背景，大量留白，中心放置一个由半透明玻璃、磨砂塑料、亚克力或柔软充气材质构成的抽象物件。物件内部可以有被磨砂遮挡的柔和彩色块，边缘有细腻高光、折射、阴影和真实材质感。文字使用现代无衬线排版，克制、干净、像高端设计工作室作品集或设计展海报。",
            "cover": "effects/cc2-translucent_object_editorial.webp"
          },
          {
            "id": "cc2-glassmorphism_gradient_blob",
            "name": "玻璃气泡风",
            "prompt": "整体风格为玻璃气泡风：浅灰白背景，主体是半透明液态玻璃 blob，有柔和的橙色、粉色、蓝色、青色渐变光晕，边缘有折射、高光和柔和阴影。文字与玻璃形体形成前后穿插，部分文字被磨砂玻璃模糊遮挡，部分文字清晰浮在前景。整体现代、轻盈、未来感、设计感强，但",
            "cover": "effects/cc2-glassmorphism_gradient_blob.webp"
          },
          {
            "id": "cc2-soft_neumorphism_ui",
            "name": "柔光界面风",
            "prompt": "整体风格为柔光界面风：浅灰白、淡蓝灰或雾白背景，UI 控件像从背景中柔和凸起或凹陷，带有细腻软阴影、内阴影和环境光。主体可以是搜索框、圆形控制器、滑杆、卡片或数字面板。可以加入少量暖橙、浅蓝、浅绿光晕作为反馈状态。整体干净、轻科技、柔和、安静，像高端智能产品界面或交互设计海报。",
            "cover": "effects/cc2-soft_neumorphism_ui.webp"
          },
          {
            "id": "cc2-minimal_line_shadow_brand",
            "name": "线性品牌风",
            "prompt": "整体风格为线性品牌风：浅灰白或淡蓝灰背景，大量留白，主体由极细黑灰线条构成一个巨大的数字、符号、字母或几何形。主体带有半透明长阴影、轻微折射和淡淡彩色光点。排版极简，像高端科技品牌发布会、手机新品海报或设计品牌主视觉。",
            "cover": "effects/cc2-minimal_line_shadow_brand.webp"
          },
          {
            "id": "cc2-white_mono_texture_editorial",
            "name": "白色肌理风",
            "prompt": "整体风格为白色肌理风：画面几乎只使用白色、浅灰和黑色，主体是白色材质痕迹，例如厚涂刷痕、纸张折痕、压痕、浮起边缘、光影切面或微妙纹理。大量留白，文字排版像高端编辑网页、艺术书页或设计作品集封面。整体安静、克制、深思感强。",
            "cover": "effects/cc2-white_mono_texture_editorial.webp"
          },
          {
            "id": "cc2-minimal_architecture_portfolio",
            "name": "建筑线稿风",
            "prompt": "整体风格为建筑线稿风：白色或浅灰纸张背景，大量留白，使用极细黑色线条、水平基准线、虚线路径、微型人物剪影和少量文字排版。画面像建筑设计作品集封面、空间叙事图或设计学院 portfolio。整体冷静、克制、理性，有路径感和空间感。",
            "cover": "effects/cc2-minimal_architecture_portfolio.webp"
          },
          {
            "id": "cc2-editorial_line_character",
            "name": "编辑线稿风",
            "prompt": "整体风格为编辑线稿风：现代编辑设计语言，黑白极简线稿人物，干净扁平几何比例，简单脸部，风格化身体。画面把主题转译成日常城市生活场景，例如通勤、手机使用、阅读、购物、自拍、行走、休息、听音乐、工作和多任务处理。使用杂志式大标题、非对称排版层级、大量留白和强版面块。人物主体保持黑白单色，柔和色块只用于背景、包装、UI 面板、产品标签和分区块。点缀色可用柔黄、低饱和紫、暖橙、低饱和粉和奶油白。整体像品牌视觉系统、杂志插画、网站首屏、包装或多面板 campaign board。",
            "cover": "effects/cc2-editorial_line_character.webp"
          },
          {
            "id": "cc2-editorial_object_annotation_card",
            "name": "具象标注风",
            "prompt": "整体风格为具象标注风：纯白或暖白背景，大量留白，左侧是大号现代无衬线标题、副标题和三条原则列表，右侧是一个高清真实具象物品作为核心隐喻。物品可以是植物、叶子、花、石头、钥匙、镜子、指南针、绳子、书、杯子、灯泡、地图等，不局限于植物。物品具有真实摄影质感、自然阴影、细腻纹理和局部细节，像被放在白纸上的研究对象。画面周围加入虚线箭头、小圆点定位、括号、波浪下划线、手写注释、手绘星星、小爱心和下划线等标注系统，并加入一个极简手绘小人作为观察者或操作者。整体像高级编辑知识卡片、设计方法论页或 AI playbook 页面。",
            "cover": "effects/cc2-editorial_object_annotation_card.webp"
          },
          {
            "id": "cc2-isometric_modular_system",
            "name": "轴测模块系统风",
            "prompt": "整体风格为轴测模块系统风：统一等距/轴测视角，所有物体服从同一套斜向网格和轴线，远近不缩放，不使用戏剧化透视。画面像高端产品官网、SaaS 架构图、城市地图、服务流程图或品牌插画体系。主体由可组合模块构成：平台、方块、楼层、路径、台阶、管道、桥、门、窗口、浮动信息卡片、微型人物和图标。顶面承载路径、地图或平面关系；侧面承载层级、结构和状态；标签短而清楚。配色低饱和，常用米白、浅蓝、浅绿、浅黄、深蓝灰，线条统一，阴影轻微。重点对象通过尺寸、位置、颜色和描边控制优先级。适合解释系统、流程、空间、路线、组件关系和品牌系列。",
            "cover": "effects/cc2-isometric_modular_system.webp"
          },
          {
            "id": "cc2-monochrome_system_editorial",
            "name": "黑白系统风",
            "prompt": "整体风格为黑白系统风：黑白灰单色，高对比，白色或浅灰背景，巨型黑色粗体中文或英文字作为主视觉，搭配细线网格、编号、条形码、页码、REF 编号、模块分隔线和工业化信息排版。画面中使用系统隐喻物件，例如透明档案盒、索引卡、文件柜、锁、阶梯、门、路径线、路线图、货船、集装箱、柱状图、微缩人物等，表达知识封装、方法系统、SOP、路径判断、流程标准化或规模化分发。构图像高级方法论手册、SOP 封面、品牌 guideline、工业设计板或专业知识产品封面。整体冷静、专业、系统、权威、可执行。",
            "cover": "effects/cc2-monochrome_system_editorial.webp"
          }
        ]
      },
      {
        "id": "style-D",
        "name": "视觉风格",
        "when": {
          "category": [
            "D"
          ]
        },
        "choices": [
          {
            "id": "cc2-acrylic_dimensional_type",
            "name": "亚克力字风",
            "prompt": "整体风格为亚克力字风：标题文字被设计成真实可触摸的 3D 字母物件，材质包括透明亚克力、半透明彩色塑料、线框金属、磨砂玻璃或纸质。背景为干净白色或浅灰摄影棚，光线柔和，字母投下自然阴影。整体年轻、现代、轻盈、有品牌设计感。",
            "cover": "effects/cc2-acrylic_dimensional_type.webp"
          },
          {
            "id": "cc2-embossed_typography_poster",
            "name": "纸雕字体风",
            "prompt": "整体风格为纸雕字体风：文字本身作为主视觉，使用同色系纸张浮雕、凹刻、压痕、挖空和柔和阴影来呈现立体感。背景是白色、浅灰、米色或牛皮纸质感，整体接近单色，极简、大量留白、安静、高级，像艺术书封、设计海报或品牌口号页。",
            "cover": "effects/cc2-embossed_typography_poster.webp"
          },
          {
            "id": "cc2-transparent_architectural_type",
            "name": "透明字境风",
            "prompt": "整体风格为透明字境风：浅灰或雾白背景，画面中心是一个巨大的数字、字母或汉字，像透明玻璃、水晶或亚克力建筑。字体内部有云雾、天空、山体、光线、微型人物或空间场景，边缘有清晰的玻璃折射和细白线轮廓。整体超现实、安静、宏大、有建筑空间感和高级封面质感。",
            "cover": "effects/cc2-transparent_architectural_type.webp"
          },
          {
            "id": "cc2-fluffy_soft_typography",
            "name": "毛绒字体风",
            "prompt": "整体风格为毛绒字体风：文字本身是主视觉，字体由柔软的毛绒、毛巾布、羊羔绒、绒线或蓬松纤维构成，边缘有细密绒毛，触感柔软。背景为白色、奶油色或浅灰色，光线柔和，文字投下自然阴影。可以加入小星星、笑脸、暖光或少量可爱符号。整体温暖、治愈、可爱、轻松。",
            "cover": "effects/cc2-fluffy_soft_typography.webp"
          },
          {
            "id": "cc2-cloud_typography_cover",
            "name": "云朵字体风",
            "prompt": "整体风格为云朵字体风：蓝天或青蓝渐变天空背景，标题文字由真实蓬松的白云组成，云朵边缘柔软、自然、立体，有阳光照射和云影。画面开阔、明亮、向上，带有希望、成长、疗愈和新开始的感觉。可以加入少量小云、阳光、远处山影或天空层次。",
            "cover": "effects/cc2-cloud_typography_cover.webp"
          },
          {
            "id": "cc2-foam_bubble_typography",
            "name": "泡沫字体风",
            "prompt": "整体风格为泡沫字体风：蓝色湿润瓷砖或浴室墙面背景，表面有水滴、泡泡、凝结水珠和高光反射。标题文字一部分是醒目的扁平粗体字，一部分是由白色清洁泡沫、海绵或肥皂泡组成的立体字，边缘有泡孔和湿润质感。整体清爽、有能量、广告海报感强，适合表达焕新、清洁、重启、梦想变大。",
            "cover": "effects/cc2-foam_bubble_typography.webp"
          },
          {
            "id": "cc2-luxury_gold_typography",
            "name": "金属奢华风",
            "prompt": "整体风格为金属奢华风：浅米色、象牙白或暖灰背景，标题使用金色、香槟金或银色立体 serif 字体，具有金属反射、高光、斜面、柔和投影和高级光泽。画面排版克制，加入少量细线图标、装饰线和小号说明文字。整体像高端品牌、节日庆典、颁奖活动或奢华餐饮海报。",
            "cover": "effects/cc2-luxury_gold_typography.webp"
          },
          {
            "id": "cc2-semantic_material_typography",
            "name": "语义字体风",
            "prompt": "整体风格为语义字体风：文字本身是画面主角，根据标题含义自动选择最贴合语义的真实材质、物体结构或自然纹理来构成字体。字体可以由木板、石头、苔藓、沙尘、蜂蜜、水果、金属机械、玻璃、纸张、布料、火焰、水、云朵、泥土、齿轮、线稿或混合材料构成。材质必须服务内容含义，而不是随机装饰。画面背景简洁，通常为白色、浅灰或干净摄影棚背景，保留大量留白。文字要醒目、可读、有强烈触感和真实光影。可以加入少量副标题、标签或编辑说明，但",
            "cover": "effects/cc2-semantic_material_typography.webp"
          },
          {
            "id": "cc2-glyph_object_imagery",
            "name": "字物意象风",
            "prompt": "整体风格为字物意象风：以用户输入的文字、观点或金句为核心，先理解其表层含义、深层寓意、情绪、隐喻和传播点，再选择一个最贴切的具象物品、动作或场景作为视觉载体。让文字与物品形态高度融合：文字可以组成物体轮廓、填充物体内部、沿着边缘弯曲、成为动作轨迹、变成纹理、枝叶、蒸汽、水流、尾巴、影子或结构。画面以手写书法字、粗黑墨迹、干刷笔触、极简线稿、大量留白为主，辅以少量点睛色和小红色印章。整体要有东方手写感、幽默感、意境感和设计巧思。",
            "cover": "effects/cc2-glyph_object_imagery.webp"
          }
        ]
      },
      {
        "id": "style-E",
        "name": "视觉风格",
        "when": {
          "category": [
            "E"
          ]
        },
        "choices": [
          {
            "id": "cc2-retro_minimal_poster_illustration",
            "name": "复古海报风",
            "prompt": "整体风格为复古海报风：米白旧纸背景，轻微复古纸张纹理，大面积纯色块构成主体，常用钴蓝、芥末黄、米白、少量黑色。人物和物件高度几何化、简化，像中世纪现代海报、复古书封、丝网印刷或版画插画。构图简洁，留白充足，字体克制优雅。",
            "cover": "effects/cc2-retro_minimal_poster_illustration.webp"
          },
          {
            "id": "cc2-editorial_balloon_collage",
            "name": "气球拼贴风",
            "prompt": "整体风格为气球拼贴风：白色纸张背景，大量留白，主体由几个半透明彩色圆片组成，像气球、光片或抽象希望符号。圆片颜色可以是粉色、橙色、黄色、深蓝、紫色，带透明叠加和投影。下方加入灰黑色细线素描人物、购物车、篮子、船、平台等叙事元素，用细线连接到圆片。文字采用粗体黑色编辑排版，像高质量品牌广告或企业文化海报。",
            "cover": "effects/cc2-editorial_balloon_collage.webp"
          },
          {
            "id": "cc2-paper_cut_profile_silhouette",
            "name": "纸雕剪影风",
            "prompt": "整体风格为纸雕剪影风：白色或浅色纸张背景，主体是一个单色纸雕剪影，通常是人物侧脸、头像、动物或象征物。剪影内部嵌入行业相关元素，例如桥梁、城市、工具、设备、书本、树木、道路或系统结构。剪影有纸张厚度、切割边缘和真实投影。配色克制，可以使用红色、深蓝、黑色或单色。",
            "cover": "effects/cc2-paper_cut_profile_silhouette.webp"
          },
          {
            "id": "cc2-torn_paper_note_minimal",
            "name": "撕纸便签风",
            "prompt": "整体风格为撕纸便签风：大面积米色或暖灰纸张背景，中心或偏下放一小片白色撕裂纸条，边缘不规则，有真实纸张纤维和柔和投影。纸条上只写一个词或一句非常短的话。构图极简、大量留白、安静、私密，像信念便签、心理提醒卡或每日一句。",
            "cover": "effects/cc2-torn_paper_note_minimal.webp"
          },
          {
            "id": "cc2-embroidered_patch_brand",
            "name": "刺绣徽章风",
            "prompt": "整体风格为刺绣徽章风：背景是柔软织物、帆布、棉布或牛仔布，主体由皮革贴片、刺绣布标、缝线和补丁组成。标题或标志像缝在布料上的徽章，有真实皮革纹理、针脚、边缘包边、轻微阴影和手工质感。颜色可使用复古红、黄、蓝、绿和米白。整体像学院风徽章、品牌补丁、服饰标签或设计师工具包封面。",
            "cover": "effects/cc2-embroidered_patch_brand.webp"
          }
        ]
      },
      {
        "id": "style-F",
        "name": "视觉风格",
        "when": {
          "category": [
            "F"
          ]
        },
        "choices": [
          {
            "id": "cc2-miniature_map_life_scene",
            "name": "微缩地图风",
            "prompt": "整体风格为微缩地图风：背景是浅色地图、城市平面图、地铁路线图或世界地图，带柔和景深和轻微模糊。画面中放置几个微缩人物，像小模型一样站在不同地点，形成过去的自己与现在的自己之间的对话。主标题和文案像印在地图上的路标、坐标或路线说明。配色柔和，常用浅蓝、淡绿、米白、灰蓝。",
            "cover": "effects/cc2-miniature_map_life_scene.webp"
          },
          {
            "id": "cc2-miniature_checklist_scene",
            "name": "微缩清单风",
            "prompt": "整体风格为微缩清单风：背景是一张巨大清单、计划表、任务表或笔记纸，上面有复选框、表格线、打勾符号和淡化文字。几个微缩人物像小模型一样在纸面上工作、打勾、画线、搬运目标或完成任务。画面采用斜俯视角，景深柔和，配色为米色、浅灰、淡黄和深灰文字。整体像执行力、项目管理或习惯养成主题的温柔广告海报。",
            "cover": "effects/cc2-miniature_checklist_scene.webp"
          },
          {
            "id": "cc2-isometric_timeline_miniature",
            "name": "时间微缩风",
            "prompt": "整体风格为时间微缩风：使用 45° 等距俯视视角，创建一个横向展开的微型 3D 时间轴展台。画面像微型博物馆、桌面沙盘或精致教育插画。底座被分成 4-6 个清晰时代区域，从左到右展示主题从早期到现代的演化。每个区域放置该时代最具代表性的物件、工具、设备、环境或技术，并加入少量微型人物与场景互动。顶部居中放大标题，下方放副标题和极简时间轴图标。整体材质柔和、干净、精致，光线均匀，背景为纯色或柔和渐变。",
            "cover": "effects/cc2-isometric_timeline_miniature.webp"
          },
          {
            "id": "cc2-fabric_micro_scene_ad",
            "name": "布料微缩风",
            "prompt": "整体风格为布料微缩风：背景是真实织物、衬衫、布料、皮革或服装局部，能看到纤维纹理、纽扣、缝线和褶皱。主题文字或数字像刺绣、织纹、印花或补丁一样出现在布料上。几个微缩人物像模型工人一样在文字周围工作、缝制、绘制、修补或协作。画面有真实摄影感、浅景深和品牌广告质感，适合表达匠心、劳动、细节和工艺。",
            "cover": "effects/cc2-fabric_micro_scene_ad.webp"
          },
          {
            "id": "cc2-giant_letter_lifestyle_scene",
            "name": "巨字生活风",
            "prompt": "整体风格为巨字生活风：纯色摄影棚背景，通常是深蓝、浅蓝、白色或品牌色；画面中心是巨大的立体白色字母或中文文字结构，每个字母像一个可进入的小空间。人物在字母中学习、开会、阅读、陪伴、休息或互动，形成温暖的生活场景。光线柔和，阴影真实，排版极简，像高端品牌广告或系列视觉海报。",
            "cover": "effects/cc2-giant_letter_lifestyle_scene.webp"
          },
          {
            "id": "cc2-crowd_typography_scene",
            "name": "人群造字风",
            "prompt": "整体风格为人群造字风：白色或浅灰色巨大地面空间，高空俯视视角，大量真实微缩小人按照主题排列成一个有意义的巨大文字、数字、符号、图表或隐喻图形。小人有真实服装颜色和自然长阴影，部分人物成群，部分人物零散分布，形成社会观察感。文字排版像印在地面上，主标题使用粗黑中文字体，副标题较小，顶部可加入杂志栏目、目录、页码和灰色刊名，整体像财经杂志、深度报道或社会议题封面。",
            "cover": "effects/cc2-crowd_typography_scene.webp"
          }
        ]
      },
      {
        "id": "style-Z",
        "name": "视觉风格",
        "when": {
          "category": [
            "Z"
          ]
        },
        "choices": [
          {
            "id": "cc2-dark_neon_search_ui",
            "name": "霓虹搜索风",
            "prompt": "整体风格为霓虹搜索风：纯黑深空背景，彩色霓虹光带或光环在画面中穿梭，带有细腻颗粒噪点和柔和辉光。前景是一个半透明磨砂质感的搜索框、输入框或胶囊按钮，文字极少，像 AI 搜索产品的启动界面。可以加入一个极简白色小角色或小动物，增强探索感。整体神秘、现代、轻未来感、数字产品感。",
            "cover": "effects/cc2-dark_neon_search_ui.webp"
          },
          {
            "id": "cc2-scribble_furball_character_family",
            "name": "毛球角色家族风",
            "prompt": "整体风格为毛球角色家族风，必须锁定同一套 IP 造型：暖白纸张背景；近圆但不规整的乱线身体，由中等数量、粗细均匀的黑色手绘长线与大小环线自然交叉而成，中心略密、外缘较松，白底明显透出；外围保留数根逸出的大弧线。面部固定为两只紧贴、略有高低差的巨大纵向椭圆白眼和较小黑色椭圆瞳孔，眼睛直接嵌在线团中，不加眼镜式外框；没有常规鼻子，嘴巴只用极小弧线或情绪小口。四肢固定为粗细适中的纯黑单线、三至四指极简黑手和扁平黑色小椭圆脚。每个角色都必须戴同款明黄色长围巾：宽围巾横向包住身体下半部，右侧垂下一条带流苏的围巾尾，保留黑色褶皱线。角色变体只能改变瞳孔朝向、嘴型、动作和道具，不能改变乱线身体、眼睛比例、四肢画法和黄色围巾这四项固定识别特征。只使用黑、纸白和明黄色，整体有点乱、有点笨拙、机灵、温暖、童趣。",
            "cover": "effects/cc2-scribble_furball_character_family.webp"
          }
        ]
      },
      {
        "id": "style-H",
        "name": "视觉风格",
        "when": {
          "category": [
            "H"
          ]
        },
        "choices": [
          {
            "id": "cc2-cute_3d_plastic_icon",
            "name": "3D 新拟物风小图标",
            "prompt": "3D 新拟物风小图标：主体是圆润可爱的 3D app icon，半哑光塑料或精致树脂材质，饱满圆角、柔和轮廓、轻微倒角、干净结构。使用主色、次色、点缀色形成清晰但柔和的多色分层；等距前视角居中，浅灰或白色棚拍背景，轻柔阴影。",
            "cover": "effects/cc2-cute_3d_plastic_icon.webp"
          },
          {
            "id": "cc2-candy_glass_3d_icon",
            "name": "3D 糖果风格图标",
            "prompt": "3D 糖果风格图标：主体像光滑糖果或磨砂半透明玻璃，圆润极简几何，低对比、清爽可爱。使用同色系粉彩主色和辅助色，带奶白细节、柔和内部模糊、边缘微光、丝滑亚克力质感；3/4 顶前视角，纯白背景，轻接触阴影。",
            "cover": "effects/cc2-candy_glass_3d_icon.webp"
          },
          {
            "id": "cc2-airbnb_soft_miniature_icon",
            "name": "Airbnb 风软拟物图标",
            "prompt": "Airbnb 风软拟物图标：主体是温暖生活方式 3D miniature，小玩具模型般的大块面、粗圆比例、柔和圆边和哑光 clay-like 表面。可加入 1-2 个简单辅助物，形成 cozy 场景；使用低饱和暖色主色、辅助色、点缀色；暖白背景、柔和棚拍灯光、轻接触阴影。",
            "cover": "effects/cc2-airbnb_soft_miniature_icon.webp"
          },
          {
            "id": "cc2-circular_2_5d_vector_icon",
            "name": "圆形轻拟物风格图标",
            "prompt": "圆形轻拟物风格图标：柔和 2.5D 轴测矢量插画，像中文移动 App 金刚区功能图标。使用一个干净的圆形粉彩渐变背景作为裁切边界；主体占圆形约 72%-76%，略低于中心，使用分层矢量形状、柔和渐变、内阴影、边缘高光和清晰色块边界。",
            "cover": "effects/cc2-circular_2_5d_vector_icon.webp"
          },
          {
            "id": "cc2-soft_frosted_glass_icon",
            "name": "软糖风格图标",
            "prompt": "软糖风格图标：单个独立主体置于纯白背景，整体为柔软奶霜式 glassmorphism。使用奶白半透明磨砂玻璃、层叠半透明表面、圆润边缘、轻微景深和柔和折射；主体后方有主色/辅助色的柔雾光晕，颜色透过磨砂材质扩散。",
            "cover": "effects/cc2-soft_frosted_glass_icon.webp"
          },
          {
            "id": "cc2-circular_3d_texture_icon",
            "name": "环形 3D 质感图标",
            "prompt": "环形 3D 质感图标：系统级现代 3D app icon，1:1 方形画布，白色外背景，中心是大圆形低饱和马卡龙渐变底。圆形只是平面渐变背景，不是 3D 圆盘；内部是柔软 3D 拟物主体，低饱和同色系、奶油质感、圆润厚边、必要结构简化。主体略放大并被圆形底部裁切约 15%，3/4 等距视角，柔和左上光和轻微背后阴影。",
            "cover": "effects/cc2-circular_3d_texture_icon.webp"
          },
          {
            "id": "cc2-frosted_glass_ui_icon",
            "name": "磨砂玻璃质感小图标",
            "prompt": "磨砂玻璃质感小图标：极简分层 UI 图标，纯白背景、居中构图、没有外框。使用重叠圆角 UI 图层或简单几何来表达主体；超大 squircle 圆角、前层约 55% 半透明磨砂覆盖，后层同色系渐变并轻微上/左偏移，边缘柔和模糊，像 CSS backdrop-filter blur。可加入一个小圆角强调色装饰点。",
            "cover": "effects/cc2-frosted_glass_ui_icon.webp"
          },
          {
            "id": "cc2-pastel_reward_badge_icon",
            "name": "少女风奖牌图标",
            "prompt": "少女风奖牌图标：可爱柔软的移动 App reward badge，紧凑居中，半扁平 2.5D 卡通 UI 风格。主体是小盾牌奖牌或圆润徽章，可有柔和翅膀丝带、底部小星星/小花章、中心大号数字或极短字；粉彩渐变从主色到辅助色，半透明珐琅质感、低对比内阴影、柔和边缘光。浅色干净背景、柔和模糊投影、1:1 画幅。",
            "cover": "effects/cc2-pastel_reward_badge_icon.webp"
          }
        ]
      }
    ],
    "tags": [
      "illustration",
      "design",
      "commerce"
    ]
  },
  {
    "id": "engineering-blueprint",
    "name": "工程蓝图",
    "title": "工程蓝图",
    "summary": "流程、三视图、爆炸与剖面图，可叠加纸张和印刷质感。",
    "prompt": "将用户主题组织成工程图纸风格插画，区分轮廓线、尺寸线、中心线和隐藏线，合理安排引线、编号和标题栏；标注内容依据用户提供的信息。",
    "cover": "effects/engineering-blueprint-topology.webp",
    "source": "https://github.com/FANzR-arch/Phil-design-skills/tree/main/engineering-blueprint-sheet",
    "steps": [
      {
        "id": "drawing",
        "name": "图面模式",
        "choices": [
          {
            "id": "topology",
            "name": "流程拓扑",
            "prompt": "用设备节点、方向箭头与连接端口表达系统流程，标清分支、汇合和介质流向。",
            "summary": "用设备节点、方向箭头与连接端口表达系统流程，标清分支、汇合和介质流向。",
            "cover": "effects/engineering-blueprint-topology.webp"
          },
          {
            "id": "orthographic",
            "name": "正投三视",
            "prompt": "将同一产品组织为对齐的正视、侧视和俯视，区分轮廓、中心线、隐藏线与尺寸线。",
            "summary": "将同一产品组织为对齐的正视、侧视和俯视，区分轮廓、中心线、隐藏线与尺寸线。",
            "cover": "effects/engineering-blueprint-orthographic.webp"
          },
          {
            "id": "exploded",
            "name": "装配爆炸",
            "prompt": "沿清楚的装配轴分离部件，使用引线编号与零件表对应各层结构。",
            "summary": "沿清楚的装配轴分离部件，使用引线编号与零件表对应各层结构。",
            "cover": "effects/engineering-blueprint-exploded.webp"
          },
          {
            "id": "section",
            "name": "详图剖面",
            "prompt": "用剖切符号和剖面线解释内部关系，并为关键位置安排局部放大详图。",
            "summary": "用剖切符号和剖面线解释内部关系，并为关键位置安排局部放大详图。",
            "cover": "effects/engineering-blueprint-section.webp"
          }
        ]
      },
      {
        "id": "paper",
        "name": "纸张风格",
        "choices": [
          {
            "id": "cyanotype",
            "name": "经典晒图",
            "prompt": "深普鲁士蓝纸底与白色技术线，强调传统晒图的清楚对比。",
            "summary": "深普鲁士蓝纸底与白色技术线，强调传统晒图的清楚对比。",
            "cover": "effects/engineering-paper-cyanotype.webp"
          },
          {
            "id": "whiteprint",
            "name": "现代白图",
            "prompt": "白色或浅米色图纸配靛蓝技术线，适合标注较多的现代工程示意。",
            "summary": "白色或浅米色图纸配靛蓝技术线，适合标注较多的现代工程示意。",
            "cover": "effects/engineering-paper-whiteprint.webp"
          },
          {
            "id": "sepia",
            "name": "历史档案",
            "prompt": "棕黄色档案纸配深褐线稿，保留尺寸线与图面层级的可读性。",
            "summary": "棕黄色档案纸配深褐线稿，保留尺寸线与图面层级的可读性。",
            "cover": "effects/engineering-paper-sepia.webp"
          }
        ]
      },
      {
        "id": "texture",
        "name": "印刷质感",
        "choices": [
          {
            "id": "clean",
            "name": "干净印刷",
            "prompt": "细微纸纹与均匀印刷，保持线条和标注锐利。",
            "summary": "细微纸纹与均匀印刷，保持线条和标注锐利。",
            "cover": "effects/engineering-print-clean.webp"
          },
          {
            "id": "folded",
            "name": "折痕纸感",
            "prompt": "加入轻微墨色变化与折痕，文字和工程线仍保持清晰。",
            "summary": "加入轻微墨色变化与折痕，文字和工程线仍保持清晰。",
            "cover": "effects/engineering-print-folded.webp"
          },
          {
            "id": "aged",
            "name": "陈年批注",
            "prompt": "旧纸折角、水渍、图钉孔和少量红笔修订，磨损不遮住主要图面。",
            "summary": "旧纸折角、水渍、图钉孔和少量红笔修订，磨损不遮住主要图面。",
            "cover": "effects/engineering-print-aged.webp"
          }
        ]
      }
    ],
    "tags": [
      "engineering"
    ]
  },
  {
    "id": "technical-illustration",
    "name": "技术插画",
    "title": "技术插画",
    "summary": "工程网格、极简白底、动态等轴与实验编辑四种视觉体系。",
    "prompt": "把用户要解释的技术主题转成有明确关系和阅读路径的插画，图中标签沿用用户提供的名称。",
    "cover": "effects/engineering-tech-blueprint.webp",
    "source": "https://github.com/Nayuta403/tech-illustration",
    "steps": [
      {
        "id": "style",
        "name": "视觉体系",
        "choices": [
          {
            "id": "blueprint",
            "name": "工程网格",
            "prompt": "使用浅色工程网格、海军蓝线条与橙色强调，将技术概念组织为清楚的模块关系。",
            "summary": "使用浅色工程网格、海军蓝线条与橙色强调，将技术概念组织为清楚的模块关系。",
            "cover": "effects/engineering-tech-blueprint.webp"
          },
          {
            "id": "clean",
            "name": "极简白底",
            "prompt": "以白底、简洁矢量线稿、克制色彩和充足留白讲清技术结构。",
            "summary": "以白底、简洁矢量线稿、克制色彩和充足留白讲清技术结构。",
            "cover": "effects/engineering-tech-clean.webp"
          },
          {
            "id": "dynamic",
            "name": "动态等轴",
            "prompt": "在深色背景上安排等轴测结构，用发光能量流表现连接和运行方向。",
            "summary": "在深色背景上安排等轴测结构，用发光能量流表现连接和运行方向。",
            "cover": "effects/engineering-tech-dynamic.webp"
          },
          {
            "id": "bold",
            "name": "实验编辑",
            "prompt": "用大字号、强烈版式层级和实验性图形组织技术主题，保留关键结构的可读性。",
            "summary": "用大字号、强烈版式层级和实验性图形组织技术主题，保留关键结构的可读性。",
            "cover": "effects/engineering-tech-bold.webp"
          }
        ]
      }
    ],
    "tags": [
      "engineering",
      "illustration"
    ]
  },
  {
    "id": "mechanical-technical",
    "name": "机械解构",
    "title": "机械解构",
    "summary": "高精度材质与分层标注，提供腕表、火箭、键盘、动力总成和手机结构范例。",
    "prompt": "用清楚的部件分层、真实感材质和简洁技术引线展示结构，标注参数依照用户资料，画面用于技术视觉表达。",
    "cover": "effects/engineering-mechanical-custom.webp",
    "source": "https://github.com/wuyoscar/GPT-Image2-Skill/blob/main/skills/gpt-image/references/gallery-technical-illustration.md",
    "steps": [
      {
        "id": "subject",
        "name": "结构范例",
        "choices": [
          {
            "id": "custom",
            "name": "随主题",
            "prompt": "根据用户主题展示部件层次、装配关系或内部构造，以材质区分零件。",
            "summary": "根据用户主题展示部件层次、装配关系或内部构造，以材质区分零件。",
            "cover": "effects/engineering-mechanical-custom.webp"
          },
          {
            "id": "watch",
            "name": "腕表分解",
            "prompt": "以用户描述的机械腕表为主体，依次展示镜面、表盘、指针、机芯、擒纵机构、表壳及表带。",
            "summary": "以用户描述的机械腕表为主体，依次展示镜面、表盘、指针、机芯、擒纵机构、表壳及表带。",
            "cover": "effects/engineering-mechanical-watch.webp"
          },
          {
            "id": "rocket",
            "name": "火箭剖面",
            "prompt": "将用户描述的运载火箭组织为纵向剖面，清楚呈现载荷、贮箱、级间结构与发动机。",
            "summary": "将用户描述的运载火箭组织为纵向剖面，清楚呈现载荷、贮箱、级间结构与发动机。",
            "cover": "effects/engineering-mechanical-rocket.webp"
          },
          {
            "id": "keyboard",
            "name": "键盘装配",
            "prompt": "分离键帽、轴体、定位板、电路板、缓冲层与外壳，保持各层对位关系。",
            "summary": "分离键帽、轴体、定位板、电路板、缓冲层与外壳，保持各层对位关系。",
            "cover": "effects/engineering-mechanical-keyboard.webp"
          },
          {
            "id": "powertrain",
            "name": "动力透视",
            "prompt": "通过半透明车身和清楚引线说明动力、传动、冷却和能量连接关系。",
            "summary": "通过半透明车身和清楚引线说明动力、传动、冷却和能量连接关系。",
            "cover": "effects/engineering-mechanical-powertrain.webp"
          },
          {
            "id": "phone",
            "name": "手机分层",
            "prompt": "分层呈现用户描述手机的玻璃、显示屏、中框、电池、相机、主板和后盖。",
            "summary": "分层呈现用户描述手机的玻璃、显示屏、中框、电池、相机、主板和后盖。",
            "cover": "effects/engineering-mechanical-phone.webp"
          }
        ]
      }
    ],
    "tags": [
      "engineering",
      "commerce"
    ]
  },
  {
    "id": "industrial-sketch",
    "name": "工业手稿",
    "title": "工业手稿",
    "summary": "外观概念、结构详图、设计演进与操作说明，可选择铅笔、淡彩或线描。",
    "prompt": "将用户主题画成清爽的工业设计手稿，以精细深灰线稿、留白和轻量工程标注组织画面，保持系列作品的设计语言一致。",
    "cover": "effects/engineering-sketch-concept.webp",
    "source": "https://github.com/chujianyun/awesome-gpt-image2-ppt-skills/tree/main/engineering-sketch-illustration",
    "steps": [
      {
        "id": "drawing",
        "name": "手稿内容",
        "choices": [
          {
            "id": "concept",
            "name": "外观概念",
            "prompt": "用主视角与少量辅助角度表现产品外形、握持和使用位置。",
            "summary": "用主视角与少量辅助角度表现产品外形、握持和使用位置。",
            "cover": "effects/engineering-sketch-concept.webp"
          },
          {
            "id": "detail",
            "name": "结构详图",
            "prompt": "以主图、局部放大和简短手写标注解释产品关键结构。",
            "summary": "以主图、局部放大和简短手写标注解释产品关键结构。",
            "cover": "effects/engineering-sketch-detail.webp"
          },
          {
            "id": "evolution",
            "name": "设计演进",
            "prompt": "用一组相互关联的草图表现产品形体和交互的演变，突出变化点。",
            "summary": "用一组相互关联的草图表现产品形体和交互的演变，突出变化点。",
            "cover": "effects/engineering-sketch-evolution.webp"
          },
          {
            "id": "explanation",
            "name": "技术说明",
            "prompt": "把产品功能或操作步骤转成有编号和引线的工程手稿说明图。",
            "summary": "把产品功能或操作步骤转成有编号和引线的工程手稿说明图。",
            "cover": "effects/engineering-sketch-explanation.webp"
          }
        ]
      },
      {
        "id": "medium",
        "name": "绘图媒介",
        "choices": [
          {
            "id": "pencil",
            "name": "精细铅笔",
            "prompt": "以细灰铅笔、辅助构造线与轻微手绘笔触表达设计。",
            "summary": "以细灰铅笔、辅助构造线与轻微手绘笔触表达设计。",
            "cover": "effects/engineering-sketch-medium-pencil.webp"
          },
          {
            "id": "marker",
            "name": "淡彩马克",
            "prompt": "以精细深灰线稿为主体，用少量淡蓝、淡绿或淡橙马克色强调形体。",
            "summary": "以精细深灰线稿为主体，用少量淡蓝、淡绿或淡橙马克色强调形体。",
            "cover": "effects/engineering-sketch-medium-marker.webp"
          },
          {
            "id": "line",
            "name": "工程线描",
            "prompt": "用清爽细线和轻量标注表现结构，重点保持轮廓和关系清楚。",
            "summary": "用清爽细线和轻量标注表现结构，重点保持轮廓和关系清楚。",
            "cover": "effects/engineering-sketch-medium-line.webp"
          }
        ]
      }
    ],
    "tags": [
      "engineering",
      "illustration",
      "commerce"
    ]
  },
  {
    "id": "stem-illustration",
    "name": "科研示意",
    "title": "科研示意",
    "summary": "八类学科方向、24 种图解方式和四种视觉风格，按学科显示相关选项。",
    "prompt": "围绕用户资料中的对象、术语和关系组织科研或教学示意图，保持方向、图例与标签一致；定量内容依照用户给定的数据。",
    "cover": "effects/engineering-stem-domain-biology.webp",
    "source": "https://github.com/liangdabiao/stem-illustration-skill",
    "steps": [
      {
        "id": "discipline",
        "name": "学科方向",
        "choices": [
          {
            "id": "biology",
            "name": "生命科学",
            "prompt": "按生物结构层级表达细胞、分子和机制关系，保持术语一致。",
            "summary": "按生物结构层级表达细胞、分子和机制关系，保持术语一致。",
            "cover": "effects/engineering-stem-domain-biology.webp"
          },
          {
            "id": "medicine",
            "name": "医学机制",
            "prompt": "将医学主题组织为清楚的概念机制和解剖关系，说明依据以用户资料为准。",
            "summary": "将医学主题组织为清楚的概念机制和解剖关系，说明依据以用户资料为准。",
            "cover": "effects/engineering-stem-domain-medicine.webp"
          },
          {
            "id": "chemistry",
            "name": "化学结构",
            "prompt": "围绕用户指定的分子、反应或材料组织结构与过程示意。",
            "summary": "围绕用户指定的分子、反应或材料组织结构与过程示意。",
            "cover": "effects/engineering-stem-domain-chemistry.webp"
          },
          {
            "id": "physics",
            "name": "物理实验",
            "prompt": "清楚表现实验装置、物理量、作用方向和过程关系。",
            "summary": "清楚表现实验装置、物理量、作用方向和过程关系。",
            "cover": "effects/engineering-stem-domain-physics.webp"
          },
          {
            "id": "engineering",
            "name": "机械工程",
            "prompt": "突出部件结构、传动方向、装配次序与功能关系。",
            "summary": "突出部件结构、传动方向、装配次序与功能关系。",
            "cover": "effects/engineering-stem-domain-engineering.webp"
          },
          {
            "id": "mathematics",
            "name": "数学概念",
            "prompt": "用清楚的几何关系和分区解释数学概念，图中文字和数值依照用户资料。",
            "summary": "用清楚的几何关系和分区解释数学概念，图中文字和数值依照用户资料。",
            "cover": "effects/engineering-stem-domain-mathematics.webp"
          },
          {
            "id": "electronics",
            "name": "电子电路",
            "prompt": "通过器件、连线和信号方向解释电子电路或电路板结构。",
            "summary": "通过器件、连线和信号方向解释电子电路或电路板结构。",
            "cover": "effects/engineering-stem-domain-electronics.webp"
          },
          {
            "id": "architecture",
            "name": "技术架构",
            "prompt": "将模块、数据流、接口和层级关系组织成可读的技术架构图。",
            "summary": "将模块、数据流、接口和层级关系组织成可读的技术架构图。",
            "cover": "effects/engineering-stem-domain-architecture.webp"
          }
        ]
      },
      {
        "id": "diagram-biology",
        "name": "图解方式",
        "when": {
          "discipline": [
            "biology"
          ]
        },
        "choices": [
          {
            "id": "signaling-pathway",
            "name": "信号通路",
            "prompt": "以有方向的节点和箭头表达级联、分支与汇合，清楚区分激活和抑制。",
            "summary": "以有方向的节点和箭头表达级联、分支与汇合，清楚区分激活和抑制。",
            "cover": "effects/engineering-stem-scene-signaling-pathway.webp"
          },
          {
            "id": "experimental-workflow",
            "name": "实验流程",
            "prompt": "按时间或操作顺序组织实验步骤，以编号、器材图标和箭头说明输入与输出。",
            "summary": "按时间或操作顺序组织实验步骤，以编号、器材图标和箭头说明输入与输出。",
            "cover": "effects/engineering-stem-scene-experimental-workflow.webp"
          },
          {
            "id": "cell-structure",
            "name": "结构标注",
            "prompt": "用清楚的整体形态、局部结构和引线标注解释组成。",
            "summary": "用清楚的整体形态、局部结构和引线标注解释组成。",
            "cover": "effects/engineering-stem-scene-cell-structure.webp"
          },
          {
            "id": "concept-infographic",
            "name": "概念科普",
            "prompt": "用图标、短标签和关系线把概念转成易读的科普信息图。",
            "summary": "用图标、短标签和关系线把概念转成易读的科普信息图。",
            "cover": "effects/engineering-stem-scene-concept-infographic.webp"
          },
          {
            "id": "cross-section",
            "name": "剖面示意",
            "prompt": "用剖面层次、颜色和引线解释内部构造及相邻关系。",
            "summary": "用剖面层次、颜色和引线解释内部构造及相邻关系。",
            "cover": "effects/engineering-stem-scene-cross-section.webp"
          },
          {
            "id": "hierarchical-tree",
            "name": "层级分类",
            "prompt": "从上到下展开分类或组织层级，清楚区分父子关系。",
            "summary": "从上到下展开分类或组织层级，清楚区分父子关系。",
            "cover": "effects/engineering-stem-scene-hierarchical-tree.webp"
          },
          {
            "id": "cyclic-flow",
            "name": "循环过程",
            "prompt": "用连续的环形路径表达循环步骤，突出起点、方向和反馈。",
            "summary": "用连续的环形路径表达循环步骤，突出起点、方向和反馈。",
            "cover": "effects/engineering-stem-scene-cyclic-flow.webp"
          },
          {
            "id": "multi-panel-figure",
            "name": "多图组合",
            "prompt": "将相关子图按阅读顺序排成有编号的组合图，并统一色彩和标注。",
            "summary": "将相关子图按阅读顺序排成有编号的组合图，并统一色彩和标注。",
            "cover": "effects/engineering-stem-scene-multi-panel-figure.webp"
          },
          {
            "id": "plasmid-map",
            "name": "质粒图谱",
            "prompt": "围绕环形分子图谱安排片段、方向和功能标注，术语依据用户资料。",
            "summary": "围绕环形分子图谱安排片段、方向和功能标注，术语依据用户资料。",
            "cover": "effects/engineering-stem-scene-plasmid-map.webp"
          },
          {
            "id": "graphical-abstract",
            "name": "图文摘要",
            "prompt": "用一条清楚的视觉叙事连接研究对象、方法和主要结论。",
            "summary": "用一条清楚的视觉叙事连接研究对象、方法和主要结论。",
            "cover": "effects/engineering-stem-scene-graphical-abstract.webp"
          },
          {
            "id": "lab-safety",
            "name": "实验安全",
            "prompt": "以清楚的器材和操作场景说明用户指定的实验室规范。",
            "summary": "以清楚的器材和操作场景说明用户指定的实验室规范。",
            "cover": "effects/engineering-stem-scene-lab-safety.webp"
          },
          {
            "id": "educational-poster",
            "name": "教学海报",
            "prompt": "围绕学习目标组织大图、短说明和关键概念，兼顾层级与可读性。",
            "summary": "围绕学习目标组织大图、短说明和关键概念，兼顾层级与可读性。",
            "cover": "effects/engineering-stem-scene-educational-poster.webp"
          },
          {
            "id": "step-by-step",
            "name": "步骤说明",
            "prompt": "将操作拆成简洁连续的步骤，保持同一对象和观察方向。",
            "summary": "将操作拆成简洁连续的步骤，保持同一对象和观察方向。",
            "cover": "effects/engineering-stem-scene-step-by-step.webp"
          },
          {
            "id": "bilingual-diagram",
            "name": "双语标注",
            "prompt": "在同一引线处配对中文与英文名称，保持字号和术语一致。",
            "summary": "在同一引线处配对中文与英文名称，保持字号和术语一致。",
            "cover": "effects/engineering-stem-scene-bilingual-diagram.webp"
          }
        ]
      },
      {
        "id": "diagram-medicine",
        "name": "图解方式",
        "when": {
          "discipline": [
            "medicine"
          ]
        },
        "choices": [
          {
            "id": "signaling-pathway",
            "name": "信号通路",
            "prompt": "以有方向的节点和箭头表达级联、分支与汇合，清楚区分激活和抑制。",
            "summary": "以有方向的节点和箭头表达级联、分支与汇合，清楚区分激活和抑制。",
            "cover": "effects/engineering-stem-scene-signaling-pathway.webp"
          },
          {
            "id": "experimental-workflow",
            "name": "实验流程",
            "prompt": "按时间或操作顺序组织实验步骤，以编号、器材图标和箭头说明输入与输出。",
            "summary": "按时间或操作顺序组织实验步骤，以编号、器材图标和箭头说明输入与输出。",
            "cover": "effects/engineering-stem-scene-experimental-workflow.webp"
          },
          {
            "id": "cell-structure",
            "name": "结构标注",
            "prompt": "用清楚的整体形态、局部结构和引线标注解释组成。",
            "summary": "用清楚的整体形态、局部结构和引线标注解释组成。",
            "cover": "effects/engineering-stem-scene-cell-structure.webp"
          },
          {
            "id": "academic-poster",
            "name": "学术海报",
            "prompt": "以标题、研究问题、方法与结论分区组织学术海报，突出核心示意图。",
            "summary": "以标题、研究问题、方法与结论分区组织学术海报，突出核心示意图。",
            "cover": "effects/engineering-stem-scene-academic-poster.webp"
          },
          {
            "id": "concept-infographic",
            "name": "概念科普",
            "prompt": "用图标、短标签和关系线把概念转成易读的科普信息图。",
            "summary": "用图标、短标签和关系线把概念转成易读的科普信息图。",
            "cover": "effects/engineering-stem-scene-concept-infographic.webp"
          },
          {
            "id": "comparison-matrix",
            "name": "对比矩阵",
            "prompt": "用同一组维度对齐比较对象，保持视觉编码和尺度一致。",
            "summary": "用同一组维度对齐比较对象，保持视觉编码和尺度一致。",
            "cover": "effects/engineering-stem-scene-comparison-matrix.webp"
          },
          {
            "id": "cross-section",
            "name": "剖面示意",
            "prompt": "用剖面层次、颜色和引线解释内部构造及相邻关系。",
            "summary": "用剖面层次、颜色和引线解释内部构造及相邻关系。",
            "cover": "effects/engineering-stem-scene-cross-section.webp"
          },
          {
            "id": "multi-panel-figure",
            "name": "多图组合",
            "prompt": "将相关子图按阅读顺序排成有编号的组合图，并统一色彩和标注。",
            "summary": "将相关子图按阅读顺序排成有编号的组合图，并统一色彩和标注。",
            "cover": "effects/engineering-stem-scene-multi-panel-figure.webp"
          },
          {
            "id": "graphical-abstract",
            "name": "图文摘要",
            "prompt": "用一条清楚的视觉叙事连接研究对象、方法和主要结论。",
            "summary": "用一条清楚的视觉叙事连接研究对象、方法和主要结论。",
            "cover": "effects/engineering-stem-scene-graphical-abstract.webp"
          },
          {
            "id": "lab-safety",
            "name": "实验安全",
            "prompt": "以清楚的器材和操作场景说明用户指定的实验室规范。",
            "summary": "以清楚的器材和操作场景说明用户指定的实验室规范。",
            "cover": "effects/engineering-stem-scene-lab-safety.webp"
          },
          {
            "id": "educational-poster",
            "name": "教学海报",
            "prompt": "围绕学习目标组织大图、短说明和关键概念，兼顾层级与可读性。",
            "summary": "围绕学习目标组织大图、短说明和关键概念，兼顾层级与可读性。",
            "cover": "effects/engineering-stem-scene-educational-poster.webp"
          },
          {
            "id": "step-by-step",
            "name": "步骤说明",
            "prompt": "将操作拆成简洁连续的步骤，保持同一对象和观察方向。",
            "summary": "将操作拆成简洁连续的步骤，保持同一对象和观察方向。",
            "cover": "effects/engineering-stem-scene-step-by-step.webp"
          },
          {
            "id": "bilingual-diagram",
            "name": "双语标注",
            "prompt": "在同一引线处配对中文与英文名称，保持字号和术语一致。",
            "summary": "在同一引线处配对中文与英文名称，保持字号和术语一致。",
            "cover": "effects/engineering-stem-scene-bilingual-diagram.webp"
          }
        ]
      },
      {
        "id": "diagram-chemistry",
        "name": "图解方式",
        "when": {
          "discipline": [
            "chemistry"
          ]
        },
        "choices": [
          {
            "id": "experimental-workflow",
            "name": "实验流程",
            "prompt": "按时间或操作顺序组织实验步骤，以编号、器材图标和箭头说明输入与输出。",
            "summary": "按时间或操作顺序组织实验步骤，以编号、器材图标和箭头说明输入与输出。",
            "cover": "effects/engineering-stem-scene-experimental-workflow.webp"
          },
          {
            "id": "data-infographic",
            "name": "数据图解",
            "prompt": "依据用户给定的数据组织图解；未给定数值时以关系示意表达主题。",
            "summary": "依据用户给定的数据组织图解；未给定数值时以关系示意表达主题。",
            "cover": "effects/engineering-stem-scene-data-infographic.webp"
          },
          {
            "id": "academic-poster",
            "name": "学术海报",
            "prompt": "以标题、研究问题、方法与结论分区组织学术海报，突出核心示意图。",
            "summary": "以标题、研究问题、方法与结论分区组织学术海报，突出核心示意图。",
            "cover": "effects/engineering-stem-scene-academic-poster.webp"
          },
          {
            "id": "concept-infographic",
            "name": "概念科普",
            "prompt": "用图标、短标签和关系线把概念转成易读的科普信息图。",
            "summary": "用图标、短标签和关系线把概念转成易读的科普信息图。",
            "cover": "effects/engineering-stem-scene-concept-infographic.webp"
          },
          {
            "id": "comparison-matrix",
            "name": "对比矩阵",
            "prompt": "用同一组维度对齐比较对象，保持视觉编码和尺度一致。",
            "summary": "用同一组维度对齐比较对象，保持视觉编码和尺度一致。",
            "cover": "effects/engineering-stem-scene-comparison-matrix.webp"
          },
          {
            "id": "cross-section",
            "name": "剖面示意",
            "prompt": "用剖面层次、颜色和引线解释内部构造及相邻关系。",
            "summary": "用剖面层次、颜色和引线解释内部构造及相邻关系。",
            "cover": "effects/engineering-stem-scene-cross-section.webp"
          },
          {
            "id": "cyclic-flow",
            "name": "循环过程",
            "prompt": "用连续的环形路径表达循环步骤，突出起点、方向和反馈。",
            "summary": "用连续的环形路径表达循环步骤，突出起点、方向和反馈。",
            "cover": "effects/engineering-stem-scene-cyclic-flow.webp"
          },
          {
            "id": "multi-panel-figure",
            "name": "多图组合",
            "prompt": "将相关子图按阅读顺序排成有编号的组合图，并统一色彩和标注。",
            "summary": "将相关子图按阅读顺序排成有编号的组合图，并统一色彩和标注。",
            "cover": "effects/engineering-stem-scene-multi-panel-figure.webp"
          },
          {
            "id": "chemistry-structure",
            "name": "化学机理",
            "prompt": "按用户指定的化学对象表达结构或过程，保留给定术语、条件和方向。",
            "summary": "按用户指定的化学对象表达结构或过程，保留给定术语、条件和方向。",
            "cover": "effects/engineering-stem-scene-chemistry-structure.webp"
          },
          {
            "id": "graphical-abstract",
            "name": "图文摘要",
            "prompt": "用一条清楚的视觉叙事连接研究对象、方法和主要结论。",
            "summary": "用一条清楚的视觉叙事连接研究对象、方法和主要结论。",
            "cover": "effects/engineering-stem-scene-graphical-abstract.webp"
          },
          {
            "id": "lab-safety",
            "name": "实验安全",
            "prompt": "以清楚的器材和操作场景说明用户指定的实验室规范。",
            "summary": "以清楚的器材和操作场景说明用户指定的实验室规范。",
            "cover": "effects/engineering-stem-scene-lab-safety.webp"
          },
          {
            "id": "educational-poster",
            "name": "教学海报",
            "prompt": "围绕学习目标组织大图、短说明和关键概念，兼顾层级与可读性。",
            "summary": "围绕学习目标组织大图、短说明和关键概念，兼顾层级与可读性。",
            "cover": "effects/engineering-stem-scene-educational-poster.webp"
          },
          {
            "id": "step-by-step",
            "name": "步骤说明",
            "prompt": "将操作拆成简洁连续的步骤，保持同一对象和观察方向。",
            "summary": "将操作拆成简洁连续的步骤，保持同一对象和观察方向。",
            "cover": "effects/engineering-stem-scene-step-by-step.webp"
          },
          {
            "id": "bilingual-diagram",
            "name": "双语标注",
            "prompt": "在同一引线处配对中文与英文名称，保持字号和术语一致。",
            "summary": "在同一引线处配对中文与英文名称，保持字号和术语一致。",
            "cover": "effects/engineering-stem-scene-bilingual-diagram.webp"
          }
        ]
      },
      {
        "id": "diagram-physics",
        "name": "图解方式",
        "when": {
          "discipline": [
            "physics"
          ]
        },
        "choices": [
          {
            "id": "experimental-workflow",
            "name": "实验流程",
            "prompt": "按时间或操作顺序组织实验步骤，以编号、器材图标和箭头说明输入与输出。",
            "summary": "按时间或操作顺序组织实验步骤，以编号、器材图标和箭头说明输入与输出。",
            "cover": "effects/engineering-stem-scene-experimental-workflow.webp"
          },
          {
            "id": "data-infographic",
            "name": "数据图解",
            "prompt": "依据用户给定的数据组织图解；未给定数值时以关系示意表达主题。",
            "summary": "依据用户给定的数据组织图解；未给定数值时以关系示意表达主题。",
            "cover": "effects/engineering-stem-scene-data-infographic.webp"
          },
          {
            "id": "academic-poster",
            "name": "学术海报",
            "prompt": "以标题、研究问题、方法与结论分区组织学术海报，突出核心示意图。",
            "summary": "以标题、研究问题、方法与结论分区组织学术海报，突出核心示意图。",
            "cover": "effects/engineering-stem-scene-academic-poster.webp"
          },
          {
            "id": "concept-infographic",
            "name": "概念科普",
            "prompt": "用图标、短标签和关系线把概念转成易读的科普信息图。",
            "summary": "用图标、短标签和关系线把概念转成易读的科普信息图。",
            "cover": "effects/engineering-stem-scene-concept-infographic.webp"
          },
          {
            "id": "timeline",
            "name": "科学时间线",
            "prompt": "以清楚的时间轴组织事件或技术演进，时间和事实沿用用户资料。",
            "summary": "以清楚的时间轴组织事件或技术演进，时间和事实沿用用户资料。",
            "cover": "effects/engineering-stem-scene-timeline.webp"
          },
          {
            "id": "comparison-matrix",
            "name": "对比矩阵",
            "prompt": "用同一组维度对齐比较对象，保持视觉编码和尺度一致。",
            "summary": "用同一组维度对齐比较对象，保持视觉编码和尺度一致。",
            "cover": "effects/engineering-stem-scene-comparison-matrix.webp"
          },
          {
            "id": "cross-section",
            "name": "剖面示意",
            "prompt": "用剖面层次、颜色和引线解释内部构造及相邻关系。",
            "summary": "用剖面层次、颜色和引线解释内部构造及相邻关系。",
            "cover": "effects/engineering-stem-scene-cross-section.webp"
          },
          {
            "id": "multi-panel-figure",
            "name": "多图组合",
            "prompt": "将相关子图按阅读顺序排成有编号的组合图，并统一色彩和标注。",
            "summary": "将相关子图按阅读顺序排成有编号的组合图，并统一色彩和标注。",
            "cover": "effects/engineering-stem-scene-multi-panel-figure.webp"
          },
          {
            "id": "physics-schematic",
            "name": "物理原理",
            "prompt": "用装置示意、矢量箭头和清楚的符号解释物理关系。",
            "summary": "用装置示意、矢量箭头和清楚的符号解释物理关系。",
            "cover": "effects/engineering-stem-scene-physics-schematic.webp"
          },
          {
            "id": "graphical-abstract",
            "name": "图文摘要",
            "prompt": "用一条清楚的视觉叙事连接研究对象、方法和主要结论。",
            "summary": "用一条清楚的视觉叙事连接研究对象、方法和主要结论。",
            "cover": "effects/engineering-stem-scene-graphical-abstract.webp"
          },
          {
            "id": "educational-poster",
            "name": "教学海报",
            "prompt": "围绕学习目标组织大图、短说明和关键概念，兼顾层级与可读性。",
            "summary": "围绕学习目标组织大图、短说明和关键概念，兼顾层级与可读性。",
            "cover": "effects/engineering-stem-scene-educational-poster.webp"
          },
          {
            "id": "step-by-step",
            "name": "步骤说明",
            "prompt": "将操作拆成简洁连续的步骤，保持同一对象和观察方向。",
            "summary": "将操作拆成简洁连续的步骤，保持同一对象和观察方向。",
            "cover": "effects/engineering-stem-scene-step-by-step.webp"
          },
          {
            "id": "bilingual-diagram",
            "name": "双语标注",
            "prompt": "在同一引线处配对中文与英文名称，保持字号和术语一致。",
            "summary": "在同一引线处配对中文与英文名称，保持字号和术语一致。",
            "cover": "effects/engineering-stem-scene-bilingual-diagram.webp"
          }
        ]
      },
      {
        "id": "diagram-engineering",
        "name": "图解方式",
        "when": {
          "discipline": [
            "engineering"
          ]
        },
        "choices": [
          {
            "id": "experimental-workflow",
            "name": "实验流程",
            "prompt": "按时间或操作顺序组织实验步骤，以编号、器材图标和箭头说明输入与输出。",
            "summary": "按时间或操作顺序组织实验步骤，以编号、器材图标和箭头说明输入与输出。",
            "cover": "effects/engineering-stem-scene-experimental-workflow.webp"
          },
          {
            "id": "data-infographic",
            "name": "数据图解",
            "prompt": "依据用户给定的数据组织图解；未给定数值时以关系示意表达主题。",
            "summary": "依据用户给定的数据组织图解；未给定数值时以关系示意表达主题。",
            "cover": "effects/engineering-stem-scene-data-infographic.webp"
          },
          {
            "id": "academic-poster",
            "name": "学术海报",
            "prompt": "以标题、研究问题、方法与结论分区组织学术海报，突出核心示意图。",
            "summary": "以标题、研究问题、方法与结论分区组织学术海报，突出核心示意图。",
            "cover": "effects/engineering-stem-scene-academic-poster.webp"
          },
          {
            "id": "concept-infographic",
            "name": "概念科普",
            "prompt": "用图标、短标签和关系线把概念转成易读的科普信息图。",
            "summary": "用图标、短标签和关系线把概念转成易读的科普信息图。",
            "cover": "effects/engineering-stem-scene-concept-infographic.webp"
          },
          {
            "id": "comparison-matrix",
            "name": "对比矩阵",
            "prompt": "用同一组维度对齐比较对象，保持视觉编码和尺度一致。",
            "summary": "用同一组维度对齐比较对象，保持视觉编码和尺度一致。",
            "cover": "effects/engineering-stem-scene-comparison-matrix.webp"
          },
          {
            "id": "cross-section",
            "name": "剖面示意",
            "prompt": "用剖面层次、颜色和引线解释内部构造及相邻关系。",
            "summary": "用剖面层次、颜色和引线解释内部构造及相邻关系。",
            "cover": "effects/engineering-stem-scene-cross-section.webp"
          },
          {
            "id": "hub-spoke",
            "name": "中心辐射",
            "prompt": "以一个核心对象为中心，向外连接功能、组成或影响因素。",
            "summary": "以一个核心对象为中心，向外连接功能、组成或影响因素。",
            "cover": "effects/engineering-stem-scene-hub-spoke.webp"
          },
          {
            "id": "hierarchical-tree",
            "name": "层级分类",
            "prompt": "从上到下展开分类或组织层级，清楚区分父子关系。",
            "summary": "从上到下展开分类或组织层级，清楚区分父子关系。",
            "cover": "effects/engineering-stem-scene-hierarchical-tree.webp"
          },
          {
            "id": "cyclic-flow",
            "name": "循环过程",
            "prompt": "用连续的环形路径表达循环步骤，突出起点、方向和反馈。",
            "summary": "用连续的环形路径表达循环步骤，突出起点、方向和反馈。",
            "cover": "effects/engineering-stem-scene-cyclic-flow.webp"
          },
          {
            "id": "multi-panel-figure",
            "name": "多图组合",
            "prompt": "将相关子图按阅读顺序排成有编号的组合图，并统一色彩和标注。",
            "summary": "将相关子图按阅读顺序排成有编号的组合图，并统一色彩和标注。",
            "cover": "effects/engineering-stem-scene-multi-panel-figure.webp"
          },
          {
            "id": "machine-mechanism",
            "name": "机械传动",
            "prompt": "清楚表现机械组成、运动路径和能量传递，以箭头解释运行过程。",
            "summary": "清楚表现机械组成、运动路径和能量传递，以箭头解释运行过程。",
            "cover": "effects/engineering-stem-scene-machine-mechanism.webp"
          },
          {
            "id": "graphical-abstract",
            "name": "图文摘要",
            "prompt": "用一条清楚的视觉叙事连接研究对象、方法和主要结论。",
            "summary": "用一条清楚的视觉叙事连接研究对象、方法和主要结论。",
            "cover": "effects/engineering-stem-scene-graphical-abstract.webp"
          },
          {
            "id": "educational-poster",
            "name": "教学海报",
            "prompt": "围绕学习目标组织大图、短说明和关键概念，兼顾层级与可读性。",
            "summary": "围绕学习目标组织大图、短说明和关键概念，兼顾层级与可读性。",
            "cover": "effects/engineering-stem-scene-educational-poster.webp"
          },
          {
            "id": "step-by-step",
            "name": "步骤说明",
            "prompt": "将操作拆成简洁连续的步骤，保持同一对象和观察方向。",
            "summary": "将操作拆成简洁连续的步骤，保持同一对象和观察方向。",
            "cover": "effects/engineering-stem-scene-step-by-step.webp"
          },
          {
            "id": "architecture-diagram",
            "name": "系统架构",
            "prompt": "用模块、接口与有向连接表达系统边界、数据流或算法流程。",
            "summary": "用模块、接口与有向连接表达系统边界、数据流或算法流程。",
            "cover": "effects/engineering-stem-scene-architecture-diagram.webp"
          },
          {
            "id": "bilingual-diagram",
            "name": "双语标注",
            "prompt": "在同一引线处配对中文与英文名称，保持字号和术语一致。",
            "summary": "在同一引线处配对中文与英文名称，保持字号和术语一致。",
            "cover": "effects/engineering-stem-scene-bilingual-diagram.webp"
          }
        ]
      },
      {
        "id": "diagram-mathematics",
        "name": "图解方式",
        "when": {
          "discipline": [
            "mathematics"
          ]
        },
        "choices": [
          {
            "id": "academic-poster",
            "name": "学术海报",
            "prompt": "以标题、研究问题、方法与结论分区组织学术海报，突出核心示意图。",
            "summary": "以标题、研究问题、方法与结论分区组织学术海报，突出核心示意图。",
            "cover": "effects/engineering-stem-scene-academic-poster.webp"
          },
          {
            "id": "concept-infographic",
            "name": "概念科普",
            "prompt": "用图标、短标签和关系线把概念转成易读的科普信息图。",
            "summary": "用图标、短标签和关系线把概念转成易读的科普信息图。",
            "cover": "effects/engineering-stem-scene-concept-infographic.webp"
          },
          {
            "id": "timeline",
            "name": "科学时间线",
            "prompt": "以清楚的时间轴组织事件或技术演进，时间和事实沿用用户资料。",
            "summary": "以清楚的时间轴组织事件或技术演进，时间和事实沿用用户资料。",
            "cover": "effects/engineering-stem-scene-timeline.webp"
          },
          {
            "id": "comparison-matrix",
            "name": "对比矩阵",
            "prompt": "用同一组维度对齐比较对象，保持视觉编码和尺度一致。",
            "summary": "用同一组维度对齐比较对象，保持视觉编码和尺度一致。",
            "cover": "effects/engineering-stem-scene-comparison-matrix.webp"
          },
          {
            "id": "hub-spoke",
            "name": "中心辐射",
            "prompt": "以一个核心对象为中心，向外连接功能、组成或影响因素。",
            "summary": "以一个核心对象为中心，向外连接功能、组成或影响因素。",
            "cover": "effects/engineering-stem-scene-hub-spoke.webp"
          },
          {
            "id": "hierarchical-tree",
            "name": "层级分类",
            "prompt": "从上到下展开分类或组织层级，清楚区分父子关系。",
            "summary": "从上到下展开分类或组织层级，清楚区分父子关系。",
            "cover": "effects/engineering-stem-scene-hierarchical-tree.webp"
          },
          {
            "id": "cyclic-flow",
            "name": "循环过程",
            "prompt": "用连续的环形路径表达循环步骤，突出起点、方向和反馈。",
            "summary": "用连续的环形路径表达循环步骤，突出起点、方向和反馈。",
            "cover": "effects/engineering-stem-scene-cyclic-flow.webp"
          },
          {
            "id": "multi-panel-figure",
            "name": "多图组合",
            "prompt": "将相关子图按阅读顺序排成有编号的组合图，并统一色彩和标注。",
            "summary": "将相关子图按阅读顺序排成有编号的组合图，并统一色彩和标注。",
            "cover": "effects/engineering-stem-scene-multi-panel-figure.webp"
          },
          {
            "id": "math-concept",
            "name": "数学关系",
            "prompt": "用简洁形状、分区和标记说明数学关系与推导思路。",
            "summary": "用简洁形状、分区和标记说明数学关系与推导思路。",
            "cover": "effects/engineering-stem-scene-math-concept.webp"
          },
          {
            "id": "graphical-abstract",
            "name": "图文摘要",
            "prompt": "用一条清楚的视觉叙事连接研究对象、方法和主要结论。",
            "summary": "用一条清楚的视觉叙事连接研究对象、方法和主要结论。",
            "cover": "effects/engineering-stem-scene-graphical-abstract.webp"
          },
          {
            "id": "educational-poster",
            "name": "教学海报",
            "prompt": "围绕学习目标组织大图、短说明和关键概念，兼顾层级与可读性。",
            "summary": "围绕学习目标组织大图、短说明和关键概念，兼顾层级与可读性。",
            "cover": "effects/engineering-stem-scene-educational-poster.webp"
          },
          {
            "id": "step-by-step",
            "name": "步骤说明",
            "prompt": "将操作拆成简洁连续的步骤，保持同一对象和观察方向。",
            "summary": "将操作拆成简洁连续的步骤，保持同一对象和观察方向。",
            "cover": "effects/engineering-stem-scene-step-by-step.webp"
          },
          {
            "id": "bilingual-diagram",
            "name": "双语标注",
            "prompt": "在同一引线处配对中文与英文名称，保持字号和术语一致。",
            "summary": "在同一引线处配对中文与英文名称，保持字号和术语一致。",
            "cover": "effects/engineering-stem-scene-bilingual-diagram.webp"
          }
        ]
      },
      {
        "id": "diagram-electronics",
        "name": "图解方式",
        "when": {
          "discipline": [
            "electronics"
          ]
        },
        "choices": [
          {
            "id": "experimental-workflow",
            "name": "实验流程",
            "prompt": "按时间或操作顺序组织实验步骤，以编号、器材图标和箭头说明输入与输出。",
            "summary": "按时间或操作顺序组织实验步骤，以编号、器材图标和箭头说明输入与输出。",
            "cover": "effects/engineering-stem-scene-experimental-workflow.webp"
          },
          {
            "id": "data-infographic",
            "name": "数据图解",
            "prompt": "依据用户给定的数据组织图解；未给定数值时以关系示意表达主题。",
            "summary": "依据用户给定的数据组织图解；未给定数值时以关系示意表达主题。",
            "cover": "effects/engineering-stem-scene-data-infographic.webp"
          },
          {
            "id": "academic-poster",
            "name": "学术海报",
            "prompt": "以标题、研究问题、方法与结论分区组织学术海报，突出核心示意图。",
            "summary": "以标题、研究问题、方法与结论分区组织学术海报，突出核心示意图。",
            "cover": "effects/engineering-stem-scene-academic-poster.webp"
          },
          {
            "id": "concept-infographic",
            "name": "概念科普",
            "prompt": "用图标、短标签和关系线把概念转成易读的科普信息图。",
            "summary": "用图标、短标签和关系线把概念转成易读的科普信息图。",
            "cover": "effects/engineering-stem-scene-concept-infographic.webp"
          },
          {
            "id": "comparison-matrix",
            "name": "对比矩阵",
            "prompt": "用同一组维度对齐比较对象，保持视觉编码和尺度一致。",
            "summary": "用同一组维度对齐比较对象，保持视觉编码和尺度一致。",
            "cover": "effects/engineering-stem-scene-comparison-matrix.webp"
          },
          {
            "id": "cross-section",
            "name": "剖面示意",
            "prompt": "用剖面层次、颜色和引线解释内部构造及相邻关系。",
            "summary": "用剖面层次、颜色和引线解释内部构造及相邻关系。",
            "cover": "effects/engineering-stem-scene-cross-section.webp"
          },
          {
            "id": "hub-spoke",
            "name": "中心辐射",
            "prompt": "以一个核心对象为中心，向外连接功能、组成或影响因素。",
            "summary": "以一个核心对象为中心，向外连接功能、组成或影响因素。",
            "cover": "effects/engineering-stem-scene-hub-spoke.webp"
          },
          {
            "id": "cyclic-flow",
            "name": "循环过程",
            "prompt": "用连续的环形路径表达循环步骤，突出起点、方向和反馈。",
            "summary": "用连续的环形路径表达循环步骤，突出起点、方向和反馈。",
            "cover": "effects/engineering-stem-scene-cyclic-flow.webp"
          },
          {
            "id": "multi-panel-figure",
            "name": "多图组合",
            "prompt": "将相关子图按阅读顺序排成有编号的组合图，并统一色彩和标注。",
            "summary": "将相关子图按阅读顺序排成有编号的组合图，并统一色彩和标注。",
            "cover": "effects/engineering-stem-scene-multi-panel-figure.webp"
          },
          {
            "id": "machine-mechanism",
            "name": "机械传动",
            "prompt": "清楚表现机械组成、运动路径和能量传递，以箭头解释运行过程。",
            "summary": "清楚表现机械组成、运动路径和能量传递，以箭头解释运行过程。",
            "cover": "effects/engineering-stem-scene-machine-mechanism.webp"
          },
          {
            "id": "physics-schematic",
            "name": "物理原理",
            "prompt": "用装置示意、矢量箭头和清楚的符号解释物理关系。",
            "summary": "用装置示意、矢量箭头和清楚的符号解释物理关系。",
            "cover": "effects/engineering-stem-scene-physics-schematic.webp"
          },
          {
            "id": "graphical-abstract",
            "name": "图文摘要",
            "prompt": "用一条清楚的视觉叙事连接研究对象、方法和主要结论。",
            "summary": "用一条清楚的视觉叙事连接研究对象、方法和主要结论。",
            "cover": "effects/engineering-stem-scene-graphical-abstract.webp"
          },
          {
            "id": "educational-poster",
            "name": "教学海报",
            "prompt": "围绕学习目标组织大图、短说明和关键概念，兼顾层级与可读性。",
            "summary": "围绕学习目标组织大图、短说明和关键概念，兼顾层级与可读性。",
            "cover": "effects/engineering-stem-scene-educational-poster.webp"
          },
          {
            "id": "step-by-step",
            "name": "步骤说明",
            "prompt": "将操作拆成简洁连续的步骤，保持同一对象和观察方向。",
            "summary": "将操作拆成简洁连续的步骤，保持同一对象和观察方向。",
            "cover": "effects/engineering-stem-scene-step-by-step.webp"
          },
          {
            "id": "architecture-diagram",
            "name": "系统架构",
            "prompt": "用模块、接口与有向连接表达系统边界、数据流或算法流程。",
            "summary": "用模块、接口与有向连接表达系统边界、数据流或算法流程。",
            "cover": "effects/engineering-stem-scene-architecture-diagram.webp"
          },
          {
            "id": "bilingual-diagram",
            "name": "双语标注",
            "prompt": "在同一引线处配对中文与英文名称，保持字号和术语一致。",
            "summary": "在同一引线处配对中文与英文名称，保持字号和术语一致。",
            "cover": "effects/engineering-stem-scene-bilingual-diagram.webp"
          }
        ]
      },
      {
        "id": "diagram-architecture",
        "name": "图解方式",
        "when": {
          "discipline": [
            "architecture"
          ]
        },
        "choices": [
          {
            "id": "experimental-workflow",
            "name": "实验流程",
            "prompt": "按时间或操作顺序组织实验步骤，以编号、器材图标和箭头说明输入与输出。",
            "summary": "按时间或操作顺序组织实验步骤，以编号、器材图标和箭头说明输入与输出。",
            "cover": "effects/engineering-stem-scene-experimental-workflow.webp"
          },
          {
            "id": "data-infographic",
            "name": "数据图解",
            "prompt": "依据用户给定的数据组织图解；未给定数值时以关系示意表达主题。",
            "summary": "依据用户给定的数据组织图解；未给定数值时以关系示意表达主题。",
            "cover": "effects/engineering-stem-scene-data-infographic.webp"
          },
          {
            "id": "academic-poster",
            "name": "学术海报",
            "prompt": "以标题、研究问题、方法与结论分区组织学术海报，突出核心示意图。",
            "summary": "以标题、研究问题、方法与结论分区组织学术海报，突出核心示意图。",
            "cover": "effects/engineering-stem-scene-academic-poster.webp"
          },
          {
            "id": "concept-infographic",
            "name": "概念科普",
            "prompt": "用图标、短标签和关系线把概念转成易读的科普信息图。",
            "summary": "用图标、短标签和关系线把概念转成易读的科普信息图。",
            "cover": "effects/engineering-stem-scene-concept-infographic.webp"
          },
          {
            "id": "timeline",
            "name": "科学时间线",
            "prompt": "以清楚的时间轴组织事件或技术演进，时间和事实沿用用户资料。",
            "summary": "以清楚的时间轴组织事件或技术演进，时间和事实沿用用户资料。",
            "cover": "effects/engineering-stem-scene-timeline.webp"
          },
          {
            "id": "comparison-matrix",
            "name": "对比矩阵",
            "prompt": "用同一组维度对齐比较对象，保持视觉编码和尺度一致。",
            "summary": "用同一组维度对齐比较对象，保持视觉编码和尺度一致。",
            "cover": "effects/engineering-stem-scene-comparison-matrix.webp"
          },
          {
            "id": "hub-spoke",
            "name": "中心辐射",
            "prompt": "以一个核心对象为中心，向外连接功能、组成或影响因素。",
            "summary": "以一个核心对象为中心，向外连接功能、组成或影响因素。",
            "cover": "effects/engineering-stem-scene-hub-spoke.webp"
          },
          {
            "id": "hierarchical-tree",
            "name": "层级分类",
            "prompt": "从上到下展开分类或组织层级，清楚区分父子关系。",
            "summary": "从上到下展开分类或组织层级，清楚区分父子关系。",
            "cover": "effects/engineering-stem-scene-hierarchical-tree.webp"
          },
          {
            "id": "cyclic-flow",
            "name": "循环过程",
            "prompt": "用连续的环形路径表达循环步骤，突出起点、方向和反馈。",
            "summary": "用连续的环形路径表达循环步骤，突出起点、方向和反馈。",
            "cover": "effects/engineering-stem-scene-cyclic-flow.webp"
          },
          {
            "id": "multi-panel-figure",
            "name": "多图组合",
            "prompt": "将相关子图按阅读顺序排成有编号的组合图，并统一色彩和标注。",
            "summary": "将相关子图按阅读顺序排成有编号的组合图，并统一色彩和标注。",
            "cover": "effects/engineering-stem-scene-multi-panel-figure.webp"
          },
          {
            "id": "graphical-abstract",
            "name": "图文摘要",
            "prompt": "用一条清楚的视觉叙事连接研究对象、方法和主要结论。",
            "summary": "用一条清楚的视觉叙事连接研究对象、方法和主要结论。",
            "cover": "effects/engineering-stem-scene-graphical-abstract.webp"
          },
          {
            "id": "educational-poster",
            "name": "教学海报",
            "prompt": "围绕学习目标组织大图、短说明和关键概念，兼顾层级与可读性。",
            "summary": "围绕学习目标组织大图、短说明和关键概念，兼顾层级与可读性。",
            "cover": "effects/engineering-stem-scene-educational-poster.webp"
          },
          {
            "id": "step-by-step",
            "name": "步骤说明",
            "prompt": "将操作拆成简洁连续的步骤，保持同一对象和观察方向。",
            "summary": "将操作拆成简洁连续的步骤，保持同一对象和观察方向。",
            "cover": "effects/engineering-stem-scene-step-by-step.webp"
          },
          {
            "id": "architecture-diagram",
            "name": "系统架构",
            "prompt": "用模块、接口与有向连接表达系统边界、数据流或算法流程。",
            "summary": "用模块、接口与有向连接表达系统边界、数据流或算法流程。",
            "cover": "effects/engineering-stem-scene-architecture-diagram.webp"
          },
          {
            "id": "bilingual-diagram",
            "name": "双语标注",
            "prompt": "在同一引线处配对中文与英文名称，保持字号和术语一致。",
            "summary": "在同一引线处配对中文与英文名称，保持字号和术语一致。",
            "cover": "effects/engineering-stem-scene-bilingual-diagram.webp"
          }
        ]
      },
      {
        "id": "style",
        "name": "表现风格",
        "choices": [
          {
            "id": "academic",
            "name": "学术期刊",
            "prompt": "使用克制的扁平图形、规范引线和清楚的子图层级呈现学术示意。",
            "summary": "使用克制的扁平图形、规范引线和清楚的子图层级呈现学术示意。",
            "cover": "effects/engineering-stem-style-academic.webp"
          },
          {
            "id": "textbook",
            "name": "教材插画",
            "prompt": "使用柔和配色、适度立体感和注释框解释结构，兼顾教学可读性。",
            "summary": "使用柔和配色、适度立体感和注释框解释结构，兼顾教学可读性。",
            "cover": "effects/engineering-stem-style-textbook.webp"
          },
          {
            "id": "infographic",
            "name": "科普信息",
            "prompt": "通过图标和简短标签讲清重点，保持大众科普的直观阅读路径。",
            "summary": "通过图标和简短标签讲清重点，保持大众科普的直观阅读路径。",
            "cover": "effects/engineering-stem-style-infographic.webp"
          },
          {
            "id": "render",
            "name": "立体科研",
            "prompt": "用柔和三维体积、清楚材质和干净背景增强结构示意的空间感。",
            "summary": "用柔和三维体积、清楚材质和干净背景增强结构示意的空间感。",
            "cover": "effects/engineering-stem-style-render.webp"
          }
        ]
      }
    ],
    "agent": "先整理用户资料中的对象、结构和术语，再规划所选图解的阅读路径；必要时检索资料核对关系，把不确定的内容作为示意处理。",
    "tags": [
      "engineering",
      "illustration"
    ]
  },
  {
    "id": "product-engineering",
    "name": "产品工程",
    "title": "产品工程",
    "summary": "从产品外观与使用体验出发，规划概念、使用场景、装配或剖面效果图。",
    "prompt": "结合用户给定的用途、外观和结构信息，保持同一产品的形体与交互一致；围绕所选交付方式生成产品工程视觉稿。",
    "cover": "effects/engineering-product-concept.webp",
    "source": "https://github.com/michaelboeding/skills/tree/main/skills/product-engineer-agent",
    "steps": [
      {
        "id": "deliverable",
        "name": "交付方式",
        "choices": [
          {
            "id": "concept",
            "name": "概念渲染",
            "prompt": "先明确产品轮廓、交互位置和材质分区，制作清楚的概念产品效果图。",
            "summary": "先明确产品轮廓、交互位置和材质分区，制作清楚的概念产品效果图。",
            "cover": "effects/engineering-product-concept.webp"
          },
          {
            "id": "lifestyle",
            "name": "使用场景",
            "prompt": "在合适的环境中展示产品的比例、使用方式和人与产品的关系。",
            "summary": "在合适的环境中展示产品的比例、使用方式和人与产品的关系。",
            "cover": "effects/engineering-product-lifestyle.webp"
          },
          {
            "id": "exploded",
            "name": "爆炸装配",
            "prompt": "清楚展示产品外壳、功能模块、连接和维护关系，按装配次序分层。",
            "summary": "清楚展示产品外壳、功能模块、连接和维护关系，按装配次序分层。",
            "cover": "effects/engineering-product-exploded.webp"
          },
          {
            "id": "section",
            "name": "内部剖面",
            "prompt": "通过合理的剖切面展示内部机构、工作路径与各部件的空间关系。",
            "summary": "通过合理的剖切面展示内部机构、工作路径与各部件的空间关系。",
            "cover": "effects/engineering-product-section.webp"
          }
        ]
      }
    ],
    "agent": "先从工业设计角度梳理外形、使用方式与交互位置，再从机械结构角度检查部件、连接与装配关系，汇总为所选类型的产品视觉方案。",
    "tags": [
      "engineering",
      "commerce"
    ]
  },
  {
    "id": "architectural-visualization",
    "name": "建筑表现",
    "title": "建筑表现",
    "summary": "草图、白模、平面与方案的十二种表现路径，适合建筑、景观和室内设计。",
    "prompt": "以用户方案为依据，保留参考图的主要几何、比例与空间逻辑，按所选路径形成清楚的建筑表现图；未提供参考图时根据文字完成概念方案。",
    "cover": "effects/engineering-architecture-sketch-render.webp",
    "source": "https://github.com/linlhf/gptimage-design-prompts",
    "steps": [
      {
        "id": "workflow",
        "name": "表现路径",
        "choices": [
          {
            "id": "sketch-render",
            "name": "草图渲染",
            "prompt": "依据参考草图保留主体体量、立面节奏、空间关系和观察角度，补足材质与环境。",
            "summary": "依据参考草图保留主体体量、立面节奏、空间关系和观察角度，补足材质与环境。",
            "cover": "effects/engineering-architecture-sketch-render.webp",
            "edit": true
          },
          {
            "id": "model-material",
            "name": "白模材质",
            "prompt": "依据白模或模型截图保留建筑形体和镜头，为材质、光照和环境做完整表现。",
            "summary": "依据白模或模型截图保留建筑形体和镜头，为材质、光照和环境做完整表现。",
            "cover": "effects/engineering-architecture-model-material.webp",
            "edit": true
          },
          {
            "id": "landscape-plan",
            "name": "彩色总平",
            "prompt": "以俯视图表达景观与场地，保留路径、边界、树木、水体和建筑位置。",
            "summary": "以俯视图表达景观与场地，保留路径、边界、树木、水体和建筑位置。",
            "cover": "effects/engineering-architecture-landscape-plan.webp",
            "edit": true
          },
          {
            "id": "cad-plan",
            "name": "平面线稿",
            "prompt": "将参考平面整理为清楚的 CAD 风格线稿，区分墙体、门窗、家具与尺寸层级。",
            "summary": "将参考平面整理为清楚的 CAD 风格线稿，区分墙体、门窗、家具与尺寸层级。",
            "cover": "effects/engineering-architecture-cad-plan.webp",
            "edit": true
          },
          {
            "id": "axonometric",
            "name": "建筑轴测",
            "prompt": "以约 60 度轴测视角组织建筑和场地，保留体量关系与层级。",
            "summary": "以约 60 度轴测视角组织建筑和场地，保留体量关系与层级。",
            "cover": "effects/engineering-architecture-axonometric.webp",
            "edit": true
          },
          {
            "id": "perspective",
            "name": "平面透视",
            "prompt": "依据平面布局建立人眼视角，说明空间、开口、流线和场地关系。",
            "summary": "依据平面布局建立人眼视角，说明空间、开口、流线和场地关系。",
            "cover": "effects/engineering-architecture-perspective.webp",
            "edit": true
          },
          {
            "id": "birdseye",
            "name": "鸟瞰渲染",
            "prompt": "依据平面布局建立鸟瞰场景，保留建筑轮廓、道路网络与景观分区。",
            "summary": "依据平面布局建立鸟瞰场景，保留建筑轮廓、道路网络与景观分区。",
            "cover": "effects/engineering-architecture-birdseye.webp",
            "edit": true
          },
          {
            "id": "interior",
            "name": "室内空间",
            "prompt": "依据室内平面或参考图组织空间尺度、家具、开口、材质和灯光。",
            "summary": "依据室内平面或参考图组织空间尺度、家具、开口、材质和灯光。",
            "cover": "effects/engineering-architecture-interior.webp",
            "edit": true
          },
          {
            "id": "function",
            "name": "功能分析",
            "prompt": "用统一色彩和清楚图例说明建筑功能、空间联系及交通流线。",
            "summary": "用统一色彩和清楚图例说明建筑功能、空间联系及交通流线。",
            "cover": "effects/engineering-architecture-function.webp",
            "edit": true
          },
          {
            "id": "massing",
            "name": "体量演变",
            "prompt": "用连续但对齐的体量步骤说明切削、围合、开口或叠加的设计逻辑。",
            "summary": "用连续但对齐的体量步骤说明切削、围合、开口或叠加的设计逻辑。",
            "cover": "effects/engineering-architecture-massing.webp",
            "edit": true
          },
          {
            "id": "section",
            "name": "剖面分析",
            "prompt": "以清楚剖切线解释建筑内部空间、结构和竖向关系，并区分被切实体。",
            "summary": "以清楚剖切线解释建筑内部空间、结构和竖向关系，并区分被切实体。",
            "cover": "effects/engineering-architecture-section.webp",
            "edit": true
          },
          {
            "id": "board",
            "name": "竞赛展板",
            "prompt": "将方案主图、平面、剖面和分析图组织为统一层级的建筑竞赛展板。",
            "summary": "将方案主图、平面、剖面和分析图组织为统一层级的建筑竞赛展板。",
            "cover": "effects/engineering-architecture-board.webp",
            "edit": true
          }
        ]
      }
    ],
    "agent": "先查看用户提供的草图、模型、平面或文字，识别应保留的体量、比例和位置关系，再规划当前表现路径的镜头、材质、图层与阅读顺序。",
    "edit": true,
    "tags": [
      "spaces",
      "engineering"
    ]
  },
  {
    "id": "render-planning",
    "name": "三维渲染",
    "title": "三维渲染",
    "summary": "由 Agent 规划形体、相机、材质和光照，生成三维渲染风格效果图或分镜。",
    "prompt": "以清楚形体、合理材质尺度和连贯光照构成三维渲染风格画面，优先检查镜头中的轮廓、接触、反射与阴影关系。",
    "cover": "effects/engineering-render-studio.webp",
    "source": "https://github.com/per-simmons/blender-production",
    "steps": [
      {
        "id": "scene",
        "name": "渲染方向",
        "choices": [
          {
            "id": "studio",
            "name": "静物棚拍",
            "prompt": "规划物体轮廓、相机、柔光与接触阴影，以真实感材质完成单张三维风格效果图。",
            "summary": "规划物体轮廓、相机、柔光与接触阴影，以真实感材质完成单张三维风格效果图。",
            "cover": "effects/engineering-render-studio.webp"
          },
          {
            "id": "materials",
            "name": "材质光照",
            "prompt": "围绕材质尺度、粗糙度、反射和光照关系，清楚表现表面细节与形体。",
            "summary": "围绕材质尺度、粗糙度、反射和光照关系，清楚表现表面细节与形体。",
            "cover": "effects/engineering-render-materials.webp"
          },
          {
            "id": "structure",
            "name": "结构可视",
            "prompt": "以清楚的镜头和部件层次表现三维空间结构、厚度、连接和局部细节。",
            "summary": "以清楚的镜头和部件层次表现三维空间结构、厚度、连接和局部细节。",
            "cover": "effects/engineering-render-structure.webp"
          },
          {
            "id": "storyboard",
            "name": "动画分镜",
            "prompt": "用连续关键画面规划相机运动或结构变化，在一张分镜图中保持对象和光照一致。",
            "summary": "用连续关键画面规划相机运动或结构变化，在一张分镜图中保持对象和光照一致。",
            "cover": "effects/engineering-render-storyboard.webp"
          }
        ]
      }
    ],
    "agent": "围绕用户主题依次规划形体、镜头、材质和光照，依据参考图检查可见的比例、连接和接触关系，形成单张效果图或分镜的生图方案。",
    "tags": [
      "illustration",
      "commerce",
      "spaces"
    ]
  },
  {
    "id": "pbr-material",
    "name": "PBR 材质",
    "title": "PBR 材质",
    "summary": "先生成参考图，再提取底色、法线、深度、环境遮蔽、粗糙度和金属度。支持并发，ORM 自动合成，共 7 个生图任务。",
    "prompt": "先创作一张完整的场景或材质参考图。用自然的光照表现材质的色泽、纹理、粗糙度与空间层次，保留亮暗部细节。",
    "cover": "effects/pbr-light.webp",
    "tags": [
      "pbr"
    ],
    "steps": [
      {
        "id": "scene",
        "name": "场景",
        "choices": [
          {
            "id": "auto",
            "name": "随风格",
            "summary": "按描述、参考图和叠加的风格确定场景，保留画面构图。",
            "prompt": "根据主题、参考图和叠加的视觉风格决定场景与表现方式，保留主体、空间结构和材质细节。",
            "cover": "effects/pbr-maps.webp"
          },
          {
            "id": "scene",
            "name": "深度场景",
            "summary": "用前中远景表现空间距离，适合道路、建筑与风景。",
            "prompt": "保留完整场景和透视，明确近景、中景与远景的空间关系。",
            "cover": "effects/engineering-architecture-perspective.webp"
          },
          {
            "id": "photo",
            "name": "静物摄影",
            "summary": "分开物体材质和背景，保留真实色彩。保留完整构图，在立体画面中重新打光。",
            "prompt": "真实产品摄影，明确相邻材质边界，表面细节清晰，保留物体接触关系。",
            "cover": "effects/pbr-photo.webp"
          },
          {
            "id": "paint",
            "name": "插画场景",
            "summary": "用前中远景制造可打光的空间层次。保留完整构图，在立体画面中重新打光。",
            "prompt": "保持手绘笔触与色块语言，以遮挡清楚地分开前中远景，避免重雾和模糊。",
            "cover": "effects/pbr-paint.webp"
          },
          {
            "id": "relief",
            "name": "浅浮雕",
            "summary": "让刻线、凸面和凹槽在侧光下显形。保留完整构图，在立体画面中重新打光。",
            "prompt": "正对浅浮雕作品，用连贯高差、圆角倒边与刻槽构成清晰起伏，保留雕刻材质。",
            "cover": "effects/pbr-relief.webp"
          },
          {
            "id": "surface",
            "name": "无缝材质",
            "summary": "提取一块可平铺的表面，默认用材质球预览。",
            "prompt": "正交俯视一整块可连续平铺的材质表面，铺满至边缘，四边图案尺度和颜色连续。用柔和均匀的光照表现纹理、凹凸与局部反光，避免大面积过曝、跨边阴影、道具、球体和边框。",
            "cover": "effects/pbr-material.webp"
          }
        ]
      },
      {
        "id": "surface",
        "name": "表面材质",
        "choices": [
          {
            "id": "custom",
            "name": "随风格",
            "summary": "按主题或参考图保留独特的色泽和表面工艺。",
            "prompt": "按主题或参考图保留原有色彩、独特纹理和表面工艺。",
            "cover": "effects/pbr-custom.webp"
          },
          {
            "id": "stone",
            "name": "釉面砖",
            "summary": "手工砖的窑变、细小冰裂纹和灰缝。",
            "prompt": "手作釉面方砖，细微窑变与冰裂纹，自然薄灰缝，边缘相邻灰缝拼接后等宽。",
            "cover": "effects/pbr-stone.webp"
          },
          {
            "id": "metal",
            "name": "氧化铜",
            "summary": "铜绿与裸铜交错，适合查看金属反光。",
            "prompt": "旧铜表面有不规则铜绿、细小划痕与磨损露出的暖铜色，腐蚀层和金属层边界清晰。",
            "cover": "effects/pbr-metal.webp"
          },
          {
            "id": "wood",
            "name": "拼花木",
            "summary": "沿木片排列真实木纹与拼接线。",
            "prompt": "胡桃木人字拼花，年轮沿每段木条延伸，细拼缝，控制木条接缝和跨边界连续性。",
            "cover": "effects/pbr-wood.webp"
          },
          {
            "id": "cloth",
            "name": "斜纹布",
            "summary": "近看经纬线，远看织物的斜向纹路。",
            "prompt": "微距纺织物，斜纹组织，纱线交叠次序与间距一致，有轻微纤维色差，表面平整无褶皱。",
            "cover": "effects/pbr-cloth.webp"
          }
        ],
        "when": {
          "scene": [
            "surface"
          ]
        }
      }
    ]
  }
];
