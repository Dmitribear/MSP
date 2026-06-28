import type { ButtonHTMLAttributes, ReactNode } from "react";

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  showDot?: boolean;
  size?: number;
}

export function IconButton({
  children,
  showDot,
  size,
  style,
  ...rest
}: IconButtonProps) {
  const sizeStyle = size ? { width: size, height: size } : undefined;
  return (
    <button className="icon-btn" style={{ ...sizeStyle, ...style }} {...rest}>
      {children}
      {showDot && <span className="dot" />}
    </button>
  );
}
