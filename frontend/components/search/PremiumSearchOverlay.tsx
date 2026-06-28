import Image from "next/image";
import { CheckCircle2, Loader2, MapPinned, ShieldCheck } from "lucide-react";

const CHECKS = [
  { icon: CheckCircle2, label: "Сканируем клиники", value: "120" },
  { icon: ShieldCheck, label: "Проверяем цены", value: "85%" },
  { icon: MapPinned, label: "Сравниваем рядом", value: "47" },
];

export function PremiumSearchOverlay({ show }: { show: boolean }) {
  if (!show) return null;

  return (
    <div className="mb-5 overflow-hidden rounded-[28px] bg-white p-4 shadow-[0_28px_90px_-65px_rgba(15,42,30,.6)] ring-1 ring-[#edf4ee]">
      <div className="grid items-center gap-4 md:grid-cols-[1fr_1.35fr_.9fr]">
        <div className="space-y-3">
          {CHECKS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="rounded-2xl bg-[#f8fbf8] px-4 py-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                  <Icon className="h-4 w-4 text-green-700" />
                  {item.label}
                </div>
                <div className="mt-1 text-lg font-bold text-[#10251f]">{item.value}</div>
              </div>
            );
          })}
        </div>

        <div className="relative min-h-[220px] overflow-hidden rounded-[24px] bg-[#f4faf5] sm:min-h-[280px]">
          <Image
            src="/images/kazakhstan-clinic-map.png"
            alt=""
            fill
            priority
            sizes="(max-width: 768px) 100vw, 560px"
            className="object-cover object-center"
          />
          <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-white/90 to-transparent" />
        </div>

        <div className="px-1 text-center md:text-left">
          <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-green-600 text-white shadow-[0_16px_45px_-24px_rgba(22,101,52,.9)] md:mx-0">
            <Loader2 className="h-5 w-5 animate-spin" />
          </div>
          <h3 className="text-xl font-bold leading-tight text-[#10251f]">Ищем лучшие предложения для вас...</h3>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            Проверяем актуальность цен, рейтинг, расстояние и официальные источники.
          </p>
          <div className="mt-5">
            <div className="mb-2 flex items-center justify-between text-xs text-slate-500">
              <span>Проверка предложений</span>
              <span>72%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-slate-100">
              <div className="h-full w-[72%] animate-shimmer rounded-full bg-green-600" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
