"use client";

export default function DoctorPerformance() {

  const doctors = [

    ["Dr. Maina", 42],

    ["Dr. Mercy", 38],

    ["Dr. Otieno", 31],

    ["Dr. Hassan", 27],

    ["Dr. Susan", 21],

  ];

  return (

    <div className="rounded-3xl border bg-white p-6 shadow-sm">

      <h2 className="text-xl font-bold mb-6">

        Doctor Productivity

      </h2>

      <table>

        <thead>

          <tr>

            <th>Doctor</th>

            <th>Patients</th>

          </tr>

        </thead>

        <tbody>

          {doctors.map(([doctor, patients]) => (

            <tr key={String(doctor)}>

              <td>{doctor}</td>

              <td>{patients}</td>

            </tr>

          ))}

        </tbody>

      </table>

    </div>

  );

}