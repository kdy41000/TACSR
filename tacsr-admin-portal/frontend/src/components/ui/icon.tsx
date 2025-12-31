import React from "react";

export type IconName =
  | "home"
  | "settings"
  | "search"
  | "sort-up"
  | "sort-down"
  | "sort-both"
  | "filter"
  | "close"
  | "tooltip";

interface IconProps extends React.SVGProps<SVGSVGElement> {
  name: IconName;
  size?: number;
  color?: string;
}

const Icon: React.FC<IconProps> = ({
  name,
  size = 24,
  color = "",
  ...props
}) => {
  const renderSVG = () => {
    switch (name) {
      case "home":
        return (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width={size}
            height={size}
            fill={color}
            viewBox="0 0 24 24"
            {...props}
          >
            <path d="M3 12l9-9 9 9v9a3 3 0 0 1-3 3h-3v-6h-6v6H6a3 3 0 0 1-3-3v-9z" />
          </svg>
        );
      case "settings":
        return (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width={size}
            height={size}
            fill={color}
            viewBox="0 0 24 24"
            {...props}
          >
            <path d="M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zm7.43-2.5a5.49 5.49 0 0 0-.1-1l2.07-1.6-2-3.46-2.45 1a5.48 5.48 0 0 0-1.2-.7l-.38-2.6h-4l-.38 2.6a5.48 5.48 0 0 0-1.2.7l-2.45-1-2 3.46 2.07 1.6a5.49 5.49 0 0 0-.1 1 5.49 5.49 0 0 0 .1 1l-2.07 1.6 2 3.46 2.45-1a5.48 5.48 0 0 0 1.2.7l.38 2.6h4l.38-2.6a5.48 5.48 0 0 0 1.2-.7l2.45 1 2-3.46-2.07-1.6c.07-.33.1-.66.1-1z" />
          </svg>
        );
      case "search":
        return (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width={size}
            height={size}
            fill={color}
            viewBox="0 0 24 24"
            {...props}
          >
            <path d="M21 20l-5.6-5.6a7 7 0 1 0-1.4 1.4L20 21zM10 16a6 6 0 1 1 0-12 6 6 0 0 1 0 12z" />
          </svg>
        );
      case "filter":
        return (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width={size}
            height={size}
            fill={color}
            viewBox="0 0 24 24"
            {...props}
          >
            <path d="M21 20l-5.6-5.6a7 7 0 1 0-1.4 1.4L20 21zM10 16a6 6 0 1 1 0-12 6 6 0 0 1 0 12z" />
          </svg>
        );
      case "sort-up":
        return (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width={size}
            height={size}
            fill={color}
            viewBox="0 0 24 24"
            {...props}
          >
            <path d="M12 4l-6 8h12l-6-8z" />
          </svg>
        );
      case "sort-down":
        return (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width={size}
            height={size}
            fill={color}
            viewBox="0 0 24 24"
            {...props}
          >
            <path d="M12 20l6-8H6l6 8z" />
          </svg>
        );
      case "sort-both":
        return (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width={size}
            height={size}
            fill={color}
            viewBox="0 0 24 24"
            {...props}
          >
            <path d="M12 4l-6 8h12l-6-8zM12 20l6-8H6l6 8z" />
          </svg>
        );
      case "close":
        return (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width={size}
            height={size}
            fill={color}
            viewBox="0 0 24 24"
            {...props}
          >
            <path
              d="M18 6L6 18M6 6l12 12"
              stroke={color}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        );
      case "tooltip":
        return (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke={color || "currentColor"}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            {...props}
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <circle cx="12" cy="16" r="1" />
          </svg>
        );
      default:
        return null;
    }
  };

  return renderSVG();
};

export default Icon;
