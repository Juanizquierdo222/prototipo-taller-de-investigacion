// components/layout/Orb.tsx
import { CSSProperties } from "react";

interface OrbProps {
  style?: CSSProperties;
}

export default function Orb({ style }: OrbProps) {
  return <div className="orb" style={style} />;
}
