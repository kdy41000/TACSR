import React from "react";
import ReactDatePicker, { registerLocale } from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { ko } from "date-fns/locale";
import SelectBox from "./selectbox";
import styles from "./styles/date-picker.module.css";
import { TimeUnit } from "../../types";
import Tooltip from "./tooltip";

interface DatePickerProps {
  label?: string;
  labelClass?: string;
  tooltip?: string | string[];
  value?: Date;
  onChange?: (date: Date) => void;
  placeholder?: string;
  timeUnits?: TimeUnit[];
  dateFormat?: string;
}

const DatePicker: React.FC<DatePickerProps> = ({
  label,
  labelClass,
  tooltip,
  value,
  onChange,
  placeholder = "날짜 선택",
  timeUnits = [],
  dateFormat = "yyyy-MM-dd",
}) => {
  registerLocale("ko", ko);

  if (!value) value = new Date();

  const hoursOptions = Array.from({ length: 24 }, (_, i) => ({
    label: i.toString().padStart(2, "0"),
    value: i.toString(),
  }));

  const minutesOptions = Array.from({ length: 60 }, (_, i) => ({
    label: i.toString().padStart(2, "0"),
    value: i.toString(),
  }));

  const secondsOptions = Array.from({ length: 60 }, (_, i) => ({
    label: i.toString().padStart(2, "0"),
    value: i.toString(),
  }));

  const handleHourChange = (hour: number) => {
    const newDate = new Date(value!);
    newDate.setHours(hour);
    onChange?.(newDate);
  };

  const handleMinuteChange = (minute: number) => {
    const newDate = new Date(value!);
    newDate.setMinutes(minute);
    onChange?.(newDate);
  };

  const handleSecondChange = (second: number) => {
    const newDate = new Date(value!);
    newDate.setSeconds(second);
    onChange?.(newDate);
  };

  return (
    <div className="mu-search-item-date">
      <div className={`mu-search-label ${labelClass || ""}`}>
        {label && <label>{label}</label>}
        {tooltip && <Tooltip contents={tooltip} />}
      </div>
      <ReactDatePicker
        selected={value}
        onChange={(date) => date && onChange?.(date)}
        placeholderText={placeholder}
        dateFormat={dateFormat}
        locale="ko"
        showMonthDropdown
        showYearDropdown
        dropdownMode="select"
      />
      {timeUnits.length > 0 && (
        <div className={styles.time_selects}>
          {timeUnits.includes("hour") && (
            <SelectBox
              label=""
              options={hoursOptions}
              value={value.getHours().toString()}
              onOptionSelect={(opt) => handleHourChange(Number(opt.value))}
            />
          )}
          {timeUnits.includes("minute") && (
            <>
              {timeUnits.includes("hour") && ":"}
              <SelectBox
                label=""
                options={minutesOptions}
                value={value.getMinutes().toString()}
                onOptionSelect={(opt) => handleMinuteChange(Number(opt.value))}
              />
            </>
          )}
          {timeUnits.includes("second") && (
            <>
              {(timeUnits.includes("hour") || timeUnits.includes("minute")) &&
                ":"}
              <SelectBox
                label=""
                options={secondsOptions}
                value={value.getSeconds().toString()}
                onOptionSelect={(opt) => handleSecondChange(Number(opt.value))}
              />
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default DatePicker;
