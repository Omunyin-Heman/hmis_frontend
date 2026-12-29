import { notFound } from "next/navigation";
import MedicationOrders from "../../clinical/components/orders/MedicationOrders";

export default function MedicationOrdersPreviewPage() {
    if (process.env.NODE_ENV !== "development") {
        notFound();
    }

    return (
        <main className="mx-auto max-w-6xl space-y-4 p-6">
            <header>
                <h1 className="text-2xl font-semibold">
                    Medication Orders Safety Preview
                </h1>
                <p className="mt-2 text-sm text-slate-600">
                    Isolated development preview using a synthetic encounter.
                    No patient records or prescription writes are permitted.
                </p>
            </header>

            <MedicationOrders
                encounterId={999999}
                previewMode
            />
        </main>
    );
}