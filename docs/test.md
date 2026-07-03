# KRC 解密 TypeScript 模块测试指南

## 环境要求

- Node.js >= 18
- npm

---

## 1. 项目初始化

```bash
cd krc2lrc
npm install
```

依赖包：
| 包名 | 用途 |
|------|------|
| `typescript` | TS 编译 |
| `@types/node` | Node.js 类型声明（Buffer, zlib 等） |
| `vitest` | 测试框架 |

---

## 2. 运行测试

### 2.1 单元测试（推荐）

```bash
npm test
```

输出示例：

```
 ✓ test/decryptKrc > decrypts test/iwill.krc
 ✓ test/decryptKrc > decrypts test/Real-love.krc
 ✓ test/decryptKrc > decrypts test/Lucy-In-The-Sky-With-Diamonds.krc
 ✓ test/decryptKrc > throws on data shorter than 4 bytes
 ✓ test/parseKrc > extracts tags
 ✓ test/parseKrc > extracts lyric lines
 ✓ test/parseKrc > extracts word-level timing
 ✓ test/krcToLrc > includes metadata tags
 ✓ test/krcToLrc > formats timestamps correctly
 ✓ test/krcToLrc > ends with newline
 ✓ test/convertKrcToLrc (integration) > converts test/iwill.krc to LRC
 ✓ test/convertKrcToLrc (integration) > converts test/Real-love.krc to LRC
 ✓ test/convertKrcToLrc (integration) > converts test/Lucy-In-The-Sky-With-Diamonds.krc to LRC

 Test Files  1 passed (1)
      Tests 13 passed (13)
```

### 2.2 监听模式（开发时使用）

```bash
npm run test:watch
```

### 2.3 冒烟测试

快速验证所有 `.krc` 文件能否正确解密为 LRC：

```bash
npm run test:smoke
```

输出示例：

```
  ✓ test/iwill.krc (29 lyric lines)
  ✓ test/Real-love.krc (18 lyric lines)
  ✓ test/Lucy-In-The-Sky-With-Diamonds.krc (33 lyric lines)

3 passed, 0 failed
```

---

## 3. 手动调试

```bash
npx tsx -e "
import { readFileSync } from 'fs';
import { convertKrcToLrc } from './src/krc-parser';
console.log(convertKrcToLrc(readFileSync('test/iwill.krc')));
"
```

或者启动 REPL 逐步探索：

```bash
npx tsx
```

```typescript
> import { readFileSync } from 'fs';
> import { decryptKrc, parseKrc, krcToLrc } from './src/krc-parser';
> const data = readFileSync('test/Real-love.krc');
> const text = decryptKrc(data);     // 解密得到明文
> const parsed = parseKrc(text);     // 解析结构化数据
> parsed.tags                         // 查看标签
{ ti: 'Real Love', ar: 'the beatles', offset: '0' }
> parsed.lines[0]                     // 查看第一行逐词数据
```

---

## 4. 测试覆盖内容

| 测试范围 | 说明 |
|----------|------|
| `decryptKrc` | XOR + zlib 解密正确性、边界值（数据过短） |
| `parseKrc` | 标签提取、歌词行数、逐词时间轴精度 |
| `krcToLrc` | 元数据输出、时间戳格式 `[mm:ss.xx]`、末尾换行 |
| `convertKrcToLrc` | 全链路集成测试，覆盖所有 `.krc` 文件 |

---

## 5. 故障排查

| 现象 | 原因 | 解决 |
|------|------|------|
| `Cannot find module 'vitest'` | 未安装依赖 | `npm install` |
| 解密后中文乱码 | KRC 编码非 UTF-8 | 默认 UTF-8，极少旧文件使用 GBK，需额外转码 |
| 解密抛出 `"too short"` | 传入空文件或非 KRC 文件 | 确认文件前 4 字节是否 `krc1` |
