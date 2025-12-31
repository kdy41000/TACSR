import React, { forwardRef } from "react";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label?: string;
  className?: string;
  variant?: "primary" | "secondary";
  icon?: string;
  iconPosition?: "left" | "right";
  iconRef?: React.Ref<any>; // SVG ref 전용
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({
    label,
    className,
    variant = "default",
    icon,
    iconPosition = "left",
    iconRef,
    ...props
  }) => {
    const variantClass =
      variant === "primary"
        ? "mu-btn-primary"
        : variant === "secondary"
        ? "mu-btn-secondary"
        : "";

    return (
      <button className={`mu-btn ${className} ${variantClass}`} {...props}>
        {icon && iconPosition === "left" && (
          <i className={`mu-icon-svg ${icon}`} ref={iconRef} />
        )}

        {label && <span>{label}</span>}

        {icon && iconPosition === "right" && (
          <i className={`mu-icon-svg ${icon}`} ref={iconRef} />
        )}
      </button>
    );
  }
);

export default Button;
