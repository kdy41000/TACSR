import React, { useState, useEffect } from "react";

import DatePicker from "./date-picker";
import Radio from "./radio";
import Tooltip from "./tooltip";
import { useModal } from "../../hooks/modal";

const MAX_DAYS = 365;

export interface DateRangePickerProps {
  label?: string;
  labelClass?: string;
  tooltip?: string | string[];
  startDate?: Date;
  endDate?: Date;
  onChange?: (range: { startDate: Date; endDate: Date }) => void;
}

const RANGE_OPTIONS = [
  { label: "최근 1일", value: "1d" },
  { label: "최근 3일", value: "3d" },
  { label: "최근 1주일", value: "7d" },
  { label: "직접입력", value: "custom" },
];

const DateRangePicker: React.FC<DateRangePickerProps> = ({
  label,
  labelClass,
  tooltip,
  startDate: initialStartDate,
  endDate: initialEndDate,
  onChange,
}) => {
  const { alert } = useModal();

  const now = new Date();
  const startOfToday = new Date(now);
  startOfToday.setHours(0, 0, 0, 0);

  const defaultEnd = new Date(now);
  defaultEnd.setSeconds(0, 0);

  const [selectedOption, setSelectedOption] = useState("custom");
  const [startDate, setStartDate] = useState<Date>(
    initialStartDate || startOfToday
  );
  const [endDate, setEndDate] = useState<Date>(initialEndDate || defaultEnd);
  const [isOverLimit, setIsOverLimit] = useState<boolean>(false);

  useEffect(() => {
    if (
      initialStartDate &&
      initialStartDate.getTime() !== startDate.getTime()
    ) {
      setStartDate(initialStartDate);
    }
  }, [initialStartDate]);

  useEffect(() => {
    if (initialEndDate && initialEndDate.getTime() !== endDate.getTime()) {
      setEndDate(initialEndDate);
    }
  }, [initialEndDate]);

  useEffect(() => {
    if (selectedOption === "custom") return;

    const newEnd = new Date(endDate);
    const newStart = new Date(newEnd);

    switch (selectedOption) {
      case "1d":
        newStart.setDate(newEnd.getDate() - 1);
        break;
      case "3d":
        newStart.setDate(newEnd.getDate() - 3);
        break;
      case "7d":
        newStart.setDate(newEnd.getDate() - 7);
        break;
    }

    setStartDate(newStart);
    setIsOverLimit(false);
    onChange?.({ startDate: newStart, endDate: newEnd });
  }, [selectedOption, endDate]);

  const checkOverLimit = (newStart: Date, newEnd: Date) => {
    const diffMs = newEnd.getTime() - newStart.getTime();
    const diffDays = diffMs / (1000 * 60 * 60 * 24);
    return diffDays > MAX_DAYS;
  };

  const handleStartChange = (date: Date) => {
    if (checkOverLimit(date, endDate)) {
      setIsOverLimit(true);
      alert("최대 1년까지만 설정 가능합니다.");
      return;
    }
    if (isOverLimit) setIsOverLimit(false);
    setSelectedOption("custom");
    setStartDate(date);
    onChange?.({ startDate: date, endDate });
  };

  const handleEndChange = (date: Date) => {
    if (checkOverLimit(startDate, date)) {
      setIsOverLimit(true);
      alert("최대 1년까지만 설정 가능합니다.");
      return;
    }
    if (isOverLimit) setIsOverLimit(false);
    setSelectedOption("custom");
    setEndDate(date);
    onChange?.({ startDate, endDate: date });
  };

  useEffect(() => {
    if (selectedOption !== "custom") return;

    const diffMs = endDate.getTime() - startDate.getTime();
    const diffDays = diffMs / (1000 * 60 * 60 * 24);
    if (diffDays > MAX_DAYS) {
      alert("최대 1년까지만 설정 가능합니다.");
      const limitedEnd = new Date(startDate);
      limitedEnd.setDate(startDate.getDate() + MAX_DAYS);
      setEndDate(limitedEnd);
      onChange?.({ startDate, endDate: limitedEnd });
    }
  }, [startDate, endDate, selectedOption]);

  return (
    <div className="mu-search-set">
      <div className={`${labelClass || ""}`}>
        {label && <label>{label}</label>}
        {tooltip && <Tooltip contents={tooltip} />}
      </div>
      <div className="mu-search-item">
        {RANGE_OPTIONS.map((opt) => (
          <Radio
            key={opt.value}
            name="rangeOption"
            label={opt.label}
            value={opt.value}
            checked={selectedOption === opt.value}
            onChange={() => setSelectedOption(opt.value)}
            variant="button"
          />
        ))}
      </div>

      <div className="mu-search-set">
        <DatePicker
          labelClass="mu-search-label-none"
          value={startDate}
          onChange={handleStartChange}
          timeUnits={["hour", "minute"]}
        />
        <span>~</span>
        <DatePicker
          labelClass="mu-search-label-none"
          value={endDate}
          onChange={handleEndChange}
          timeUnits={["hour", "minute"]}
        />
      </div>
    </div>
  );
};

export default DateRangePicker;
