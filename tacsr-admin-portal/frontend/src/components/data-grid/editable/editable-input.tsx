import React, { useEffect, useState } from "react";
import { Input } from "../../ui";

const EditableInput: React.FC<{
  rowId: string;
  columnId: string;
  rowIdKey: string;
  value: any;
  numericOnly?: boolean;
  updateData: (
    rowId: string,
    columnId: string,
    value: any,
    rowIdKey: string
  ) => void;
}> = ({
  rowId,
  columnId,
  rowIdKey,
  value,
  numericOnly = false,
  updateData,
}) => {
  const [localValue, setLocalValue] = useState(value);

  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  const handleChange = (value: string) => {
    setLocalValue(value);
    updateData(rowId, columnId, value, rowIdKey);
  };

  return (
    <Input
      className="w-full"
      numericOnly={numericOnly}
      value={localValue}
      onClick={(e) => e.stopPropagation()}
      onFocus={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
      onMouseUp={(e) => e.stopPropagation()}
      onChange={(e) => handleChange(e.target.value)}
      onBlur={() => updateData(rowId, columnId, localValue, rowIdKey)}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          e.currentTarget.blur();
        }
      }}
    />
  );
};

export default React.memo(EditableInput);
