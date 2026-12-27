import { Ledger } from "../../../ledger/Ledger";
import "../../../ledger/ledger.css";

export const metadata = { title: "Ledger · Invoices" };

export default async function Page({ searchParams }: { searchParams: Promise<{ paidIn?: string }> }) {
  const { paidIn } = await searchParams;
  return <Ledger key={paidIn} view="Invoices" paidIn={paidIn} />;
}
