import {
  useState,
  forwardRef,
  useImperativeHandle,
  useEffect,
  useRef,
} from "react";
import type {
  IFilterComp,
  IFilterParams,
  IDoesFilterPassParams,
} from "ag-grid-community";
import { Checkbox, Button } from "../../ui";

const CheckboxFilter = forwardRef<IFilterComp, IFilterParams>((props, ref) => {
  const [options, setOptions] = useState<string[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const appliedRef = useRef<string[]>([]);
  const filterGuiRef = useRef<HTMLDivElement>(null);

  const updateOptions = () => {
    const values: string[] = [];
    props.api.forEachNode((node) => {
      const val = node.data[props.colDef.field!];
      if (val != null && !values.includes(val)) values.push(val);
    });
    setOptions(values);
    setSelected((prev) => prev.filter((v) => values.includes(v)));
  };

  useEffect(() => {
    const values: string[] = [];
    props.api.forEachNode((node) => {
      const val = node.data[props.colDef.field!];
      if (val != null && !values.includes(val)) values.push(val);
    });
    setOptions(values);
  }, [props.api, props.colDef.field]);

  const toggleOption = (value: string) => {
    setSelected((prev) =>
      prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]
    );
  };

  const toggleAll = (checked: boolean) => {
    setSelected(checked ? [...options] : []);
  };

  const closePopup = () => {
    props.api.hidePopupMenu();
  };

  const applyFilter = () => {
    appliedRef.current = [...selected];
    props.filterChangedCallback();
    closePopup();
  };

  const cancelFilter = () => {
    closePopup();
  };

  useImperativeHandle(ref, () => ({
    isFilterActive: () => appliedRef.current.length > 0,
    doesFilterPass: (params: IDoesFilterPassParams) => {
      if (appliedRef.current.length === 0) return true;
      return appliedRef.current.includes(params.data[props.colDef.field!]);
    },
    getModel: () =>
      appliedRef.current.length > 0 ? { values: appliedRef.current } : null,
    setModel: (model: any) => {
      appliedRef.current = model?.values || [];
    },
    getGui: () => filterGuiRef.current!,
    afterGuiAttached: () => {
      updateOptions();
      setSelected([...appliedRef.current]);
    },
    destroy: () => {},
  }));

  return (
    <div ref={filterGuiRef} className="mu-filter">
      <div className="mu-filter-body">
        <Checkbox
          label="전체"
          checked={selected.length === options.length && options.length > 0}
          indeterminate={
            selected.length > 0 && selected.length < options.length
          }
          onChange={(e) => toggleAll(e.target.checked)}
        />

        <div className="mu-filter-item-sub">
          {options.map((opt) => (
            <Checkbox
              key={opt}
              label={opt}
              checked={selected.includes(opt)}
              onChange={() => toggleOption(opt)}
            />
          ))}
          {options.length === 0 && (
            <div style={{ color: "#888", padding: "8px 0" }}>데이터 없음</div>
          )}
        </div>
      </div>
      <div className="mu-filter-footer">
        <Button label="취소" onClick={cancelFilter} />
        <Button label="적용" variant="primary" onClick={applyFilter} />
      </div>
    </div>
  );
});

export default CheckboxFilter;
