# 中华诗词库 SEO 优化方案

## ✅ 已完成的 SEO 优化

### 1. **全站 SEO 优化**
- ✅ 更新了 `index.html` 的 meta 标签（标题、描述、关键词）
- ✅ 添加了 Open Graph 标签（社交媒体分享优化）
- ✅ 添加了 Twitter 卡片标签
- ✅ 添加了 Schema.org 结构化数据（JSON-LD）
- ✅ 设置了规范链接 (canonical tags)
- ✅ 添加了主题色和应用程序元数据

### 2. **安装了 react-helmet-async**
这个库用于在 React SPA 中动态管理 HTML head 标签，确保每个页面都有不同的 meta 标签。

```bash
npm install react-helmet-async --force
```

### 3. **为所有主要页面添加了 SEO 标签**
- ✅ `Home.jsx` - 首页 SEO
- ✅ `TangShi.jsx` - 唐诗页面 SEO
- ✅ `SongCi.jsx` - 宋词页面 SEO  
- ✅ `YuanQu.jsx` - 元曲页面 SEO
- ✅ `ChuCi.jsx` - 楚辞页面 SEO
- ✅ `ShiJing.jsx` - 诗经页面 SEO
- ✅ `LunYu.jsx` - 论语页面 SEO

### 4. **创建了 Sitemap 和 Robots.txt**
- ✅ `/public/sitemap.xml` - 网站地图，包含所有主要页面
- ✅ `/public/robots.txt` - 搜索引擎爬虫配置

### 5. **创建了 SEO 辅助工具**
- ✅ `/src/utils/seoHelpers.js` - 包含生成 SEO 标签和结构化数据的工具函数
- ✅ `/src/components/SEOWrapper.jsx` - SEO 包装器组件

---

## 🚀 进一步改进：为单个诗词添加 SEO

### 问题
当前所有诗词都是卡片展示，没有独立的 URL 和 meta 标签，搜索引擎难以索引单个诗词。

### 解决方案

#### **方案 A：添加诗词详情路由**（推荐）

1. **在 App.jsx 中添加新路由**：
```jsx
<Route path="/poem/:id" element={<PoemDetailPage />} />
```

2. **创建 PoemDetailPage 组件**（`src/pages/PoemDetailPage.jsx`）：
```jsx
import { Helmet } from 'react-helmet-async'
import { useParams } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { PoemDetailWithSEO } from '../components/SEOWrapper'

export default function PoemDetailPage() {
  const { id } = useParams()
  const [poem, setPo em] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // 根据 id 加载诗词数据
    // 从相应的 JSON 文件中查找诗词
  }, [id])

  return (
    <PoemDetailWithSEO poem={poem}>
      {/* 显示诗词详细内容 */}
    </PoemDetailWithSEO>
  )
}
```

3. **为诗词卡片添加链接**：
修改 `PoemCard.jsx` 和各页面中的诗词卡片，使其链接到 `/poem/{poem.id}`

#### **方案 B：为每个诗词生成静态页面**（最优 SEO）
使用 Vite 的 SSG（静态网站生成）功能，在构建时为每首诗词生成独立的 HTML 页面。

#### **方案 C：使用动态 meta 标签 + 查询参数**
```
https://chinese-poetry.zyhorg.cn/tangshi?poem=李白-静夜思
```

---

## 📋 待办事项

### 立即可做：
- [ ] 为诗词卡片添加 `data-poem-id` 属性
- [ ] 在 PoemCard 组件中添加链接点击处理
- [ ] 创建 `/src/pages/PoemDetailPage.jsx` 组件
- [ ] 在 App.jsx 中注册新路由

### 下一阶段：
- [ ] 为诗词详情页面添加完整的 SEO（标题、描述、关键词、Schema.org）
- [ ] 添加诗词的作者信息页面
- [ ] 生成诗词的动态 open graph 图像
- [ ] 添加主题/标签页面的 SEO

### 优化阶段：
- [ ] 实施 SSG（静态网站生成）
- [ ] 添加 schema.org 的 BreadcrumbList（面包屑导航）
- [ ] 优化图片的 alt 标签和 loading 策略
- [ ] 添加内部链接策略

---

## 🔧 快速命令

### 开发环境运行
```bash
npm run dev
```

### 构建生产版本
```bash
npm run build
```

### 检查 SEO（使用浏览器开发者工具）
1. 在 Network 标签中检查 HTML 响应中的 meta 标签
2. 在 Console 中运行 `document.title` 检查当前页面标题
3. 使用 Chrome DevTools 的 Lighthouse 工具进行 SEO 审计

---

## 📊 SEO 检查清单

- ✅ 首页有正确的 meta 标签
- ✅ 所有分类页面有独特的标题和描述
- ✅ 使用了 Helmet 进行动态 meta 管理
- ✅ 创建了 sitemap.xml 和 robots.txt
- ✅ 添加了 Schema.org 结构化数据
- ✅ 使用了规范链接（canonical URLs）
- ⏳ 需要为单个诗词添加独立页面和 SEO
- ⏳ 需要优化图片和静态资源
- ⏳ 需要添加面包屑导航
- ⏳ 需要实施内链策略

---

## 🌐 网站信息

- **域名**：chinese-poetry.zyhorg.cn
- **创建者**：杖雍皓、联合库UNHub
- **联系方式**：info@zyhorg.cn
- **数据来源**：https://github.com/chinese-poetry/chinese-poetry
- **许可证**：GitHub 开源项目许可

---

## 📝 备注

SEO 是一个长期的过程。建议定期使用 Google Search Console 和 Baidu Search Console 监控网站的排名情况。
