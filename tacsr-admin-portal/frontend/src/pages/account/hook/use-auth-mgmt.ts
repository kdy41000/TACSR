import { useCallback, useState } from "react";
import { $axios } from "../../../api";
import { useGridData } from "../../../hooks/data-grid";
import { useModal } from "../../../hooks/modal";
import { useActionLogger } from "../../../hooks/action-logger";
import { useCommonStore } from "../../../store";
import { AuthMgmtList, AuthMgmtModify } from "../types/account-payload";
import { ApiRes } from "../../../types";

export const useAuthMgmt = () => {
  const { alert } = useModal();
  const codeStore = useCommonStore();
  const rollIdOptions = codeStore.codes["ROLL_ID"] ?? [];
  const [authLevel, setAuthLevel] = useState<string | null>("");
  const [menuName, setMenuName] = useState<string>("");
  const { action } = useActionLogger();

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
    selectedRows,
    setSelectedRows,
    pagination,
    handleSelectionChange,
  } = useGridData({ initialPagination: null });

  const convertMenuTree = useCallback((items: any[]) => {
    const map: Record<string, any & { children?: any[] }> = {};
    const roots: (any & { children?: any[] })[] = [];

    items.forEach((item) => {
      map[item.menuId] = { ...item, children: [] };
    });

    items.forEach((item) => {
      if (item.parentId) {
        map[item.parentId].children!.push(map[item.menuId]);
      } else {
        roots.push(map[item.menuId]);
      }
    });

    return roots;
  }, []);

  const flatMenuTree = useCallback(
    (tree: (any & { children?: any[] })[], parentDesc: string = "") => {
      const result: any[] = [];

      const dfs = (node: any & { children?: any[] }, parentDesc: string) => {
        node.menuDesc = parentDesc
          ? `${parentDesc} > ${node.menuName}`
          : node.menuName;
        result.push(node);

        node.children?.forEach((child: any) => dfs(child, node.menuDesc!));
      };

      tree.forEach((node) => dfs(node, parentDesc));
      return result;
    },
    []
  );

  const handleCellChange = useCallback(
    (
      rowId: string,
      columnId: string,
      value: any,
      rowIdKey: string = "menuId"
    ) => {
      setRowData((prev) => {
        const idMap: Record<string, any> = {};
        const parentMap: Record<string, string[]> = {};

        prev.forEach((r) => {
          idMap[r[rowIdKey]] = { ...r };
          if (r.parentId) {
            parentMap[r.parentId] = parentMap[r.parentId] || [];
            parentMap[r.parentId].push(r[rowIdKey]);
          }
        });

        const updateChildren = (id: string) => {
          if (!idMap[id]) return;
          idMap[id][columnId] = value;
          (parentMap[id] || []).forEach((childId) => updateChildren(childId));
        };

        updateChildren(rowId);

        const newData = Object.values(idMap);

        if (selectedRows.length > 0) {
          const newSelectedRows = selectedRows.map(
            (row) => newData.find((r) => r.menuId === row.menuId) || row
          );
          setSelectedRows(newSelectedRows);
        }
        return newData;
      });
    },
    [setRowData, selectedRows, setSelectedRows]
  );

  const fetchData = useCallback(async () => {
    const params: AuthMgmtList = { authLevel, menuName };

    action("list", params, async () => {
      try {
        setIsLoading(true);
        const response = await $axios.post<ApiRes>(
          "/account/authMgmtList",
          params
        );
        if (response.data.success) {
          const items: any[] = response.data.result.items;
          const tree = convertMenuTree(items);
          const sortedItems = flatMenuTree(tree);

          setRowData(sortedItems);
          setTotalCount(response.data.result.totalCount);
          setTimestamp(response.data.result.timestamp);
        }
      } catch (error) {
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    });
  }, [
    authLevel,
    menuName,
    setRowData,
    setTotalCount,
    setTimestamp,
    setIsLoading,
    convertMenuTree,
    flatMenuTree,
    action,
  ]);

  const handleSearch = useCallback(async () => {
    setResetGrid(true);
    await fetchData();
    setResetGrid(false);
  }, [fetchData, setResetGrid]);

  const handleUpdate = useCallback(async () => {
    if (selectedRows.length === 0) {
      alert("수정할 데이터를 체크해주세요.");
      return;
    }

    const objs = selectedRows.map((row) => ({
      menuId: row.menuId,
      menuAuth: row.menuAuth,
    }));
    const params: AuthMgmtModify = { lists: objs };
    action("update", params, async () => {
      const response = await $axios.post<ApiRes>(
        "/account/authMgmtModify",
        params
      );

      if (response.data.success && response.data.result) {
        alert("수정 되었습니다.");
        handleSearch();
      } else {
        alert("오류가 발생하였습니다.");
      }
    });
  }, [selectedRows, handleSearch, alert, action]);

  return {
    codeStore,
    rollIdOptions,
    authLevel,
    setAuthLevel,
    menuName,
    setMenuName,
    isLoading,
    rowData,
    totalCount,
    timestamp,
    pagination,
    resetGrid,
    handleSelectionChange,
    handleSearch,
    handleUpdate,
    handleCellChange,
  };
};
