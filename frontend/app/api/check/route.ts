import { NextResponse } from 'next/server';
import { certifiedDevicesList } from '@/lib/devices';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get('query');

  if (!query || query.trim().length < 2) {
    return NextResponse.json({ results: [], message: "Please enter at least 2 characters to search" });
  }

  const q = query.trim().toLowerCase();
  const results = certifiedDevicesList.filter(d => 
    d.brand.toLowerCase().includes(q) ||
    d.model.toLowerCase().includes(q) ||
    d.certificate_number.toLowerCase().includes(q)
  );

  return NextResponse.json({
    results,
    total: results.length,
    query
  });
}
