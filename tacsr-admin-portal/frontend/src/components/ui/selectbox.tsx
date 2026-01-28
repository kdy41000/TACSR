import React, { useState, useEffect, useRef, useMemo } from "react";
import { SelectboxOption } from "../../types";
import Tooltip from "./tooltip";

interface SelectboxProps {
  label?: string;
  labelClass?: string;
  className?: string;
  widthClass?: string;
  autoWidth?: boolean;
  tooltip?: string | string[];
  options: SelectboxOption[];
  value?: string | null;
  optionAll?: boolean;
  optionNone?: boolean;
  onOptionSelect?: (selected: SelectboxOption) => void;
}

const widthClasses = [
  32, 48, 60, 80, 90, 100, 110, 120, 130, 150, 160, 180, 200, 220, 240, 250,
  300, 340, 380, 400, 420, 440, 480, 600,
];

const widthClassMap: { [key: string]: number } = widthClasses.reduce(
  (acc, w) => {
    acc[`w${w}`] = w;
    return acc;
  },
  {} as { [key: string]: number },
);

const Selectbox: React.FC<SelectboxProps> = ({
  label,
  labelClass,
  className,
  widthClass,
  tooltip,
  options = [],
  value,
  autoWidth = false,
  optionAll = false,
  optionNone = false,
  onOptionSelect,
}) => {
  const finalOptions = useMemo(() => {
    let base = options;

    if (optionAll) {
      base = [{ label: "전체", value: "" }, ...base];
    }

    if (optionNone) {
      base = [{ label: "선택", value: null }, ...base];
    }
    return base;
  }, [optionNone, optionAll, options]);

  const [isOpen, setIsOpen] = useState(false);
  const [selected, setSelected] = useState<SelectboxOption | undefined>(
    finalOptions.find((opt) => opt.value === value) || finalOptions[0],
  );

  const [computedWidthClass, setComputedWidthClass] = useState<
    string | undefined
  >(widthClass);

  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const newSelected =
      finalOptions.find((opt) => opt.value === value) || finalOptions[0];

    if (newSelected?.value !== selected?.value) {
      setSelected(newSelected);
    }
  }, [value, finalOptions, selected?.value]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    if (!autoWidth || !containerRef.current) {
      setComputedWidthClass(widthClass);
      return;
    }
    const span = document.createElement("span");
    const style = getComputedStyle(containerRef.current);
    span.style.fontSize = style.fontSize;
    span.style.fontFamily = style.fontFamily;
    span.style.fontWeight = style.fontWeight;
    document.body.appendChild(span);

    let maxTextWidth = 0 as number;
    finalOptions.forEach((opt) => {
      span.textContent = opt.label;
      maxTextWidth = Math.max(maxTextWidth, span.getBoundingClientRect().width);
    });
    document.body.removeChild(span);

    const padding = 52;
    const totalWidthPx = maxTextWidth + padding;

    let newClass = `w${widthClasses[widthClasses.length - 1]}`;
    for (const cls of Object.keys(widthClassMap)) {
      if (widthClassMap[cls] >= totalWidthPx) {
        newClass = cls;
        break;
      }
    }

    setComputedWidthClass(newClass);
  }, [autoWidth, finalOptions, widthClass]);

  const handleOptionClick = (option: SelectboxOption) => {
    setSelected(option);
    setIsOpen(false);
    if (onOptionSelect) onOptionSelect(option);
  };

  return (
    <div className={`${className || ""}`}>
      <div className="mu-selectbox" ref={containerRef}>
        <div className={`${labelClass || ""}`}>
          {label && <label>{label}</label>}
          {tooltip && <Tooltip contents={tooltip} />}
        </div>

        <div
          className={`mu-selectbox ${isOpen ? "on" : ""} ${
            computedWidthClass || ""
          }`}
          style={{
            transition: autoWidth ? "width .08s ease" : undefined,
          }}
          onClick={() => setIsOpen((prev) => !prev)}
        >
          <button type="button" className="mu-value">
            <span>{selected?.label}</span>
          </button>
          {isOpen && (
            <ul className="mu-list">
              {finalOptions.map((opt) => (
                <li
                  key={opt.value ?? "null"}
                  value={opt.value ?? "null"}
                  className={opt.value === selected?.value ? "active" : ""}
                >
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleOptionClick(opt);
                    }}
                  >
                    {opt.label}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

export default Selectbox;
