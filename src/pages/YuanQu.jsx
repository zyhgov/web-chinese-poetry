import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { 
  HiOutlineSearch, 
  HiOutlineX,
  HiOutlineBookOpen,
  HiOutlineChevronUp,
  HiOutlineFilter,
  HiOutlineUser,
  HiOutlineMusicNote
} from 'react-icons/hi'

export default function YuanQu() {
  const [quList, setQuList] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedQu, setSelectedQu] = useState(null)
  const [isSearchSticky, setIsSearchSticky] = useState(false)
  const [selectedAuthor, setSelectedAuthor] = useState('全部')
  const [selectedPai, setSelectedPai] = useState('全部')
  const [showAuthorFilter, setShowAuthorFilter] = useState(false)
  
  const heroRef = useRef(null)

  // 页面加载时滚动到顶部
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  // 加载数据
  useEffect(() => {
    fetch('/data/元曲/yuanqu.json')
      .then(res => res.json())
      .then(data => {
        setQuList(data)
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
    if (selectedQu) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [selectedQu])

  // ESC 关闭弹窗
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setSelectedQu(null)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  // 解析曲牌和宫调
  const parseTitleInfo = (title) => {
    // 格式如: "诈妮子调风月・仙吕/点绛唇"
    const parts = title.split('・')
    const quMing = parts[0] || title
    let gongDiao = ''
    let quPai = ''
    
    if (parts[1]) {
      const subParts = parts[1].split('/')
      gongDiao = subParts[0] || ''
      quPai = subParts[1] || ''
    }
    
    return { quMing, gongDiao, quPai }
  }

  // 获取所有作者
  const authors = ['全部', ...new Set(quList.map(q => q.author).filter(Boolean))]

  // 获取所有曲牌（宫调）
  const getPaiList = () => {
    const pais = new Set()
    quList.forEach(q => {
      const { gongDiao } = parseTitleInfo(q.title)
      if (gongDiao) pais.add(gongDiao)
    })
    return ['全部', ...Array.from(pais)]
  }
  const paiList = getPaiList()

  // 获取热门作者统计
  const getAuthorStats = () => {
    const stats = {}
    quList.forEach(q => {
      if (q.author) {
        stats[q.author] = (stats[q.author] || 0) + 1
      }
    })
    return Object.entries(stats)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 12)
  }
  const authorStats = getAuthorStats()

  // 过滤
  const filteredQuList = quList.filter(qu => {
    const { gongDiao } = parseTitleInfo(qu.title)
    const matchAuthor = selectedAuthor === '全部' || qu.author === selectedAuthor
    const matchPai = selectedPai === '全部' || gongDiao === selectedPai
    const matchSearch = !searchTerm || 
      qu.title.includes(searchTerm) || 
      qu.author?.includes(searchTerm) ||
      qu.paragraphs.some(p => p.includes(searchTerm))
    return matchAuthor && matchPai && matchSearch
  })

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
    setSelectedAuthor('全部')
    setSelectedPai('全部')
  }

  if (loading) {
    return (
      <div className="min-h-screen pt-16 flex items-center justify-center bg-paper">
        <div className="text-center">
          <div className="inline-block w-10 h-10 border-3 border-gold border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-gray-500">正在加载元曲...</p>
        </div>
      </div>
    )
  }

  return (
    <>
      <Helmet>
        <title>元曲大全 - 元代散曲杂剧 | 中华诗词库</title>
        <meta name="description" content="收录元代散曲和杂剧，涵盖关汉卿、马致远等名家的作品，是中国戏曲艺术的重要组成部分，包含音乐、戏曲等多种表演形式。" />
        <meta name="keywords" content="元曲,关汉卿,马致远,杂剧,散曲,戏曲,古诗词" />
        <link rel="canonical" href="https://chinese-poetry.zyhorg.cn/yuanqu" />
      </Helmet>

      <main className="min-h-screen pt-16 bg-paper">
      {/* Hero Header */}
      <section 
        ref={heroRef}
        className="relative py-20 px-6 bg-gradient-to-b from-purple-950 to-gray-900 text-white overflow-hidden"
      >
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 text-7xl">🎭</div>
          <div className="absolute top-20 right-20 text-5xl">🎪</div>
          <div className="absolute bottom-10 left-1/4 text-6xl">🎶</div>
          <div className="absolute bottom-20 right-10 text-4xl">🏮</div>
        </div>

        <div className="relative max-w-4xl mx-auto text-center">
          <span className="inline-block text-6xl mb-6">🎭</span>
          <h1 className="font-poem text-5xl md:text-6xl text-gold mb-4">
            元曲
          </h1>
          <p className="text-purple-200 mb-3 text-lg">
            元代 · 散曲杂剧
          </p>
          <p className="text-gray-400 max-w-2xl mx-auto leading-relaxed mb-8">
            元曲是盛行于元代的一种文艺形式，包括杂剧和散曲。
            元曲与唐诗、宋词并称，是中国文学史上的三座高峰。
            关汉卿、马致远、郑光祖、白朴并称"元曲四大家"。
          </p>

          {/* Stats */}
          <div className="flex items-center justify-center gap-8 text-sm">
            <div className="text-center">
              <p className="text-gold font-poem text-3xl">{quList.length}</p>
              <p className="text-gray-500">曲作</p>
            </div>
            <div className="text-center">
              <p className="text-gold font-poem text-3xl">{authors.length - 1}</p>
              <p className="text-gray-500">曲家</p>
            </div>
            <div className="text-center">
              <p className="text-gold font-poem text-3xl">{paiList.length - 1}</p>
              <p className="text-gray-500">宫调</p>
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
                placeholder="搜索曲名、曲家、内容..."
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
              <span className="text-2xl font-poem text-gold">{filteredQuList.length}</span>
              <span>首</span>
            </div>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-4">
            {/* 宫调筛选 */}
            <div className="flex items-center gap-2">
              <HiOutlineMusicNote className="w-4 h-4 text-gray-400" />
              <span className="text-sm text-gray-500">宫调：</span>
              <div className="flex flex-wrap gap-2">
                {paiList.slice(0, 8).map(pai => (
                  <button
                    key={pai}
                    onClick={() => setSelectedPai(pai)}
                    className={`px-3 py-1 rounded-full text-sm transition-all duration-300 ${
                      selectedPai === pai
                        ? 'bg-purple-600 text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {pai}
                  </button>
                ))}
                {paiList.length > 8 && (
                  <span className="text-sm text-gray-400 self-center">+{paiList.length - 8}</span>
                )}
              </div>
            </div>
          </div>

          {/* Author Filter Toggle */}
          <div className="mt-3">
            <button
              onClick={() => setShowAuthorFilter(!showAuthorFilter)}
              className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700"
            >
              <HiOutlineUser className="w-4 h-4" />
              <span>按曲家筛选</span>
              <HiOutlineFilter className={`w-4 h-4 transition-transform ${showAuthorFilter ? 'rotate-180' : ''}`} />
            </button>
            
            {showAuthorFilter && (
              <div className="flex flex-wrap gap-2 mt-3 p-4 bg-gray-50 rounded-xl">
                {authors.slice(0, 30).map(author => (
                  <button
                    key={author}
                    onClick={() => setSelectedAuthor(author)}
                    className={`px-3 py-1 rounded-full text-sm transition-all duration-300 ${
                      selectedAuthor === author
                        ? 'bg-gold text-white'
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
          {(searchTerm || selectedAuthor !== '全部' || selectedPai !== '全部') && (
            <div className="flex items-center gap-2 mt-3 pt-3 border-t border-gray-100">
              <span className="text-sm text-gray-500">当前筛选：</span>
              {selectedAuthor !== '全部' && (
                <span className="text-xs bg-gold/10 text-gold px-2 py-1 rounded-full flex items-center gap-1">
                  {selectedAuthor}
                  <button onClick={() => setSelectedAuthor('全部')}>
                    <HiOutlineX className="w-3 h-3" />
                  </button>
                </span>
              )}
              {selectedPai !== '全部' && (
                <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded-full flex items-center gap-1">
                  {selectedPai}
                  <button onClick={() => setSelectedPai('全部')}>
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
          {selectedAuthor === '全部' && selectedPai === '全部' && !searchTerm && (
            <div className="mb-12">
              <h2 className="font-poem text-2xl text-ink mb-6 flex items-center gap-2">
                <HiOutlineUser className="w-5 h-5 text-gold" />
                名家曲作
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                {authorStats.map(([author, count]) => (
                  <button
                    key={author}
                    onClick={() => setSelectedAuthor(author)}
                    className="group p-4 bg-white rounded-xl border border-gray-200 text-left
                             hover:border-purple-300 hover:shadow-lg hover:shadow-purple-100
                             hover:-translate-y-1 transition-all duration-300"
                  >
                    <p className="font-poem text-lg text-ink group-hover:text-purple-600 transition-colors">
                      {author}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">{count} 首</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Qu List */}
          {filteredQuList.length === 0 ? (
            <div className="text-center py-24">
              <span className="text-6xl mb-6 block">📭</span>
              <p className="text-gray-500 text-lg mb-4">没有找到相关曲作</p>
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
                  🎭 曲作列表
                </h2>
                <span className="text-sm text-gray-500">{filteredQuList.length} 首</span>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredQuList.map((qu, index) => {
                  const { quMing, gongDiao, quPai } = parseTitleInfo(qu.title)
                  
                  return (
                    <article 
                      key={index}
                      onClick={() => setSelectedQu(qu)}
                      className="group bg-white rounded-2xl border border-gray-200 p-5
                               hover:border-purple-300 hover:shadow-xl hover:shadow-purple-100
                               hover:-translate-y-1 cursor-pointer transition-all duration-300"
                    >
                      {/* Header */}
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1 min-w-0">
                          <h3 className="font-poem text-xl text-ink group-hover:text-purple-600 transition-colors truncate">
                            {highlightText(quMing, searchTerm)}
                          </h3>
                          <div className="flex items-center gap-2 mt-1 flex-wrap">
                            {gongDiao && (
                              <span className="text-xs bg-purple-100 text-purple-600 px-2 py-0.5 rounded-full">
                                {gongDiao}
                              </span>
                            )}
                            {quPai && (
                              <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                                {quPai}
                              </span>
                            )}
                          </div>
                        </div>
                        <HiOutlineBookOpen className="w-4 h-4 text-gray-300 group-hover:text-purple-500 transition-colors flex-shrink-0 ml-2" />
                      </div>

                      {/* Author */}
                      <p className="text-sm text-gray-500 mb-3">
                        {highlightText(qu.author || '佚名', searchTerm)}
                      </p>

                      {/* Preview */}
                      <div className="font-poem text-gray-600 leading-relaxed">
                        <p className="line-clamp-2">
                          {highlightText(qu.paragraphs.slice(0, 2).join(''), searchTerm)}
                        </p>
                      </div>

                      {/* Footer */}
                      <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between">
                        <span className="text-xs text-gray-400">
                          {qu.paragraphs.length} 句
                        </span>
                        <span className="text-xs text-purple-500 opacity-0 group-hover:opacity-100 transition-opacity">
                          查看 →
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
                       hover:text-purple-600 hover:bg-purple-50 rounded-full transition-all duration-300"
            >
              <HiOutlineChevronUp className="w-5 h-5" />
              返回顶部
            </button>
          </div>
        </div>
      </section>

      {/* Modal */}
      {selectedQu && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedQu(null)}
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
            <div className="relative px-8 pt-8 pb-6 bg-gradient-to-b from-purple-950 to-gray-900 text-white">
              <button 
                onClick={() => setSelectedQu(null)}
                className="absolute top-4 right-4 p-2 text-gray-400 hover:text-white 
                         hover:bg-white/10 rounded-full transition-all"
              >
                <HiOutlineX className="w-6 h-6" />
              </button>

              <div className="text-center">
                <span className="inline-block text-4xl mb-4">🎭</span>
                {(() => {
                  const { quMing, gongDiao, quPai } = parseTitleInfo(selectedQu.title)
                  return (
                    <>
                      <h2 className="font-poem text-3xl md:text-4xl text-gold mb-3">
                        {quMing}
                      </h2>
                      <div className="flex items-center justify-center gap-3 flex-wrap">
                        {gongDiao && (
                          <span className="text-sm bg-purple-800/50 text-purple-200 px-3 py-1 rounded-full">
                            {gongDiao}
                          </span>
                        )}
                        {quPai && (
                          <span className="text-sm bg-gray-700/50 text-gray-300 px-3 py-1 rounded-full">
                            {quPai}
                          </span>
                        )}
                      </div>
                      <p className="text-gray-400 mt-3">
                        〔元〕{selectedQu.author || '佚名'}
                      </p>
                    </>
                  )
                })()}
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-8 py-10">
              <div className="max-w-xl mx-auto">
                {/* Content */}
                <div className="font-poem text-2xl md:text-3xl text-ink leading-loose text-center space-y-4">
                  {selectedQu.paragraphs.map((line, i) => (
                    <p key={i} className="tracking-wider">
                      {highlightText(line, searchTerm)}
                    </p>
                  ))}
                </div>

                {/* Divider */}
                <div className="my-10 flex items-center gap-4">
                  <div className="flex-1 h-px bg-gray-200"></div>
                  <span className="text-gray-400">🎶</span>
                  <div className="flex-1 h-px bg-gray-200"></div>
                </div>

                {/* Info */}
                <div className="bg-gray-50 rounded-xl p-6">
                  <h4 className="text-sm font-medium text-gray-500 mb-3">📚 关于元曲</h4>
                  <p className="text-gray-600 leading-relaxed text-sm">
                    元曲包括杂剧和散曲两种形式。散曲又分为小令和套数。
                    小令是单支曲子，套数则是由多支曲子按一定的规则联缀而成。
                    曲牌名前常标注宫调名，如"仙吕"、"正宫"、"中吕"等。
                  </p>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="px-8 py-6 border-t border-gray-200 bg-gray-50">
              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-500 flex items-center gap-2">
                  <HiOutlineUser className="w-4 h-4 text-gold" />
                  <span>{selectedQu.author || '佚名'}</span>
                  <span className="text-gray-300">·</span>
                  <span>共 {selectedQu.paragraphs.length} 句</span>
                </div>
                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => setSelectedQu(null)}
                    className="px-6 py-2.5 text-gray-600 hover:text-ink hover:bg-gray-200 
                             rounded-full transition-all"
                  >
                    关闭
                  </button>
                  <button className="px-6 py-2.5 bg-purple-600 text-white rounded-full 
                                   hover:bg-purple-700 transition-all">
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