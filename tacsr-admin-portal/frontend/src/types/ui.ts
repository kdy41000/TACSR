export type SelectboxOption = {
  label: string;
  value: string | null;
};

export type FilterSelectboxOption = {
  label: string;
  value: string;
};

export type TimeUnit = "hour" | "minute" | "second";

export type DateRange = {
  startDate: Date;
  endDate: Date;
};
