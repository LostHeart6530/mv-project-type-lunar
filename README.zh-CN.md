# Type Lunar — 东方同人 MV 工程（`Remotion` × `MOSS-Image`）

[English](./README.md) | **简体中文**

一部完整 **5 分 37 秒（`1920×1080 @ 60fps`，共 `20,246` 帧）** 的动态歌词排版、音频频谱驱动、2.5D 动效东方同人 MV 工程，对应曲目为 **Yonder Voice, 瑶山百霊 — 《Type Lunar》**（作曲 / 编曲：**KD**，原曲：**ZUN**《狂気の瞳 ～ Invisible Full Moon》），主角为 **铃仙·优昙华院·因幡（Reisen Udongein Inaba）**。

全片基于 **React + TypeScript + Remotion 4**、**60fps FFT 音频包络分析**、**本地 ComfyUI + MOSS-Image（`2560×1440` 超采原画）** 以及自研 Python 感知色彩分级与高精度抠图管线制作完成。

> **仓库说明**：根据 `.gitignore` 规则，本仓库不包含生成的原画 PNG/WebP、MOSS 提示词元数据 JSON、版权音轨（`*.mp3`）及渲染成品视频（`out/`、`*.mp4`）。仓库完整保留了所有 Remotion 合成源码、60fps 音频频谱包络数据、镜头数学引擎、色彩分级与前景抠图脚本、以及各批次提示词生成脚本，方便本地完整复现。

---

## 视觉与技术亮点

- **精确 150.0 BPM 节拍锁死（`24.0 帧/拍`）**：通过 `scripts/analyze_audio.py` 预提取整首歌 60fps 的 `RMS / bass / mid / high / onset` 五维能量包络，驱动全片底鼓微震、闪屏、环形频谱、TB-303 酸声示波器、故障撕裂与幕间切镜。
- **「破笼」双阶段色彩叙事**：
  - **第 1～3 幕（`00:00 – 01:56`）**：上下电影宽银幕黑边配感知**黑白红抽色**（`grade_lunar_crimson.py`），以银白月光、墨黑竹林与镜湖、刺目绯红点缀铺陈「笼中鸟」的压抑感。
  - **第 4 幕（`01:58.42`）破笼解放**：基于 `1600×900` 引导滤波前景抠图与背景补全（`build_hitchcock_layers.py`），在「あなたなのか」处实现真正的 **2.5D 希区柯克变焦（Vertigo Dolly-Zoom）**，随后从指尖炸裂成 16 块玻璃漩涡碎片，震开黑边释放全屏**低饱和电影全彩**（`grade_cinema_color.py`）。
- **解析几何零漏边镜头引擎（`remotion/src/utils/cameraMotion.ts`）**：
  - `buildSafeTransform`：将平移、荷兰倾角旋转与水平镜像（`scaleX(-1)`）统一锚定至 `50% 50%` 中心，并用三角函数反算最小安全缩放倍率（`computeMinSafeScale`），彻底杜绝高速快闪与镜像镜头露黑边。
  - `computeSoaringCamera`：内置 5 套云海穿梭飞翔运镜预设（`soar-arc-right` / `soar-arc-left` / `dive-rush` / `float-drift` / `hero-climb`），自带乐句 S 型压弯、切镜俯冲与节拍脉冲。
  - `computeMacroFaceCamera`：利用 `2560×1440` 超采原画精确锁定双眸归一化坐标，实现零黑边、高清晰度的情绪怼脸大特写（第 4 幕 `D2`、第 5 幕 `E5`、第 6 幕 `F4` 烈焰与 `F10` 拂晓微笑）。
- **旧素材零浪费回收**：历次迭代中替换下来的 v1/v2 原画全部保留在本地素材池中，编入第 5 幕 Acid 303 / 加速快闪与第 6 幕退潮回忆残影里。
- **高速 `720p @ 30fps` 预览封装（`TypeLunarPreview30`）**：按幕路由局部帧号，在不改动 60fps 逻辑的前提下将全片预览渲染耗时直接减半（约 10 分钟出片）。

---

## 六幕结构总览

