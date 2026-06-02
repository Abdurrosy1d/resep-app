import Link from 'next/link'
import { Recipe } from '@/types'
import { Clock, Users, Star, Heart } from 'lucide-react'
import { cn, difficultyLabel, difficultyColor } from '@/lib/utils'

interface Props {
  recipe: Recipe
  isFavorited?: boolean
  showFavoriteBtn?: boolean
  onToggleFavorite?: () => void
}

export default function RecipeCard({ recipe, isFavorited, showFavoriteBtn, onToggleFavorite }: Props) {
  return (
    <div className="recipe-card group">
      {/* Image */}
      <div className="relative h-44 bg-gradient-to-br from-brand-100 to-amber-100 overflow-hidden">
        {recipe.imageUrl ? (
          <img
            src={recipe.imageUrl}
            alt={recipe.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-4xl">🍽️</div>
        )}

        {/* Category badge */}
        {recipe.category && (
          <span className="absolute top-3 left-3 badge bg-white/90 text-gray-700 backdrop-blur-sm shadow-sm">
            {recipe.category.name}
          </span>
        )}

        {/* Favorite btn */}
        {showFavoriteBtn && onToggleFavorite && (
          <button
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); onToggleFavorite() }}
            className={cn(
              'absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-sm transition-colors',
              isFavorited ? 'bg-red-500 text-white' : 'bg-white/90 text-gray-400 hover:text-red-400'
            )}
          >
            <Heart className={cn('w-4 h-4', isFavorited && 'fill-current')} />
          </button>
        )}
      </div>

      {/* Content */}
      <Link href={`/resep/${recipe.id}`} className="block p-4">
        <h3 className="font-display font-semibold text-gray-900 mb-1 line-clamp-1 group-hover:text-brand-600 transition-colors">
          {recipe.title}
        </h3>
        <p className="text-sm text-gray-400 line-clamp-2 mb-3">{recipe.description}</p>

        <div className="flex items-center justify-between text-xs text-gray-400">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" /> {recipe.cookingTime}m
            </span>
            <span className="flex items-center gap-1">
              <Users className="w-3.5 h-3.5" /> {recipe.servings}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className={cn('badge text-xs', difficultyColor(recipe.difficulty))}>
              {difficultyLabel(recipe.difficulty)}
            </span>
            {recipe.ratingCount > 0 && (
              <span className="flex items-center gap-0.5 text-yellow-500">
                <Star className="w-3.5 h-3.5 fill-current" />
                {recipe.averageRating.toFixed(1)}
              </span>
            )}
          </div>
        </div>
      </Link>
    </div>
  )
}
