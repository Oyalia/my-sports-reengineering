import React from "react"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface TeamTabsProps {
  activeTab: string;
  onTabChange: (val: string) => void;
}

export const TABS = [
  { id: "overview", label: "Огляд" },
  { id: "news", label: "Новини" },
  { id: "results", label: "Результати" },
  { id: "fixtures", label: "Розклад" },
  { id: "standings", label: "Таблиця" },
  { id: "squad", label: "Склад" }
];

export function TeamTabs({ activeTab, onTabChange }: TeamTabsProps) {
  return (
    <div className="w-full border-b border-white/10 mt-6 overflow-x-auto scrollbar-hide">
      <Tabs value={activeTab} onValueChange={onTabChange} className="w-full">
        <TabsList className="bg-transparent p-0 h-auto flex justify-start gap-6 border-b-0 w-max min-w-full">
          {TABS.map((tab) => (
            <TabsTrigger
              key={tab.id}
              value={tab.id}
              className={`pb-4 pt-2 px-1 rounded-none border-b-2 bg-transparent hover:text-white transition-all data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-primary data-[state=active]:text-primary text-zinc-400 font-medium text-base ${activeTab === tab.id ? 'border-primary text-primary' : 'border-transparent'}`}
            >
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
    </div>
  )
}
