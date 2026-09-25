import "./globals.css";
import DashboardLayout from "./components/layout/DashboardLayout";
import { Toaster } from "sonner";

export const metadata = {
  title: "HMIS Enterprise",
  description: "Hospital Management Information System",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <DashboardLayout>
          {children}

          <Toaster
            position="top-right"
            richColors
            closeButton
          />
        </DashboardLayout>
      </body>
    </html>
  );
}