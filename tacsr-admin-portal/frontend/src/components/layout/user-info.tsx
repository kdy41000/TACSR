import { useModal } from "../../hooks/modal";
import { useAuthStore } from "../../store";
import { Modal } from "../modal";

const UserInfo: React.FC = () => {
  const { userInfo } = useAuthStore();
  const userModal = useModal();

  return (
    <div className="user-info">
      <i className="mu-icon-svg user"></i>
      <a className="name" href="#" onClick={userModal.open}>
        {userInfo?.userId}
      </a>

      <Modal
        isOpen={userModal.isOpen}
        onClose={userModal.close}
        title={"계정 INFO"}
      >
        <table className="mu-formbox">
          <thead>
            <tr>
              <th>사용자 ID</th>
              <td>{userInfo?.userId}</td>
            </tr>
            <tr>
              <th>사용자명</th>
              <td>{userInfo?.userNm}</td>
            </tr>
            <tr>
              <th>권한</th>
              <td>{userInfo?.authNm}</td>
            </tr>
          </thead>
        </table>
      </Modal>
    </div>
  );
};

export default UserInfo;
