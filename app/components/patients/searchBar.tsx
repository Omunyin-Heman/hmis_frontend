"use client";

import { useEffect, useState } from "react";

export default function SearchBar({
  onSearch,
}: {
  onSearch: (value: string) => void;
}) {
  const [value, setValue] = useState("");

  useEffect(() => {
    const handler = setTimeout(() => {
      onSearch(value);
    }, 400);

    return () => clearTimeout(handler);
  }, [value]);

  return (
    <input
      className="w-full border p-3 rounded-xl"
      placeholder="Search patients..."
      value={value}
      onChange={(e) => setValue(e.target.value)}
    />
  );
}