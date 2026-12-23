"use client"

import React, { useState } from "react"
import { TeamHeader } from "./TeamHeader"
import { TeamTabs } from "./TeamTabs"
import { TeamSquad, Player } from "./TeamSquad"
import { TeamMatches, Match } from "./TeamMatches"

// Dummy data for preview based on Flashscore 'Inter' HTML
const DUMMY_SQUAD: Player[] = [
  { id: "1", number: 1, name: "Ян Зоммер", position: "goalkeeper" },
  { id: "2", number: 95, name: "Алессандро Бастоні", position: "defender" },
  { id: "3", number: 20, name: "Хакан Чалханоглу", position: "midfielder" },
  { id: "4", number: 10, name: "Лаутаро Мартінес", position: "forward" },
];

const DUMMY_MATCHES: Match[] = [
  { id: "m1", date: "24.05.2026", homeTeam: "Інтер", awayTeam: "Мілан", homeScore: 2, awayScore: 1, status: "finished", competition: "Серія А" },
  { id: "m2", date: "31.05.2026", homeTeam: "Ювентус", awayTeam: "Інтер", status: "scheduled", competition: "Серія А" },
];

export function TeamPageLayout() {
  const [activeTab, setActiveTab] = useState("overview");

  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-6 space-y-6">
      <TeamHeader 
        name="Інтер" 
        country="Італія" 
        isFavorite={true}
      />
      
      <TeamTabs activeTab={activeTab} onTabChange={setActiveTab} />
      
      <div className="mt-8">
        {activeTab === "overview" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <TeamMatches title="Останні результати" matches={DUMMY_MATCHES.filter(m => m.status === 'finished')} />
            <TeamMatches title="Наступні матчі" matches={DUMMY_MATCHES.filter(m => m.status === 'scheduled')} />
          </div>
        )}
        
        {activeTab === "results" && (
          <TeamMatches title="Всі результати" matches={DUMMY_MATCHES.filter(m => m.status === 'finished')} />
        )}

        {activeTab === "fixtures" && (
          <TeamMatches title="Розклад матчів" matches={DUMMY_MATCHES.filter(m => m.status === 'scheduled')} />
        )}
        
        {activeTab === "squad" && (
          <TeamSquad players={DUMMY_SQUAD} />
        )}
        
        {/* Placeholder for other tabs */}
        {(activeTab === "news" || activeTab === "standings") && (
          <div className="flex items-center justify-center h-48 border border-dashed border-white/10 rounded-xl">
            <p className="text-zinc-500">Контент для вкладки &ldquo;{activeTab}&rdquo; у розробці...</p>
          </div>
        )}
      </div>
    </div>
  )
}
