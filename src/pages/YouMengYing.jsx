import { useState, useEffect, useRef } from 'react'
import { 
  HiOutlineSearch, 
  HiOutlineX,
  HiOutlineChevronUp,
  HiOutlineChat,
  HiOutlineAnnotation,
  HiOutlineSparkles
} from 'react-icons/hi'

export default function YouMengYing() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedItem, setSelectedItem] = useState(null)
  const [isSearchSticky, setIsSearchSticky] = useState(false)
  const [showOnlyWithComments, setShowOnlyWithComments] = useState(false)
  
  const heroRef = useRef(null)

  // 页面加载时滚动到顶部
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  // 加载数据
  useEffect(() => {
    fetch('/data/幽梦影/youmengying.json')
      .then(res => res.json())
      .then(data => {
        setItems(data)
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
    if (selectedItem) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [selectedItem])

  // ESC 关闭弹窗
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setSelectedItem(null)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  // 过滤
  const filteredItems = items.filter(item => {
    const matchSearch = !searchTerm || 
      item.content.includes(searchTerm) ||
      item.comment?.some(c => c.includes(searchTerm))
    const matchComment = !showOnlyWithComments || (item.comment && item.comment.length > 0)
    return matchSearch && matchComment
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

  // 解析评论者姓名
  const parseComment = (comment) => {
    const match = comment.match(/^(.+?)(曰|云|言)[:：](.+)$/)
    if (match) {
      return {
        author: match[1],
        content: match[3]
      }
    }
    return {
      author: null,
      content: comment
    }
  }

  // 统计数据
  const stats = {
    total: items.length,
    withComments: items.filter(i => i.comment && i.comment.length > 0).length,
    totalComments: items.reduce((acc, i) => acc + (i.comment?.length || 0), 0)
  }

  // 随机获取一则
  const getRandomItem = () => {
    const randomIndex = Math.floor(Math.random() * items.length)
    setSelectedItem({ ...items[randomIndex], index: randomIndex })
  }

  if (loading) {
    return (
      <div className="min-h-screen pt-16 flex items-center justify-center bg-paper">
        <div className="text-center">
          <div className="inline-block w-10 h-10 border-3 border-gold border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-gray-500">正在加载幽梦影...</p>
        </div>
      </div>
    )
  }

  return (
    <main className="min-h-screen pt-16 bg-paper">
      {/* Hero Header */}
      <section 
        ref={heroRef}
        className="relative py-20 px-6 bg-gradient-to-b from-violet-950 via-violet-900 to-gray-900 text-white overflow-hidden"
      >
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 text-7xl">💭</div>
          <div className="absolute top-20 right-20 text-5xl">🌙</div>
          <div className="absolute bottom-10 left-1/4 text-6xl">✨</div>
          <div className="absolute bottom-20 right-10 text-4xl">🦋</div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-9xl opacity-20">梦</div>
        </div>

        <div className="relative max-w-4xl mx-auto text-center">
          <span className="inline-block text-6xl mb-6">💭</span>
          <h1 className="font-poem text-5xl md:text-6xl text-gold mb-4">
            幽梦影
          </h1>
          <p className="text-violet-200 mb-3 text-lg">
            清 · 张潮
          </p>
          <p className="text-gray-400 max-w-2xl mx-auto leading-relaxed mb-8">
            《幽梦影》是清代文学家张潮所著的随笔体格言小品文集，
            以清丽的文笔，抒写生活美学与人生哲理。
            书中妙语如珠，意境悠远，配以友人批注，相映成趣。
          </p>

          {/* Stats */}
          <div className="flex items-center justify-center gap-8 text-sm mb-8">
            <div className="text-center">
              <p className="text-gold font-poem text-3xl">{stats.total}</p>
              <p className="text-gray-500">则</p>
            </div>
            <div className="text-center">
              <p className="text-gold font-poem text-3xl">{stats.withComments}</p>
              <p className="text-gray-500">有批注</p>
            </div>
            <div className="text-center">
              <p className="text-gold font-poem text-3xl">{stats.totalComments}</p>
              <p className="text-gray-500">批注数</p>
            </div>
          </div>

          {/* Random Button */}
          <button
            onClick={getRandomItem}
            className="inline-flex items-center gap-2 px-6 py-3 bg-gold/20 text-gold 
                     rounded-full hover:bg-gold/30 transition-all duration-300"
          >
            <HiOutlineSparkles className="w-5 h-5" />
            随机一则
          </button>
        </div>
      </section>

      {/* Search Bar */}
      <div 
        className={`transition-all duration-300 z-40 ${
          isSearchSticky 
            ? 'fixed top-16 left-0 right-0 bg-paper/95 backdrop-blur-xl shadow-md' 
            : 'relative bg-transparent'
        }`}
      >
        <div className="max-w-4xl mx-auto px-6 py-4">
          {/* Search Input */}
          <div className="flex items-center gap-4 mb-4">
            <div className="flex-1 relative">
              <HiOutlineSearch className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="搜索正文或批注..."
                className="w-full pl-12 pr-10 py-3.5 bg-white rounded-xl border border-gray-200 
                         focus:border-violet-400 focus:ring-2 focus:ring-violet-200 outline-none transition-all duration-300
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
              <span className="text-2xl font-poem text-violet-600">{filteredItems.length}</span>
              <span>则</span>
            </div>
          </div>

          {/* Filter */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => setShowOnlyWithComments(!showOnlyWithComments)}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm transition-all duration-300 ${
                showOnlyWithComments
                  ? 'bg-violet-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <HiOutlineChat className="w-4 h-4" />
              仅看有批注
            </button>
            
            {(searchTerm || showOnlyWithComments) && (
              <button
                onClick={() => { setSearchTerm(''); setShowOnlyWithComments(false); }}
                className="text-sm text-gray-400 hover:text-gray-600"
              >
                清除筛选
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Spacer */}
      {isSearchSticky && <div className="h-28"></div>}

      {/* Content */}
      <section className="py-8 px-6">
        <div className="max-w-4xl mx-auto">
          {filteredItems.length === 0 ? (
            <div className="text-center py-24">
              <span className="text-6xl mb-6 block">📭</span>
              <p className="text-gray-500 text-lg mb-4">没有找到相关内容</p>
              <button 
                onClick={() => { setSearchTerm(''); setShowOnlyWithComments(false); }}
                className="text-violet-600 hover:underline text-lg"
              >
                清除筛选
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {filteredItems.map((item, index) => {
                const hasComments = item.comment && item.comment.length > 0
                
                return (
                  <article 
                    key={index}
                    onClick={() => setSelectedItem({ ...item, index })}
                    className="group bg-white rounded-2xl border border-gray-200 overflow-hidden
                             hover:border-violet-300 hover:shadow-xl hover:shadow-violet-100
                             cursor-pointer transition-all duration-300"
                  >
                    {/* 顶部装饰 */}
                    <div className="h-1 bg-gradient-to-r from-violet-400 via-purple-400 to-violet-400"></div>
                    
                    <div className="p-6">
                      {/* 序号和标记 */}
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-sm text-gray-400">
                          第 {index + 1} 则
                        </span>
                        {hasComments && (
                          <span className="flex items-center gap-1 text-xs bg-violet-100 text-violet-600 px-2 py-1 rounded-full">
                            <HiOutlineChat className="w-3 h-3" />
                            {item.comment.length} 批注
                          </span>
                        )}
                      </div>

                      {/* 正文 */}
                      <p className="font-poem text-xl md:text-2xl text-ink leading-loose mb-4 group-hover:text-violet-900 transition-colors">
                        {highlightText(item.content, searchTerm)}
                      </p>

                      {/* 批注预览 */}
                      {hasComments && (
                        <div className="mt-4 pt-4 border-t border-gray-100">
                          <div className="flex items-start gap-2">
                            <HiOutlineAnnotation className="w-4 h-4 text-violet-400 mt-1 flex-shrink-0" />
                            <p className="text-sm text-gray-500 line-clamp-2">
                              {highlightText(item.comment[0], searchTerm)}
                              {item.comment.length > 1 && (
                                <span className="text-violet-500"> +{item.comment.length - 1} 条</span>
                              )}
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Footer */}
                      <div className="mt-4 text-right">
                        <span className="text-sm text-violet-500 opacity-0 group-hover:opacity-100 transition-opacity">
                          点击阅读 →
                        </span>
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          )}

          {/* Back to Top */}
          <div className="mt-16 text-center">
            <button 
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="inline-flex items-center gap-2 px-8 py-4 text-gray-500 
                       hover:text-violet-600 hover:bg-violet-50 rounded-full transition-all duration-300"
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
          <div className="absolute inset-0 bg-violet-950/85 backdrop-blur-sm"></div>

          {/* Modal Content */}
          <div 
            className="relative w-full max-w-3xl max-h-[85vh] bg-paper rounded-3xl shadow-2xl 
                     overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="relative px-8 pt-8 pb-6 bg-gradient-to-b from-violet-900 via-violet-800 to-violet-900 text-white">
              <button 
                onClick={() => setSelectedItem(null)}
                className="absolute top-4 right-4 p-2 text-gray-400 hover:text-white 
                         hover:bg-white/10 rounded-full transition-all"
              >
                <HiOutlineX className="w-6 h-6" />
              </button>

              {/* 装饰线 */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-gold/50 to-transparent"></div>

              <div className="text-center">
                <span className="inline-block text-4xl mb-4">💭</span>
                <h2 className="font-poem text-3xl md:text-4xl text-gold mb-2">
                  幽梦影
                </h2>
                <p className="text-violet-300">
                  第 {selectedItem.index + 1} 则
                </p>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-8 py-10">
              <div className="max-w-xl mx-auto">
                {/* 正文 */}
                <div className="text-center mb-10">
                  <p className="font-poem text-2xl md:text-3xl text-ink leading-loose tracking-wider">
                    {highlightText(selectedItem.content, searchTerm)}
                  </p>
                  <p className="text-sm text-gray-400 mt-4">
                    —— 张潮
                  </p>
                </div>

                {/* 批注 */}
                {selectedItem.comment && selectedItem.comment.length > 0 && (
                  <>
                    <div className="flex items-center gap-4 mb-6">
                      <div className="flex-1 h-px bg-gradient-to-r from-transparent via-violet-200 to-transparent"></div>
                      <span className="text-violet-400 flex items-center gap-2">
                        <HiOutlineChat className="w-4 h-4" />
                        友人批注
                      </span>
                      <div className="flex-1 h-px bg-gradient-to-r from-transparent via-violet-200 to-transparent"></div>
                    </div>

                    <div className="space-y-4">
                      {selectedItem.comment.map((comment, i) => {
                        const parsed = parseComment(comment)
                        
                        return (
                          <div 
                            key={i}
                            className="bg-gradient-to-br from-violet-50 to-purple-50 rounded-xl p-5 border border-violet-100"
                          >
                            {parsed.author ? (
                              <>
                                <div className="flex items-center gap-2 mb-3">
                                  <span className="w-8 h-8 bg-violet-200 text-violet-700 rounded-full 
                                                 flex items-center justify-center text-sm font-poem">
                                    {parsed.author.charAt(0)}
                                  </span>
                                  <span className="font-medium text-violet-700">
                                    {parsed.author}
                                  </span>
                                </div>
                                <p className="font-poem text-lg text-gray-700 leading-relaxed pl-10">
                                  {highlightText(parsed.content, searchTerm)}
                                </p>
                              </>
                            ) : (
                              <p className="font-poem text-lg text-gray-700 leading-relaxed">
                                {highlightText(comment, searchTerm)}
                              </p>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  </>
                )}

                {/* 关于 */}
                <div className="mt-10 p-6 bg-gray-50 rounded-xl">
                  <h4 className="text-sm font-medium text-gray-500 mb-3 flex items-center gap-2">
                    <HiOutlineSparkles className="w-4 h-4 text-violet-500" />
                    关于《幽梦影》
                  </h4>
                  <p className="text-gray-600 leading-relaxed text-sm">
                    《幽梦影》是清代文学家张潮（字山来，号心斋）所著的随笔体格言小品文集，
                    成书于康熙年间。全书共219则，以清丽的文笔抒写生活美学、人生哲理与审美情趣。
                    独特之处在于书中附有当时名士的精彩批注，形成"一唱众和"的有趣形式。
                  </p>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="px-8 py-6 border-t border-gray-200 bg-gray-50">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  {/* 上一则 */}
                  <button
                    onClick={() => {
                      if (selectedItem.index > 0) {
                        setSelectedItem({ ...items[selectedItem.index - 1], index: selectedItem.index - 1 })
                      }
                    }}
                    disabled={selectedItem.index === 0}
                    className="px-4 py-2 text-sm text-gray-500 hover:text-violet-600 
                             disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                  >
                    ← 上一则
                  </button>
                  
                  {/* 下一则 */}
                  <button
                    onClick={() => {
                      if (selectedItem.index < items.length - 1) {
                        setSelectedItem({ ...items[selectedItem.index + 1], index: selectedItem.index + 1 })
                      }
                    }}
                    disabled={selectedItem.index === items.length - 1}
                    className="px-4 py-2 text-sm text-gray-500 hover:text-violet-600 
                             disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                  >
                    下一则 →
                  </button>
                </div>
                
                <div className="flex items-center gap-3">
                  <button
                    onClick={getRandomItem}
                    className="px-4 py-2 text-sm text-violet-600 hover:bg-violet-50 rounded-full transition-colors"
                  >
                    🎲 随机
                  </button>
                  <button 
                    onClick={() => setSelectedItem(null)}
                    className="px-6 py-2.5 text-gray-600 hover:text-ink hover:bg-gray-200 
                             rounded-full transition-all"
                  >
                    关闭
                  </button>
                  <button className="px-6 py-2.5 bg-violet-600 text-white rounded-full 
                                   hover:bg-violet-700 transition-all">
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