import { useEffect, useState } from "react";
import { Modal } from "../../../components/modal";
import { Button, DatePicker, Form } from "../../../components/ui";
import dayjs from "dayjs";

interface RmDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  onClickRmEquip: (payload: any) => void;
  onRmReAprv: (payload: Date) => void;
  onRmTerm: () => void;
  data: any;
}

const RmDetailModal: React.FC<RmDetailModalProps> = ({
  isOpen,
  onClose,
  onClickRmEquip,
  onRmReAprv,
  onRmTerm,
  data = {},
}) => {
  const [rmAprvWorkEndDate, setRmAprvWorkEndDate] = useState<Date>();
  useEffect(() => {
    if (data?.rmAprvWorkEndDate) {
      const parsed = dayjs(data.rmAprvWorkEndDate, "YYYY-MM-DD HH:mm");
      setRmAprvWorkEndDate(parsed.isValid() ? parsed.toDate() : undefined);
    }
  }, [data]);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      zIndex={1000}
      title={"상세정보"}
      width={800}
      footer={
        <>
          <Button label={"확인"} variant={"primary"} onClick={onClose} />
        </>
      }
    >
      <Form>
        <table className="mu-formbox">
          <thead>
            <tr>
              <th>종료 시간 수정</th>
              <td>
                <div className="mu-item-group">
                  <DatePicker
                    labelClass="mu-search-label-none"
                    value={rmAprvWorkEndDate}
                    onChange={(e: Date) => setRmAprvWorkEndDate(e)}
                    timeUnits={["hour", "minute"]}
                  />
                  <Button
                    label={"RM 재승인"}
                    variant={"primary"}
                    icon={"double-check"}
                    iconPosition={"left"}
                    onClick={() =>
                      rmAprvWorkEndDate && onRmReAprv(rmAprvWorkEndDate)
                    }
                  />
                  <Button label={"RM 종료"} onClick={onRmTerm} />
                </div>
              </td>
            </tr>
            <tr>
              <th>RM 승인 시간</th>
              <td>
                <span>{data.rmAprvDateUi}</span>
              </td>
            </tr>
            <tr>
              <th>RM ID</th>
              <td>
                <span>{data.rmUnqId}</span>
              </td>
            </tr>
            <tr>
              <th>RM 승인 구분</th>
              <td>
                <span>{data.rmTypNm}</span>
              </td>
            </tr>
            <tr>
              <th>RM 승인 ID</th>
              <td>
                <span>{data.rmAprvId}</span>
              </td>
            </tr>
            <tr>
              <th>RM 기간</th>
              <td>
                <span>{data.rmDateUi}</span>
              </td>
            </tr>
            <tr>
              <th>RM 작업자 ID</th>
              <td>
                <span>{data.rmOprrId}</span>
              </td>
            </tr>
            <tr>
              <th>RM 승인 장비</th>
              <td>
                {data.rmAprvList == null || data.rmAprvList === "[]" ? (
                  "-"
                ) : (
                  <Button
                    label={"보기"}
                    className="mu-btn-outline"
                    onClick={onClickRmEquip}
                  />
                )}
              </td>
            </tr>
          </thead>
        </table>
      </Form>
    </Modal>
  );
};

export default RmDetailModal;
