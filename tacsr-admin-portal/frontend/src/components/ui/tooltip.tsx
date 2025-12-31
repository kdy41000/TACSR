import React, { useRef, useState } from "react";
import { createPortal } from "react-dom";

interface TooltipProps {
  contents: string | string[];
}

const Tooltip: React.FC<TooltipProps> = ({ contents }) => {
  const [visible, setVisible] = useState(false);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const tooltipRef = useRef<HTMLDivElement>(null);
  const contentArray = Array.isArray(contents) ? contents : [contents];

  const handleMouseEnter = () => {
    if (tooltipRef.current) {
      const rect = tooltipRef.current.getBoundingClientRect();
      setPos({
        x: rect.right + 1,
        y: rect.top + 16,
      });
    }
    setVisible(true);
  };

  const handleMouseLeave = () => {
    setVisible(false);
  };

  return (
    <div
      ref={tooltipRef}
      className="mu-tooltip"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      style={{ display: "inline-block" }}
    >
      <div className="mu-tooltip-message">
        <button className="mu-btn mu-btn-icon mu-btn-borderless mu-btn-sm">
          <i className="mu-icon-svg tooltip"></i>
        </button>
      </div>
      {visible &&
        createPortal(
          <div
            className="mu-tooltip-popover"
            style={{
              top: pos.y,
              left: pos.x,
            }}
          >
            {contentArray.map((text, index) => (
              <p key={index}>{text}</p>
            ))}
          </div>,
          document.body
        )}
    </div>
  );
};

export default Tooltip;