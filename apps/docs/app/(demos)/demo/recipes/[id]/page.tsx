import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { recipes } from "../_lib/recipes";
import { RecipeView } from "./recipe-view";

export const generateStaticParams = () => recipes.map((r) => ({ id: r.id }));

export const generateMetadata = async ({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> => {
  const { id } = await params;
  const r = recipes.find((x) => x.id === id);
  return { title: r?.title ?? "Recipe" };
};

const RecipePage = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;
  const r = recipes.find((x) => x.id === id);
  if (!r) notFound();
  return <RecipeView id={r.id} />;
};

export default RecipePage;
