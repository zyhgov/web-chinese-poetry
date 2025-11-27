import { Link } from 'react-router-dom'
import { HiArrowRight } from 'react-icons/hi'

export default function CategoryCard({ emoji, name, description, path }) {
  return (
    <Link
      to={path || '#'}
      className="group block p-6 bg-white rounded-2xl border border-gray-200 
                 hover:border-gold/50 hover:shadow-lg hover:shadow-gold/5
                 hover:-translate-y-1 transition-all duration-300"
    >
      <div className="flex items-start justify-between mb-4">
        <span className="text-3xl">{emoji}</span>
        <HiArrowRight className="w-4 h-4 text-gray-300 group-hover:text-gold 
                                  group-hover:translate-x-1 transition-all duration-300" />
      </div>
      <h3 className="font-poem text-xl text-ink mb-2 group-hover:text-gold transition-colors duration-300">
        {name}
      </h3>
      <p className="text-sm text-gray-500 leading-relaxed">
        {description}
      </p>
    </Link>
  )
}