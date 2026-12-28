"use client";

import { useEffect, useState } from "react";

function getArchiveYear(item) {
  if (item.year) return item.year;
  if (!item.date) return "—";

  const date = new Date(item.date);
  return Number.isNaN(date.getTime()) ? "—" : date.getUTCFullYear();
}

function getLinkLabel(url) {
  if (!url) return "—";
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export default function ProjectArchive({ initialProjects, mode }) {
  const [projects, setProjects] = useState(initialProjects);

  useEffect(() => {
    let active = true;

    fetch("/api/archive", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Arsip proyek gagal dimuat.");
        const data = await response.json();
        if (!Array.isArray(data)) throw new Error("Format arsip tidak valid.");
        if (active) setProjects(data);
      })
      .catch(() => {
        // The bundled archive remains available for static GitHub Pages builds.
      });

    return () => {
      active = false;
    };
  }, []);

  if (mode === "projects") {
    const allProjects = projects.map((item, index) => {
      return {
        key: item.id || `${item.title}-${index}`,
        year: getArchiveYear(item),
        title: item.title,
        description: item.description,
        madeAt: item.madeAt || item.company || "—",
        technologies: item.technologies?.length
          ? item.technologies
          : [item.title.startsWith("Blog") ? "Artikel" : "Proyek"],
        url: item.url,
      };
    });

    return (
      <div className="mi-archive-table-wrap">
        {allProjects.length ? (
          <table className="mi-archive-table">
            <thead>
              <tr>
                <th scope="col">Tahun</th>
                <th scope="col">Proyek</th>
                <th scope="col">Dibuat di</th>
                <th scope="col">Teknologi</th>
                <th scope="col">Tautan</th>
              </tr>
            </thead>
            <tbody>
              {allProjects.map((project) => (
                <tr key={project.key}>
                  <td>{project.year}</td>
                  <td>
                    {project.url ? (
                      <a
                        className="mi-archive-title-link"
                        href={project.url}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {project.title}
                      </a>
                    ) : (
                      <h2 className="mi-archive-title">{project.title}</h2>
                    )}
                    {project.description ? (
                      <p className="mi-archive-description">{project.description}</p>
                    ) : null}
                  </td>
                  <td>{project.madeAt}</td>
                  <td>
                    <div className="tags">
                      {project.technologies?.map((technology) => (
                        <span className="tag" key={technology}>
                          {technology}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td>
                    {project.url ? (
                      <a className="mi-archive-link" href={project.url} target="_blank" rel="noreferrer">
                        {getLinkLabel(project.url)} ↗
                      </a>
                    ) : (
                      "—"
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="mi-empty">Belum ada proyek yang dipublikasikan.</p>
        )}
      </div>
    );
  }

  return (
    <div className="mi-archive-table-wrap">
      {projects.length === 0 ? (
        <p className="mi-empty">Belum ada item arsip yang dipublikasikan.</p>
      ) : (
        <table className="mi-archive-table">
          <thead>
            <tr>
              <th scope="col">Tahun</th>
              <th scope="col">Proyek</th>
              <th scope="col">Teknologi</th>
              <th scope="col">Tautan</th>
            </tr>
          </thead>
          <tbody>
            {projects.map((project, index) => (
              <tr key={`${project.title}-${index}`}>
                <td>
                  {project.date ? (
                    <time dateTime={project.date}>{getArchiveYear(project)}</time>
                  ) : (
                    getArchiveYear(project)
                  )}
                </td>
                <td>
                  <h2 className="mi-archive-title">{project.title}</h2>
                  <p className="mi-archive-description">{project.description}</p>
                </td>
                <td>
                  <div className="tags">
                    {[project.title.startsWith("Blog") ? "Artikel" : "Proyek"].map((technology) => (
                      <span className="tag" key={technology}>
                        {technology}
                      </span>
                    ))}
                  </div>
                </td>
                <td>
                  {project.url ? (
                    <a className="mi-archive-link" href={project.url} target="_blank" rel="noreferrer">
                      {getLinkLabel(project.url)} ↗
                    </a>
                  ) : (
                    "—"
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
