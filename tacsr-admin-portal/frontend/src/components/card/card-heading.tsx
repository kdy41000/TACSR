import dayjs from "dayjs";

interface CardHeadingProps {
  searchText: string | undefined;
  timestamp: Date | null;
}

const CardHeading: React.FC<CardHeadingProps> = ({ searchText, timestamp }) => {
  return (
    <div className="mu-heading">
      <h5 className="mu-heading-subtitle">
        조회조건
        {searchText && <small>{searchText}</small>}
      </h5>
      {timestamp && (
        <div className="mu-heading-options">
          <span>
            조회시간{" "}
            {timestamp ? dayjs(timestamp).format("YYYY-MM-DD HH:mm:ss") : ""}
          </span>
        </div>
      )}
    </div>
  );
};

export default CardHeading;
