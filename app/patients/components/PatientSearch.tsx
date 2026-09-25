"use client";

interface Props {
  value: string;
  onChange: (value: string) => void;
}

export default function PatientSearch({
  value,
  onChange,
}: Props) {
  return (
    <input
      value={value}
      onChange={(e) =>
        onChange(e.target.value)
      }
      placeholder="Search patient..."
      className="border rounded-lg p-3 w-full mb-6"
    />
  );
}