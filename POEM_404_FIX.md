# 诗词详情页 404 错误修复总结

## 问题描述
用户在点击 TangShi 和 SongCi 页面的诗词卡片时，导航到 `/poem/{id}` 页面显示"未找到该诗词"错误，返回 404。

## 根本原因
1. **字段名不一致**：TangShi 使用 `poem.title` 生成 ID，而 SongCi 使用 `ci.rhythmic`
2. **搜索逻辑不够灵活**：PoemDetailPage 的搜索逻辑没有充分处理不同的字段名变体
3. **数据源不完整**：仅搜索有限的几个数据源，可能遗漏某些诗词

## 解决方案

### 1. 修改 `/src/pages/PoemDetailPage.jsx`
- **改进**：
  - 添加更多数据源（poet.tang.*.json 系列、ci.song.* 系列等）
  - 改进搜索逻辑，支持 `title`、`rhythmic`、`name` 等多个字段名
  - 构建多种 ID 格式进行匹配（`author-title`、仅 `title` 等）
  - 添加来源信息和分类标签

### 2. 修改 `/src/pages/TangShi.jsx`
- **改进**：
  - 修改 `onSelect` 回调生成 ID 时使用 `title || rhythmic || name` 的方式
  - 保证字段存在的兼容性

### 3. 修改 `/src/pages/SongCi.jsx`
- **改进**：
  - 统一三个 CiCard onClick 处理器都使用 `title || rhythmic || name` 方式
  - 为 CiModal 添加"查看详情"按钮，导航到诗词详情页
  - 修改 CiModal 函数签名接收 navigate 参数

## 修改文件
1. `src/pages/PoemDetailPage.jsx` - useEffect 搜索逻辑 (lines 14-105)
2. `src/pages/TangShi.jsx` - onSelect 回调 (lines 796-803)
3. `src/pages/SongCi.jsx` - 三个 CiCard onClick + CiModal 导航

## 编译结果
✅ 编译成功：77 模块转换，无错误
```
dist/index.html                    3.27 kB
dist/assets/index-CFhwOZBW.css    67.36 kB
dist/assets/index-B4_SZAL_.js    496.23 kB
✓ built in 8.23s
```

## 测试建议
1. 打开 http://172.9.0.11:5174/tangshi
2. 点击一个诗词卡片（如"駱賓王-在嶽詠蟬"）
3. 应该成功加载详情页，显示诗词内容、作者信息和 SEO 元数据
4. 对 SongCi 页面进行类似测试

## 技术细节
- **字段映射**：
  - 唐诗、宋词等通常使用 `title` 字段
  - 宋词（ci）可能使用 `rhythmic`（词牌名）字段
  - 新增支持 `name` 字段以适应未来数据源

- **URL 编码**：使用 `encodeURIComponent()` 确保中文字符正确编码

- **搜索策略**：
  1. 首先尝试 `author-title` 格式匹配
  2. 其次尝试仅 `title` 匹配
  3. 最后尝试直接 `id` 匹配

## 后续改进
- [ ] 为 YuanQu、ChuCi、ShiJing、LunYu 等页面添加诗词详情页导航
- [ ] 在 PoemDetailPage 中添加相关诗词推荐
- [ ] 添加诗词分享功能
- [ ] 优化加载性能（预加载常用数据源）
