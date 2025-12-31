export type TreeNode = {
  key: string;
  title: React.ReactNode;
  children?: TreeNode[];
  [key: string]: any;
};
