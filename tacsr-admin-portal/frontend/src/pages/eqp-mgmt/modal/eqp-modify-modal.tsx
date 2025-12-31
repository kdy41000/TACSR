import { useEffect } from "react";
import { Modal } from "../../../components/modal";
import { Button, Input, Selectbox } from "../../../components/ui";
import { SelectboxOption } from "../../../types";
import { useEqpModify } from "./../hook/use-eqp-modify";

interface EqpModifyModalProps {
  isOpen: boolean;
  onClose: () => void;
  handleOpenParentEqpModal: () => void;
  selectedEqpData: any;
  onSave: (payload: any) => void;
  data: any;
}

const EqpModifyModal: React.FC<EqpModifyModalProps> = ({
  isOpen,
  onClose,
  handleOpenParentEqpModal,
  selectedEqpData,
  onSave,
  data = {},
}) => {
  const {
    codeStore,
    eqpId,
    eqpTypCd,
    setEqpTypCd,
    selectLevel,
    setSelectedLevel,
    emsNm,
    emsIp,
    eqpNm,
    setEqpNm,
    eqpEmsNm,
    setEqpEmsNm,
    repIpAddr,
    setRepIpAddr,
    repIpAddr1,
    setRepIpAddr1,
    repIpAddr2,
    setRepIpAddr2,
    repIpAddr3,
    setRepIpAddr3,
    repIpAddr4,
    setRepIpAddr4,
    repIpAddr5,
    setRepIpAddr5,
    srvcNetCd,
    setSrvcNetCd,
    mnftBpId,
    setMnftBpId,
    splyBpId,
    setSplyBpId,
    eqpClId,
    setEqpClId,
    setEqpClNm,
    mtsoId,
    setMtsoId,
    setMtsoNm,
    handlOnInitData,
    handleOnSelected,
    handleOnReturParam,
  } = useEqpModify();

  const handleSave = () => {
    const result = handleOnReturParam();
    if (result) {
      onSave(result);
    }
  };

  useEffect(() => {
    if (selectedEqpData && selectedEqpData.eqpId) {
      handleOnSelected(selectedEqpData);
    }
  }, [selectedEqpData, handleOnSelected]);

  useEffect(() => {
    if (isOpen) {
      if (data && data.eqpId) {
        handlOnInitData(data);
      } else {
        handlOnInitData();
      }
    }
  }, [data, isOpen, handlOnInitData]);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      zIndex={1000}
      width={1000}
      title={"장비 상세 정보"}
      footer={
        <>
          <Button label={"닫기"} onClick={onClose} />
          <Button label={"저장"} variant={"primary"} onClick={handleSave} />
        </>
      }
    >
      <div className="mu-dialog-content">
        <div className="mu-formbox-div">
          <ul>
            <li className="mu-formbox-item">
              <div className="mu-formbox-title">장비타입</div>
              <div className="mu-formbox-content">
                <Selectbox
                  widthClass="w240"
                  options={[
                    { label: "NE", value: "NE" },
                    { label: "EMS", value: "EMS" },
                  ]}
                  value={eqpTypCd}
                  onOptionSelect={(e: SelectboxOption) => setEqpTypCd(e.value)}
                />
              </div>
            </li>
            {eqpTypCd === "EMS" && (
              <li className="mu-formbox-item">
                <div className="mu-formbox-title">장비 Level</div>
                <div className="mu-formbox-content">
                  <Selectbox
                    widthClass="w240"
                    options={[
                      { label: "장비 Level", value: "" },
                      {
                        label: "EMS1-EMS2-장비 (EMS1)등록",
                        value: "LEVEL-1",
                      },
                      {
                        label: "EMS1-EMS2-장비 (EMS2)등록",
                        value: "LEVEL-2",
                      },
                    ]}
                    value={selectLevel}
                    onOptionSelect={(e: SelectboxOption) =>
                      setSelectedLevel(e.value)
                    }
                  />
                </div>
              </li>
            )}
            {(eqpTypCd === "NE" || selectLevel === "LEVEL-2") && (
              <>
                <li className="mu-formbox-item">
                  <div className="mu-formbox-title">상위장비</div>
                  <div className="mu-formbox-content">
                    <Button
                      label={"조회"}
                      className="w240"
                      variant={"primary"}
                      icon={"search"}
                      iconPosition={"left"}
                      onClick={handleOpenParentEqpModal}
                    />
                  </div>
                </li>
                <li className="mu-formbox-item">
                  <div className="mu-formbox-title">상위 장비명</div>
                  <div className="mu-formbox-content">
                    <Input
                      className="w240"
                      type="text"
                      value={emsNm}
                      readOnly
                    />
                  </div>
                </li>
                <li className="mu-formbox-item">
                  <div className="mu-formbox-title">상위 장비 IP</div>
                  <div className="mu-formbox-content">
                    <Input
                      className="w240"
                      type="text"
                      value={emsIp}
                      readOnly
                    />
                  </div>
                </li>
              </>
            )}
          </ul>
        </div>
        <div className="mu-formbox-div">
          <ul>
            {eqpId && (
              <li className="mu-formbox-item">
                <div className="mu-formbox-title">장비ID</div>
                <div className="mu-formbox-content">
                  <Input className="w240" type="text" value={eqpId} readOnly />
                </div>
              </li>
            )}
            <li className="mu-formbox-item">
              <div className="mu-formbox-title">장비명</div>
              <div className="mu-formbox-content">
                <Input
                  className="w240"
                  type="text"
                  value={eqpNm}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setEqpNm(e.target.value)
                  }
                />
              </div>
            </li>
            <li className="mu-formbox-item">
              <div className="mu-formbox-title">EMS의 장비명</div>
              <div className="mu-formbox-content">
                <Input
                  className="w240"
                  type="text"
                  value={eqpEmsNm}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setEqpEmsNm(e.target.value)
                  }
                />
              </div>
            </li>
            <li className="mu-formbox-item">
              <div className="mu-formbox-title">장비 IP</div>
              <div className="mu-formbox-content">
                <Input
                  className="w240"
                  type="text"
                  value={repIpAddr}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setRepIpAddr(e.target.value)
                  }
                />
              </div>
            </li>
            <li className="mu-formbox-item">
              <div className="mu-formbox-title">장비 IP_2</div>
              <div className="mu-formbox-content">
                <Input
                  className="w240"
                  type="text"
                  value={repIpAddr1}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setRepIpAddr1(e.target.value)
                  }
                />
              </div>
            </li>
            <li className="mu-formbox-item">
              <div className="mu-formbox-title">장비 IP_3</div>
              <div className="mu-formbox-content">
                <Input
                  className="w240"
                  type="text"
                  value={repIpAddr2}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setRepIpAddr2(e.target.value)
                  }
                />
              </div>
            </li>
            <li className="mu-formbox-item">
              <div className="mu-formbox-title">장비 IP_4</div>
              <div className="mu-formbox-content">
                <Input
                  className="w240"
                  type="text"
                  value={repIpAddr3}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setRepIpAddr3(e.target.value)
                  }
                />
              </div>
            </li>
            <li className="mu-formbox-item">
              <div className="mu-formbox-title">장비 IP_5</div>
              <div className="mu-formbox-content">
                <Input
                  className="w240"
                  type="text"
                  value={repIpAddr4}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setRepIpAddr4(e.target.value)
                  }
                />
              </div>
            </li>
            <li className="mu-formbox-item">
              <div className="mu-formbox-title">장비 IP_6</div>
              <div className="mu-formbox-content">
                <Input
                  className="w240"
                  type="text"
                  value={repIpAddr5}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setRepIpAddr5(e.target.value)
                  }
                />
              </div>
            </li>
            <li className="mu-formbox-item">
              <div className="mu-formbox-title">서비스망</div>
              <div className="mu-formbox-content">
                <Selectbox
                  widthClass="w240"
                  optionNone
                  options={codeStore.codes["SRVC_NET"] ?? []}
                  value={srvcNetCd}
                  onOptionSelect={(e: SelectboxOption) => setSrvcNetCd(e.value)}
                />
              </div>
            </li>
            <li className="mu-formbox-item">
              <div className="mu-formbox-title">제조협력업체</div>
              <div className="mu-formbox-content">
                <Selectbox
                  widthClass="w240"
                  optionNone
                  options={codeStore.codes["VENDOR"] ?? []}
                  value={mnftBpId}
                  onOptionSelect={(e: SelectboxOption) => setMnftBpId(e.value)}
                />
              </div>
            </li>
            <li className="mu-formbox-item">
              <div className="mu-formbox-title">공급협력업체</div>
              <div className="mu-formbox-content">
                <Selectbox
                  widthClass="w240"
                  optionNone
                  options={codeStore.codes["VENDOR"] ?? []}
                  value={splyBpId}
                  onOptionSelect={(e: SelectboxOption) => setSplyBpId(e.value)}
                />
              </div>
            </li>
            <li className="mu-formbox-item">
              <div className="mu-formbox-title">장비군</div>
              <div className="mu-formbox-content">
                <Selectbox
                  widthClass="w240"
                  optionNone
                  options={codeStore.codes["CL_LIST"] ?? []}
                  value={eqpClId}
                  onOptionSelect={(e: SelectboxOption) => {
                    setEqpClId(e.value);
                    setEqpClNm(e.label);
                  }}
                />
              </div>
            </li>
            <li className="mu-formbox-item">
              <div className="mu-formbox-title">국사</div>
              <div className="mu-formbox-content">
                <Selectbox
                  widthClass="w240"
                  optionNone
                  options={codeStore.codes["MTSO_LIST"] ?? []}
                  value={mtsoId}
                  onOptionSelect={(e: SelectboxOption) => {
                    setMtsoId(e.value);
                    setMtsoNm(e.label);
                  }}
                />
              </div>
            </li>
          </ul>
        </div>
      </div>
    </Modal>
  );
};

export default EqpModifyModal;
