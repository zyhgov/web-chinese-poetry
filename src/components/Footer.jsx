import { Link } from 'react-router-dom'
import { 
  HiHeart, 
  HiOutlineExternalLink,
  HiOutlineShieldCheck,
  HiOutlineCode,
  HiOutlineBookOpen
} from 'react-icons/hi'
import { 
  FaGithub, 
  FaCloudflare 
} from 'react-icons/fa'
import { SiCloudflare } from 'react-icons/si'
import logo from '../assets/logo.png'

// 诗词典藏链接
const collectionLinks = [
  { name: '全唐诗', path: '/tangshi' },
  { name: '宋词', path: '/songci' },
  { name: '诗经', path: '/shijing' },
  { name: '楚辞', path: '/chuci' },
  { name: '元曲', path: '/yuanqu' },
  { name: '论语', path: '/lunyu' },
]

// 经典专题链接
const classicLinks = [
  { name: '四书五经', path: '/sishu' },
  { name: '曹操诗集', path: '/caocao' },
  { name: '纳兰性德', path: '/nalan' },
  { name: '幽梦影', path: '/youmengying' },
  { name: '五代诗词', path: '/wudai' },
  { name: '水墨唐诗', path: '/shuimotangshi' },
]

// 关于链接
const aboutLinks = [
  { name: '关于我们', href: 'https://zyhorg.cn', external: true },
  { name: '数据来源', href: 'https://github.com/chinese-poetry/chinese-poetry', external: true },
  { name: '开源项目', href: 'https://github.com/chinese-poetry/chinese-poetry', external: true },
  { name: '联系我们', href: 'https://zyhorg.cn/#contact', external: true },
]

