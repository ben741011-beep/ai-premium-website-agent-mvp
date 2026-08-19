# V3 Strategy Layer

把 `lib/ai/copy.ts` 的責任縮小，新增：

- `strategy.ts`：產品類型、說服模式、購買目標、決策阻力
- `architecture.ts`：依 Strategy 決定頁面結構
- `quality.ts`：生成後品質檢查
- `copy.ts`：只負責文案生成

整合：

```ts
const strategy = analyzeStrategy(input);
const architecture = buildArchitecture(strategy);
const copy = writeCopy(input, strategy, architecture);
const quality = validateCopy(copy, strategy);
```
