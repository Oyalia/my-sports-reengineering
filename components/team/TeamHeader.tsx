import React from "react"
import { Star, MapPin } from "lucide-react"
import { Button } from "@/components/ui/button"
import { TeamLogo } from "@/components/ui/TeamLogo"
import { SportImage } from "@/components/catalog/SportImage"

interface TeamHeaderProps {
  name: string
  country: string
  logoUrl?: string | null
  isFavorite?: boolean
  onToggleFavorite?: () => void
}

export function TeamHeader({ name, country, logoUrl, isFavorite, onToggleFavorite }: TeamHeaderProps) {
  return (
    <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-zinc-900 to-black border border-white/10 p-6 sm:p-8 flex items-center gap-6 shadow-2xl">
      {/* Background glow effect */}
      <div className="absolute top-0 right-0 -mr-20 -mt-20 w-64 h-64 bg-primary/20 blur-[100px] rounded-full pointer-events-none" />
      
      <div className="relative z-10 w-24 h-24 sm:w-32 sm:h-32 bg-white/5 rounded-full p-2 border border-white/10 flex-shrink-0 flex items-center justify-center">
        {logoUrl ? (
          <SportImage src={logoUrl} alt={name} className="w-full h-full object-contain" />
        ) : (
          <TeamLogo teamId={name} teamName={name} className="w-full h-full" />
        )}
      </div>
      
      <div className="relative z-10 flex-1">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 text-zinc-400 mb-2">
              <MapPin className="w-4 h-4" />
              <span className="text-sm font-medium uppercase tracking-wider">{country}</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">{name}</h1>
          </div>
          
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={onToggleFavorite}
            className={`rounded-full hover:bg-white/10 transition-colors ${isFavorite ? 'text-yellow-400' : 'text-zinc-400'}`}
          >
            <Star className="w-6 h-6" fill={isFavorite ? "currentColor" : "none"} />
          </Button>
        </div>
      </div>
    </div>
  )
}
