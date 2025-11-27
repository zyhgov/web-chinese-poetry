import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { HelmetProvider } from 'react-helmet-async'
import Header from './components/Header'
import Footer from './components/Footer'
import Home from './pages/Home'
import CaoCao from './pages/CaoCao'
import NaLanXingDe from './pages/NaLanXingDe'
import ChuCi from './pages/ChuCi'
import LunYu from './pages/LunYu'
import ShiJing from './pages/ShiJing'
import SongCi from './pages/SongCi'
import YuanQu from './pages/YuanQu'
import MengXue from './pages/MengXue'
import ShuiMoTangShi from './pages/ShuiMoTangShi'
import SiShuWuJing from './pages/SiShuWuJing'
import YouMengYing from './pages/YouMengYing'
import WuDai from './pages/WuDai'
import TangShi from './pages/TangShi'
import PoemDetailPage from './pages/PoemDetailPage'
import './index.css'

function ScrollToTop() {
  const { pathname } = useLocation()
  
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  
  return null
}

function App() {
  return (
    <HelmetProvider>
      <BrowserRouter>
        <ScrollToTop />
        <div className="min-h-screen flex flex-col">
          <Header />
          <div className="flex-1">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/caocao" element={<CaoCao />} />
              <Route path="/nalanxingde" element={<NaLanXingDe />} />
              <Route path="/chuci" element={<ChuCi />} />
              <Route path="/lunyu" element={<LunYu />} />
              <Route path="/shijing" element={<ShiJing />} />
              <Route path="/songci" element={<SongCi />} />
              <Route path="/yuanqu" element={<YuanQu />} />
              <Route path="/mengxue" element={<MengXue />} />
              <Route path="/shuimotangshi" element={<ShuiMoTangShi />} />
              <Route path="/sishu" element={<SiShuWuJing />} />
              <Route path="/youmengying" element={<YouMengYing />} />
              <Route path="/wudai" element={<WuDai />} />
              <Route path="/tangshi" element={<TangShi />} />
              <Route path="/poem/:id" element={<PoemDetailPage />} />
            </Routes>
          </div>
          <Footer />
        </div>
      </BrowserRouter>
    </HelmetProvider>
  )
}

export default App