"use client";

import { useState } from "react";
import { PlusCircle } from "lucide-react";
import { createNews } from "@/actions/news";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export function CreateNewsForm() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [sportType, setSportType] = useState("");
  const [content, setContent] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !content) {
      toast.error("Заповніть обов'язкові поля");
      return;
    }

    setIsLoading(true);
    const res = await createNews({ title, sportType, content });
    
    if (res.success) {
      toast.success("Новину відправлено на перевірку!");
      router.push("/content/news/my-posts");
    } else {
      toast.error(res.error || "Сталася помилка");
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label className="block text-sm font-bold text-white/70 uppercase mb-2">Заголовок *</label>
        <input 
          type="text" 
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Введіть яскравий заголовок..."
          className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#3b82f6]/50 transition-colors"
        />
      </div>
      
      <div className="grid grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-bold text-white/70 uppercase mb-2">Вид Спорту (опціонально)</label>
          <select 
            value={sportType}
            onChange={(e) => setSportType(e.target.value)}
            className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#3b82f6]/50 transition-colors"
          >
            <option value="">Всі види спорту</option>
            <option value="FOOTBALL">Футбол</option>
            <option value="BASKETBALL">Баскетбол</option>
            <option value="HOCKEY">Хокей</option>
            <option value="TENNIS">Теніс</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-bold text-white/70 uppercase mb-2">Шаблон</label>
          <select className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#3b82f6]/50 transition-colors">
            <option value="standard">Стандартна новина</option>
            <option value="match_report">Звіт про матч</option>
            <option value="transfer">Трансфер</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-bold text-white/70 uppercase mb-2">Текст Новини *</label>
        <textarea 
          rows={8}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Основний зміст..."
          className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#3b82f6]/50 transition-colors resize-y"
        />
      </div>

      <div className="pt-4 flex items-center justify-between border-t border-white/10">
        <p className="text-xs text-white/40">Після створення новина буде відправлена на перевірку адміністратору.</p>
        <button 
          type="submit" 
          disabled={isLoading}
          className="bg-[#3b82f6] hover:bg-blue-600 disabled:opacity-50 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 transition-colors"
        >
          {isLoading ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <PlusCircle className="w-5 h-5" />
          )}
          {isLoading ? "Відправка..." : "Відправити на модерацію"}
        </button>
      </div>
    </form>
  );
}
