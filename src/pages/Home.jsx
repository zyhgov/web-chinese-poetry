import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { 
  HiOutlineBookOpen, 
  HiOutlineSparkles,
  HiOutlineCollection,
  HiOutlineLightBulb,
  HiOutlineChevronRight,
  HiOutlineRefresh,
  HiOutlineSearch,
  HiOutlineX
} from 'react-icons/hi'

// 分类数据
const categories = [
  { 
    name: '全唐诗', 
    description: '唐代诗歌巅峰，李白、杜甫、白居易等名家荟萃',
    path: '/tangshi',
    image: '/images/poets/tangshi.jpg',
    color: 'from-red-900/90',
    count: '57,000+'
  },
  { 
    name: '宋词', 
    description: '婉约豪放并举，苏轼、辛弃疾、李清照等大家风范',
    path: '/songci',
    image: '/images/poets/songci.jpg',
    color: 'from-rose-900/90',
    count: '21,000+'
  },
  { 
    name: '诗经', 
    description: '中国最早的诗歌总集，风雅颂三百篇',
    path: '/shijing',
    image: '/images/poets/shijing.jpg',
    color: 'from-emerald-900/90',
    count: '305'
  },
  { 
    name: '楚辞', 
    description: '屈原开创浪漫主义传统，瑰丽奇幻之美',
    path: '/chuci',
    image: '/images/poets/chuci.jpg',
    color: 'from-blue-900/90',
    count: '17'
  },
  { 
    name: '元曲', 
    description: '元代散曲杂剧，关汉卿、马致远等名家',
    path: '/yuanqu',
    image: '/images/poets/yuanqu.jpg',
    color: 'from-purple-900/90',
    count: '4,000+'
  },
  { 
    name: '四书五经', 
    description: '儒家经典著作，修身齐家治国平天下',
    path: '/sishu',
    image: '/images/poets/sishu.jpg',
    color: 'from-amber-900/90',
    count: '9'
  },
  { 
    name: '论语', 
    description: '孔子及其弟子言行录，儒学核心经典',
    path: '/lunyu',
    image: '/images/poets/lunyu.jpg',
    color: 'from-yellow-900/90',
    count: '20'
  },
  { 
    name: '纳兰性德', 
    description: '清代第一词人，人生若只如初见',
    path: '/NaLanXingDe',
    image: '/images/poets/nalan.jpg',
    color: 'from-slate-900/90',
    count: '348'
  },
  { 
    name: '曹操诗集', 
    description: '一代枭雄慷慨悲歌，建安风骨',
    path: '/caocao',
    image: '/images/poets/caocao.jpg',
    color: 'from-zinc-900/90',
    count: '26'
  },
  { 
    name: '五代诗词', 
    description: '南唐二主词、花间集，乱世中的文学瑰宝',
    path: '/wudai',
    image: '/images/poets/wudai.jpg',
    color: 'from-orange-900/90',
    count: '500+'
  },
  { 
    name: '蒙学', 
    description: '三字经、百家姓、千字文等启蒙经典',
    path: '/mengxue',
    image: '/images/poets/mengxue.jpg',
    color: 'from-teal-900/90',
    count: '6'
  },
  { 
    name: '幽梦影', 
    description: '张潮清言小品，生活美学之集大成',
    path: '/youmengying',
    image: '/images/poets/youmengying.jpg',
    color: 'from-violet-900/90',
    count: '219'
  },
  { 
    name: '水墨唐诗', 
    description: '精选唐诗配以注解赏析，诗中有画',
    path: '/shuimotangshi',
    image: '/images/poets/shuimo.jpg',
    color: 'from-gray-900/90',
    count: '精选'
  },
]

// 特色功能
const features = [
  { icon: HiOutlineBookOpen, title: '诗词典藏', desc: '三十余万首' },
  { icon: HiOutlineSparkles, title: '智能推荐', desc: '发现佳作' },
  { icon: HiOutlineCollection, title: '分类浏览', desc: '按类查找' },
  { icon: HiOutlineLightBulb, title: '注释赏析', desc: '深入理解' },
]

