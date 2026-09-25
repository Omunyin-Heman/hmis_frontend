"use client";

export default function AIDrugPrediction() {

  const drugs = [

    ["Amoxicillin", 6],

    ["Paracetamol", 12],

    ["Insulin", 4],

    ["IV Fluids", 8],

  ];

  return (

    <div className="rounded-3xl border bg-white p-6 shadow-sm">

      <h2 className="text-xl font-bold mb-6">

        Drug Stock Prediction

      </h2>

      <table>

        <thead>

          <tr>

            <th>Drug</th>

            <th>Days Remaining</th>

          </tr>

        </thead>

        <tbody>

          {drugs.map(([drug, days]) => (

            <tr key={String(drug)}>

              <td>{drug}</td>

              <td>{days}</td>

            </tr>

          ))}

        </tbody>

      </table>

    </div>

  );

}