# convert.ts — KRC → LRC 转换工具

## 用途

将酷狗加密 `.krc` 歌词文件解密并转换为标准 `.lrc` 格式。

## 命令格式

```bash
npx tsx bin/convert.ts <krc文件路径> <输出目录>
```

或通过 npm script：

```bash
npm run convert -- <krc文件路径> <输出目录>
```

## 示例

```bash
# 基本用法
npx tsx bin/convert.ts test/iwill.krc ./lrc-output

# 输出目录不存在会自动创建
npx tsx bin/convert.ts test/Real-love.krc ./my-lyrics

# 文件路径含空格时用引号包裹
npx tsx bin/convert.ts "D:/my music/song.krc" ./output

# 使用绝对路径
npx tsx bin/convert.ts "C:\Users\xxx\Desktop\song.krc" "C:\Users\xxx\Desktop\lrc"
```

## 输出

- 输出文件名与输入文件名相同，后缀自动变为 `.lrc`
- 例：`iwill.krc` → `iwill.lrc`

## 错误处理

| 提示 | 原因 |
|------|------|
| `file not found` | 指定的 KRC 文件不存在 |
| `Invalid KRC data: too short` | 文件不是有效的 KRC 文件或为空 |
| 无参数运行 | 显示帮助信息 |

## 前置条件

```bash
cd krc2lrc
npm install
```

需要 `node >= 18`，依赖 `tsx` 直接运行 TypeScript。
