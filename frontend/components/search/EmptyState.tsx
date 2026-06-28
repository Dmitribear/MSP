import Image from "next/image";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { analyticsStore } from "@/store/analyticsStore";

interface EmptyStateProps {
  query?: string;
  onReset?: () => void;
  onSelectQuery?: (query: string) => void;
}

export function EmptyState({ query, onReset, onSelectQuery }: EmptyStateProps) {
  const popular = analyticsStore.popularSearches.slice(0, 5);

  return (
    <div className="rounded-[28px] border border-[#e6ece8] bg-white px-5 py-12 text-center shadow-[0_20px_65px_-52px_rgba(15,42,30,.45)]">
      <div className="relative mx-auto mb-4 h-32 w-48 overflow-hidden rounded-[24px] bg-green-50">
        <Image
          src="/images/clinic-trust-object.png"
          alt=""
          fill
          sizes="192px"
          className="object-cover object-center"
        />
      </div>
      <h3 className="text-lg font-semibold text-[#10251f]">Ничего не найдено</h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
        {query
          ? `По запросу «${query}» результатов нет. Измените формулировку или выберите один из популярных запросов.`
          : "Попробуйте изменить параметры поиска или выбрать популярную услугу."}
      </p>
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        {popular.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => onSelectQuery?.(item)}
            className="rounded-full border border-[#e0ebe5] bg-[#f8fbf8] px-3 py-2 text-xs font-medium text-[#10251f] transition-colors hover:bg-green-50"
          >
            {item}
          </button>
        ))}
      </div>
      <div className="mt-6 flex justify-center">
        {onReset && (
          <Button variant="outline" size="sm" className="gap-2 rounded-full" onClick={onReset}>
            <RotateCcw className="h-3.5 w-3.5" />
            Изменить поиск
          </Button>
        )}
      </div>
    </div>
  );
}
