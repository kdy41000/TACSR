import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../../store";
import { useModal } from "../../hooks/modal";

const Logout: React.FC = () => {
  const { logout } = useAuthStore();
  const navigate = useNavigate();
  const { alert } = useModal();
  const { setAuthenticated, setUserInfo } = useAuthStore();

  const handleLogout = async () => {
    await logout();
    await alert("로그아웃 되었습니다.");
    navigate("/login", { replace: true });
    setAuthenticated(false);
    setUserInfo(null);
  };

  return (
    <button
      type="button"
      title="로그아웃"
      className="mu-btn btn-logout"
      onClick={handleLogout}
    >
      <i className="mu-icon-svg logout"></i>
      <span className="blind">로그아웃</span>
    </button>
  );
};

export default Logout;
