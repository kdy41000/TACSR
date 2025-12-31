import { useMemo } from "react";
import HeaderColumn from "../header/header-column";
import CheckboxFilter from "../header/checkbox-filter";
import { SortModelItem } from "../../../types";

export const useGridColumns = (
  columnDefs: any[],
  sortModel: SortModelItem[],
  sortChanged?: (sort: SortModelItem[]) => void,
  onFilterReset?: () => void
) => {
  return useMemo(
    () =>
      columnDefs.map((col) => ({
        ...col,
        headerComponent: HeaderColumn,
        headerComponentParams: {
          sortable: !!col.sortable,
          filter: !!col.filter,
          sortModel,
          onSortChange: (colId: string, sort: "asc" | "desc" | null) => {
            const newSortModel =
              sort == null
                ? sortModel.filter((s) => s.colId !== colId)
                : [
                    ...sortModel.filter((s) => s.colId !== colId),
                    { colId, sort },
                  ];
            onFilterReset?.();
            sortChanged?.(newSortModel);
          },
        },
        filterFramework: col.filter === true ? CheckboxFilter : col.filter,
        sortable: col.sortable ?? false,
        comparator: col.sortable ? undefined : () => 0,
      })),
    [columnDefs, sortModel, sortChanged, onFilterReset]
  );
};
