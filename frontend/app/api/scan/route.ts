import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  // Mock response for the scan API
  const isCertified = Math.random() > 0.5;

  if (isCertified) {
    return NextResponse.json({
      status: "Certified",
      detected_text: "Model: CP-UNC-TA21PL3",
      brand: "CP Plus",
      model: "CP-UNC-TA21PL3",
      certificate_number: "R-41503125",
      valid_until: "2028-04-10T00:00:00Z",
      category: "IP Camera"
    });
  } else {
    return NextResponse.json({
      status: "Not Certified",
      detected_text: "Unknown Device SN: 99823749"
    });
  }
}
