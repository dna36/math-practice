# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).

## [0.1.0.0] - 2026-04-17

### Added

- Card collection engine with add/mul card sets (20 cards total), fragments, and synthesis system
- Daily streak tracking with mystery card rewards (at 3-day streaks) and card rewards (at 7-day streaks)
- 50 curated questions covering 11 knowledge points (add-1 through div-1), including similar_question variants for wrong-answer fallback
- Variant loop with difficulty reduction and pause mode (pauses after 3 consecutive wrong answers)
- Home screen with streak banner, level badge, progress bars, and recent cards
- Practice session UI with option-based questions, correct/wrong feedback, and explanation display
- Card collection album with tabbed browsing (全部/加法套/乘法套/碎片), silhouette lock, and NEW badges
- localStorage persistence via StorageAdapter with quota-exceeded error handling
- Vitest unit tests for cardCollection and variantLoop engines (33 tests)
- H5-optimized CSS design system with CSS custom properties, animations, and mobile-first layout
