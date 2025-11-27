import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { 
  HiOutlineSearch, 
  HiOutlineX,
  HiOutlineBookOpen,
  HiOutlineChevronUp,
  HiOutlineFilter,
  HiOutlineChevronDown
} from 'react-icons/hi'

export default function ShiJing() {
  const [poems, setPoems] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedPoem, setSelectedPoem] = useState(null)
  const [isSearchSticky, setIsSearchSticky] = useState(false)
  const [selectedChapter, setSelectedChapter] = useState('全部')
  const [selectedSection, setSelectedSection] = useState('全部')
  const [showSectionFilter, setShowSectionFilter] = useState(false)
  
  const heroRef = useRef(null)

  // 页面加载时滚动到顶部
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  // 加载数据
  useEffect(() => {
    fetch('/data/诗经/shijing.json')
      .then(res => res.json())
      .then(data => {
        setPoems(data)
        setLoading(false)
      })
      .catch(err => {
        console.error('加载失败:', err)
        setLoading(false)
      })
  }, [])

  // 监听滚动
  useEffect(() => {
    const handleScroll = () => {
      if (heroRef.current) {
        const heroBottom = heroRef.current.getBoundingClientRect().bottom
        setIsSearchSticky(heroBottom < 64)
      }
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // 弹窗打开时禁止滚动
  useEffect(() => {
    if (selectedPoem) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [selectedPoem])

  // ESC 关闭弹窗
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setSelectedPoem(null)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  // 切换大类时重置小类
  useEffect(() => {
    setSelectedSection('全部')
  }, [selectedChapter])

  // 获取所有大类（风、雅、颂）
  const chapters = ['全部', ...new Set(poems.map(p => p.chapter))]

  // 获取当前大类下的小类
  const getSectionsForChapter = () => {
    if (selectedChapter === '全部') {
      return ['全部', ...new Set(poems.map(p => p.section))]
    }
    return ['全部', ...new Set(poems.filter(p => p.chapter === selectedChapter).map(p => p.section))]
  }
  const sections = getSectionsForChapter()

  // 过滤诗词
  const filteredPoems = poems.filter(poem => {
    const matchChapter = selectedChapter === '全部' || poem.chapter === selectedChapter
    const matchSection = selectedSection === '全部' || poem.section === selectedSection
    const matchSearch = !searchTerm || 
      poem.title.includes(searchTerm) || 
      poem.content.some(line => line.includes(searchTerm))
    return matchChapter && matchSection && matchSearch
  })

  // 按小类分组
  const groupedPoems = filteredPoems.reduce((acc, poem) => {
    const key = `${poem.chapter} · ${poem.section}`
    if (!acc[key]) {
      acc[key] = []
    }
    acc[key].push(poem)
    return acc
  }, {})

  // 高亮关键词
  const highlightText = (text, keyword) => {
    if (!keyword) return text
    const parts = text.split(new RegExp(`(${keyword})`, 'gi'))
    return parts.map((part, index) => 
      part === keyword ? (
        <span key={index} className="bg-gold/30 text-gold px-0.5 rounded">
          {part}
        </span>
      ) : part
    )
  }

  // 清除筛选
  const clearFilters = () => {
    setSearchTerm('')
    setSelectedChapter('全部')
    setSelectedSection('全部')
  }

  // 获取大类对应的 emoji
  const getChapterEmoji = (chapter) => {
    const emojiMap = {
      '国风': '🍃',
      '小雅': '🎵',
      '大雅': '🎶',
      '颂': '🏛️'
    }
    return emojiMap[chapter] || '📖'
  }

  // 获取统计信息
  const getStats = () => {
    const chapterCounts = poems.reduce((acc, poem) => {
      acc[poem.chapter] = (acc[poem.chapter] || 0) + 1
      return acc
    }, {})
    return chapterCounts
  }
  const stats = getStats()

  if (loading) {
    return (
      <div className="min-h-screen pt-16 flex items-center justify-center bg-paper">
        <div className="text-center">
          <div className="inline-block w-10 h-10 border-3 border-gold border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-gray-500">正在加载诗经...</p>
        </div>
      </div>
    )
  }

  return (
    <>
      <Helmet>
        <title>诗经全文 - 中国最早的诗歌总集 | 中华诗词库</title>
        <meta name="description" content="收录《诗经》全部305篇作品，分为风、雅、颂三部分，是中国最早的诗歌总集和重要的文化遗产，包含古代民族文学的精华。" />
        <meta name="keywords" content="诗经,风雅颂,古诗词,民族文学,古代诗歌" />
        <link rel="canonical" href="https://chinese-poetry.zyhorg.cn/shijing" />
      </Helmet>

      <main className="min-h-screen pt-16 bg-paper">
      {/* Hero Header */}
      <section 
        ref={heroRef}
        className="relative py-20 px-6 bg-gradient-to-b from-emerald-950 to-gray-900 text-white overflow-hidden"
      >
        {/* Background Pattern - 竹叶 */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 text-8xl">🎋</div>
          <div className="absolute top-20 right-20 text-6xl">🌿</div>
          <div className="absolute bottom-10 left-1/4 text-7xl">🍃</div>
          <div className="absolute bottom-20 right-10 text-5xl">🌾</div>
        </div>

        <div className="relative max-w-4xl mx-auto text-center">
          <span className="inline-block text-6xl mb-6">📖</span>
          <h1 className="font-poem text-5xl md:text-6xl text-gold mb-4">
            诗经
          </h1>
          <p className="text-emerald-200 mb-3 text-lg">
            西周初年至春秋中叶
          </p>
          <p className="text-gray-400 max-w-2xl mx-auto leading-relaxed mb-8">
            《诗经》是中国最早的诗歌总集，收录了西周初年至春秋中叶约五百年间的诗歌，
            共311篇。分为《风》《雅》《颂》三部分，是中国诗歌现实主义传统的源头。
          </p>

          {/* Stats */}
          <div className="flex items-center justify-center gap-8 text-sm">
            {Object.entries(stats).map(([chapter, count]) => (
              <div key={chapter} className="text-center">
                <span className="text-2xl">{getChapterEmoji(chapter)}</span>
                <p className="text-gold font-poem text-xl mt-1">{chapter}</p>
                <p className="text-gray-500">{count} 篇</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Search & Filter Bar */}
      <div 
        className={`transition-all duration-300 z-40 ${
          isSearchSticky 
            ? 'fixed top-16 left-0 right-0 bg-paper/95 backdrop-blur-xl shadow-md' 
            : 'relative bg-transparent'
        }`}
      >
        <div className="max-w-4xl mx-auto px-6 py-4">
          {/* Search */}
          <div className="flex items-center gap-4 mb-4">
            <div className="flex-1 relative">
              <HiOutlineSearch className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="搜索诗名或内容..."
                className="w-full pl-12 pr-10 py-3.5 bg-white rounded-xl border border-gray-200 
                         focus:border-gold focus:ring-2 focus:ring-gold/20 outline-none transition-all duration-300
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
              <span className="text-2xl font-poem text-gold">{filteredPoems.length}</span>
              <span>篇</span>
            </div>
          </div>

          {/* Chapter Filter (风雅颂) */}
          <div className="flex items-center gap-2 mb-3">
            <HiOutlineFilter className="w-4 h-4 text-gray-400 flex-shrink-0" />
            <span className="text-sm text-gray-500 mr-2">分类：</span>
            {chapters.map(chapter => (
              <button
                key={chapter}
                onClick={() => setSelectedChapter(chapter)}
                className={`px-4 py-1.5 rounded-full text-sm whitespace-nowrap transition-all duration-300 ${
                  selectedChapter === chapter
                    ? 'bg-gold text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {chapter !== '全部' && getChapterEmoji(chapter)} {chapter}
              </button>
            ))}
          </div>

          {/* Section Filter (具体篇目) */}
          {sections.length > 2 && (
            <div>
              <button
                onClick={() => setShowSectionFilter(!showSectionFilter)}
                className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 mb-2"
              >
                <span>细分：</span>
                <HiOutlineChevronDown className={`w-4 h-4 transition-transform ${showSectionFilter ? 'rotate-180' : ''}`} />
              </button>
              
              {showSectionFilter && (
                <div className="flex flex-wrap items-center gap-2 pb-2">
                  {sections.map(section => (
                    <button
                      key={section}
                      onClick={() => setSelectedSection(section)}
                      className={`px-3 py-1 rounded-full text-xs whitespace-nowrap transition-all duration-300 ${
                        selectedSection === section
                          ? 'bg-emerald-600 text-white'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {section}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Active Filters */}
          {(searchTerm || selectedChapter !== '全部' || selectedSection !== '全部') && (
            <div className="flex items-center gap-2 mt-3 pt-3 border-t border-gray-100">
              <span className="text-sm text-gray-500">当前筛选：</span>
              {selectedChapter !== '全部' && (
                <span className="text-xs bg-gold/10 text-gold px-2 py-1 rounded-full">
                  {selectedChapter}
                </span>
              )}
              {selectedSection !== '全部' && (
                <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-1 rounded-full">
                  {selectedSection}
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
      {isSearchSticky && <div className="h-40"></div>}

      {/* Content */}
      <section className="py-8 px-6">
        <div className="max-w-4xl mx-auto">
          {filteredPoems.length === 0 ? (
            <div className="text-center py-24">
              <span className="text-6xl mb-6 block">📭</span>
              <p className="text-gray-500 text-lg mb-4">没有找到相关诗篇</p>
              <button 
                onClick={clearFilters}
                className="text-gold hover:underline text-lg"
              >
                清除筛选
              </button>
            </div>
          ) : (
            <div className="space-y-12">
              {Object.entries(groupedPoems).map(([group, groupPoems]) => (
                <div key={group}>
                  {/* Group Title */}
                  <div className="flex items-center gap-4 mb-6">
                    <h2 className="font-poem text-xl text-ink flex items-center gap-2">
                      <span>{getChapterEmoji(group.split(' · ')[0])}</span>
                      {group}
                    </h2>
                    <div className="flex-1 h-px bg-gray-200"></div>
                    <span className="text-sm text-gray-400">{groupPoems.length} 篇</span>
                  </div>

                  {/* Poems Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {groupPoems.map((poem, index) => (
                      <article 
                        key={index}
                        onClick={() => setSelectedPoem(poem)}
                        className="group bg-white rounded-2xl border border-gray-200 p-5
                                 hover:border-gold/50 hover:shadow-xl hover:shadow-gold/10
                                 hover:-translate-y-1 cursor-pointer transition-all duration-300"
                      >
                        {/* Title */}
                        <div className="flex items-center gap-2 mb-3">
                          <HiOutlineBookOpen className="w-4 h-4 text-gold flex-shrink-0" />
                          <h3 className="font-poem text-xl text-ink group-hover:text-gold transition-colors">
                            {highlightText(poem.title, searchTerm)}
                          </h3>
                        </div>

                        {/* Preview */}
                        <div className="font-poem text-gray-600 leading-relaxed">
                          <p className="line-clamp-2">
                            {highlightText(poem.content[0], searchTerm)}
                          </p>
                        </div>

                        {/* Footer */}
                        <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between">
                          <span className="text-xs text-gray-400">
                            {poem.content.length} 章
                          </span>
                          <span className="text-xs text-gold opacity-0 group-hover:opacity-100 transition-opacity">
                            查看 →
                          </span>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Back to Top */}
          <div className="mt-16 text-center">
            <button 
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="inline-flex items-center gap-2 px-8 py-4 text-gray-500 
                       hover:text-gold hover:bg-gold/5 rounded-full transition-all duration-300"
            >
              <HiOutlineChevronUp className="w-5 h-5" />
              返回顶部
            </button>
          </div>
        </div>
      </section>

      {/* Modal */}
      {selectedPoem && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedPoem(null)}
        >
          {/* Backdrop */}
          <div className="absolute inset-0 bg-ink/80 backdrop-blur-sm"></div>

          {/* Modal Content */}
          <div 
            className="relative w-full max-w-3xl max-h-[85vh] bg-paper rounded-3xl shadow-2xl 
                     overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="relative px-8 pt-8 pb-6 bg-gradient-to-b from-emerald-950 to-gray-900 text-white">
              <button 
                onClick={() => setSelectedPoem(null)}
                className="absolute top-4 right-4 p-2 text-gray-400 hover:text-white 
                         hover:bg-white/10 rounded-full transition-all"
              >
                <HiOutlineX className="w-6 h-6" />
              </button>

              <div className="text-center">
                <div className="flex items-center justify-center gap-2 mb-4">
                  <span className="text-3xl">{getChapterEmoji(selectedPoem.chapter)}</span>
                </div>
                <h2 className="font-poem text-4xl md:text-5xl text-gold mb-3">
                  {selectedPoem.title}
                </h2>
                <p className="text-gray-400">
                  《{selectedPoem.chapter} · {selectedPoem.section}》
                </p>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-8 py-10">
              <div className="max-w-2xl mx-auto">
                <div className="space-y-8">
                  {selectedPoem.content.map((stanza, i) => (
                    <div key={i} className="text-center">
                      {/* 章节标记 */}
                      <div className="inline-flex items-center gap-2 mb-4">
                        <div className="w-8 h-px bg-gray-300"></div>
                        <span className="text-sm text-gray-400">第 {i + 1} 章</span>
                        <div className="w-8 h-px bg-gray-300"></div>
                      </div>
                      
                      {/* 诗句 - 按句号或逗号分行 */}
                      <div className="font-poem text-2xl md:text-3xl text-ink leading-loose space-y-2">
                        {stanza.split(/[。，]/).filter(s => s.trim()).map((line, j) => (
                          <p key={j} className="tracking-wider">
                            {highlightText(line.trim(), searchTerm)}
                            {j < stanza.split(/[。，]/).filter(s => s.trim()).length - 1 ? '，' : '。'}
                          </p>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Divider */}
                <div className="my-10 flex items-center gap-4">
                  <div className="flex-1 h-px bg-gray-200"></div>
                  <span className="text-gray-400">🌿</span>
                  <div className="flex-1 h-px bg-gray-200"></div>
                </div>

                {/* Info */}
                <div className="bg-gray-50 rounded-xl p-6">
                  <h4 className="text-sm font-medium text-gray-500 mb-3">📚 关于此诗</h4>
                  <div className="text-gray-600 leading-relaxed space-y-2">
                    <p>
                      <span className="text-gray-400">分类：</span>
                      <span className="text-gold">{selectedPoem.chapter}</span> · {selectedPoem.section}
                    </p>
                    <p>
                      <span className="text-gray-400">章数：</span>
                      {selectedPoem.content.length} 章
                    </p>
                    <p className="text-sm text-gray-500 mt-4">
                      {selectedPoem.chapter === '国风' && '《国风》是《诗经》中的民歌，共160篇，反映了劳动人民的生活和思想感情。'}
                      {selectedPoem.chapter === '小雅' && '《小雅》多为贵族宴饮的乐歌，也有反映民间生活的作品。'}
                      {selectedPoem.chapter === '大雅' && '《大雅》多为朝会宴享的乐歌，歌颂祖先功德。'}
                      {selectedPoem.chapter === '颂' && '《颂》是宗庙祭祀的乐歌，分为周颂、鲁颂、商颂。'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="px-8 py-6 border-t border-gray-200 bg-gray-50">
              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-500 flex items-center gap-2">
                  <span>{getChapterEmoji(selectedPoem.chapter)}</span>
                  <span className="text-gold">{selectedPoem.chapter}</span>
                  <span>·</span>
                  <span>{selectedPoem.section}</span>
                </div>
                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => setSelectedPoem(null)}
                    className="px-6 py-2.5 text-gray-600 hover:text-ink hover:bg-gray-200 
                             rounded-full transition-all"
                  >
                    关闭
                  </button>
                  <button className="px-6 py-2.5 bg-ink text-white rounded-full 
                                   hover:bg-gray-800 transition-all">
                    收藏
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      </main>
    </>
  )
}