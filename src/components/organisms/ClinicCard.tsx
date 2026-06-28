import { MapPin, Phone, User, FileStack, Stethoscope, type LucideIcon } from "lucide-react";
import { Avatar } from "../atoms/Avatar";
import { Badge, type BadgeVariant } from "../atoms/Badge";
import { formatKzt } from "../../lib/format";
import type { Clinic, ClinicStatus } from "../../types/domain";

const STATUS: Record<ClinicStatus, { variant: BadgeVariant; label: string }> = {
  active: { variant: "green", label: "Активна" },
  review: { variant: "warn", label: "На проверке" },
  inactive: { variant: "neutral", label: "Неактивна" },
};

function Metric({
  icon: Icon,
  label,
  value,
}: {
  icon?: LucideIcon;
  label: string;
  value: string;
}) {
  return (
    <div>
      <div className="row gap-4 center dim" style={{ fontSize: 11 }}>
        {Icon && <Icon size={11} />} {label}
      </div>
      <div style={{ fontWeight: 700, fontSize: 14, marginTop: 3 }}>{value}</div>
    </div>
  );
}

export function ClinicCard({ clinic }: { clinic: Clinic }) {
  const status = STATUS[clinic.status];

  return (
    <div className="card card-pad">
      <div className="row between" style={{ alignItems: "flex-start" }}>
        <div className="row gap-12">
          <Avatar name={clinic.name} size={42} radius={11} />
          <div>
            <div style={{ fontWeight: 650, fontSize: 14.5 }}>{clinic.name}</div>
            <div className="row gap-4 center dim" style={{ fontSize: 12, marginTop: 3 }}>
              <MapPin size={12} /> {clinic.city} · с {clinic.joined} г.
            </div>
          </div>
        </div>
        <Badge variant={status.variant}>{status.label}</Badge>
      </div>

      <div className="divider" />

      <div className="grid" style={{ gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
        <Metric icon={Stethoscope} label="Услуг" value={String(clinic.services)} />
        <Metric icon={FileStack} label="Файлов" value={String(clinic.files)} />
        <Metric label="Ср. цена" value={formatKzt(clinic.avgPrice)} />
      </div>

      <div className="divider" />

      <div className="col gap-8">
        <div className="row gap-8 center dim" style={{ fontSize: 12.5 }}>
          <User size={13} /> {clinic.contact}
        </div>
        <div className="row between center">
          <div className="row gap-8 center dim" style={{ fontSize: 12.5 }}>
            <Phone size={13} /> {clinic.phone}
          </div>
          <span className="dim" style={{ fontSize: 11.5 }}>
            Загрузка: {clinic.lastUpload}
          </span>
        </div>
      </div>

      <div className="row gap-8 mt-16">
        <button className="btn ghost sm flex-1">Профиль</button>
        <button className="btn ghost sm flex-1">Прайс-листы</button>
      </div>
    </div>
  );
}
