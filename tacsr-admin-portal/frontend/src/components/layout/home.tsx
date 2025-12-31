import { useNavigate } from "react-router-dom";

const HomeIcon: React.FC = () => {
  const navigate = useNavigate();
  return (
    <h1 className="logo">
      <a
        href="javascript:void(0);"
        title="홈바로가기"
        onClick={() => navigate("/")}
      >
        <span className="blind">TACS</span>
      </a>
    </h1>
  );
};

export default HomeIcon;
