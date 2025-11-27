import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { 
  HiOutlineSearch, 
  HiOutlineX,
  HiOutlineBookOpen,
  HiOutlineChevronUp,
  HiOutlineFilter
} from 'react-icons/hi'

export default function ChuCi() {
  const [poems, setPoems] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedPoem, setSelectedPoem] = useState(null)
  const [isSearchSticky, setIsSearchSticky] = useState(false)
  const [selectedSection, setSelectedSection] = useState('全部')
  
  const heroRef = useRef(null)

  // 页面加载时滚动到顶部
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  // 加载数据
  useEffect(() => {
    fetch('/data/楚辞/chuci.json')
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

  // 获取所有篇章分类
  const sections = ['全部', ...new Set(poems.map(p => p.section))]

  // 过滤诗词
  const filteredPoems = poems.filter(poem => {
    const matchSection = selectedSection === '全部' || poem.section === selectedSection
    const matchSearch = !searchTerm || 
      poem.title.includes(searchTerm) || 
      poem.author.includes(searchTerm) ||
      poem.content.some(line => line.includes(searchTerm))
    return matchSection && matchSearch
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

  // 清除搜索
  const clearSearch = () => {
    setSearchTerm('')
  }

  if (loading) {
    return (
      <div className="min-h-screen pt-16 flex items-center justify-center bg-paper">
        <div className="text-center">
          <div className="inline-block w-10 h-10 border-3 border-gold border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-gray-500">正在加载楚辞...</p>
        </div>
      </div>
    )
  }

  return (
    <>
      <Helmet>
        <title>楚辞文选 - 屈原浪漫主义诗歌 | 中华诗词库</title>
        <meta name="description" content="汇集屈原等诗人的代表作，展现浪漫主义的瑰丽奇幻之美，是中国古代文学中最富想象力的作品，影响深远的文学经典。" />
        <meta name="keywords" content="楚辞,屈原,离骚,九歌,古诗词,浪漫主义文学" />
        <link rel="canonical" href="https://chinese-poetry.zyhorg.cn/chuci" />
      </Helmet>

      <main className="min-h-screen pt-16 bg-paper">
      {/* Hero Header */}
      <section 
        ref={heroRef}
        className="relative py-20 px-6 bg-gradient-to-b from-blue-950 to-gray-900 text-white overflow-hidden"
      >
        {/* Background Wave Pattern */}
        <div className="absolute inset-0 opacity-10">
          <svg className="absolute bottom-0 w-full" viewBox="0 0 1440 320" preserveAspectRatio="none">
            <path fill="currentColor" d="M0,96L48,112C96,128,192,160,288,186.7C384,213,480,235,576,213.3C672,192,768,128,864,128C960,128,1056,192,1152,208C1248,224,1344,192,1392,176L1440,160L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"></path>
          </svg>
        </div>

        <div className="relative max-w-4xl mx-auto text-center">
          <span className="inline-block text-6xl mb-6">🌊</span>
          <h1 className="font-poem text-5xl md:text-6xl text-gold mb-4">
            楚辞
          </h1>
          <p className="text-blue-200 mb-3 text-lg">
            战国 · 屈原等
          </p>
          <p className="text-gray-400 max-w-2xl mx-auto leading-relaxed">
            楚辞是中国文学史上第一部浪漫主义诗歌总集，
            以屈原作品为主，兼收宋玉等人的辞赋。其运用楚地方言，
            句式灵活，想象瑰丽，开创了中国诗歌的浪漫主义传统。
          </p>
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
                placeholder="搜索篇名、作者或内容..."
                className="w-full pl-12 pr-10 py-3.5 bg-white rounded-xl border border-gray-200 
                         focus:border-gold focus:ring-2 focus:ring-gold/20 outline-none transition-all duration-300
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
            <div className="hidden sm:flex items-center gap-2 text-gray-500 whitespace-nowrap">
              <span className="text-2xl font-poem text-gold">{filteredPoems.length}</span>
              <span>篇</span>
            </div>
          </div>

          {/* Section Filter */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2">
            <HiOutlineFilter className="w-4 h-4 text-gray-400 flex-shrink-0" />
            {sections.map(section => (
              <button
                key={section}
                onClick={() => setSelectedSection(section)}
                className={`px-4 py-1.5 rounded-full text-sm whitespace-nowrap transition-all duration-300 ${
                  selectedSection === section
                    ? 'bg-gold text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {section}
              </button>
            ))}
          </div>

          {/* Search Info */}
          {searchTerm && (
            <div className="mt-3 text-sm text-gray-500">
              搜索 "<span className="text-gold font-medium">{searchTerm}</span>" 找到 {filteredPoems.length} 篇
            </div>
          )}
        </div>
      </div>

      {/* Spacer */}
      {isSearchSticky && <div className="h-32"></div>}

      {/* Poems Grid */}
      <section className="py-8 px-6">
        <div className="max-w-4xl mx-auto">
          {filteredPoems.length === 0 ? (
            <div className="text-center py-24">
              <span className="text-6xl mb-6 block">📭</span>
              <p className="text-gray-500 text-lg mb-4">没有找到相关篇目</p>
              <button 
                onClick={() => { clearSearch(); setSelectedSection('全部'); }}
                className="text-gold hover:underline text-lg"
              >
                清除筛选
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {filteredPoems.map((poem, index) => (
                <article 
                  key={index}
                  onClick={() => setSelectedPoem(poem)}
                  className="group bg-white rounded-2xl border border-gray-200 p-6
                           hover:border-gold/50 hover:shadow-xl hover:shadow-gold/10
                           hover:-translate-y-1 cursor-pointer transition-all duration-300"
                >
                  {/* Header */}
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <HiOutlineBookOpen className="w-5 h-5 text-gold flex-shrink-0" />
                      <h2 className="font-poem text-2xl text-ink group-hover:text-gold transition-colors">
                        {highlightText(poem.title, searchTerm)}
                      </h2>
                    </div>
                    <span className="text-xs text-gray-400 bg-gray-100 px-2 py-1 rounded-full">
                      {poem.section}
                    </span>
                  </div>

                  {/* Author */}
                  <p className="text-sm text-gray-500 mb-4">
                    {highlightText(poem.author, searchTerm)}
                  </p>

                  {/* Preview */}
                  <div className="font-poem text-xl text-gray-600 leading-relaxed space-y-1">
                    {poem.content.slice(0, 2).map((line, i) => (
                      <p key={i} className="truncate">
                        {highlightText(line, searchTerm)}
                      </p>
                    ))}
                    {poem.content.length > 2 && (
                      <p className="text-gray-400">......</p>
                    )}
                  </div>

                  {/* Footer */}
                  <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between">
                    <span className="text-sm text-gray-400">
                      {poem.content.length} 句
                    </span>
                    <span className="text-sm text-gold opacity-0 group-hover:opacity-100 transition-opacity">
                      点击查看 →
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
            <div className="relative px-8 pt-8 pb-6 bg-gradient-to-b from-blue-950 to-gray-900 text-white">
              <button 
                onClick={() => setSelectedPoem(null)}
                className="absolute top-4 right-4 p-2 text-gray-400 hover:text-white 
                         hover:bg-white/10 rounded-full transition-all"
              >
                <HiOutlineX className="w-6 h-6" />
              </button>

              <div className="text-center">
                <span className="inline-block text-4xl mb-4">📜</span>
                <h2 className="font-poem text-4xl md:text-5xl text-gold mb-3">
                  {selectedPoem.title}
                </h2>
                <p className="text-gray-400">
                  《{selectedPoem.section}》· {selectedPoem.author}
                </p>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-8 py-10">
              <div className="max-w-xl mx-auto">
                <div className="font-poem text-2xl md:text-3xl text-ink leading-loose text-center space-y-4">
                  {selectedPoem.content.map((line, i) => (
                    <p key={i} className="tracking-wider">
                      {highlightText(line, searchTerm)}
                    </p>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="px-8 py-6 border-t border-gray-200 bg-gray-50">
              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-500">
                  <span className="text-gold">{selectedPoem.section}</span>
                  <span className="mx-2">·</span>
                  <span>共 {selectedPoem.content.length} 句</span>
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