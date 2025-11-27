import { useState, useEffect, useRef } from 'react'
import { 
  HiOutlineSearch, 
  HiOutlineX,
  HiOutlineBookOpen,
  HiOutlineChevronUp,
  HiOutlineChevronDown,
  HiOutlineUser,
  HiOutlineCollection,
  HiOutlineAnnotation,
  HiOutlineMusicNote
} from 'react-icons/hi'

// 花间集卷数配置
const HUAJIANJI_VOLUMES = [
  { id: 'preface', name: '序', file: 'huajianji-0-preface.json' },
  { id: '1', name: '卷一', file: 'huajianji-1-juan.json' },
  { id: '2', name: '卷二', file: 'huajianji-2-juan.json' },
  { id: '3', name: '卷三', file: 'huajianji-3-juan.json' },
  { id: '4', name: '卷四', file: 'huajianji-4-juan.json' },
  { id: '5', name: '卷五', file: 'huajianji-5-juan.json' },
  { id: '6', name: '卷六', file: 'huajianji-6-juan.json' },
  { id: '7', name: '卷七', file: 'huajianji-7-juan.json' },
  { id: '8', name: '卷八', file: 'huajianji-8-juan.json' },
  { id: '9', name: '卷九', file: 'huajianji-9-juan.json' },
  { id: 'x', name: '卷十', file: 'huajianji-x-juan.json' },
]

