import { useEffect, useState, useCallback, useMemo, useRef } from "react";
import { $axios } from "../../../api";
import { SearchWrapper, Button, Input } from "../../../components/ui";
import { Modal } from "../../../components/modal";
import { DataGrid } from "../../../components/data-grid";
import { useGridData } from "../../../hooks/data-grid";
import { PaginationState } from "../../../types";
import { ColDef } from "ag-grid-community";
import { useActionLogger } from "../../../hooks/action-logger";

interface ParentEqpModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelected: (payload: any) => void;
}

const ParentEqpModal: React.FC<ParentEqpModalProps> = ({
  isOpen,
  onClose,
  onSelected,
}) => {
  const { action } = useActionLogger();

  const [searchEqpNm, setSearchEqpNm] = useState<string>("");
  const [searchRepIpAddr, setSearchRepIpAddr] = useState<string>("");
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
        field: "eqpId",
        headerName: "장비 ID",
        sortable: false,
        filter: true,
        width: 160,
      },
      {
        field: "eqpNm",
        headerName: "장비명",
        sortable: false,
        filter: true,
        width: 280,
      },
      {
        field: "repIpAddr",
        headerName: "장비 IP",
        sortable: false,
        filter: true,
        width: 200,
      },
      {
        field: "buttons",
        headerName: "기능",
        sortable: false,
        filter: false,
        width: 120,
        cellRenderer: (params: any) => (
          <>
            <Button
              label={"선택"}
              className="mu-btn-outline"
              onClick={() => onSelected(params.data)}
            />
          </>
        ),
      },
    ],
    [onSelected]
  );
  const fetchData = useCallback(
    async (sort = sorting, page = pagination) => {
      const params = {
        ...getGridParams(sort, page),
        searchEqpNm,
        searchRepIpAddr,
        searchEqpTypCd: "EMS",
      };

      action("list", params, async () => {
        try {
          setIsLoading(true);
          const response = await $axios.post("/eqpMgmt/eqpList", params);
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
      searchEqpNm,
      searchRepIpAddr,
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
      zIndex={1001}
      title={"상위 장비 조회"}
      width={800}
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
              <Input
                type="text"
                placeholder="입력해주세요."
                label="장비명"
                labelClass="mu-search-label"
                className="mu-search-item"
                value={searchEqpNm}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setSearchEqpNm(e.target.value)
                }
                onKeyDown={(e: React.KeyboardEvent) => {
                  if (e.key === "Enter") handleSearch();
                }}
              />
              <Input
                type="text"
                placeholder="입력해주세요."
                label="장비IP"
                labelClass="mu-search-label"
                className="mu-search-item"
                value={searchRepIpAddr}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setSearchRepIpAddr(e.target.value)
                }
                onKeyDown={(e: React.KeyboardEvent) => {
                  if (e.key === "Enter") handleSearch();
                }}
              />
            </div>
          </div>
          <div className="mu-search-btn">
            <Button label={"조회"} variant="primary" icon="search" />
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

export default ParentEqpModal;
