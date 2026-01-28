import React from "react";
import Modal from "../../../components/modal/modal";
import { Button, Form } from "../../../components/ui";
import {
  getAuditLogDetailConfig,
  type FieldConfig,
} from "../config/audit-log-detail-config";
import parse from "html-react-parser";
import DOMPurify from "dompurify";

interface AuditLogDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  data?: any;
}

const JsonTableRenderer = ({ value }: { value: any }) => {
  try {
    const cmdData = JSON.parse(value || "[]");
    if (cmdData.length > 0) {
      return (
        <table
          className="mu-formbox2 js-formbox"
          style={{ width: "100%", marginTop: "5px", marginBottom: "10px" }}
        >
          <colgroup>
            <col width="20%" />
            <col width="80%" />
          </colgroup>
          <tbody>
            {cmdData.map((item: any, index: number) => (
              <tr key={index}>
                <th>{item.key}</th>
                <td>{item.CMD_LINE}</td>
              </tr>
            ))}
          </tbody>
        </table>
      );
    }
  } catch (e) {
    console.error("JSON parse error:", e);
  }
  return <span>-</span>;
};

const RmApprovalListRenderer = ({ value }: { value: any }) => {
  try {
    const rmAprvList = JSON.parse(value || "{}");
    if (Object.prototype.hasOwnProperty.call(rmAprvList, "emsIp")) {
      return (
        <table
          className="mu-formbox2 js-formbox"
          style={{
            width: "100%",
            borderSpacing: "0",
            borderCollapse: "collapse",
          }}
        >
          <colgroup>
            <col width="30%" />
            <col width="70%" />
          </colgroup>
          <tbody>
            <tr style={{ borderBottom: "1px solid #ddd" }}>
              <th
                style={{
                  padding: "8px",
                  margin: "0",
                  borderRight: "1px solid #ddd",
                }}
              >
                EMS 명
              </th>
              <td style={{ padding: "8px", margin: "0" }}>
                {rmAprvList.emsNm}
              </td>
            </tr>
            <tr style={{ borderBottom: "1px solid #ddd" }}>
              <th
                style={{
                  padding: "8px",
                  margin: "0",
                  borderRight: "1px solid #ddd",
                }}
              >
                EMS IP
              </th>
              <td style={{ padding: "8px", margin: "0" }}>
                {rmAprvList.emsIp}
              </td>
            </tr>
            <tr style={{ borderBottom: "1px solid #ddd" }}>
              <th
                style={{
                  padding: "8px",
                  margin: "0",
                  borderRight: "1px solid #ddd",
                }}
              >
                장비 리스트
              </th>
              <td style={{ padding: "8px", margin: "0" }}>
                {rmAprvList.eqpInfo?.length > 0 && (
                  <table
                    className="mu-formbox2 js-formbox"
                    style={{
                      width: "100%",
                      marginTop: "5px",
                      marginBottom: "5px",
                      borderSpacing: "0",
                      borderCollapse: "collapse",
                    }}
                  >
                    <colgroup>
                      <col width="30%" />
                      <col width="70%" />
                    </colgroup>
                    <tbody>
                      <tr
                        style={{
                          borderBottom: "1px solid #ccc",
                          backgroundColor: "#f8f9fa",
                        }}
                      >
                        <th
                          style={{
                            padding: "6px",
                            margin: "0",
                            borderRight: "1px solid #ccc",
                            fontSize: "0.9em",
                          }}
                        >
                          {rmAprvList.emsNm}
                          <br />({rmAprvList.emsIp})
                        </th>
                        <td style={{ padding: "4px", margin: "0" }}>
                          <table
                            className="mu-formbox2 js-formbox"
                            style={{
                              width: "100%",
                              borderSpacing: "0",
                              borderCollapse: "collapse",
                            }}
                          >
                            <colgroup>
                              <col width="30%" />
                              <col width="70%" />
                            </colgroup>
                            <tbody>
                              {rmAprvList.eqpInfo.map(
                                (eqp: any, index: number) => (
                                  <tr
                                    key={index}
                                    style={{
                                      borderBottom:
                                        index < rmAprvList.eqpInfo.length - 1
                                          ? "1px solid #eee"
                                          : "none",
                                    }}
                                  >
                                    <th
                                      style={{
                                        padding: "6px",
                                        margin: "0",
                                        borderRight: "1px solid #eee",
                                        fontSize: "0.85em",
                                      }}
                                    >
                                      {eqp.eqpId}
                                    </th>
                                    <td
                                      style={{
                                        padding: "6px",
                                        margin: "0",
                                        fontSize: "0.85em",
                                      }}
                                    >
                                      {eqp.eqpIp}
                                    </td>
                                  </tr>
                                )
                              )}
                            </tbody>
                          </table>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                )}
              </td>
            </tr>
          </tbody>
        </table>
      );
    }
  } catch (e) {
    console.error("JSON parse error:", e);
  }
  return <span>-</span>;
};

const FieldRenderer = ({
  field,
  value,
  data,
}: {
  field: FieldConfig;
  value: any;
  data: any;
}) => {
  if (field.condition && !field.condition(data)) {
    return null;
  }

  const formattedValue = field.formatter ? field.formatter(value, data) : value;

  switch (field.renderType) {
    case "json-table":
      return <JsonTableRenderer value={value} />;
    case "rm-approval-list":
      return <RmApprovalListRenderer value={value} />;
    default:
      if (
        typeof formattedValue === "string" &&
        formattedValue.includes("<br/>")
      ) {
        return <span>{parse(DOMPurify.sanitize(formattedValue))}</span>;
      }
      return <span>{formattedValue || "-"}</span>;
  }
};

