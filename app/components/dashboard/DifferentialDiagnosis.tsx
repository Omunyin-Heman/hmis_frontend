export default function DifferentialDiagnosis() {

  const diagnoses = [
    "Community Acquired Pneumonia",
    "Pulmonary Tuberculosis",
    "Congestive Heart Failure",
    "COVID-19",
  ];

  return (

    <div className="rounded-3xl border bg-white p-6 shadow-sm">

      <h2 className="text-xl font-bold mb-5">

        AI Differential Diagnosis

      </h2>

      <div className="space-y-4">

        {diagnoses.map((item) => (

          <div
            key={item}
            className="rounded-xl bg-slate-50 p-3 border"
          >

            {item}

          </div>

        ))}

      </div>

    </div>

  );

}