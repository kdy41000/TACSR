// import React from "react";
import {
  Button,
  Checkbox,
  DatePicker,
  DateRangePicker,
  Form,
  Input,
  Radio,
  Selectbox,
  FilterSelectbox,
  Textarea,
  SearchWrapper,
  SplitPane,
} from "../components/ui";
import { useModal } from "../hooks/modal";
import { Modal } from "../components/modal";
import { TreeView } from "../components/tree-view";
import { DataGridColDef, TreeNode } from "../types";
import { DataGrid, EditableSelectbox } from "../components/data-grid";
import { useGridData } from "../hooks/data-grid";
import React, { useEffect, useMemo, useState } from "react";


const SampleGuide: React.FC = () => {
  const modalDefault = useModal();
  const modalForm = useModal();
  const modalCode = useModal();
  const modalGrid = useModal();
  const modalTreeGrid = useModal();
  const { alert, confirm, confirmDelete, confirmPassword } = useModal();
  const [searchValue, setSearchValue] = useState<string>("");
  const [appliedSearch, setAppliedSearch] = useState<string>("");
  const [expandedKeys, setExpandedKeys] = useState<React.Key[]>([]);

  const treeData: TreeNode[] = [
    {
      key: "0",
      title: "전체",
      className: "rc-tree-node-root",
      children: [
        {
          key: "0-0",
          title: "parent 1",
          className: "rc-tree-node-depth1",
          children: [
            {
              key: "0-0-0",
              title: "parent 1-1",
              className: "rc-tree-node-depth2",
              children: [
                {
                  key: "0-0-0-0",
                  title: "parent 1-1-0",
                  className: "rc-tree-node-depth3",
                },
              ],
            },
            {
              key: "0-0-1",
              title: "parent 1-2",
              className: "rc-tree-node-depth2",
              children: [
                {
                  key: "0-0-1-0",
                  title: "parent 1-2-0",
                  className: "rc-tree-node-depth3",
                  disableCheckbox: true,
                },
                {
                  key: "0-0-1-1",
                  title: "parent 1-2-1",
                  className: "rc-tree-node-depth3",
                },
                {
                  key: "0-0-1-2",
                  title: "parent 1-2-1",
                  className: "rc-tree-node-depth3",
                },
                {
                  key: "0-0-1-3",
                  title: "parent 1-2-1",
                  className: "rc-tree-node-depth3",
                },
                {
                  key: "0-0-1-4",
                  title: "parent 1-2-1",
                  className: "rc-tree-node-depth3",
                },
                {
                  key: "0-0-1-5",
                  title: "parent 1-2-1",
                  className: "rc-tree-node-depth3",
                },
                {
                  key: "0-0-1-6",
                  title: "parent 1-2-1",
                  className: "rc-tree-node-depth3",
                },
              ],
            },
          ],
        },
        {
          key: "0-1",
          title: "parent 2",
          className: "rc-tree-node-depth1",
          children: [
            {
              key: "0-1-0",
              title: "parent 2-1",
              className: "rc-tree-node-depth2",
              children: [{ key: "0-0-0-0", title: "parent 1-1-0" }],
            },
            {
              key: "0-1-1",
              title: "parent 2-2",
              className: "rc-tree-node-depth2",
              children: [
                {
                  key: "0-1-1-0",
                  title: "parent 2-2-0",
                  className: "rc-tree-node-depth3",
                },
                {
                  key: "0-1-1-1",
                  title: "parent 2-2-1",
                  className: "rc-tree-node-depth3",
                },
                {
                  key: "0-1-1-2",
                  title: "parent 2-2-1",
                  className: "rc-tree-node-depth3",
                },
                {
                  key: "0-1-1-3",
                  title: "parent 2-2-1",
                  className: "rc-tree-node-depth3",
                },
                {
                  key: "0-1-1-4",
                  title: "parent 2-2-1",
                  className: "rc-tree-node-depth3",
                },
                {
                  key: "0-1-1-5",
                  title: "parent 2-2-1",
                  className: "rc-tree-node-depth3",
                },
                {
                  key: "0-1-1-6",
                  title: "parent 2-2-1",
                  className: "rc-tree-node-depth3",
                },
              ],
            },
          ],
        },
      ],
    },
  ];

  useEffect(() => {
    const keys = getAllKeys(rowData);
    setExpandedKeys(keys);
  }, []);

  const getAllKeys = (nodes: any[]): string[] => {
    let keys: string[] = [];
    nodes.forEach((node) => {
      keys.push(node.key);
      if (node.children) {
        keys = keys.concat(getAllKeys(node.children));
      }
    });
    return keys;
  };

  const onFilterTreeData = () => {
    setAppliedSearch(searchValue);

    const getExpandedKeys = (nodes: any[], keyword: string): string[] => {
      let keys: string[] = [];
      nodes.forEach((node) => {
        if (
          typeof node.title === "string" &&
          node.title.toLowerCase().includes(keyword.toLowerCase())
        ) {
          keys.push(node.key);
        }
        if (node.children) {
          keys = keys.concat(getExpandedKeys(node.children, keyword));
        }
      });
      return keys;
    };

    setExpandedKeys(getExpandedKeys(rowData, appliedSearch));
  };

  const onNodeClick = (node: TreeNode) => {
    console.log("node=>", node);

    const gridData = {
      deviceId: node.key,
      deviceName: node.title,
    };

    const isDuplicate = rowData.some(
      (row) => row.deviceId === gridData.deviceId
    );

    if (!isDuplicate) {
      setRowData([...rowData, gridData]);
      setTotalCount(totalCount + 1);
    }
  };
  //

  const {
    isLoading,
    resetGrid,
    rowData,
    setRowData,
    totalCount,
    setTotalCount,
    selectedRows,
    setSelectedRows,
    handleSelectionChange,
  } = useGridData({
    initialPagination: null,
  });

  const columnDefs: DataGridColDef[] = useMemo(
    () => [
      {
        headerName: "",
        checkboxSelection: true,
        headerCheckboxSelection: true,
        width: 50,
      },
      { headerName: "장비ID", field: "deviceId" },
      { headerName: "장비명", field: "deviceName" },
    ],
    []
  );

  const onDeleteGridData = () => {
    if (selectedRows.length === 0) return;

    const newData = rowData.filter(
      (row) =>
        !selectedRows.some((checked) => checked.deviceId === row.deviceId)
    );

    setRowData(newData);
    setTotalCount(newData.length);
    setSelectedRows([]);
  };
  //

  return (
    <>
      <div className="guide-container">
        <div className="guide-area">
          <h2>Form</h2>

          <h3>
            input type="text" 기본/비활성/읽기전용{" "}
            <span className="color-warning">[ mu-input ]</span>
          </h3>
          <Form>
            <table className="mu-formbox">
              <tbody>
                <tr>
                  <th>mu-input</th>
                  <td>
                    <Input type="text" placeholder="placeholder" />
                  </td>
                  <td>
                    <Input
                      type="text"
                      placeholder="placeholder"
                      value={"Input Text"}
                    />
                  </td>
                  <td>
                    <Input
                      type="text"
                      placeholder="placeholder"
                      value={"disabled"}
                      disabled
                    />
                  </td>
                  <td>
                    <Input
                      type="text"
                      placeholder="placeholder"
                      value={"readOnly"}
                      readOnly
                    />
                  </td>
                </tr>
                <tr>
                  <th>Label + mu-input</th>
                  <td colSpan={4}>
                    <Input
                      type="text"
                      placeholder="placeholder"
                      label="Label"
                      labelClass="mu-search-label"
                      className="mu-search-item"
                    />
                  </td>
                </tr>
                <tr>
                  <th>Label + mu-input + Tooltip</th>
                  <td colSpan={4}>
                    <Input
                      type="text"
                      placeholder="placeholder"
                      label="Label"
                      labelClass="mu-search-label"
                      className="mu-search-item"
                      tooltip={["tooltip1", "tooltip2"]}
                    />
                  </td>
                </tr>
              </tbody>
            </table>
          </Form>

          <h3>
            Textarea 멀티라인 텍스트 입력창{" "}
            <span className="color-warning">[ mu-area ]</span>
          </h3>
          <Form>
            <table className="mu-formbox">
              <tbody>
                <tr>
                  <th>mu-area</th>
                  <td>
                    <Textarea placeholder="내용을 입력하세요" rows={5} />
                  </td>
                </tr>
                <tr>
                  <th>mu-area : disabled</th>
                  <td>
                    <Textarea
                      placeholder="내용을 입력하세요"
                      rows={5}
                      disabled
                    />
                  </td>
                </tr>
              </tbody>
            </table>
          </Form>

          <h3>
            기본 checkbox{" "}
            <span className="color-warning">[ React-Checkbox ]</span>
          </h3>
          <Form>
            <table className="mu-formbox">
              <tbody>
                <tr>
                  <th>React-Checkbox</th>
                  <td>
                    <div className="mu-item-group">
                      <Checkbox label={"체크박스"} />
                      <Checkbox label={"checked"} checked />
                      <Checkbox label={"disabled"} disabled />
                      <Checkbox label={"checked + disabled"} checked disabled />
                      <Checkbox label="" />
                      <span>← 내용없이 단독으로 사용할 경우</span>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </Form>

          <h3>
            기본 RadioButton{" "}
            <span className="color-warning">[ React-Radio ]</span>
          </h3>
          <Form>
            <table className="mu-formbox">
              <tbody>
                <tr>
                  <th>React-Radio</th>
                  <td>
                    <div className="mu-item-group">
                      <Radio label={"라디오버튼"} name={"radio-button"} />
                      <Radio label={"checked"} name={"radio-button"} checked />
                      <Radio
                        label={"disabled"}
                        name={"radio-button"}
                        disabled
                      />
                      <Radio
                        label={"checked + disabled"}
                        name={"radio-button"}
                        checked
                        disabled
                      />
                      <Radio label="" name={"radio-button2"} />
                      <span>← 내용없이 단독으로 사용할 경우</span>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </Form>

          <h3>
            스위치 RadioButton{" "}
            <span className="color-warning">[ React-RadioButton ]</span>
          </h3>
          <Form>
            <table className="mu-formbox">
              <tbody>
                <tr>
                  <th>React-RadioButton</th>
                  <td>
                    <div className="mu-search-item">
                      <Radio
                        label={"최근 1일"}
                        name={"switch-radio"}
                        variant="button"
                        checked
                      />
                      <Radio
                        label={"최근 3일"}
                        name={"switch-radio"}
                        variant="button"
                      />
                      <Radio
                        label={"최근 1주일"}
                        name={"switch-radio"}
                        variant="button"
                      />
                      <Radio
                        label={"직접입력"}
                        name={"switch-radio"}
                        variant="button"
                      />
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </Form>

          <h3>
            기본 selectbox / list형 selectbox{" "}
            <span className="color-warning">[ mu-selectbox ]</span>
          </h3>
          <Form>
            <table className="mu-formbox">
              <tbody>
                <tr>
                  <th>mu-selectbox</th>
                  <td>
                    <div className="mu-selectbox">
                      <select>
                        <option>selectbox1</option>
                        <option>selectbox2</option>
                        <option>selectbox3</option>
                        <option>selectbox4</option>
                      </select>
                    </div>
                  </td>
                </tr>
                <tr>
                  <th>mu-selectbox + .mu-value</th>
                  <td>
                    <div className="mu-item-group">
                      <Selectbox
                        options={[
                          {
                            label: "Selectbox-list-1",
                            value: "Selectbox-list-1",
                          },
                          {
                            label: "Selectbox-list-2",
                            value: "Selectbox-list-2",
                          },
                        ]}
                      />
                    </div>
                  </td>
                </tr>
                <tr>
                  <th>mu-selectbox-up</th>
                  <td>
                    <div className="mu-item-group">
                      <Selectbox
                        className="mu-selectbox-up"
                        options={[
                          {
                            label: "Selectbox-up-list-1",
                            value: "Selectbox-up-list-1",
                          },
                          {
                            label: "Selectbox-up-list-2",
                            value: "Selectbox-up-list-2",
                          },
                        ]}
                      />
                    </div>
                  </td>
                </tr>
                <tr>
                  <th>Label + selectbox</th>
                  <td>
                    <Selectbox
                      label={"Label Selectbox"}
                      labelClass="mu-search-label"
                      className="mu-search-item"
                      options={[
                        { label: "sample-1", value: "sample-1" },
                        { label: "sample-2", value: "sample-2" },
                      ]}
                    />
                  </td>
                </tr>
                <tr>
                  <th>Label + Search + selectbox</th>
                  <td>
                    <FilterSelectbox
                      label={"Selectbox(Search)"}
                      labelClass="mu-search-label"
                      className="mu-search-item"
                      tooltip={"tooltip contents"}
                      options={[
                        { label: "sample-1", value: "sample-1" },
                        { label: "sample-2", value: "sample-2" },
                        { label: "sample-3", value: "sample-3" },
                        { label: "sample-4", value: "sample-4" },
                        { label: "sample-5", value: "sample-5" },
                        { label: "sample-6", value: "sample-6" },
                        { label: "sample-7", value: "sample-7" },
                      ]}
                    />
                  </td>
                </tr>
              </tbody>
            </table>
          </Form>

          <h3>
            달력 기본형 / 기간형{" "}
            <span className="color-warning">[ react-datepicker ]</span>
          </h3>
          <Form>
            <table className="mu-formbox">
              <tbody>
                <tr>
                  <th>Label + DatePicker</th>
                  <td>
                    <DatePicker
                      label={"Date"}
                      timeUnits={["hour", "minute", "second"]}
                    />
                  </td>
                </tr>
                <tr>
                  <th>DateRangePicker</th>
                  <td>
                    <div className="mu-search-row">
                      <DateRangePicker
                        label={"Date-Range"}
                        labelClass="mu-search-label"
                      />
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </Form>
        </div>

        <div className="guide-area">
          <h2>Button</h2>

          <h3>
            컨텐츠 기본 버튼 <span className="color-warning">[ mu-btn ]</span>
          </h3>
          <Form>
            <table className="mu-formbox">
              <tbody>
                <tr>
                  <th>기본형</th>
                  <td>
                    <div className="mu-item-group">
                      <Button label={"기본"} />
                      <Button label={"Primary"} variant={"primary"} />
                      <Button label={"Secondary"} variant={"secondary"} />
                      <Button label={"negative"} className="mu-btn-negative" />
                      <Button label={"disabled"} disabled />
                    </div>
                  </td>
                </tr>
                <tr>
                  <th>Outline (그리드, 폼박스 내부)</th>
                  <td>
                    <div className="mu-item-group">
                      <Button label={"보기"} className="mu-btn-outline" />
                      <Button label={"초기화"} className="mu-btn-outline mu-btn-negative" />
                    </div>
                  </td>
                </tr>
                <tr>
                  <th>아이콘 + 텍스트</th>
                  <td>
                    <div className="mu-item-group">
                      <Button
                        label={"조회"}
                        variant={"primary"}
                        icon={"search"}
                        iconPosition={"left"}
                      />
                      <Button
                        label={"장비선택"}
                        variant={"primary"}
                        icon={"check"}
                        iconPosition={"left"}
                      />
                      <Button
                        label={"Excel 저장"}
                        variant={"secondary"}
                        icon={"down"}
                        iconPosition={"left"}
                      />
                      <Button
                        label={"시작"}
                        variant={"secondary"}
                        icon={"play"}
                        iconPosition={"left"}
                      />
                      <Button
                        label={"중지"}
                        icon={"pause"}
                        iconPosition={"left"}
                        className="mu-btn-negative"
                      />
                      <Button
                        label={"RM 재승인"}
                        icon={"double-check"}
                        iconPosition={"left"}
                        className="mu-btn-negative"
                      />
                      <Button
                        label={"초기화"}
                        icon={"reset"}
                        iconPosition={"left"}
                        className="mu-btn-negative"
                      />
                      <Button
                        label={"선택삭제"}
                        icon={"delete"}
                        iconPosition={"left"}
                        className="mu-btn-negative"
                      />
                      <Button
                        label={"등록"}
                        icon={"plus"}
                        iconPosition={"left"}
                      />
                      <Button
                        label={"수정"}
                        icon={"modify"}
                        iconPosition={"left"}
                      />
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </Form>
        </div>

        <div className="guide-area">
          <h2>Icon</h2>

          <h3>
            아이콘{" "}
            <span className="color-warning">[ i.mu-icon-svg + (name) ]</span>
            <br />
            신규 svg 아이콘의 경우 mask로 컬러 설정 적용 (background-color :
            아이콘 컬러)
          </h3>
          <Form>
            <table className="mu-formbox guide-area-icons">
              <tbody>
                <tr>
                  <th>툴팁 (tooltip)</th>
                  <td>
                    <i className="mu-icon-svg tooltip"></i>
                  </td>
                  <th>시작 (play)</th>
                  <td>
                    <i className="mu-icon-svg play"></i>
                  </td>
                  <th>중지 (pause)</th>
                  <td>
                    <i className="mu-icon-svg pause"></i>
                  </td>
                  <th>필터 (sort-filter)</th>
                  <td>
                    <i className="mu-icon-svg sort-filter"></i>
                  </td>
                </tr>
                <tr>
                  <th>체크 (check)</th>
                  <td>
                    <i className="mu-icon-svg check"></i>
                  </td>
                  <th>더블 체크 (double-check)</th>
                  <td>
                    <i className="mu-icon-svg double-check"></i>
                  </td>
                  <th>돋보기 (search)</th>
                  <td>
                    <i className="mu-icon-svg search"></i>
                  </td>
                  <th>추가/등록 (plus)</th>
                  <td>
                    <i className="mu-icon-svg plus"></i>
                  </td>
                </tr>
                <tr>
                  <th>수정 (modify)</th>
                  <td>
                    <i className="mu-icon-svg modify"></i>
                  </td>
                  <th>삭제 (delete)</th>
                  <td>
                    <i className="mu-icon-svg delete"></i>
                  </td>
                  <th>돋보기 (search)</th>
                  <td>
                    <i className="mu-icon-svg search"></i>
                  </td>
                  <th>추가/등록 (plus)</th>
                  <td>
                    <i className="mu-icon-svg plus"></i>
                  </td>
                </tr>
              </tbody>
            </table>
          </Form>
        </div>

        <div className="guide-area">
          <h2>Search</h2>

          <h3>
            Search{" "}
            <span className="color-warning">
              [ mu-search-group / mu-search-btn ]
            </span>
          </h3>
          <div>
            <SearchWrapper>
              <div className="mu-search-group">
                <div className="mu-search-row">
                  <DateRangePicker
                    label={"TANGO 승인시간"}
                    labelClass="mu-search-label"
                  />
                </div>
              </div>
            </SearchWrapper>
          </div>

          <div>
            <SearchWrapper>
              <div className="mu-search-group">
                <div className="mu-search-row">
                  <div className="mu-search-set">
                    <Selectbox
                      label={"기간"}
                      labelClass="mu-search-label w90"
                      className="mu-search-item"
                      tooltip={["TANGO 승인시간: 작업등록 후 TANGO 승인시간", "종료시간: 포함안됨"]}
                      options={[
                        { label: "TACS 수집시간", value: "time1" },
                        { label: "작업 시작시간", value: "time2" },
                      ]}
                    />
                    <DateRangePicker />
                  </div>
                </div>
                <div className="mu-search-row">
                  <Selectbox
                    label={"EMS 전송상태"}
                    labelClass="mu-search-label w90"
                    className="mu-search-item"
                    options={[
                      { label: "전체", value: "EMS1" },
                      { label: "전송성공", value: "EMS2" },
                      { label: "전송실패", value: "EMS3" },
                    ]}
                  />
                  <Selectbox
                    label={"도메인"}
                    labelClass="mu-search-label"
                    className="mu-search-item"
                    options={[
                      { label: "전체", value: "domain1" },
                      { label: "전송성공", value: "domain2" },
                      { label: "전송실패", value: "domain3" },
                    ]}
                  />
                  <Input
                    type="text"
                    placeholder="입력해주세요."
                    label="작업번호"
                    labelClass="mu-search-label"
                    className="mu-search-item"
                  />
                  <Input
                    type="text"
                    placeholder="입력해주세요."
                    label="작업명"
                    labelClass="mu-search-label"
                    className="mu-search-item"
                  />
                </div>
              </div>
              <div className="mu-search-btn">
                <Button
                  label={"조회"}
                  variant={"primary"}
                  icon={"search"}
                  iconPosition={"left"}
                />
                <Button
                  label={"Excel 저장"}
                  variant={"secondary"}
                  icon={"down"}
                  iconPosition={"left"}
                />
              </div>
            </SearchWrapper>
          </div>

          <div>
            <SearchWrapper>
              <div className="mu-search-group">
                <div className="mu-search-row">
                  <div className="mu-search-set">
                    <Input
                      type="text"
                      placeholder="입력해주세요."
                      label="장비군"
                      labelClass="mu-search-label"
                      className="mu-search-item"
                    />
                    <Button
                      label={"장비선택"}
                      variant={"primary"}
                      icon={"check"}
                      iconPosition={"left"}
                    />
                  </div>
                  <Input
                    type="text"
                    placeholder="입력해주세요."
                    label="장비명"
                    labelClass="mu-search-label"
                    className="mu-search-item"
                  />
                  <Input
                    type="text"
                    placeholder="입력해주세요."
                    label="사용자"
                    labelClass="mu-search-label"
                    className="mu-search-item"
                  />
                </div>
                <div className="mu-search-row">
                  <div className="mu-search-item">
                    <span className="mu-search-label">자동갱신</span>
                    <Checkbox label={"10초"} />
                    <Checkbox label={"20초"} />
                    <Checkbox label={"30초"} />
                    <Checkbox label={"60초"} />
                  </div>
                  <div className="mu-search-item">
                    <span className="mu-search-label">조회조건</span>
                    <Checkbox label={"시간 조회"} />
                    <Checkbox label={"건수 조회"} />
                  </div>
                  <Selectbox
                    label={"시간"}
                    labelClass="mu-search-label"
                    className="mu-search-item"
                    options={[
                      { label: "5분", value: "time1" },
                      { label: "10분", value: "time2" },
                      { label: "15분", value: "time3" },
                    ]}
                  />
                </div>
              </div>
              <div className="mu-search-btn">
                <Button
                  label={"조회"}
                  variant={"primary"}
                  icon={"search"}
                  iconPosition={"left"}
                />
                <Button
                  label={"시작"}
                  variant={"secondary"}
                  icon={"play"}
                  iconPosition={"left"}
                />
                <Button
                  label={"중지"}
                  icon={"pause"}
                  iconPosition={"left"}
                  className="mu-btn-negative"
                />
              </div>
            </SearchWrapper>
          </div>

          <div>
            <SearchWrapper>
              <div className="mu-search-group">
                <div className="mu-search-row">
                  <Selectbox
                    label={"국사"}
                    labelClass="mu-search-label"
                    className="mu-search-item"
                    options={[
                      { label: "수내", value: "place1" },
                      { label: "성수", value: "place2" },
                      { label: "대전", value: "place3" },
                    ]}
                  />
                  <div className="mu-search-set">
                    <Input
                      type="text"
                      placeholder="입력해주세요."
                      label="장비군"
                      labelClass="mu-search-label"
                      className="mu-search-item"
                    />
                    <Button
                      label={"장비선택"}
                      variant={"primary"}
                      icon={"check"}
                      iconPosition={"left"}
                    />
                  </div>
                  <Input
                    type="text"
                    placeholder="입력해주세요."
                    label="장비명/장비IP"
                    labelClass="mu-search-label"
                    className="mu-search-item"
                  />
                  <Selectbox
                    label={"연동상태"}
                    labelClass="mu-search-label"
                    className="mu-search-item"
                    options={[
                      { label: "전체", value: "status1" },
                      { label: "Y", value: "status2" },
                      { label: "N", value: "status3" },
                    ]}
                  />
                </div>
              </div>
              <div className="mu-search-btn">
                <Button label={"등록"} icon={"plus"} iconPosition={"left"} />
              </div>
              <div className="mu-search-btn">
                <Button
                  label={"조회"}
                  variant={"primary"}
                  icon={"search"}
                  iconPosition={"left"}
                />
                <Button
                  label={"Excel 저장"}
                  variant={"secondary"}
                  icon={"down"}
                  iconPosition={"left"}
                />
              </div>
            </SearchWrapper>
          </div>

          <div>
            <SearchWrapper>
              <div className="mu-search-group">
                <div className="mu-search-row">
                  <Selectbox
                    label={"코드그룹"}
                    labelClass="mu-search-label"
                    className="mu-search-item"
                    options={[
                      { label: "전체", value: "group1" },
                      { label: "VENDOR", value: "group2" },
                    ]}
                  />
                  <Input
                    type="text"
                    placeholder="입력해주세요."
                    label="코드ID"
                    labelClass="mu-search-label"
                    className="mu-search-item"
                  />
                  <Input
                    type="text"
                    placeholder="입력해주세요."
                    label="코드명"
                    labelClass="mu-search-label"
                    className="mu-search-item"
                  />
                </div>
              </div>
              <div className="mu-search-btn">
                <Button label={"등록"} icon={"plus"} iconPosition={"left"} />
                <Button label={"수정"} icon={"modify"} iconPosition={"left"} />
              </div>
              <div className="mu-search-btn">
                <Button
                  label={"조회"}
                  variant={"primary"}
                  icon={"search"}
                  iconPosition={"left"}
                />
              </div>
            </SearchWrapper>
          </div>

          <div>
            <SearchWrapper>
              <div className="mu-search-group">
                <div className="mu-search-row">
                  <Selectbox
                    label={"코드그룹"}
                    labelClass="mu-search-label"
                    className="mu-search-item"
                    options={[
                      { label: "전체", value: "group1" },
                      { label: "VENDOR", value: "group2" },
                    ]}
                  />
                  <Input
                    type="text"
                    placeholder="입력해주세요."
                    label="코드ID"
                    labelClass="mu-search-label"
                    className="mu-search-item"
                  />
                  <Input
                    type="text"
                    placeholder="입력해주세요."
                    label="코드명"
                    labelClass="mu-search-label"
                    className="mu-search-item"
                  />
                  <div className="mu-search-item">
                    <Checkbox label={"사용자"} checked />
                    <Checkbox label={"메뉴"} checked />
                    <Checkbox label={"IP"} checked />
                  </div>
                </div>
              </div>
              <div className="mu-search-btn">
                <Button label={"수정"} icon={"modify"} iconPosition={"left"} />
              </div>
              <div className="mu-search-btn">
                <Button
                  label={"조회"}
                  variant={"primary"}
                  icon={"search"}
                  iconPosition={"left"}
                />
              </div>
            </SearchWrapper>
          </div>

          <div>
            <SearchWrapper>
              <div className="mu-search-group">
                <div className="mu-search-row">
                  <Selectbox
                    labelClass="mu-search-label"
                    label={"벤더"}
                    optionAll
                    options={[
                      { label: "전체", value: "group1" },
                      { label: "VENDOR", value: "group2" },
                    ]}
                  />

                  <FilterSelectbox
                    labelClass="mu-search-label"
                    label={"장비군"}
                    options={[
                      { label: "전체", value: "group1" },
                      { label: "VENDOR", value: "group2" },
                    ]}
                  />
                  <Input
                    label={"장비명 / 장비 IP"}
                    labelClass="mu-search-label"
                    className="mu-search-item"
                    placeholder="입력해주세요."
                    type={"text"}
                  />
                </div>
              </div>
              <div className="mu-search-btn">
                <div className="mu-search-row">
                  <Button
                    label={"조회"}
                    variant={"primary"}
                    className="w110"
                    icon={"search"}
                  />
                </div>
              </div>
            </SearchWrapper>
            <SearchWrapper>
              <div className="mu-search-group">
                <div className="mu-search-row">
                  <DateRangePicker
                    label={"*기간"}
                    labelClass="mu-search-label color-primary"
                    tooltip={"종료시간: 포함안됨"}
                  />
                  <Selectbox
                    labelClass="mu-search-label"
                    label={"RM 구분"}
                    options={[
                      { label: "전체", value: "group1" },
                      { label: "VENDOR", value: "group2" },
                    ]}
                  />
                  <Input
                    label={"작업자 ID"}
                    labelClass="mu-search-label"
                    className="mu-search-item w150"
                    placeholder="입력해주세요."
                    type={"text"}
                  />
                </div>
              </div>
              <div className="mu-search-btn">
                <Button
                  label={"RM 승인"}
                  className="mu-btn-negative w110"
                  icon={"check"}
                  iconPosition={"left"}
                />
              </div>
            </SearchWrapper>
          </div>
        </div>

        <div className="guide-area">
          <h2>Alert / Modal</h2>

          <h3>
            Alert / Confirm <span className="color-warning">[ mu-dialog ]</span>
          </h3>
          <Form>
            <table className="mu-formbox">
              <tbody>
                <tr>
                  <th>Alert - 기본</th>
                  <td>
                    <div className="mu-item-group">
                      <Button
                        label={"Alert 열기"}
                        onClick={() => alert("저장되었습니다.")}
                      />
                    </div>
                  </td>
                </tr>
                <tr>
                  <th>Confirm - 기본</th>
                  <td>
                    <div className="mu-item-group">
                      <Button
                        label={"Confirm 열기"}
                        onClick={async () => {
                          const ok = await confirm("진행하시겠습니까?");
                          console.log("ok:", ok);
                        }}
                      />
                    </div>
                  </td>
                </tr>
                <tr>
                  <th>Confirm - 삭제</th>
                  <td>
                    <div className="mu-item-group">
                      <Button
                        label={"Confirm - 삭제 열기"}
                        onClick={async () => {
                          const str = "Confirm TEXT Confirm TEXT";
                          const ok = await confirmDelete(str);
                          console.log("ok:", ok);
                        }}
                      />
                    </div>
                  </td>
                </tr>
                <tr>
                  <th>Confirm - Password</th>
                  <td>
                    <div className="mu-item-group">
                      <Button
                        label={"Confirm - Password 열기"}
                        onClick={async () => {
                          const ok = await confirmPassword();
                          console.log("ok:", ok);
                        }}
                      />
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </Form>

          <h3>
            Modal <span className="color-warning">[ mu-dialog ]</span>
          </h3>
          <Form>
            <table className="mu-formbox">
              <tbody>
                <tr>
                  <th>Modal - 기본</th>
                  <td>
                    <div className="mu-item-group">
                      <Button
                        label={"Modal 열기"}
                        onClick={modalDefault.open}
                      />
                    </div>
                  </td>
                </tr>
                <tr>
                  <th>Modal - Form</th>
                  <td>
                    <div className="mu-item-group">
                      <Button
                        label={"Modal - Form 열기"}
                        onClick={modalForm.open}
                      />
                    </div>
                  </td>
                </tr>
                <tr>
                  <th>Modal - Code View</th>
                  <td>
                    <div className="mu-item-group">
                      <Button
                        label={"Modal - Code View 열기"}
                        onClick={modalCode.open}
                      />
                    </div>
                  </td>
                </tr>
                <tr>
                  <th>Modal - Grid</th>
                  <td>
                    <div className="mu-item-group">
                      <Button
                        label={"Modal - Grid 열기"}
                        onClick={modalGrid.open}
                      />
                    </div>
                  </td>
                </tr>
                <tr>
                  <th>Modal - Tree/Grid 분할</th>
                  <td>
                    <div className="mu-item-group">
                      <Button
                        label={"Modal - Tree/Grid 분할 열기"}
                        onClick={modalTreeGrid.open}
                      />
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </Form>

          {/* 모달 - 기본 */}
          <Modal
            isOpen={modalDefault.isOpen}
            onClose={modalDefault.close}
            zIndex={1000}
            title={"Modal - 기본"}
            footer={
              <>
                <Button label={"취소"} onClick={modalDefault.close} />
                <Button
                  label={"확인"}
                  variant={"primary"}
                  onClick={modalDefault.close}
                />
              </>
            }
          >
            <div className="mu-dialog-content">
              <p>Modal 기본형입니다.</p>
            </div>
          </Modal>

          {/* 모달 - Form */}
          <Modal
            isOpen={modalForm.isOpen}
            onClose={modalForm.close}
            zIndex={1000}
            title={"Modal - Form"}
            width={800}
            footer={
              <>
                <Button
                  label={"확인"}
                  variant={"primary"}
                  onClick={modalForm.close}
                />
              </>
            }
          >
            <div className="mu-dialog-content">
              <Form>
                <table className="mu-formbox">
                  <thead>
                    <tr>
                      <th>종료 시간 수정</th>
                      <td>
                        <div className="mu-item-group">
                          <DatePicker
                            labelClass="mu-search-label-none"
                            timeUnits={["hour", "minute"]}
                          />
                          <Button
                            label={"RM 재승인"}
                            icon={"double-check"}
                            iconPosition={"left"}
                            className="mu-btn-negative"
                          />
                          <Button label={"RM 종료"} />
                        </div>
                      </td>
                    </tr>
                    <tr>
                      <th>RM 승인 시간</th>
                      <td>
                        <span>2025-10-27 10:14</span>
                      </td>
                    </tr>
                    <tr>
                      <th>RM ID</th>
                      <td>
                        <span>RM010</span>
                      </td>
                    </tr>
                    <tr>
                      <th>RM 승인 구분</th>
                      <td>
                        <span>장비+작업자 지정</span>
                      </td>
                    </tr>
                    <tr>
                      <th>RM 승인 ID</th>
                      <td>
                        <span>RMAPR10</span>
                      </td>
                    </tr>
                    <tr>
                      <th>RM 기간</th>
                      <td>
                        <span>2025-10-27 10:15 ~ 2025-10-27 10:16</span>
                      </td>
                    </tr>
                    <tr>
                      <th>RM 작업자 ID</th>
                      <td>
                        <span>RMOPR10</span>
                      </td>
                    </tr>
                    <tr>
                      <th>RM 승인 장비</th>
                      <td>
                        <Button
                          label={"보기"}
                          className="mu-btn-outline"
                          onClick={modalCode.open}
                        />
                      </td>
                    </tr>
                    <tr>
                      <th>종료 시간 수정</th>
                      <td>
                        <div className="mu-item-group">
                          <DatePicker
                            labelClass="mu-search-label-none"
                            timeUnits={["hour", "minute"]}
                          />
                          <Button
                            label={"RM 재승인"}
                            icon={"double-check"}
                            iconPosition={"left"}
                            className="mu-btn-negative"
                          />
                          <Button label={"RM 종료"} />
                        </div>
                      </td>
                    </tr>
                    <tr>
                      <th>RM 승인 시간</th>
                      <td>
                        <span>2025-10-27 10:14</span>
                      </td>
                    </tr>
                    <tr>
                      <th>RM ID</th>
                      <td>
                        <span>RM010</span>
                      </td>
                    </tr>
                    <tr>
                      <th>RM 승인 구분</th>
                      <td>
                        <span>장비+작업자 지정</span>
                      </td>
                    </tr>
                    <tr>
                      <th>RM 승인 ID</th>
                      <td>
                        <span>RMAPR10</span>
                      </td>
                    </tr>
                    <tr>
                      <th>RM 기간</th>
                      <td>
                        <span>2025-10-27 10:15 ~ 2025-10-27 10:16</span>
                      </td>
                    </tr>
                    <tr>
                      <th>RM 작업자 ID</th>
                      <td>
                        <span>RMOPR10</span>
                      </td>
                    </tr>
                    <tr>
                      <th>RM 승인 장비</th>
                      <td>
                        <Button
                          label={"보기"}
                          className="mu-btn-outline"
                          onClick={modalCode.open}
                        />
                      </td>
                    </tr>
                    <tr>
                      <th>종료 시간 수정</th>
                      <td>
                        <div className="mu-item-group">
                          <DatePicker
                            labelClass="mu-search-label-none"
                            timeUnits={["hour", "minute"]}
                          />
                          <Button
                            label={"RM 재승인"}
                            icon={"double-check"}
                            iconPosition={"left"}
                            className="mu-btn-negative"
                          />
                          <Button label={"RM 종료"} />
                        </div>
                      </td>
                    </tr>
                    <tr>
                      <th>RM 승인 시간</th>
                      <td>
                        <span>2025-10-27 10:14</span>
                      </td>
                    </tr>
                    <tr>
                      <th>RM ID</th>
                      <td>
                        <span>RM010</span>
                      </td>
                    </tr>
                    <tr>
                      <th>RM 승인 구분</th>
                      <td>
                        <span>장비+작업자 지정</span>
                      </td>
                    </tr>
                    <tr>
                      <th>RM 승인 ID</th>
                      <td>
                        <span>RMAPR10</span>
                      </td>
                    </tr>
                    <tr>
                      <th>RM 기간</th>
                      <td>
                        <span>2025-10-27 10:15 ~ 2025-10-27 10:16</span>
                      </td>
                    </tr>
                    <tr>
                      <th>RM 작업자 ID</th>
                      <td>
                        <span>RMOPR10</span>
                      </td>
                    </tr>
                    <tr>
                      <th>RM 승인 장비</th>
                      <td>
                        <Button
                          label={"보기"}
                          className="mu-btn-outline"
                          onClick={modalCode.open}
                        />
                      </td>
                    </tr>
                  </thead>
                </table>
              </Form>
            </div>
          </Modal>

          {/* 모달 - Code View */}
          <Modal
            isOpen={modalCode.isOpen}
            onClose={modalCode.close}
            zIndex={1001}
            title={"모달 - Code View"}
            footer={
              <>
                <Button
                  label={"확인"}
                  variant="primary"
                  onClick={modalCode.close}
                />
              </>
            }
          >
            <div className="mu-dialog-content">
              <div className="code-area">
                {/* 코드 예시 */}
                <code className="json-view json-view_atom code-content">
                  <span>[</span>
                  <span className="jv-size-chevron">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="16"
                      height="16"
                      fill="none"
                      viewBox="0 0 16 16"
                      className="jv-chevron"
                    >
                      <path
                        fill="currentColor"
                        d="M12.473 5.806a.666.666 0 0 0-.946 0L8.473 8.86a.667.667 0 0 1-.946 0L4.473 5.806a.667.667 0 1 0-.946.94l3.06 3.06a2 2 0 0 0 2.826 0l3.06-3.06a.667.667 0 0 0 0-.94Z"
                      ></path>
                    </svg>
                  </span>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    fill="none"
                    viewBox="0 0 24 24"
                    className="json-view--copy"
                  >
                    <path
                      fill="currentColor"
                      d="M17.542 2.5h-4.75a3.963 3.963 0 0 0-3.959 3.958v4.75a3.963 3.963 0 0 0 3.959 3.959h4.75a3.963 3.963 0 0 0 3.958-3.959v-4.75A3.963 3.963 0 0 0 17.542 2.5Zm2.375 8.708a2.378 2.378 0 0 1-2.375 2.375h-4.75a2.378 2.378 0 0 1-2.375-2.375v-4.75a2.378 2.378 0 0 1 2.375-2.375h4.75a2.378 2.378 0 0 1 2.375 2.375v4.75Zm-4.75 6.334a3.963 3.963 0 0 1-3.959 3.958h-4.75A3.963 3.963 0 0 1 2.5 17.542v-4.75a3.963 3.963 0 0 1 3.958-3.959.791.791 0 1 1 0 1.584 2.378 2.378 0 0 0-2.375 2.375v4.75a2.378 2.378 0 0 0 2.375 2.375h4.75a2.378 2.378 0 0 0 2.375-2.375.792.792 0 1 1 1.584 0Z"
                    ></path>
                  </svg>
                  <div className="jv-indent">
                    <div className="json-view--pair">
                      <span className="json-view--index">0</span>:<span></span>
                      <span className="jv-size-chevron">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="16"
                          height="16"
                          fill="none"
                          viewBox="0 0 16 16"
                          className="jv-chevron"
                        >
                          <path
                            fill="currentColor"
                            d="M12.473 5.806a.666.666 0 0 0-.946 0L8.473 8.86a.667.667 0 0 1-.946 0L4.473 5.806a.667.667 0 1 0-.946.94l3.06 3.06a2 2 0 0 0 2.826 0l3.06-3.06a.667.667 0 0 0 0-.94Z"
                          ></path>
                        </svg>
                      </span>
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="24"
                        height="24"
                        fill="none"
                        viewBox="0 0 24 24"
                        className="json-view--copy"
                      >
                        <path
                          fill="currentColor"
                          d="M17.542 2.5h-4.75a3.963 3.963 0 0 0-3.959 3.958v4.75a3.963 3.963 0 0 0 3.959 3.959h4.75a3.963 3.963 0 0 0 3.958-3.959v-4.75A3.963 3.963 0 0 0 17.542 2.5Zm2.375 8.708a2.378 2.378 0 0 1-2.375 2.375h-4.75a2.378 2.378 0 0 1-2.375-2.375v-4.75a2.378 2.378 0 0 1 2.375-2.375h4.75a2.378 2.378 0 0 1 2.375 2.375v4.75Zm-4.75 6.334a3.963 3.963 0 0 1-3.959 3.958h-4.75A3.963 3.963 0 0 1 2.5 17.542v-4.75a3.963 3.963 0 0 1 3.958-3.959.791.791 0 1 1 0 1.584 2.378 2.378 0 0 0-2.375 2.375v4.75a2.378 2.378 0 0 0 2.375 2.375h4.75a2.378 2.378 0 0 0 2.375-2.375.792.792 0 1 1 1.584 0Z"
                        ></path>
                      </svg>
                      <div className="jv-indent">
                        <div className="json-view--pair">
                          <span className="json-view--property">emsNm</span>:
                          <span className="json-view--string">"EMS서버A"</span>
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="24"
                            height="24"
                            fill="none"
                            viewBox="0 0 24 24"
                            className="json-view--copy"
                          >
                            <path
                              fill="currentColor"
                              d="M17.542 2.5h-4.75a3.963 3.963 0 0 0-3.959 3.958v4.75a3.963 3.963 0 0 0 3.959 3.959h4.75a3.963 3.963 0 0 0 3.958-3.959v-4.75A3.963 3.963 0 0 0 17.542 2.5Zm2.375 8.708a2.378 2.378 0 0 1-2.375 2.375h-4.75a2.378 2.378 0 0 1-2.375-2.375v-4.75a2.378 2.378 0 0 1 2.375-2.375h4.75a2.378 2.378 0 0 1 2.375 2.375v4.75Zm-4.75 6.334a3.963 3.963 0 0 1-3.959 3.958h-4.75A3.963 3.963 0 0 1 2.5 17.542v-4.75a3.963 3.963 0 0 1 3.958-3.959.791.791 0 1 1 0 1.584 2.378 2.378 0 0 0-2.375 2.375v4.75a2.378 2.378 0 0 0 2.375 2.375h4.75a2.378 2.378 0 0 0 2.375-2.375.792.792 0 1 1 1.584 0Z"
                            ></path>
                          </svg>
                        </div>
                        <div className="json-view--pair">
                          <span className="json-view--property">emsIp</span>:
                          <span className="json-view--string">"10.0.0.1"</span>
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="24"
                            height="24"
                            fill="none"
                            viewBox="0 0 24 24"
                            className="json-view--copy"
                          >
                            <path
                              fill="currentColor"
                              d="M17.542 2.5h-4.75a3.963 3.963 0 0 0-3.959 3.958v4.75a3.963 3.963 0 0 0 3.959 3.959h4.75a3.963 3.963 0 0 0 3.958-3.959v-4.75A3.963 3.963 0 0 0 17.542 2.5Zm2.375 8.708a2.378 2.378 0 0 1-2.375 2.375h-4.75a2.378 2.378 0 0 1-2.375-2.375v-4.75a2.378 2.378 0 0 1 2.375-2.375h4.75a2.378 2.378 0 0 1 2.375 2.375v4.75Zm-4.75 6.334a3.963 3.963 0 0 1-3.959 3.958h-4.75A3.963 3.963 0 0 1 2.5 17.542v-4.75a3.963 3.963 0 0 1 3.958-3.959.791.791 0 1 1 0 1.584 2.378 2.378 0 0 0-2.375 2.375v4.75a2.378 2.378 0 0 0 2.375 2.375h4.75a2.378 2.378 0 0 0 2.375-2.375.792.792 0 1 1 1.584 0Z"
                            ></path>
                          </svg>
                        </div>
                        <div className="json-view--pair">
                          <span className="json-view--property">eqpInfo</span>:
                          <span>[</span>
                          <span className="jv-size-chevron">
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="16"
                              height="16"
                              fill="none"
                              viewBox="0 0 16 16"
                              className="jv-chevron"
                            >
                              <path
                                fill="currentColor"
                                d="M12.473 5.806a.666.666 0 0 0-.946 0L8.473 8.86a.667.667 0 0 1-.946 0L4.473 5.806a.667.667 0 1 0-.946.94l3.06 3.06a2 2 0 0 0 2.826 0l3.06-3.06a.667.667 0 0 0 0-.94Z"
                              ></path>
                            </svg>
                          </span>
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="24"
                            height="24"
                            fill="none"
                            viewBox="0 0 24 24"
                            className="json-view--copy"
                          >
                            <path
                              fill="currentColor"
                              d="M17.542 2.5h-4.75a3.963 3.963 0 0 0-3.959 3.958v4.75a3.963 3.963 0 0 0 3.959 3.959h4.75a3.963 3.963 0 0 0 3.958-3.959v-4.75A3.963 3.963 0 0 0 17.542 2.5Zm2.375 8.708a2.378 2.378 0 0 1-2.375 2.375h-4.75a2.378 2.378 0 0 1-2.375-2.375v-4.75a2.378 2.378 0 0 1 2.375-2.375h4.75a2.378 2.378 0 0 1 2.375 2.375v4.75Zm-4.75 6.334a3.963 3.963 0 0 1-3.959 3.958h-4.75A3.963 3.963 0 0 1 2.5 17.542v-4.75a3.963 3.963 0 0 1 3.958-3.959.791.791 0 1 1 0 1.584 2.378 2.378 0 0 0-2.375 2.375v4.75a2.378 2.378 0 0 0 2.375 2.375h4.75a2.378 2.378 0 0 0 2.375-2.375.792.792 0 1 1 1.584 0Z"
                            ></path>
                          </svg>
                          <div className="jv-indent">
                            <div className="json-view--pair">
                              <span className="json-view--index">0</span>:
                              <span></span>
                              <span className="jv-size-chevron">
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  width="16"
                                  height="16"
                                  fill="none"
                                  viewBox="0 0 16 16"
                                  className="jv-chevron"
                                >
                                  <path
                                    fill="currentColor"
                                    d="M12.473 5.806a.666.666 0 0 0-.946 0L8.473 8.86a.667.667 0 0 1-.946 0L4.473 5.806a.667.667 0 1 0-.946.94l3.06 3.06a2 2 0 0 0 2.826 0l3.06-3.06a.667.667 0 0 0 0-.94Z"
                                  ></path>
                                </svg>
                              </span>
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="24"
                                height="24"
                                fill="none"
                                viewBox="0 0 24 24"
                                className="json-view--copy"
                              >
                                <path
                                  fill="currentColor"
                                  d="M17.542 2.5h-4.75a3.963 3.963 0 0 0-3.959 3.958v4.75a3.963 3.963 0 0 0 3.959 3.959h4.75a3.963 3.963 0 0 0 3.958-3.959v-4.75A3.963 3.963 0 0 0 17.542 2.5Zm2.375 8.708a2.378 2.378 0 0 1-2.375 2.375h-4.75a2.378 2.378 0 0 1-2.375-2.375v-4.75a2.378 2.378 0 0 1 2.375-2.375h4.75a2.378 2.378 0 0 1 2.375 2.375v4.75Zm-4.75 6.334a3.963 3.963 0 0 1-3.959 3.958h-4.75A3.963 3.963 0 0 1 2.5 17.542v-4.75a3.963 3.963 0 0 1 3.958-3.959.791.791 0 1 1 0 1.584 2.378 2.378 0 0 0-2.375 2.375v4.75a2.378 2.378 0 0 0 2.375 2.375h4.75a2.378 2.378 0 0 0 2.375-2.375.792.792 0 1 1 1.584 0Z"
                                ></path>
                              </svg>
                              <div className="jv-indent">
                                <div className="json-view--pair">
                                  <span className="json-view--property">
                                    eqpId
                                  </span>
                                  :
                                  <span className="json-view--string">
                                    "EQP001"
                                  </span>
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    width="24"
                                    height="24"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    className="json-view--copy"
                                  >
                                    <path
                                      fill="currentColor"
                                      d="M17.542 2.5h-4.75a3.963 3.963 0 0 0-3.959 3.958v4.75a3.963 3.963 0 0 0 3.959 3.959h4.75a3.963 3.963 0 0 0 3.958-3.959v-4.75A3.963 3.963 0 0 0 17.542 2.5Zm2.375 8.708a2.378 2.378 0 0 1-2.375 2.375h-4.75a2.378 2.378 0 0 1-2.375-2.375v-4.75a2.378 2.378 0 0 1 2.375-2.375h4.75a2.378 2.378 0 0 1 2.375 2.375v4.75Zm-4.75 6.334a3.963 3.963 0 0 1-3.959 3.958h-4.75A3.963 3.963 0 0 1 2.5 17.542v-4.75a3.963 3.963 0 0 1 3.958-3.959.791.791 0 1 1 0 1.584 2.378 2.378 0 0 0-2.375 2.375v4.75a2.378 2.378 0 0 0 2.375 2.375h4.75a2.378 2.378 0 0 0 2.375-2.375.792.792 0 1 1 1.584 0Z"
                                    ></path>
                                  </svg>
                                </div>
                                <div className="json-view--pair">
                                  <span className="json-view--property">
                                    eqpIp
                                  </span>
                                  :
                                  <span className="json-view--string">
                                    "192.168.0.10"
                                  </span>
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    width="24"
                                    height="24"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    className="json-view--copy"
                                  >
                                    <path
                                      fill="currentColor"
                                      d="M17.542 2.5h-4.75a3.963 3.963 0 0 0-3.959 3.958v4.75a3.963 3.963 0 0 0 3.959 3.959h4.75a3.963 3.963 0 0 0 3.958-3.959v-4.75A3.963 3.963 0 0 0 17.542 2.5Zm2.375 8.708a2.378 2.378 0 0 1-2.375 2.375h-4.75a2.378 2.378 0 0 1-2.375-2.375v-4.75a2.378 2.378 0 0 1 2.375-2.375h4.75a2.378 2.378 0 0 1 2.375 2.375v4.75Zm-4.75 6.334a3.963 3.963 0 0 1-3.959 3.958h-4.75A3.963 3.963 0 0 1 2.5 17.542v-4.75a3.963 3.963 0 0 1 3.958-3.959.791.791 0 1 1 0 1.584 2.378 2.378 0 0 0-2.375 2.375v4.75a2.378 2.378 0 0 0 2.375 2.375h4.75a2.378 2.378 0 0 0 2.375-2.375.792.792 0 1 1 1.584 0Z"
                                    ></path>
                                  </svg>
                                </div>
                              </div>
                              <span></span>
                            </div>
                            <div className="json-view--pair">
                              <span className="json-view--index">1</span>:
                              <span></span>
                              <span className="jv-size-chevron">
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  width="16"
                                  height="16"
                                  fill="none"
                                  viewBox="0 0 16 16"
                                  className="jv-chevron"
                                >
                                  <path
                                    fill="currentColor"
                                    d="M12.473 5.806a.666.666 0 0 0-.946 0L8.473 8.86a.667.667 0 0 1-.946 0L4.473 5.806a.667.667 0 1 0-.946.94l3.06 3.06a2 2 0 0 0 2.826 0l3.06-3.06a.667.667 0 0 0 0-.94Z"
                                  ></path>
                                </svg>
                              </span>
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="24"
                                height="24"
                                fill="none"
                                viewBox="0 0 24 24"
                                className="json-view--copy"
                              >
                                <path
                                  fill="currentColor"
                                  d="M17.542 2.5h-4.75a3.963 3.963 0 0 0-3.959 3.958v4.75a3.963 3.963 0 0 0 3.959 3.959h4.75a3.963 3.963 0 0 0 3.958-3.959v-4.75A3.963 3.963 0 0 0 17.542 2.5Zm2.375 8.708a2.378 2.378 0 0 1-2.375 2.375h-4.75a2.378 2.378 0 0 1-2.375-2.375v-4.75a2.378 2.378 0 0 1 2.375-2.375h4.75a2.378 2.378 0 0 1 2.375 2.375v4.75Zm-4.75 6.334a3.963 3.963 0 0 1-3.959 3.958h-4.75A3.963 3.963 0 0 1 2.5 17.542v-4.75a3.963 3.963 0 0 1 3.958-3.959.791.791 0 1 1 0 1.584 2.378 2.378 0 0 0-2.375 2.375v4.75a2.378 2.378 0 0 0 2.375 2.375h4.75a2.378 2.378 0 0 0 2.375-2.375.792.792 0 1 1 1.584 0Z"
                                ></path>
                              </svg>
                              <div className="jv-indent">
                                <div className="json-view--pair">
                                  <span className="json-view--property">
                                    eqpId
                                  </span>
                                  :
                                  <span className="json-view--string">
                                    "EQP002"
                                  </span>
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    width="24"
                                    height="24"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    className="json-view--copy"
                                  >
                                    <path
                                      fill="currentColor"
                                      d="M17.542 2.5h-4.75a3.963 3.963 0 0 0-3.959 3.958v4.75a3.963 3.963 0 0 0 3.959 3.959h4.75a3.963 3.963 0 0 0 3.958-3.959v-4.75A3.963 3.963 0 0 0 17.542 2.5Zm2.375 8.708a2.378 2.378 0 0 1-2.375 2.375h-4.75a2.378 2.378 0 0 1-2.375-2.375v-4.75a2.378 2.378 0 0 1 2.375-2.375h4.75a2.378 2.378 0 0 1 2.375 2.375v4.75Zm-4.75 6.334a3.963 3.963 0 0 1-3.959 3.958h-4.75A3.963 3.963 0 0 1 2.5 17.542v-4.75a3.963 3.963 0 0 1 3.958-3.959.791.791 0 1 1 0 1.584 2.378 2.378 0 0 0-2.375 2.375v4.75a2.378 2.378 0 0 0 2.375 2.375h4.75a2.378 2.378 0 0 0 2.375-2.375.792.792 0 1 1 1.584 0Z"
                                    ></path>
                                  </svg>
                                </div>
                                <div className="json-view--pair">
                                  <span className="json-view--property">
                                    eqpIp
                                  </span>
                                  :
                                  <span className="json-view--string">
                                    "192.168.0.11"
                                  </span>
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    width="24"
                                    height="24"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    className="json-view--copy"
                                  >
                                    <path
                                      fill="currentColor"
                                      d="M17.542 2.5h-4.75a3.963 3.963 0 0 0-3.959 3.958v4.75a3.963 3.963 0 0 0 3.959 3.959h4.75a3.963 3.963 0 0 0 3.958-3.959v-4.75A3.963 3.963 0 0 0 17.542 2.5Zm2.375 8.708a2.378 2.378 0 0 1-2.375 2.375h-4.75a2.378 2.378 0 0 1-2.375-2.375v-4.75a2.378 2.378 0 0 1 2.375-2.375h4.75a2.378 2.378 0 0 1 2.375 2.375v4.75Zm-4.75 6.334a3.963 3.963 0 0 1-3.959 3.958h-4.75A3.963 3.963 0 0 1 2.5 17.542v-4.75a3.963 3.963 0 0 1 3.958-3.959.791.791 0 1 1 0 1.584 2.378 2.378 0 0 0-2.375 2.375v4.75a2.378 2.378 0 0 0 2.375 2.375h4.75a2.378 2.378 0 0 0 2.375-2.375.792.792 0 1 1 1.584 0Z"
                                    ></path>
                                  </svg>
                                </div>
                              </div>
                              <span></span>
                            </div>
                          </div>
                          <span>]</span>
                        </div>
                      </div>
                      <span></span>
                    </div>
                    <div className="json-view--pair">
                      <span className="json-view--index">1</span>:<span></span>
                      <span className="jv-size-chevron">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="16"
                          height="16"
                          fill="none"
                          viewBox="0 0 16 16"
                          className="jv-chevron"
                        >
                          <path
                            fill="currentColor"
                            d="M12.473 5.806a.666.666 0 0 0-.946 0L8.473 8.86a.667.667 0 0 1-.946 0L4.473 5.806a.667.667 0 1 0-.946.94l3.06 3.06a2 2 0 0 0 2.826 0l3.06-3.06a.667.667 0 0 0 0-.94Z"
                          ></path>
                        </svg>
                      </span>
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="24"
                        height="24"
                        fill="none"
                        viewBox="0 0 24 24"
                        className="json-view--copy"
                      >
                        <path
                          fill="currentColor"
                          d="M17.542 2.5h-4.75a3.963 3.963 0 0 0-3.959 3.958v4.75a3.963 3.963 0 0 0 3.959 3.959h4.75a3.963 3.963 0 0 0 3.958-3.959v-4.75A3.963 3.963 0 0 0 17.542 2.5Zm2.375 8.708a2.378 2.378 0 0 1-2.375 2.375h-4.75a2.378 2.378 0 0 1-2.375-2.375v-4.75a2.378 2.378 0 0 1 2.375-2.375h4.75a2.378 2.378 0 0 1 2.375 2.375v4.75Zm-4.75 6.334a3.963 3.963 0 0 1-3.959 3.958h-4.75A3.963 3.963 0 0 1 2.5 17.542v-4.75a3.963 3.963 0 0 1 3.958-3.959.791.791 0 1 1 0 1.584 2.378 2.378 0 0 0-2.375 2.375v4.75a2.378 2.378 0 0 0 2.375 2.375h4.75a2.378 2.378 0 0 0 2.375-2.375.792.792 0 1 1 1.584 0Z"
                        ></path>
                      </svg>
                      <div className="jv-indent">
                        <div className="json-view--pair">
                          <span className="json-view--property">emsNm</span>:
                          <span className="json-view--string">"EMS서버B"</span>
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="24"
                            height="24"
                            fill="none"
                            viewBox="0 0 24 24"
                            className="json-view--copy"
                          >
                            <path
                              fill="currentColor"
                              d="M17.542 2.5h-4.75a3.963 3.963 0 0 0-3.959 3.958v4.75a3.963 3.963 0 0 0 3.959 3.959h4.75a3.963 3.963 0 0 0 3.958-3.959v-4.75A3.963 3.963 0 0 0 17.542 2.5Zm2.375 8.708a2.378 2.378 0 0 1-2.375 2.375h-4.75a2.378 2.378 0 0 1-2.375-2.375v-4.75a2.378 2.378 0 0 1 2.375-2.375h4.75a2.378 2.378 0 0 1 2.375 2.375v4.75Zm-4.75 6.334a3.963 3.963 0 0 1-3.959 3.958h-4.75A3.963 3.963 0 0 1 2.5 17.542v-4.75a3.963 3.963 0 0 1 3.958-3.959.791.791 0 1 1 0 1.584 2.378 2.378 0 0 0-2.375 2.375v4.75a2.378 2.378 0 0 0 2.375 2.375h4.75a2.378 2.378 0 0 0 2.375-2.375.792.792 0 1 1 1.584 0Z"
                            ></path>
                          </svg>
                        </div>
                        <div className="json-view--pair">
                          <span className="json-view--property">emsIp</span>:
                          <span className="json-view--string">"10.0.0.2"</span>
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="24"
                            height="24"
                            fill="none"
                            viewBox="0 0 24 24"
                            className="json-view--copy"
                          >
                            <path
                              fill="currentColor"
                              d="M17.542 2.5h-4.75a3.963 3.963 0 0 0-3.959 3.958v4.75a3.963 3.963 0 0 0 3.959 3.959h4.75a3.963 3.963 0 0 0 3.958-3.959v-4.75A3.963 3.963 0 0 0 17.542 2.5Zm2.375 8.708a2.378 2.378 0 0 1-2.375 2.375h-4.75a2.378 2.378 0 0 1-2.375-2.375v-4.75a2.378 2.378 0 0 1 2.375-2.375h4.75a2.378 2.378 0 0 1 2.375 2.375v4.75Zm-4.75 6.334a3.963 3.963 0 0 1-3.959 3.958h-4.75A3.963 3.963 0 0 1 2.5 17.542v-4.75a3.963 3.963 0 0 1 3.958-3.959.791.791 0 1 1 0 1.584 2.378 2.378 0 0 0-2.375 2.375v4.75a2.378 2.378 0 0 0 2.375 2.375h4.75a2.378 2.378 0 0 0 2.375-2.375.792.792 0 1 1 1.584 0Z"
                            ></path>
                          </svg>
                        </div>
                        <div className="json-view--pair">
                          <span className="json-view--property">eqpInfo</span>:
                          <span>[</span>
                          <span className="jv-size-chevron">
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="16"
                              height="16"
                              fill="none"
                              viewBox="0 0 16 16"
                              className="jv-chevron"
                            >
                              <path
                                fill="currentColor"
                                d="M12.473 5.806a.666.666 0 0 0-.946 0L8.473 8.86a.667.667 0 0 1-.946 0L4.473 5.806a.667.667 0 1 0-.946.94l3.06 3.06a2 2 0 0 0 2.826 0l3.06-3.06a.667.667 0 0 0 0-.94Z"
                              ></path>
                            </svg>
                          </span>
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="24"
                            height="24"
                            fill="none"
                            viewBox="0 0 24 24"
                            className="json-view--copy"
                          >
                            <path
                              fill="currentColor"
                              d="M17.542 2.5h-4.75a3.963 3.963 0 0 0-3.959 3.958v4.75a3.963 3.963 0 0 0 3.959 3.959h4.75a3.963 3.963 0 0 0 3.958-3.959v-4.75A3.963 3.963 0 0 0 17.542 2.5Zm2.375 8.708a2.378 2.378 0 0 1-2.375 2.375h-4.75a2.378 2.378 0 0 1-2.375-2.375v-4.75a2.378 2.378 0 0 1 2.375-2.375h4.75a2.378 2.378 0 0 1 2.375 2.375v4.75Zm-4.75 6.334a3.963 3.963 0 0 1-3.959 3.958h-4.75A3.963 3.963 0 0 1 2.5 17.542v-4.75a3.963 3.963 0 0 1 3.958-3.959.791.791 0 1 1 0 1.584 2.378 2.378 0 0 0-2.375 2.375v4.75a2.378 2.378 0 0 0 2.375 2.375h4.75a2.378 2.378 0 0 0 2.375-2.375.792.792 0 1 1 1.584 0Z"
                            ></path>
                          </svg>
                          <div className="jv-indent">
                            <div className="json-view--pair">
                              <span className="json-view--index">0</span>:
                              <span></span>
                              <span className="jv-size-chevron">
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  width="16"
                                  height="16"
                                  fill="none"
                                  viewBox="0 0 16 16"
                                  className="jv-chevron"
                                >
                                  <path
                                    fill="currentColor"
                                    d="M12.473 5.806a.666.666 0 0 0-.946 0L8.473 8.86a.667.667 0 0 1-.946 0L4.473 5.806a.667.667 0 1 0-.946.94l3.06 3.06a2 2 0 0 0 2.826 0l3.06-3.06a.667.667 0 0 0 0-.94Z"
                                  ></path>
                                </svg>
                              </span>
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="24"
                                height="24"
                                fill="none"
                                viewBox="0 0 24 24"
                                className="json-view--copy"
                              >
                                <path
                                  fill="currentColor"
                                  d="M17.542 2.5h-4.75a3.963 3.963 0 0 0-3.959 3.958v4.75a3.963 3.963 0 0 0 3.959 3.959h4.75a3.963 3.963 0 0 0 3.958-3.959v-4.75A3.963 3.963 0 0 0 17.542 2.5Zm2.375 8.708a2.378 2.378 0 0 1-2.375 2.375h-4.75a2.378 2.378 0 0 1-2.375-2.375v-4.75a2.378 2.378 0 0 1 2.375-2.375h4.75a2.378 2.378 0 0 1 2.375 2.375v4.75Zm-4.75 6.334a3.963 3.963 0 0 1-3.959 3.958h-4.75A3.963 3.963 0 0 1 2.5 17.542v-4.75a3.963 3.963 0 0 1 3.958-3.959.791.791 0 1 1 0 1.584 2.378 2.378 0 0 0-2.375 2.375v4.75a2.378 2.378 0 0 0 2.375 2.375h4.75a2.378 2.378 0 0 0 2.375-2.375.792.792 0 1 1 1.584 0Z"
                                ></path>
                              </svg>
                              <div className="jv-indent">
                                <div className="json-view--pair">
                                  <span className="json-view--property">
                                    eqpId
                                  </span>
                                  :
                                  <span className="json-view--string">
                                    "EQP010"
                                  </span>
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    width="24"
                                    height="24"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    className="json-view--copy"
                                  >
                                    <path
                                      fill="currentColor"
                                      d="M17.542 2.5h-4.75a3.963 3.963 0 0 0-3.959 3.958v4.75a3.963 3.963 0 0 0 3.959 3.959h4.75a3.963 3.963 0 0 0 3.958-3.959v-4.75A3.963 3.963 0 0 0 17.542 2.5Zm2.375 8.708a2.378 2.378 0 0 1-2.375 2.375h-4.75a2.378 2.378 0 0 1-2.375-2.375v-4.75a2.378 2.378 0 0 1 2.375-2.375h4.75a2.378 2.378 0 0 1 2.375 2.375v4.75Zm-4.75 6.334a3.963 3.963 0 0 1-3.959 3.958h-4.75A3.963 3.963 0 0 1 2.5 17.542v-4.75a3.963 3.963 0 0 1 3.958-3.959.791.791 0 1 1 0 1.584 2.378 2.378 0 0 0-2.375 2.375v4.75a2.378 2.378 0 0 0 2.375 2.375h4.75a2.378 2.378 0 0 0 2.375-2.375.792.792 0 1 1 1.584 0Z"
                                    ></path>
                                  </svg>
                                </div>
                                <div className="json-view--pair">
                                  <span className="json-view--property">
                                    eqpIp
                                  </span>
                                  :
                                  <span className="json-view--string">
                                    "192.168.0.20"
                                  </span>
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    width="24"
                                    height="24"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    className="json-view--copy"
                                  >
                                    <path
                                      fill="currentColor"
                                      d="M17.542 2.5h-4.75a3.963 3.963 0 0 0-3.959 3.958v4.75a3.963 3.963 0 0 0 3.959 3.959h4.75a3.963 3.963 0 0 0 3.958-3.959v-4.75A3.963 3.963 0 0 0 17.542 2.5Zm2.375 8.708a2.378 2.378 0 0 1-2.375 2.375h-4.75a2.378 2.378 0 0 1-2.375-2.375v-4.75a2.378 2.378 0 0 1 2.375-2.375h4.75a2.378 2.378 0 0 1 2.375 2.375v4.75Zm-4.75 6.334a3.963 3.963 0 0 1-3.959 3.958h-4.75A3.963 3.963 0 0 1 2.5 17.542v-4.75a3.963 3.963 0 0 1 3.958-3.959.791.791 0 1 1 0 1.584 2.378 2.378 0 0 0-2.375 2.375v4.75a2.378 2.378 0 0 0 2.375 2.375h4.75a2.378 2.378 0 0 0 2.375-2.375.792.792 0 1 1 1.584 0Z"
                                    ></path>
                                  </svg>
                                </div>
                              </div>
                              <span></span>
                            </div>
                          </div>
                          <span>]</span>
                        </div>
                      </div>
                      <span></span>
                    </div>
                  </div>
                  <span>]</span>
                </code>
              </div>
            </div>
          </Modal>

          {/* 모달 - Grid */}
          <Modal
            isOpen={modalGrid.isOpen}
            onClose={modalGrid.close}
            zIndex={1000}
            width={1000}
            height={780}
            title={"Modal - Grid"}
            footer={
              <>
                <Button label={"취소"} onClick={modalGrid.close} />
                <Button
                  label={"확인"}
                  variant={"primary"}
                  onClick={modalGrid.close}
                />
              </>
            }
          >
            <div className="mu-dialog-content">
              <SearchWrapper>
                <div className="mu-search-group">
                  <div className="mu-search-row">
                    <Input
                      label="작업번호"
                      labelClass="mu-search-label"
                      className="mu-search-item"
                      placeholder="입력해주세요."
                    />
                  </div>
                </div>
                <div className="mu-search-btn">
                  <Button label={"조회"} variant="primary" icon="search" />
                </div>
              </SearchWrapper>
              <DataGrid
                totalCount={0}
                timestamp={new Date()}
                columnDefs={[
                  {
                    headerName: "No",
                    sortable: true,
                    filter: false,
                    width: 80,
                    cellStyle: { textAlign: "right" },
                    cellRenderer: (params: any) => params.node.rowIndex + 1,
                  },
                  {
                    field: "name",
                    headerName: "이름",
                    sortable: true,
                    filter: true,
                    width: 160,
                    cellStyle: { textAlign: "left" },
                  },
                  {
                    field: "age",
                    headerName: "나이",
                    sortable: true,
                    filter: true,
                    width: 200,
                    cellStyle: { textAlign: "right" },
                  },
                ]}
                rowData={[
                  { name: "홍길동1", age: 25 },
                  { name: "홍길동2", age: 25 },
                  { name: "홍길동3", age: 25 },
                  { name: "홍길동4", age: 25 },
                  { name: "홍길동5", age: 25 },
                  { name: "홍길동6", age: 25 },
                  { name: "홍길동7", age: 25 },
                  { name: "홍길동8", age: 25 },
                  { name: "홍길동9", age: 25 },
                  { name: "홍길동10", age: 25 },
                  { name: "홍길동11", age: 25 },
                  { name: "홍길동12", age: 25 },
                  { name: "홍길동13", age: 25 },
                ]}
              />
            </div>
          </Modal>

          {/* 모달 - Tree/Grid 분할 */}
          <Modal
            isOpen={modalTreeGrid.isOpen}
            onClose={modalTreeGrid.close}
            zIndex={1000}
            width={1000}
            height={780}
            title={"Modal - Tree/Grid 분할"}
            footer={
              <>
                <Button label={"취소"} onClick={modalTreeGrid.close} />
                <Button
                  label={"확인"}
                  variant={"primary"}
                  onClick={modalTreeGrid.close}
                />
              </>
            }
          >
            <div className="mu-dialog-content">
              <SearchWrapper>
                <div className="mu-search-group">
                  <div className="mu-search-row">
                    <Input
                      label="작업번호"
                      labelClass="mu-search-label"
                      className="mu-search-item"
                      placeholder="입력해주세요."
                      onChange={(e: any) => setSearchValue(e.target.value)}
                    />
                  </div>
                </div>
                <div className="mu-search-btn">
                  <Button
                    label={"조회"}
                    variant="primary"
                    icon="search"
                    onClick={onFilterTreeData}
                  />
                </div>
              </SearchWrapper>
              <SplitPane direction="horizontal">
                <TreeView
                  data={treeData}
                  expandedKeys={expandedKeys}
                  onExpand={(keys) => setExpandedKeys(keys)}
                  searchValue={appliedSearch}
                  onNodeClick={onNodeClick}
                />
                <DataGrid
                  totalCount={totalCount}
                  columnDefs={columnDefs}
                  rowData={rowData}
                  resetGrid={resetGrid}
                  isLoading={isLoading}
                  showDeleteButton
                  onRowClick={(row) => console.log("Row clicked:", row)}
                  onSelectionChange={handleSelectionChange}
                />
              </SplitPane>
            </div>
          </Modal>
        </div>

        <div className="guide-area">
          <h2>ag-grid</h2>

          <h3>
            ag-grid ag-theme-alpine <span className="color-warning">[ ag-grid ag-theme-alpine ]</span>
          </h3>
          <div className="guide-div-box">
            <DataGrid
              totalCount={123}
              timestamp={new Date()}
              showDeleteButton
              columnDefs={[
                {
                  headerName: "",
                  checkboxSelection: true,
                  headerCheckboxSelection: true,
                  width: 50,
                },
                {
                  headerName: "No",
                  sortable: true,
                  filter: false,
                  width: 80,
                  cellRenderer: (params: any) => params.node.rowIndex + 1,
                },
                {
                  field: "domain",
                  headerName: "도메인",
                  sortable: true,
                  filter: true,
                  width: 160,
                  tooltip: ["Access", "Core"],
                },
                {
                  field: "workname",
                  headerName: "작업명",
                  sortable: true,
                  filter: true,
                  width: 360,
                  cellRenderer: (params: any) => (
                    <a
                      href="javascript:void(0);"
                      className="ag-grid-link"
                    >
                      {params.value}
                    </a>
                  ),
                },
                {
                  field: "status",
                  headerName: "전송상태",
                  sortable: true,
                  filter: false,
                  width: 100,
                  cellClass: (params) => (params.value ? 'color-positive' : 'color-negative'),
                  valueFormatter: (params) => (params.value ? '전송성공' : '전송실패'),
                },
                {
                  field: "startTime",
                  headerName: "작업시작시간",
                  sortable: true,
                  filter: false,
                  width: 200,
                },
                {
                  field: "gridRadio",
                  headerName: "Radio",
                  sortable: false,
                  filter: false,
                  width: 240,
                  cellStyle: { textAlign: "center" },
                  cellRenderer: () => (
                    <>
                      <Radio label={"라디오1"} name={"radio-grid"} />
                      <Radio label={"라디오2"} name={"radio-grid"} />
                    </>
                  ),
                },
                {
                  field: "gridSelectbox",
                  headerName: "Selectbox",
                  sortable: false,
                  filter: false,
                  width: 150,
                  cellStyle: { textAlign: "center" },
                  cellRenderer: () => (
                    <div className="mu-selectbox">
                      <select>
                        <option>selectbox1</option>
                        <option>selectbox2</option>
                        <option>selectbox3</option>
                        <option>selectbox4</option>
                      </select>
                    </div>
                  ),
                },
                {
                  field: "loginFailCnt",
                  headerName: "로그인 실패 횟수",
                  sortable: false,
                  filter: false,
                  width: 140,
                  cellRenderer: () => (
                    <Button
                      label={"초기화"}
                      className="mu-btn-outline mu-btn-negative"
                    />
                  ),
                },
                {
                  field: "deleteYn",
                  headerName: "삭제여부",
                  sortable: true,
                  filter: false,
                  width: 110,
                  cellClass: (params) => (params.value ? 'color-positive' : 'color-negative'),
                  valueFormatter: (params) => (params.value ? 'Y' : 'N'),
                },
                {
                  field: "buttons",
                  headerName: "기능",
                  sortable: false,
                  filter: false,
                  width: 240,
                  cellRenderer: () => (
                    <>
                      <Button
                        label={"발급"}
                        variant="primary"
                      />
                      <Button
                        label={"수정"}
                        className="mu-btn-outline"
                      />
                      <Button
                        label={"삭제"}
                        className="mu-btn-negative"
                      />
                    </>
                  ),
                },
              ]}
              rowData={[
                { domain: "Access", workNum:12345678910, workname: "25년_수도권_구축_F2(인빌딩)_[EMS]S서신장외", status:true, startTime: "2025-07-02 23:00:00", endTime: "2025-07-02 23:00:00", deleteYn:true, },
                { domain: "Core", workNum:12345678910, workname: "25년_수도권_구축_F2(인빌딩)_[EMS]S서신장외", status:true, startTime: "2025-07-02 23:00:00", endTime: "2025-07-02 23:00:00", deleteYn:false, },
                { domain: "Access", workNum:12345678910, workname: "25년_수도권_구축_F2(인빌딩)_[EMS]S서신장외", status:false, startTime: "2025-07-02 23:00:00", endTime: "2025-07-02 23:00:00", deleteYn:false, },
                { domain: "Core", workNum:12345678910, workname: "25년_수도권_구축_F2(인빌딩)_[EMS]S서신장외", status:true, startTime: "2025-07-02 23:00:00", endTime: "2025-07-02 23:00:00", deleteYn:false, },
                { domain: "Access", workNum:12345678910, workname: "25년_수도권_구축_F2(인빌딩)_[EMS]S서신장외", status:false, startTime: "2025-07-02 23:00:00", endTime: "2025-07-02 23:00:00", deleteYn:true, },
                { domain: "Access", workNum:12345678910, workname: "25년_수도권_구축_F2(인빌딩)_[EMS]S서신장외", status:true, startTime: "2025-07-02 23:00:00", endTime: "2025-07-02 23:00:00", deleteYn:true, },
                { domain: "Core", workNum:12345678910, workname: "25년_수도권_구축_F2(인빌딩)_[EMS]S서신장외", status:true, startTime: "2025-07-02 23:00:00", endTime: "2025-07-02 23:00:00", deleteYn:false, },
                { domain: "Core", workNum:12345678910, workname: "25년_수도권_구축_F2(인빌딩)_[EMS]S서신장외", status:true, startTime: "2025-07-02 23:00:00", endTime: "2025-07-02 23:00:00", deleteYn:true, },
                { domain: "Access", workNum:12345678910, workname: "25년_수도권_구축_F2(인빌딩)_[EMS]S서신장외", status:false, startTime: "2025-07-02 23:00:00", endTime: "2025-07-02 23:00:00", deleteYn:false, },
                { domain: "Core", workNum:12345678910, workname: "25년_수도권_구축_F2(인빌딩)_[EMS]S서신장외", status:false, startTime: "2025-07-02 23:00:00", endTime: "2025-07-02 23:00:00", deleteYn:true, },
                { domain: "Access", workNum:12345678910, workname: "25년_수도권_구축_F2(인빌딩)_[EMS]S서신장외", status:false, startTime: "2025-07-02 23:00:00", endTime: "2025-07-02 23:00:00", deleteYn:true, },
                { domain: "Core", workNum:12345678910, workname: "25년_수도권_구축_F2(인빌딩)_[EMS]S서신장외", status:true, startTime: "2025-07-02 23:00:00", endTime: "2025-07-02 23:00:00", deleteYn:true, },
                { domain: "Access", workNum:12345678910, workname: "25년_수도권_구축_F2(인빌딩)_[EMS]S서신장외", status:true, startTime: "2025-07-02 23:00:00", endTime: "2025-07-02 23:00:00", deleteYn:true, },
              ]}
            />
          </div>
          
        </div>
        <div className="guide-area">
          <h2>loading</h2>

          <h3>
            도트형 로더 <span className="color-warning">[ mu-preloader-wrap mu-preloader loader-dotted ]</span>
          </h3>
          <div className="guide-div-box">
            <div className="mu-preloader-wrap">
              <div className="mu-preloader loder-dotted" />
            </div>
          </div>
          
        </div>

        <div className="guide-area">
          <h2>전송통계</h2>

          <h3>
            카드 1형 <span className="color-warning">[ dashboard-container dashboard-wrap.dashboard-large ]</span>
          </h3>
          <div className="guide-div-box">
            <div className="mu-heading">
              <h5 className="mu-heading-subtitle">
                조회조건 
                <small>작업시작시간, 2025-09-01 00:00:00 ~ 2025-09-04 13:00:00</small>
              </h5>
              <div className="mu-heading-options">
                <span>
                  조회시간 2025.09.01  13:00:00
                </span>
              </div>
            </div>

            <div className="dashboard-container dashboard-large">
              <div className="dashboard-wrap ">
                <div className="content-box">
                  <div className="mu-heading">
                    <h5 className="mu-heading-subtitle">전체</h5>
                  </div>
                  <div className="content-box-inner">
                    <div
                      className="data-container link"
                    >
                      <div className="data-wrap">
                        <div className="mu-badge mu-badge-outline mu-badge-positive">
                          성공
                        </div>
                        <strong className="data-info">
                          300
                          <span>건</span>
                        </strong>
                      </div>
                    </div>
                    <div
                      className="data-container link"
                    >
                      <div className="data-wrap total">
                        <div className="mu-badge mu-badge-outline">합계</div>
                        <strong className="data-info">
                          500
                          <span>건</span>
                        </strong>
                      </div>
                    </div>
                    <div
                      className="data-container link"
                    >
                      <div className="data-wrap">
                        <div className="mu-badge mu-badge-outline mu-badge-negative">
                          실패
                        </div>
                        <strong className="data-info">
                          200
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
                            65
                            <span>%</span>
                          </strong>
                        </div>
                        <div className="chart">
                          <div
                            className="chart-bar positive"
                            style={{ width: `65%` }}
                          />
                        </div>
                      </div>
                      <div className="chart-wrap">
                        <div className="data-wrap">
                          <div className="mu-badge mu-badge-outline mu-badge-negative">
                            실패율
                          </div>
                          <strong className="data-info">
                            35
                            <span>%</span>
                          </strong>
                        </div>
                        <div className="chart">
                          <div
                            className="chart-bar negative"
                            style={{ width: `35%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <h3>
            카드 2형 <span className="color-warning">[ dashboard-container dashboard-wrap ]</span>
          </h3>
          <div className="guide-div-box">
            <div className="mu-heading">
              <h5 className="mu-heading-subtitle">
                조회조건 
                <small>작업시작시간, 2025-09-01 00:00:00 ~ 2025-09-04 13:00:00</small>
              </h5>
              <div className="mu-heading-options">
                <span>
                  조회시간 2025.09.01  13:00:00
                </span>
              </div>
            </div>

            <div className="dashboard-container">
              <div className="dashboard-wrap">
                <div className="content-box">
                  <div className="mu-heading">
                    <h5 className="mu-heading-subtitle">전체</h5>
                  </div>
                  <div className="content-box-inner">
                    <div
                      className="data-container link"
                    >
                      <div className="data-wrap">
                        <div className="mu-badge mu-badge-outline mu-badge-positive">
                          성공
                        </div>
                        <strong className="data-info">
                          300
                          <span>건</span>
                        </strong>
                      </div>
                    </div>
                    <div
                      className="data-container link"
                    >
                      <div className="data-wrap total">
                        <div className="mu-badge mu-badge-outline">합계</div>
                        <strong className="data-info">
                          500
                          <span>건</span>
                        </strong>
                      </div>
                    </div>
                    <div
                      className="data-container link"
                    >
                      <div className="data-wrap">
                        <div className="mu-badge mu-badge-outline mu-badge-negative">
                          실패
                        </div>
                        <strong className="data-info">
                          200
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
                            65
                            <span>%</span>
                          </strong>
                        </div>
                        <div className="chart">
                          <div
                            className="chart-bar positive"
                            style={{ width: `65%` }}
                          />
                        </div>
                      </div>
                      <div className="chart-wrap">
                        <div className="data-wrap">
                          <div className="mu-badge mu-badge-outline mu-badge-negative">
                            실패율
                          </div>
                          <strong className="data-info">
                            35
                            <span>%</span>
                          </strong>
                        </div>
                        <div className="chart">
                          <div
                            className="chart-bar negative"
                            style={{ width: `35%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="content-box">
                  <div className="mu-heading">
                    <h5 className="mu-heading-subtitle">전체</h5>
                  </div>
                  <div className="content-box-inner">
                    <div
                      className="data-container link"
                    >
                      <div className="data-wrap">
                        <div className="mu-badge mu-badge-outline mu-badge-positive">
                          성공
                        </div>
                        <strong className="data-info">
                          300
                          <span>건</span>
                        </strong>
                      </div>
                    </div>
                    <div
                      className="data-container link"
                    >
                      <div className="data-wrap total">
                        <div className="mu-badge mu-badge-outline">합계</div>
                        <strong className="data-info">
                          500
                          <span>건</span>
                        </strong>
                      </div>
                    </div>
                    <div
                      className="data-container link"
                    >
                      <div className="data-wrap">
                        <div className="mu-badge mu-badge-outline mu-badge-negative">
                          실패
                        </div>
                        <strong className="data-info">
                          200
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
                            65
                            <span>%</span>
                          </strong>
                        </div>
                        <div className="chart">
                          <div
                            className="chart-bar positive"
                            style={{ width: `65%` }}
                          />
                        </div>
                      </div>
                      <div className="chart-wrap">
                        <div className="data-wrap">
                          <div className="mu-badge mu-badge-outline mu-badge-negative">
                            실패율
                          </div>
                          <strong className="data-info">
                            35
                            <span>%</span>
                          </strong>
                        </div>
                        <div className="chart">
                          <div
                            className="chart-bar negative"
                            style={{ width: `35%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <h3>
            카드 3형 <span className="color-warning">[ dashboard-container dashboard-wrap.dashboard-small ]</span>
          </h3>
          <div className="guide-div-box">
            <div className="mu-heading">
              <h5 className="mu-heading-subtitle">
                조회조건 
                <small>작업시작시간, 2025-09-01 00:00:00 ~ 2025-09-04 13:00:00</small>
              </h5>
              <div className="mu-heading-options">
                <span>
                  조회시간 2025.09.01  13:00:00
                </span>
              </div>
            </div>

            <div className="dashboard-container">
              <div className="dashboard-wrap dashboard-small">
                <div className="content-box">
                  <div className="mu-heading">
                    <h5 className="mu-heading-subtitle">전체</h5>
                  </div>
                  <div className="content-box-inner">
                    <div
                      className="data-container link"
                    >
                      <div className="data-wrap">
                        <div className="mu-badge mu-badge-outline mu-badge-positive">
                          성공
                        </div>
                        <strong className="data-info">
                          300
                          <span>건</span>
                        </strong>
                      </div>
                    </div>
                    <div
                      className="data-container link"
                    >
                      <div className="data-wrap total">
                        <div className="mu-badge mu-badge-outline">합계</div>
                        <strong className="data-info">
                          500
                          <span>건</span>
                        </strong>
                      </div>
                    </div>
                    <div
                      className="data-container link"
                    >
                      <div className="data-wrap">
                        <div className="mu-badge mu-badge-outline mu-badge-negative">
                          실패
                        </div>
                        <strong className="data-info">
                          200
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
                            65
                            <span>%</span>
                          </strong>
                        </div>
                        <div className="chart">
                          <div
                            className="chart-bar positive"
                            style={{ width: `65%` }}
                          />
                        </div>
                      </div>
                      <div className="chart-wrap">
                        <div className="data-wrap">
                          <div className="mu-badge mu-badge-outline mu-badge-negative">
                            실패율
                          </div>
                          <strong className="data-info">
                            35
                            <span>%</span>
                          </strong>
                        </div>
                        <div className="chart">
                          <div
                            className="chart-bar negative"
                            style={{ width: `35%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="content-box">
                  <div className="mu-heading">
                    <h5 className="mu-heading-subtitle">전체</h5>
                  </div>
                  <div className="content-box-inner">
                    <div
                      className="data-container link"
                    >
                      <div className="data-wrap">
                        <div className="mu-badge mu-badge-outline mu-badge-positive">
                          성공
                        </div>
                        <strong className="data-info">
                          300
                          <span>건</span>
                        </strong>
                      </div>
                    </div>
                    <div
                      className="data-container link"
                    >
                      <div className="data-wrap total">
                        <div className="mu-badge mu-badge-outline">합계</div>
                        <strong className="data-info">
                          500
                          <span>건</span>
                        </strong>
                      </div>
                    </div>
                    <div
                      className="data-container link"
                    >
                      <div className="data-wrap">
                        <div className="mu-badge mu-badge-outline mu-badge-negative">
                          실패
                        </div>
                        <strong className="data-info">
                          200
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
                            65
                            <span>%</span>
                          </strong>
                        </div>
                        <div className="chart">
                          <div
                            className="chart-bar positive"
                            style={{ width: `65%` }}
                          />
                        </div>
                      </div>
                      <div className="chart-wrap">
                        <div className="data-wrap">
                          <div className="mu-badge mu-badge-outline mu-badge-negative">
                            실패율
                          </div>
                          <strong className="data-info">
                            35
                            <span>%</span>
                          </strong>
                        </div>
                        <div className="chart">
                          <div
                            className="chart-bar negative"
                            style={{ width: `35%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="content-box">
                  <div className="mu-heading">
                    <h5 className="mu-heading-subtitle">전체</h5>
                  </div>
                  <div className="content-box-inner">
                    <div
                      className="data-container link"
                    >
                      <div className="data-wrap">
                        <div className="mu-badge mu-badge-outline mu-badge-positive">
                          성공
                        </div>
                        <strong className="data-info">
                          300
                          <span>건</span>
                        </strong>
                      </div>
                    </div>
                    <div
                      className="data-container link"
                    >
                      <div className="data-wrap total">
                        <div className="mu-badge mu-badge-outline">합계</div>
                        <strong className="data-info">
                          500
                          <span>건</span>
                        </strong>
                      </div>
                    </div>
                    <div
                      className="data-container link"
                    >
                      <div className="data-wrap">
                        <div className="mu-badge mu-badge-outline mu-badge-negative">
                          실패
                        </div>
                        <strong className="data-info">
                          200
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
                            65
                            <span>%</span>
                          </strong>
                        </div>
                        <div className="chart">
                          <div
                            className="chart-bar positive"
                            style={{ width: `65%` }}
                          />
                        </div>
                      </div>
                      <div className="chart-wrap">
                        <div className="data-wrap">
                          <div className="mu-badge mu-badge-outline mu-badge-negative">
                            실패율
                          </div>
                          <strong className="data-info">
                            35
                            <span>%</span>
                          </strong>
                        </div>
                        <div className="chart">
                          <div
                            className="chart-bar negative"
                            style={{ width: `35%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
      
      
    </>
  );
};

export default SampleGuide;