const AuditLogDetailModal: React.FC<AuditLogDetailModalProps> = ({
  isOpen,
  onClose,
  data,
}) => {
  if (!data) return null;

  const sections = getAuditLogDetailConfig(data);

  const renderUnifiedTable = () => {
    const rows: React.ReactNode[] = [];
    const processedIndices = new Set<string>();

    sections.forEach((section, sectionIndex) => {
      if (section.condition && !section.condition(data)) {
        return;
      }

      section.fields.forEach((field, fieldIndex) => {
        const uniqueKey = `${sectionIndex}-${fieldIndex}`;

        if (processedIndices.has(uniqueKey)) {
          return;
        }

        if (field.condition && !field.condition(data)) {
          return;
        }

        const value = data?.[field.key];

        if (field.colspan === 3) {
          rows.push(
            <tr key={`${sectionIndex}-${fieldIndex}-${field.key}`}>
              <th>{field.label}</th>
              <td colSpan={3}>
                <FieldRenderer field={field} value={value} data={data} />
              </td>
            </tr>
          );
          processedIndices.add(uniqueKey);
        } else {
          let nextField = null;
          let nextIndex = -1;
          let nextUniqueKey = "";

          for (let i = fieldIndex + 1; i < section.fields.length; i++) {
            const candidate = section.fields[i];
            const candidateKey = `${sectionIndex}-${i}`;
            if (
              !processedIndices.has(candidateKey) &&
              (!candidate.condition || candidate.condition(data)) &&
              candidate.colspan !== 3
            ) {
              nextField = candidate;
              nextIndex = i;
              nextUniqueKey = candidateKey;
              break;
            }
          }

          if (nextField && nextIndex !== -1) {
            rows.push(
              <tr
                key={`${sectionIndex}-${fieldIndex}-${field.key}-${nextField.key}`}
              >
                <th>{field.label}</th>
                <td>
                  <FieldRenderer field={field} value={value} data={data} />
                </td>
                <th>{nextField.label}</th>
                <td>
                  <FieldRenderer
                    field={nextField}
                    value={data?.[nextField.key]}
                    data={data}
                  />
                </td>
              </tr>
            );
            processedIndices.add(uniqueKey);
            processedIndices.add(nextUniqueKey);
          } else {
            rows.push(
              <tr key={`${sectionIndex}-${fieldIndex}-${field.key}`}>
                <th>{field.label}</th>
                <td>
                  <FieldRenderer field={field} value={value} data={data} />
                </td>
                <th></th>
                <td></td>
              </tr>
            );
            processedIndices.add(uniqueKey);
          }
        }
      });
    });

    return rows;
  };

  const tableRows = renderUnifiedTable();

  const getJsonTableRows = (value: any): number => {
    try {
      const cmdData = JSON.parse(value || "[]");
      return cmdData.length || 0;
    } catch {
      return 0;
    }
  };

  const getRmApprovalRows = (value: any): number => {
    try {
      const rmAprvList = JSON.parse(value || "{}");
      if (Object.prototype.hasOwnProperty.call(rmAprvList, "emsIp")) {
        const baseRows = 3;
        const eqpRows = rmAprvList.eqpInfo?.length || 0;
        return baseRows + eqpRows;
      }
      return 0;
    } catch {
      return 0;
    }
  };

  const calculateModalHeight = () => {
    const baseHeight = 180;
    const mainRowHeight = 50;
    const subRowHeight = 48;

    let totalMainRows = 0;
    let totalSubRows = 0;

    sections.forEach((section) => {
      if (section.condition && !section.condition(data)) {
        return;
      }

      section.fields.forEach((field) => {
        if (field.condition && !field.condition(data)) {
          return;
        }

        const value = data?.[field.key];

        if (field.colspan === 3) {
          totalMainRows += 1;
        } else {
          totalMainRows += 0.5;
        }

        if (field.renderType === "json-table") {
          totalSubRows += getJsonTableRows(value);
        } else if (field.renderType === "rm-approval-list") {
          totalSubRows += getRmApprovalRows(value);
        }
      });
    });

    totalMainRows = Math.ceil(totalMainRows);

    const calculatedHeight =
      baseHeight + totalMainRows * mainRowHeight + totalSubRows * subRowHeight;

    const maxHeight = Math.floor(window.innerHeight * 0.85);
    return Math.max(350, Math.min(calculatedHeight, maxHeight));
  };

  const modalHeight = calculateModalHeight();
  const contentMaxHeight = modalHeight - 180;

  const footer = (
    <div className="modal-footer flex justify-end gap-2">
      <Button onClick={onClose} label="닫기" />
    </div>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="상세 정보"
      width={1000}
      height={modalHeight}
      footer={footer}
    >
      <Form>
        <div
          className="audit-log-detail-content"
          style={{ overflowY: "auto", maxHeight: `${contentMaxHeight}px` }}
        >
          <table className="mu-formbox" style={{ width: "100%" }}>
            <colgroup>
              <col width="15%" />
              <col width="35%" />
              <col width="15%" />
              <col width="35%" />
            </colgroup>
            <tbody>{tableRows}</tbody>
          </table>
        </div>
      </Form>
    </Modal>
  );
};

export default AuditLogDetailModal;
