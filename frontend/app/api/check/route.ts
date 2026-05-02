import { NextResponse } from 'next/server';
import { certifiedDevicesList } from '@/lib/devices';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get('query');

  if (!query || query.trim().length < 2) {
    return NextResponse.json({ results: [], message: "Please enter at least 2 characters to search" });
  }

  const q = query.trim().toLowerCase();
  const terms = q.split(/\s+/);
  const results = certifiedDevicesList.filter(d => {
    const combined = `${d.brand} ${d.model} ${d.certificate_number} ${d.category}`.toLowerCase();
    return terms.every(term => combined.includes(term));
  });

  return NextResponse.json({
    results,
    total: results.length,
    query
  });
}
