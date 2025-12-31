import React from "react";
import { SelectboxOption } from "../../../types";

interface EditableSelectboxProps {
  rowId: string;
  columnId: string;
  rowIdKey: string;
  value: string;
  options: SelectboxOption[];
  updateData: (
    rowId: string,
    columnId: string,
    value: string,
    rowIdKey: string
  ) => void;
}

const EditableSelectbox: React.FC<EditableSelectboxProps> = ({
  rowId,
  columnId,
  rowIdKey,
  value,
  options,
  updateData,
}) => {
  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    updateData(rowId, columnId, e.target.value, rowIdKey);
  };

  return (
    <div className="mu-selectbox">
      <select
        value={value ?? ""}
        onChange={handleChange}
        onMouseDown={(e) => e.stopPropagation()}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value == null ? "" : opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
};

export default React.memo(EditableSelectbox);
