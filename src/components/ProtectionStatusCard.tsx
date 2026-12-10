import { useId, type CSSProperties } from "react";

export type ProtectionStatus = "ready" | "busy" | "offline" | "warning" | "error";
export interface ProtectionStatusCardProps {
  title: string;
  description: string;
  status: ProtectionStatus;
  theme: "light" | "dark";
  detail?: string;
  action?: { label: string; onClick: () => void; disabled?: boolean };
}

const statusSymbols: Record<ProtectionStatus, string> = { ready: "✓", busy: "…", offline: "−", warning: "!", error: "×" };

const labels: Record<ProtectionStatus, string> = {
  ready: "Disponível", busy: "Em andamento", offline: "Offline",
  warning: "Atenção", error: "Falha",
};

/** Presentation only: callers supply verified status and actions. */
export function ProtectionStatusCard({ title, description, status, theme, detail, action }: ProtectionStatusCardProps) {
  const descriptionId = useId();
  const detailId = useId();
  const dark = theme === "dark";
  const accent = status === "ready" ? "#36C991" : status === "error" ? "#F06B70" : "#FFBF00";
  const style: CSSProperties = {
    background: dark ? "#1D1E23" : "#FFFFFF",
    color: dark ? "#F5F5F7" : "#101114",
    border: dark ? "1px solid #35363B" : "1px solid #D8D9DE",
    borderRadius: 18, padding: 16, display: "grid", gap: 12,
    minWidth: 0, overflowWrap: "anywhere",
    gridTemplateRows: `auto 1fr${detail ? " auto" : ""}${action ? " auto" : ""}`,
    alignContent: "start",
  };
  return (
    <section style={style} aria-label={title} aria-busy={status === "busy"}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
        <strong style={{ fontSize: 16 }}>{title}</strong>
        <span role="status" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13 }}>
          <span aria-hidden="true" style={{ width: 22, height: 22, flexShrink: 0, display: "inline-grid", placeItems: "center", borderRadius: "50%", background: accent, color: "#101114", fontWeight: 700, fontSize: 15, lineHeight: 1 }}>{statusSymbols[status]}</span>
          {labels[status]}
        </span>
      </div>
      <p id={descriptionId} style={{ margin: 0, fontSize: 14, lineHeight: 1.5, color: dark ? "#C5C6CC" : "#50515A" }}>{description}</p>
      {detail && <p id={detailId} style={{ margin: 0, fontSize: 12, lineHeight: 1.5, color: dark ? "#C5C6CC" : "#50515A" }}>{detail}</p>}
      {action && <button type="button" aria-describedby={detail ? `${descriptionId} ${detailId}` : descriptionId} onClick={action.onClick} disabled={action.disabled || status === "busy"} style={{
        minHeight: 44, border: 0, borderRadius: 12, padding: "10px 16px",
        background: action.disabled || status === "busy" ? (dark ? "#35363B" : "#E5E5EA") : "#FFBF00",
        color: action.disabled || status === "busy" ? (dark ? "#C5C6CC" : "#50515A") : "#101114",
        fontWeight: 600, fontSize: 14, width: "100%", overflowWrap: "anywhere",
        outlineOffset: 3, touchAction: "manipulation",
        cursor: action.disabled || status === "busy" ? "not-allowed" : "pointer",
      }}>{action.label}</button>}
    </section>
  );
}
