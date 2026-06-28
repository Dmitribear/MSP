"use client";

import { ShieldCheck } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { trustTone } from "@/lib/trust";

const FORMULA = [
  { label: "Свежесть цены", weight: 25, description: "когда последний раз обновлялась цена" },
  { label: "Официальный источник", weight: 20, description: "прайс с сайта клиники или подтвержденного источника" },
  { label: "Качество отзывов", weight: 20, description: "рейтинг и количество отзывов" },
  { label: "Частота обновлений", weight: 15, description: "насколько регулярно обновляется карточка" },
  { label: "Заполненность профиля", weight: 10, description: "адрес, контакты, график, услуги и фото" },
  { label: "Верификация", weight: 10, description: "проверка клиники и данных" },
];

export function TrustScore({
  score,
  compact = false,
}: {
  score: number;
  compact?: boolean;
}) {
  const triggerClass = `inline-flex items-center gap-2 rounded-full border px-3 py-1.5 transition hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500 ${trustTone(score)}`;

  return (
    <Dialog>
      <DialogTrigger className={triggerClass} aria-label={`Clinic Trust Index ${score}%, открыть формулу`}>
        <ShieldCheck className={compact ? "h-3.5 w-3.5" : "h-4 w-4"} />
        <span className={compact ? "text-xs font-semibold" : "text-sm font-semibold"}>
          Trust {score}%
        </span>
      </DialogTrigger>
      <DialogContent className="top-4 max-w-[680px] translate-y-0 overflow-hidden rounded-[24px] border-0 bg-white p-0 shadow-[0_28px_90px_-42px_rgba(15,42,30,.7)] outline-none sm:top-[50%] sm:translate-y-[-50%]">
        <div className="rounded-[24px]">
          <div className="bg-gradient-to-br from-[#eff9ef] via-white to-[#f7fbf8] px-5 pb-4 pt-5 sm:px-6">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold tracking-tight text-[#10251f]">
                Clinic Trust Index
              </DialogTitle>
              <DialogDescription className="text-sm text-slate-600">
                Рейтинг доверия считается из шести факторов. Максимум — 100 баллов.
              </DialogDescription>
            </DialogHeader>
            <div className="mt-4 flex items-end justify-between rounded-2xl bg-white/90 p-4 ring-1 ring-[#e3ebe6]">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-green-700">Текущий индекс</p>
                <p className="mt-1 text-4xl font-bold text-[#10251f]">{score}%</p>
              </div>
              <ShieldCheck className="h-12 w-12 text-green-600" />
            </div>
          </div>

          <div className="space-y-2.5 px-5 py-4 sm:px-6">
            {FORMULA.map((item) => (
              <div key={item.label} className="grid gap-3 rounded-2xl bg-[#fbfdfb] p-3 ring-1 ring-[#edf3ef] sm:grid-cols-[1fr_88px] sm:items-center">
                <div>
                  <p className="font-semibold text-[#10251f]">{item.label}</p>
                  <p className="text-xs text-slate-500">{item.description}</p>
                </div>
                <div className="overflow-hidden rounded-full bg-green-50">
                  <div className="h-8 rounded-full bg-green-600 text-center text-xs font-bold leading-8 text-white" style={{ width: `${item.weight * 4}%` }}>
                    {item.weight}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
