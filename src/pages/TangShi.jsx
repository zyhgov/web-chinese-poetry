import { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { CategoryPageWithSEO } from '../components/SEOWrapper'
import { 
  HiOutlineSearch, 
  HiOutlineX,
  HiOutlineBookOpen,
  HiOutlineChevronUp,
  HiOutlineChevronDown,
  HiOutlineUser,
  HiOutlineStar,
  HiOutlineCollection,
  HiOutlineRefresh,
  HiOutlineFilter,
  HiOutlineAdjustments,
  HiOutlineTag
} from 'react-icons/hi'

// 唐诗文件列表
const TANG_FILES = Array.from({ length: 58 }, (_, i) => `poet.tang.${i * 1000}.json`)

// 宋诗文件列表（采样加载）
const SONG_FILES_SAMPLE = Array.from({ length: 10 }, (_, i) => `poet.song.${i * 1000}.json`)

// 常见诗体分类
const POEM_TYPES = [
  { key: '五言绝句', label: '五言绝句', keywords: ['五言绝句'] },
  { key: '七言绝句', label: '七言绝句', keywords: ['七言绝句'] },
  { key: '五言律诗', label: '五言律诗', keywords: ['五言律诗'] },
  { key: '七言律诗', label: '七言律诗', keywords: ['七言律诗'] },
  { key: '五言古诗', label: '五言古诗', keywords: ['五言古诗'] },
  { key: '七言古诗', label: '七言古诗', keywords: ['七言古诗'] },
  { key: '乐府', label: '乐府', keywords: ['乐府'] },
]

// 常见主题分类
const POEM_THEMES = [
  { key: '写景', label: '写景', keywords: ['写景'] },
  { key: '咏物', label: '咏物', keywords: ['咏物'] },
  { key: '抒情', label: '抒情', keywords: ['抒情'] },
  { key: '思乡', label: '思乡', keywords: ['思乡', '怀乡'] },
  { key: '送别', label: '送别', keywords: ['送别', '离别'] },
  { key: '边塞', label: '边塞', keywords: ['边塞'] },
  { key: '战争', label: '战争', keywords: ['战争'] },
  { key: '田园', label: '田园', keywords: ['田园', '山水'] },
  { key: '爱情', label: '爱情', keywords: ['爱情', '闺怨'] },
  { key: '哲理', label: '哲理', keywords: ['哲理'] },
]

// 著名诗人
const FAMOUS_POETS = {
  tang: ['李白', '杜甫', '王維', '白居易', '李商隱', '杜牧', '孟浩然', '王昌齡', '韓愈', '柳宗元', '劉禹錫', '元稹', '賈島', '李賀', '韋應物', '岑參', '高適', '王之渙', '張九齡', '駱賓王'],
  song: ['蘇軾', '陸游', '辛棄疾', '李清照', '歐陽修', '王安石', '黃庭堅', '楊萬里', '范成大', '朱熹', '秦觀', '周邦彥', '晏殊', '晏幾道', '柳永', '張先', '賀鑄', '姜夔', '吳文英', '史達祖']
}

export default function TangShi() {
  const navigate = useNavigate()
  
  // 数据状态
  const [tangSanBaiShou, setTangSanBaiShou] = useState([])
  const [tangAuthors, setTangAuthors] = useState([])
  const [songAuthors, setSongAuthors] = useState([])
  const [loadedTangPoems, setLoadedTangPoems] = useState([])
  const [loadedSongPoems, setLoadedSongPoems] = useState([])
  const [tangFilesLoaded, setTangFilesLoaded] = useState(0)
  const [songFilesLoaded, setSongFilesLoaded] = useState(0)
  
  // UI 状态
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [selectedPoem, setSelectedPoem] = useState(null)
  const [selectedAuthor, setSelectedAuthor] = useState(null)
  const [isSearchSticky, setIsSearchSticky] = useState(false)
  const [activeTab, setActiveTab] = useState('featured')
  const [displayCount, setDisplayCount] = useState(60)
  const [showAdvancedFilter, setShowAdvancedFilter] = useState(false)
  
  // 筛选状态
  const [filters, setFilters] = useState({
    keyword: '',
    dynasty: 'all', // all, tang, song
    author: '',
    poemType: '',
    theme: '',
    titleOnly: false,
    contentOnly: false,
  })
  
  const heroRef = useRef(null)
  const searchTimeoutRef = useRef(null)

  // 页面加载时滚动到顶部
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  // 加载初始数据
  useEffect(() => {
    const loadInitialData = async () => {
      try {
        const [sanBaiRes, tangAuthorsRes, songAuthorsRes] = await Promise.all([
          fetch('/data/全唐诗/唐诗三百首.json'),
          fetch('/data/全唐诗/authors.tang.json'),
          fetch('/data/全唐诗/authors.song.json')
        ])
        
        setTangSanBaiShou(await sanBaiRes.json())
        setTangAuthors(await tangAuthorsRes.json())
        setSongAuthors(await songAuthorsRes.json())
        
        // 加载前几个唐诗文件
        const initialTangPoems = []
        for (let i = 0; i < 5; i++) {
          try {
            const res = await fetch(`/data/全唐诗/${TANG_FILES[i]}`)
            const data = await res.json()
            initialTangPoems.push(...data.map(p => ({ ...p, dynasty: '唐' })))
          } catch (err) {
            console.error(`加载 ${TANG_FILES[i]} 失败`)
          }
        }
        setLoadedTangPoems(initialTangPoems)
        setTangFilesLoaded(5)
        
        setLoading(false)
      } catch (err) {
        console.error('加载失败:', err)
        setLoading(false)
      }
    }
    
    loadInitialData()
  }, [])

  // 加载更多唐诗
  const loadMoreTang = useCallback(async () => {
    if (loadingMore || tangFilesLoaded >= TANG_FILES.length) return
    
    setLoadingMore(true)
    const newPoems = []
    const endIndex = Math.min(tangFilesLoaded + 5, TANG_FILES.length)
    
    for (let i = tangFilesLoaded; i < endIndex; i++) {
      try {
        const res = await fetch(`/data/全唐诗/${TANG_FILES[i]}`)
        const data = await res.json()
        newPoems.push(...data.map(p => ({ ...p, dynasty: '唐' })))
      } catch (err) {
        console.error(`加载 ${TANG_FILES[i]} 失败`)
      }
    }
    
    setLoadedTangPoems(prev => [...prev, ...newPoems])
    setTangFilesLoaded(endIndex)
    setLoadingMore(false)
  }, [loadingMore, tangFilesLoaded])

  // 加载宋诗
  const loadSongPoems = useCallback(async () => {
    if (loadedSongPoems.length > 0 || loadingMore) return
    
    setLoadingMore(true)
    const poems = []
    
    for (const file of SONG_FILES_SAMPLE) {
      try {
        const res = await fetch(`/data/全唐诗/${file}`)
        const data = await res.json()
        poems.push(...data.map(p => ({ ...p, dynasty: '宋' })))
      } catch (err) {
        console.error(`加载 ${file} 失败`)
      }
    }
    
    setLoadedSongPoems(poems)
    setSongFilesLoaded(SONG_FILES_SAMPLE.length)
    setLoadingMore(false)
  }, [loadedSongPoems.length, loadingMore])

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

  // 弹窗控制
  useEffect(() => {
    if (selectedPoem || selectedAuthor) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => { document.body.style.overflow = '' }
  }, [selectedPoem, selectedAuthor])

  // ESC 关闭弹窗
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setSelectedPoem(null)
        setSelectedAuthor(null)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  // 更新筛选条件
  const updateFilter = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }))
    setDisplayCount(60) // 重置显示数量
  }

  // 清除所有筛选
  const clearFilters = () => {
    setFilters({
      keyword: '',
      dynasty: 'all',
      author: '',
      poemType: '',
      theme: '',
      titleOnly: false,
      contentOnly: false,
    })
    setDisplayCount(60)
  }

  // 判断是否有筛选条件
  const hasFilters = useMemo(() => {
    return filters.keyword || 
           filters.dynasty !== 'all' || 
           filters.author || 
           filters.poemType || 
           filters.theme
  }, [filters])

  // 筛选诗词
  const filteredPoems = useMemo(() => {
    let poems = []
    
    // 根据 Tab 和朝代筛选确定数据源
    if (activeTab === 'featured') {
      poems = tangSanBaiShou.map(p => ({ ...p, dynasty: '唐', source: '唐诗三百首' }))
    } else if (activeTab === 'tang') {
      poems = loadedTangPoems
    } else if (activeTab === 'song') {
      poems = loadedSongPoems
    } else {
      // 搜索时合并所有数据
      poems = [
        ...tangSanBaiShou.map(p => ({ ...p, dynasty: '唐', source: '唐诗三百首' })),
        ...loadedTangPoems,
        ...loadedSongPoems
      ]
    }

    // 朝代筛选
    if (filters.dynasty !== 'all') {
      poems = poems.filter(p => p.dynasty === filters.dynasty)
    }

    // 关键词搜索
    if (filters.keyword) {
      const keyword = filters.keyword.toLowerCase()
      poems = poems.filter(p => {
        if (filters.titleOnly) {
          return p.title?.toLowerCase().includes(keyword)
        }
        if (filters.contentOnly) {
          return p.paragraphs?.some(para => para.toLowerCase().includes(keyword))
        }
        return p.title?.toLowerCase().includes(keyword) ||
               p.author?.toLowerCase().includes(keyword) ||
               p.paragraphs?.some(para => para.toLowerCase().includes(keyword))
      })
    }

    // 作者筛选
    if (filters.author) {
      poems = poems.filter(p => p.author?.includes(filters.author))
    }

    // 诗体筛选（通过 tags）
    if (filters.poemType) {
      const typeConfig = POEM_TYPES.find(t => t.key === filters.poemType)
      if (typeConfig) {
        poems = poems.filter(p => 
          p.tags?.some(tag => typeConfig.keywords.some(k => tag.includes(k)))
        )
      }
    }

    // 主题筛选（通过 tags）
    if (filters.theme) {
      const themeConfig = POEM_THEMES.find(t => t.key === filters.theme)
      if (themeConfig) {
        poems = poems.filter(p => 
          p.tags?.some(tag => themeConfig.keywords.some(k => tag.includes(k)))
        )
      }
    }

    // 去重（根据 id 或 title+author）
    const seen = new Set()
    poems = poems.filter(p => {
      const key = p.id || `${p.title}-${p.author}`
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })

    return poems
  }, [activeTab, tangSanBaiShou, loadedTangPoems, loadedSongPoems, filters])

  // 高亮关键词
  const highlightText = (text, keyword) => {
    if (!keyword || !text) return text
    const parts = text.split(new RegExp(`(${keyword})`, 'gi'))
    return parts.map((part, index) => 
      part.toLowerCase() === keyword.toLowerCase() ? (
        <span key={index} className="bg-gold/30 text-gold px-0.5 rounded">{part}</span>
      ) : part
    )
  }

  // 获取作者统计
  const getAuthorStats = useCallback((poems) => {
    const counts = {}
    poems.forEach(p => {
      if (p.author) {
        counts[p.author] = (counts[p.author] || 0) + 1
      }
    })
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 30)
  }, [])

  // 获取标签统计
  const getTagStats = useCallback((poems) => {
    const counts = {}
    poems.forEach(p => {
      p.tags?.forEach(tag => {
        counts[tag] = (counts[tag] || 0) + 1
      })
    })
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 20)
  }, [])

  const authorStats = useMemo(() => getAuthorStats(filteredPoems), [filteredPoems, getAuthorStats])
  const tagStats = useMemo(() => getTagStats(tangSanBaiShou), [tangSanBaiShou, getTagStats])

  // 加载更多显示
  const loadMoreDisplay = () => {
    setDisplayCount(prev => prev + 60)
  }

  // 切换到搜索 Tab
  useEffect(() => {
    if (hasFilters && activeTab === 'featured') {
      setActiveTab('search')
    }
  }, [hasFilters])

  if (loading) {
    return (
      <div className="min-h-screen pt-16 flex items-center justify-center bg-paper">
        <div className="text-center">
          <div className="inline-block w-10 h-10 border-3 border-gold border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-gray-500">正在加载全唐诗...</p>
        </div>
      </div>
    )
  }

  return (
    <>
      <Helmet>
        <title>全唐诗 - 唐代诗歌经典之作 | 中华诗词库</title>
        <meta name="description" content="精选唐代诗歌经典之作，包含李白、杜甫、白居易等著名诗人的5.5万首作品，提供全文搜索、作者查询、诗词鉴赏等功能。" />
        <meta name="keywords" content="唐诗,全唐诗,李白,杜甫,白居易,唐诗三百首,古诗词,诗词查询" />
        <link rel="canonical" href="https://chinese-poetry.zyhorg.cn/tangshi" />
      </Helmet>
      
      <main className="min-h-screen pt-16 bg-paper">
      {/* Hero Header */}
      <section 
        ref={heroRef}
        className="relative py-20 px-6 bg-gradient-to-b from-red-950 via-red-900 to-gray-900 text-white overflow-hidden"
      >
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 text-7xl">📜</div>
          <div className="absolute top-20 right-20 text-5xl">🏯</div>
          <div className="absolute bottom-10 left-1/4 text-6xl">🌸</div>
          <div className="absolute bottom-20 right-10 text-4xl">🎑</div>
        </div>

        <div className="relative max-w-4xl mx-auto text-center">
          <span className="inline-block text-6xl mb-6">📜</span>
          <h1 className="font-poem text-5xl md:text-6xl text-gold mb-4">
            全唐诗
          </h1>
          <p className="text-red-200 mb-3 text-lg">
            唐宋诗词 · 千古绝唱
          </p>
          <p className="text-gray-400 max-w-2xl mx-auto leading-relaxed mb-8">
            收录《全唐诗》《全宋诗》等诗集，涵盖唐宋两代数十万首诗作
          </p>

          <div className="flex items-center justify-center gap-6 text-sm">
            <div className="text-center px-4">
              <p className="text-gold font-poem text-2xl">57,000+</p>
              <p className="text-gray-500">唐诗</p>
            </div>
            <div className="w-px h-10 bg-gray-700"></div>
            <div className="text-center px-4">
              <p className="text-gold font-poem text-2xl">254,000+</p>
              <p className="text-gray-500">宋诗</p>
            </div>
            <div className="w-px h-10 bg-gray-700"></div>
            <div className="text-center px-4">
              <p className="text-gold font-poem text-2xl">{tangAuthors.length + songAuthors.length}</p>
              <p className="text-gray-500">诗人</p>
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
          {/* Main Search Row */}
          <div className="flex items-center gap-3 mb-3">
            {/* Search Input */}
            <div className="flex-1 relative">
              <HiOutlineSearch className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={filters.keyword}
                onChange={(e) => updateFilter('keyword', e.target.value)}
                placeholder="搜索诗名、诗人、内容..."
                className="w-full pl-12 pr-10 py-3 bg-white rounded-xl border border-gray-200 
                         focus:border-gold focus:ring-2 focus:ring-gold/20 outline-none transition-all"
              />
              {filters.keyword && (
                <button 
                  onClick={() => updateFilter('keyword', '')}
                  className="absolute right-4 top-1/2 -translate-y-1/2 p-1 text-gray-400 
                           hover:text-gray-600 rounded-full transition-all"
                >
                  <HiOutlineX className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Dynasty Quick Filter */}
            <div className="flex items-center bg-white rounded-xl border border-gray-200 p-1">
              {[
                { key: 'all', label: '全部' },
                { key: '唐', label: '唐诗' },
                { key: '宋', label: '宋诗' },
              ].map(item => (
                <button
                  key={item.key}
                  onClick={() => {
                    updateFilter('dynasty', item.key)
                    if (item.key === '宋') loadSongPoems()
                  }}
                  className={`px-4 py-2 rounded-lg text-sm transition-all ${
                    filters.dynasty === item.key
                      ? 'bg-red-600 text-white'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {/* Advanced Filter Toggle */}
            <button
              onClick={() => setShowAdvancedFilter(!showAdvancedFilter)}
              className={`flex items-center gap-2 px-4 py-3 rounded-xl border transition-all ${
                showAdvancedFilter || hasFilters
                  ? 'bg-gold/10 border-gold text-gold'
                  : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'
              }`}
            >
              <HiOutlineAdjustments className="w-5 h-5" />
              <span className="hidden sm:inline">筛选</span>
              {hasFilters && (
                <span className="w-2 h-2 bg-gold rounded-full"></span>
              )}
            </button>
          </div>

          {/* Advanced Filters */}
          {showAdvancedFilter && (
            <div className="bg-white rounded-xl border border-gray-200 p-4 mb-3 space-y-4">
              {/* Row 1: Author & Search Options */}
              <div className="flex flex-wrap items-center gap-4">
                {/* Author Filter */}
                <div className="flex items-center gap-2">
                  <HiOutlineUser className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-500">诗人：</span>
                  <input
                    type="text"
                    value={filters.author}
                    onChange={(e) => updateFilter('author', e.target.value)}
                    placeholder="输入诗人名"
                    className="w-32 px-3 py-1.5 text-sm bg-gray-50 rounded-lg border border-gray-200
                             focus:border-gold outline-none"
                  />
                </div>

                {/* Search Options */}
                <div className="flex items-center gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={filters.titleOnly}
                      onChange={(e) => {
                        updateFilter('titleOnly', e.target.checked)
                        if (e.target.checked) updateFilter('contentOnly', false)
                      }}
                      className="w-4 h-4 text-gold rounded border-gray-300 focus:ring-gold"
                    />
                    <span className="text-sm text-gray-600">仅标题</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={filters.contentOnly}
                      onChange={(e) => {
                        updateFilter('contentOnly', e.target.checked)
                        if (e.target.checked) updateFilter('titleOnly', false)
                      }}
                      className="w-4 h-4 text-gold rounded border-gray-300 focus:ring-gold"
                    />
                    <span className="text-sm text-gray-600">仅内容</span>
                  </label>
                </div>
              </div>

              {/* Row 2: Poem Type */}
              <div className="flex items-start gap-2">
                <HiOutlineTag className="w-4 h-4 text-gray-400 mt-1" />
                <span className="text-sm text-gray-500 mt-0.5">诗体：</span>
                <div className="flex flex-wrap gap-2">
                  {POEM_TYPES.map(type => (
                    <button
                      key={type.key}
                      onClick={() => updateFilter('poemType', filters.poemType === type.key ? '' : type.key)}
                      className={`px-3 py-1 text-xs rounded-full transition-all ${
                        filters.poemType === type.key
                          ? 'bg-red-600 text-white'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {type.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Row 3: Theme */}
              <div className="flex items-start gap-2">
                <HiOutlineFilter className="w-4 h-4 text-gray-400 mt-1" />
                <span className="text-sm text-gray-500 mt-0.5">主题：</span>
                <div className="flex flex-wrap gap-2">
                  {POEM_THEMES.map(theme => (
                    <button
                      key={theme.key}
                      onClick={() => updateFilter('theme', filters.theme === theme.key ? '' : theme.key)}
                      className={`px-3 py-1 text-xs rounded-full transition-all ${
                        filters.theme === theme.key
                          ? 'bg-amber-600 text-white'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {theme.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Row 4: Famous Poets Quick Select */}
              <div className="flex items-start gap-2">
                <HiOutlineStar className="w-4 h-4 text-gray-400 mt-1" />
                <span className="text-sm text-gray-500 mt-0.5">名家：</span>
                <div className="flex flex-wrap gap-2">
                  {(filters.dynasty === '宋' ? FAMOUS_POETS.song : FAMOUS_POETS.tang).slice(0, 12).map(poet => (
                    <button
                      key={poet}
                      onClick={() => updateFilter('author', filters.author === poet ? '' : poet)}
                      className={`px-3 py-1 text-xs rounded-full transition-all ${
                        filters.author === poet
                          ? 'bg-gold text-white'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {poet}
                    </button>
                  ))}
                </div>
              </div>

              {/* Clear Filters */}
              {hasFilters && (
                <div className="flex justify-end pt-2 border-t border-gray-100">
                  <button
                    onClick={clearFilters}
                    className="text-sm text-gray-500 hover:text-red-600 transition-colors"
                  >
                    清除所有筛选
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Active Filters Display */}
          {hasFilters && !showAdvancedFilter && (
            <div className="flex items-center gap-2 flex-wrap mb-3">
              <span className="text-sm text-gray-500">当前筛选：</span>
              {filters.keyword && (
                <FilterTag 
                  label={`关键词: ${filters.keyword}`} 
                  onRemove={() => updateFilter('keyword', '')} 
                />
              )}
              {filters.dynasty !== 'all' && (
                <FilterTag 
                  label={`朝代: ${filters.dynasty}诗`} 
                  onRemove={() => updateFilter('dynasty', 'all')} 
                />
              )}
              {filters.author && (
                <FilterTag 
                  label={`诗人: ${filters.author}`} 
                  onRemove={() => updateFilter('author', '')} 
                />
              )}
              {filters.poemType && (
                <FilterTag 
                  label={`诗体: ${filters.poemType}`} 
                  onRemove={() => updateFilter('poemType', '')} 
                />
              )}
              {filters.theme && (
                <FilterTag 
                  label={`主题: ${filters.theme}`} 
                  onRemove={() => updateFilter('theme', '')} 
                />
              )}
              <button
                onClick={clearFilters}
                className="text-xs text-gray-400 hover:text-red-600 ml-2"
              >
                清除全部
              </button>
            </div>
          )}

          {/* Tabs */}
          <div className="flex items-center gap-1 border-b border-gray-200 overflow-x-auto">
            <TabButton 
              active={activeTab === 'featured'} 
              onClick={() => { setActiveTab('featured'); clearFilters(); }}
              icon={<HiOutlineStar className="w-4 h-4" />}
              label="唐诗三百首"
              count={activeTab === 'featured' ? filteredPoems.length : tangSanBaiShou.length}
            />
            <TabButton 
              active={activeTab === 'tang'} 
              onClick={() => setActiveTab('tang')}
              icon={<HiOutlineCollection className="w-4 h-4" />}
              label="全唐诗"
              count={activeTab === 'tang' ? filteredPoems.length : `${loadedTangPoems.length}+`}
            />
            <TabButton 
              active={activeTab === 'song'} 
              onClick={() => { setActiveTab('song'); loadSongPoems(); }}
              icon={<HiOutlineCollection className="w-4 h-4" />}
              label="全宋诗"
              count={activeTab === 'song' ? filteredPoems.length : (loadedSongPoems.length > 0 ? `${loadedSongPoems.length}+` : '点击加载')}
            />
            {hasFilters && (
              <TabButton 
                active={activeTab === 'search'} 
                onClick={() => setActiveTab('search')}
                icon={<HiOutlineSearch className="w-4 h-4" />}
                label="筛选结果"
                count={filteredPoems.length}
              />
            )}
          </div>
        </div>
      </div>

      {/* Spacer */}
      {isSearchSticky && <div className={showAdvancedFilter ? 'h-80' : 'h-36'}></div>}

      {/* Content */}
      <section className="py-8 px-6">
        <div className="max-w-5xl mx-auto">
          
          {/* Results Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <h2 className="font-poem text-2xl text-ink">
                {activeTab === 'featured' && '唐诗三百首'}
                {activeTab === 'tang' && '全唐诗'}
                {activeTab === 'song' && '全宋诗'}
                {activeTab === 'search' && '筛选结果'}
              </h2>
              <span className="text-gray-500">
                共 {filteredPoems.length} 首
              </span>
            </div>
            
            {/* Sort & View Options (Future) */}
            <div className="flex items-center gap-2">
              {loadingMore && (
                <div className="flex items-center gap-2 text-gray-500 text-sm">
                  <div className="w-4 h-4 border-2 border-gold border-t-transparent rounded-full animate-spin"></div>
                  加载中...
                </div>
              )}
            </div>
          </div>

          {/* Author Quick Access (when no filter) */}
          {!hasFilters && activeTab === 'featured' && (
            <div className="mb-8">
              <h3 className="text-lg text-gray-600 mb-4 flex items-center gap-2">
                <HiOutlineUser className="w-4 h-4 text-gold" />
                名家诗作
              </h3>
              <div className="flex flex-wrap gap-2">
                {FAMOUS_POETS.tang.slice(0, 15).map(poet => (
                  <button
                    key={poet}
                    onClick={() => updateFilter('author', poet)}
                    className="px-4 py-2 bg-white rounded-full border border-gray-200 text-sm
                             hover:border-red-300 hover:bg-red-50 transition-all"
                  >
                    <span className="font-poem">{poet}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Tags Quick Access (for 三百首) */}
          {!hasFilters && activeTab === 'featured' && tagStats.length > 0 && (
            <div className="mb-8">
              <h3 className="text-lg text-gray-600 mb-4 flex items-center gap-2">
                <HiOutlineTag className="w-4 h-4 text-gold" />
                分类标签
              </h3>
              <div className="flex flex-wrap gap-2">
                {tagStats.slice(0, 15).map(([tag, count]) => (
                  <button
                    key={tag}
                    onClick={() => updateFilter('keyword', tag)}
                    className="px-3 py-1.5 bg-white rounded-full border border-gray-200 text-sm
                             hover:border-amber-300 hover:bg-amber-50 transition-all"
                  >
                    {tag}
                    <span className="text-gray-400 ml-1">({count})</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Poems Grid */}
          {filteredPoems.length === 0 ? (
            <EmptyState onClear={clearFilters} />
          ) : (
            <>
              <PoemGrid 
                poems={filteredPoems.slice(0, displayCount)}
                onSelect={(poem) => {
                  const titleField = poem.title || poem.rhythmic || poem.name
                  const poemId = `${poem.author}-${titleField}`
                  navigate(`/poem/${encodeURIComponent(poemId)}`)
                }}
                highlightText={highlightText}
                searchTerm={filters.keyword}
                showDynasty={filters.dynasty === 'all' || activeTab === 'search'}
              />
              
              <div className="flex justify-center gap-4 mt-8">
                {displayCount < filteredPoems.length && (
                  <LoadMoreButton onClick={loadMoreDisplay} label={`显示更多 (${displayCount}/${filteredPoems.length})`} />
                )}
                {activeTab === 'tang' && tangFilesLoaded < TANG_FILES.length && (
                  <LoadMoreButton 
                    onClick={loadMoreTang} 
                    label={`加载更多唐诗 (${tangFilesLoaded}/${TANG_FILES.length})`}
                    loading={loadingMore}
                  />
                )}
              </div>
            </>
          )}

          {/* Back to Top */}
          <div className="mt-16 text-center">
            <button 
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="inline-flex items-center gap-2 px-8 py-4 text-gray-500 
                       hover:text-red-600 hover:bg-red-50 rounded-full transition-all"
            >
              <HiOutlineChevronUp className="w-5 h-5" />
              返回顶部
            </button>
          </div>
        </div>
      </section>

      {/* Modals */}
      {selectedPoem && (
        <PoemModal
          poem={selectedPoem}
          onClose={() => setSelectedPoem(null)}
          highlightText={highlightText}
          searchTerm={filters.keyword}
        />
      )}

      {selectedAuthor && (
        <AuthorModal
          author={selectedAuthor}
          authorInfo={
            selectedAuthor.dynasty === '唐' 
              ? tangAuthors.find(a => a.name === selectedAuthor.name)
              : songAuthors.find(a => a.name === selectedAuthor.name)
          }
          poems={
            selectedAuthor.dynasty === '唐'
              ? [...tangSanBaiShou, ...loadedTangPoems].filter(p => p.author === selectedAuthor.name)
              : loadedSongPoems.filter(p => p.author === selectedAuthor.name)
          }
          onClose={() => setSelectedAuthor(null)}
          onSelectPoem={(poem) => {
            setSelectedAuthor(null)
            setSelectedPoem({ ...poem, dynasty: selectedAuthor.dynasty })
          }}
        />
      )}
      </main>
    </>
  )
}

// 筛选标签组件
function FilterTag({ label, onRemove }) {
  return (
    <span className="inline-flex items-center gap-1 px-3 py-1 bg-gold/10 text-gold text-sm rounded-full">
      {label}
      <button onClick={onRemove} className="hover:bg-gold/20 rounded-full p-0.5">
        <HiOutlineX className="w-3 h-3" />
      </button>
    </span>
  )
}

// Tab 按钮组件
function TabButton({ active, onClick, icon, label, count }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-4 py-3 text-sm border-b-2 whitespace-nowrap transition-all ${
        active 
          ? 'border-gold text-gold' 
          : 'border-transparent text-gray-500 hover:text-gray-700'
      }`}
    >
      {icon}
      {label}
      <span className="text-xs bg-gray-100 px-2 py-0.5 rounded-full">{count}</span>
    </button>
  )
}

// 诗歌网格组件
function PoemGrid({ poems, onSelect, highlightText, searchTerm, showDynasty = false }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {poems.map((poem, index) => {
        const isTang = poem.dynasty === '唐'
        const poemId = `${poem.author}-${poem.title}`
        
        return (
          <article 
            key={poem.id || index}
            onClick={() => onSelect(poem)}
            className={`group bg-white rounded-xl border border-gray-200 p-5
                     hover:shadow-xl cursor-pointer transition-all duration-300 ${
              isTang ? 'hover:border-red-300' : 'hover:border-blue-300'
            }`}
            style={{ cursor: 'pointer' }}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1 min-w-0">
                <h4 className="font-poem text-lg text-ink group-hover:text-gold transition-colors truncate">
                  {highlightText(poem.title, searchTerm)}
                </h4>
                <div className="flex items-center gap-2 mt-1 flex-wrap">
                  <span className="text-sm text-gray-500">
                    {highlightText(poem.author, searchTerm)}
                  </span>
                  {showDynasty && poem.dynasty && (
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      isTang ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'
                    }`}>
                      {poem.dynasty}
                    </span>
                  )}
                </div>
              </div>
              <HiOutlineBookOpen className="w-4 h-4 text-gray-300 group-hover:text-gold transition-colors flex-shrink-0" />
            </div>

            <div className="font-poem text-gray-600 leading-relaxed">
              <p className="line-clamp-2">
                {highlightText(poem.paragraphs?.slice(0, 2).join(''), searchTerm)}
              </p>
            </div>

            {poem.tags && poem.tags.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1">
                {poem.tags.slice(0, 3).map((tag, i) => (
                  <span key={i} className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded">
                    {tag}
                  </span>
                ))}
              </div>
            )}
            
            {/* 隐藏的链接数据属性 */}
            <a href={`/poem/${encodeURIComponent(poemId)}`} style={{ display: 'none' }}>
              {poemId}
            </a>
          </article>
        )
      })}
    </div>
  )
}

// 加载更多按钮
function LoadMoreButton({ onClick, label = '显示更多', loading = false }) {
  return (
    <button
      onClick={onClick}
      disabled={loading}
      className="flex items-center gap-2 px-6 py-3 bg-gray-100 text-gray-600 rounded-full
               hover:bg-gray-200 disabled:opacity-50 transition-all"
    >
      {loading ? (
        <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin"></div>
      ) : (
        <HiOutlineRefresh className="w-4 h-4" />
      )}
      {label}
    </button>
  )
}

// 空状态
function EmptyState({ onClear }) {
  return (
    <div className="text-center py-20">
      <span className="text-5xl mb-4 block">📭</span>
      <p className="text-gray-500 mb-4">没有找到符合条件的诗作</p>
      <button 
        onClick={onClear}
        className="text-gold hover:underline"
      >
        清除筛选条件
      </button>
    </div>
  )
}

// 诗词详情弹窗
function PoemModal({ poem, onClose, highlightText, searchTerm }) {
  const isTang = poem.dynasty === '唐'
  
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
        <div className={`relative px-8 pt-8 pb-6 bg-gradient-to-b ${
          isTang ? 'from-red-900 to-gray-900' : 'from-blue-900 to-gray-900'
        } text-white`}>
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 p-2 text-gray-400 hover:text-white 
                     hover:bg-white/10 rounded-full transition-all"
          >
            <HiOutlineX className="w-6 h-6" />
          </button>

          <div className="text-center">
            <span className="inline-block text-3xl mb-3">{isTang ? '📜' : '📖'}</span>
            <h2 className="font-poem text-3xl md:text-4xl text-gold mb-2">
              {poem.title}
            </h2>
            <p className="text-gray-400">
              〔{poem.dynasty || '唐'}〕{poem.author}
            </p>
            {poem.source && (
              <p className="text-sm text-gray-500 mt-1">{poem.source}</p>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-8 py-10">
          <div className="max-w-xl mx-auto">
            <div className="font-poem text-2xl md:text-3xl text-ink leading-loose text-center space-y-3">
              {poem.paragraphs?.map((line, i) => (
                <p key={i} className="tracking-wider">
                  {highlightText(line, searchTerm)}
                </p>
              ))}
            </div>

            {poem.tags && poem.tags.length > 0 && (
              <div className="mt-8 pt-8 border-t border-gray-200">
                <div className="flex flex-wrap justify-center gap-2">
                  {poem.tags.map((tag, i) => (
                    <span key={i} className={`text-sm px-3 py-1 rounded-full ${
                      isTang ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'
                    }`}>
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="px-8 py-6 border-t border-gray-200 bg-gray-50">
          <div className="flex items-center justify-between">
            <span className={`text-sm ${isTang ? 'text-red-600' : 'text-blue-600'}`}>
              {poem.source || (isTang ? '全唐诗' : '全宋诗')}
            </span>
            <div className="flex items-center gap-3">
              <button 
                onClick={onClose}
                className="px-6 py-2.5 text-gray-600 hover:bg-gray-200 rounded-full transition-all"
              >
                关闭
              </button>
              <button className={`px-6 py-2.5 text-white rounded-full transition-all ${
                isTang ? 'bg-red-600 hover:bg-red-700' : 'bg-blue-600 hover:bg-blue-700'
              }`}>
                收藏
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// 诗人详情弹窗
function AuthorModal({ author, authorInfo, poems, onClose, onSelectPoem }) {
  const isTang = author.dynasty === '唐'
  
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
        <div className={`relative px-8 pt-8 pb-6 bg-gradient-to-b ${
          isTang ? 'from-red-900 to-gray-900' : 'from-blue-900 to-gray-900'
        } text-white`}>
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 p-2 text-gray-400 hover:text-white 
                     hover:bg-white/10 rounded-full transition-all"
          >
            <HiOutlineX className="w-6 h-6" />
          </button>

          <div className="text-center">
            <div className={`w-20 h-20 rounded-full flex items-center justify-center 
                          text-3xl font-poem mx-auto mb-4 ${
              isTang ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'
            }`}>
              {author.name?.charAt(0)}
            </div>
            <h2 className="font-poem text-3xl md:text-4xl text-gold mb-2">
              {author.name}
            </h2>
            <p className="text-gray-400">{poems.length} 首诗</p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-8 py-8">
          {authorInfo?.desc && (
            <div className={`rounded-xl p-6 mb-8 ${
              isTang ? 'bg-red-50' : 'bg-blue-50'
            }`}>
              <p className="text-gray-700 leading-relaxed line-clamp-6">
                {authorInfo.desc}
              </p>
            </div>
          )}

          <h3 className="font-poem text-xl text-ink mb-4">诗作 ({poems.length})</h3>
          <div className="space-y-3 max-h-80 overflow-y-auto">
            {poems.slice(0, 50).map((poem, index) => (
              <button
                key={poem.id || index}
                onClick={() => onSelectPoem(poem)}
                className={`w-full p-4 bg-white rounded-xl border border-gray-200 text-left
                         transition-all duration-300 group ${
                  isTang ? 'hover:border-red-300' : 'hover:border-blue-300'
                }`}
              >
                <p className="font-poem text-lg group-hover:text-gold transition-colors">
                  {poem.title}
                </p>
                <p className="text-sm text-gray-500 mt-1 line-clamp-1">
                  {poem.paragraphs?.[0]}
                </p>
              </button>
            ))}
          </div>
        </div>

        <div className="px-8 py-6 border-t border-gray-200 bg-gray-50">
          <div className="flex justify-end">
            <button 
              onClick={onClose}
              className="px-6 py-2.5 text-gray-600 hover:bg-gray-200 rounded-full transition-all"
            >
              关闭
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}