# 诗词详情页 SEO 实现指南

## 📋 已完成的实现

### 1. **创建诗词详情页面** (`src/pages/PoemDetailPage.jsx`)
- 每个诗词现在都有独立的 URL: `/poem/{author-title}`
- 例如: `/poem/李白-静夜思` 或 `/poem/苏轼-念奴娇-赤壁怀古`

### 2. **SEO 优化**
每个诗词详情页包含：
- ✅ 动态的 `<title>` - 格式: "诗词名 - 作者 | 分类 | 中华诗词库"
- ✅ 动态的 `<meta description>` - 包含诗词内容摘要
- ✅ 动态的 `<meta keywords>` - 包含诗词名、作者、分类等
- ✅ Open Graph 标签 - 社交媒体分享优化
- ✅ Twitter 卡片标签
- ✅ 规范链接 (canonical URLs)
- ✅ Schema.org CreativeWork 结构化数据

### 3. **用户界面**
- 面包屑导航：首页 > 分类 > 诗词名
- 诗词完整内容展示
- 作者、分类、标签信息
- 注释和解释（如果有）
- 收藏、分享、保存按钮
- 返回按钮

### 4. **路由配置**
在 `App.jsx` 中添加了新路由：
```jsx
<Route path="/poem/:id" element={<PoemDetailPage />} />
```

### 5. **集成到现有页面**
- **TangShi.jsx** - 唐诗页面中的诗词卡片现在导航到详情页
- **SongCi.jsx** - 宋词页面中的词卡片现在导航到详情页
- **PoemCard.jsx** - 通用诗词卡片组件支持链接

---

## 🔄 工作流程

### 用户访问流程
1. 用户在首页或分类页面看到诗词卡片
2. 点击诗词卡片
3. 导航到 `/poem/{author-title}` 
4. 显示诗词详情页，包含完整的 SEO meta 标签
5. 搜索引擎爬虫可以索引每首诗词

### 数据加载流程
1. 页面接收 URL 参数 (诗词 ID)
2. 从 `/data/` 目录的各个 JSON 文件中搜索诗词
3. 找到后显示诗词信息和动态生成 SEO 标签
4. 如果没找到，显示错误信息

### SEO 生成流程
```javascript
// 使用 seoHelpers.js 中的工具函数
const title = generatePoemTitle(poem.title, poem.author, poem.category)
const description = generatePoemDescription(poem.title, poem.author, poem.content, poem.category)
const keywords = generatePoemKeywords(poem.title, poem.author, poem.category)
const schema = generatePoemSchema(poem)
```

---

## 🎯 SEO 效果

### 优势
1. **每首诗词都有独立的 URL** - 搜索引擎可以为每首诗词创建单独的索引
2. **动态 Meta 标签** - 每个页面都有针对该诗词的标题和描述
3. **结构化数据** - 搜索引擎可以理解内容的类型和关系
4. **社交分享** - 用户分享时显示诗词信息而不是页面通用信息

### 预期效果
- 🔍 搜索关键词时，单个诗词可能出现在搜索结果中
- 📱 社交媒体分享时显示诗词标题和摘要
- 🎯 提高网站的总体内容索引覆盖率
- ⬆️ 提升网站的 SEO 权重和排名

---

## 📊 URL 示例

```
https://chinese-poetry.zyhorg.cn/poem/李白-静夜思
https://chinese-poetry.zyhorg.cn/poem/杜甫-望岳
https://chinese-poetry.zyhorg.cn/poem/苏轼-念奴娇-赤壁怀古
https://chinese-poetry.zyhorg.cn/poem/李清照-声声慢-寻寻觅觅
```

---

## 🔧 如何为其他页面添加诗词导航

### 对于新的分类页面（如 ChuCi, YuanQu 等）

1. **添加 useNavigate Hook**
```jsx
import { useNavigate } from 'react-router-dom'

export default function MyCategory() {
  const navigate = useNavigate()
  // ...
}
```

2. **修改诗词卡片的点击处理**
```jsx
onClick={() => {
  const poemId = `${poem.author}-${poem.title}`
  navigate(`/poem/${encodeURIComponent(poemId)}`)
}}
```

3. **确保诗词数据包含 author 和 title 字段**

---

## 🚀 后续优化建议

### 短期
- [ ] 为其他分类页面（ChuCi, YuanQu, ShiJing, LunYu）添加诗词导航
- [ ] 为 MengXue, SiShuWuJing 等页面添加详情页支持
- [ ] 测试所有诗词链接是否正常工作

### 中期
- [ ] 添加相关诗词推荐功能
- [ ] 为诗词增加用户评论/赞赏功能
- [ ] 为诗词添加多种分享方式

### 长期
- [ ] 生成诗词的 Open Graph 图像（诗词内容 + 作者信息的图片）
- [ ] 实施作者详情页面 (`/author/{author}`)
- [ ] 添加主题/标签详情页面 (`/tag/{tag}`)
- [ ] 创建诗词集合页面 (`/collection/{name}`)

---

## 📝 技术栈

- **React Router v7** - 路由管理和导航
- **react-helmet-async** - 动态 head 标签管理
- **URL encoding** - 使用 `encodeURIComponent` 处理特殊字符
- **Schema.org** - 结构化数据标准

---

## ✅ 验证清单

- ✅ 诗词详情页能正常加载
- ✅ URL 包含作者和标题
- ✅ Meta 标签在源代码中正确生成
- ✅ 面包屑导航正确显示
- ✅ 诗词信息正确显示
- ✅ 构建成功无错误
- ⏳ 在搜索引擎中测试索引（需要提交 sitemap 后等待）

---

## 🎓 示例代码

### 生成诗词详情的 SEO 标题
```javascript
// 输入
const title = "静夜思"
const author = "李白"
const category = "唐诗"

// 输出
generatePoemTitle(title, author, category)
// "静夜思 - 李白 | 唐诗 | 中华诗词库"
```

### 生成 URL
```javascript
const poemId = `${poem.author}-${poem.title}`
const url = `/poem/${encodeURIComponent(poemId)}`
// /poem/李白-静夜思
```

---

现在你的网站中的每首诗词都有了独立的 SEO 优化页面！🎉
