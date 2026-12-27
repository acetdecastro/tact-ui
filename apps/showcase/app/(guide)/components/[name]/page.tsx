import { exampleCode } from "../../../../docs/source";
import { notFound } from "next/navigation";
import { ComponentArticle } from "../../../../docs/ComponentArticle";
import { allComponents, slug } from "../../../../docs/routes";

export function generateStaticParams() {
  return allComponents.map((item) => ({ name: slug(item) }));
}
async function resolve(params: Promise<{ name: string }>) {
  const { name } = await params;
  return allComponents.find((item) => slug(item) === name) ?? notFound();
}
export async function generateMetadata({ params }: { params: Promise<{ name: string }> }) {
  return { title: await resolve(params) };
}
export default async function Page({ params }: { params: Promise<{ name: string }> }) {
  const name = await resolve(params);
  return <ComponentArticle name={name} code={await exampleCode(name)} />;
}
