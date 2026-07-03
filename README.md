# krc2lrc

将酷狗加密 `.krc` 歌词文件解密转换为标准 `.lrc` 格式。

## 快速开始

```bash
npm install
npx tsx bin/convert.ts test/iwill.krc ./output
```

## 文档

| 文档 | 说明 |
|------|------|
| `docs/krc-decryption.md` | KRC 加密格式与解密算法详解 |
| `docs/usage.md` | CLI 转换工具使用说明 |
| `docs/test.md` | 测试指南 |

## 项目结构

```
krc2lrc/
├── src/
│   └── krc-parser.ts        # 核心解密 + 转换模块
├── bin/
│   └── convert.ts           # CLI 入口
├── test/                    # 测试用例与测试数据
├── docs/                    # 文档
├── package.json
└── tsconfig.json
```
