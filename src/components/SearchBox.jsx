import { useState } from 'react'
import { HiOutlineSearch } from 'react-icons/hi'

export default function SearchBox() {
  const [focused, setFocused] = useState(false)

  return (
    <div
      className={`flex items-center bg-white rounded-full border-2 transition-all duration-300 ${
        focused ? 'border-gold shadow-lg shadow-gold/10' : 'border-gray-200'
      }`}
    >
      <HiOutlineSearch className="w-5 h-5 text-gray-400 ml-5" />
      <input
        type="text"
        placeholder="搜索诗词、诗人、名句..."
        className="flex-1 px-4 py-4 bg-transparent outline-none text-ink placeholder-gray-400"
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      />
      <button className="m-1.5 px-6 py-2.5 bg-[#1d1d1f] text-white rounded-full 
                         hover:bg-[#2a2a2c] active:scale-95 transition-all duration-200 text-sm font-medium">
        搜索
      </button>
    </div>
  )
}