import { ColDef } from "ag-grid-community";
import dayjs from "dayjs";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { $axios } from "../../../api";
import { DataGrid } from "../../../components/data-grid";
import { Modal } from "../../../components/modal";
import { Button, DateRangePicker, SearchWrapper } from "../../../components/ui";
import { useActionLogger } from "../../../hooks/action-logger";
import { useGridData } from "../../../hooks/data-grid";
import { useModal } from "../../../hooks/modal";
import { DateRange, PaginationState } from "../../../types";
import { getTodayRange } from "../../../utils";
import { SystemHistoryList } from "../types/system-payload";

interface HistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: any;
}

const HistoryModal: React.FC<HistoryModalProps> = ({
  isOpen,
  onClose,
  data = {},
}) => {
  const { alert } = useModal();
  const { action } = useActionLogger();
  const [dateRange, setDateRange] = useState<DateRange>(() => getTodayRange());
  const isFirstLoad = useRef(true);
  const {
    isLoading,
    setIsLoading,
    resetGrid,
    setResetGrid,
    rowData,
    setRowData,
    totalCount,
    setTotalCount,
    timestamp,
    setTimestamp,
    sorting,
    pagination,
    getGridParams,
    handlePageChange,
  } = useGridData({ initialPagination: { pageIndex: 0, pageSize: 50 } });

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "evntDtm",
        headerName: "발생시간",
        sortable: false,
        filter: true,
        width: 300,
      },
      {
        field: "lnkgEqpIp",
        headerName: "IP",
        sortable: false,
        filter: true,
        width: 500,
      },
      {
        field: "etcItem02",
        headerName: "연동상태",
        sortable: false,
        filter: true,
        width: 200,
        cellRenderer: (params: any) =>
          params.value === "Y" ? "N -> Y" : "Y -> N",
      },
    ],
    []
  );
  const fetchData = useCallback(
    async (sort = sorting, page = pagination) => {
      const start = dayjs(dateRange.startDate);
      const end = dayjs(dateRange.endDate);

      if (start.isAfter(end)) {
        alert("조회 범위가 잘못되었습니다.");
        return;
      }

      const params: SystemHistoryList = {
        ...getGridParams(sort, page),
        lnkgEqpIp: data.repIpAddr,
        startDate: dayjs(dateRange.startDate).format("YYYYMMDDHHmm"),
        endDate: dayjs(dateRange.endDate)
          .add(1, "minute")
          .format("YYYYMMDDHHmm"),
      };

      action("list", params, async () => {
        try {
          setIsLoading(true);
          const response = await $axios.post(
            "/system/systemHistoryList",
            params
          );
          if (response.data.success) {
            setRowData(response.data.result.items);
            setTotalCount(response.data.result.totalCount);
            setTimestamp(response.data.result.timestamp);
          }
        } catch (error) {
          console.error(error);
        } finally {
          setIsLoading(false);
        }
      });
    },
    [
      action,
      alert,
      dateRange,
      data,
      sorting,
      pagination,
      getGridParams,
      setIsLoading,
      setRowData,
      setTotalCount,
      setTimestamp,
    ]
  );

  const handleSearch = useCallback(async () => {
    setResetGrid(true);
    await fetchData(sorting, { pageIndex: 0, pageSize: 50 });
    setResetGrid(false);
  }, [fetchData, setResetGrid, sorting]);

  const handlePageChangeEvent = async (page: PaginationState) => {
    handlePageChange(page);
    await fetchData(sorting, page);
  };

  useEffect(() => {
    if (isOpen && isFirstLoad.current) {
      handleSearch();
      isFirstLoad.current = false;
    } else if (!isOpen) {
      isFirstLoad.current = true;
    }
  }, [isOpen, handleSearch]);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      zIndex={100}
      title={"장비 연동 이력"}
      width={1200}
      height={700}
      footer={
        <>
          <Button label={"닫기"} onClick={onClose} />
        </>
      }
    >
      <div className="mu-dialog-content">
        <SearchWrapper>
          <div className="mu-search-group">
            <div className="mu-search-row">
              <DateRangePicker
                startDate={dateRange.startDate}
                endDate={dateRange.endDate}
                onChange={({ startDate, endDate }) => {
                  setDateRange({ startDate, endDate });
                }}
              />
            </div>
          </div>
          <div className="mu-search-btn">
            <Button
              label={"조회"}
              variant="primary"
              icon="search"
              onClick={handleSearch}
            />
          </div>
        </SearchWrapper>
        <DataGrid
          totalCount={totalCount}
          timestamp={timestamp}
          columnDefs={columnDefs}
          rowData={rowData}
          resetGrid={resetGrid}
          isLoading={isLoading}
          pagination={pagination}
          setPagination={handlePageChange}
          onPageChange={handlePageChangeEvent}
        />
      </div>
    </Modal>
  );
};

export default HistoryModal;
