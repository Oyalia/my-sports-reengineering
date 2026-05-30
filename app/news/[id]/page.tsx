import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { newsArticles } from "@/lib/news-data";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Clock, Eye, MessageCircle, Heart, Share2, ChevronLeft, Calendar, UserCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default async function NewsArticlePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let article = newsArticles.find(a => a.id === id);

  if (!article) {
    // Fallback to a random article instead of 404
    const randomIndex = Math.floor(Math.random() * newsArticles.length);
    article = newsArticles[randomIndex];
  }

  // Generate fake comments
  const fakeComments = [
    { id: 1, user: "Alex99", text: "Неймовірний матч! Просто фантастика, давно такого не бачив.", time: "2 год тому", likes: 14 },
    { id: 2, user: "SportFanUA", text: "Очікувано. Вони зараз у найкращій формі за останні 5 років.", time: "3 год тому", likes: 8 },
    { id: 3, user: "Igor_K", text: "Суддівство як завжди... але гра була цікавою.", time: "4 год тому", likes: 2 },
    { id: 4, user: "OlenkaT", text: "Супер! Дуже рада за них 👏", time: "5 год тому", likes: 11 },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header />
      
      <main className="flex-1 py-8 px-4">
        <div className="max-w-4xl mx-auto space-y-8">
          
          {/* ── Back button ── */}
          <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-white/40 hover:text-white transition-colors no-underline">
            <ChevronLeft className="h-4 w-4" /> Назад до новин
          </Link>

          {/* ── Article Header ── */}
          <header className="space-y-6">
            <div className="flex items-center gap-3">
              <Badge className="bg-[#ee2e24] text-white border-none">
                {article.categoryLabel}
              </Badge>
              <Badge variant="outline" className="text-white/60 border-white/20">
                {article.sport}
              </Badge>
              {article.isBreaking && (
                <Badge className="bg-orange-500 text-white border-none animate-pulse">
                  ТЕРМІНОВО
                </Badge>
              )}
            </div>
            
            <h1 className="text-3xl md:text-5xl font-black text-white leading-tight">
              {article.title}
            </h1>
            
            <div className="flex flex-wrap items-center gap-6 text-white/50 text-sm border-y border-white/10 py-4">
              <div className="flex items-center gap-2">
                <UserCircle2 className="h-5 w-5 text-white/30" />
                <span className="font-medium text-white/80">{article.author}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Calendar className="h-4 w-4" />
                {new Date(article.publishedAt).toLocaleDateString("uk-UA", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" })}
              </div>
              <div className="flex items-center gap-4 ml-auto">
                <span className="flex items-center gap-1.5" title="Перегляди"><Eye className="h-4 w-4" /> {article.views.toLocaleString("uk-UA")}</span>
                <span className="flex items-center gap-1.5" title="Час читання"><Clock className="h-4 w-4" /> {article.readTime} хв</span>
              </div>
            </div>
          </header>

          {/* ── Featured Image ── */}
          <div className="relative w-full h-[300px] md:h-[500px] rounded-2xl overflow-hidden border border-white/5 shadow-2xl">
            <Image 
              src={article.image} 
              alt={article.title} 
              fill 
              className="object-cover"
              priority 
            />
          </div>

          {/* ── Article Content ── */}
          <div className="prose prose-invert prose-lg max-w-none text-white/80">
            <p className="text-xl font-medium text-white leading-relaxed mb-8">
              {article.excerpt}
            </p>
            
            <p>
              Це детальна сторінка новини. Тут має бути повний текст статті, аналітика, цитати тренерів та гравців, а також статистика матчу або події. Наразі це демонстраційний текст, який показує, як виглядатиме повноцінна стаття на платформі MYSPORTS.
            </p>
            
            <h3>Що це означає для команди?</h3>
            <p>
              Після цього результату ситуація в турнірній таблиці стала ще більш напруженою. Команди йдуть нога в ногу, і кожен наступний тур може стати вирішальним. Експерти відзначають високий рівень підготовки та тактичні інновації обох колективів.
            </p>
            
            <blockquote>
              "Ми готувалися до цього протистояння тижнями. Хлопці виклалися на всі 100%, і я пишаюся їхньою самовіддачею на полі", — коментує головний тренер після завершення події.
            </blockquote>
            
            <p>
              Наступні матчі покажуть, чи зможуть вони втримати цей темп. Вболівальники з нетерпінням очікують продовження сезону, адже інтрига зберігатиметься до останнього дня.
            </p>
          </div>

          {/* ── Tags & Share ── */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-6 border-t border-white/10">
            <div className="flex flex-wrap gap-2">
              {article.tags.map(tag => (
                <span key={tag} className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs text-white/60 hover:text-white hover:bg-white/10 transition-colors cursor-pointer">
                  #{tag}
                </span>
              ))}
            </div>
            
            <div className="flex items-center gap-3">
              <span className="text-sm font-semibold text-white/40">Поділитися:</span>
              <Button variant="outline" size="icon" className="h-8 w-8 rounded-full border-white/10 text-white/60 hover:text-white hover:bg-[#1DA1F2] hover:border-transparent">
                <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24"><path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z"/></svg>
              </Button>
              <Button variant="outline" size="icon" className="h-8 w-8 rounded-full border-white/10 text-white/60 hover:text-white hover:bg-[#1877F2] hover:border-transparent">
                <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24"><path d="M9 8h-3v4h3v12h5v-12h3.642l.358-4h-4v-1.667c0-.955.192-1.333 1.115-1.333h2.885v-5h-3.808c-3.596 0-5.192 1.583-5.192 4.615v3.385z"/></svg>
              </Button>
              <Button variant="outline" size="icon" className="h-8 w-8 rounded-full border-white/10 text-white/60 hover:text-white hover:bg-white/10">
                <Share2 className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* ── Engagement / Comments Section ── */}
          <div className="pt-10 border-t border-white/10">
            <div className="flex items-center gap-6 mb-8">
              <Button className="rounded-full gap-2 px-6 bg-[#ee2e24]/10 text-[#ee2e24] hover:bg-[#ee2e24] hover:text-white border border-[#ee2e24]/30 transition-all font-bold">
                <Heart className="h-5 w-5" /> 
                {Math.floor(article.views / 150)} Лайків
              </Button>
              <div className="flex items-center gap-2 text-white/60 font-medium">
                <MessageCircle className="h-5 w-5" />
                {fakeComments.length} Коментарів
              </div>
            </div>

            <div className="glass-card p-6 rounded-2xl border border-white/5 bg-white/[0.02]">
              <h3 className="text-xl font-bold text-white mb-6">Коментарі</h3>
              
              <div className="flex gap-4 mb-8">
                <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white/50 shrink-0">
                  <UserCircle2 className="h-6 w-6" />
                </div>
                <div className="flex-1 flex gap-3">
                  <input 
                    type="text" 
                    placeholder="Написати коментар..." 
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#ee2e24]/50 transition-colors"
                  />
                  <Button className="bg-[#ee2e24] hover:bg-[#d62828] text-white">Відправити</Button>
                </div>
              </div>

              <div className="space-y-6">
                {fakeComments.map(comment => (
                  <div key={comment.id} className="flex gap-4">
                    <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-white/80 font-bold text-sm shrink-0">
                      {comment.user.charAt(0)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-baseline gap-2 mb-1">
                        <span className="font-bold text-white/90 text-sm">{comment.user}</span>
                        <span className="text-xs text-white/40">{comment.time}</span>
                      </div>
                      <p className="text-sm text-white/70 mb-2">{comment.text}</p>
                      <div className="flex items-center gap-4 text-xs text-white/40">
                        <button className="flex items-center gap-1 hover:text-[#ee2e24] transition-colors font-medium">
                          <Heart className="h-3 w-3" /> {comment.likes}
                        </button>
                        <button className="hover:text-white transition-colors">Відповісти</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          
        </div>
      </main>
      <Footer />
    </div>
  );
}
