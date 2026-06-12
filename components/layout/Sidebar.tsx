"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Home, 
  CalendarDays, 
  Trophy, 
  Users, 
  Medal,
  Activity,
  Star,
  Newspaper,
  LayoutDashboard,
  Zap,
  Gamepad2,
  ListOrdered,
  Trophy as TrophyIcon
} from "lucide-react";

interface NavGroup {
  title: string;
  items: {
    title: string;
    href: string;
    icon: React.ElementType;
    exact?: boolean;
  }[];
}

const navGroups: NavGroup[] = [
  {
    title: "Головне",
    items: [
      { title: "Головна", href: "/", icon: Home, exact: true },
      { title: "Матчі та розклад", href: "/matches", icon: CalendarDays },
      { title: "Новини", href: "/news", icon: Newspaper },
    ],
  },
  {
    title: "База даних",
    items: [
      { title: "Каталог", href: "/catalog", icon: Trophy, exact: true },
      { title: "Турніри", href: "/catalog/leagues", icon: Medal },
      { title: "Команди", href: "/catalog/teams", icon: Users },
      { title: "Гравці", href: "/catalog/players", icon: Activity },
    ],
  },
  {
    title: "Персональне",
    items: [
      { title: "Обране", href: "/favorites", icon: Star },
      { title: "Панель управління", href: "/dashboard", icon: LayoutDashboard },
    ],
  },
  {
    title: "Інтерактив",
    items: [
      { title: "Dream Team", href: "/dream-team", icon: Gamepad2 },
      { title: "Тир-листи", href: "/tier-lists", icon: ListOrdered },
      { title: "Голосування", href: "/ballon-dor", icon: TrophyIcon },
    ],
  }
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden lg:flex flex-col w-[240px] shrink-0 border-r border-white/10 bg-[#001018] h-full">
      <ScrollArea className="flex-1">
        <div className="py-6 px-4 space-y-8">

          {/* Logo */}
          <div className="px-3 mb-2">
            <Link href="/" className="flex items-center gap-2 group no-underline">
              <div className="w-7 h-7 rounded-md bg-[#ee2e24] flex items-center justify-center shrink-0">
                <Zap className="h-4 w-4 text-white" />
              </div>
              <span className="text-white font-black text-base tracking-tight">
                MY<span className="text-[#ee2e24]">SPORTS</span>
              </span>
            </Link>
          </div>
          
          {navGroups.map((group, i) => (
            <div key={i} className="space-y-2">
              <h4 className="text-[11px] font-black tracking-[0.15em] text-white/30 uppercase px-3">
                {group.title}
              </h4>
              <nav className="space-y-1">
                {group.items.map((item) => {
                  const isActive = item.exact 
                    ? pathname === item.href 
                    : pathname.startsWith(item.href);
                    
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-all relative group overflow-hidden no-underline",
                        isActive
                          ? "text-white bg-[#ee2e24]/10"
                          : "text-white/50 hover:text-white hover:bg-white/5"
                      )}
                    >
                      {/* Active Route Indicator */}
                      {isActive && (
                        <span className="absolute left-0 top-0 bottom-0 w-1 bg-[#ee2e24] rounded-r-md" />
                      )}
                      
                      <item.icon 
                        className={cn(
                          "h-4 w-4 shrink-0 transition-transform duration-300",
                          isActive ? "text-[#ee2e24]" : "text-white/40 group-hover:scale-110"
                        )} 
                      />
                      <span className="relative z-10">{item.title}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>
          ))}

        </div>
      </ScrollArea>
    </aside>
  );
}
