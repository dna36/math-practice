# 数学趣味练习

小学二年级数学练习应用，卡牌收集 + 连续打卡。

## 功能

- **答题练习** — 50道精选题目，覆盖加减乘除11个知识点
- **卡牌收集** — 完成练习抽卡，收集加法套/乘法套共20张
- **连续打卡** — 连续练习天数，奖励神秘卡/随机卡
- **成就系统** — 8个成就徽章，解锁时弹窗通知
- **等级/XP** — 答对越多，经验值越高，等级自动提升
- **音效反馈** — Web Audio API 生成答题音效，无需加载音频文件
- **数据备份** — 导出/导入 JSON，localStorage 持久化

## 快速开始

```bash
npm install
npm run dev      # 开发服务器
npm run build    # 生产构建
```

## 测试

```bash
npx vitest run    # 运行所有单元测试
```

## 技术栈

React 19 + TypeScript + Vite + Vitest

## 项目结构

```
src/
  components/       # React 组件
  engine/           # 游戏逻辑（抽卡、成就、变体题）
  hooks/            # React hooks
  question-bank/    # 题库（50道精选题目）
  storage/          # localStorage 适配器
  utils/            # 工具函数（音效等）
```
