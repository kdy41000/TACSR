import React, { ReactNode } from "react";

interface SplitPaneProps {
  direction?: "horizontal" | "vertical";
  children: ReactNode;
  style?: React.CSSProperties; // 추가
}

const SplitPane: React.FC<SplitPaneProps> = ({
  direction = "horizontal",
  children,
  style,
}) => {
  const childArray = React.Children.toArray(children);
  // const [sizes, setSizes] = useState<number[]>([]);

  // // 초기 사이즈 균등 분배
  // useEffect(() => {
  //   if (childArray.length > 0) {
  //     const initialSize = 100 / childArray.length;
  //     setSizes(new Array(childArray.length).fill(initialSize));
  //   }
  // }, [childArray.length]);

  return (
    <div
      style={{
        flexDirection: direction === "horizontal" ? "row" : "column",
        ...style, // style 병합
      }}
      className="mu-splitpane"
    >
      {childArray.map((child, idx) => (
        <div
          key={idx}
          className="mu-splitpane-wrap"
        >
          {child}
        </div>
      ))}
    </div>
  );
};

export default SplitPane;
