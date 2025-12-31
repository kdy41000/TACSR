import Tree from "rc-tree";
import "rc-tree/assets/index.css";
import { TreeNode } from "../../types";

interface TreeViewProps {
  data: TreeNode[];
  expandedKeys: React.Key[];
  onExpand?: (expandedKeys: React.Key[]) => void;
  searchValue?: string;
  onNodeClick?: (node: TreeNode) => void;
}

const TreeView: React.FC<TreeViewProps> = ({
  data,
  expandedKeys,
  onExpand,
  searchValue = "",
  onNodeClick,
}) => {
  const highlight = (text: string, keyword: string) => {
    if (!keyword) return text;
    if (text.toLowerCase().includes(keyword.toLowerCase())) {
      return <span>{text}</span>;
    }
    return text;
  };
  const renderTreeData = (nodes: TreeNode[]): any[] =>
    nodes.map((node) => ({
      ...node,
      title: (
        <span
          onClick={() => {
            onNodeClick?.(node);
          }}
        >
          {typeof node.title === "string"
            ? highlight(node.title, searchValue)
            : node.title}
        </span>
      ),
      children: node.children ? renderTreeData(node.children) : undefined,
    }));

  return (
    <>
      <div className="mu-heading">
        <h5 className="mu-heading-subtitle">작업별 장비 선택</h5>
      </div>
      <div className="rc-tree-wrap">
        <Tree
          treeData={renderTreeData(data)}
          expandedKeys={expandedKeys}
          onExpand={(keys) => onExpand?.(keys)}
        />
      </div>
    </>
  );
};

export default TreeView;
