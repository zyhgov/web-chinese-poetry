import { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { 
  HiOutlineSearch, 
  HiOutlineX,
  HiOutlineBookOpen,
  HiOutlineChevronUp,
  HiOutlineUser,
  HiOutlineMusicNote,
  HiOutlineCollection,
  HiOutlineStar,
  HiOutlineChevronRight
} from 'react-icons/hi'

// 词集文件列表
const CI_FILES = [
  'ci.song.0.json',
  'ci.song.1000.json',
  'ci.song.2000.json',
  'ci.song.3000.json',
  'ci.song.4000.json',
  'ci.song.5000.json',
  'ci.song.6000.json',
  'ci.song.7000.json',
  'ci.song.8000.json',
  'ci.song.9000.json',
  'ci.song.10000.json',
  'ci.song.11000.json',
  'ci.song.12000.json',
  'ci.song.13000.json',
  'ci.song.14000.json',
  'ci.song.15000.json',
  'ci.song.16000.json',
  'ci.song.17000.json',
  'ci.song.18000.json',
  'ci.song.19000.json',
  'ci.song.20000.json',
  'ci.song.21000.json'
]

export default function SongCi() {
  const navigate = useNavigate()
  
  // 数据状态
  const [sanBaiShou, setSanBaiShou] = useState([])
  const [authors, setAuthors] = useState([])
  const [allCi, setAllCi] = useState([])
  const [loadedFiles, setLoadedFiles] = useState(0)
  
  // UI 状态
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCi, setSelectedCi] = useState(null)
  const [selectedAuthor, setSelectedAuthor] = useState(null)
  const [isSearchSticky, setIsSearchSticky] = useState(false)
  const [activeTab, setActiveTab] = useState('featured') // featured, authors, search
  const [searchResults, setSearchResults] = useState([])
  const [isSearching, setIsSearching] = useState(false)
  
  const heroRef = useRef(null)
  const searchTimeoutRef = useRef(null)

  // 页面加载时滚动到顶部
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  // 加载初始数据（三百首 + 作者）
  useEffect(() => {
    const loadInitialData = async () => {
      try {
        const [sanBaiRes, authorsRes] = await Promise.all([
          fetch('/data/宋词/宋词三百首.json'),
          fetch('/data/宋词/author.song.json')
        ])
        
        const sanBaiData = await sanBaiRes.json()
        const authorsData = await authorsRes.json()
        
        setSanBaiShou(sanBaiData)
        setAuthors(authorsData)
        setLoading(false)
      } catch (err) {
        console.error('加载失败:', err)
        setLoading(false)
      }
    }
    
    loadInitialData()
  }, [])

  // 懒加载全部词集（用于搜索）
  const loadAllCi = useCallback(async () => {
    if (allCi.length > 0 || loadingMore) return
    
    setLoadingMore(true)
    const allData = []
    
    for (let i = 0; i < CI_FILES.length; i++) {
      try {
        const res = await fetch(`/data/宋词/${CI_FILES[i]}`)
        const data = await res.json()
        allData.push(...data)
        setLoadedFiles(i + 1)
      } catch (err) {
        console.error(`加载 ${CI_FILES[i]} 失败:`, err)
      }
    }
    
    setAllCi(allData)
    setLoadingMore(false)
  }, [allCi.length, loadingMore])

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
    if (selectedCi || selectedAuthor) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [selectedCi, selectedAuthor])

  // ESC 关闭弹窗
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setSelectedCi(null)
        setSelectedAuthor(null)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  // 搜索功能（防抖）
  useEffect(() => {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current)
    }

    if (!searchTerm.trim()) {
      setSearchResults([])
      setIsSearching(false)
      return
    }

    setIsSearching(true)
    
    searchTimeoutRef.current = setTimeout(async () => {
      // 先从三百首搜索
      let results = sanBaiShou.filter(ci => 
        ci.author.includes(searchTerm) ||
        ci.rhythmic.includes(searchTerm) ||
        ci.paragraphs.some(p => p.includes(searchTerm))
      )

      // 如果结果少，加载全部数据搜索
      if (results.length < 20) {
        if (allCi.length === 0) {
          await loadAllCi()
        }
        
        const moreResults = allCi.filter(ci => 
          ci.author.includes(searchTerm) ||
          ci.rhythmic.includes(searchTerm) ||
          ci.paragraphs.some(p => p.includes(searchTerm))
        ).slice(0, 100)
        
        // 合并去重
        const existingKeys = new Set(results.map(r => `${r.author}-${r.rhythmic}-${r.paragraphs[0]}`))
        moreResults.forEach(r => {
          const key = `${r.author}-${r.rhythmic}-${r.paragraphs[0]}`
          if (!existingKeys.has(key)) {
            results.push(r)
          }
        })
      }

      setSearchResults(results.slice(0, 50))
      setIsSearching(false)
      setActiveTab('search')
    }, 300)

    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current)
      }
    }
  }, [searchTerm, sanBaiShou, allCi, loadAllCi])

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

  // 获取词人的作品（从三百首）
  const getAuthorWorks = (authorName) => {
    return sanBaiShou.filter(ci => ci.author === authorName)
  }

  // 获取热门词人（按三百首中出现次数排序）
  const getPopularAuthors = () => {
    const authorCounts = {}
    sanBaiShou.forEach(ci => {
      authorCounts[ci.author] = (authorCounts[ci.author] || 0) + 1
    })
    
    return Object.entries(authorCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 12)
      .map(([name, count]) => ({
        name,
        count,
        info: authors.find(a => a.name === name)
      }))
  }

  // 获取热门词牌
  const getPopularRhythmics = () => {
    const rhythmicCounts = {}
    sanBaiShou.forEach(ci => {
      rhythmicCounts[ci.rhythmic] = (rhythmicCounts[ci.rhythmic] || 0) + 1
    })
    
    return Object.entries(rhythmicCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 20)
  }

  const popularAuthors = getPopularAuthors()
  const popularRhythmics = getPopularRhythmics()

  if (loading) {
    return (
      <div className="min-h-screen pt-16 flex items-center justify-center bg-paper">
        <div className="text-center">
          <div className="inline-block w-10 h-10 border-3 border-gold border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-gray-500">正在加载宋词...</p>
        </div>
      </div>
    )
  }

  return (
    <>
      <Helmet>
        <title>宋词精选 - 婉约豪放并举的宋代词汇 | 中华诗词库</title>
        <meta name="description" content="汇聚宋代词汇精品，包括苏轼、辛弃疾、李清照等大家的代表作，包含2.1万首宋词，展现婉约派和豪放派的风采。" />
        <meta name="keywords" content="宋词,苏轼,辛弃疾,李清照,宋词精选,古诗词,词汇查询" />
        <link rel="canonical" href="https://chinese-poetry.zyhorg.cn/songci" />
      </Helmet>

      <main className="min-h-screen pt-16 bg-paper">
      {/* Hero Header */}
      <section 
        ref={heroRef}
        className="relative py-20 px-6 bg-gradient-to-b from-rose-950 to-gray-900 text-white overflow-hidden"
      >
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 text-7xl">🎋</div>
          <div className="absolute top-20 right-20 text-5xl">🌸</div>
          <div className="absolute bottom-10 left-1/4 text-6xl">🌙</div>
          <div className="absolute bottom-20 right-10 text-4xl">🍃</div>
        </div>

        <div className="relative max-w-4xl mx-auto text-center">
          <span className="inline-block text-6xl mb-6">🎋</span>
          <h1 className="font-poem text-5xl md:text-6xl text-gold mb-4">
            宋词
          </h1>
          <p className="text-rose-200 mb-3 text-lg">
            两宋 · 词人风华
          </p>
          <p className="text-gray-400 max-w-2xl mx-auto leading-relaxed mb-8">
            宋词是中国古代文学皇冠上光辉夺目的明珠，与唐诗争奇，与元曲斗艳。
            以姹紫嫣红、千姿百态的丰神，与唐诗争奇，与元曲斗妍。
          </p>

          {/* Stats */}
          <div className="flex items-center justify-center gap-8 text-sm">
            <div className="text-center">
              <p className="text-gold font-poem text-3xl">{sanBaiShou.length}</p>
              <p className="text-gray-500">三百首精选</p>
            </div>
            <div className="text-center">
              <p className="text-gold font-poem text-3xl">{authors.length}</p>
              <p className="text-gray-500">词人</p>
            </div>
            <div className="text-center">
              <p className="text-gold font-poem text-3xl">21000+</p>
              <p className="text-gray-500">全宋词</p>
            </div>
          </div>
        </div>
      </section>

      {/* Search & Tab Bar */}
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
                placeholder="搜索词人、词牌、内容..."
                className="w-full pl-12 pr-10 py-3.5 bg-white rounded-xl border border-gray-200 
                         focus:border-gold focus:ring-2 focus:ring-gold/20 outline-none transition-all duration-300
                         text-lg"
              />
              {searchTerm && (
                <button 
                  onClick={() => { setSearchTerm(''); setActiveTab('featured'); }}
                  className="absolute right-4 top-1/2 -translate-y-1/2 p-1.5 text-gray-400 
                           hover:text-gray-600 hover:bg-gray-100 rounded-full transition-all"
                >
                  <HiOutlineX className="w-4 h-4" />
                </button>
              )}
            </div>
            
            {/* Loading indicator */}
            {(isSearching || loadingMore) && (
              <div className="flex items-center gap-2 text-gray-500">
                <div className="w-4 h-4 border-2 border-gold border-t-transparent rounded-full animate-spin"></div>
                <span className="text-sm">
                  {loadingMore ? `加载中 ${loadedFiles}/${CI_FILES.length}` : '搜索中...'}
                </span>
              </div>
            )}
          </div>

          {/* Tabs */}
          <div className="flex items-center gap-2 border-b border-gray-200">
            <button
              onClick={() => { setActiveTab('featured'); setSearchTerm(''); }}
              className={`flex items-center gap-2 px-4 py-3 text-sm border-b-2 transition-all ${
                activeTab === 'featured' 
                  ? 'border-gold text-gold' 
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <HiOutlineStar className="w-4 h-4" />
              三百首精选
            </button>
            <button
              onClick={() => setActiveTab('authors')}
              className={`flex items-center gap-2 px-4 py-3 text-sm border-b-2 transition-all ${
                activeTab === 'authors' 
                  ? 'border-gold text-gold' 
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <HiOutlineUser className="w-4 h-4" />
              词人
            </button>
            <button
              onClick={() => setActiveTab('rhythmic')}
              className={`flex items-center gap-2 px-4 py-3 text-sm border-b-2 transition-all ${
                activeTab === 'rhythmic' 
                  ? 'border-gold text-gold' 
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <HiOutlineMusicNote className="w-4 h-4" />
              词牌
            </button>
            {searchResults.length > 0 && (
              <button
                onClick={() => setActiveTab('search')}
                className={`flex items-center gap-2 px-4 py-3 text-sm border-b-2 transition-all ${
                  activeTab === 'search' 
                    ? 'border-gold text-gold' 
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <HiOutlineCollection className="w-4 h-4" />
                搜索结果 ({searchResults.length})
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Spacer */}
      {isSearchSticky && <div className="h-36"></div>}

      {/* Content */}
      <section className="py-8 px-6">
        <div className="max-w-5xl mx-auto">
          
          {/* Featured Tab - 三百首精选 */}
          {activeTab === 'featured' && (
            <div className="space-y-12">
              {/* Popular Authors */}
              <div>
                <h2 className="font-poem text-2xl text-ink mb-6 flex items-center gap-2">
                  <HiOutlineUser className="w-5 h-5 text-gold" />
                  名家词作
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                  {popularAuthors.map(({ name, count, info }) => (
                    <button
                      key={name}
                      onClick={() => setSelectedAuthor({ name, info, works: getAuthorWorks(name) })}
                      className="group p-4 bg-white rounded-xl border border-gray-200 text-left
                               hover:border-gold/50 hover:shadow-lg hover:shadow-gold/10
                               hover:-translate-y-1 transition-all duration-300"
                    >
                      <p className="font-poem text-lg text-ink group-hover:text-gold transition-colors">
                        {name}
                      </p>
                      <p className="text-xs text-gray-400 mt-1">{count} 首</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Ci List */}
              <div>
                <h2 className="font-poem text-2xl text-ink mb-6 flex items-center gap-2">
                  <HiOutlineStar className="w-5 h-5 text-gold" />
                  宋词三百首
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {sanBaiShou.map((ci, index) => (
                    <CiCard 
                      key={index} 
                      ci={ci} 
                      onClick={() => {
                        const titleField = ci.title || ci.rhythmic || ci.name
                        const ciId = `${ci.author}-${titleField}`
                        navigate(`/poem/${encodeURIComponent(ciId)}`)
                      }}
                      highlightText={highlightText}
                      searchTerm=""
                    />
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Authors Tab */}
          {activeTab === 'authors' && (
            <div>
              <h2 className="font-poem text-2xl text-ink mb-6">
                全部词人 ({authors.length})
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                {authors.map((author, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedAuthor({ 
                      name: author.name, 
                      info: author, 
                      works: getAuthorWorks(author.name) 
                    })}
                    className="group p-4 bg-white rounded-xl border border-gray-200 text-left
                             hover:border-gold/50 hover:shadow-lg hover:shadow-gold/10
                             transition-all duration-300"
                  >
                    <p className="font-poem text-lg text-ink group-hover:text-gold transition-colors">
                      {author.name}
                    </p>
                    <p className="text-xs text-gray-400 mt-1 line-clamp-1">
                      {author.short_description?.slice(0, 20)}...
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Rhythmic Tab */}
          {activeTab === 'rhythmic' && (
            <div>
              <h2 className="font-poem text-2xl text-ink mb-6">
                热门词牌
              </h2>
              <div className="flex flex-wrap gap-3">
                {popularRhythmics.map(([rhythmic, count]) => (
                  <button
                    key={rhythmic}
                    onClick={() => { setSearchTerm(rhythmic); }}
                    className="group px-4 py-2 bg-white rounded-full border border-gray-200
                             hover:border-gold hover:bg-gold/5 transition-all duration-300"
                  >
                    <span className="font-poem text-ink group-hover:text-gold transition-colors">
                      {rhythmic}
                    </span>
                    <span className="text-xs text-gray-400 ml-2">({count})</span>
                  </button>
                ))}
              </div>
              
              {/* All Rhythmics from 三百首 */}
              <div className="mt-8">
                <h3 className="text-lg text-gray-600 mb-4">按词牌浏览</h3>
                <div className="space-y-6">
                  {popularRhythmics.slice(0, 10).map(([rhythmic]) => {
                    const ciList = sanBaiShou.filter(ci => ci.rhythmic === rhythmic)
                    return (
                      <div key={rhythmic}>
                        <h4 className="font-poem text-xl text-gold mb-3 flex items-center gap-2">
                          <HiOutlineMusicNote className="w-4 h-4" />
                          {rhythmic}
                          <span className="text-sm text-gray-400">({ciList.length})</span>
                        </h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                          {ciList.map((ci, index) => (
                            <CiCard 
                              key={index} 
                              ci={ci} 
                              onClick={() => {
                                const ciId = `${ci.author}-${ci.rhythmic}`
                                navigate(`/poem/${encodeURIComponent(ciId)}`)
                              }}
                              highlightText={highlightText}
                              searchTerm={searchQuery}
                              compact
                            />
                          ))}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Search Results Tab */}
          {activeTab === 'search' && (
            <div>
              <h2 className="font-poem text-2xl text-ink mb-6">
                搜索结果："{searchTerm}" ({searchResults.length})
              </h2>
              {searchResults.length === 0 ? (
                <div className="text-center py-20">
                  <span className="text-6xl mb-6 block">📭</span>
                  <p className="text-gray-500 text-lg">没有找到相关词作</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {searchResults.map((ci, index) => (
                    <CiCard 
                      key={index} 
                      ci={ci} 
                      onClick={() => {
                        const titleField = ci.title || ci.rhythmic || ci.name
                        const ciId = `${ci.author}-${titleField}`
                        navigate(`/poem/${encodeURIComponent(ciId)}`)
                      }}
                      highlightText={highlightText}
                      searchTerm={searchQuery}
                    />
                  ))}
                </div>
              )}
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

      {/* Ci Detail Modal */}
      {selectedCi && (
        <CiModal 
          ci={selectedCi} 
          author={authors.find(a => a.name === selectedCi.author)}
          onClose={() => setSelectedCi(null)}
          highlightText={highlightText}
          searchTerm={searchTerm}
          navigate={navigate}
        />
      )}

      {/* Author Modal */}
      {selectedAuthor && (
        <AuthorModal 
          author={selectedAuthor}
          onClose={() => setSelectedAuthor(null)}
          onSelectCi={(ci) => { setSelectedAuthor(null); setSelectedCi(ci); }}
        />
      )}
      </main>
    </>
  )
}

// 词卡片组件
function CiCard({ ci, onClick, highlightText, searchTerm, compact = false }) {
  return (
    <article 
      onClick={onClick}
      className={`group bg-white rounded-2xl border border-gray-200 
               hover:border-gold/50 hover:shadow-xl hover:shadow-gold/10
               hover:-translate-y-1 cursor-pointer transition-all duration-300
               ${compact ? 'p-4' : 'p-5'}`}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className={`font-poem text-ink group-hover:text-gold transition-colors ${compact ? 'text-lg' : 'text-xl'}`}>
            {highlightText(ci.rhythmic, searchTerm)}
          </h3>
          <p className="text-sm text-gray-500 mt-1">
            {highlightText(ci.author, searchTerm)}
          </p>
        </div>
        <HiOutlineBookOpen className="w-4 h-4 text-gray-300 group-hover:text-gold transition-colors flex-shrink-0" />
      </div>

      {/* Preview */}
      <div className={`font-poem text-gray-600 leading-relaxed ${compact ? 'text-base' : 'text-lg'}`}>
        <p className="line-clamp-2">
          {highlightText(ci.paragraphs.slice(0, 2).join(''), searchTerm)}
        </p>
      </div>

      {/* Tags */}
      {ci.tags && ci.tags.length > 0 && (
        <div className="mt-3 flex items-center gap-2">
          {ci.tags.map((tag, i) => (
            <span key={i} className="text-xs bg-gold/10 text-gold px-2 py-0.5 rounded-full">
              {tag}
            </span>
          ))}
        </div>
      )}
    </article>
  )
}

// 词详情弹窗
function CiModal({ ci, author, onClose, highlightText, searchTerm, navigate }) {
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
        <div className="relative px-8 pt-8 pb-6 bg-gradient-to-b from-rose-950 to-gray-900 text-white">
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 p-2 text-gray-400 hover:text-white 
                     hover:bg-white/10 rounded-full transition-all"
          >
            <HiOutlineX className="w-6 h-6" />
          </button>

          <div className="text-center">
            <span className="inline-block text-4xl mb-4">📜</span>
            <h2 className="font-poem text-4xl md:text-5xl text-gold mb-3">
              {ci.rhythmic}
            </h2>
            <p className="text-gray-400">
              〔宋〕{ci.author}
            </p>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-8 py-10">
          <div className="max-w-xl mx-auto">
            {/* Content */}
            <div className="font-poem text-2xl md:text-3xl text-ink leading-loose text-center space-y-3">
              {ci.paragraphs.map((line, i) => (
                <p key={i} className="tracking-wider">
                  {highlightText(line, searchTerm)}
                </p>
              ))}
            </div>

            {/* Author Info */}
            {author && (
              <>
                <div className="my-10 flex items-center gap-4">
                  <div className="flex-1 h-px bg-gray-200"></div>
                  <span className="text-gray-400">📖</span>
                  <div className="flex-1 h-px bg-gray-200"></div>
                </div>

                <div className="bg-gray-50 rounded-xl p-6">
                  <h4 className="text-sm font-medium text-gray-500 mb-3 flex items-center gap-2">
                    <HiOutlineUser className="w-4 h-4" />
                    关于词人
                  </h4>
                  <p className="font-poem text-xl text-gold mb-2">{author.name}</p>
                  <p className="text-gray-600 text-sm leading-relaxed">
                    {author.short_description || author.description?.slice(0, 150) + '...'}
                  </p>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-8 py-6 border-t border-gray-200 bg-gray-50">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-500 flex items-center gap-2">
              <HiOutlineMusicNote className="w-4 h-4 text-gold" />
              <span>{ci.rhythmic}</span>
              {ci.tags && ci.tags.map((tag, i) => (
                <span key={i} className="bg-gold/10 text-gold px-2 py-0.5 rounded-full text-xs">
                  {tag}
                </span>
              ))}
            </div>
            <div className="flex items-center gap-3">
              <button 
                onClick={onClose}
                className="px-6 py-2.5 text-gray-600 hover:text-ink hover:bg-gray-200 
                         rounded-full transition-all"
              >
                关闭
              </button>
              <button 
                onClick={() => {
                  const titleField = ci.title || ci.rhythmic || ci.name
                  const ciId = `${ci.author}-${titleField}`
                  navigate(`/poem/${encodeURIComponent(ciId)}`)
                  onClose()
                }}
                className="px-6 py-2.5 bg-gold text-ink hover:bg-gold/80 
                         rounded-full transition-all font-medium"
              >
                查看详情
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
  )
}

// 词人详情弹窗
function AuthorModal({ author, onClose, onSelectCi }) {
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
        <div className="relative px-8 pt-8 pb-6 bg-gradient-to-b from-rose-950 to-gray-900 text-white">
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 p-2 text-gray-400 hover:text-white 
                     hover:bg-white/10 rounded-full transition-all"
          >
            <HiOutlineX className="w-6 h-6" />
          </button>

          <div className="text-center">
            <span className="inline-block text-4xl mb-4">👤</span>
            <h2 className="font-poem text-4xl md:text-5xl text-gold mb-3">
              {author.name}
            </h2>
            <p className="text-gray-400">
              {author.works?.length || 0} 首词作
            </p>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-8 py-8">
          {/* Author Description */}
          {author.info && (
            <div className="bg-gray-50 rounded-xl p-6 mb-8">
              <p className="text-gray-600 leading-relaxed">
                {author.info.description || author.info.short_description}
              </p>
            </div>
          )}

          {/* Works */}
          {author.works && author.works.length > 0 ? (
            <div>
              <h3 className="font-poem text-xl text-ink mb-4 flex items-center gap-2">
                <HiOutlineCollection className="w-5 h-5 text-gold" />
                词作列表
              </h3>
              <div className="space-y-3">
                {author.works.map((ci, index) => (
                  <button
                    key={index}
                    onClick={() => onSelectCi(ci)}
                    className="w-full p-4 bg-white rounded-xl border border-gray-200 text-left
                             hover:border-gold/50 hover:shadow-lg transition-all duration-300
                             flex items-center justify-between group"
                  >
                    <div>
                      <p className="font-poem text-lg text-ink group-hover:text-gold transition-colors">
                        {ci.rhythmic}
                      </p>
                      <p className="text-sm text-gray-500 mt-1 line-clamp-1">
                        {ci.paragraphs[0]}
                      </p>
                    </div>
                    <HiOutlineChevronRight className="w-5 h-5 text-gray-300 group-hover:text-gold transition-colors" />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-10 text-gray-500">
              <p>三百首精选中暂无该词人作品</p>
              <p className="text-sm mt-2">可通过搜索查找全部词作</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-8 py-6 border-t border-gray-200 bg-gray-50">
          <div className="flex items-center justify-end gap-3">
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