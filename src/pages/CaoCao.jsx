import { useState, useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { 
  HiOutlineSearch, 
  HiOutlineX,
  HiOutlineBookOpen,
  HiOutlineChevronUp
} from 'react-icons/hi'

export default function CaoCao() {
  const [poems, setPoems] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedPoem, setSelectedPoem] = useState(null)
  const [isSearchSticky, setIsSearchSticky] = useState(false)
  
  const searchRef = useRef(null)
  const heroRef = useRef(null)
  const location = useLocation()

  // 页面加载时滚动到顶部
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location])

  // 加载数据
  useEffect(() => {
    fetch('/data/曹操诗集/caocao.json')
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

  // 监听滚动，控制搜索框吸顶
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

  // 打开弹窗时禁止背景滚动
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

  // 搜索过滤
  const filteredPoems = poems.filter(poem => {
    if (!searchTerm) return true
    const titleMatch = poem.title.includes(searchTerm)
    const contentMatch = poem.paragraphs.some(p => p.includes(searchTerm))
    return titleMatch || contentMatch
  })

  // 高亮关键词
  const highlightText = (text, keyword) => {
    if (!keyword) return text
    const parts = text.split(new RegExp(`(${keyword})`, 'gi'))
    return parts.map((part, index) => 
      part.toLowerCase() === keyword.toLowerCase() ? (
        <span key={index} className="bg-gold/30 text-gold px-0.5 rounded">
          {part}
        </span>
      ) : part
    )
  }

  // 清除搜索
  const clearSearch = () => {
    setSearchTerm('')
  }

  // 关闭弹窗
  const closeModal = () => {
    setSelectedPoem(null)
  }

  // ESC 关闭弹窗
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        closeModal()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen pt-16 flex items-center justify-center bg-paper">
        <div className="text-center">
          {/* 加载动画改为红色系 */}
          <div className="inline-block w-10 h-10 border-3 border-red-800 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-gray-500">正在加载魏武遗篇...</p>
        </div>
      </div>
    )
  }

  return (
    <main className="min-h-screen pt-16 bg-paper">
      {/* ================= 美化后的 Hero Header ================= */}
      <section 
        ref={heroRef}
        // 背景色：深红 -> 铁灰 -> 黑，体现“铁血”与“厚重”
        className="relative py-24 px-6 bg-gradient-to-b from-red-950 via-stone-900 to-gray-900 text-white overflow-hidden"
      >
        {/* Background Pattern - 霸气意境 */}
        <div className="absolute inset-0 opacity-20 pointer-events-none select-none">
          {/* 沧海巨浪 - 左上 */}
          <div className="absolute top-10 left-10 text-8xl animate-pulse opacity-50">🌊</div>
          {/* 明月 - 右上 */}
          <div className="absolute top-16 right-20 text-6xl opacity-80">🌕</div>
          {/* 酒器 - 左下 */}
          <div className="absolute bottom-20 left-20 text-7xl opacity-40">🍶</div>
          {/* 宝剑 - 右下 */}
          <div className="absolute bottom-10 right-10 text-8xl opacity-30 rotate-45">⚔️</div>
          {/* 乌鹊 - 飘动点缀 */}
          <div className="absolute top-1/3 right-1/4 text-4xl opacity-30">🐦‍⬛</div>
        </div>

        <div className="relative max-w-4xl mx-auto text-center z-10">
          <span className="inline-block text-6xl mb-6 drop-shadow-xl">🏔️</span>
          
          <h1 className="font-poem text-5xl md:text-7xl text-gold mb-6 tracking-wide drop-shadow-lg">
            曹操诗集
          </h1>
          
          <p className="text-red-200/80 mb-6 text-xl tracking-widest uppercase">
            魏武帝 · 东汉末年
          </p>
          
          <p className="text-stone-300 max-w-2xl mx-auto leading-relaxed mb-10 text-lg">
            “对酒当歌，人生几何！譬如朝露，去日苦多。”<br/>
            外定武功，内兴文学。<br/>
            其诗古直悲凉，气吞宇宙，开建安风骨之先河。
          </p>

          {/* 统计装饰栏 - 红色高亮 */}
          <div className="flex flex-wrap items-center justify-center gap-8 md:gap-16 pt-6 border-t border-white/10">
            <div className="text-center group">
              <span className="text-3xl mb-2 block group-hover:scale-110 transition-transform">📜</span>
              <p className="text-gold font-poem text-lg">收录篇章</p>
              <p className="text-gray-400">{poems.length} 篇</p>
            </div>
            <div className="text-center group">
              <span className="text-3xl mb-2 block group-hover:scale-110 transition-transform">🛡️</span>
              <p className="text-gold font-poem text-lg">核心风格</p>
              <p className="text-gray-400">苍凉 · 雄健</p>
            </div>
            <div className="text-center group">
              <span className="text-3xl mb-2 block group-hover:scale-110 transition-transform">🔥</span>
              <p className="text-gold font-poem text-lg">历史地位</p>
              <p className="text-gray-400">建安风骨</p>
            </div>
          </div>
        </div>
      </section>

      {/* ================= Search Bar ================= */}
      <div 
        ref={searchRef}
        className={`transition-all duration-300 z-40 ${
          isSearchSticky 
            ? 'fixed top-16 left-0 right-0 bg-paper/95 backdrop-blur-xl shadow-md' 
            : 'relative bg-transparent'
        }`}
      >
        <div className="max-w-4xl mx-auto px-6 py-4">
          <div className="flex items-center gap-4">
            {/* Search Input */}
            <div className="flex-1 relative">
              <HiOutlineSearch className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="搜索诗名或内容（如：短歌行、观沧海）..."
                className="w-full pl-12 pr-10 py-3.5 bg-white rounded-xl border border-gray-200 
                          focus:border-red-800/50 focus:ring-2 focus:ring-red-800/10 outline-none transition-all duration-300
                          text-lg"
              />
              {searchTerm && (
                <button 
                  onClick={clearSearch}
                  className="absolute right-4 top-1/2 -translate-y-1/2 p-1.5 text-gray-400 
                           hover:text-gray-600 hover:bg-gray-100 rounded-full transition-all"
                >
                  <HiOutlineX className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Count */}
            <div className="hidden sm:flex items-center gap-2 text-gray-500 whitespace-nowrap">
              <span className="text-2xl font-poem text-gold">{filteredPoems.length}</span>
              <span>篇</span>
            </div>
          </div>

          {/* Search Info */}
          {searchTerm && (
            <div className="mt-3 text-sm text-gray-500">
              搜索 "<span className="text-gold font-medium">{searchTerm}</span>" 找到 {filteredPoems.length} 篇作品
            </div>
          )}
        </div>
      </div>

      {/* Spacer for sticky search */}
      {isSearchSticky && <div className="h-20"></div>}

      {/* ================= Poems Grid ================= */}
      <section className="py-8 px-6">
        <div className="max-w-4xl mx-auto">
          {filteredPoems.length === 0 ? (
            <div className="text-center py-24">
              <span className="text-6xl mb-6 block">📭</span>
              <p className="text-gray-500 text-lg mb-4">没有找到相关诗作</p>
              <button 
                onClick={clearSearch}
                className="text-gold hover:underline text-lg"
              >
                清除搜索
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {filteredPoems.map((poem, index) => (
                <article 
                  key={index}
                  onClick={() => setSelectedPoem(poem)}
                  className="group bg-white rounded-2xl border border-gray-200 p-6
                           hover:border-red-800/30 hover:shadow-xl hover:shadow-red-900/5
                           hover:-translate-y-1 cursor-pointer transition-all duration-300"
                >
                  {/* Title */}
                  <div className="flex items-center gap-3 mb-4">
                    <HiOutlineBookOpen className="w-5 h-5 text-gold flex-shrink-0" />
                    <h2 className="font-poem text-2xl text-ink group-hover:text-red-900 transition-colors">
                      {highlightText(poem.title, searchTerm)}
                    </h2>
                  </div>

                  {/* Preview */}
                  <div className="font-poem text-xl text-gray-600 leading-relaxed space-y-1">
                    {poem.paragraphs.slice(0, 2).map((line, i) => (
                      <p key={i} className="truncate">
                        {highlightText(line, searchTerm)}
                      </p>
                    ))}
                    {poem.paragraphs.length > 2 && (
                      <p className="text-gray-400">......</p>
                    )}
                  </div>

                  {/* Footer */}
                  <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between">
                    <span className="text-sm text-gray-400">
                      {poem.paragraphs.length} 句
                    </span>
                    <span className="text-sm text-red-800 opacity-0 group-hover:opacity-100 transition-opacity font-medium">
                      阅览全诗 →
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* Back to Top */}
          <div className="mt-16 text-center">
            <button 
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="inline-flex items-center gap-2 px-8 py-4 text-gray-500 
                       hover:text-red-900 hover:bg-red-50 rounded-full transition-all duration-300"
            >
              <HiOutlineChevronUp className="w-5 h-5" />
              返回顶部
            </button>
          </div>
        </div>
      </section>

      {/* ================= Modal - 诗词详情弹窗 ================= */}
      {selectedPoem && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          onClick={closeModal}
        >
          {/* Backdrop */}
          <div className="absolute inset-0 bg-stone-900/80 backdrop-blur-sm"></div>

          {/* Modal Content */}
          <div 
            className="relative w-full max-w-3xl max-h-[85vh] bg-paper rounded-3xl shadow-2xl 
                     overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header - 与 Hero 风格一致 */}
            <div className="relative px-8 pt-8 pb-6 bg-gradient-to-b from-red-950 to-stone-900 text-white">
              {/* Close Button */}
              <button 
                onClick={closeModal}
                className="absolute top-4 right-4 p-2 text-stone-400 hover:text-white 
                         hover:bg-white/10 rounded-full transition-all"
              >
                <HiOutlineX className="w-6 h-6" />
              </button>

              <div className="text-center">
                <span className="inline-block text-4xl mb-4">📜</span>
                <h2 className="font-poem text-4xl md:text-5xl text-gold mb-3">
                  {selectedPoem.title}
                </h2>
                <p className="text-stone-300">
                  〔东汉〕曹操
                </p>
              </div>
            </div>

{/* Modal Body - Scrollable */}
<div className="flex-1 overflow-y-auto px-8 py-10 bg-[#fbfbfd]">
  <div className="max-w-xl mx-auto">
    {/* Poem Content */}
    <div className="font-poem text-2xl md:text-3xl text-ink leading-loose text-center space-y-4">
      {selectedPoem.paragraphs.map((line, i) => (
        <p key={i} className="tracking-wider">
          {highlightText(line, searchTerm)}
        </p>
      ))}
    </div>
  </div>
</div>
            {/* Modal Footer */}
            <div className="px-8 py-6 border-t border-gray-200 bg-gray-50">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">
                  共 {selectedPoem.paragraphs.length} 句
                </span>
                <div className="flex items-center gap-3">
                  <button 
                    onClick={closeModal}
                    className="px-6 py-2.5 text-gray-600 hover:text-ink hover:bg-gray-200 
                             rounded-full transition-all"
                  >
                    关闭
                  </button>
                  <button className="px-6 py-2.5 bg-stone-900 text-white rounded-full 
                                   hover:bg-red-950 transition-all">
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