import { ComponentType } from "react";

export type MenuItem = {
  label: string;
  path: string;
  element: ComponentType;
  auth?: string;
  subMenu?: MenuItem[];
  useYn?: boolean;
};
