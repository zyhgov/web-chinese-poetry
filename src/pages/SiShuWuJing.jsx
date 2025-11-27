import { useState, useEffect, useRef } from 'react'
import { 
  HiOutlineSearch, 
  HiOutlineX,
  HiOutlineBookOpen,
  HiOutlineChevronUp,
  HiOutlineChevronDown,
  HiOutlineCollection
} from 'react-icons/hi'

// 四书五经书籍配置
const BOOKS_CONFIG = [
  // 四书
  { id: 'daxue', name: '大学', category: '四书', emoji: '📕', file: 'daxue.json', type: 'single' },
  { id: 'zhongyong', name: '中庸', category: '四书', emoji: '📗', file: 'zhongyong.json', type: 'single' },
  { id: 'lunyu', name: '论语', category: '四书', emoji: '📘', file: 'lunyu.json', type: 'chapters' },
  { id: 'mengzi', name: '孟子', category: '四书', emoji: '📙', file: 'mengzi.json', type: 'chapters' },
]

export default function SiShuWuJing() {
  const [books, setBooks] = useState({})
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedBook, setSelectedBook] = useState(null)
  const [selectedChapter, setSelectedChapter] = useState(null)
  const [selectedParagraph, setSelectedParagraph] = useState(null)
  const [isSearchSticky, setIsSearchSticky] = useState(false)
  const [expandedBooks, setExpandedBooks] = useState({})
  
  const heroRef = useRef(null)

  // 页面加载时滚动到顶部
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  // 加载所有书籍数据
  useEffect(() => {
    const loadAllBooks = async () => {
      const loadedBooks = {}
      
      for (const book of BOOKS_CONFIG) {
        try {
          const res = await fetch(`/data/四书五经/${book.file}`)
          const data = await res.json()
          loadedBooks[book.id] = {
            ...book,
            data: data
          }
        } catch (err) {
          console.error(`加载 ${book.name} 失败:`, err)
        }
      }
      
      setBooks(loadedBooks)
      setLoading(false)
    }
    
    loadAllBooks()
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

  // 获取书籍的章节列表
  const getChapters = (book) => {
    if (!book?.data) return []
    
    if (book.type === 'single') {
      // 单章节书籍（大学、中庸）
      return [{
        chapter: book.data.chapter,
        paragraphs: book.data.paragraphs
      }]
    } else {
      // 多章节书籍（论语、孟子）
      return Array.isArray(book.data) ? book.data : []
    }
  }

  // 搜索过滤
  const getSearchResults = () => {
    if (!searchTerm.trim()) return []
    
    const results = []
    
    Object.values(books).forEach(book => {
      const chapters = getChapters(book)
      chapters.forEach(chapter => {
        chapter.paragraphs?.forEach((para, paraIndex) => {
          if (para.includes(searchTerm)) {
            results.push({
              book: book,
              chapter: chapter.chapter,
              paragraph: para,
              paraIndex: paraIndex
            })
          }
        })
      })
    })
    
    return results.slice(0, 50)
  }

  const searchResults = getSearchResults()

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

  // 切换书籍展开
  const toggleBook = (bookId) => {
    setExpandedBooks(prev => ({
      ...prev,
      [bookId]: !prev[bookId]
    }))
  }

  // 按分类组织书籍
  const booksByCategory = {
    '四书': BOOKS_CONFIG.filter(b => b.category === '四书'),
    '五经': BOOKS_CONFIG.filter(b => b.category === '五经'),
  }

  if (loading) {
    return (
      <div className="min-h-screen pt-16 flex items-center justify-center bg-paper">
        <div className="text-center">
          <div className="inline-block w-10 h-10 border-3 border-gold border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-gray-500">正在加载四书五经...</p>
        </div>
      </div>
    )
  }

  return (
    <main className="min-h-screen pt-16 bg-paper">
      {/* Hero Header */}
      <section 
        ref={heroRef}
        className="relative py-20 px-6 bg-gradient-to-b from-amber-950 via-amber-900 to-gray-900 text-white overflow-hidden"
      >
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 text-7xl">📚</div>
          <div className="absolute top-20 right-20 text-5xl">🏛️</div>
          <div className="absolute bottom-10 left-1/4 text-6xl">📜</div>
          <div className="absolute bottom-20 right-10 text-4xl">🎓</div>
        </div>

        <div className="relative max-w-4xl mx-auto text-center">
          <span className="inline-block text-6xl mb-6">📚</span>
          <h1 className="font-poem text-5xl md:text-6xl text-gold mb-4">
            四书五经
          </h1>
          <p className="text-amber-200 mb-3 text-lg">
            儒家经典 · 修身治国
          </p>
          <p className="text-gray-400 max-w-2xl mx-auto leading-relaxed mb-8">
            四书五经是儒家的核心经典，承载着中华民族的思想精髓。
            四书指《大学》《中庸》《论语》《孟子》，
            五经指《诗经》《尚书》《礼记》《周易》《春秋》。
          </p>

          {/* Stats */}
          <div className="flex items-center justify-center gap-8 text-sm">
            <div className="text-center">
              <p className="text-gold font-poem text-3xl">4</p>
              <p className="text-gray-500">四书</p>
            </div>
            <div className="text-center">
              <p className="text-gold font-poem text-3xl">5</p>
              <p className="text-gray-500">五经</p>
            </div>
            <div className="text-center">
              <p className="text-gold font-poem text-3xl">2500+</p>
              <p className="text-gray-500">年历史</p>
            </div>
          </div>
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
        <div className="max-w-5xl mx-auto px-6 py-4">
          <div className="flex items-center gap-4">
            <div className="flex-1 relative">
              <HiOutlineSearch className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="搜索经典名句..."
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
            {searchTerm && (
              <div className="text-sm text-gray-500">
                找到 <span className="text-gold font-medium">{searchResults.length}</span> 条结果
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Spacer */}
      {isSearchSticky && <div className="h-20"></div>}

      {/* Content */}
      <section className="py-8 px-6">
        <div className="max-w-5xl mx-auto">
          
          {/* Search Results */}
          {searchTerm && (
            <div className="mb-12">
              <h2 className="font-poem text-2xl text-ink mb-6 flex items-center gap-2">
                🔍 搜索结果
              </h2>
              
              {searchResults.length === 0 ? (
                <div className="text-center py-12 bg-gray-50 rounded-2xl">
                  <span className="text-4xl mb-4 block">📭</span>
                  <p className="text-gray-500">没有找到相关内容</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {searchResults.map((result, index) => (
                    <article
                      key={index}
                      onClick={() => setSelectedParagraph(result)}
                      className="group bg-white rounded-xl border border-gray-200 p-5
                               hover:border-gold/50 hover:shadow-lg cursor-pointer transition-all duration-300"
                    >
                      <div className="flex items-center gap-2 mb-3">
                        <span className="text-xl">{result.book.emoji}</span>
                        <span className="font-poem text-lg text-gold">{result.book.name}</span>
                        <span className="text-gray-400">·</span>
                        <span className="text-sm text-gray-500">{result.chapter}</span>
                      </div>
                      <p className="font-poem text-lg text-gray-700 leading-relaxed line-clamp-3">
                        {highlightText(result.paragraph, searchTerm)}
                      </p>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Books by Category */}
          {!searchTerm && (
            <div className="space-y-12">
              {Object.entries(booksByCategory).map(([category, categoryBooks]) => (
                categoryBooks.length > 0 && (
                  <div key={category}>
                    <h2 className="font-poem text-2xl text-ink mb-6 flex items-center gap-2">
                      <HiOutlineCollection className="w-5 h-5 text-gold" />
                      {category}
                    </h2>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {categoryBooks.map(bookConfig => {
                        const book = books[bookConfig.id]
                        if (!book) return null
                        
                        const chapters = getChapters(book)
                        const isExpanded = expandedBooks[book.id]
                        
                        return (
                          <div 
                            key={book.id}
                            className="bg-white rounded-2xl border border-gray-200 overflow-hidden"
                          >
                            {/* Book Header */}
                            <div 
                              onClick={() => toggleBook(book.id)}
                              className="flex items-center justify-between p-6 cursor-pointer
                                       hover:bg-gray-50 transition-colors"
                            >
                              <div className="flex items-center gap-4">
                                <span className="text-4xl">{book.emoji}</span>
                                <div>
                                  <h3 className="font-poem text-2xl text-ink">{book.name}</h3>
                                  <p className="text-sm text-gray-500 mt-1">
                                    {chapters.length} 篇 · {book.category}
                                  </p>
                                </div>
                              </div>
                              <HiOutlineChevronDown 
                                className={`w-5 h-5 text-gray-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                              />
                            </div>

                            {/* Chapters */}
                            {isExpanded && (
                              <div className="border-t border-gray-100 p-4 bg-gray-50">
                                <div className="space-y-2 max-h-96 overflow-y-auto">
                                  {chapters.map((chapter, chapterIndex) => (
                                    <button
                                      key={chapterIndex}
                                      onClick={() => setSelectedChapter({ book, chapter })}
                                      className="w-full text-left p-4 bg-white rounded-xl border border-gray-200
                                               hover:border-gold/50 hover:shadow transition-all duration-300
                                               group"
                                    >
                                      <div className="flex items-center justify-between">
                                        <span className="font-poem text-lg text-ink group-hover:text-gold transition-colors">
                                          {chapter.chapter}
                                        </span>
                                        <span className="text-xs text-gray-400">
                                          {chapter.paragraphs?.length || 0} 段
                                        </span>
                                      </div>
                                      <p className="text-sm text-gray-500 mt-2 line-clamp-1">
                                        {chapter.paragraphs?.[0]?.slice(0, 30)}...
                                      </p>
                                    </button>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )
              ))}
            </div>
          )}

          {/* Quick Access Cards */}
          {!searchTerm && (
            <div className="mt-12">
              <h2 className="font-poem text-2xl text-ink mb-6 flex items-center gap-2">
                ✨ 名篇速览
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {/* 大学开篇 */}
                {books.daxue && (
                  <QuoteCard
                    emoji="📕"
                    book="大学"
                    title="大学之道"
                    quote="大學之道，在明明德，在親民，在止於至善。"
                    onClick={() => setSelectedParagraph({
                      book: books.daxue,
                      chapter: '大学',
                      paragraph: books.daxue.data.paragraphs[0]
                    })}
                  />
                )}
                
                {/* 中庸开篇 */}
                {books.zhongyong && (
                  <QuoteCard
                    emoji="📗"
                    book="中庸"
                    title="天命之性"
                    quote="天命之謂性，率性之謂道，修道之謂教。"
                    onClick={() => setSelectedParagraph({
                      book: books.zhongyong,
                      chapter: '中庸',
                      paragraph: books.zhongyong.data.paragraphs[0]
                    })}
                  />
                )}
                
                {/* 孟子名句 */}
                {books.mengzi && (
                  <QuoteCard
                    emoji="📙"
                    book="孟子"
                    title="仁义之道"
                    quote="孟子見梁惠王。王曰：「叟不遠千里而來，亦將有以利吾國乎？」"
                    onClick={() => {
                      const chapters = getChapters(books.mengzi)
                      if (chapters.length > 0) {
                        setSelectedParagraph({
                          book: books.mengzi,
                          chapter: chapters[0].chapter,
                          paragraph: chapters[0].paragraphs[0]
                        })
                      }
                    }}
                  />
                )}
              </div>
            </div>
          )}

          {/* Back to Top */}
          <div className="mt-16 text-center">
            <button 
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="inline-flex items-center gap-2 px-8 py-4 text-gray-500 
                       hover:text-amber-700 hover:bg-amber-50 rounded-full transition-all duration-300"
            >
              <HiOutlineChevronUp className="w-5 h-5" />
              返回顶部
            </button>
          </div>
        </div>
      </section>

      {/* Chapter Modal */}
      {selectedChapter && (
        <ChapterModal
          book={selectedChapter.book}
          chapter={selectedChapter.chapter}
          onClose={() => setSelectedChapter(null)}
          onSelectParagraph={(para) => {
            setSelectedParagraph({
              book: selectedChapter.book,
              chapter: selectedChapter.chapter.chapter,
              paragraph: para
            })
          }}
          highlightText={highlightText}
          searchTerm={searchTerm}
        />
      )}

      {/* Paragraph Modal */}
      {selectedParagraph && (
        <ParagraphModal
          data={selectedParagraph}
          onClose={() => setSelectedParagraph(null)}
          highlightText={highlightText}
          searchTerm={searchTerm}
        />
      )}
    </main>
  )
}

// 名句卡片组件
function QuoteCard({ emoji, book, title, quote, onClick }) {
  return (
    <article
      onClick={onClick}
      className="group bg-white rounded-2xl border border-gray-200 p-6
               hover:border-gold/50 hover:shadow-xl hover:shadow-gold/10
               hover:-translate-y-1 cursor-pointer transition-all duration-300"
    >
      <div className="flex items-center gap-3 mb-4">
        <span className="text-2xl">{emoji}</span>
        <div>
          <p className="font-poem text-lg text-gold">{book}</p>
          <p className="text-xs text-gray-400">{title}</p>
        </div>
      </div>
      <p className="font-poem text-lg text-gray-700 leading-relaxed line-clamp-3">
        {quote}
      </p>
      <div className="mt-4 pt-4 border-t border-gray-100 text-right">
        <span className="text-sm text-gold opacity-0 group-hover:opacity-100 transition-opacity">
          点击阅读 →
        </span>
      </div>
    </article>
  )
}

// 章节弹窗组件
function ChapterModal({ book, chapter, onClose, onSelectParagraph, highlightText, searchTerm }) {
  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-ink/80 backdrop-blur-sm"></div>

      <div 
        className="relative w-full max-w-4xl max-h-[85vh] bg-paper rounded-3xl shadow-2xl 
                 overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="relative px-8 pt-8 pb-6 bg-gradient-to-b from-amber-900 to-gray-900 text-white">
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 p-2 text-gray-400 hover:text-white 
                     hover:bg-white/10 rounded-full transition-all"
          >
            <HiOutlineX className="w-6 h-6" />
          </button>

          <div className="text-center">
            <span className="inline-block text-4xl mb-4">{book.emoji}</span>
            <h2 className="font-poem text-3xl md:text-4xl text-gold mb-2">
              {book.name}
            </h2>
            <p className="text-gray-400">
              {chapter.chapter}
            </p>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-8 py-8">
          <div className="space-y-6">
            {chapter.paragraphs?.map((para, index) => (
              <article
                key={index}
                onClick={() => onSelectParagraph(para)}
                className="p-6 bg-white rounded-xl border border-gray-200
                         hover:border-gold/50 hover:shadow-lg cursor-pointer transition-all duration-300"
              >
                <div className="flex items-start gap-4">
                  <span className="text-sm text-gray-400 bg-gray-100 px-2 py-1 rounded flex-shrink-0">
                    {index + 1}
                  </span>
                  <p className="font-poem text-lg text-gray-700 leading-loose">
                    {highlightText(para, searchTerm)}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="px-8 py-6 border-t border-gray-200 bg-gray-50">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-500">
              共 {chapter.paragraphs?.length || 0} 段
            </div>
            <button 
              onClick={onClose}
              className="px-6 py-2.5 text-gray-600 hover:text-ink hover:bg-gray-200 
                       rounded-full transition-all"
            >
              关闭
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// 段落详情弹窗组件
function ParagraphModal({ data, onClose, highlightText, searchTerm }) {
  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-ink/80 backdrop-blur-sm"></div>

      <div 
        className="relative w-full max-w-3xl max-h-[85vh] bg-paper rounded-3xl shadow-2xl 
                 overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="relative px-8 pt-8 pb-6 bg-gradient-to-b from-amber-900 to-gray-900 text-white">
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 p-2 text-gray-400 hover:text-white 
                     hover:bg-white/10 rounded-full transition-all"
          >
            <HiOutlineX className="w-6 h-6" />
          </button>

          <div className="text-center">
            <span className="inline-block text-4xl mb-4">{data.book.emoji}</span>
            <h2 className="font-poem text-3xl md:text-4xl text-gold mb-2">
              {data.book.name}
            </h2>
            <p className="text-gray-400">
              {data.chapter}
            </p>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-8 py-10">
          <div className="max-w-xl mx-auto">
            <p className="font-poem text-2xl md:text-3xl text-ink leading-loose text-center tracking-wider">
              {highlightText(data.paragraph, searchTerm)}
            </p>

            {/* Divider */}
            <div className="my-10 flex items-center gap-4">
              <div className="flex-1 h-px bg-gray-200"></div>
              <span className="text-gray-400">📖</span>
              <div className="flex-1 h-px bg-gray-200"></div>
            </div>

            {/* Info */}
            <div className="bg-amber-50 rounded-xl p-6 border border-amber-100">
              <h4 className="text-sm font-medium text-amber-700 mb-3">📚 关于此典</h4>
              <p className="text-amber-900/80 leading-relaxed">
                《{data.book.name}》是儒家经典
                {data.book.name === '大学' && '，原为《礼记》中的一篇，后与《中庸》《论语》《孟子》合称"四书"。主要讲述修身、齐家、治国、平天下的道理。'}
                {data.book.name === '中庸' && '，原为《礼记》中的一篇，相传为孔子之孙子思所作。主要讲述中庸之道，即不偏不倚、调和适中的处世原则。'}
                {data.book.name === '论语' && '，是孔子及其弟子的语录汇编，集中体现了孔子的思想主张和教育理念。'}
                {data.book.name === '孟子' && '，是孟子及其门人记录孟子言行的著作，主张性善论和仁政学说。'}
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-8 py-6 border-t border-gray-200 bg-gray-50">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-500 flex items-center gap-2">
              <span>{data.book.emoji}</span>
              <span className="text-gold">{data.book.name}</span>
              <span className="text-gray-300">·</span>
              <span>{data.chapter}</span>
            </div>
            <div className="flex items-center gap-3">
              <button 
                onClick={onClose}
                className="px-6 py-2.5 text-gray-600 hover:text-ink hover:bg-gray-200 
                         rounded-full transition-all"
              >
                关闭
              </button>
              <button className="px-6 py-2.5 bg-amber-700 text-white rounded-full 
                               hover:bg-amber-800 transition-all">
                收藏
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}