export default function WuDai() {
  // 数据状态
  const [nantangIntro, setNantangIntro] = useState(null)
  const [nantangAuthors, setNantangAuthors] = useState([])
  const [nantangPoetrys, setNantangPoetrys] = useState([])
  const [huajianjiIntro, setHuajianjiIntro] = useState(null)
  const [huajianjiVolumes, setHuajianjiVolumes] = useState({})
  
  // UI 状态
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedPoem, setSelectedPoem] = useState(null)
  const [selectedAuthor, setSelectedAuthor] = useState(null)
  const [isSearchSticky, setIsSearchSticky] = useState(false)
  const [activeTab, setActiveTab] = useState('nantang') // nantang, huajianji
  const [selectedVolume, setSelectedVolume] = useState('all')
  const [expandedSection, setExpandedSection] = useState({ nantang: true, huajianji: true })
  
  const heroRef = useRef(null)

  // 页面加载时滚动到顶部
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  // 加载所有数据
  useEffect(() => {
    const loadAllData = async () => {
      try {
        // 加载南唐二主词
        const [introRes, authorsRes, poetrysRes] = await Promise.all([
          fetch('/data/五代诗词/nantang/intro.json'),
          fetch('/data/五代诗词/nantang/authors.json'),
          fetch('/data/五代诗词/nantang/poetrys.json')
        ])
        
        setNantangIntro(await introRes.json())
        setNantangAuthors(await authorsRes.json())
        setNantangPoetrys(await poetrysRes.json())

        // 加载花间集所有卷
        const volumeData = {}
        for (const vol of HUAJIANJI_VOLUMES) {
          try {
            const res = await fetch(`/data/五代诗词/huajianji/${vol.file}`)
            volumeData[vol.id] = await res.json()
          } catch (err) {
            console.error(`加载 ${vol.name} 失败:`, err)
          }
        }
        setHuajianjiVolumes(volumeData)
        
        // 花间集序言
        if (volumeData.preface && volumeData.preface.length > 0) {
          setHuajianjiIntro(volumeData.preface[0])
        }

        setLoading(false)
      } catch (err) {
        console.error('加载失败:', err)
        setLoading(false)
      }
    }
    
    loadAllData()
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
    if (selectedPoem || selectedAuthor) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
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

  // 获取花间集所有词
  const getAllHuajianjiPoems = () => {
    let all = []
    HUAJIANJI_VOLUMES.filter(v => v.id !== 'preface').forEach(vol => {
      const poems = huajianjiVolumes[vol.id] || []
      all = [...all, ...poems.map(p => ({ ...p, volume: vol.name }))]
    })
    return all
  }

  // 搜索过滤
  const filterPoems = (poems, term) => {
    if (!term) return poems
    return poems.filter(poem =>
      poem.title?.includes(term) ||
      poem.author?.includes(term) ||
      poem.rhythmic?.includes(term) ||
      poem.paragraphs?.some(p => p.includes(term)) ||
      poem.notes?.some(n => n.includes(term))
    )
  }

  const filteredNantang = filterPoems(nantangPoetrys, searchTerm)
  const allHuajianji = getAllHuajianjiPoems()
  const filteredHuajianji = filterPoems(
    selectedVolume === 'all' 
      ? allHuajianji 
      : (huajianjiVolumes[selectedVolume] || []).map(p => ({ ...p, volume: HUAJIANJI_VOLUMES.find(v => v.id === selectedVolume)?.name })),
    searchTerm
  )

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

  // 获取统计数据
  const stats = {
    nantangPoems: nantangPoetrys.length,
    nantangAuthors: nantangAuthors.length,
    huajianjiPoems: allHuajianji.length,
    huajianjiVolumes: HUAJIANJI_VOLUMES.length - 1, // 减去序
  }

  // 获取花间集作者统计
  const getHuajianjiAuthorStats = () => {
    const stats = {}
    allHuajianji.forEach(poem => {
      if (poem.author) {
        stats[poem.author] = (stats[poem.author] || 0) + 1
      }
    })
    return Object.entries(stats).sort((a, b) => b[1] - a[1])
  }

  if (loading) {
    return (
      <div className="min-h-screen pt-16 flex items-center justify-center bg-paper">
        <div className="text-center">
          <div className="inline-block w-10 h-10 border-3 border-gold border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-gray-500">正在加载五代诗词...</p>
        </div>
      </div>
    )
  }

  return (
    <main className="min-h-screen pt-16 bg-paper">
      {/* Hero Header */}
      <section 
        ref={heroRef}
        className="relative py-20 px-6 bg-gradient-to-b from-orange-950 via-amber-900 to-gray-900 text-white overflow-hidden"
      >
        {/* Background */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 text-7xl">🍂</div>
          <div className="absolute top-20 right-20 text-5xl">🏯</div>
          <div className="absolute bottom-10 left-1/4 text-6xl">🌾</div>
          <div className="absolute bottom-20 right-10 text-4xl">🎑</div>
        </div>

        <div className="relative max-w-4xl mx-auto text-center">
          <span className="inline-block text-6xl mb-6">🍂</span>
          <h1 className="font-poem text-5xl md:text-6xl text-gold mb-4">
            五代诗词
          </h1>
          <p className="text-orange-200 mb-3 text-lg">
            五代十国 · 乱世风华
          </p>
          <p className="text-gray-400 max-w-2xl mx-auto leading-relaxed mb-8">
            五代十国时期（907-979），虽是乱世，却孕育了词的黄金时代。
            南唐二主李璟、李煜的词情深意切，花间派温庭筠等人开创了词的绮丽风格，
            为后世宋词的繁荣奠定了基础。
          </p>

          {/* Stats */}
          <div className="flex items-center justify-center gap-6 text-sm">
            <div className="text-center px-4">
              <p className="text-gold font-poem text-2xl">{stats.nantangPoems}</p>
              <p className="text-gray-500">南唐词</p>
            </div>
            <div className="w-px h-10 bg-gray-700"></div>
            <div className="text-center px-4">
              <p className="text-gold font-poem text-2xl">{stats.huajianjiPoems}</p>
              <p className="text-gray-500">花间词</p>
            </div>
            <div className="w-px h-10 bg-gray-700"></div>
            <div className="text-center px-4">
              <p className="text-gold font-poem text-2xl">{stats.huajianjiVolumes}</p>
              <p className="text-gray-500">卷</p>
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
                placeholder="搜索词牌、词人、内容..."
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
          </div>

          {/* Tabs */}
          <div className="flex items-center gap-2 border-b border-gray-200">
            <button
              onClick={() => setActiveTab('nantang')}
              className={`flex items-center gap-2 px-4 py-3 text-sm border-b-2 transition-all ${
                activeTab === 'nantang' 
                  ? 'border-gold text-gold' 
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              👑 南唐二主词
              <span className="text-xs bg-gray-100 px-2 py-0.5 rounded-full">
                {filteredNantang.length}
              </span>
            </button>
            <button
              onClick={() => setActiveTab('huajianji')}
              className={`flex items-center gap-2 px-4 py-3 text-sm border-b-2 transition-all ${
                activeTab === 'huajianji' 
                  ? 'border-gold text-gold' 
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              🌸 花间集
              <span className="text-xs bg-gray-100 px-2 py-0.5 rounded-full">
                {filteredHuajianji.length}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Spacer */}
      {isSearchSticky && <div className="h-32"></div>}

      {/* Content */}
      <section className="py-8 px-6">
        <div className="max-w-5xl mx-auto">
          
          {/* 南唐二主词 Tab */}
          {activeTab === 'nantang' && (
            <div className="space-y-8">
              {/* 简介 */}
              {nantangIntro && !searchTerm && (
                <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl p-6 border border-amber-100">
                  <h3 className="font-poem text-2xl text-gold mb-4 flex items-center gap-2">
                    📜 {nantangIntro.title}
                  </h3>
                  <div className="text-gray-600 leading-relaxed space-y-2">
                    {nantangIntro.desc.map((text, i) => (
                      <p key={i}>{text}</p>
                    ))}
                  </div>
                </div>
              )}

              {/* 词人 */}
              {!searchTerm && (
                <div>
                  <h3 className="font-poem text-xl text-ink mb-4 flex items-center gap-2">
                    <HiOutlineUser className="w-5 h-5 text-gold" />
                    词人
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {nantangAuthors.map((author, index) => (
                      <button
                        key={index}
                        onClick={() => setSelectedAuthor(author)}
                        className="group p-5 bg-white rounded-xl border border-gray-200 text-left
                                 hover:border-gold/50 hover:shadow-lg transition-all duration-300"
                      >
                        <div className="flex items-center gap-3 mb-3">
                          <span className="w-12 h-12 bg-amber-100 text-amber-700 rounded-full 
                                         flex items-center justify-center text-xl font-poem">
                            {author.name.charAt(0)}
                          </span>
                          <div>
                            <p className="font-poem text-xl text-ink group-hover:text-gold transition-colors">
                              {author.name}
                            </p>
                            <p className="text-xs text-gray-400">
                              {nantangPoetrys.filter(p => p.author === author.name).length} 首词
                            </p>
                          </div>
                        </div>
                        <p className="text-sm text-gray-500 line-clamp-2">
                          {author.desc.slice(0, 80)}...
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* 词作列表 */}
              <div>
                <h3 className="font-poem text-xl text-ink mb-4 flex items-center gap-2">
                  <HiOutlineCollection className="w-5 h-5 text-gold" />
                  词作 ({filteredNantang.length})
                </h3>
                
                {filteredNantang.length === 0 ? (
                  <EmptyState onClear={() => setSearchTerm('')} />
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filteredNantang.map((poem, index) => (
                      <PoemCard
                        key={index}
                        poem={poem}
                        onClick={() => setSelectedPoem({ ...poem, source: '南唐二主词' })}
                        highlightText={highlightText}
                        searchTerm={searchTerm}
                        color="amber"
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 花间集 Tab */}
          {activeTab === 'huajianji' && (
            <div className="space-y-8">
              {/* 简介 */}
              {huajianjiIntro && !searchTerm && (
                <div className="bg-gradient-to-br from-pink-50 to-rose-50 rounded-2xl p-6 border border-pink-100">
                  <h3 className="font-poem text-2xl text-gold mb-4 flex items-center gap-2">
                    🌸 {huajianjiIntro.title}
                  </h3>
                  <div className="font-poem text-gray-600 leading-loose">
                    {huajianjiIntro.paragraphs.map((text, i) => (
                      <p key={i} className="mb-2">{text}</p>
                    ))}
                  </div>
                </div>
              )}

              {/* 卷筛选 */}
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm text-gray-500 mr-2">选择卷：</span>
                <button
                  onClick={() => setSelectedVolume('all')}
                  className={`px-3 py-1.5 rounded-full text-sm transition-all ${
                    selectedVolume === 'all'
                      ? 'bg-rose-500 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  全部
                </button>
                {HUAJIANJI_VOLUMES.filter(v => v.id !== 'preface').map(vol => (
                  <button
                    key={vol.id}
                    onClick={() => setSelectedVolume(vol.id)}
                    className={`px-3 py-1.5 rounded-full text-sm transition-all ${
                      selectedVolume === vol.id
                        ? 'bg-rose-500 text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {vol.name}
                  </button>
                ))}
              </div>

              {/* 热门词人 */}
              {!searchTerm && selectedVolume === 'all' && (
                <div>
                  <h3 className="font-poem text-xl text-ink mb-4 flex items-center gap-2">
                    <HiOutlineUser className="w-5 h-5 text-gold" />
                    花间词人
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {getHuajianjiAuthorStats().slice(0, 15).map(([author, count]) => (
                      <button
                        key={author}
                        onClick={() => setSearchTerm(author)}
                        className="px-4 py-2 bg-white rounded-full border border-gray-200
                                 hover:border-rose-300 hover:bg-rose-50 transition-all"
                      >
                        <span className="font-poem text-ink">{author}</span>
                        <span className="text-xs text-gray-400 ml-2">({count})</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* 词作列表 */}
              <div>
                <h3 className="font-poem text-xl text-ink mb-4 flex items-center gap-2">
                  <HiOutlineCollection className="w-5 h-5 text-gold" />
                  词作 ({filteredHuajianji.length})
                </h3>
                
                {filteredHuajianji.length === 0 ? (
                  <EmptyState onClear={() => { setSearchTerm(''); setSelectedVolume('all'); }} />
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filteredHuajianji.map((poem, index) => (
                      <PoemCard
                        key={index}
                        poem={poem}
                        onClick={() => setSelectedPoem({ ...poem, source: '花间集' })}
                        highlightText={highlightText}
                        searchTerm={searchTerm}
                        color="rose"
                        showVolume
                      />
                    ))}
                  </div>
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

      {/* Poem Modal */}
      {selectedPoem && (
        <PoemModal
          poem={selectedPoem}
          onClose={() => setSelectedPoem(null)}
          highlightText={highlightText}
          searchTerm={searchTerm}
        />
      )}

      {/* Author Modal */}
      {selectedAuthor && (
        <AuthorModal
          author={selectedAuthor}
          poems={nantangPoetrys.filter(p => p.author === selectedAuthor.name)}
          onClose={() => setSelectedAuthor(null)}
          onSelectPoem={(poem) => {
            setSelectedAuthor(null)
            setSelectedPoem({ ...poem, source: '南唐二主词' })
          }}
        />
      )}
    </main>
  )
}

// 空状态组件
function EmptyState({ onClear }) {
  return (
    <div className="text-center py-16 bg-gray-50 rounded-2xl">
      <span className="text-5xl mb-4 block">📭</span>
      <p className="text-gray-500 mb-4">没有找到相关词作</p>
      <button onClick={onClear} className="text-gold hover:underline">
        清除筛选
      </button>
    </div>
  )
}

// 词卡片组件
function PoemCard({ poem, onClick, highlightText, searchTerm, color = 'amber', showVolume = false }) {
  const hasNotes = poem.notes && poem.notes.length > 0
  const colorClasses = {
    amber: 'hover:border-amber-300 hover:shadow-amber-100',
    rose: 'hover:border-rose-300 hover:shadow-rose-100'
  }
  const badgeClasses = {
    amber: 'bg-amber-100 text-amber-600',
    rose: 'bg-rose-100 text-rose-600'
  }

  return (
    <article 
      onClick={onClick}
      className={`group bg-white rounded-xl border border-gray-200 overflow-hidden
               hover:shadow-xl cursor-pointer transition-all duration-300 ${colorClasses[color]}`}
    >
      <div className="p-5">
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div>
            <h4 className="font-poem text-xl text-ink group-hover:text-gold transition-colors">
              {highlightText(poem.title || poem.rhythmic, searchTerm)}
            </h4>
            <div className="flex items-center gap-2 mt-1 flex-wrap">
              <span className="text-sm text-gray-500">
                {highlightText(poem.author, searchTerm)}
              </span>
              {poem.rhythmic && poem.title !== poem.rhythmic && (
                <span className={`text-xs px-2 py-0.5 rounded-full ${badgeClasses[color]}`}>
                  {poem.rhythmic}
                </span>
              )}
              {showVolume && poem.volume && (
                <span className="text-xs text-gray-400">
                  {poem.volume}
                </span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            {hasNotes && (
              <HiOutlineAnnotation className="w-4 h-4 text-gray-300" title="有注释" />
            )}
            <HiOutlineBookOpen className="w-4 h-4 text-gray-300 group-hover:text-gold transition-colors" />
          </div>
        </div>

        {/* Preview */}
        <div className="font-poem text-lg text-gray-600 leading-relaxed">
          <p className="line-clamp-2">
            {highlightText(poem.paragraphs?.slice(0, 2).join(''), searchTerm)}
          </p>
        </div>

        {/* Footer */}
        <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between">
          <span className="text-xs text-gray-400">
            {poem.paragraphs?.length || 0} 句
            {hasNotes && ` · ${poem.notes.length} 注`}
          </span>
          <span className={`text-xs opacity-0 group-hover:opacity-100 transition-opacity ${
            color === 'amber' ? 'text-amber-600' : 'text-rose-600'
          }`}>
            点击阅读 →
          </span>
        </div>
      </div>
    </article>
  )
}

// 词详情弹窗
function PoemModal({ poem, onClose, highlightText, searchTerm }) {
  const isNantang = poem.source === '南唐二主词'
  const gradientClass = isNantang 
    ? 'from-amber-900 to-gray-900' 
    : 'from-rose-900 to-gray-900'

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
        <div className={`relative px-8 pt-8 pb-6 bg-gradient-to-b ${gradientClass} text-white`}>
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 p-2 text-gray-400 hover:text-white 
                     hover:bg-white/10 rounded-full transition-all"
          >
            <HiOutlineX className="w-6 h-6" />
          </button>

          <div className="text-center">
            <span className="inline-block text-3xl mb-3">
              {isNantang ? '👑' : '🌸'}
            </span>
            <h2 className="font-poem text-3xl md:text-4xl text-gold mb-2">
              {poem.title || poem.rhythmic}
            </h2>
            <div className="flex items-center justify-center gap-3 text-gray-400">
              <span>〔五代〕{poem.author}</span>
              {poem.rhythmic && poem.title !== poem.rhythmic && (
                <>
                  <span>·</span>
                  <span>{poem.rhythmic}</span>
                </>
              )}
            </div>
            <p className="text-sm text-gray-500 mt-2">{poem.source}</p>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-8 py-10">
          <div className="max-w-xl mx-auto">
            {/* 正文 */}
            <div className="font-poem text-2xl md:text-3xl text-ink leading-loose text-center space-y-3">
              {poem.paragraphs?.map((line, i) => (
                <p key={i} className="tracking-wider">
                  {highlightText(line, searchTerm)}
                </p>
              ))}
            </div>

            {/* 注释 */}
            {poem.notes && poem.notes.length > 0 && (
              <>
                <div className="my-10 flex items-center gap-4">
                  <div className="flex-1 h-px bg-gray-200"></div>
                  <span className="text-gray-400 flex items-center gap-2">
                    <HiOutlineAnnotation className="w-4 h-4" />
                    注释
                  </span>
                  <div className="flex-1 h-px bg-gray-200"></div>
                </div>

                <div className="space-y-3">
                  {poem.notes.map((note, i) => (
                    <div key={i} className="flex gap-3 text-sm text-gray-600">
                      <span className="text-gray-400 flex-shrink-0">{i + 1}.</span>
                      <p className="leading-relaxed">{highlightText(note, searchTerm)}</p>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-8 py-6 border-t border-gray-200 bg-gray-50">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-500">
              <span className={isNantang ? 'text-amber-600' : 'text-rose-600'}>
                {poem.source}
              </span>
              {poem.volume && <span className="ml-2">· {poem.volume}</span>}
            </div>
            <div className="flex items-center gap-3">
              <button 
                onClick={onClose}
                className="px-6 py-2.5 text-gray-600 hover:text-ink hover:bg-gray-200 
                         rounded-full transition-all"
              >
                关闭
              </button>
              <button className={`px-6 py-2.5 text-white rounded-full transition-all ${
                isNantang ? 'bg-amber-600 hover:bg-amber-700' : 'bg-rose-600 hover:bg-rose-700'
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

// 词人详情弹窗
function AuthorModal({ author, poems, onClose, onSelectPoem }) {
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
            <div className="w-20 h-20 bg-amber-100 text-amber-700 rounded-full 
                          flex items-center justify-center text-3xl font-poem mx-auto mb-4">
              {author.name.charAt(0)}
            </div>
            <h2 className="font-poem text-3xl md:text-4xl text-gold mb-2">
              {author.name}
            </h2>
            <p className="text-gray-400">{poems.length} 首词</p>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-8 py-8">
          {/* 简介 */}
          <div className="bg-amber-50 rounded-xl p-6 mb-8">
            <p className="text-gray-700 leading-relaxed">{author.desc}</p>
          </div>

          {/* 词作列表 */}
          <h3 className="font-poem text-xl text-ink mb-4">词作</h3>
          <div className="space-y-3">
            {poems.map((poem, index) => (
              <button
                key={index}
                onClick={() => onSelectPoem(poem)}
                className="w-full p-4 bg-white rounded-xl border border-gray-200 text-left
                         hover:border-amber-300 hover:shadow-lg transition-all duration-300 group"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-poem text-lg text-ink group-hover:text-gold transition-colors">
                    {poem.title || poem.rhythmic}
                  </span>
                  {poem.rhythmic && poem.title !== poem.rhythmic && (
                    <span className="text-xs bg-amber-100 text-amber-600 px-2 py-0.5 rounded-full">
                      {poem.rhythmic}
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-500 line-clamp-1">
                  {poem.paragraphs?.[0]}
                </p>
              </button>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="px-8 py-6 border-t border-gray-200 bg-gray-50">
          <div className="flex justify-end">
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