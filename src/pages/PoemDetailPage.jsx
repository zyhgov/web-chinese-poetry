import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { HiOutlineArrowLeft, HiOutlineShare, HiOutlineStar, HiOutlineBookmark } from 'react-icons/hi'
import { generatePoemTitle, generatePoemDescription, generatePoemKeywords, generatePoemSchema } from '../utils/seoHelpers'

export default function PoemDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [poem, setPoem] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const loadPoem = async () => {
      try {
        setLoading(true)
        
        // 尝试从 URL 参数中获取诗词信息
        const decodedId = decodeURIComponent(id)
        
        // 搜索所有可能的数据源
        const sources = [
          '/data/全唐诗/唐诗三百首.json',
          '/data/全唐诗/唐诗补录.json',
          '/data/全唐诗/poet.tang.0.json',
          '/data/全唐诗/poet.tang.1000.json',
          '/data/全唐诗/poet.tang.2000.json',
          '/data/全唐诗/poet.tang.3000.json',
          '/data/全唐诗/poet.tang.4000.json',
          '/data/全唐诗/poet.tang.5000.json',
          '/data/宋词/宋词三百首.json',
          '/data/宋词/ci.song.0.json',
          '/data/宋词/ci.song.1000.json',
          '/data/诗经/诗经.json',
          '/data/楚辞/chuci.json',
          '/data/曹操诗集/caocao.json',
          '/data/纳兰性德/纳兰性德诗集.json',
        ]

        let foundPoem = null

        for (const source of sources) {
          try {
            const res = await fetch(source)
            if (!res.ok) continue
            
            const data = await res.json()
            
            // 在数据中搜索诗词
            foundPoem = data.find(p => {
              // 多种可能的字段名：title, rhythmic, name 等
              const poemTitle = p.title || p.rhythmic || p.name || ''
              const poemAuthor = p.author || ''
              
              // 构建多种可能的 ID 格式
              const poemId1 = `${poemAuthor}-${poemTitle}`.toLowerCase()
              const poemId2 = `${poemTitle}`.toLowerCase()
              const searchId = decodedId.toLowerCase()
              
              return poemId1 === searchId || 
                     poemId2 === searchId ||
                     p.id === decodedId ||
                     poemTitle === decodedId ||
                     poemAuthor === decodedId
            })
            
            if (foundPoem) {
              // 添加来源信息
              const sourceMap = {
                '/data/全唐诗/唐诗三百首.json': '唐诗',
                '/data/全唐诗/唐诗补录.json': '唐诗',
                '/data/全唐诗/poet.tang.0.json': '唐诗',
                '/data/全唐诗/poet.tang.1000.json': '唐诗',
                '/data/全唐诗/poet.tang.2000.json': '唐诗',
                '/data/全唐诗/poet.tang.3000.json': '唐诗',
                '/data/全唐诗/poet.tang.4000.json': '唐诗',
                '/data/全唐诗/poet.tang.5000.json': '唐诗',
                '/data/宋词/宋词三百首.json': '宋词',
                '/data/宋词/ci.song.0.json': '宋词',
                '/data/宋词/ci.song.1000.json': '宋词',
                '/data/诗经/诗经.json': '诗经',
                '/data/楚辞/chuci.json': '楚辞',
                '/data/曹操诗集/caocao.json': '曹操诗集',
                '/data/纳兰性德/纳兰性德诗集.json': '纳兰性德',
              }
              foundPoem.category = sourceMap[source] || '古诗词'
              foundPoem.poemId = `${foundPoem.author}-${foundPoem.title || foundPoem.rhythmic}`
              break
            }
          } catch (err) {
            continue
          }
        }

        if (foundPoem) {
          setPoem(foundPoem)
        } else {
          setError(`未找到该诗词: ${decodedId}`)
        }
        
        setLoading(false)
      } catch (err) {
        console.error('加载诗词失败:', err)
        setError('加载诗词失败，请稍后重试')
        setLoading(false)
      }
    }

    loadPoem()
  }, [id])

  if (loading) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center bg-paper">
        <div className="text-center">
          <div className="inline-block w-12 h-12 border-4 border-gold border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-gray-500 text-lg">加载诗词中...</p>
        </div>
      </div>
    )
  }

  if (error || !poem) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center bg-paper">
        <div className="text-center max-w-md mx-auto px-4">
          <div className="text-6xl mb-6">📜</div>
          <p className="text-gray-500 text-lg mb-6">{error || '未找到该诗词'}</p>
          <button
            onClick={() => navigate(-1)}
            className="px-6 py-3 bg-gold text-ink rounded-lg hover:bg-gold/90 transition-colors"
          >
            返回上一页
          </button>
        </div>
      </div>
    )
  }

  // 生成 SEO 数据
  const title = generatePoemTitle(poem.title || poem.rhythmic, poem.author, poem.category)
  const description = generatePoemDescription(
    poem.title || poem.rhythmic,
    poem.author,
    poem.paragraphs?.join('\n') || poem.content || '',
    poem.category
  )
  const keywords = generatePoemKeywords(poem.title || poem.rhythmic, poem.author, poem.category)
  const schema = generatePoemSchema({
    title: poem.title || poem.rhythmic,
    author: poem.author,
    content: poem.paragraphs?.join('\n') || poem.content || '',
    category: poem.category,
    year: poem.year || poem.dynasty
  })

  const poemContent = poem.paragraphs || (poem.content ? poem.content.split('\n') : [])

  return (
    <>
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={description} />
        <meta name="keywords" content={keywords} />
        
        {/* Open Graph */}
        <meta property="og:type" content="article" />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:url" content={`https://chinese-poetry.zyhorg.cn/poem/${poem.poemId || id}`} />
        <meta property="og:image" content="https://chinese-poetry.zyhorg.cn/logo.png" />
        
        {/* Twitter Card */}
        <meta name="twitter:card" content="summary" />
        <meta name="twitter:title" content={poem.title || poem.rhythmic} />
        <meta name="twitter:description" content={description} />
        
        {/* 规范链接 */}
        <link rel="canonical" href={`https://chinese-poetry.zyhorg.cn/poem/${poem.poemId || id}`} />
        
        {/* 结构化数据 */}
        <script type="application/ld+json">
          {JSON.stringify(schema)}
        </script>
      </Helmet>

      <main className="min-h-screen pt-20 pb-20 bg-paper">
        {/* 面包屑导航 */}
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Link to="/" className="hover:text-gold transition-colors">首页</Link>
            <span>/</span>
            <Link 
              to={`/${poem.category === '唐诗' ? 'tangshi' : poem.category === '宋词' ? 'songci' : 'shijing'}`}
              className="hover:text-gold transition-colors"
            >
              {poem.category}
            </Link>
            <span>/</span>
            <span className="text-ink">{poem.title || poem.rhythmic}</span>
          </div>
        </div>

        {/* 诗词内容 */}
        <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* 标题和作者 */}
          <div className="mb-12">
            <h1 className="font-poem text-5xl sm:text-6xl text-ink mb-4">
              {poem.title || poem.rhythmic}
            </h1>
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-6">
                <div>
                  <p className="text-sm text-gray-500">作者</p>
                  <p className="text-lg text-ink font-semibold">{poem.author}</p>
                </div>
                <div className="hidden sm:block h-8 w-px bg-gray-200"></div>
                <div className="hidden sm:block">
                  <p className="text-sm text-gray-500">分类</p>
                  <p className="text-lg text-gold font-semibold">{poem.category}</p>
                </div>
              </div>
              
              {/* 操作按钮 */}
              <div className="flex gap-2">
                <button className="p-3 rounded-full border border-gray-200 hover:bg-gray-50 transition-colors" title="收藏">
                  <HiOutlineStar className="w-5 h-5 text-gray-600" />
                </button>
                <button className="p-3 rounded-full border border-gray-200 hover:bg-gray-50 transition-colors" title="分享">
                  <HiOutlineShare className="w-5 h-5 text-gray-600" />
                </button>
                <button className="p-3 rounded-full border border-gray-200 hover:bg-gray-50 transition-colors" title="保存">
                  <HiOutlineBookmark className="w-5 h-5 text-gray-600" />
                </button>
              </div>
            </div>
          </div>

          {/* 诗词正文 */}
          <div className="bg-white rounded-2xl border border-gray-100 p-8 sm:p-12 mb-12 shadow-sm">
            <div className="font-poem text-2xl sm:text-3xl leading-relaxed text-ink whitespace-pre-line">
              {poemContent.map((line, idx) => (
                <p key={idx} className="mb-4 last:mb-0">
                  {line}
                </p>
              ))}
            </div>
          </div>

          {/* 诗词信息 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-12">
            {poem.year && (
              <div className="bg-white rounded-lg border border-gray-100 p-6">
                <p className="text-sm text-gray-500 mb-2">年代</p>
                <p className="text-lg text-ink font-semibold">{poem.year}</p>
              </div>
            )}
            
            {poem.tags && poem.tags.length > 0 && (
              <div className="bg-white rounded-lg border border-gray-100 p-6">
                <p className="text-sm text-gray-500 mb-3">标签</p>
                <div className="flex flex-wrap gap-2">
                  {poem.tags.slice(0, 5).map((tag, idx) => (
                    <span 
                      key={idx}
                      className="px-3 py-1 bg-gold/10 text-gold text-sm rounded-full"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* 赏析或注释 */}
          {poem.notes && (
            <div className="bg-gold/5 border border-gold/20 rounded-lg p-6 sm:p-8 mb-12">
              <h2 className="text-xl font-semibold text-ink mb-4">注释</h2>
              <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                {poem.notes}
              </p>
            </div>
          )}

          {poem.explain && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 sm:p-8 mb-12">
              <h2 className="text-xl font-semibold text-ink mb-4">解释</h2>
              <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                {poem.explain}
              </p>
            </div>
          )}

          {/* 返回按钮 */}
          <div className="pt-8 border-t border-gray-200">
            <button
              onClick={() => navigate(-1)}
              className="inline-flex items-center gap-2 px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
            >
              <HiOutlineArrowLeft className="w-5 h-5" />
              返回
            </button>
          </div>
        </article>
      </main>
    </>
  )
}
