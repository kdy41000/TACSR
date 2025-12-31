import React, { useState, useEffect, useRef } from "react";
import { FilterSelectboxOption } from "../../types";
import Input from "./input";
import Button from "./button";
import Tooltip from "./tooltip";

interface FilterSelectboxProps {
  label?: string;
  labelClass?: string;
  className?: string;
  tooltip?: string | string[];
  options: FilterSelectboxOption[];
  value?: string;
  filterable?: boolean;
  onOptionSelect?: (selected: FilterSelectboxOption) => void;
}

const FilterSelectbox: React.FC<FilterSelectboxProps> = ({
  label,
  labelClass,
  className,
  tooltip,
  options = [],
  value,
  filterable = true,
  onOptionSelect,
}) => {
  const [selectedValue, setSelectedValue] = useState<string>(
    value ?? options[0]?.value ?? ""
  );
  const [filterText, setFilterText] = useState<string>("");
  const [filteredOptions, setFilteredOptions] =
    useState<FilterSelectboxOption[]>(options);
  const [isOpen, setIsOpen] = useState<boolean>(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const defaultValueRef = useRef(value ?? options[0]?.value ?? "");

  useEffect(() => {
    if (value !== undefined) {
      setSelectedValue(value);
    }
  }, [value]);

  useEffect(() => {
    setFilteredOptions(options);
  }, [options]);

  const handleSelect = (opt: FilterSelectboxOption) => {
    setSelectedValue(opt.value);
    setIsOpen(false);
    if (onOptionSelect) onOptionSelect(opt);
  };

  const handleFilter = () => {
    if (!filterText.trim()) {
      setFilteredOptions(options);
    } else {
      setFilteredOptions(
        options.filter((opt) =>
          opt.label.toLowerCase().includes(filterText.toLowerCase())
        )
      );
    }
  };

  const handleReset = () => {
    setFilterText("");
    setFilteredOptions(options);
    setSelectedValue(defaultValueRef.current);
    if (onOptionSelect) {
      const opt = options.find((o) => o.value === defaultValueRef.current);
      onOptionSelect(opt ?? { value: "", label: "" });
    }
  };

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
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className={`${className || ""}`}>
      <div
        className={`mu-selectbox mu-selectbox-filter ${isOpen ? "on" : ""}`}
        ref={containerRef}
      >
        <div className={`${labelClass || ""}`}>
          {label && <label>{label}</label>}
          {tooltip && <Tooltip contents={tooltip} />}
        </div>

        <button
          type="button"
          className="mu-value"
          onClick={() => {
            setIsOpen((prev) => {
              const newState = !prev;
              if (!prev) {
                setFilterText("");
                setFilteredOptions(options);
              }
              return newState;
            });
          }}
        >
          <span>
            {Array.isArray(options) && options.length > 0
              ? options.find((opt) => opt?.value === selectedValue)?.label ??
                "선택"
              : "선택"}
          </span>
        </button>

        {isOpen && (
          <div className="mu-selectbox-filter-wrap">
            {filterable && (
              <div className="mu-selectbox-filter-box">
                <Input
                  type="text"
                  placeholder="검색어 입력"
                  value={filterText}
                  onChange={(e) => setFilterText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleFilter();
                  }}
                />
                <Button
                  label="검색"
                  variant={"primary"}
                  onClick={handleFilter}
                />
                <Button
                  className="mu-btn-outline mu-btn-negative mu-btn-icon"
                  icon={"reset"}
                  onClick={handleReset}
                />
              </div>
            )}

            <ul className="mu-list">
              {options.length === 0 ? (
                <li className="nodata">데이터가 없습니다</li>
              ) : filteredOptions.length > 0 ? (
                filteredOptions.map((opt) => (
                  <li
                    key={opt.value}
                    className={`${opt.value === selectedValue ? "active" : ""}`}
                    onClick={() => handleSelect(opt)}
                  >
                    <a href="javascript:void(0);">{opt.label}</a>
                  </li>
                ))
              ) : (
                <li className="nodata">검색 결과 없음</li>
              )}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};

export default FilterSelectbox;
