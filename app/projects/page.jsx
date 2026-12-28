import Link from "next/link";
import { PageFrame } from "../components/site-chrome";
import ProjectArchive from "../components/project-archive";
import archive from "../../data/archive.json";

export const metadata = {
  title: "Proyek",
  description:
    "Proyek pengembangan web dan pembelajaran keamanan aplikasi oleh MI1309.",
  alternates: { canonical: "/projects/" },
};

export default function ProjectsPage() {
  return (
    <PageFrame section="projects">
      <div className="mi-archive-page mi-all-projects">
        <header className="mi-page-intro">
          <Link className="mi-projects-back" href="/">
            <span aria-hidden="true">←</span> MI1309
          </Link>
          <h1 className="mi-page-title">Semua Proyek</h1>
        </header>
        <ProjectArchive initialProjects={archive} mode="projects" />
      </div>
    </PageFrame>
  );
}
