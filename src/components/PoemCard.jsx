import { Link } from 'react-router-dom'
import { HiOutlineBookOpen } from 'react-icons/hi'

export default function PoemCard({ title, author, dynasty, preview, poemId, onClick }) {
  const handleClick = (e) => {
    if (onClick) {
      e.preventDefault()
      onClick()
    }
  }

  const CardContent = (
    <div className="group p-6 bg-white rounded-2xl border border-gray-200 
                    hover:border-gold/50 hover:shadow-lg hover:shadow-gold/5
                    hover:scale-[1.02] cursor-pointer transition-all duration-300">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="font-poem text-xl text-ink group-hover:text-gold transition-colors duration-300">
            {title}
          </h3>
          <p className="text-sm text-gray-500 mt-1">
            〔{dynasty}〕{author}
          </p>
        </div>
        <HiOutlineBookOpen className="w-5 h-5 text-gray-300 group-hover:text-gold transition-colors duration-300" />
      </div>
      <div className="font-poem text-gray-600 leading-loose">
        {preview.map((line, i) => (
          <p key={i}>{line}</p>
        ))}
      </div>
    </div>
  )

  // 如果有 poemId，使用 Link 导航到详情页
  if (poemId) {
    return (
      <Link to={`/poem/${encodeURIComponent(poemId)}`} onClick={handleClick}>
        {CardContent}
      </Link>
    )
  }

  // 否则返回普通的 div
  return CardContent
}