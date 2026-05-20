// components/ui/Spinner.tsx

interface SpinnerProps {
  label?: string;
}

export default function Spinner({ label = "Analizando tu negocio..." }: SpinnerProps) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16, padding: "40px 0" }}>
      <div
        style={{
          width: 48,
          height: 48,
          borderRadius: "50%",
          border: "3px solid rgba(255,85,51,0.2)",
          borderTopColor: "#FF5533",
          animation: "spin 0.8s linear infinite",
        }}
      />
      <p style={{ fontSize: 14, color: "rgba(232,240,255,0.6)" }}>{label}</p>
    </div>
  );
}
