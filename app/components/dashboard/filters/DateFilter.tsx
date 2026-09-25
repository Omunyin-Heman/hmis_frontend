"use client";

type Props = {
  value: string;
  onChange: (value: string) => void;
};

const options = [
  "today",
  "week",
  "month",
  "year",
];

export default function DateFilter({
  value,
  onChange,
}: Props) {

  return (

    <div className="flex gap-3">

      {options.map((option)=>(

        <button
          key={option}
          onClick={()=>onChange(option)}
          className={`px-5 py-2 rounded-xl transition

          ${
            value===option
            ? "bg-blue-600 text-white shadow"
            : "bg-white border hover:bg-slate-100"
          }
          `}
        >

          {option.toUpperCase()}

        </button>

      ))}

    </div>

  );

}