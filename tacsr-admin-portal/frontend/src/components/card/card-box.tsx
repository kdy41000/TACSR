export interface CardBoxProps {
  title: string;
  totalCnt: number;
  successCnt: number;
  failureCnt: number;
  successRate: number;
  failureRate: number;
  type: string;
  onClick?: (type: string, stat: "Y" | "N" | "") => void;
}

const CardBox: React.FC<CardBoxProps> = ({
  title,
  totalCnt = 0,
  successCnt = 0,
  failureCnt = 0,
  successRate = 0,
  failureRate = 0,
  type,
  onClick,
}) => {
  return (
    <div className="content-box">
      <div className="mu-heading">
        <h5 className="mu-heading-subtitle">{title}</h5>
      </div>
      <div className="content-box-inner">
        <div
          className={`data-container ${onClick ? "link" : ""}`}
          onClick={onClick ? () => onClick(type, "Y") : undefined}
        >
          <div className="data-wrap">
            <div className="mu-badge mu-badge-outline mu-badge-positive">
              성공
            </div>
            <strong className="data-info">
              {successCnt}
              <span>건</span>
            </strong>
          </div>
        </div>
        <div
          className={`data-container ${onClick ? "link" : ""}`}
          onClick={onClick ? () => onClick(type, "") : undefined}
        >
          <div className="data-wrap total">
            <div className="mu-badge mu-badge-outline">합계</div>
            <strong className="data-info">
              {totalCnt}
              <span>건</span>
            </strong>
          </div>
        </div>
        <div
          className={`data-container ${onClick ? "link" : ""}`}
          onClick={onClick ? () => onClick(type, "N") : undefined}
        >
          <div className="data-wrap">
            <div className="mu-badge mu-badge-outline mu-badge-negative">
              실패
            </div>
            <strong className="data-info">
              {failureCnt}
              <span>건</span>
            </strong>
          </div>
        </div>
        <div className="chart-container">
          <div className="chart-wrap">
            <div className="data-wrap">
              <div className="mu-badge mu-badge-outline mu-badge-positive">
                성공율
              </div>
              <strong className="data-info">
                {successRate}
                <span>%</span>
              </strong>
            </div>
            <div className="chart">
              <div
                className="chart-bar positive"
                style={{ width: `${successRate}%` }}
              />
            </div>
          </div>
          <div className="chart-wrap">
            <div className="data-wrap">
              <div className="mu-badge mu-badge-outline mu-badge-negative">
                실패율
              </div>
              <strong className="data-info">
                {failureRate}
                <span>%</span>
              </strong>
            </div>
            <div className="chart">
              <div
                className="chart-bar negative"
                style={{ width: `${failureRate}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CardBox;
