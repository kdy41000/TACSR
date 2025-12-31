import HomeIcon from "./home";
import Logout from "./logout";
import Menus from "./menus";
import UserInfo from "./user-info";

const Header: React.FC = () => {
  return (
    <header>
      <div className="header">
        <div className="inner">
          <HomeIcon />
          <Menus />
          <div className="top-menu">
            <UserInfo />
            <Logout />
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
