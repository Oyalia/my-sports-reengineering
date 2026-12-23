import { Header } from "@/components/layout/Header";
import { Check, Star, Zap, Shield, Crown } from "lucide-react";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { buildSubscriptionOrderId, PREMIUM_SUBSCRIPTION_PRICE_UAH } from "@/lib/domain/subscription";
import { generateLiqPayDataAndSignature } from "@/lib/liqpay";

function createCheckoutPayload(userId: string) {
  const orderId = buildSubscriptionOrderId(userId);
  return generateLiqPayDataAndSignature(
    orderId,
    PREMIUM_SUBSCRIPTION_PRICE_UAH,
    "MySports Pro Premium Subscription"
  );
}
import "@/app/catalog/catalog.css";

export const metadata = {
  title: "Premium Підписка | MySports UA",
};

export default async function PricingPage() {
  const session = await getServerSession(authOptions);
  
  let liqpayData = "";
  let liqpaySignature = "";

  const userId = session?.user?.id;
  if (userId) {
    const liqpay = createCheckoutPayload(userId);
    liqpayData = liqpay.data;
    liqpaySignature = liqpay.signature;
  }

  return (
    <div className="catalog-bg min-h-screen relative overflow-hidden flex flex-col">
      <Header />

      {/* Decorative stripes matching catalog but rounded with distance */}
      <div className="absolute left-0 top-0 bottom-0 w-[calc(50%-550px)] border-r border-white/5 rounded-r-[50px] bg-[image:repeating-linear-gradient(315deg,_var(--pattern-fg)_0,_var(--pattern-fg)_1px,_transparent_0,_transparent_50%)] bg-[size:10px_10px] bg-fixed [--pattern-fg:rgba(255,255,255,0.05)] max-[1200px]:hidden z-0 pointer-events-none"></div>
      <div className="absolute right-0 top-0 bottom-0 w-[calc(50%-550px)] border-l border-white/5 rounded-l-[50px] bg-[image:repeating-linear-gradient(315deg,_var(--pattern-fg)_0,_var(--pattern-fg)_1px,_transparent_0,_transparent_50%)] bg-[size:10px_10px] bg-fixed [--pattern-fg:rgba(255,255,255,0.05)] max-[1200px]:hidden z-0 pointer-events-none"></div>

      {/* Glow effect */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-amber-500/10 blur-[120px] rounded-full pointer-events-none z-0" />

      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 py-20">
        
        <div className="text-center mb-16 max-w-2xl mx-auto">
          <h1 className="text-5xl font-black text-white uppercase tracking-tight mb-6">
            Переходь на новий рівень аналітики
          </h1>
          <p className="text-lg text-white/50 font-medium">
            Отримай ексклюзивний доступ до просунутих інтерактивних дашбордів, конструктора Команди Мрії та відсутності будь-якої реклами.
          </p>
        </div>

        <div className="relative max-w-5xl mx-auto w-full">
          <div className="relative z-10 grid md:grid-cols-2 gap-8">
          
          {/* FREE TIER */}
          <div className="glass-card rounded-3xl p-8 border border-white/10 flex flex-col relative overflow-hidden">
            <div className="mb-8">
              <h3 className="text-2xl font-black text-white uppercase tracking-wide mb-2">Звичайна</h3>
              <p className="text-white/40 font-medium text-sm">Базовий доступ до спортивних результатів</p>
            </div>
            
            <div className="mb-8">
              <span className="text-5xl font-black text-white">₴0</span>
              <span className="text-white/40 font-medium ml-2">/ назавжди</span>
            </div>

            <ul className="space-y-4 mb-10 flex-1">
              <li className="flex items-center gap-3 text-white/70">
                <Check className="w-5 h-5 text-green-500 shrink-0" />
                <span>Доступ до глобального каталогу</span>
              </li>
              <li className="flex items-center gap-3 text-white/70">
                <Check className="w-5 h-5 text-green-500 shrink-0" />
                <span>Live-трекер результатів</span>
              </li>
              <li className="flex items-center gap-3 text-white/70">
                <Check className="w-5 h-5 text-green-500 shrink-0" />
                <span>Спортивні новини</span>
              </li>
            </ul>

            <Link href="/" className="w-full py-4 rounded-xl text-center font-bold text-white bg-white/5 hover:bg-white/10 transition-colors border border-white/10">
              Поточний план
            </Link>
          </div>

          {/* PREMIUM TIER */}
          <div className="glass-card rounded-3xl p-8 border-2 border-amber-500/50 flex flex-col relative overflow-hidden shadow-[0_0_50px_rgba(245,158,11,0.15)] transform md:-translate-y-4">
            
            <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-amber-300 via-yellow-500 to-amber-600" />
            <div className="absolute top-6 right-6">
              <Star className="w-8 h-8 text-amber-400 fill-amber-400/20" />
            </div>

            <div className="mb-8">
              <h3 className="text-2xl font-black text-amber-400 uppercase tracking-wide mb-2">Premium</h3>
              <p className="text-white/60 font-medium text-sm">Для справжніх спортивних гіків</p>
            </div>
            
            <div className="mb-8">
              <span className="text-5xl font-black text-white">₴299</span>
              <span className="text-white/40 font-medium ml-2">/ місяць</span>
            </div>

            <ul className="space-y-4 mb-10 flex-1">
              <li className="flex items-center gap-3 text-white">
                <div className="w-5 h-5 rounded-full bg-amber-500/20 flex items-center justify-center shrink-0">
                  <Check className="w-3 h-3 text-amber-400" />
                </div>
                <span className="font-medium">Все, що у Звичайній підписці</span>
              </li>
              <li className="flex items-center gap-3 text-white">
                <div className="w-5 h-5 rounded-full bg-amber-500/20 flex items-center justify-center shrink-0">
                  <Zap className="w-3 h-3 text-amber-400" />
                </div>
                <span className="font-medium">Доступ до Інтерактивного Дашборду</span>
              </li>
              <li className="flex items-center gap-3 text-white">
                <div className="w-5 h-5 rounded-full bg-amber-500/20 flex items-center justify-center shrink-0">
                  <Crown className="w-3 h-3 text-amber-400" />
                </div>
                <span className="font-medium">Розширений Fantasy конструктор</span>
              </li>
              <li className="flex items-center gap-3 text-white">
                <div className="w-5 h-5 rounded-full bg-amber-500/20 flex items-center justify-center shrink-0">
                  <Shield className="w-3 h-3 text-amber-400" />
                </div>
                <span className="font-medium">VIP-бейджик у коментарях</span>
              </li>
            </ul>

            {session ? (
              <form method="POST" action="https://www.liqpay.ua/api/3/checkout" acceptCharset="utf-8">
                <input type="hidden" name="data" value={liqpayData} />
                <input type="hidden" name="signature" value={liqpaySignature} />
                <button type="submit" className="w-full py-4 rounded-xl text-center font-black text-black bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-500 hover:scale-[1.02] transition-transform uppercase tracking-widest shadow-[0_10px_30px_rgba(245,158,11,0.3)]">
                  Оформити Premium
                </button>
              </form>
            ) : (
              <Link href="/login" className="block w-full py-4 rounded-xl text-center font-black text-black bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-500 hover:scale-[1.02] transition-transform uppercase tracking-widest shadow-[0_10px_30px_rgba(245,158,11,0.3)]">
                Увійти для оформлення
              </Link>
            )}

            <p className="text-center text-[11px] text-white/30 mt-4 font-medium uppercase tracking-wider">
              Безпечна оплата через LiqPay
            </p>
          </div>

        </div>
        </div>
      </main>
    </div>
  );
}
