"use client";

interface Props {
  allergies?: string[];
}

export default function AllergyCard({
  allergies = [],
}: Props) {
  return (
    <div className="bg-red-50 border border-red-300 rounded-xl p-5">

      <h3 className="font-bold text-red-700">
        Allergies
      </h3>

      {allergies.length === 0 ? (
        <p className="mt-3">
          No known allergies
        </p>
      ) : (
        <ul className="list-disc ml-5 mt-3">
          {allergies.map((allergy, index) => (
            <li key={index}>
              {allergy}
            </li>
          ))}
        </ul>
      )}

    </div>
  );
}