import { useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useMenuStore } from "../../store";

const Menus: React.FC = () => {
  const { menus } = useMenuStore();
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const navigate = useNavigate();
  const location = useLocation();

  const isMenuActive = (menu: any) => {
    if (menu.path === location.pathname) return true;
    if (menu.subMenu) {
      return menu.subMenu.some((sub: any) => sub.path === location.pathname);
    }
    return false;
  };

  const menuList = [...menus];

  return (
    <nav className="nav">
      <ul className="gnb">
        {menuList.map((menu, index) => (
          <li
            key={menu.path}
            className={` ${isMenuActive(menu) ? "current" : ""}`}
            onMouseEnter={() => setHoverIndex(index)}
            onMouseLeave={() => setHoverIndex(null)}
            onClick={(e) => {
              e.stopPropagation();
              navigate(menu.path);
            }}
          >
            <a href="javascript:void(0);" className="gnb-link">
              {menu.label}
            </a>

            {menu.subMenu && hoverIndex === index && (
              <ul className="submenu">
                {menu.subMenu.map((sub) => (
                  <li
                    key={sub.path}
                    className={` ${
                      location.pathname === sub.path ? "current" : ""
                    }`}
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(sub.path);
                    }}
                  >
                    <a href="javascript:void(0);">{sub.label}</a>
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
};

export default Menus;
