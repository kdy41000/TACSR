import React, { useEffect, useMemo, useState } from "react";
import { Button, Input, SearchWrapper, SplitPane } from "../components/ui";
import { TreeView } from "../components/tree-view";
import { DataGridColDef, TreeNode } from "../types";
import { DataGrid } from "../components/data-grid";
import { useGridData } from "../hooks/data-grid";

const SampleTree: React.FC = () => {
  // tree
  const [searchValue, setSearchValue] = useState<string>("");
  const [appliedSearch, setAppliedSearch] = useState<string>("");
  const [expandedKeys, setExpandedKeys] = useState<React.Key[]>([]);

  const treeData: TreeNode[] = [
    {
      key: "0",
      title: "전체",
      className: "rc-tree-node-root",
      children: [
        {
          key: "0-0",
          title: "parent 1",
          className: "rc-tree-node-depth1",
          children: [
            {
              key: "0-0-0",
              title: "parent 1-1",
              className: "rc-tree-node-depth2",
              children: [
                {
                  key: "0-0-0-0",
                  title: "parent 1-1-0",
                  className: "rc-tree-node-depth3",
                },
              ],
            },
            {
              key: "0-0-1",
              title: "parent 1-2",
              className: "rc-tree-node-depth2",
              children: [
                {
                  key: "0-0-1-0",
                  title: "parent 1-2-0",
                  className: "rc-tree-node-depth3",
                  disableCheckbox: true,
                },
                {
                  key: "0-0-1-1",
                  title: "parent 1-2-1",
                  className: "rc-tree-node-depth3",
                },
                {
                  key: "0-0-1-2",
                  title: "parent 1-2-1",
                  className: "rc-tree-node-depth3",
                },
                {
                  key: "0-0-1-3",
                  title: "parent 1-2-1",
                  className: "rc-tree-node-depth3",
                },
                {
                  key: "0-0-1-4",
                  title: "parent 1-2-1",
                  className: "rc-tree-node-depth3",
                },
                {
                  key: "0-0-1-5",
                  title: "parent 1-2-1",
                  className: "rc-tree-node-depth3",
                },
                {
                  key: "0-0-1-6",
                  title: "parent 1-2-1",
                  className: "rc-tree-node-depth3",
                },
              ],
            },
          ],
        },
        {
          key: "0-1",
          title: "parent 2",
          className: "rc-tree-node-depth1",
          children: [
            {
              key: "0-1-0",
              title: "parent 2-1",
              className: "rc-tree-node-depth2",
              children: [{ key: "0-0-0-0", title: "parent 1-1-0" }],
            },
            {
              key: "0-1-1",
              title: "parent 2-2",
              className: "rc-tree-node-depth2",
              children: [
                {
                  key: "0-1-1-0",
                  title: "parent 2-2-0",
                  className: "rc-tree-node-depth3",
                },
                {
                  key: "0-1-1-1",
                  title: "parent 2-2-1",
                  className: "rc-tree-node-depth3",
                },
                {
                  key: "0-1-1-2",
                  title: "parent 2-2-1",
                  className: "rc-tree-node-depth3",
                },
                {
                  key: "0-1-1-3",
                  title: "parent 2-2-1",
                  className: "rc-tree-node-depth3",
                },
                {
                  key: "0-1-1-4",
                  title: "parent 2-2-1",
                  className: "rc-tree-node-depth3",
                },
                {
                  key: "0-1-1-5",
                  title: "parent 2-2-1",
                  className: "rc-tree-node-depth3",
                },
                {
                  key: "0-1-1-6",
                  title: "parent 2-2-1",
                  className: "rc-tree-node-depth3",
                },
              ],
            },
          ],
        },
      ],
    },
  ];

  useEffect(() => {
    const keys = getAllKeys(rowData);
    setExpandedKeys(keys);
  }, []);

  const getAllKeys = (nodes: any[]): string[] => {
    let keys: string[] = [];
    nodes.forEach((node) => {
      keys.push(node.key);
      if (node.children) {
        keys = keys.concat(getAllKeys(node.children));
      }
    });
    return keys;
  };

  const onFilterTreeData = () => {
    setAppliedSearch(searchValue);

    const getExpandedKeys = (nodes: any[], keyword: string): string[] => {
      let keys: string[] = [];
      nodes.forEach((node) => {
        if (
          typeof node.title === "string" &&
          node.title.toLowerCase().includes(keyword.toLowerCase())
        ) {
          keys.push(node.key);
        }
        if (node.children) {
          keys = keys.concat(getExpandedKeys(node.children, keyword));
        }
      });
      return keys;
    };

    setExpandedKeys(getExpandedKeys(rowData, appliedSearch));
  };

  const onNodeClick = (node: TreeNode) => {
    console.log("node=>", node);

    const gridData = {
      deviceId: node.key,
      deviceName: node.title,
    };

    const isDuplicate = rowData.some(
      (row) => row.deviceId === gridData.deviceId
    );

    if (!isDuplicate) {
      setRowData([...rowData, gridData]);
      setTotalCount(totalCount + 1);
    }
  };
  //

  const {
    isLoading,
    resetGrid,
    rowData,
    setRowData,
    totalCount,
    setTotalCount,
    selectedRows,
    setSelectedRows,
    handleSelectionChange,
  } = useGridData({
    initialPagination: null,
  });

  const columnDefs: DataGridColDef[] = useMemo(
    () => [
      {
        headerName: "",
        checkboxSelection: true,
        headerCheckboxSelection: true,
        width: 50,
      },
      { headerName: "장비ID", field: "deviceId" },
      { headerName: "장비명", field: "deviceName" },
    ],
    []
  );

  const onDeleteGridData = () => {
    if (selectedRows.length === 0) return;

    const newData = rowData.filter(
      (row) =>
        !selectedRows.some((checked) => checked.deviceId === row.deviceId)
    );

    setRowData(newData);
    setTotalCount(newData.length);
    setSelectedRows([]);
  };
  //

  return (
    <>
      <SearchWrapper>
        <div className="mu-search-group">
          <div className="mu-search-row">
            <Input
              label="Search Input"
              labelClass="mu-search-label"
              className="mu-search-item"
              onChange={(e: any) => setSearchValue(e.target.value)}
            />
            <Button label={"Click"} onClick={onFilterTreeData} />

            <div style={{ marginLeft: "auto" }} className="display-flex gap-8">
              <Button label={"선택삭제"} onClick={onDeleteGridData} />
            </div>
          </div>
        </div>
      </SearchWrapper>
      <SplitPane direction="horizontal">
        <TreeView
          data={treeData}
          expandedKeys={expandedKeys}
          onExpand={(keys) => setExpandedKeys(keys)}
          searchValue={appliedSearch}
          onNodeClick={onNodeClick}
        />
        <DataGrid
          totalCount={totalCount}
          columnDefs={columnDefs}
          rowData={rowData}
          resetGrid={resetGrid}
          isLoading={isLoading}
          onRowClick={(row) => console.log("Row clicked:", row)}
          onSelectionChange={handleSelectionChange}
          showDeleteButton
          onDeleteClick={() => console.log("onDeleteClick")}
        />
      </SplitPane>
    </>
  );
};

export default SampleTree;
