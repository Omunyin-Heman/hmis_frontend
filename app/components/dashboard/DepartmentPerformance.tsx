export default function DepartmentPerformance() {

  const departments = [

    ["OPD", 96],

    ["Laboratory", 91],

    ["Radiology", 88],

    ["Pharmacy", 97],

    ["Emergency", 90],

  ];

  return (

    <div className="rounded-3xl border bg-white p-6 shadow-sm">

      <h2 className="text-xl font-bold mb-6">

        Department Performance

      </h2>

      <div className="space-y-4">

        {departments.map(([name, score]) => (

          <div key={String(name)}>

            <div className="flex justify-between mb-1">

              <span>{name}</span>

              <span>{score}%</span>

            </div>

            <div className="h-3 rounded-full bg-slate-200">

              <div
                className="h-3 rounded-full bg-blue-600"
                style={{
                  width: `${score}%`,
                }}
              />

            </div>

          </div>

        ))}

      </div>

    </div>

  );

}