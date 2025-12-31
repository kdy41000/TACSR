import React, { useState } from "react";
import {
  Checkbox,
  DatePicker,
  Form,
  Input,
  Radio,
  Selectbox,
  Textarea,
} from "../components/ui";
import { Button } from "../components/ui";
import { SelectboxOption } from "../types";

const SampleForm: React.FC = () => {
  const [sampleInput, setSampleInput] = useState<string>("");
  const [sampleTextarea, setSampleTextarea] = useState<string>("");
  const [sampleSelect, setSampleSelect] = useState<string | null>("sample-1");
  const [sampleCheckboxes, setSampleCheckboxes] = useState<{
    [key: string]: boolean;
  }>({
    "sample-1": false,
    "sample-2": true,
  });
  const [sampleCheckbox, setSampleCheckbox] = useState<boolean>(false);
  const [sampleRadio, setSampleRadio] = useState<string>("sample-1");
  const [sampleDate, setSampleDate] = useState<Date>(new Date());

  const handleSubmit = () => {
    const formData = {
      sampleInput,
      sampleTextarea,
      sampleSelect,
      sampleCheckboxes,
      sampleCheckbox,
      sampleRadio,
      sampleDate,
    };
    console.log("Form data:", formData);
  };

  return (
    <Form onSubmit={handleSubmit}>
      <table className="mu-formbox">
        <thead>
          <tr>
            <th>Input</th>
            <td>
              <Input
                type="text"
                value={sampleInput}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setSampleInput(e.target.value)
                }
              />
            </td>
            <th>Select</th>
            <td>
              <Selectbox
                options={[
                  { label: "sample-1", value: "sample-1" },
                  { label: "sample-2", value: "sample-2" },
                ]}
                value={sampleSelect}
                onOptionSelect={(e: SelectboxOption) =>
                  setSampleSelect(e.value)
                }
              />
            </td>
          </tr>

          <tr>
            <th>Textarea</th>
            <td colSpan={3}>
              <Textarea
                value={sampleTextarea}
                onChange={(e: string) => setSampleTextarea(e)}
                placeholder="내용을 입력하세요"
                rows={5}
              />
            </td>
          </tr>

          <tr>
            <th>Multi Checkbox</th>
            <td colSpan={3}>
              <Checkbox
                label={"sample-1"}
                checked={sampleCheckboxes["sample-1"]}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setSampleCheckboxes((prev) => ({
                    ...prev,
                    "sample-1": e.target.checked,
                  }))
                }
              />
              <Checkbox
                label={"sample-2"}
                checked={sampleCheckboxes["sample-2"]}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setSampleCheckboxes((prev) => ({
                    ...prev,
                    "sample-2": e.target.checked,
                  }))
                }
              />
            </td>
          </tr>

          <tr>
            <th>Single Checkbox</th>
            <td colSpan={3}>
              <Checkbox
                label={"sample-1"}
                checked={sampleCheckbox}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setSampleCheckbox(e.target.checked)
                }
              />
            </td>
          </tr>

          <tr>
            <th>Radio</th>
            <td colSpan={3}>
              <Radio
                label={"sample-1"}
                name={"sample-radio"}
                value={"sample-1"}
                checked={sampleRadio === "sample-1"}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setSampleRadio(e.target.value)
                }
              />
              <Radio
                label={"sample-2"}
                name={"sample-radio"}
                value={"sample-2"}
                checked={sampleRadio === "sample-2"}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setSampleRadio(e.target.value)
                }
              />
            </td>
          </tr>

          <tr>
            <th>DatePicker</th>
            <td colSpan={3}>
              <DatePicker
                label={"Date"}
                value={sampleDate}
                timeUnits={["hour", "minute", "second"]}
                onChange={(e: Date) => setSampleDate(e)}
              />
            </td>
          </tr>
        </thead>
      </table>
      <Button label="제출" type="submit" />
    </Form>
  );
};

export default SampleForm;
