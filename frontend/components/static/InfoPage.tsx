import Link from "next/link";
import { ArrowRight, CheckCircle2, HeartPulse } from "lucide-react";
import { Button } from "@/components/ui/button";

interface InfoPageProps {
  title: string;
  kicker: string;
  description: string;
  points: string[];
}

export function InfoPage({ title, kicker, description, points }: InfoPageProps) {
  return (
    <div className="bg-[#fbfdfb]">
      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="overflow-hidden rounded-[28px] border border-[#e3ebe6] bg-white p-6 shadow-[0_28px_80px_-55px_rgba(15,42,30,.45)] sm:p-8">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-700">
            <HeartPulse className="h-4 w-4" />
            {kicker}
          </div>
          <h1 className="max-w-3xl text-3xl font-bold tracking-tight text-[#10251f] sm:text-5xl">{title}</h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-600 sm:text-base">{description}</p>
          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            {points.map((point) => (
              <div key={point} className="flex items-start gap-3 rounded-2xl bg-[#f8fbf8] p-4">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-green-700" />
                <span className="text-sm font-medium text-[#10251f]">{point}</span>
              </div>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild className="rounded-full">
              <Link href="/search">
                Найти услугу <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="outline" className="rounded-full">
              <Link href="/support">Связаться</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
