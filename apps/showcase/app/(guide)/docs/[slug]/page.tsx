import { notFound } from "next/navigation";
import { GuideLinks } from "../../../../docs/Navigation";
import { Article } from "../../../../docs/Articles";
import { articles, slug } from "../../../../docs/routes";
export function generateStaticParams() {
  return articles.map((item) => ({ slug: slug(item) }));
}
async function resolve(params: Promise<{ slug: string }>) {
  const { slug: id } = await params;
  return articles.find((item) => slug(item) === id) ?? notFound();
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  return { title: await resolve(params) };
}
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <div className="guide-sheet">
      <GuideLinks />
      <main>
        <Article name={await resolve(params)} />
      </main>
    </div>
  );
}
