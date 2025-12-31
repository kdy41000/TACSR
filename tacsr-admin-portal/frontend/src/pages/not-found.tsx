import { useNavigate } from "react-router-dom";

const NotFound: React.FC = () => {
  const navigate = useNavigate();
  return (
    <div className="error-wrap">
      <div className="error-container">
        <div className="error-content">
          <div className="error-iamge" />
          <div className="error-type">
            <p className="error-title">404 ERROR</p>
            <small className="error-desc">페이지를 찾을 수 없습니다.</small>
          </div>
        </div>
        <button className="mu-btn mu-btn-lg mu-btn-primary" onClick={() => navigate("/")}>홈으로</button>
      </div>
    </div>
  );
};

export default NotFound;
