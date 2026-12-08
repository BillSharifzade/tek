import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { catalogClosed, safe } from "@/lib/server";
import { fetchAllProjects, fetchBrandCatalog, fetchProject } from "@/components/projects/fetch";
import { projectImage } from "@/components/projects/model";
import { ProjectView } from "@/components/projects/ProjectView";
import { legacyProjectPath } from "@/components/projects/legacy";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const p = await safe(fetchProject(slug), null);
  if (!p) return { title: "Проект" };
  const image = projectImage(p);
  const description = p.excerpt || [p.object && `Объект: ${p.object}`, p.service && `Работы: ${p.service}`, p.year].filter(Boolean).join(". ");
  return { title: p.title, description, openGraph: { title: p.title, description, images: image ? [image] : undefined } };
}

export default async function ProjectPage({ params }: { params: Params }) {
  const { slug } = await params;
  // старые адреса tectj.com/projects/<номер>/ (QR-коды в печатных каталогах) — на тот же проект нового сайта
  const legacy = await legacyProjectPath(slug);
  if (legacy) permanentRedirect(legacy);
  const [project, catalog, all] = await Promise.all([fetchProject(slug), fetchBrandCatalog(), safe(fetchAllProjects(), [])]);
  if (!project) notFound();
  // каталог закрыт (CATALOG_ENABLED=false): без блока «Применённые продукты» с ценами и ссылками на товары
  const shown = (await catalogClosed()) ? { ...project, products: [] } : project;
  return <ProjectView project={shown} catalog={catalog} all={all} />;
}
