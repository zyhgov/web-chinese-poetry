import { Helmet } from 'react-helmet-async'
import { generatePoemTitle, generatePoemDescription, generatePoemKeywords, generatePoemSchema } from '../utils/seoHelpers'

/**
 * 诗词详情页面SEO包装器
 */
export function PoemDetailWithSEO({ poem, children }) {
  if (!poem) {
    return children;
  }

  const title = generatePoemTitle(poem.title || poem.rhythmic, poem.author, poem.category || '唐诗')
  const description = generatePoemDescription(
    poem.title || poem.rhythmic,
    poem.author,
    poem.paragraphs?.join('\n') || poem.content || '',
    poem.category || '古诗词'
  )
  const keywords = generatePoemKeywords(poem.title || poem.rhythmic, poem.author, poem.category || '唐诗')
  const schema = generatePoemSchema({
    title: poem.title || poem.rhythmic,
    author: poem.author,
    content: poem.paragraphs?.join('\n') || poem.content || '',
    category: poem.category || '古诗词',
    year: poem.year || poem.dynasty
  })

  return (
    <>
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={description} />
        <meta name="keywords" content={keywords} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        
        <script type="application/ld+json">
          {JSON.stringify(schema)}
        </script>
      </Helmet>
      {children}
    </>
  )
}

/**
 * 分类页面SEO包装器
 */
export function CategoryPageWithSEO({ categoryName, description, children }) {
  const titleMap = {
    '唐诗': '全唐诗 - 唐代诗歌经典之作 | 中华诗词库',
    '宋词': '宋词精选 - 婉约豪放并举的宋代词汇 | 中华诗词库',
    '元曲': '元曲大全 - 元代散曲杂剧 | 中华诗词库',
    '诗经': '诗经全文 - 中国最早的诗歌总集 | 中华诗词库',
    '楚辞': '楚辞文选 - 屈原浪漫主义诗歌 | 中华诗词库',
  }

  const descriptionMap = {
    '唐诗': '精选唐代诗歌经典之作，包含李白、杜甫、白居易等著名诗人的作品，提供全文搜索、作者查询、诗词鉴赏等功能。',
    '宋词': '汇聚宋代词汇精品，包括苏轼、辛弃疾、李清照等大家的代表作，展现婉约派和豪放派的风采。',
    '元曲': '收录元代散曲和杂剧，涵盖关汉卿、马致远等名家的作品，是中国戏曲艺术的重要组成部分。',
    '诗经': '收录《诗经》全部305篇作品，分为风、雅、颂三部分，是中国最早的诗歌总集和重要的文化遗产。',
    '楚辞': '汇集屈原等诗人的代表作，展现浪漫主义的瑰丽奇幻之美，影响深远的文学经典。',
  }

  const title = titleMap[categoryName] || `${categoryName} | 中华诗词库`
  const desc = description || descriptionMap[categoryName] || `浏览和查询${categoryName}经典古诗词。`

  return (
    <>
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={desc} />
        <meta name="keywords" content={`${categoryName},古诗词,诗歌查询,诗词鉴赏`} />
      </Helmet>
      {children}
    </>
  )
}
