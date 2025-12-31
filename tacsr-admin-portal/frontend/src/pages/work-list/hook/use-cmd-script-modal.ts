import { useGridData } from "../../../hooks/data-grid";

export const useCmdScriptModal = () => {
  const { resetGrid, rowData, setRowData, totalCount, setTotalCount } =
    useGridData({
      initialPagination: null,
    });

  return {
    resetGrid,
    rowData,
    setRowData,
    totalCount,
    setTotalCount,
  };
};
