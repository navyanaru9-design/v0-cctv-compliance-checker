import { certifiedDevicesList } from '@/lib/devices'
import { notFound } from 'next/navigation'
import { ShieldCheck, ArrowLeft, CheckCircle2, XCircle } from 'lucide-react'
import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'

const getDeviceImage = (category: string) => {
  const cat = (category || '').toLowerCase();
  if (cat.includes('dome')) return 'https://images.unsplash.com/photo-1557597774-9d273605dfa9?auto=format&fit=crop&w=800&q=80';
  if (cat.includes('bullet') || cat.includes('box')) return 'https://images.unsplash.com/photo-1589505705336-056ba483b879?auto=format&fit=crop&w=800&q=80';
  if (cat.includes('ptz')) return 'https://images.unsplash.com/photo-1510060950346-6014e36511b8?auto=format&fit=crop&w=800&q=80';
  if (cat.includes('nvr') || cat.includes('dvr')) return 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=800&q=80';
  return 'https://images.unsplash.com/photo-1557597774-9d273605dfa9?auto=format&fit=crop&w=800&q=80';
}

export default async function DevicePage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const deviceId = parseInt(resolvedParams.id);
  const device = certifiedDevicesList.find(d => d.id === deviceId);

  if (!device) {
    notFound();
  }

  return (
    <div className="flex min-h-screen flex-col bg-muted/10">
      <header className="sticky top-0 z-50 w-full border-b bg-primary text-primary-foreground">
        <div className="container mx-auto flex h-16 items-center px-4">
          <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <ArrowLeft className="size-5" />
            <span className="font-medium">Back to Search</span>
          </Link>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-8 max-w-5xl">
        <div className="flex flex-col md:flex-row gap-8">
          <div className="w-full md:w-1/3">
            <div className="rounded-xl overflow-hidden border bg-background shadow-sm">
              <img 
                src={getDeviceImage(device.category)} 
                alt={device.category} 
                className="w-full aspect-square object-cover"
              />
            </div>
          </div>
          
          <div className="w-full md:w-2/3 space-y-6">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <Badge variant="outline" className="text-sm bg-background">{device.category}</Badge>
                {device.certified ? (
                  <Badge className="bg-success text-success-foreground">
                    <CheckCircle2 className="mr-1 size-3" />
                    Certified
                  </Badge>
                ) : (
                  <Badge variant="destructive">
                    <XCircle className="mr-1 size-3" />
                    Not Certified
                  </Badge>
                )}
              </div>
              <h1 className="text-3xl md:text-4xl font-bold text-foreground">
                {device.brand} {device.model}
              </h1>
            </div>

            <Card className="shadow-sm">
              <CardHeader className="bg-muted/30 border-b">
                <CardTitle className="text-lg flex items-center gap-2">
                  <ShieldCheck className="size-5 text-primary" />
                  Certification Details
                </CardTitle>
                <CardDescription>BIS/STQC Compliance Information</CardDescription>
              </CardHeader>
              <CardContent className="p-6">
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-6">
                  <div>
                    <dt className="text-sm font-medium text-muted-foreground">Brand</dt>
                    <dd className="text-lg font-semibold mt-1">{device.brand}</dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-muted-foreground">Model Number</dt>
                    <dd className="text-lg font-semibold mt-1 font-mono">{device.model}</dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-muted-foreground">Certificate Number</dt>
                    <dd className="text-lg font-semibold mt-1 font-mono">{device.certificate_number}</dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-muted-foreground">Valid Until</dt>
                    <dd className="text-lg font-semibold mt-1">
                      {new Date(device.valid_until).toLocaleDateString('en-IN', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </dd>
                  </div>
                  <div className="sm:col-span-2 pt-4 border-t border-border/50">
                    <dt className="text-sm font-medium text-muted-foreground mb-3">Compliance Status</dt>
                    <dd>
                      {device.certified ? (
                        <div className="flex items-start gap-3 text-success bg-success/10 p-4 rounded-lg border border-success/20">
                          <CheckCircle2 className="size-6 shrink-0 mt-0.5" />
                          <div>
                            <p className="font-semibold text-base mb-1">Fully Compliant</p>
                            <p className="text-sm text-success/90">This device is compliant with BIS/STQC regulations and can be legally sold and used in India.</p>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-start gap-3 text-destructive bg-destructive/10 p-4 rounded-lg border border-destructive/20">
                          <XCircle className="size-6 shrink-0 mt-0.5" />
                          <div>
                            <p className="font-semibold text-base mb-1">Not Compliant</p>
                            <p className="text-sm text-destructive/90">This device is NOT compliant with BIS/STQC regulations.</p>
                          </div>
                        </div>
                      )}
                    </dd>
                  </div>
                </dl>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
