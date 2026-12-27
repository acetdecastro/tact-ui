import { ExampleLink as Link } from "../components/ExampleLoading";
export function Brand() {
  return (
    <Link className="folio-brand" href="/examples/marketing" aria-label="Folio home">
      <svg aria-hidden="true" viewBox="0 0 48 34" fill="currentColor">
        <path d="M1 30 10 6Q14 2 28 7L19 30Q11 25 1 30M21 30 30 7Q34 5 47 4L39 27Q34 31 21 30" />
      </svg>
      Folio
    </Link>
  );
}
