import React, {
  useState,
  useEffect,
  useCallback,
  useRef,
  useMemo,
} from "react";
import { Modal } from "../../../components/modal";
import { SearchWrapper, Button, Input } from "../../../components/ui";
import { DataGrid } from "../../../components/data-grid";
import { TreeView } from "../../../components/tree-view";
import { SplitPane } from "../../../components/ui";
import { TreeNode } from "../../../types";
import { $axios } from "../../../api";
import { useActionLogger } from "../../../hooks/action-logger";
import { useModal } from "../../../hooks/modal";

interface SelectedDevice {
  id: string;
  name: string;
  value?: any;
  group?: string;
}

interface SearchDeviceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm?: (selectedDevices: SelectedDevice[]) => void;
  selectedDevices?: SelectedDevice[];
}

const SearchDeviceModal: React.FC<SearchDeviceModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  selectedDevices: initialSelectedDevices = [],
}) => {
  const { alert } = useModal();
  const [expandedKeys, setExpandedKeys] = useState<React.Key[]>([]);
  const [allTreeData, setAllTreeData] = useState<TreeNode[]>([]);
  const [filteredTreeData, setFilteredTreeData] = useState<TreeNode[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [deviceName, setDeviceName] = useState<string>("");
  const [selectedDevices, setSelectedDevices] = useState<SelectedDevice[]>([]);
  const [selectedIndices, setSelectedIndices] = useState<string[]>([]);
  const hasInitialized = useRef<boolean>(false);
  const { action } = useActionLogger();

  const getAllNodeKeys = useCallback((nodes: TreeNode[]): React.Key[] => {
    const keys: React.Key[] = [];
    const traverse = (nodeList: TreeNode[]) => {
      nodeList.forEach((node) => {
        keys.push(node.key);
        if (node.children && node.children.length > 0) {
          traverse(node.children);
        }
      });
    };
    traverse(nodes);
    return keys;
  }, []);

  const getLevel1NodeKeys = useCallback((nodes: TreeNode[]): React.Key[] => {
    const keys: React.Key[] = [];
    nodes.forEach((rootNode) => {
      keys.push(rootNode.key);
    });
    return keys;
  }, []);

  const findNodeByKey = useCallback(
    (nodes: TreeNode[], targetKey: React.Key): TreeNode | null => {
      for (const node of nodes) {
        if (node.key === targetKey) {
          return node;
        }
        if (node.children) {
          const found = findNodeByKey(node.children, targetKey);
          if (found) return found;
        }
      }
      return null;
    },
    [],
  );

  const findNodePath = useCallback(
    (
      nodes: TreeNode[],
      targetKey: React.Key,
      path: TreeNode[] = [],
    ): TreeNode[] | null => {
      for (const node of nodes) {
        const newPath = [...path, node];
        if (node.key === targetKey) {
          return newPath;
        }
        if (node.children) {
          const found = findNodePath(node.children, targetKey, newPath);
          if (found) return found;
        }
      }
      return null;
    },
    [],
  );

  const createDeviceNameFromPath = useCallback((path: TreeNode[]): string => {
    const titles = path.map((node) =>
      typeof node.title === "string" ? node.title : String(node.title || ""),
    );

    const filteredTitles = titles.filter((title) => title !== "전체");
    const lastNode = path[path.length - 1];
    const isLeafNode = !lastNode.children || lastNode.children.length === 0;

    if (!isLeafNode && filteredTitles.length > 0) {
      filteredTitles.push("전체");
    }

    return filteredTitles.length > 0 ? filteredTitles.join(" - ") : "전체";
  }, []);

  const filterTreeByDeviceName = useCallback(
    (treeData: TreeNode[], searchTerm: string): TreeNode[] => {
      if (!searchTerm.trim()) {
        return treeData;
      }

      const filterNodes = (nodes: TreeNode[]): TreeNode[] => {
        return nodes.reduce<TreeNode[]>((filtered, node) => {
          const titleStr =
            typeof node.title === "string"
              ? node.title
              : String(node.title || "");
          const matchesSearch = titleStr
            .toLowerCase()
            .includes(searchTerm.toLowerCase());

          const filteredChildren = node.children
            ? filterNodes(node.children)
            : undefined;

          if (
            matchesSearch ||
            (filteredChildren && filteredChildren.length > 0)
          ) {
            filtered.push({
              ...node,
              children: filteredChildren,
            });
          }

          return filtered;
        }, []);
      };

      return filterNodes(treeData);
    },
    [],
  );

  const buildTreeWithRootNode = useCallback(
    (apiTreeData: any[]): TreeNode[] => {
      const convertToTreeNode = (
        items: any[],
        depth: number = 1,
      ): TreeNode[] => {
        return items.map((item) => ({
          key: item.key,
          title: item.title,
          value: item.value,
          className: `rc-tree-node-depth${depth}`,
          group: item.group,
          children: item.children
            ? convertToTreeNode(item.children, depth + 1)
            : undefined,
        }));
      };

      const convertedTreeData = convertToTreeNode(apiTreeData);

      const rootNode: TreeNode = {
        key: "root_all",
        title: "전체",
        value: "root_all",
        className: "rc-tree-node-root",
        children: convertedTreeData,
      };

      return [rootNode];
    },
    [],
  );

  const fetchDeviceTree = async () => {
    action("list", {}, async () => {
      try {
        setIsLoading(true);
        const response = await $axios.post("/monitoring/linkEqpTreeList", {});
        if (response.data.success) {
          const { treeData: apiTreeData } = response.data.result;
          const treeWithRoot = buildTreeWithRootNode(apiTreeData);
          setAllTreeData(treeWithRoot);
          setFilteredTreeData(treeWithRoot);

          const level1Keys = getLevel1NodeKeys(treeWithRoot);
          setExpandedKeys(level1Keys);
        } else {
          const emptyRootNode: TreeNode = {
            key: "root_all",
            title: "전체",
            className: "rc-tree-node-root",
            children: [],
          };
          const emptyTree = [emptyRootNode];
          setAllTreeData(emptyTree);
          setFilteredTreeData(emptyTree);
          setExpandedKeys([]);
        }
      } catch (error) {
        console.error("장비 트리 조회 실패:", error);
        const emptyRootNode: TreeNode = {
          key: "root_all",
          title: "전체",
          className: "rc-tree-node-root",
          children: [],
        };
        const emptyTree = [emptyRootNode];
        setAllTreeData(emptyTree);
        setFilteredTreeData(emptyTree);
        setExpandedKeys([]);
      } finally {
        setIsLoading(false);
      }
    });
  };

  useEffect(() => {
    if (isOpen && !hasInitialized.current) {
      hasInitialized.current = true;
      fetchDeviceTree();
      setSelectedDevices(initialSelectedDevices);
    }
    if (!isOpen) {
      setDeviceName("");
      setExpandedKeys([]);
      hasInitialized.current = false;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, initialSelectedDevices]);

  useEffect(() => {
    if (allTreeData.length > 0 && isOpen) {
      setFilteredTreeData(allTreeData);
      const level1Keys = getLevel1NodeKeys(allTreeData);
      setExpandedKeys(level1Keys);
    }
  }, [allTreeData, getLevel1NodeKeys, isOpen]);

  const handleSearch = useCallback(() => {
    const filtered = filterTreeByDeviceName(allTreeData, deviceName);
    setFilteredTreeData(filtered);

    if (deviceName.trim() && filtered.length > 0) {
      const allKeys = getAllNodeKeys(filtered);
      setExpandedKeys(allKeys);
    } else if (!deviceName.trim()) {
      const level1Keys = getLevel1NodeKeys(filtered);
      setExpandedKeys(level1Keys);
    }
  }, [
    allTreeData,
    deviceName,
    filterTreeByDeviceName,
    getAllNodeKeys,
    getLevel1NodeKeys,
  ]);

  const handleKeyPress = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter") {
        handleSearch();
      }
    },
    [handleSearch],
  );

  const handleTreeDoubleClick = useCallback(
    (nodeKey: React.Key) => {
      if (nodeKey === "root_all") return;
      const nodePath = findNodePath(allTreeData, nodeKey);
      if (nodePath) {
        const deviceName = createDeviceNameFromPath(nodePath);
        const deviceId = String(nodeKey);
        const clickedNode = nodePath[nodePath.length - 1];

        const isAlreadyAdded = selectedDevices.some(
          (device) => device.id === deviceId,
        );
        if (!isAlreadyAdded) {
          const newDevice = {
            id: deviceId,
            name: deviceName,
            value: clickedNode.value,
            group: clickedNode.group || "EQP",
          };
          setSelectedDevices((prev) => {
            const updated = [...prev, newDevice];
            return updated;
          });
        }
      }
    },
    [allTreeData, findNodePath, createDeviceNameFromPath, selectedDevices],
  );

  const handleSelectionChange = useCallback((selectedRows: any[]) => {
    const indices = selectedRows.map((row) => row.id);
    setSelectedIndices(indices);
  }, []);

  const handleDeleteSelected = useCallback(() => {
    if (selectedIndices.length === 0) {
      alert("삭제할 항목을 선택해주세요.");
      return;
    }
    // const updatedDevices = selectedDevices.filter(
    //   (_, index) => !selectedIndices.includes(index)
    // );
    const updatedDevices = selectedDevices.filter(
      (device) => !selectedIndices.includes(device.id),
    );
    setSelectedDevices(updatedDevices);
    setSelectedIndices([]);
  }, [selectedIndices, selectedDevices]);

  const handleConfirm = () => {
    if (onConfirm) {
      onConfirm(selectedDevices);
    }
    onClose();
  };

  const gridRowData = useMemo(
    () =>
      selectedDevices.map((device, index) => ({
        id: device.id,
        name: device.name,
        rowIndex: index,
      })),
    [selectedDevices],
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      zIndex={1000}
      width={1000}
      height={780}
      title={"장비선택"}
      footer={
        <>
          <Button label={"취소"} onClick={onClose} />
          <Button label={"확인"} variant={"primary"} onClick={handleConfirm} />
        </>
      }
    >
      <div className="mu-dialog-content">
        <SearchWrapper>
          <div className="mu-search-group">
            <div className="mu-search-row">
              <Input
                label="장비명"
                labelClass="mu-search-label"
                className="mu-search-item"
                placeholder="장비명을 입력해주세요."
                value={deviceName}
                onChange={(e) => setDeviceName(e.target.value)}
                onKeyPress={handleKeyPress}
              />
            </div>
          </div>
          <div className="mu-search-btn">
            <Button
              label={"조회"}
              variant="primary"
              icon="search"
              onClick={handleSearch}
              disabled={isLoading}
            />
          </div>
        </SearchWrapper>
        <SplitPane direction="horizontal">
          <TreeView
            data={filteredTreeData}
            expandedKeys={expandedKeys}
            onExpand={(keys) => setExpandedKeys(keys)}
            onNodeClick={(node) => handleTreeDoubleClick(node.key)}
          />
          <DataGrid
            totalCount={selectedDevices.length}
            showDeleteButton
            onDeleteClick={handleDeleteSelected}
            onSelectionChange={handleSelectionChange}
            columnDefs={[
              {
                headerName: "",
                checkboxSelection: true,
                headerCheckboxSelection: true,
                width: 50,
              },
              {
                field: "name",
                headerName: "장비명",
                sortable: true,
                filter: true,
                width: 360,
              },
            ]}
            rowData={gridRowData}
          />
        </SplitPane>
      </div>
    </Modal>
  );
};

export default SearchDeviceModal;