| 幕次 | 时间轴 | 全局帧范围 | 视觉主题与动效亮点 |
|---|---|---:|---|
| **第一幕** | `00:00.00 – 00:27.70` | `0 – 1662` | *银笼童谣*：黑白红抽色摇篮曲、月相星盘、狂气波纹、红瞳特写切入重鼓 |
| **第二幕** | `00:27.70 – 01:19.85` | `1662 – 4791` | *主歌一脉冲*：150 BPM 环形频谱曲目卡（`狂気の瞳 ～ Invisible Full Moon`）、低通滤波黑边收窄、血月独唱 |
| **第三幕** | `01:19.85 – 01:56.40` | `4791 – 6984` | *笼中鸟蓄势*：旋转鸟笼法阵、黑镜湖绯红水影涟漪、副歌前窒息压暗 |
| **第四幕** | `01:56.40 – 02:24.10` | `6984 – 8646` | *副歌一破笼*：2.5D 希区柯克变焦 + 16 块碎镜漩涡炸裂入全彩暴雪、深海、凌厉特写与破晓苍空 |
| **第五幕** | `02:24.10 – 04:07.00` | `8646 – 14820` | *中段与 Acid 303*：档案回忆眨眼切镜、含泪特写、晨光棱镜爆发、副歌二云海运镜、RGB 故障撕裂、TB-303 示波器与加速快闪淡出 |
| **第六幕** | `04:07.00 – 05:37.43` | `14820 – 20246` | *双副歌终章与尾声*：血月指枪 `BANG`、四段情绪递进（风雪微笑 → 深海闭眼吐泡 → 烈焰 V 眉特写 → 暗夜星河 → 金云展翼 → 拂晓微笑终极特写）、回忆残影、敞开的空银笼与 `— FAREWELL, MY CAGE —` |

---

## 目录结构

```text
type-lunar-mv/
├── PLAN.md                          # 六幕分镜与导演策划记录
├── README.md                        # 英文说明文档
├── README.zh-CN.md                  # 简体中文说明文档
├── scripts/
│   ├── analyze_audio.py             # 60fps FFT 音频能量包络提取脚本
│   ├── generate_mv_art.py           # 本地 ComfyUI MOSS-Image 2560x1440 出图封装
│   ├── mv_workflow_api.json         # 项目独立 ComfyUI API 工作流模板
│   ├── batch_gen_act5.py            # 第 5 幕批量提示词脚本
│   ├── batch_gen_act6.py            # 第 6 幕批量提示词脚本
│   ├── batch_gen_v2_polish.py       # v2 精修重绘批次（13 张）
│   ├── batch_gen_v3_fixes.py        # v3 定点重绘批次（1:41 / 2:45 / 4:22）
│   ├── batch_gen_v4_expressions.py  # v4 终极神态精修批次（4:08 微笑 / 4:11 吐泡 / 4:15 V 型眉）
│   ├── grade_lunar_crimson.py       # 感知黑白红抽色分级器
│   ├── grade_cinema_color.py        # 低饱和保留绯红电影调色分级器
│   ├── grade_act5.py / grade_act6.py / grade_v2_polish.py / grade_v3_fixes.py / grade_v4_expressions.py
│   └── build_hitchcock_layers.py    # 第 4 幕彩色引导滤波前景抠图与天空背景补全
└── remotion/
    ├── package.json
    ├── remotion.config.ts
    └── src/
        ├── Root.tsx                 # 注册 Act1Preview..Act6Preview、TypeLunarFull 与 TypeLunarPreview30
        ├── TypeLunarFull.tsx        # 六幕无缝拼接主工程（20,246 帧 @ 60fps）与 30fps 预览封装
        ├── acts/                    # Act1Intro .. Act6Finale 六幕组件
        ├── components/              # BilingualLyric、KineticPulseOverlay、HitchcockVortexTransition、
        │                            # AcidOscilloscope、LunarOverlay、ParticleCanvas、LetterboxFrame
        ├── utils/
        │   └── cameraMotion.ts      # 零漏边变换、云海穿梭运镜与锁眸怼脸镜头引擎
        └── data/                    # 预计算 60fps 音频包络 JSON（全曲与各幕）
```

---

## 快速开始

1. 将本地音频文件 `type_lunar.mp3` 放入 `assets/audio/type_lunar.mp3` 与 `remotion/public/audio/type_lunar.mp3`。
2. 运行 `scripts/` 下的生图与调色脚本，将原画生成并导入至 `remotion/public/images/`（需本地运行搭载 MOSS-Image 工作流的 ComfyUI）。
3. 安装 Remotion 依赖并预览或渲染：

```bash
cd remotion
npm install

# 启动交互式 Remotion Studio 实时预览
npm run studio

# TypeScript 类型检查
npm run typecheck

# 导出轻量级 720p @ 30fps 全片预览（约 10 分钟）
npm run render:preview

# 导出最终 1080p @ 60fps CRF 17 高质量正片
npm run render:full
```

---

## 致谢与曲目信息

- **使用曲目**：《Type Lunar》 — **Yonder Voice**（演唱：**瑶山百霊**，作曲 / 编曲：**KD**）
- **东方原曲**：《狂気の瞳 ～ Invisible Full Moon》（**ZUN / 上海爱丽丝幻乐团**，《东方永夜抄 ～ Imperishable Night》）
- **登场角色**：铃仙·优昙华院·因幡（Reisen Udongein Inaba）
- **导演编排、动效代码与视觉管线**：与 **星野 流月（Hoshino Rutsuki）** 协作完成
