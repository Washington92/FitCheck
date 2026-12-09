import { ProtectionStatusCard, type ProtectionStatusCardProps } from "./ProtectionStatusCard";

type Card = Omit<ProtectionStatusCardProps, "theme" | "title">;
export interface ProtectionOverviewProps {
  theme: "light" | "dark";
  backup: Card;
  recovery: Card;
  connectivity: Card;
  update: Card;
}

/** Visual composition only. All statuses and callbacks come from the host. */
export function ProtectionOverview({ theme, backup, recovery, connectivity, update }: ProtectionOverviewProps) {
  const dark = theme === "dark";
  return (
    <section aria-label="Proteção dos dados" style={{
      display: "grid", gap: 12, minWidth: 0,
      background: dark ? "#101114" : "#F5F5F7",
      color: dark ? "#F5F5F7" : "#101114",
      borderRadius: 20, padding: 16,
    }}>
      <header>
        <h2 style={{ margin: 0, fontSize: 20 }}>Proteção dos dados</h2>
        <p style={{ margin: "6px 0 0", fontSize: 14, lineHeight: 1.5,
          color: dark ? "#C5C6CC" : "#50515A" }}>
          Backup, recuperação, conexão e atualização em um só lugar.
        </p>
      </header>
      <div style={{ display: "grid", gap: 12, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 260px), 1fr))" }}>
        <ProtectionStatusCard {...backup} theme={theme} title="Backup dos dados" />
        <ProtectionStatusCard {...recovery} theme={theme} title="Recuperação" />
        <ProtectionStatusCard {...connectivity} theme={theme} title="Conectividade" />
        <ProtectionStatusCard {...update} theme={theme} title="Atualização do aplicativo" />
      </div>
    </section>
  );
}
