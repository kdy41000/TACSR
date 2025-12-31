import { useBreadcrumbs } from "../../hooks/breadcrumbs";

const PageInfoBar: React.FC = () => {
  const breadcrumbs = useBreadcrumbs();
  const currentPage = breadcrumbs[breadcrumbs.length - 1];

  return (
    <div className="contents-top">
      {/* 왼쪽: 현재 메뉴명 */}
      <div className="subject-wrap">
        <div className="subject">
          <h3 className="subject-title">{currentPage}</h3>
        </div>
      </div>

      {/* 오른쪽: 브레드크럼 */}
      <nav className="breadcrumbs">
        <ol className="mu-path">
          {breadcrumbs.map((crumb, idx) => (
            <li
              key={idx}
              className={idx === breadcrumbs.length - 1 ? "current" : ""}
            >
              {crumb}
            </li>
          ))}
        </ol>
      </nav>
    </div>
  );
};

export default PageInfoBar;
