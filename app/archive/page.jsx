import archive from "../../data/archive.json";
import { PageFrame } from "../components/site-chrome";
import ProjectArchive from "../components/project-archive";
export const metadata = {
  title: "Arsip Proyek",
  description:
    "Arsip proyek, eksperimen, dan tulisan Muhammad Imron tentang pengembangan web dan keamanan siber.",
  alternates: {
    canonical: "/archive/",
  },
  openGraph: {
    title: "Arsip Proyek | Muhammad Imron",
    description:
      "Arsip proyek, eksperimen, dan tulisan Muhammad Imron tentang pengembangan web dan keamanan siber.",
    url: "/archive/",
  },
};
export default function ArchivePage() {
  return (
    <PageFrame section="archive">
      <div className="mi-archive-page">
        <header className="mi-page-intro">
          <p className="mi-kicker">Proyek &amp; eksperimen</p>
          <h1 className="mi-page-title">Arsip Proyek</h1>
          <p>Catatan proyek yang dikelola melalui panel admin.</p>
        </header>
        <ProjectArchive initialProjects={archive} mode="archive" />
      </div>
    </PageFrame>
  );
}
