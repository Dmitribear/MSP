import { useState } from "react";
import { Search, Building2 } from "lucide-react";
import { PageHeader } from "../components/molecules/PageHeader";
import { ClinicCard } from "../components/organisms/ClinicCard";
import { clinics } from "../data/clinics";
import { CITIES } from "../data/catalog";

const ALL_CITIES = "Все города";

export function ClinicsPage() {
  const [query, setQuery] = useState("");
  const [city, setCity] = useState(ALL_CITIES);

  const results = clinics.filter((clinic) => {
    const cityMatch = city === ALL_CITIES || clinic.city === city;
    const text = `${clinic.name} ${clinic.city}`.toLowerCase();
    return cityMatch && text.includes(query.toLowerCase());
  });

  return (
    <div>
      <PageHeader
        title="Клиники"
        description={`Справочник партнёрских клиник · ${clinics.length} организаций в 5 городах`}
        actions={
          <button className="btn primary">
            <Building2 size={16} />
            Добавить клинику
          </button>
        }
      />

      <div className="row gap-12 mb-16 wrap">
        <div className="search" style={{ width: 320 }}>
          <Search size={15} />
          <input
            placeholder="Поиск по названию или городу…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
        <select className="select" value={city} onChange={(event) => setCity(event.target.value)}>
          <option>{ALL_CITIES}</option>
          {CITIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <span className="dim row center" style={{ fontSize: 12, marginLeft: "auto" }}>
          Найдено: {results.length}
        </span>
      </div>

      <div className="grid" style={{ gridTemplateColumns: "repeat(2, 1fr)" }}>
        {results.map((clinic) => (
          <ClinicCard key={clinic.id} clinic={clinic} />
        ))}
      </div>
    </div>
  );
}
