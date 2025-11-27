import { useState, useEffect, useRef } from 'react'
import { 
  HiOutlineSearch, 
  HiOutlineX,
  HiOutlineBookOpen,
  HiOutlineChevronUp,
  HiOutlineFilter,
  HiOutlineUser,
  HiOutlineAnnotation
} from 'react-icons/hi'

export default function ShuiMoTangShi() {
  const [poems, setPoems] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedPoem, setSelectedPoem] = useState(null)
  const [isSearchSticky, setIsSearchSticky] = useState(false)
  const [selectedAuthor, setSelectedAuthor] = useState('全部')
  const [showAuthorFilter, setShowAuthorFilter] = useState(false)
  
  const heroRef = useRef(null)

  // 页面加载时滚动到顶部
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  // 加载数据
  useEffect(() => {
    fetch('/data/水墨唐诗/shuimotangshi.json')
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

  // 获取所有作者
  const authors = ['全部', ...new Set(poems.map(p => p.author).filter(Boolean))]

  // 获取热门作者统计
  const getAuthorStats = () => {
    const stats = {}
    poems.forEach(p => {
      if (p.author) {
        stats[p.author] = (stats[p.author] || 0) + 1
      }
    })
    return Object.entries(stats)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 15)
  }
  const authorStats = getAuthorStats()

  // 过滤
  const filteredPoems = poems.filter(poem => {
    const matchAuthor = selectedAuthor === '全部' || poem.author === selectedAuthor
    const matchSearch = !searchTerm || 
      poem.title.includes(searchTerm) || 
      poem.author?.includes(searchTerm) ||
      poem.paragraphs.some(p => p.includes(searchTerm)) ||
      poem.prologue?.includes(searchTerm)
    return matchAuthor && matchSearch
  })

  // 高亮关键词
  const highlightText = (text, keyword) => {
    if (!keyword || !text) return text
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
    setSelectedAuthor('全部')
  }

  // 判断是否有注解
  const hasPrologue = (poem) => poem.prologue && poem.prologue.trim().length > 0

  if (loading) {
    return (
      <div className="min-h-screen pt-16 flex items-center justify-center bg-paper">
        <div className="text-center">
          <div className="inline-block w-10 h-10 border-3 border-gold border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-gray-500">正在加载水墨唐诗...</p>
        </div>
      </div>
    )
  }

  return (
    <main className="min-h-screen pt-16 bg-paper">
      {/* Hero Header - 水墨风格 */}
      <section 
        ref={heroRef}
        className="relative py-20 px-6 bg-gradient-to-b from-slate-900 via-slate-800 to-gray-900 text-white overflow-hidden"
      >
        {/* 水墨背景效果 */}
        <div className="absolute inset-0">
          {/* 墨点效果 */}
          <div className="absolute top-10 left-10 w-32 h-32 bg-white/5 rounded-full blur-3xl"></div>
          <div className="absolute top-40 right-20 w-48 h-48 bg-white/3 rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 left-1/4 w-40 h-40 bg-white/5 rounded-full blur-3xl"></div>
          
          {/* 装饰元素 */}
          <div className="absolute top-16 right-16 text-6xl opacity-10">🎨</div>
          <div className="absolute bottom-16 left-16 text-5xl opacity-10">🖌️</div>
          <div className="absolute top-1/2 right-1/4 text-4xl opacity-10">🏔️</div>
        </div>

        <div className="relative max-w-4xl mx-auto text-center">
          <div className="inline-block mb-6">
            <span className="text-6xl">🖼️</span>
          </div>
          <h1 className="font-poem text-5xl md:text-6xl text-white mb-4 tracking-wider">
            水墨唐诗
          </h1>
          <p className="text-slate-300 mb-3 text-lg">
            唐代 · 诗中有画
          </p>
          <p className="text-slate-400 max-w-2xl mx-auto leading-relaxed mb-8">
            唐诗如水墨画卷，意境深远，韵味悠长。
            每一首诗都是一幅画，每一幅画都是一首诗。
            配以精妙注解，带您领略唐诗之美。
          </p>

          {/* Stats */}
          <div className="flex items-center justify-center gap-8 text-sm">
            <div className="text-center">
              <p className="text-gold font-poem text-3xl">{poems.length}</p>
              <p className="text-slate-500">诗作</p>
            </div>
            <div className="text-center">
              <p className="text-gold font-poem text-3xl">{authors.length - 1}</p>
              <p className="text-slate-500">诗人</p>
            </div>
            <div className="text-center">
              <p className="text-gold font-poem text-3xl">{poems.filter(hasPrologue).length}</p>
              <p className="text-slate-500">含注解</p>
            </div>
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
        <div className="max-w-5xl mx-auto px-6 py-4">
          {/* Search */}
          <div className="flex items-center gap-4 mb-4">
            <div className="flex-1 relative">
              <HiOutlineSearch className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="搜索诗名、诗人、内容或注解..."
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
              <span>首</span>
            </div>
          </div>

          {/* Author Filter Toggle */}
          <div>
            <button
              onClick={() => setShowAuthorFilter(!showAuthorFilter)}
              className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700"
            >
              <HiOutlineUser className="w-4 h-4" />
              <span>按诗人筛选</span>
              <HiOutlineFilter className={`w-4 h-4 transition-transform ${showAuthorFilter ? 'rotate-180' : ''}`} />
            </button>
            
            {showAuthorFilter && (
              <div className="flex flex-wrap gap-2 mt-3 p-4 bg-gray-50 rounded-xl">
                {authors.map(author => (
                  <button
                    key={author}
                    onClick={() => setSelectedAuthor(author)}
                    className={`px-3 py-1.5 rounded-full text-sm transition-all duration-300 ${
                      selectedAuthor === author
                        ? 'bg-slate-800 text-white'
                        : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
                    }`}
                  >
                    {author}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Active Filters */}
          {(searchTerm || selectedAuthor !== '全部') && (
            <div className="flex items-center gap-2 mt-3 pt-3 border-t border-gray-100">
              <span className="text-sm text-gray-500">当前筛选：</span>
              {selectedAuthor !== '全部' && (
                <span className="text-xs bg-slate-100 text-slate-700 px-2 py-1 rounded-full flex items-center gap-1">
                  {selectedAuthor}
                  <button onClick={() => setSelectedAuthor('全部')}>
                    <HiOutlineX className="w-3 h-3" />
                  </button>
                </span>
              )}
              {searchTerm && (
                <span className="text-xs bg-gold/10 text-gold px-2 py-1 rounded-full">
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
      {isSearchSticky && <div className="h-32"></div>}

      {/* Content */}
      <section className="py-8 px-6">
        <div className="max-w-5xl mx-auto">
          {/* Popular Authors */}
          {selectedAuthor === '全部' && !searchTerm && (
            <div className="mb-12">
              <h2 className="font-poem text-2xl text-ink mb-6 flex items-center gap-2">
                <HiOutlineUser className="w-5 h-5 text-gold" />
                名家诗作
              </h2>
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3">
                {authorStats.map(([author, count]) => (
                  <button
                    key={author}
                    onClick={() => setSelectedAuthor(author)}
                    className="group p-4 bg-white rounded-xl border border-gray-200 text-center
                             hover:border-slate-300 hover:shadow-lg hover:shadow-slate-100
                             hover:-translate-y-1 transition-all duration-300"
                  >
                    <p className="font-poem text-lg text-ink group-hover:text-slate-700 transition-colors">
                      {author}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">{count} 首</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Poems List */}
          {filteredPoems.length === 0 ? (
            <div className="text-center py-24">
              <span className="text-6xl mb-6 block">📭</span>
              <p className="text-gray-500 text-lg mb-4">没有找到相关诗作</p>
              <button 
                onClick={clearFilters}
                className="text-gold hover:underline text-lg"
              >
                清除筛选
              </button>
            </div>
          ) : (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-poem text-2xl text-ink flex items-center gap-2">
                  🖼️ 诗作列表
                </h2>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredPoems.map((poem, index) => (
                  <article 
                    key={index}
                    onClick={() => setSelectedPoem(poem)}
                    className="group bg-white rounded-2xl border border-gray-200 overflow-hidden
                             hover:border-slate-300 hover:shadow-xl hover:shadow-slate-100
                             cursor-pointer transition-all duration-300"
                  >
                    {/* 顶部装饰条 - 水墨风格渐变 */}
                    <div className="h-1 bg-gradient-to-r from-slate-300 via-slate-500 to-slate-300"></div>
                    
                    <div className="p-6">
                      {/* Header */}
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h3 className="font-poem text-2xl text-ink group-hover:text-slate-700 transition-colors">
                            {highlightText(poem.title, searchTerm)}
                          </h3>
                          <p className="text-sm text-gray-500 mt-1 flex items-center gap-2">
                            <HiOutlineUser className="w-3 h-3" />
                            {highlightText(poem.author, searchTerm)}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          {hasPrologue(poem) && (
                            <span className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded-full flex items-center gap-1">
                              <HiOutlineAnnotation className="w-3 h-3" />
                              有注解
                            </span>
                          )}
                          <HiOutlineBookOpen className="w-5 h-5 text-gray-300 group-hover:text-slate-500 transition-colors" />
                        </div>
                      </div>

                      {/* 诗文预览 */}
                      <div className="font-poem text-xl text-gray-700 leading-loose mb-4">
                        {poem.paragraphs.slice(0, 2).map((line, i) => (
                          <p key={i}>{highlightText(line, searchTerm)}</p>
                        ))}
                        {poem.paragraphs.length > 2 && (
                          <p className="text-gray-400">......</p>
                        )}
                      </div>

                      {/* 注解预览 */}
                      {hasPrologue(poem) && (
                        <div className="mt-4 pt-4 border-t border-gray-100">
                          <p className="text-sm text-gray-500 line-clamp-2">
                            💡 {highlightText(poem.prologue, searchTerm)}
                          </p>
                        </div>
                      )}

                      {/* Footer */}
                      <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between">
                        <span className="text-xs text-gray-400">
                          {poem.paragraphs.length} 句
                        </span>
                        <span className="text-xs text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity">
                          点击阅读 →
                        </span>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}

          {/* Back to Top */}
          <div className="mt-16 text-center">
            <button 
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="inline-flex items-center gap-2 px-8 py-4 text-gray-500 
                       hover:text-slate-700 hover:bg-slate-50 rounded-full transition-all duration-300"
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
          {/* Backdrop - 水墨风格 */}
          <div className="absolute inset-0 bg-slate-900/85 backdrop-blur-sm"></div>

          {/* Modal Content */}
          <div 
            className="relative w-full max-w-3xl max-h-[85vh] bg-paper rounded-3xl shadow-2xl 
                     overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header - 水墨渐变 */}
            <div className="relative px-8 pt-8 pb-6 bg-gradient-to-b from-slate-800 via-slate-700 to-slate-800 text-white">
              <button 
                onClick={() => setSelectedPoem(null)}
                className="absolute top-4 right-4 p-2 text-gray-400 hover:text-white 
                         hover:bg-white/10 rounded-full transition-all"
              >
                <HiOutlineX className="w-6 h-6" />
              </button>

              {/* 水墨装饰 */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>

              <div className="text-center">
                <span className="inline-block text-4xl mb-4">🖼️</span>
                <h2 className="font-poem text-4xl md:text-5xl text-white mb-3 tracking-wider">
                  {selectedPoem.title}
                </h2>
                <p className="text-slate-300 flex items-center justify-center gap-2">
                  <HiOutlineUser className="w-4 h-4" />
                  〔唐〕{selectedPoem.author}
                </p>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-8 py-10">
              <div className="max-w-xl mx-auto">
                {/* 诗文内容 */}
                <div className="font-poem text-2xl md:text-3xl text-ink leading-loose text-center space-y-3">
                  {selectedPoem.paragraphs.map((line, i) => (
                    <p key={i} className="tracking-wider">
                      {highlightText(line, searchTerm)}
                    </p>
                  ))}
                </div>

                {/* 注解 */}
                {hasPrologue(selectedPoem) && (
                  <>
                    <div className="my-10 flex items-center gap-4">
                      <div className="flex-1 h-px bg-gradient-to-r from-transparent via-slate-300 to-transparent"></div>
                      <span className="text-slate-400">📖</span>
                      <div className="flex-1 h-px bg-gradient-to-r from-transparent via-slate-300 to-transparent"></div>
                    </div>

                    <div className="bg-gradient-to-br from-slate-50 to-gray-50 rounded-xl p-6 border border-slate-100">
                      <h4 className="text-sm font-medium text-slate-600 mb-4 flex items-center gap-2">
                        <HiOutlineAnnotation className="w-4 h-4 text-gold" />
                        诗文赏析
                      </h4>
                      <p className="text-gray-700 leading-relaxed text-lg">
                        {highlightText(selectedPoem.prologue, searchTerm)}
                      </p>
                    </div>
                  </>
                )}

                {/* 诗作信息 */}
                <div className="mt-8 p-4 bg-slate-50 rounded-xl">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-400">作者</span>
                      <p className="text-ink font-poem text-lg mt-1">{selectedPoem.author}</p>
                    </div>
                    <div>
                      <span className="text-gray-400">朝代</span>
                      <p className="text-ink font-poem text-lg mt-1">唐代</p>
                    </div>
                    <div>
                      <span className="text-gray-400">体裁</span>
                      <p className="text-ink font-poem text-lg mt-1">
                        {selectedPoem.paragraphs.length <= 4 ? '绝句' : '律诗'}
                      </p>
                    </div>
                    <div>
                      <span className="text-gray-400">句数</span>
                      <p className="text-ink font-poem text-lg mt-1">{selectedPoem.paragraphs.length} 句</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="px-8 py-6 border-t border-gray-200 bg-gray-50">
              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-500 flex items-center gap-2">
                  <span className="text-slate-600">{selectedPoem.author}</span>
                  <span className="text-gray-300">·</span>
                  <span>《{selectedPoem.title}》</span>
                </div>
                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => setSelectedPoem(null)}
                    className="px-6 py-2.5 text-gray-600 hover:text-ink hover:bg-gray-200 
                             rounded-full transition-all"
                  >
                    关闭
                  </button>
                  <button className="px-6 py-2.5 bg-slate-800 text-white rounded-full 
                                   hover:bg-slate-700 transition-all">
                    收藏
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