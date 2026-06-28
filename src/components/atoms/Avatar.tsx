import type { CSSProperties } from "react";

interface AvatarProps {
  /** Full name or label; the first meaningful letter becomes the initial. */
  name: string;
  size?: number;
  radius?: number;
}

function initial(name: string): string {
  return name.replace(/[«»"]/g, "").trim().charAt(0).toUpperCase();
}

export function Avatar({ name, size = 32, radius = 8 }: AvatarProps) {
  const style: CSSProperties = {
    width: size,
    height: size,
    borderRadius: radius,
    fontSize: size * 0.38,
  };
  return (
    <div className="avatar" style={style}>
      {initial(name)}
    </div>
  );
}
