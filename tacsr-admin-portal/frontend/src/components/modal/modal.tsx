import { FC, ReactNode, useState, useRef, useEffect } from "react";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  title?: string;
  zIndex?: number;
  width?: number;
  height?: number;
  bodyStyle?: React.CSSProperties;
}

const Modal: FC<ModalProps> = ({
  isOpen,
  onClose,
  children,
  footer,
  title,
  zIndex = 1000,
  width,
  height,
  bodyStyle,
}) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<{
    x: number | null;
    y: number | null;
  }>({ x: null, y: null });
  const [dragging, setDragging] = useState(false);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (dragging) {
      const handleMouseMove = (e: MouseEvent) => {
        setPosition({ x: e.clientX - offset.x, y: e.clientY - offset.y });
      };
      const handleMouseUp = () => setDragging(false);

      window.addEventListener("mousemove", handleMouseMove);
      window.addEventListener("mouseup", handleMouseUp);
      return () => {
        window.removeEventListener("mousemove", handleMouseMove);
        window.removeEventListener("mouseup", handleMouseUp);
      };
    }
  }, [dragging, offset]);

  useEffect(() => {
    if (isOpen) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "auto";
    setPosition({ x: null, y: null });

    return () => {
      document.body.style.overflow = "auto";
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    setDragging(true);
    const rect = modalRef.current?.getBoundingClientRect();
    setOffset({
      x: e.clientX - (rect?.left || 0),
      y: e.clientY - (rect?.top || 0),
    });
  };

  return (
    <div className="mu-modal">
      <div
        ref={modalRef}
        className="mu-dialog"
        style={{
          zIndex: zIndex,
          position: "fixed",
          left: position.x !== null ? position.x : "50%",
          top: position.y !== null ? position.y : "50%",
          transform:
            position.x === null && position.y === null
              ? "translate(-50%, -50%)"
              : "none",
          width: width ? `${width}px` : "500px",
          height: height ? `${height}px` : "auto",
        }}
      >
        <div className="mu-dialog-head" onMouseDown={handleMouseDown}>
          <h1 className="mu-dialog-title">{title}</h1>
        </div>
        <div className="mu-dialog-body" style={bodyStyle}>
          {children}
        </div>
        {footer && <div className="mu-dialog-foot">{footer}</div>}
        {/* 닫기 버튼 */}
        <div className="mu-dialog-close">
          <button
            type="button"
            className="mu-btn mu-btn-close"
            title="팝업 닫기"
            onClick={onClose}
          >
            <i className="mu-icon-svg close"></i>
            <span>팝업닫기</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Modal;
