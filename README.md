# PlotWeave AI / 织境 AI

PlotWeave AI is a front-end MVP for a narrative structure workspace. It is designed for novel writing, mystery stories, script games, and game narrative planning.

The current version focuses on one core question:

> When a story becomes complex, how can a creator clearly see who appears where, at what time, and what happens there?

This project is a pure front-end prototype built with React, Vite, and Tailwind CSS. It does not use a backend, database, or AI API yet. All data is stored temporarily in React state.

## Why I Built This

I wanted to explore how an AI producer or narrative tool could help creators manage story structure before actual text generation happens.

Many writing tools focus on producing paragraphs, but complex storytelling often breaks earlier than that: characters appear in impossible places, scene logic becomes hard to track, and the author loses visibility over the story structure.

This MVP treats narrative creation as a structured workspace, not just a text box.

## Core Features

- **Cover and project entry flow**
  - Landing page for the product
  - Project direction selection layer
  - Entry into the narrative overview workspace

- **Character library**
  - Add characters with name, description, color, and optional avatar image
  - Edit character profile by double-clicking a character card
  - Right-click a character to view their route or upload an avatar

- **Narrative overview board**
  - Timeline on the horizontal axis
  - Scenes on the vertical axis
  - Each cell represents `time × scene`
  - Add or remove time points and scenes
  - Rename time points and scenes by double-clicking

- **Drag-and-drop story mapping**
  - Drag characters from the character library into any story cell
  - A cell can contain multiple characters
  - Drag characters back or between cells to adjust placement

- **Event summary**
  - Select a cell and write a short event summary
  - Right-click a cell to add characters, edit event text, or clear the cell

- **Character route view**
  - Right-click or double-click a character in the board to view their route
  - The selected character’s appearances are connected visually across the board
  - Companion characters in the same cell remain visible as context

- **Conflict detection**
  - Detects when one character appears in multiple scenes at the same time point
  - Shows possible timeline conflicts without forcing correction
  - Lets the creator decide whether to revise or accept the setting

## Product Thinking

This prototype is built around a creator-first principle:

> The tool should reveal structure and possible problems, but the author keeps control.

For example, the conflict detection feature does not block a character from appearing in two places at the same time. In some genres, that may be a mistake; in others, it may be intentional. The system only surfaces the issue and lets the creator decide.

## Current Scope

This is an MVP and portfolio prototype.

Implemented:

- Front-end interaction
- Character and scene management
- Timeline and grid structure
- Route visualization
- Conflict detection
- Multi-layer product entry flow

Not implemented yet:

- Persistent storage
- User accounts
- Real AI generation
- Cloud sync
- Export/import

## Future Direction

The product can expand into a larger narrative management system:

- Character relationship graph
- Background/worldbuilding database
- AI-assisted plot consistency checks
- Scene outline generation
- Export to writing tools
- Project persistence and collaboration

## Tech Stack

- React
- Vite
- Tailwind CSS
- Lucide React

## Running Locally

```bash
npm install
npm run dev
```

Then open:

```txt
http://127.0.0.1:5173
```

## Notes

This project was built as a from-zero MVP to demonstrate product thinking, interaction design, and front-end implementation for an AI-assisted creative writing workflow.

---

# 中文说明

## 项目简介

PlotWeave AI / 织境 AI 是一个面向小说、推理故事、剧本杀和游戏剧情创作的叙事结构管理工具 MVP。

它目前是一个纯前端原型，使用 React、Vite 和 Tailwind CSS 构建，不接入后端、数据库或 AI API。当前数据使用 React state 临时保存，重点展示产品结构、交互流程和前端实现能力。

这个项目想解决的问题是：

> 当一个故事越来越复杂时，创作者如何清晰地看到某个角色在什么时间、什么地点出现，并且那里发生了什么？

## 为什么做这个项目

很多 AI 写作工具会把重点放在“生成文本”上，但复杂叙事真正出问题的地方，往往发生在文本生成之前。

例如：

- 角色是否在同一时间出现在了两个地点？
- 某个场景里有哪些人物同时在场？
- 某个角色的行动路线是否连贯？
- 时间、地点、人物和事件之间的结构是否清楚？

因此，这个项目不是从“写一句话”开始，而是从“管理叙事结构”开始。它更像是一个为创作者准备的剧情白板。

## 核心功能

- **封面和项目入口**
  - 产品封面页
  - 创作管理方向选择页
  - 进入剧情核心总览工作区

- **角色库**
  - 新增角色
  - 编辑角色名称、简介、头像颜色
  - 支持上传本地头像图片
  - 双击角色卡片打开角色资料
  - 右键角色可查看该角色动线或添加头像

- **剧情总览板**
  - 横轴是时间线
  - 纵轴是场景
  - 每个格子代表“某时间点 × 某场景”
  - 支持新增 / 删除时间点和场景
  - 支持双击时间或场景名称进行重命名

- **拖拽剧情排布**
  - 可以把角色从角色库拖入任意剧情格子
  - 一个格子可以容纳多个角色
  - 角色可以在不同格子之间移动
  - 角色可以从格子中拖回角色库移除

- **事件摘要**
  - 点击格子后，可填写一句该格子的剧情事件摘要
  - 右键格子可添加角色、编辑事件或清空格子

- **角色动线**
  - 在剧情总览板中双击某个角色头像，可进入该角色动线视图
  - 动线会连接该角色在不同时间和场景中的出现节点
  - 同一格中的其他角色会作为同行角色保留显示
  - 点击非动线区域可退出动线视图

- **冲突检测**
  - 检测同一角色是否在同一时间点出现在多个地点
  - 如果发现可能冲突，会提示角色、时间点和地点
  - 不会强制修改内容，创作者可以选择接受当前设定

## 产品思考

这个工具遵循一个原则：

> 工具负责发现结构问题，创作者保留最终判断权。

例如，冲突检测发现某个角色在同一时间出现在两个地点时，它只会提示“可能存在冲突”，而不会阻止作者这样安排。

因为在不同题材中，这可能是错误，也可能是设定。例如分身、梦境、多线叙事、时间循环或超自然题材，都可能需要这种“异常”。

## 当前范围

当前版本是一个 MVP 和作品集原型。

已经实现：

- 纯前端交互
- 角色库管理
- 时间线和场景网格
- 剧情事件摘要
- 角色动线可视化
- 同行角色展示
- 冲突检测
- 多层产品入口结构

暂未实现：

- 数据持久化
- 用户账号
- 云端同步
- 真实 AI 生成
- 导入 / 导出
- 多人协作

## 未来方向

后续可以扩展为更完整的叙事管理系统：

- 角色关系图谱
- 世界观 / 背景设定数据库
- AI 辅助剧情一致性检查
- 场景大纲生成
- 写作工具导出
- 项目保存与协作

## 技术栈

- React
- Vite
- Tailwind CSS
- Lucide React

## 本地运行

```bash
npm install
npm run dev
```

然后打开：

```txt
http://127.0.0.1:5173
```

## 项目定位

这是一个从零到一构建的 AI 创作工具 MVP，用于展示产品思考、交互设计和前端实现能力。
