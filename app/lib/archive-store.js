import fs from 'fs';
import path from 'path';
import { get, put } from '@vercel/blob';

const archivePath = path.join(process.cwd(), 'data', 'archive.json');
const archiveBlobPathname = 'portfolio/archive.json';
const previousJBookUrl = 'https://github.com/MI1309/jbook';
const jbookUrl = 'https://jbook.my.id/';

export function hasBlobCredentials() {
  return Boolean(
    process.env.BLOB_READ_WRITE_TOKEN ||
      (process.env.BLOB_STORE_ID && process.env.VERCEL_OIDC_TOKEN),
  );
}

function readLocalArchive() {
  return normalizeArchive(JSON.parse(fs.readFileSync(archivePath, 'utf8')));
}

function normalizeArchive(archive) {
  if (!Array.isArray(archive)) {
    throw new Error('Project archive must contain a JSON array.');
  }

  return archive.map((item) => {
    const { slug, ...project } = item;
    if (project.title === 'JBook' && project.url === previousJBookUrl) {
      project.url = jbookUrl;
    }
    return project;
  });
}

export async function getArchive() {
  if (!hasBlobCredentials()) return readLocalArchive();

  const blob = await get(archiveBlobPathname, {
    access: 'public',
    useCache: false,
  });
  if (!blob) return readLocalArchive();

  return normalizeArchive(await new Response(blob.stream).json());
}

export async function saveArchive(archive) {
  const normalizedArchive = normalizeArchive(archive);
  if (hasBlobCredentials()) {
    await put(archiveBlobPathname, JSON.stringify(normalizedArchive, null, 2), {
      access: 'public',
      allowOverwrite: true,
      addRandomSuffix: false,
      contentType: 'application/json; charset=utf-8',
      cacheControlMaxAge: 60,
    });
    return 'blob';
  }

  if (process.env.NODE_ENV === 'production') {
    throw new Error('Vercel Blob is not configured for archive storage.');
  }

  fs.mkdirSync(path.dirname(archivePath), { recursive: true });
  fs.writeFileSync(archivePath, JSON.stringify(normalizedArchive, null, 2), 'utf8');
  return 'local';
}