export default function Home() {
  const navigate = useNavigate()
  const [featuredPoems, setFeaturedPoems] = useState([])
  const [dailyPoem, setDailyPoem] = useState(null)
  const [loading, setLoading] = useState(true)
  
  // 搜索相关状态
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [isSearching, setIsSearching] = useState(false)
  const [showSearchResults, setShowSearchResults] = useState(false)
  const [allPoems, setAllPoems] = useState([])

  // 加载诗词数据
  useEffect(() => {
    const loadPoems = async () => {
      try {
        // 加载唐诗三百首
        const tangRes = await fetch('/data/全唐诗/唐诗三百首.json')
        const tangData = await tangRes.json()

        // 加载宋词三百首
        let songData = []
        try {
          const songRes = await fetch('/data/宋词/宋词三百首.json')
          songData = await songRes.json()
        } catch (e) {
          console.log('宋词数据加载失败')
        }

        // 加载曹操诗集
        let caocaoData = []
        try {
          const caocaoRes = await fetch('/data/曹操诗集/caocao.json')
          caocaoData = await caocaoRes.json()
        } catch (e) {
          console.log('曹操诗集加载失败')
        }

        // 合并所有数据用于搜索
        const combined = [
          ...tangData.map(p => ({ ...p, dynasty: '唐', source: '唐诗三百首', path: '/tangshi' })),
          ...songData.map(p => ({ ...p, dynasty: '宋', source: '宋词三百首', path: '/songci' })),
          ...caocaoData.map(p => ({ ...p, dynasty: '汉', source: '曹操诗集', path: '/caocao', author: '曹操' }))
        ]
        setAllPoems(combined)

        // 随机推荐
        const shuffled = [...combined].sort(() => Math.random() - 0.5)
        setFeaturedPoems(shuffled.slice(0, 6))

        // 每日一诗
        const today = new Date().toDateString()
        const dayIndex = today.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)
        setDailyPoem(combined[dayIndex % combined.length])

        setLoading(false)
      } catch (err) {
        console.error('加载诗词失败:', err)
        setLoading(false)
      }
    }

    loadPoems()
  }, [])

  // 搜索功能
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([])
      setShowSearchResults(false)
      return
    }

    setIsSearching(true)
    const timer = setTimeout(() => {
      const query = searchQuery.toLowerCase()
      const results = allPoems.filter(poem => 
        poem.title?.toLowerCase().includes(query) ||
        poem.author?.toLowerCase().includes(query) ||
        poem.paragraphs?.some(p => p.toLowerCase().includes(query)) ||
        poem.rhythmic?.toLowerCase().includes(query)
      ).slice(0, 10)
      
      setSearchResults(results)
      setShowSearchResults(true)
      setIsSearching(false)
    }, 300)

    return () => clearTimeout(timer)
  }, [searchQuery, allPoems])

  // 刷新推荐
  const refreshFeatured = () => {
    const shuffled = [...allPoems].sort(() => Math.random() - 0.5)
    setFeaturedPoems(shuffled.slice(0, 6))
  }

  // 跳转到搜索结果
  const handleSearch = () => {
    if (searchQuery.trim()) {
      navigate(`/tangshi?search=${encodeURIComponent(searchQuery)}`)
    }
  }

  // 点击搜索结果
  const handleResultClick = (poem) => {
    setShowSearchResults(false)
    setSearchQuery('')
    navigate(poem.path)
  }

  return (
    <>
      <Helmet>
        <title>中华诗词库 - 古诗、唐诗、宋词、元曲在线查询</title>
        <meta name="description" content="中华诗词库汇聚古诗、唐诗、宋词、元曲等经典古诗词，包含5.5万首唐诗、2.1万首宋词，提供全文搜索、作者查询、诗词鉴赏等功能。" />
        <meta name="keywords" content="古诗词,唐诗,宋词,元曲,古诗词查询,古诗词搜索,诗经,论语,楚辞" />
        <link rel="canonical" href="https://chinese-poetry.zyhorg.cn" />
      </Helmet>
      
      <main className="bg-paper">
      {/* Hero Section */}
      <section className="relative pt-20 sm:pt-24 pb-16 sm:pb-20 px-4 sm:px-6 overflow-hidden">
        {/* Background Effects */}
        <div className="absolute inset-0 bg-gradient-to-b from-gold/5 via-transparent to-transparent" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[400px] sm:w-[600px] lg:w-[800px] h-[400px] sm:h-[600px] lg:h-[800px] 
                        bg-gradient-radial from-gold/8 to-transparent rounded-full blur-3xl opacity-60" />

        <div className="relative max-w-5xl mx-auto">
          {/* Main Title */}
          <div className="text-center mb-8 sm:mb-12">
            <div className="inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 sm:py-2 bg-gold/10 rounded-full text-gold text-xs sm:text-sm mb-4 sm:mb-6">
              <HiOutlineSparkles className="w-3 h-3 sm:w-4 sm:h-4" />
              传承千年文化
            </div>
            
            <h1 className="font-poem text-4xl sm:text-5xl md:text-6xl lg:text-7xl text-ink mb-4 sm:mb-6 tracking-wider">
              中国古代诗歌词曲散文欣赏
            </h1>
            
            <p className="text-sm sm:text-base md:text-lg text-gray-500 max-w-xl mx-auto leading-relaxed px-4">
              最全的中华古典文集数据库，包含 5.5 万首唐诗、26 万首宋诗、2.1 万首宋词和其他古典文集。诗人包括唐宋两朝近 1.4 万古诗人，和两宋时期 1.5 千古词人。数据来源于互联网。
            </p>
          </div>

          {/* Search Box */}
          <div className="max-w-xl mx-auto mb-10 sm:mb-16 px-2 relative">
            <div className="relative">
              <HiOutlineSearch className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                placeholder="搜索诗词、诗人、名句..."
                className="w-full px-4 sm:px-6 py-3.5 sm:py-4 pl-11 sm:pl-12 pr-24 sm:pr-28 
                         bg-white rounded-xl sm:rounded-2xl border border-gray-200 
                         shadow-lg shadow-gray-100/50 text-sm sm:text-base
                         focus:border-gold focus:ring-2 sm:focus:ring-4 focus:ring-gold/10 outline-none transition-all"
              />
              {searchQuery && (
                <button 
                  onClick={() => { setSearchQuery(''); setShowSearchResults(false); }}
                  className="absolute right-20 sm:right-24 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600"
                >
                  <HiOutlineX className="w-4 h-4" />
                </button>
              )}
              <button 
                onClick={handleSearch}
                className="absolute right-2 top-1/2 -translate-y-1/2 px-4 sm:px-6 py-2 sm:py-2.5 
                         bg-ink text-white text-sm rounded-lg sm:rounded-xl hover:bg-gray-800 transition-colors"
              >
                搜索
              </button>
            </div>

            {/* Search Results Dropdown */}
            {showSearchResults && searchResults.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl border border-gray-200 
                            shadow-xl z-50 max-h-80 overflow-y-auto">
                <div className="p-2">
                  <p className="text-xs text-gray-400 px-3 py-2">找到 {searchResults.length} 条结果</p>
                  {searchResults.map((poem, index) => (
                    <button
                      key={index}
                      onClick={() => handleResultClick(poem)}
                      className="w-full text-left px-3 py-3 hover:bg-gray-50 rounded-lg transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-poem text-ink">{poem.title || poem.rhythmic}</span>
                        <span className="text-xs text-gray-400">{poem.source}</span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        {poem.author} · {poem.paragraphs?.[0]?.slice(0, 20)}...
                      </p>
                    </button>
                  ))}
                  <button
                    onClick={handleSearch}
                    className="w-full text-center py-3 text-sm text-gold hover:bg-gold/5 rounded-lg transition-colors"
                  >
                    查看全部结果 →
                  </button>
                </div>
              </div>
            )}

            {showSearchResults && searchResults.length === 0 && searchQuery && !isSearching && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl border border-gray-200 
                            shadow-xl z-50 p-6 text-center">
                <p className="text-gray-500">未找到相关诗词</p>
                <button
                  onClick={handleSearch}
                  className="mt-2 text-sm text-gold hover:underline"
                >
                  前往全唐诗搜索更多 →
                </button>
              </div>
            )}
          </div>

          {/* Features */}
          <div className="grid grid-cols-4 gap-2 sm:gap-4 md:gap-6">
            {features.map((feature) => (
              <div 
                key={feature.title}
                className="group p-3 sm:p-4 md:p-6 bg-white/60 backdrop-blur rounded-xl sm:rounded-2xl border border-gray-100
                         hover:bg-white hover:shadow-xl hover:shadow-gray-100/50 
                         transition-all duration-300 cursor-pointer text-center"
              >
                <feature.icon className="w-5 h-5 sm:w-6 md:w-8 sm:h-6 md:h-8 mx-auto mb-1 sm:mb-2 md:mb-4 text-gold" />
                <h3 className="text-xs sm:text-sm md:text-base font-medium text-ink mb-0.5 sm:mb-1 truncate">{feature.title}</h3>
                <p className="text-xs text-gray-500 hidden sm:block">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-12 sm:py-16 md:py-20 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-end justify-between mb-6 sm:mb-8 md:mb-12">
            <div>
              <h2 className="font-poem text-2xl sm:text-3xl md:text-4xl text-ink mb-1 sm:mb-2">诗词典藏</h2>
              <p className="text-xs sm:text-sm text-gray-500">浏览不同朝代、不同风格的诗词作品</p>
            </div>
            <Link 
              to="/tangshi" 
              className="hidden sm:flex items-center gap-1 text-sm text-gold hover:gap-2 transition-all"
            >
              查看全部 <HiOutlineChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 md:gap-5">
            {categories.map((category) => (
              <CategoryCard key={category.name} {...category} />
            ))}
          </div>
        </div>
      </section>

      {/* Featured Poems Section */}
      <section className="py-12 sm:py-16 md:py-20 px-4 sm:px-6 bg-gradient-to-b from-gray-50 to-paper">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-end justify-between mb-6 sm:mb-8 md:mb-12">
            <div>
              <h2 className="font-poem text-2xl sm:text-3xl md:text-4xl text-ink mb-1 sm:mb-2">经典推荐</h2>
              <p className="text-xs sm:text-sm text-gray-500">精选千古名篇，品味诗词之美</p>
            </div>
            <button 
              onClick={refreshFeatured}
              className="flex items-center gap-1 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm text-gray-500 
                       hover:text-gold hover:bg-gold/5 rounded-lg transition-all"
            >
              <HiOutlineRefresh className="w-3 h-3 sm:w-4 sm:h-4" />
              <span className="hidden sm:inline">换一批</span>
            </button>
          </div>

          {loading ? (
            <div className="flex justify-center py-12 sm:py-20">
              <div className="w-6 h-6 sm:w-8 sm:h-8 border-2 border-gold border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 md:gap-5">
              {featuredPoems.map((poem, index) => (
                <FeaturedPoemCard key={index} poem={poem} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Daily Poem Section */}
      {dailyPoem && (
        <section className="py-16 sm:py-20 md:py-24 px-4 sm:px-6 bg-ink text-white relative overflow-hidden">
{/* Background Decoration */}
     <div className="absolute inset-0 opacity-5 hidden sm:block">
      {/* 诗 (左上角, 最大的尺寸, 保持不变) */}
      <div className="absolute top-10 left-10 font-poem text-[100px] sm:text-[150px] md:text-[200px] leading-none">诗</div>
      {/* 词 (右下角, 保持不变) */}
      <div className="absolute bottom-10 right-10 font-poem text-[80px] sm:text-[100px] md:text-[150px] leading-none">词</div>
      {/* 新增: 唐 (右上角, 稍小的尺寸) */}
      <div className="absolute top-20 right-20 font-poem text-[70px] sm:text-[90px] md:text-[120px] leading-none opacity-40">唐</div>
      {/* 新增: 韵 (左下角, 最小的尺寸, 增加一些透明度变化) */}
      <div className="absolute bottom-20 left-20 font-poem text-[60px] sm:text-[80px] md:text-[100px] leading-none opacity-60">韵</div>
     </div>
          
          <div className="relative max-w-3xl mx-auto">
            <div className="text-center">
              {/* Badge */}
              <div className="inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 sm:py-2 bg-gold/20 rounded-full text-gold text-xs sm:text-sm mb-6 sm:mb-10">
                <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-gold rounded-full animate-pulse"></span>
                每日一诗
              </div>
              
              {/* Title */}
              <h3 className="font-poem text-2xl sm:text-3xl md:text-4xl lg:text-5xl text-gold mb-2 sm:mb-4">
                {dailyPoem.title || dailyPoem.rhythmic}
              </h3>
              <p className="text-gray-400 mb-8 sm:mb-12 text-sm sm:text-base md:text-lg">
                〔{dailyPoem.dynasty}〕{dailyPoem.author}
              </p>

              {/* Content */}
              <div className="font-poem text-lg sm:text-xl md:text-2xl lg:text-3xl text-white/90 leading-loose space-y-2 sm:space-y-3 md:space-y-4 mb-8 sm:mb-12 px-2">
                {dailyPoem.paragraphs?.slice(0, 4).map((line, i) => (
                  <p key={i} className="tracking-wide sm:tracking-widest">{line}</p>
                ))}
                {dailyPoem.paragraphs?.length > 4 && (
                  <p className="text-gray-500 text-base sm:text-lg">......</p>
                )}
              </div>

              {/* Tags */}
              {dailyPoem.tags && dailyPoem.tags.length > 0 && (
                <div className="flex flex-wrap justify-center gap-2 mb-8 sm:mb-10">
                  {dailyPoem.tags.slice(0, 3).map((tag, i) => (
                    <span key={i} className="px-2 sm:px-3 py-0.5 sm:py-1 bg-white/10 rounded-full text-xs sm:text-sm text-gray-300">
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              {/* Action */}
              <Link
                to={dailyPoem.path || '/tangshi'}
                className="inline-flex items-center gap-2 px-5 sm:px-8 py-3 sm:py-4 bg-gold text-ink text-sm sm:text-base font-medium 
                         rounded-full hover:bg-gold/90 hover:gap-3 transition-all"
              >
                阅读更多 <HiOutlineChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Quote Section */}
      <section className="py-16 sm:py-20 md:py-24 px-4 sm:px-6 bg-gradient-to-b from-paper to-white">
        <div className="max-w-3xl mx-auto text-center">
          <div className="inline-block mb-4 sm:mb-6 md:mb-8">
            <span className="text-4xl sm:text-5xl md:text-6xl">📜</span>
          </div>
          <blockquote className="font-poem text-2xl sm:text-3xl md:text-4xl lg:text-5xl text-ink leading-relaxed mb-4 sm:mb-6 md:mb-8">
            腹有诗书气自华
          </blockquote>
          <p className="font-poem text-sm sm:text-base md:text-lg text-gray-500 mb-2 sm:mb-4 px-4">
            粗缯大布裹生涯，腹有诗书气自华
          </p>
          <cite className="text-xs sm:text-sm text-gray-400">—— 苏轼《和董传留别》</cite>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 sm:py-14 md:py-16 px-4 sm:px-6 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 md:gap-8">
            {[
                { number: '三十万+', label: '诗词收录' },
                { number: '五千+',   label: '诗人词人' },
                { number: '十三',    label: '诗词分类' },
                { number: '两千五百年+', label: '年历史' },
            ].map((stat, index) => (
              <div key={index} className="text-center py-4 sm:py-6">
                <div className="font-poem text-2xl sm:text-3xl md:text-4xl lg:text-5xl text-gold mb-1 sm:mb-2">
                  {stat.number}
                </div>
                <div className="text-xs sm:text-sm text-gray-500">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
      </main>
    </>
  )
}

// 分类卡片组件
function CategoryCard({ name, description, path, image, color, count }) {
  return (
    <Link
      to={path}
      className="group relative h-32 sm:h-40 md:h-48 rounded-xl sm:rounded-2xl overflow-hidden"
    >
      {/* Background */}
      <div className="absolute inset-0">
        <img 
          src={image} 
          alt={name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          onError={(e) => { e.target.style.display = 'none' }}
        />
        <div className={`absolute inset-0 bg-gradient-to-r ${color} to-black/60`}></div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent"></div>
      </div>

      {/* Content */}
      <div className="relative h-full p-3 sm:p-4 md:p-5 flex flex-col justify-end">
        <div className="flex items-end justify-between">
          <div className="flex-1 min-w-0">
            <h3 className="font-poem text-base sm:text-lg md:text-xl lg:text-2xl text-white mb-0.5 sm:mb-1 
                         group-hover:text-gold transition-colors truncate">
              {name}
            </h3>
            <p className="text-xs sm:text-sm text-gray-300 line-clamp-1 sm:line-clamp-2">
              {description}
            </p>
          </div>
          <div className="flex flex-col items-end ml-2 flex-shrink-0">
            <span className="text-xs text-gray-400 mb-1 sm:mb-2 hidden sm:block">{count}</span>
            <div className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 bg-white/20 backdrop-blur rounded-full 
                          flex items-center justify-center group-hover:bg-gold transition-all">
              <HiOutlineChevronRight className="w-3 h-3 sm:w-4 sm:h-4 text-white group-hover:text-ink" />
            </div>
          </div>
        </div>
      </div>

      {/* Hover Border */}
      <div className="absolute inset-0 border-2 border-transparent group-hover:border-gold/50 
                    rounded-xl sm:rounded-2xl transition-colors pointer-events-none"></div>
    </Link>
  )
}

// 推荐诗词卡片
function FeaturedPoemCard({ poem }) {
  const navigate = useNavigate()
  const isTang = poem.dynasty === '唐'
  
  return (
    <div 
      onClick={() => navigate(poem.path || '/tangshi')}
      className="group bg-white rounded-xl sm:rounded-2xl border border-gray-100 overflow-hidden
                hover:shadow-xl hover:shadow-gray-100/80 hover:-translate-y-1 
                transition-all duration-300 cursor-pointer"
    >
      {/* Top Color Bar */}
      <div className={`h-1 ${isTang ? 'bg-gradient-to-r from-red-500 to-orange-500' : 'bg-gradient-to-r from-blue-500 to-purple-500'}`}></div>
      
      <div className="p-4 sm:p-5 md:p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-3 sm:mb-4">
          <div className="flex-1 min-w-0">
            <h4 className="font-poem text-base sm:text-lg md:text-xl text-ink group-hover:text-gold transition-colors truncate">
              {poem.title || poem.rhythmic}
            </h4>
            <p className="text-xs sm:text-sm text-gray-500 mt-0.5 sm:mt-1">
              〔{poem.dynasty}〕{poem.author}
            </p>
          </div>
          <span className={`text-xs px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full flex-shrink-0 ml-2 ${
            isTang ? 'bg-red-50 text-red-600' : 'bg-blue-50 text-blue-600'
          }`}>
            {poem.dynasty}诗
          </span>
        </div>

        {/* Content Preview */}
        <div className="font-poem text-sm sm:text-base text-gray-600 leading-relaxed mb-3 sm:mb-4">
          {poem.paragraphs?.slice(0, 2).map((line, i) => (
            <p key={i} className="truncate">{line}</p>
          ))}
        </div>

        {/* Tags */}
        {poem.tags && poem.tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {poem.tags.slice(0, 2).map((tag, i) => (
              <span key={i} className="text-xs bg-gray-100 text-gray-500 px-1.5 sm:px-2 py-0.5 rounded">
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}