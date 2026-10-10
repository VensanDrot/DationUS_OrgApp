import { Field } from "./Field";
export function DateField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <Field
      label={label + " (YYYY-MM-DD)"}
      value={value}
      onChangeText={onChange}
    />
  );
}
