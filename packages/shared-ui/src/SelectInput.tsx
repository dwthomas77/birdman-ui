import Select from "react-select";

export interface SelectOption {
  value: string;
  label: string;
}

const slate = {
          slate50: "#f8fafc", // slate-50
          slate100: "#f1f5f9", // slate-100
          slate200: "#e2e8f0", // slate-200
          slate300: "#cbd5e1", // slate-300
          slate400: "#94a3b8", // slate-400
          slate500: "#64748b", // slate-500
          slate600: "#475569", // slate-600
          slate700: "#334155", // slate-700
          slate800: "#1e293b", // slate-800
          slate900: "#0f172a", // slate-900
          slate950: "#020617", // slate-950
}

// const blue = {
//   blue50: "#eff6ff", // blue-50
//   blue100: "#dbeafe", // blue-100
//   blue200: "#bfdbfe", // blue-200
//   blue300: "#93c5fd", // blue-300
//   blue400: "#60a5fa", // blue-400
//   blue500: "#3b82f6", // blue-500
//   blue600: "#2563eb", // blue-600
//   blue700: "#1d4ed8", // blue-700
//   blue800: "#1e40af", // blue-800
//   blue900: "#1e3a8a", // blue-900
//   blue950: "#172554", // blue-950
// }

const SelectInput = (props: React.ComponentProps<typeof Select>) => (
  <Select
    {...props}
    theme={(theme) => {
      return {
        ...theme,
        colors: {
          ...theme.colors,
          primary: slate.slate300,
          primary25: slate.slate800,
          primary50: slate.slate500,
          primary75: slate.slate400,

          neutral0: slate.slate950,
          neutral5: slate.slate900,
          neutral10: slate.slate800,
          neutral20: slate.slate700,
          neutral30: slate.slate600,
          neutral40: slate.slate500,
          neutral50: slate.slate400,
          neutral60: slate.slate300,
          neutral70: slate.slate200,
          neutral80: slate.slate100,
          neutral90: slate.slate50,
        },
      };
    }}
  />
);

export default SelectInput;
