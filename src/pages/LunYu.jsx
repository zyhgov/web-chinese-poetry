import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { 
  HiOutlineSearch, 
  HiOutlineX,
  HiOutlineBookOpen,
  HiOutlineChevronUp,
  HiOutlineFilter,
  HiOutlineChat
} from 'react-icons/hi'

export default function LunYu() {
  const [chapters, setChapters] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedParagraph, setSelectedParagraph] = useState(null)
  const [isSearchSticky, setIsSearchSticky] = useState(false)
  const [selectedChapter, setSelectedChapter] = useState('全部')
  
  const heroRef = useRef(null)

  // 页面加载时滚动到顶部
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  // 加载数据
  useEffect(() => {
    fetch('/data/论语/lunyu.json')
      .then(res => res.json())
      .then(data => {
        setChapters(data)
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
    if (selectedParagraph) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [selectedParagraph])

  // ESC 关闭弹窗
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setSelectedParagraph(null)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  // 获取所有篇章
  const chapterNames = ['全部', ...chapters.map(c => c.chapter)]

  // 提取说话者
  const getSpeaker = (text) => {
    const match = text.match(/^(子曰|有子曰|曾子曰|子夏曰|子贡曰|子禽问于子贡曰|颜渊问|子路问|子张问|季康子问|哀公问|孟懿子问|樊迟问|仲弓问|司马牛问|子游问|子张问|宰我问|或曰|子在川上曰)/)
    return match ? match[1] : null
  }

  // 将所有段落展开为列表，方便搜索和显示
  const allParagraphs = chapters.flatMap(chapter => 
    chapter.paragraphs.map((text, index) => ({
      chapter: chapter.chapter,
      text,
      index,
      speaker: getSpeaker(text)
    }))
  )

  // 过滤
  const filteredParagraphs = allParagraphs.filter(item => {
    const matchChapter = selectedChapter === '全部' || item.chapter === selectedChapter
    const matchSearch = !searchTerm || item.text.includes(searchTerm)
    return matchChapter && matchSearch
  })

  // 按篇章分组显示
  const groupedParagraphs = filteredParagraphs.reduce((acc, item) => {
    if (!acc[item.chapter]) {
      acc[item.chapter] = []
    }
    acc[item.chapter].push(item)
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

  // 格式化对话内容 - 分离说话者和内容
  const formatDialogue = (text) => {
    const speaker = getSpeaker(text)
    if (speaker) {
      const content = text.replace(speaker, '').replace(/^[：:"]/, '').replace(/"$/, '')
      return { speaker, content }
    }
    return { speaker: null, content: text }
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
          <p className="text-gray-500">正在加载论语...</p>
        </div>
      </div>
    )
  }

  return (
    <>
      <Helmet>
        <title>论语全文 - 儒家经典名言 | 中华诗词库</title>
        <meta name="description" content="收录《论语》全部内容，孔子及其弟子的言论和故事，是儒家文化的经典著作，包含修身齐家治国平天下的智慧。" />
        <meta name="keywords" content="论语,孔子,儒家,经典,名言,古文" />
        <link rel="canonical" href="https://chinese-poetry.zyhorg.cn/lunyu" />
      </Helmet>

      <main className="min-h-screen pt-16 bg-paper">
      {/* Hero Header */}
      <section 
        ref={heroRef}
        className="relative py-20 px-6 bg-gradient-to-b from-amber-950 to-gray-900 text-white overflow-hidden"
      >
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute inset-0" style={{
            backgroundImage: `repeating-linear-gradient(
              0deg,
              transparent,
              transparent 50px,
              rgba(255,255,255,0.1) 50px,
              rgba(255,255,255,0.1) 51px
            )`
          }} />
        </div>

        <div className="relative max-w-4xl mx-auto text-center">
          <span className="inline-block text-6xl mb-6">🏛️</span>
          <h1 className="font-poem text-5xl md:text-6xl text-gold mb-4">
            论语
          </h1>
          <p className="text-amber-200 mb-3 text-lg">
            春秋 · 孔子及其弟子
          </p>
          <p className="text-gray-400 max-w-2xl mx-auto leading-relaxed">
            《论语》是儒家学派的经典著作之一，由孔子的弟子及其再传弟子编撰而成。
            以语录体和对话体为主，记录了孔子及其弟子的言行，集中体现了孔子的政治主张、
            伦理思想、道德观念及教育原则等。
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
                placeholder="搜索名句..."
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
              <span className="text-2xl font-poem text-gold">{filteredParagraphs.length}</span>
              <span>则</span>
            </div>
          </div>

          {/* Chapter Filter */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
            <HiOutlineFilter className="w-4 h-4 text-gray-400 flex-shrink-0" />
            {chapterNames.map(chapter => (
              <button
                key={chapter}
                onClick={() => setSelectedChapter(chapter)}
                className={`px-4 py-1.5 rounded-full text-sm whitespace-nowrap transition-all duration-300 ${
                  selectedChapter === chapter
                    ? 'bg-gold text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {chapter}
              </button>
            ))}
          </div>

          {/* Search Info */}
          {searchTerm && (
            <div className="mt-3 text-sm text-gray-500">
              搜索 "<span className="text-gold font-medium">{searchTerm}</span>" 找到 {filteredParagraphs.length} 则
            </div>
          )}
        </div>
      </div>

      {/* Spacer */}
      {isSearchSticky && <div className="h-32"></div>}

      {/* Content */}
      <section className="py-8 px-6">
        <div className="max-w-4xl mx-auto">
          {filteredParagraphs.length === 0 ? (
            <div className="text-center py-24">
              <span className="text-6xl mb-6 block">📭</span>
              <p className="text-gray-500 text-lg mb-4">没有找到相关内容</p>
              <button 
                onClick={() => { clearSearch(); setSelectedChapter('全部'); }}
                className="text-gold hover:underline text-lg"
              >
                清除筛选
              </button>
            </div>
          ) : (
            <div className="space-y-12">
              {Object.entries(groupedParagraphs).map(([chapter, paragraphs]) => (
                <div key={chapter}>
                  {/* Chapter Title */}
                  <div className="flex items-center gap-4 mb-6">
                    <h2 className="font-poem text-2xl text-ink">{chapter}</h2>
                    <div className="flex-1 h-px bg-gray-200"></div>
                    <span className="text-sm text-gray-400">{paragraphs.length} 则</span>
                  </div>

                  {/* Paragraphs */}
                  <div className="space-y-4">
                    {paragraphs.map((item, index) => {
                      const { speaker, content } = formatDialogue(item.text)
                      
                      return (
                        <article 
                          key={index}
                          onClick={() => setSelectedParagraph(item)}
                          className="group bg-white rounded-2xl border border-gray-200 p-6
                                   hover:border-gold/50 hover:shadow-xl hover:shadow-gold/10
                                   cursor-pointer transition-all duration-300"
                        >
                          {/* Speaker Badge */}
                          {speaker && (
                            <div className="flex items-center gap-2 mb-4">
                              <HiOutlineChat className="w-4 h-4 text-gold" />
                              <span className="text-sm font-medium text-gold bg-gold/10 px-3 py-1 rounded-full">
                                {speaker}
                              </span>
                            </div>
                          )}

                          {/* Content */}
                          <p className="font-poem text-xl md:text-2xl text-gray-700 leading-relaxed group-hover:text-ink transition-colors">
                            {highlightText(speaker ? `"${content}"` : item.text, searchTerm)}
                          </p>

                          {/* Footer */}
                          <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between">
                            <span className="text-sm text-gray-400">
                              {item.chapter} · 第 {item.index + 1} 则
                            </span>
                            <span className="text-sm text-gold opacity-0 group-hover:opacity-100 transition-opacity">
                              点击查看 →
                            </span>
                          </div>
                        </article>
                      )
                    })}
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
      {selectedParagraph && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedParagraph(null)}
        >
          {/* Backdrop */}
          <div className="absolute inset-0 bg-ink/80 backdrop-blur-sm"></div>

          {/* Modal Content */}
          <div 
            className="relative w-full max-w-2xl max-h-[85vh] bg-paper rounded-3xl shadow-2xl 
                     overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="relative px-8 pt-8 pb-6 bg-gradient-to-b from-amber-950 to-gray-900 text-white">
              <button 
                onClick={() => setSelectedParagraph(null)}
                className="absolute top-4 right-4 p-2 text-gray-400 hover:text-white 
                         hover:bg-white/10 rounded-full transition-all"
              >
                <HiOutlineX className="w-6 h-6" />
              </button>

              <div className="text-center">
                <span className="inline-block text-4xl mb-4">📜</span>
                <h2 className="font-poem text-3xl md:text-4xl text-gold mb-3">
                  {selectedParagraph.chapter}
                </h2>
                <p className="text-gray-400">
                  第 {selectedParagraph.index + 1} 则
                </p>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-8 py-10">
              <div className="max-w-lg mx-auto">
                {/* Speaker */}
                {selectedParagraph.speaker && (
                  <div className="flex items-center justify-center gap-2 mb-8">
                    <HiOutlineChat className="w-5 h-5 text-gold" />
                    <span className="font-medium text-gold bg-gold/10 px-4 py-2 rounded-full text-lg">
                      {selectedParagraph.speaker}
                    </span>
                  </div>
                )}

                {/* Content */}
                <p className="font-poem text-2xl md:text-3xl text-ink leading-loose text-center tracking-wider">
                  {highlightText(selectedParagraph.text, searchTerm)}
                </p>

                {/* Divider */}
                <div className="my-10 flex items-center gap-4">
                  <div className="flex-1 h-px bg-gray-200"></div>
                  <span className="text-gray-400">📖</span>
                  <div className="flex-1 h-px bg-gray-200"></div>
                </div>

                {/* Simple Explanation Placeholder */}
                <div className="bg-gray-50 rounded-xl p-6">
                  <h4 className="text-sm font-medium text-gray-500 mb-3">💡 简析</h4>
                  <p className="text-gray-600 leading-relaxed">
                    {selectedParagraph.speaker === '子曰' && '此为孔子之言，'}
                    {selectedParagraph.speaker === '曾子曰' && '此为曾参之言，'}
                    {selectedParagraph.speaker === '有子曰' && '此为有若之言，'}
                    {selectedParagraph.speaker === '子夏曰' && '此为子夏之言，'}
                    {selectedParagraph.speaker === '子贡曰' && '此为子贡之言，'}
                    体现了儒家关于修身、齐家、治国的核心思想。
                  </p>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="px-8 py-6 border-t border-gray-200 bg-gray-50">
              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-500">
                  <span className="text-gold">{selectedParagraph.chapter}</span>
                </div>
                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => setSelectedParagraph(null)}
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