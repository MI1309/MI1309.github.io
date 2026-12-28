import jwt from 'jsonwebtoken';
import { NextResponse } from 'next/server';
import { hasBlobCredentials, saveArchive } from '../../lib/archive-store';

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

  try {
    if (process.env.NODE_ENV === 'production' && !hasBlobCredentials()) {
      return NextResponse.json(
        { error: 'Vercel Blob belum terhubung. Hubungkan Blob Store ke project dan environment Production.' },
        { status: 503 },
      );
    }
    const storage = await saveArchive(data);
    return NextResponse.json({ success: true, storage });
  } catch (error) {
    console.error('Failed to save archive:', error);
    return NextResponse.json({ error: 'Gagal menyimpan arsip proyek ke Vercel Blob.' }, { status: 500 });
  }
}
