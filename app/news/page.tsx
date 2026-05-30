import { redirect } from "next/navigation";
import { newsArticles } from "@/lib/news-data";

export default function NewsPage() {
  if (newsArticles.length > 0) {
    const randomIndex = Math.floor(Math.random() * newsArticles.length);
    const randomArticle = newsArticles[randomIndex];
    redirect(`/news/${randomArticle.id}`);
  } else {
    redirect("/");
  }
}
