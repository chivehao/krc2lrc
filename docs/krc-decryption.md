# KRC 解密逻辑分析

## 概述

KRC 是酷狗音乐（Kugou）使用的专有歌词加密格式。本项目实现了完整的 KRC 解密链路：从远程 API 获取加密数据 → XOR 解密 → zlib 解压 → 结构化解析 → 转换为 QRC 格式。

---

## 解密流程

```
酷狗 API (getkrc)
     │
     ▼
加密 .krc 二进制数据 (含 "krc1" 魔数头)
     │  decode.py :: Decoder.decode()
     │  ├─ 跳过前 4 字节魔数 "krc1"
     │  ├─ 逐字节 XOR 解密 (16 字节循环密钥)
     │  └─ zlib 解压 + UTF-8 解码 + 去除首字节
     ▼
明文字符串 (KRC 中间格式)
     │  kparser.py :: KParser.dictParse()
     │  ├─ 正则提取元信息标签 [tag:value]
     │  └─ 正则提取逐词时间轴歌词
     ▼
结构化字典
     │  k2q.py :: k2q.convert()
     │  └─ 转换为 QRC XML 格式
     ▼
QRC 文件 (.qrc)
```

---

## 核心解密算法 (`krctools/decode.py`)

### 密钥

```python
krc_keys = [64, 71, 97, 119, 94, 50, 116, 71, 81, 54, 49, 45, 206, 210, 110, 105]
# ASCII:     @   G   a    w    ^   2    t   G   Q   6   1   -    Î    ò    n    i
```

16 字节的 XOR 密钥，循环使用。

### 解密步骤

1. **跳过魔数头**：KRC 文件的前 4 字节为 `krc1` 标识，解密时从索引 4 开始处理。
2. **XOR 解密**：从第 5 字节起，每个字节 `data[i]` 与 `krc_keys[(i-4) % 16]` 逐位异或。
3. **zlib 解压**：XOR 处理后的数据是 zlib 压缩流，调用 `zlib.decompress()` 解压。
4. **UTF-8 解码**：解压后字节流解码为 UTF-8 字符串，去掉首字节（该首字节通常为 `\n` 或无关字符）。

```python
@staticmethod
def decode(data):
    zd = bytes()
    for i in range(4, len(data)):
        zd += bytes([data[i] ^ krc_keys[(i - 4) % 16]])
    return zlib.decompress(zd).decode()[1:]
```

### 关于魔数头检查

代码中注释掉了 `data.startswith(b'krc1')` 检查，说明该解密器对非标准 KRC 文件也具有一定容错性。

---

## 解密后结构 (`krctools/kparser.py`)

解密后的 KRC 文本格式示例如下：

```
[id:$00000000]
[ar:the beatles]
[ti:Real Love]
[by:]
[hash:7e16491975b3431a56057ebbdf2041c0]
[al:]
[sign:]
[total:231836]
[offset:0]
[language:eyJjb250ZW50IjpbXSwidmVyc2lvbiI6MX0=]
[12014,5353]<0,350,0>All <350,301,0>my <651,300,0>little <951,649,0>plans <1600,551,0>and <2151,3202,0>schemes
```

正则解析产出结构化字典：

```python
{
    'tag': {
        'ar': 'the beatles',
        'ti': 'Real Love',
        'offset': '0',
        ...
    },
    'lyrics': [
        {
            'lineTime': [12014, 5353],       # [行起始时间(ms), 行持续时长(ms)]
            'ly': [
                [0, 350, 0, 'All'],          # [词偏移(ms), 持续时长, 0/1/2, 文本]
                [350, 301, 0, 'my'],
                ...
            ]
        },
        ...
    ]
}
```

其中逐词时间轴每个条目包含：
| 字段 | 含义 |
|------|------|
| `offset` | 该词相对于行起始时间的偏移量（ms） |
| `duration` | 该词的持续时长（ms） |
| `type` | 保留字段，通常为 0 |
| `word` | 歌词文本 |

---

## 数据流全景

| 阶段 | 文件 | 输入 | 输出 |
|------|------|------|------|
| 远程获取 | `musicAPI/Kapi.py` | 歌曲信息 | 加密 `.krc` 二进制数据 |
| 解密 + 解压 | `krctools/decode.py` | 加密二进制 | UTF-8 明文字符串 |
| 结构化解析 | `krctools/kparser.py` | 明文字符串 | 结构化 `dict` |
| 格式转换 | `krctools/k2q.py` | 结构化 dict | QRC XML 文本 |
| 编排调度 | `generate.py` | 歌曲列表 CSV | `.qrc` 文件落盘 |

---

## 入口调用示例

```python
import krctools as kt

# 读取加密文件
with open('song.krc', 'rb') as f:
    krc_data = f.read()

# 一步解密
decoded = kt.Decoder.decode(krc_data)

# 解析为结构化数据
parser = kt.KParser(decoded)
print(parser.getTagValue('ti'))     # 歌名
print(parser.getLyric())            # 逐词歌词数据

# 转换为 QRC
qrc = kt.k2q.convert(decoded)
```

> TypeScript 版本的 KRC→LRC 转换工具已移至 `krc2lrc/` 目录，详见该目录下的文档。
