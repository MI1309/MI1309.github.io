import fs from 'fs';
import path from 'path';
import jwt from 'jsonwebtoken';
import { NextResponse } from 'next/server';

const archivePath = path.join(process.cwd(), 'data', 'archive.json');

function getToken(request) {
  return request.cookies.get('mi_auth')?.value;
}

export async function POST(request) {
  const token = getToken(request);
  const jwtSecret = process.env.JWT_SECRET;

  if (!token || !jwtSecret) {
    return NextResponse.json({ error: 'Sesi admin tidak valid atau sudah berakhir. Silakan login kembali.' }, { status: 401 });
  }

  try {
    jwt.verify(token, jwtSecret);
  } catch (error) {
    return NextResponse.json({ error: 'Sesi admin tidak valid atau sudah berakhir. Silakan login kembali.' }, { status: 401 });
  }

  let data;
  try {
    data = await request.json();
  } catch (error) {
    return NextResponse.json({ error: 'Format data proyek tidak valid.' }, { status: 400 });
  }

  if (!Array.isArray(data)) {
    return NextResponse.json({ error: 'Data proyek harus berupa daftar.' }, { status: 400 });
  }

  const githubRepo = process.env.GITHUB_REPO;
  const githubPat = process.env.GITHUB_PAT;
  if (githubRepo && githubPat) {
    try {
      const payload = { archive: data };
      const [owner, repo] = githubRepo.split('/');
      const body = JSON.stringify({ event_type: 'update-archive', client_payload: payload });
      const response = await fetch(`https://api.github.com/repos/${owner}/${repo}/dispatches`, {
        method: 'POST',
        headers: {
          'User-Agent': 'mi1309-admin',
          'Accept': 'application/vnd.github+json',
          'Authorization': `token ${githubPat}`,
          'Content-Type': 'application/json',
        },
        body,
      });

      if (!response.ok) {
        const details = await response.text();
        return NextResponse.json({ error: 'GitHub dispatch failed', details }, { status: 500 });
      }

      return NextResponse.json({ success: true, dispatched: true });
    } catch (error) {
      console.error('Failed to dispatch archive update:', error);
      return NextResponse.json({ error: 'Gagal menghubungi GitHub untuk menyimpan perubahan.' }, { status: 502 });
    }
  }

  if (process.env.NODE_ENV === 'production') {
    return NextResponse.json(
      { error: 'Penyimpanan proyek belum dikonfigurasi. Atur GITHUB_REPO dan GITHUB_PAT di environment hosting.' },
      { status: 503 },
    );
  }

  try {
    fs.mkdirSync(path.dirname(archivePath), { recursive: true });
    fs.writeFileSync(archivePath, JSON.stringify(data, null, 2), 'utf8');
    return NextResponse.json({ success: true, dispatched: false });
  } catch (error) {
    console.error('Failed to save archive locally:', error);
    return NextResponse.json({ error: 'Gagal menyimpan data proyek di server.' }, { status: 500 });
  }
}