export default function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="bg-gray-900 text-white">
      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        {/* Top Section */}
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-5 gap-8 sm:gap-10 mb-10 sm:mb-12">
          {/* Brand - 占两列 */}
          <div className="col-span-2 lg:col-span-2">
            <Link to="/" className="flex items-center gap-2 sm:gap-3 mb-4 sm:mb-6">
              <img src={logo} alt="Logo" className="w-8 h-8 sm:w-10 sm:h-10" />
              <div>
                <span className="font-poem text-xl sm:text-2xl text-gold block">古诗词曲</span>
                <span className="text-xs text-gray-500">联合库古诗词曲研究组</span>
              </div>
            </Link>
            
            <p className="text-gray-400 text-sm leading-relaxed mb-4 sm:mb-6 max-w-sm">
              传承千年文化，品味诗词之美。收录唐诗、宋词、元曲、诗经、楚辞等三十余万首经典作品，
              致力于中华传统文化的数字化传承与弘扬。
            </p>

            <div className="font-poem text-gold text-base sm:text-lg flex items-center gap-2">
              <HiOutlineBookOpen className="w-5 h-5" />
              腹有诗书气自华
            </div>
          </div>

          {/* 诗词典藏 */}
          <div className="col-span-1">
            <h4 className="font-medium text-white mb-3 sm:mb-4 text-sm sm:text-base">诗词典藏</h4>
            <ul className="space-y-2 sm:space-y-2.5">
              {collectionLinks.map((item) => (
                <li key={item.name}>
                  <Link 
                    to={item.path} 
                    className="text-gray-400 hover:text-gold text-xs sm:text-sm transition-colors duration-300"
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* 经典专题 */}
          <div className="col-span-1">
            <h4 className="font-medium text-white mb-3 sm:mb-4 text-sm sm:text-base">经典专题</h4>
            <ul className="space-y-2 sm:space-y-2.5">
              {classicLinks.map((item) => (
                <li key={item.name}>
                  <Link 
                    to={item.path} 
                    className="text-gray-400 hover:text-gold text-xs sm:text-sm transition-colors duration-300"
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* 关于 */}
          <div className="col-span-2 sm:col-span-1">
            <h4 className="font-medium text-white mb-3 sm:mb-4 text-sm sm:text-base">关于</h4>
            <ul className="space-y-2 sm:space-y-2.5">
              {aboutLinks.map((item) => (
                <li key={item.name}>
                  {item.external ? (
                    <a 
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-gray-400 hover:text-gold text-xs sm:text-sm transition-colors duration-300 
                               inline-flex items-center gap-1"
                    >
                      {item.name}
                      <HiOutlineExternalLink className="w-3 h-3" />
                    </a>
                  ) : (
                    <Link 
                      to={item.path} 
                      className="text-gray-400 hover:text-gold text-xs sm:text-sm transition-colors duration-300"
                    >
                      {item.name}
                    </Link>
                  )}
                </li>
              ))}
            </ul>

            {/* GitHub Link */}
            <a 
              href="https://github.com/chinese-poetry/chinese-poetry"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 mt-4 px-3 py-2 bg-gray-800 hover:bg-gray-700 
                       rounded-lg text-xs sm:text-sm text-gray-300 hover:text-white transition-all"
            >
              <FaGithub className="w-4 h-4" />
              <span>chinese-poetry</span>
            </a>
          </div>
        </div>

        {/* Data Source Banner */}
        <div className="mb-8 sm:mb-10 p-4 sm:p-6 bg-gray-800/50 rounded-xl sm:rounded-2xl border border-gray-700/50">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start sm:items-center gap-3 sm:gap-4">
              <div className="p-2 sm:p-2.5 bg-gold/10 rounded-lg">
                <HiOutlineCode className="w-5 h-5 sm:w-6 sm:h-6 text-gold" />
              </div>
              <div>
                <h5 className="text-white text-sm sm:text-base font-medium mb-1">开源数据</h5>
                <p className="text-gray-400 text-xs sm:text-sm">
                  诗词数据来源于 GitHub 开源项目 chinese-poetry，chinese-poetry是最全的中华古诗词数据库, 唐宋两朝近一万四千古诗人, 接近5.5万首唐诗加26万宋诗。 两宋时期1564位词人，21050首词。
                </p>
              </div>
            </div>
            <a 
              href="https://github.com/chinese-poetry/chinese-poetry"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-4 py-2 bg-gray-700 hover:bg-gray-600 
                       rounded-lg text-sm text-white transition-colors whitespace-nowrap"
            >
              <FaGithub className="w-4 h-4" />
              <span className="hidden sm:inline">查看项目</span>
              <span className="sm:hidden">GitHub</span>
            </a>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-gray-800"></div>

        {/* Bottom Section */}
        <div className="pt-6 sm:pt-8">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-4 sm:gap-6">
            {/* Copyright */}
            <div className="text-center lg:text-left">
              <p className="text-gray-500 text-xs sm:text-sm">
                © {currentYear} 联合库古诗词曲研究组 · All Rights Reserved
              </p>
            </div>

            {/* Made By */}
            <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-6 text-xs sm:text-sm">
              {/* UNHub */}
                <div className="flex items-center gap-2 text-gray-400">
                <span>Made with</span>
                <HiHeart className="w-4 h-4 text-red-500 animate-heartbeat" />
                <span>by</span>
                <span className="text-white font-medium">UNHub 数据研究中心</span>
                </div>

              {/* Cloudflare */}
              <div className="flex items-center gap-2 text-gray-400">
                <HiOutlineShieldCheck className="w-4 h-4 text-orange-500" />
                <span>Security by</span>
                <a 
                  href="https://www.cloudflare.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-orange-400 hover:text-orange-300 transition-colors font-medium"
                >
                  Cloudflare
                </a>
              </div>
            </div>
          </div>

          {/* Additional Info */}
          <div className="mt-6 pt-6 border-t border-gray-800/50 flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-8 text-xs text-gray-500">
            <span>诗词数据持续更新中</span>
            <span className="hidden sm:inline">·</span>
            <span>如有问题请联系 info@zyhorg.cn</span>
            <span className="hidden sm:inline">·</span>
            <a 
              href="https://github.com/chinese-poetry/chinese-poetry"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-gold transition-colors"
            >
              欢迎贡献数据
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}