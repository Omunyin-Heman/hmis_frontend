"use client";

import type { Patient } from "@/app/types/patient";

interface Props {
  patient: Patient;
}

export default function OverviewTab({patient}:Props){

return(

<div className="grid md:grid-cols-2 gap-6">

<div>

<h3 className="font-semibold mb-3">

Patient Summary

</h3>

<div className="space-y-2">

<p><b>MRN:</b> {patient.patient_number}</p>

<p><b>Name:</b> {patient.first_name} {patient.last_name}</p>

<p><b>Gender:</b> {patient.gender}</p>

<p><b>DOB:</b> {patient.date_of_birth}</p>

<p><b>Phone:</b> {patient.phone}</p>

</div>

</div>

<div>

<h3 className="font-semibold mb-3">

Clinical Status

</h3>

<div className="space-y-2">

<p>No active admission.</p>

<p>No critical alerts.</p>

<p>No pending procedures.</p>

</div>

</div>

</div>

);

}