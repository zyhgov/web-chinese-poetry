import { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import { 
  HiOutlineSearch, 
  HiOutlineX,
  HiOutlineBookOpen,
  HiOutlineChevronUp,
  HiOutlineFilter,
  HiOutlineUser,
//   HiOutlineMenuBook
} from 'react-icons/hi'
import { MdMenuBook } from 'react-icons/md'
// 假设我们有一个统一的数据结构用于显示和筛选
// {
//   id: string,
//   title: string,      // 典籍或篇目名称
//   author: string,     // 作者
//   source: string,     // 典籍名称 (用于筛选，如 "三字經", "唐詩三百首")
//   chapters: string[], // 篇章标题 (如 guwenguanzhi 的 chapter)
//   paragraphs: string[], // 内容段落
// }

/**
 * 规范化并展开所有蒙学经典数据
 * @param {Array<Object>} rawDataList - 原始 JSON 数据的数组
 * @returns {Array<Object>} 规范化后的作品列表
 */
const normalizeData = (rawDataList) => {
  const allItems = []
  let globalIdCounter = 1

  rawDataList.forEach(rawItem => {
    const sourceTitle = rawItem.title || '未知典籍'
    const author = rawItem.author || '佚名'

    // 1. 处理结构简单的典籍 (如 百家姓, 千字文, 三字经, 朱子家训)
    if (rawItem.paragraphs && Array.isArray(rawItem.paragraphs)) {
      allItems.push({
        id: (globalIdCounter++).toString(),
        title: sourceTitle,
        author: author,
        source: sourceTitle,
        chapters: [],
        paragraphs: rawItem.paragraphs,
      })
    }
    
    // 2. 处理结构为 content: [] 的典籍 (如 弟子规, 增广贤文)
    else if (rawItem.content && Array.isArray(rawItem.content) && rawItem.content.every(c => c.chapter)) {
      rawItem.content.forEach(chapterItem => {
        allItems.push({
          id: (globalIdCounter++).toString(),
          title: chapterItem.chapter, // 篇章名作为标题
          author: author,
          source: sourceTitle,
          chapters: [chapterItem.chapter],
          paragraphs: chapterItem.paragraphs || [],
        })
      })
    }
    
    // 3. 处理结构为 content: [{ type: string, content: [] }] 的典籍 (如 唐诗三百首, 千家诗)
    else if (rawItem.content && Array.isArray(rawItem.content) && rawItem.content.every(c => c.type)) {
      rawItem.content.forEach(typeItem => {
        if (typeItem.content && Array.isArray(typeItem.content)) {
          typeItem.content.forEach(poem => {
            allItems.push({
              id: (globalIdCounter++).toString(),
              title: poem.chapter, // 诗名作为标题
              author: poem.author || author,
              source: sourceTitle,
              chapters: [typeItem.type, ...(poem.subchapter ? [poem.subchapter] : [])].filter(Boolean),
              paragraphs: poem.paragraphs || [],
            })
          })
        }
      })
    }

    // 4. 处理结构为 content: [{ title: string, content: [] }] 的典籍 (如 古文观止, 声律启蒙)
    else if (rawItem.content && Array.isArray(rawItem.content) && rawItem.content.every(c => c.title)) {
        rawItem.content.forEach(rollItem => {
            if (rollItem.content && Array.isArray(rollItem.content)) {
                rollItem.content.forEach(chapterItem => {
                    allItems.push({
                        id: (globalIdCounter++).toString(),
                        title: chapterItem.chapter, // 篇目名作为标题
                        author: chapterItem.author || author,
                        source: sourceTitle,
                        chapters: [rollItem.title, chapterItem.chapter].filter(Boolean),
                        paragraphs: chapterItem.paragraphs || [],
                    })
                })
            } else if (rollItem.paragraphs && Array.isArray(rollItem.paragraphs)) {
                 // 处理像 "文字蒙求" 卷一中直接有 paragraphs 的情况
                 allItems.push({
                    id: (globalIdCounter++).toString(),
                    title: rollItem.title, 
                    author: author,
                    source: sourceTitle,
                    chapters: [rollItem.title].filter(Boolean),
                    paragraphs: rollItem.paragraphs || [],
                })
            }
        })
    }
    
    // 5. 处理 "文字蒙求", "幼学琼林" 等 content 内部有嵌套的
    else if (rawItem.content && Array.isArray(rawItem.content) && rawItem.content.every(c => c.content || c.paragraphs)) {
        rawItem.content.forEach(rollItem => {
            const rollTitle = rollItem.title || '无卷名'
            
            if (rollItem.content && Array.isArray(rollItem.content)) {
                rollItem.content.forEach(chapterItem => {
                    const itemTitle = chapterItem.chapter || rollTitle
                    allItems.push({
                        id: (globalIdCounter++).toString(),
                        title: itemTitle, 
                        author: chapterItem.author || author,
                        source: sourceTitle,
                        chapters: [rollTitle, itemTitle].filter(Boolean),
                        paragraphs: chapterItem.paragraphs || [],
                    })
                })
            } else if (rollItem.paragraphs && Array.isArray(rollItem.paragraphs)) {
                 // 处理像 "幼学琼林" 卷一直接有 paragraphs 的情况
                 allItems.push({
                    id: (globalIdCounter++).toString(),
                    title: rollTitle, 
                    author: author,
                    source: sourceTitle,
                    chapters: [rollTitle].filter(Boolean),
                    paragraphs: rollItem.paragraphs || [],
                })
            }
        })
    }
  })

  // 确保每个 item 都有一个唯一的 ID
  return allItems
}


// --- Component Start ---
export default function MengXue() {
  const [itemList, setItemList] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedItem, setSelectedItem] = useState(null)
  const [isSearchSticky, setIsSearchSticky] = useState(false)
  
  // 筛选状态
  const [selectedAuthor, setSelectedAuthor] = useState('全部')
  const [selectedSource, setSelectedSource] = useState('全部')
  const [showAuthorFilter, setShowAuthorFilter] = useState(false)
  const [showSourceFilter, setShowSourceFilter] = useState(false)

  const heroRef = useRef(null)

  // 文件列表
  const fileList = useMemo(() => [
    'baijiaxing.json',
    'dizigui.json',
    'guwenguanzhi.json',
    'qianjiashi.json',
    'qianziwen.json',
    'sanzijing-new.json',
    'sanzijing-traditional.json',
    'shenglvqimeng.json',
    'tangshisanbaishou.json',
    'wenzimengqiu.json',
    'youxueqionglin.json',
    'zengguangxianwen.json',
    'zhuzijiaxun.json',
  ], [])

  // 页面加载时滚动到顶部
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  // 加载数据
  useEffect(() => {
    const loadAllData = async () => {
      try {
        const promises = fileList.map(file => 
          fetch(`/data/蒙学/${file}`)
            .then(res => {
              if (!res.ok) throw new Error(`Failed to load ${file}`)
              return res.json()
            })
        )
        const rawDataList = await Promise.all(promises)
        const normalizedData = normalizeData(rawDataList)
        setItemList(normalizedData)
        setLoading(false)
      } catch (err) {
        console.error('加载失败:', err)
        setLoading(false)
      }
    }
    loadAllData()
  }, [fileList])

  // 监听滚动
  useEffect(() => {
    const handleScroll = () => {
      if (heroRef.current) {
        // 64px 是 fixed 时的 header 高度
        const heroBottom = heroRef.current.getBoundingClientRect().bottom
        setIsSearchSticky(heroBottom < 64) 
      }
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // 弹窗打开时禁止滚动/ESC 关闭
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setSelectedItem(null)
      }
    }

    if (selectedItem) {
      document.body.style.overflow = 'hidden'
      window.addEventListener('keydown', handleKeyDown)
    } else {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', handleKeyDown)
    }

    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [selectedItem])

  // --- 筛选/统计逻辑 ---
  
  // 获取所有作者 (使用 Set 保证唯一性)
  const allAuthors = useMemo(() => 
    ['全部', ...new Set(itemList.map(item => item.author).filter(Boolean))]
  , [itemList])

  // 获取所有典籍名称 (Source)
  const allSources = useMemo(() => 
    ['全部', ...new Set(itemList.map(item => item.source).filter(Boolean))]
  , [itemList])

  // 获取热门作者统计
  const getAuthorStats = useCallback(() => {
    const stats = {}
    itemList.forEach(item => {
      if (item.author) {
        stats[item.author] = (stats[item.author] || 0) + 1
      }
    })
    return Object.entries(stats)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 12) // 只取前12位
  }, [itemList])
  const authorStats = getAuthorStats()


  // 过滤逻辑
  const filteredItemList = useMemo(() => {
    return itemList.filter(item => {
      // 1. 作者筛选
      const matchAuthor = selectedAuthor === '全部' || item.author === selectedAuthor
      
      // 2. 典籍筛选 (Source)
      const matchSource = selectedSource === '全部' || item.source === selectedSource
      
      // 3. 搜索关键词
      const lowerCaseSearchTerm = searchTerm.toLowerCase()
      const matchSearch = !lowerCaseSearchTerm || 
        item.title.toLowerCase().includes(lowerCaseSearchTerm) || // 标题
        item.author?.toLowerCase().includes(lowerCaseSearchTerm) || // 作者
        item.source?.toLowerCase().includes(lowerCaseSearchTerm) || // 典籍名
        item.paragraphs.some(p => p.toLowerCase().includes(lowerCaseSearchTerm)) // 内容
        
      return matchAuthor && matchSource && matchSearch
    })
  }, [itemList, searchTerm, selectedAuthor, selectedSource])
  
  // 高亮关键词
  const highlightText = (text, keyword) => {
    if (!keyword) return text
    // 使用 'gi' 标志进行全局、不区分大小写的匹配
    const parts = text.split(new RegExp(`(${keyword})`, 'gi')) 
    return parts.map((part, index) => 
      // 只有当 part 和 keyword 大小写不敏感匹配时才高亮
      part.toLowerCase() === keyword.toLowerCase() ? ( 
        <span key={index} className="bg-amber-300/60 text-ink px-0.5 rounded font-bold">
          {part}
        </span>
      ) : part
    )
  }

  // 清除筛选
  const clearFilters = () => {
    setSearchTerm('')
    setSelectedAuthor('全部')
    setSelectedSource('全部')
  }

  if (loading) {
    return (
      <div className="min-h-screen pt-16 flex items-center justify-center bg-paper">
        <div className="text-center">
          {/* 使用一个古朴的加载动画 */}
          <div className="inline-block w-10 h-10 border-3 border-ink border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-gray-500">正在加载经典蒙学数据...</p>
        </div>
      </div>
    )
  }

  return (
    <main className="min-h-screen pt-16 bg-paper">
      
      {/* Hero Header */}
      <section 
        ref={heroRef}
        className="relative py-20 px-6 bg-gradient-to-b from-teal-950 to-gray-900 text-white overflow-hidden"
      >
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 text-7xl">📜</div>
          <div className="absolute top-20 right-20 text-5xl">✏️</div>
          <div className="absolute bottom-10 left-1/4 text-6xl">📖</div>
          <div className="absolute bottom-20 right-10 text-4xl">✒️</div>
        </div>

        <div className="relative max-w-4xl mx-auto text-center">
          <span className="inline-block text-6xl mb-6">📜</span>
          <h1 className="font-poem text-5xl md:text-6xl text-amber-300 mb-4">
            蒙学经典
          </h1>
          <p className="text-teal-200 mb-3 text-lg">
            启蒙 • 幼学 • 经史
          </p>
          <p className="text-gray-400 max-w-2xl mx-auto leading-relaxed mb-8">
            蒙学经典是中国古代用于儿童启蒙教育的优秀读物，
            内容涵盖文学、历史、道德、常识等多个方面，
            是中华传统文化的宝库。
          </p>

          {/* Stats */}
          <div className="flex items-center justify-center gap-8 text-sm">
            <div className="text-center">
              <p className="text-amber-300 font-poem text-3xl">{itemList.length}</p>
              <p className="text-gray-500">篇目</p>
            </div>
            <div className="text-center">
              <p className="text-amber-300 font-poem text-3xl">{allAuthors.length - 1}</p>
              <p className="text-gray-500">作者</p>
            </div>
            <div className="text-center">
              <p className="text-amber-300 font-poem text-3xl">{allSources.length - 1}</p>
              <p className="text-gray-500">典籍</p>
            </div>
          </div>
        </div>
      </section>

      {/* Search & Filter Bar */}
      <div 
        className={`transition-all duration-300 z-40 ${
          isSearchSticky 
            ? 'fixed top-16 left-0 right-0 bg-paper/95 backdrop-blur-xl shadow-lg' 
            : 'relative bg-transparent'
        }`}
      >
        <div className="max-w-5xl mx-auto px-6 py-4">
          
          {/* Search */}
          <div className="flex items-center gap-4 mb-4">
            <div className="flex-1 relative">
              <HiOutlineSearch className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="搜索篇目、典籍、作者、内容..."
                className="w-full pl-12 pr-10 py-3.5 bg-white rounded-xl border border-gray-200 
                          focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 outline-none transition-all duration-300
                          text-lg"
              />
              {searchTerm && (
                <button 
                  onClick={() => setSearchTerm('')}
                  className="absolute right-4 top-1/2 -translate-y-1/2 p-1.5 text-gray-400 
                            hover:text-gray-600 hover:bg-gray-100 rounded-full transition-all"
                >
                  <HiOutlineX className="w-4 h-4" />
                </button>
              )}
            </div>
            <div className="hidden sm:flex items-center gap-2 text-gray-500 whitespace-nowrap">
              <span className="text-2xl font-poem text-teal-600">{filteredItemList.length}</span>
              <span>篇</span>
            </div>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-4">
            
            {/* 典籍筛选 */}
            <div className="flex items-center gap-2">
              <MdMenuBook className="w-4 h-4 text-gray-400" />
              <span className="text-sm text-gray-500">典籍：</span>
              <div className="flex flex-wrap gap-2">
                {allSources.slice(0, 5).map(source => (
                  <button
                    key={source}
                    onClick={() => setSelectedSource(source)}
                    className={`px-3 py-1 rounded-full text-sm transition-all duration-300 ${
                      selectedSource === source
                        ? 'bg-teal-600 text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {source}
                  </button>
                ))}
                {allSources.length > 5 && (
                  <button
                    onClick={() => setShowSourceFilter(!showSourceFilter)}
                    className="px-3 py-1 rounded-full text-sm bg-gray-100 text-gray-600 hover:bg-gray-200 flex items-center gap-1"
                  >
                    更多...
                    <HiOutlineFilter className={`w-3 h-3 transition-transform ${showSourceFilter ? 'rotate-180' : ''}`} />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Extended Filters */}
          {(showAuthorFilter || showSourceFilter) && (
            <div className="mt-3 p-4 bg-gray-50 rounded-xl">
              {/* 典籍扩展筛选 */}
              {showSourceFilter && (
                <div className="mb-4">
                  <h3 className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-1">
                    <MdMenuBook className="w-4 h-4 text-teal-500" />
                    所有典籍 ({allSources.length - 1})
                  </h3>
                  <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto pr-2">
                    {allSources.map(source => (
                      <button
                        key={source}
                        onClick={() => setSelectedSource(source)}
                        className={`px-3 py-1 rounded-full text-sm transition-all duration-300 whitespace-nowrap ${
                          selectedSource === source
                            ? 'bg-teal-600 text-white'
                            : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
                        }`}
                      >
                        {source}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              
              {/* 作者扩展筛选 */}
              {showAuthorFilter && (
                <div>
                  <h3 className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-1">
                    <HiOutlineUser className="w-4 h-4 text-amber-500" />
                    所有作者 ({allAuthors.length - 1})
                  </h3>
                  <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto pr-2">
                    {allAuthors.map(author => (
                      <button
                        key={author}
                        onClick={() => setSelectedAuthor(author)}
                        className={`px-3 py-1 rounded-full text-sm transition-all duration-300 whitespace-nowrap ${
                          selectedAuthor === author
                            ? 'bg-amber-500 text-white'
                            : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
                        }`}
                      >
                        {author}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}


          {/* Author Filter Toggle */}
          <div className="mt-3">
            <button
              onClick={() => setShowAuthorFilter(!showAuthorFilter)}
              className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700"
            >
              <HiOutlineUser className="w-4 h-4" />
              <span>按作者筛选</span>
              <HiOutlineFilter className={`w-4 h-4 transition-transform ${showAuthorFilter ? 'rotate-180' : ''}`} />
            </button>
          </div>
          
          {/* Active Filters */}
          {(searchTerm || selectedAuthor !== '全部' || selectedSource !== '全部') && (
            <div className="flex items-center gap-2 mt-3 pt-3 border-t border-gray-100">
              <span className="text-sm text-gray-500">当前筛选：</span>
              {selectedAuthor !== '全部' && (
                <span className="text-xs bg-amber-100 text-amber-700 px-2 py-1 rounded-full flex items-center gap-1">
                  {selectedAuthor}
                  <button onClick={() => setSelectedAuthor('全部')}>
                    <HiOutlineX className="w-3 h-3" />
                  </button>
                </span>
              )}
              {selectedSource !== '全部' && (
                <span className="text-xs bg-teal-100 text-teal-700 px-2 py-1 rounded-full flex items-center gap-1">
                  {selectedSource}
                  <button onClick={() => setSelectedSource('全部')}>
                    <HiOutlineX className="w-3 h-3" />
                  </button>
                </span>
              )}
              {searchTerm && (
                <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full">
                  搜索：{searchTerm}
                </span>
              )}
              <button 
                onClick={clearFilters}
                className="text-xs text-gray-400 hover:text-gray-600 ml-auto"
              >
                清除全部
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Spacer */}
      {isSearchSticky && <div className="h-44"></div>} 

      {/* Content */}
      <section className="py-8 px-6">
        <div className="max-w-5xl mx-auto">
          
          {/* Popular Authors (only show when no filter) */}
          {selectedAuthor === '全部' && selectedSource === '全部' && !searchTerm && (
            <div className="mb-12">
              <h2 className="font-poem text-2xl text-ink mb-6 flex items-center gap-2">
                <HiOutlineUser className="w-5 h-5 text-amber-500" />
                名家作品 ({authorStats.length} 位)
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                {authorStats.map(([author, count]) => (
                  <button
                    key={author}
                    onClick={() => setSelectedAuthor(author)}
                    className="group p-4 bg-white rounded-xl border border-gray-200 text-left
                              hover:border-teal-300 hover:shadow-lg hover:shadow-teal-100
                              hover:-translate-y-1 transition-all duration-300"
                  >
                    <p className="font-poem text-lg text-ink group-hover:text-teal-600 transition-colors">
                      {author}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">{count} 篇</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Item List */}
          {filteredItemList.length === 0 ? (
            <div className="text-center py-24">
              <span className="text-6xl mb-6 block">📭</span>
              <p className="text-gray-500 text-lg mb-4">没有找到相关篇目</p>
              <button 
                onClick={clearFilters}
                className="text-teal-600 hover:underline text-lg"
              >
                清除筛选
              </button>
            </div>
          ) : (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-poem text-2xl text-ink flex items-center gap-2">
                  📖 篇目列表
                </h2>
                <span className="text-sm text-gray-500">{filteredItemList.length} 篇</span>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredItemList.map((item) => {
                  const [chapter1, chapter2] = item.chapters
                  
                  return (
                    <article 
                      key={item.id}
                      onClick={() => setSelectedItem(item)}
                      className="group bg-white rounded-2xl border border-gray-200 p-5
                                hover:border-teal-300 hover:shadow-xl hover:shadow-teal-100
                                hover:-translate-y-1 cursor-pointer transition-all duration-300"
                    >
                      {/* Header */}
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1 min-w-0">
                          <h3 className="font-poem text-xl text-ink group-hover:text-teal-600 transition-colors truncate">
                            {highlightText(item.title, searchTerm)}
                          </h3>
                          <div className="flex items-center gap-2 mt-1 flex-wrap">
                            {item.source && (
                              <span className="text-xs bg-teal-100 text-teal-600 px-2 py-0.5 rounded-full">
                                {highlightText(item.source, searchTerm)}
                              </span>
                            )}
                            {chapter1 && (
                              <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                                {chapter1}
                              </span>
                            )}
                          </div>
                        </div>
                        <HiOutlineBookOpen className="w-4 h-4 text-gray-300 group-hover:text-teal-500 transition-colors flex-shrink-0 ml-2" />
                      </div>

                      {/* Author */}
                      <p className="text-sm text-gray-500 mb-3">
                        {highlightText(item.author || '佚名', searchTerm)}
                      </p>

                      {/* Preview */}
                      <div className="font-poem text-gray-600 leading-relaxed">
                        <p className="line-clamp-2">
                          {highlightText(item.paragraphs.slice(0, 2).join(''), searchTerm)}
                        </p>
                      </div>

                      {/* Footer */}
                      <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between">
                        <span className="text-xs text-gray-400">
                          {item.paragraphs.length} 段
                        </span>
                        <span className="text-xs text-teal-500 opacity-0 group-hover:opacity-100 transition-opacity">
                          查看全文 →
                        </span>
                      </div>
                    </article>
                  )
                })}
              </div>
            </div>
          )}

          {/* Back to Top */}
          <div className="mt-16 text-center">
            <button 
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="inline-flex items-center gap-2 px-8 py-4 text-gray-500 
                        hover:text-teal-600 hover:bg-teal-50 rounded-full transition-all duration-300"
            >
              <HiOutlineChevronUp className="w-5 h-5" />
              返回顶部
            </button>
          </div>
        </div>
      </section>

      {/* Modal */}
      {selectedItem && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedItem(null)}
        >
          {/* Backdrop */}
          <div className="absolute inset-0 bg-ink/80 backdrop-blur-sm"></div>

          {/* Modal Content */}
          <div 
            className="relative w-full max-w-3xl max-h-[85vh] bg-paper rounded-3xl shadow-2xl 
                      overflow-hidden flex flex-col transition-all duration-300 scale-95 opacity-0 data-[open=true]:scale-100 data-[open=true]:opacity-100"
            data-open={!!selectedItem}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="relative px-8 pt-8 pb-6 bg-gradient-to-b from-teal-950 to-gray-900 text-white">
              <button 
                onClick={() => setSelectedItem(null)}
                className="absolute top-4 right-4 p-2 text-gray-400 hover:text-white 
                          hover:bg-white/10 rounded-full transition-all"
              >
                <HiOutlineX className="w-6 h-6" />
              </button>

              <div className="text-center">
                <span className="inline-block text-4xl mb-4">📜</span>
                
                <h2 className="font-poem text-3xl md:text-4xl text-amber-300 mb-3">
                  {highlightText(selectedItem.title, searchTerm)}
                </h2>
                <div className="flex items-center justify-center gap-3 flex-wrap">
                  {selectedItem.source && (
                    <span className="text-sm bg-teal-800/50 text-teal-200 px-3 py-1 rounded-full">
                      {highlightText(selectedItem.source, searchTerm)}
                    </span>
                  )}
                  {selectedItem.chapters.length > 0 && (
                    <span className="text-sm bg-gray-700/50 text-gray-300 px-3 py-1 rounded-full">
                      {selectedItem.chapters.join(' · ')}
                    </span>
                  )}
                </div>
                <p className="text-gray-400 mt-3">
                  〔作者〕{selectedItem.author || '佚名'}
                </p>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-8 py-10">
              <div className="max-w-xl mx-auto">
                {/* Content */}
                <div className="font-poem text-xl md:text-2xl text-ink leading-loose text-justify space-y-4">
                  {selectedItem.paragraphs.map((line, i) => (
                    <p key={i} className="tracking-wider text-center">
                      {highlightText(line, searchTerm)}
                    </p>
                  ))}
                </div>

                {/* Divider */}
                <div className="my-10 flex items-center gap-4">
                  <div className="flex-1 h-px bg-gray-200"></div>
                  <span className="text-gray-400">📖</span>
                  <div className="flex-1 h-px bg-gray-200"></div>
                </div>

                {/* Info (Simplified) */}
                <div className="bg-gray-50 rounded-xl p-6">
                  <h4 className="text-sm font-medium text-gray-500 mb-3">📘 典籍概述</h4>
                  <p className="text-gray-600 leading-relaxed text-sm">
                    本篇目收录于《{selectedItem.source}》中，是中国古代重要的启蒙或学习材料。
                    它以其简洁、精炼、易于传颂的特点，对后世教育产生了深远影响。
                  </p>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="px-8 py-6 border-t border-gray-200 bg-gray-50">
              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-500 flex items-center gap-2">
                  <HiOutlineUser className="w-4 h-4 text-amber-500" />
                  <span>{selectedItem.author || '佚名'}</span>
                  <span className="text-gray-300">·</span>
                  <span>共 {selectedItem.paragraphs.length} 段</span>
                </div>
                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => setSelectedItem(null)}
                    className="px-6 py-2.5 text-gray-600 hover:text-ink hover:bg-gray-200 
                              rounded-full transition-all"
                  >
                    关闭
                  </button>
                  <button className="px-6 py-2.5 bg-teal-600 text-white rounded-full 
                                     hover:bg-teal-700 transition-all">
                    学习
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}