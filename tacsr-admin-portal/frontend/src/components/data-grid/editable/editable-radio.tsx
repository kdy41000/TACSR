import React from "react";
import { Radio } from "../../ui";

export interface EditableRadioProps {
  rowId: string;
  columnId: string;
  selectedValue: string;
  options: { value: string; label: string }[]; // 그룹 라디오 옵션
  name: string;
  rowIdKey: string;
  updateData: (
    rowId: string,
    columnId: string,
    value: string,
    rowIdKey: string
  ) => void;
}

const EditableRadio: React.FC<EditableRadioProps> = ({
  rowId,
  columnId,
  selectedValue,
  options,
  name,
  rowIdKey,
  updateData,
}) => {
  return (
    <div className="display-flex gap-8">
      {options.map((opt) => (
        <Radio
          key={opt.value}
          label={opt.label}
          name={name}
          value={opt.value}
          checked={selectedValue === opt.value}
          onChange={() => updateData(rowId, columnId, opt.value, rowIdKey)}
        />
      ))}
    </div>
  );
};

export default React.memo(EditableRadio);
