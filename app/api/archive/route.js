import jwt from 'jsonwebtoken';
import { NextResponse } from 'next/server';
import { getArchive, hasBlobCredentials, saveArchive } from '../../lib/archive-store';

function getToken(request) {
  return request.cookies.get('mi_auth')?.value;
}

export async function GET() {
  try {
    const data = await getArchive();
    return NextResponse.json(data, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    console.error('Failed to read archive:', error);
    return NextResponse.json({ error: 'Arsip proyek gagal dimuat.' }, { status: 500 });
  }
}

export async function POST(request) {
  const token = getToken(request);
  const jwtSecret = process.env.JWT_SECRET;

  if (!token || !jwtSecret) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    jwt.verify(token, jwtSecret);
  } catch {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let data;
  try {
    data = await request.json();
  } catch {
    return NextResponse.json({ error: 'Format data proyek tidak valid.' }, { status: 400 });
  }
  if (!Array.isArray(data)) {
    return NextResponse.json({ error: 'Data proyek harus berupa daftar.' }, { status: 400 });
  }

  try {
    const storage = await saveArchive(data);
    return NextResponse.json({ success: true, storage });
  } catch (error) {
    console.error('Failed to save archive:', error);
    if (process.env.NODE_ENV === 'production' && !hasBlobCredentials()) {
      return NextResponse.json(
        { error: 'Vercel Blob belum terhubung. Hubungkan Blob Store ke project dan environment Production.' },
        { status: 503 },
      );
    }
    return NextResponse.json({ error: 'Arsip proyek gagal disimpan.' }, { status: 500 });
  }
}
