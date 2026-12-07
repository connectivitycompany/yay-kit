import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { recipes } from "../_lib/recipes";
import { RecipeView } from "./recipe-view";

export function generateStaticParams() {
  return recipes.map((r) => ({ id: r.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const r = recipes.find((x) => x.id === id);
  return { title: r?.title ?? "Recipe" };
}

export default async function RecipePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const r = recipes.find((x) => x.id === id);
  if (!r) notFound();
  return <RecipeView id={r.id} />;
}
