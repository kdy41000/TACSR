import { AxiosRequestConfig } from "axios";
import { $axios } from "../api";
import dayjs from "dayjs";

export const downloadExcel = async (
  url: string,
  params?: Record<string, any>,
  onLoading?: (loading: boolean) => void
) => {
  try {
    onLoading?.(true);
    const res = await $axios.get(url, {
      responseType: "blob",
      params,
      paramsSerializer: (params) => {
        const sp = new URLSearchParams();
        Object.entries(params).forEach(([key, value]) => {
          if (Array.isArray(value)) {
            value.forEach((v) => sp.append(key, v));
          } else {
            sp.append(key, value ?? "");
          }
        });
        return sp.toString();
      },
    } as AxiosRequestConfig);
    console.log("[EXCEL RESULT]::", res);

    let fileName = "download.xlsx";
    const disposition = res.headers["content-disposition"];

    if (disposition) {
      const match = disposition.match(
        /filename\*=UTF-8''([^;]+)|filename="([^"]+)"/
      );
      if (match) {
        fileName = decodeURIComponent(match[1] || match[2]);
      }
    }

    const blob = new Blob([res.data], {
      type: "application/octet-stream",
    });
    const urlBlob = window.URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = urlBlob;
    a.download = fileName;
    document.body.appendChild(a);
    const clickEvt = new MouseEvent("click", {
      view: window,
      bubbles: true,
      cancelable: true,
    });
    a.dispatchEvent(clickEvt);
    document.body.removeChild(a);

    window.URL.revokeObjectURL(urlBlob);
  } catch (error) {
    console.error("fail to download excel :: ", error);
    throw error;
  } finally {
    onLoading?.(false);
  }
};

export const getChangedRows = (
  data: Record<string, any>,
  originalData: Record<string, any>
) => {
  return data.filter(
    (row: any, idx: number) =>
      JSON.stringify(row) !== JSON.stringify(originalData[idx])
  );
};

export const camelToSnakeCase = (str: string) => {
  if (!str) return undefined;
  return str.replace(/[A-Z]/g, (letter) => `_${letter}`).toUpperCase();
};

export const formatDateByType = (date: Date, dateType: string) => {
  switch (dateType) {
    case "hour":
      return dayjs(date).format("YYYYMMDDHH");
    case "day":
      return dayjs(date).format("YYYYMMDD");
    case "month":
      return dayjs(date).format("YYYYMM");
    default:
      return dayjs(date).format("YYYYMMDDHHmmss");
  }
};

export const toLocalDate = (dateStr: string) => {
  const [datePart, timePart] = dateStr.split(" ");
  const [year, month, day] = datePart.split("-").map(Number);
  const [hour, minute] = timePart.split(":").map(Number);
  return new Date(year, month - 1, day, hour, minute);
};

export const getTodayRange = () => {
  const now = new Date();

  const startOfToday = new Date(now);
  startOfToday.setHours(0, 0, 0, 0);

  const endOfNow = new Date(now);
  endOfNow.setSeconds(0, 0);

  return { startDate: startOfToday, endDate: endOfNow };
};

export const toYYYYMMDDHHmm = (value?: string) => {
  if (!value) return null;
  const onlyNumber = value.replace(/[^0-9]/g, "");
  if (onlyNumber.length < 12) {
    throw new Error(`Invalid date format: ${value}`);
  }
  return onlyNumber.substring(0, 12);
};

export const getEmsExpStatCds = (data: string) => {
  if (data === "Y") return ["13"];
  if (data === "N") return ["11", "12", "21", "22", "23", "24", "25"];
  return [];
};
