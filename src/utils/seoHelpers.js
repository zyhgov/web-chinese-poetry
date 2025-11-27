/**
 * SEO 辅助函数
 */

/**
 * 生成诗词的标题
 * @param {string} title - 诗词标题
 * @param {string} author - 作者
 * @param {string} category - 分类
 * @returns {string} 完整标题
 */
export function generatePoemTitle(title, author, category) {
  return `${title}${author ? ` - ${author}` : ''} | ${category || '古诗词'} | 中华诗词库`;
}

/**
 * 生成诗词的描述
 * @param {string} title - 诗词标题
 * @param {string} author - 作者
 * @param {string} content - 诗词内容
 * @param {string} category - 分类
 * @returns {string} SEO 描述
 */
export function generatePoemDescription(title, author, content, category) {
  const contentPreview = content?.substring(0, 100).replace(/[\n\r]/g, ' ') || '';
  return `${title}是${author || '古代'}的${category || '作品'}。全文：${contentPreview}...详细内容、赏析和解读尽在中华诗词库。`;
}

/**
 * 生成诗词的关键词
 * @param {string} title - 诗词标题
 * @param {string} author - 作者
 * @param {string} category - 分类
 * @returns {string} 关键词
 */
export function generatePoemKeywords(title, author, category) {
  const keywords = [title, author, category, '古诗词', '古诗', '诗词查询'];
  return keywords.filter(Boolean).join(',');
}

/**
 * 生成分类页面的标题
 * @param {string} categoryName - 分类名称
 * @returns {string} 标题
 */
export function generateCategoryTitle(categoryName) {
  const titleMap = {
    '唐诗': '全唐诗 - 唐代诗歌经典之作',
    '宋词': '宋词精选 - 婉约豪放并举的宋代词汇',
    '元曲': '元曲大全 - 元代散曲杂剧',
    '诗经': '诗经全文 - 中国最早的诗歌总集',
    '楚辞': '楚辞文选 - 屈原浪漫主义诗歌',
    '论语': '论语全文 - 儒家经典名言',
    '古文观止': '古文观止 - 中国古代散文精选',
  };
  return titleMap[categoryName] || `${categoryName} | 中华诗词库`;
}

/**
 * 生成分类页面的描述
 * @param {string} categoryName - 分类名称
 * @returns {string} 描述
 */
export function generateCategoryDescription(categoryName) {
  const descriptionMap = {
    '唐诗': '精选唐代诗歌经典之作，包含李白、杜甫、白居易等著名诗人的作品，提供全文搜索、作者查询、诗词鉴赏等功能。',
    '宋词': '汇聚宋代词汇精品，包括苏轼、辛弃疾、李清照等大家的代表作，展现婉约派和豪放派的风采。',
    '元曲': '收录元代散曲和杂剧，涵盖关汉卿、马致远等名家的作品，是中国戏曲艺术的重要组成部分。',
    '诗经': '收录《诗经》全部305篇作品，分为风、雅、颂三部分，是中国最早的诗歌总集和重要的文化遗产。',
    '楚辞': '汇集屈原等诗人的代表作，展现浪漫主义的瑰丽奇幻之美，影响深远的文学经典。',
  };
  return descriptionMap[categoryName] || `浏览和查询${categoryName}经典古诗词，包含全文搜索、作者查询等功能。`;
}

/**
 * 生成诗词的 Schema.org 结构化数据
 * @param {Object} poem - 诗词对象
 * @returns {Object} Schema.org 结构化数据
 */
export function generatePoemSchema(poem) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    'name': poem.title,
    'author': {
      '@type': 'Person',
      'name': poem.author || '未知作者',
    },
    'text': poem.content,
    'inLanguage': 'zh-CN',
    'datePublished': poem.year || '古代',
    'genre': poem.category || '诗歌',
    'keywords': generatePoemKeywords(poem.title, poem.author, poem.category),
  };
}

/**
 * 生成分类页面的 Schema.org 结构化数据
 * @param {string} categoryName - 分类名称
 * @param {Array} items - 分类中的诗词列表
 * @returns {Object} Schema.org 结构化数据
 */
export function generateCategorySchema(categoryName, items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    'name': generateCategoryTitle(categoryName),
    'description': generateCategoryDescription(categoryName),
    'url': `https://chinese-poetry.zyhorg.cn/${categoryName.toLowerCase()}`,
    'mainEntity': {
      '@type': 'ItemList',
      'itemListElement': items.slice(0, 20).map((item, index) => ({
        '@type': 'ListItem',
        'position': index + 1,
        'name': item.title || item.name,
        'url': `https://chinese-poetry.zyhorg.cn/poem/${item.id}`,
      })),
    },
  };
}
