import { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { 
  HiOutlineSearch, 
  HiOutlineMenuAlt3, 
  HiX,
  HiOutlineChevronDown,
  HiOutlineHome,
  HiOutlineBookOpen,
  HiOutlineUser,
  HiOutlineSparkles
} from 'react-icons/hi'
import logo from '../assets/logo.svg'

// 导航配置
const navItems = [
  { 
    name: '首页', 
    path: '/',
    icon: HiOutlineHome
  },
  { 
    name: '诗词典藏', 
    path: '/collection',
    icon: HiOutlineBookOpen,
    children: [
      { name: '全唐诗', path: '/tangshi', desc: '唐代诗歌' },
      { name: '宋词', path: '/songci', desc: '两宋词作' },
      { name: '诗经', path: '/shijing', desc: '风雅颂' },
      { name: '楚辞', path: '/chuci', desc: '浪漫主义' },
      { name: '元曲', path: '/yuanqu', desc: '散曲杂剧' },
      { name: '五代诗词', path: '/wudai', desc: '乱世风华' },
    ]
  },
  { 
    name: '经典', 
    path: '/classics',
    icon: HiOutlineSparkles,
    children: [
      { name: '论语', path: '/lunyu', desc: '儒学经典' },
      { name: '四书五经', path: '/sishu', desc: '儒家著作' },
      { name: '幽梦影', path: '/youmengying', desc: '清言小品' },
      { name: '蒙学', path: '/mengxue', desc: '启蒙经典' },
    ]
  },
  { 
    name: '诗人', 
    path: '/poets',
    icon: HiOutlineUser,
    children: [
      { name: '曹操诗集', path: '/caocao', desc: '建安风骨' },
      { name: '纳兰性德', path: '/nalan', desc: '清代词人' },
      { name: '水墨唐诗', path: '/shuimotangshi', desc: '诗中有画' },
    ]
  },
]

export default function Header() {
  const location = useLocation()
  const navigate = useNavigate()
  const [scrolled, setScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [activeDropdown, setActiveDropdown] = useState(null)
  const [mobileActiveDropdown, setMobileActiveDropdown] = useState(null)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  // 监听滚动
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // 路由变化时关闭菜单
  useEffect(() => {
    setMobileMenuOpen(false)
    setActiveDropdown(null)
    setMobileActiveDropdown(null)
    setSearchOpen(false)
  }, [location])

  // 点击外部关闭下拉菜单（仅桌面端）
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target.closest('.dropdown-container')) {
        setActiveDropdown(null)
      }
    }
    document.addEventListener('click', handleClickOutside)
    return () => document.removeEventListener('click', handleClickOutside)
  }, [])

  // 处理搜索
  const handleSearch = (e) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/tangshi?search=${encodeURIComponent(searchQuery)}`)
      setSearchOpen(false)
      setSearchQuery('')
      setMobileMenuOpen(false)
    }
  }

  // 判断是否为当前路径
  const isActive = (path) => {
    if (path === '/') return location.pathname === '/'
    return location.pathname.startsWith(path)
  }

  // 判断子菜单是否有当前路径
  const hasActiveChild = (children) => {
    return children?.some(child => location.pathname === child.path)
  }

  // 移动端切换子菜单
  const toggleMobileDropdown = (name) => {
    setMobileActiveDropdown(prev => prev === name ? null : name)
  }

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled || mobileMenuOpen
            ? 'bg-white/95 backdrop-blur-xl shadow-sm border-b border-gray-100' 
            : 'bg-transparent'
        }`}
      >
        <nav className="max-w-6xl mx-auto px-3 sm:px-4 md:px-6">
          <div className="h-14 sm:h-16 flex items-center justify-between gap-2">
            {/* Logo */}
            <Link 
              to="/" 
              className="flex items-center gap-1.5 sm:gap-2 md:gap-3 hover:opacity-80 transition-opacity flex-shrink-0 min-w-0"
            >
              <img 
                src={logo} 
                alt="Logo" 
                className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 flex-shrink-0"
              />
              {/* 响应式标题 */}
              <div className="flex flex-col min-w-0">
                <span className="font-poem text-sm sm:text-base md:text-lg text-gold leading-tight truncate">
                  <span className="hidden sm:inline">联合库古诗词曲研究组</span>
                  <span className="sm:hidden">古诗词研究组</span>
                </span>
                <span className="text-[10px] sm:text-xs text-gray-400 hidden md:block">
                  传承千年文化，品味诗词之美
                </span>
              </div>
            </Link>

            {/* Desktop Nav */}
            <div className="hidden lg:flex items-center gap-1">
              {navItems.map((item) => (
                <div 
                  key={item.name}
                  className="relative dropdown-container"
                  onMouseEnter={() => item.children && setActiveDropdown(item.name)}
                  onMouseLeave={() => setActiveDropdown(null)}
                >
                  {item.children ? (
                    <button
                      className={`flex items-center gap-1 px-3 py-2 text-sm rounded-lg transition-all ${
                        hasActiveChild(item.children)
                          ? 'text-gold bg-gold/5'
                          : 'text-gray-600 hover:text-ink hover:bg-gray-50'
                      }`}
                    >
                      {item.name}
                      <HiOutlineChevronDown className={`w-3.5 h-3.5 transition-transform ${
                        activeDropdown === item.name ? 'rotate-180' : ''
                      }`} />
                    </button>
                  ) : (
                    <Link
                      to={item.path}
                      className={`px-3 py-2 text-sm rounded-lg transition-all ${
                        isActive(item.path)
                          ? 'text-gold bg-gold/5'
                          : 'text-gray-600 hover:text-ink hover:bg-gray-50'
                      }`}
                    >
                      {item.name}
                    </Link>
                  )}

                  {/* Desktop Dropdown Menu */}
                  {item.children && activeDropdown === item.name && (
                    <div className="absolute top-full left-0 pt-2 z-50">
                      <div className="bg-white rounded-xl shadow-xl border border-gray-100 py-2 min-w-[200px] animate-fadeIn">
                        {item.children.map((child) => (
                          <Link
                            key={child.path}
                            to={child.path}
                            className={`flex items-center justify-between px-4 py-2.5 transition-colors ${
                              location.pathname === child.path
                                ? 'bg-gold/5 text-gold'
                                : 'text-gray-600 hover:bg-gray-50 hover:text-ink'
                            }`}
                          >
                            <span className="font-medium">{child.name}</span>
                            <span className="text-xs text-gray-400">{child.desc}</span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-1 flex-shrink-0">
              {/* Search Button */}
              <button 
                onClick={() => setSearchOpen(!searchOpen)}
                className={`p-2 rounded-lg transition-all ${
                  searchOpen 
                    ? 'bg-gold/10 text-gold' 
                    : 'text-gray-500 hover:text-ink hover:bg-gray-100'
                }`}
              >
                <HiOutlineSearch className="w-5 h-5" />
              </button>

              {/* Mobile Menu Button */}
              <button 
                className="lg:hidden p-2 text-gray-500 hover:text-ink hover:bg-gray-100 rounded-lg transition-all"
                onClick={() => {
                  setMobileMenuOpen(!mobileMenuOpen)
                  if (!mobileMenuOpen) {
                    setSearchOpen(false)
                  }
                }}
              >
                {mobileMenuOpen ? (
                  <HiX className="w-5 h-5" />
                ) : (
                  <HiOutlineMenuAlt3 className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>

          {/* Search Bar - Expandable */}
          <div className={`overflow-hidden transition-all duration-300 ${
            searchOpen ? 'max-h-20 pb-3 sm:pb-4' : 'max-h-0'
          }`}>
            <form onSubmit={handleSearch} className="relative">
              <HiOutlineSearch className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="搜索诗词、诗人、名句..."
                className="w-full pl-10 sm:pl-12 pr-16 sm:pr-24 py-2.5 sm:py-3 bg-gray-50 rounded-lg sm:rounded-xl 
                         border border-gray-200 focus:border-gold focus:ring-2 focus:ring-gold/20 
                         outline-none transition-all text-sm"
                autoFocus={searchOpen}
              />
              <button 
                type="submit"
                className="absolute right-1.5 sm:right-2 top-1/2 -translate-y-1/2 px-3 sm:px-4 py-1.5 
                         bg-ink text-white text-xs sm:text-sm rounded-md sm:rounded-lg hover:bg-gray-800 transition-colors"
              >
                搜索
              </button>
            </form>
          </div>

          {/* Mobile Menu */}
          <div className={`lg:hidden transition-all duration-300 ease-in-out ${
            mobileMenuOpen 
              ? 'max-h-[75vh] opacity-100 visible' 
              : 'max-h-0 opacity-0 invisible'
          }`}>
            <div className="py-3 border-t border-gray-100 space-y-1 overflow-y-auto max-h-[70vh] overscroll-contain">
              {navItems.map((item) => (
                <div key={item.name} className="px-1">
                  {item.children ? (
                    // 有子菜单
                    <div>
                      <button
                        onClick={(e) => {
                          e.preventDefault()
                          e.stopPropagation()
                          toggleMobileDropdown(item.name)
                        }}
                        className={`w-full flex items-center justify-between px-3 py-3 rounded-lg transition-colors ${
                          hasActiveChild(item.children)
                            ? 'bg-gold/5 text-gold'
                            : 'text-gray-700 hover:bg-gray-50 active:bg-gray-100'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <item.icon className="w-5 h-5 flex-shrink-0" />
                          <span className="font-medium text-sm">{item.name}</span>
                        </div>
                        <HiOutlineChevronDown 
                          className={`w-4 h-4 flex-shrink-0 transition-transform duration-200 ${
                            mobileActiveDropdown === item.name ? 'rotate-180' : ''
                          }`} 
                        />
                      </button>
                      
                      {/* Mobile Submenu */}
                      <div 
                        className={`overflow-hidden transition-all duration-300 ease-in-out ${
                          mobileActiveDropdown === item.name 
                            ? 'max-h-[500px] opacity-100' 
                            : 'max-h-0 opacity-0'
                        }`}
                      >
                        <div className="ml-8 mr-2 my-1 py-1 border-l-2 border-gray-100 space-y-0.5">
                          {item.children.map((child) => (
                            <Link
                              key={child.path}
                              to={child.path}
                              onClick={() => setMobileMenuOpen(false)}
                              className={`flex items-center justify-between px-4 py-2.5 rounded-r-lg transition-colors ${
                                location.pathname === child.path
                                  ? 'bg-gold/10 text-gold border-l-2 border-gold -ml-[2px]'
                                  : 'text-gray-600 hover:bg-gray-50 active:bg-gray-100'
                              }`}
                            >
                              <span className="text-sm">{child.name}</span>
                              <span className="text-xs text-gray-400">{child.desc}</span>
                            </Link>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    // 无子菜单
                    <Link
                      to={item.path}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center gap-3 px-3 py-3 rounded-lg transition-colors ${
                        isActive(item.path)
                          ? 'bg-gold/5 text-gold'
                          : 'text-gray-700 hover:bg-gray-50 active:bg-gray-100'
                      }`}
                    >
                      <item.icon className="w-5 h-5 flex-shrink-0" />
                      <span className="font-medium text-sm">{item.name}</span>
                    </Link>
                  )}
                </div>
              ))}

              {/* Mobile Quick Links */}
              <div className="pt-3 mt-3 border-t border-gray-100 px-1">
                <p className="px-3 py-2 text-xs text-gray-400">快速访问</p>
                <div className="grid grid-cols-3 gap-2 px-2">
                  {[
                    { name: '唐诗', path: '/tangshi' },
                    { name: '宋词', path: '/songci' },
                    { name: '诗经', path: '/shijing' },
                  ].map((item) => (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => setMobileMenuOpen(false)}
                      className="text-center py-2 text-xs text-gray-600 bg-gray-50 hover:bg-gray-100 
                               rounded-lg transition-colors"
                    >
                      {item.name}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </nav>
      </header>

      {/* Mobile Menu Overlay */}
      <div 
        className={`fixed inset-0 bg-black/20 z-40 lg:hidden transition-opacity duration-300 ${
          mobileMenuOpen ? 'opacity-100 visible' : 'opacity-0 invisible'
        }`}
        onClick={() => setMobileMenuOpen(false)}
      />
    </>
  )
}