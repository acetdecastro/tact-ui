import { Ledger } from "../../../ledger/Ledger";
import "../../../ledger/ledger.css";

export const metadata = { title: "Ledger · Overview" };

export default function Page() {
  return <Ledger view="Overview" />;
}
