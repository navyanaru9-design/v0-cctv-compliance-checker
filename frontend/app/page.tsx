'use client'

import { useState, useRef, useEffect } from 'react'
import useSWR from 'swr'
import { certifiedDevicesList } from '@/lib/devices'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Search, Shield, ShieldCheck, ShieldX, AlertTriangle, CheckCircle2, XCircle, Database, Camera, MessageSquare, X, Send, UploadCloud, LogOut, User, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useSession, signIn, signOut } from "next-auth/react"
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Spinner } from '@/components/ui/spinner'

interface Device {
  id: number
  brand: string
  model: string
  certificate_number: string
  category: string
  valid_until: string
  certified: boolean
}

interface DevicesResponse {
  devices: Device[]
  total: number
}

interface CheckResponse {
  results: Device[]
  total: number
  query: string
  message?: string
}

interface ScanResponse {
  status: string
  detected_text?: string
  brand?: string
  model?: string
  certificate_number?: string
  valid_until?: string
  category?: string
}

interface HistoryItem {
  id: string
  type: 'scan' | 'search'
  query?: string
  brand?: string
  model?: string
  certificate_number?: string
  status: 'Certified' | 'Not Certified' | 'Error'
  timestamp: number
}

const fetcher = (url: string) => fetch(url).then(res => res.json())

function Navbar({ forcedLogin = false }: { forcedLogin?: boolean }) {
  const { data: session, status } = useSession()
  const [showLogin, setShowLogin] = useState(false)
  const isLoginVisible = forcedLogin || showLogin

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b bg-primary text-primary-foreground">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <Shield className="size-8" />
            <div>
              <h1 className="text-lg font-bold leading-tight">CCTV Compliance Checker</h1>
              <p className="text-xs text-primary-foreground/80">Government of India Initiative</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-2xl" role="img" aria-label="India Flag">🇮🇳</span>
              <Badge variant="secondary" className="hidden sm:inline-flex bg-primary-foreground/10 text-primary-foreground border-primary-foreground/20">
                <Database className="mr-1 size-3" />
                Powered by BIS Database
              </Badge>
            </div>

            {status === "loading" ? (
              <div className="size-8 rounded-full bg-primary-foreground/20 animate-pulse" />
            ) : session ? (
              <div className="flex items-center gap-3">
                {session.user?.image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={session.user.image} alt="Profile" className="size-8 rounded-full border border-primary-foreground/20" />
                )}
                <span className="text-sm font-medium hidden sm:inline-block">{session.user?.name}</span>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => signOut()}
                  className="hover:bg-primary-foreground/10 text-primary-foreground"
                  title="Logout"
                >
                  <LogOut className="size-5" />
                </Button>
              </div>
            ) : (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setShowLogin(true)}
                className="bg-primary-foreground text-primary hover:bg-primary-foreground/90 font-medium"
              >
                Login
              </Button>
            )}
          </div>
        </div>
      </header>

      {isLoginVisible && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-cover bg-center"
          style={{ backgroundImage: "url('https://images.unsplash.com/photo-1557597774-9d273605dfa9?auto=format&fit=crop&w=1920&q=80')" }}
        >
          <div className="absolute inset-0 bg-background/60 backdrop-blur-sm"></div>
          <Card className="w-full max-w-md shadow-2xl overflow-hidden border-2 border-primary/20 relative z-10">
            <CardHeader className="flex flex-row items-center justify-between p-4 bg-primary text-primary-foreground space-y-0">
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <Shield className="size-5" /> Login
              </CardTitle>
              {!forcedLogin && (
                <Button variant="ghost" size="icon" onClick={() => setShowLogin(false)} className="size-8 hover:bg-primary-foreground/10 text-primary-foreground">
                  <X className="size-4" />
                </Button>
              )}
            </CardHeader>
            <CardContent className="p-6">
              <div className="flex flex-col items-center justify-center py-4">
                <Button
                  onClick={() => signIn('google')}
                  variant="outline"
                  className="w-full flex items-center justify-center gap-3 h-12 text-base font-medium hover:bg-slate-50"
                >
                  <svg viewBox="0 0 24 24" className="size-5">
                    <path
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      fill="#4285F4"
                    />
                    <path
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      fill="#34A853"
                    />
                    <path
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                      fill="#FBBC05"
                    />
                    <path
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                      fill="#EA4335"
                    />
                  </svg>
                  Continue with Google
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </>
  )
}

function WarningBanner() {
  return (
    <div className="w-full bg-warning text-warning-foreground">
      <div className="container mx-auto flex items-center justify-center gap-2 px-4 py-2.5 text-center text-sm font-medium">
        <AlertTriangle className="size-4 shrink-0" />
        <span>Only BIS/STQC certified devices can be legally sold in India after April 1, 2026</span>
      </div>
    </div>
  )
}

function HeroSection({
  searchQuery,
  setSearchQuery,
  onSearch,
  isSearching,
  scanFile,
  setScanFile,
  onScan,
  isScanning,
  onClearSearch
}: {
  searchQuery: string
  setSearchQuery: (q: string) => void
  onSearch: () => void
  isSearching: boolean
  scanFile: File | null
  setScanFile: (file: File | null) => void
  onScan: () => void
  isScanning: boolean
  onClearSearch: () => void
}) {
  const [isDragging, setIsDragging] = useState(false)
  const [isCameraOpen, setIsCameraOpen] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      setScanFile(e.dataTransfer.files[0])
    }
  }

  const startCamera = async () => {
    setIsCameraOpen(true)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        videoRef.current.play()
      }
    } catch (err) {
      console.error("Error accessing camera:", err)
      alert("Could not access camera. Please check permissions.")
      setIsCameraOpen(false)
    }
  }

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream
      stream.getTracks().forEach(track => track.stop())
      videoRef.current.srcObject = null
    }
    setIsCameraOpen(false)
  }

  const capturePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas')
      canvas.width = videoRef.current.videoWidth
      canvas.height = videoRef.current.videoHeight
      const ctx = canvas.getContext('2d')
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0)
        canvas.toBlob(blob => {
          if (blob) {
            const file = new File([blob], "camera-capture.jpg", { type: "image/jpeg" })
            setScanFile(file)
            stopCamera()
          }
        }, "image/jpeg")
      }
    }
  }

  useEffect(() => {
    return () => {
      stopCamera()
    }
  }, [])

  return (
    <section className="border-b bg-gradient-to-b from-primary/5 to-background py-12 md:py-20">
      <div className="container mx-auto px-4 text-center">
        <div className="mx-auto max-w-3xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary">
            <ShieldCheck className="size-4" />
            BIS/STQC Certification Mandate
          </div>
          <h2 className="mb-4 text-3xl font-bold tracking-tight text-foreground md:text-4xl lg:text-5xl text-balance">
            Check Your CCTV Compliance
          </h2>
          <p className="mb-8 text-lg text-muted-foreground text-pretty">
            Verify if your CCTV devices meet the mandatory BIS/STQC certification requirements
            as per the Government of India directive effective from April 1, 2026.
          </p>

          <div className="mx-auto flex max-w-xl flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Enter brand name or model number..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && onSearch()}
                className="h-12 pl-10 pr-10 text-base"
              />
              {searchQuery && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute right-2 top-1/2 -translate-y-1/2 size-8 hover:bg-transparent text-muted-foreground hover:text-foreground"
                  onClick={onClearSearch}
                  title="Clear search"
                >
                  <X className="size-4" />
                </Button>
              )}
            </div>
            <Button
              onClick={onSearch}
              disabled={isSearching || searchQuery.length < 2}
              className="h-12 px-8"
            >
              {isSearching ? (
                <>
                  <Spinner className="mr-2" />
                  Checking...
                </>
              ) : (
                <>
                  <ShieldCheck className="mr-2 size-5" />
                  Check Compliance
                </>
              )}
            </Button>
          </div>

          <div className="mx-auto mt-6 max-w-xl flex items-center justify-center">
            <div className="w-full flex items-center gap-2 py-2">
              <div className="h-px bg-border flex-1"></div>
              <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider">OR SCAN LABEL</span>
              <div className="h-px bg-border flex-1"></div>
            </div>
          </div>

          <div
            className={`mx-auto mt-4 max-w-xl rounded-xl border-2 border-dashed p-6 transition-colors ${isDragging ? 'border-primary bg-primary/10' : 'border-border bg-background/50 hover:bg-background/80'
              }`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <div className="flex flex-col items-center justify-center gap-5 text-center sm:flex-row sm:text-left">
              <div className="hidden sm:flex size-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                <UploadCloud className="size-6" />
              </div>
              <div className="flex-1 space-y-1">
                <p className="text-sm font-medium">Upload or scan your camera label</p>
                <p className="text-xs text-muted-foreground">Drag & drop an image, or choose an option below</p>
              </div>

              <div className="flex flex-row gap-2 w-full sm:w-auto">
                <div className="relative flex-1 sm:flex-none">
                  <Input
                    type="file"
                    accept="image/png, image/jpeg, image/*"
                    onChange={(e) => setScanFile(e.target.files?.[0] || null)}
                    className="absolute inset-0 z-10 w-full h-full opacity-0 cursor-pointer"
                    title="Upload File"
                  />
                  <Button type="button" variant="outline" className="w-full relative pointer-events-none gap-2">
                    <UploadCloud className="size-4" />
                    File
                  </Button>
                </div>
                <div className="relative flex-1 sm:flex-none">
                  <Input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={(e) => setScanFile(e.target.files?.[0] || null)}
                    className="absolute inset-0 z-10 w-full h-full opacity-0 cursor-pointer sm:hidden"
                    title="Take Photo"
                  />
                  <Button type="button" className="w-full gap-2" onClick={startCamera}>
                    <Camera className="size-4" />
                    Camera
                  </Button>
                </div>
              </div>
            </div>

            {scanFile && (
              <div className="mt-4 flex items-center justify-between rounded-md border bg-muted/50 p-3">
                <span className="text-sm font-medium truncate max-w-[200px] sm:max-w-xs" title={scanFile.name}>{scanFile.name}</span>
                <Button
                  onClick={onScan}
                  disabled={isScanning}
                  size="sm"
                >
                  {isScanning ? (
                    <>
                      <Spinner className="mr-2 size-3" /> Scanning...
                    </>
                  ) : (
                    <>
                      <Camera className="mr-2 size-3" /> Scan Now
                    </>
                  )}
                </Button>
              </div>
            )}
          </div>

          <p className="mt-6 text-sm text-muted-foreground">
            Try searching: Hikvision, CP Plus, Dahua, Honeywell, Bosch, Axis, Godrej
          </p>
        </div>
      </div>

      {isCameraOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4">
          <Card className="w-full max-w-lg shadow-xl overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between p-4 bg-muted/50 space-y-0">
              <CardTitle className="text-base font-medium">Scan Label</CardTitle>
              <Button variant="ghost" size="icon" onClick={stopCamera} className="size-8">
                <X className="size-4" />
              </Button>
            </CardHeader>
            <CardContent className="p-0 relative bg-black flex flex-col items-center justify-center min-h-[300px]">
              <video
                ref={videoRef}
                className="w-full max-h-[60vh] object-contain"
                playsInline
                muted
                autoPlay
              />
              <div className="absolute bottom-4 left-0 right-0 flex justify-center">
                <Button
                  size="icon"
                  className="rounded-full size-16 p-0 border-4 border-white/50 shadow-lg hover:border-white hover:scale-105 transition-all bg-primary/80 backdrop-blur-md"
                  onClick={capturePhoto}
                >
                  <Camera className="size-8 text-white" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </section>
  )
}

const getAlternatives = (category?: string) => {
  let alts = certifiedDevicesList.filter(d => d.certified && d.category === category);
  if (alts.length < 3) {
    alts = [...alts, ...certifiedDevicesList.filter(d => d.certified && !alts.includes(d))];
  }
  return alts.slice(0, 3);
}

function ResultCard({ results, query }: { results: Device[], query: string }) {
  if (results.length === 0) {
    return (
      <Card className="border-destructive/30 bg-destructive/5">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="flex size-12 items-center justify-center rounded-full bg-destructive/10">
              <ShieldX className="size-6 text-destructive" />
            </div>
            <div>
              <CardTitle className="text-destructive">No Certified Devices Found</CardTitle>
              <CardDescription>
                No BIS/STQC certified devices match your search for &quot;{query}&quot;
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            This device may not be certified. Please check the exact brand and model name,
            or contact the manufacturer for certification details.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold">
        Found {results.length} certified device{results.length > 1 ? 's' : ''} for &quot;{query}&quot;
      </h3>
      {results.map((device) => (
        <Card
          key={device.id}
          className={device.certified
            ? "border-success/30 bg-success/5"
            : "border-destructive/30 bg-destructive/5"
          }
        >
          <CardHeader>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex items-center gap-3">
                <div className={`flex size-12 items-center justify-center rounded-full ${device.certified ? 'bg-success/10' : 'bg-destructive/10'
                  }`}>
                  {device.certified ? (
                    <CheckCircle2 className="size-6 text-success" />
                  ) : (
                    <XCircle className="size-6 text-destructive" />
                  )}
                </div>
                <div>
                  <CardTitle className={device.certified ? 'text-success' : 'text-destructive'}>
                    {device.certified ? 'Certified' : 'Not Certified'}
                  </CardTitle>
                  <CardDescription>BIS/STQC Compliance Status</CardDescription>
                </div>
              </div>
              <Badge
                variant={device.certified ? 'default' : 'destructive'}
                className={device.certified ? 'bg-success text-success-foreground' : ''}
              >
                {device.certified ? 'Verified' : 'Unverified'}
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-6">
              <Link href={`/device/${device.id}`} className="shrink-0 group cursor-pointer block w-full sm:w-auto">
                <div className="h-48 sm:h-32 sm:w-32 rounded-lg border bg-muted overflow-hidden relative">
                  <img src={getDeviceImage(device.category)} alt={device.category} className="w-full h-full object-cover transition-transform group-hover:scale-105" />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
                </div>
              </Link>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 flex-1">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Brand</p>
                  <p className="text-base font-semibold">
                    <Link href={`/device/${device.id}`} className="hover:underline">{device.brand}</Link>
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Model</p>
                  <p className="text-base font-semibold">
                    <Link href={`/device/${device.id}`} className="hover:underline">{device.model}</Link>
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Certificate Number</p>
                  <p className="text-base font-semibold font-mono">{device.certificate_number}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Valid Until</p>
                  <p className="text-base font-semibold">
                    {new Date(device.valid_until).toLocaleDateString('en-IN', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                </div>
                <div className="sm:col-span-2 lg:col-span-3">
                  <p className="text-sm font-medium text-muted-foreground">Category</p>
                  <Badge variant="outline" className="mt-1">{device.category}</Badge>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-border/50">
              {device.certified ? (
                <div className="space-y-2 text-sm text-success">
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="size-4 mt-0.5 shrink-0" />
                    <p>This device is compliant with BIS/STQC regulations</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="size-4 mt-0.5 shrink-0" />
                    <p>It can be legally sold and used in India</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="size-4 mt-0.5 shrink-0" />
                    <p>Certification is valid until {new Date(device.valid_until).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="space-y-2 text-sm text-destructive">
                    <div className="flex items-start gap-2">
                      <AlertTriangle className="size-4 mt-0.5 shrink-0" />
                      <p className="font-medium">This device is not compliant</p>
                    </div>
                    <div className="flex items-start gap-2">
                      <AlertTriangle className="size-4 mt-0.5 shrink-0" />
                      <p className="font-medium">Selling after April 1, 2026 may be illegal</p>
                    </div>
                  </div>
                  
                  <div className="pt-4 border-t border-destructive/20">
                    <h4 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                      <ShieldCheck className="size-4 text-success" /> 
                      Suggested Alternatives
                    </h4>
                    <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
                      {getAlternatives(device.category).map((alt) => (
                        <div key={alt.id} className="bg-background rounded-md p-3 border shadow-sm">
                          <p className="font-semibold text-sm">{alt.brand}</p>
                          <p className="text-xs text-muted-foreground truncate" title={alt.model}>{alt.model}</p>
                          <Badge variant="outline" className="mt-2 text-[10px] h-5 px-1">{alt.category}</Badge>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

function ScanResultCard({ result }: { result: ScanResponse }) {
  const isCertified = result.status === "Certified"
  const isError = result.status === "Error"
  const matchedDevice = isCertified ? certifiedDevicesList.find(d => d.brand === result.brand && d.model === result.model) : null;

  if (isError) {
    return (
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Scan Result</h3>
        <Card className="border-destructive/30 bg-destructive/5">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="flex size-12 items-center justify-center rounded-full bg-destructive/10">
                <AlertTriangle className="size-6 text-destructive" />
              </div>
              <div>
                <CardTitle className="text-destructive">Scan Failed</CardTitle>
                <CardDescription>{result.detected_text || "An error occurred during scanning"}</CardDescription>
              </div>
            </div>
          </CardHeader>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold">Scan Result</h3>
      <Card className={isCertified ? "border-success/30 bg-success/5" : "border-destructive/30 bg-destructive/5"}>
        <CardHeader>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-center gap-3">
              <div className={`flex size-12 items-center justify-center rounded-full ${isCertified ? 'bg-success/10' : 'bg-destructive/10'
                }`}>
                {isCertified ? (
                  <CheckCircle2 className="size-6 text-success" />
                ) : (
                  <XCircle className="size-6 text-destructive" />
                )}
              </div>
              <div>
                <CardTitle className={isCertified ? 'text-success' : 'text-destructive'}>
                  {isCertified ? 'Certified' : 'Not Certified'}
                </CardTitle>
                <CardDescription>BIS/STQC Compliance Status</CardDescription>
              </div>
            </div>
            <Badge
              variant={isCertified ? 'default' : 'destructive'}
              className={isCertified ? 'bg-success text-success-foreground' : ''}
            >
              {isCertified ? 'Verified' : 'Unverified'}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {result.detected_text && (
              <div className="rounded-md bg-background/50 p-3 text-sm border">
                <p className="font-medium text-muted-foreground mb-1">Detected Text:</p>
                <p className="font-mono">{result.detected_text}</p>
              </div>
            )}

            {isCertified && (
              <div className="flex flex-col sm:flex-row gap-6 pt-2">
                {result.category && (
                  <div className="shrink-0 w-full sm:w-auto">
                    {matchedDevice ? (
                      <Link href={`/device/${matchedDevice.id}`} className="group cursor-pointer block">
                        <div className="h-48 sm:h-32 sm:w-32 rounded-lg border bg-muted overflow-hidden relative">
                          <img src={getDeviceImage(result.category)} alt={result.category} className="w-full h-full object-cover transition-transform group-hover:scale-105" />
                          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
                        </div>
                      </Link>
                    ) : (
                      <div className="h-48 sm:h-32 sm:w-32 rounded-lg border bg-muted overflow-hidden">
                        <img src={getDeviceImage(result.category)} alt={result.category} className="w-full h-full object-cover" />
                      </div>
                    )}
                  </div>
                )}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 flex-1">
                  {result.brand && (
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Brand</p>
                      <p className="text-base font-semibold">
                        {matchedDevice ? (
                          <Link href={`/device/${matchedDevice.id}`} className="hover:underline">{result.brand}</Link>
                        ) : result.brand}
                      </p>
                    </div>
                  )}
                  {result.model && (
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Model</p>
                      <p className="text-base font-semibold">
                        {matchedDevice ? (
                          <Link href={`/device/${matchedDevice.id}`} className="hover:underline">{result.model}</Link>
                        ) : result.model}
                      </p>
                    </div>
                  )}
                  {result.certificate_number && (
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Certificate No.</p>
                      <p className="text-base font-semibold font-mono">{result.certificate_number}</p>
                    </div>
                  )}
                  {result.valid_until && (
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Valid Until</p>
                      <p className="text-base font-semibold">
                        {new Date(result.valid_until).toLocaleDateString('en-IN', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </p>
                    </div>
                  )}
                  {result.category && (
                    <div className="sm:col-span-2 lg:col-span-3">
                      <p className="text-sm font-medium text-muted-foreground">Category</p>
                      <Badge variant="outline" className="mt-1">{result.category}</Badge>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="mt-6 pt-6 border-t border-border/50">
              {isCertified ? (
                <div className="space-y-2 text-sm text-success">
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="size-4 mt-0.5 shrink-0" />
                    <p>This device is compliant with BIS/STQC regulations</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="size-4 mt-0.5 shrink-0" />
                    <p>It can be legally sold and used in India</p>
                  </div>
                  {result.valid_until && (
                    <div className="flex items-start gap-2">
                      <CheckCircle2 className="size-4 mt-0.5 shrink-0" />
                      <p>Certification is valid until {new Date(result.valid_until).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="space-y-2 text-sm text-destructive">
                    <div className="flex items-start gap-2">
                      <AlertTriangle className="size-4 mt-0.5 shrink-0" />
                      <p className="font-medium">This device is not compliant</p>
                    </div>
                    <div className="flex items-start gap-2">
                      <AlertTriangle className="size-4 mt-0.5 shrink-0" />
                      <p className="font-medium">Selling after April 1, 2026 may be illegal</p>
                    </div>
                  </div>
                  
                  <div className="pt-4 border-t border-destructive/20">
                    <h4 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                      <ShieldCheck className="size-4 text-success" /> 
                      Suggested Alternatives
                    </h4>
                    <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
                      {getAlternatives(result.category).map((alt) => (
                        <div key={alt.id} className="bg-background rounded-md p-3 border shadow-sm">
                          <p className="font-semibold text-sm">{alt.brand}</p>
                          <p className="text-xs text-muted-foreground truncate" title={alt.model}>{alt.model}</p>
                          <Badge variant="outline" className="mt-2 text-[10px] h-5 px-1">{alt.category}</Badge>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

const getDeviceImage = (category: string) => {
  const cat = (category || '').toLowerCase();
  if (cat.includes('dome')) return 'https://images.unsplash.com/photo-1557597774-9d273605dfa9?auto=format&fit=crop&w=100&q=80';
  if (cat.includes('bullet') || cat.includes('box')) return 'https://images.unsplash.com/photo-1589505705336-056ba483b879?auto=format&fit=crop&w=100&q=80';
  if (cat.includes('ptz')) return 'https://images.unsplash.com/photo-1510060950346-6014e36511b8?auto=format&fit=crop&w=100&q=80';
  if (cat.includes('nvr') || cat.includes('dvr')) return 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=100&q=80';
  return 'https://images.unsplash.com/photo-1557597774-9d273605dfa9?auto=format&fit=crop&w=100&q=80';
}

function DevicesTable({ devices, isLoading, onDeviceClick }: { devices: Device[], isLoading: boolean, onDeviceClick?: (device: Device) => void }) {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Spinner className="size-8" />
        <span className="ml-3 text-muted-foreground">Loading certified devices...</span>
      </div>
    )
  }

  return (
    <div className="rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50">
            <TableHead>Status</TableHead>
            <TableHead>Brand & Image</TableHead>
            <TableHead>Model</TableHead>
            <TableHead className="hidden md:table-cell">Certificate No.</TableHead>
            <TableHead className="hidden lg:table-cell">Category</TableHead>
            <TableHead className="hidden sm:table-cell">Valid Until</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {devices.map((device) => (
            <TableRow 
              key={device.id} 
              onClick={() => onDeviceClick && onDeviceClick(device)}
              className={onDeviceClick ? "cursor-pointer hover:bg-muted/50 transition-colors" : ""}
            >
              <TableCell>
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
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-3">
                  <Link 
                    href={`/device/${device.id}`} 
                    className="size-10 rounded-md overflow-hidden bg-muted flex-shrink-0 border hover:opacity-80 transition-opacity block cursor-pointer"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <img src={getDeviceImage(device.category)} alt={device.category} className="w-full h-full object-cover" />
                  </Link>
                  <span className="font-medium">
                    <Link 
                      href={`/device/${device.id}`} 
                      className="hover:underline cursor-pointer"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {device.brand}
                    </Link>
                  </span>
                </div>
              </TableCell>
              <TableCell className="font-mono text-sm">{device.model}</TableCell>
              <TableCell className="hidden font-mono text-sm md:table-cell">
                {device.certificate_number}
              </TableCell>
              <TableCell className="hidden lg:table-cell">
                <Badge variant="outline">{device.category}</Badge>
              </TableCell>
              <TableCell className="hidden sm:table-cell">
                {new Date(device.valid_until).toLocaleDateString('en-IN')}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

function Footer() {
  return (
    <footer className="border-t bg-muted/30 py-8">
      <div className="container mx-auto px-4">
        <div className="flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
          <div className="flex items-center gap-2">
            <Shield className="size-5 text-primary" />
            <span className="text-sm font-medium">CCTV Compliance Checker</span>
          </div>
          <p className="text-sm text-muted-foreground">
            Data sourced from Bureau of Indian Standards (BIS) and STQC Directorate
          </p>
          <Badge variant="secondary" className="gap-1">
            <Database className="size-3" />
            Powered by BIS Database
          </Badge>
        </div>
        <div className="mt-6 flex flex-col sm:flex-row items-center justify-between border-t pt-6 text-sm text-muted-foreground">
          <p className="text-center sm:text-left mb-4 sm:mb-0">
            This is a demonstration application. For official certification verification,
            please visit the official BIS website.
          </p>
          <a
            href="https://forms.gle/rMGarGuMear3Aceh9"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground h-9 px-4 py-2"
          >
            Submit Query
          </a>
        </div>
      </div>
    </footer>
  )
}

function HistorySection({ history, onClear, onItemClick }: { history: HistoryItem[], onClear: () => void, onItemClick: (item: HistoryItem) => void }) {
  const { data: session } = useSession()

  if (history.length === 0) return null

  return (
    <section className="py-12 border-t bg-muted/10">
      <div className="container mx-auto px-4">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <Database className="size-6 text-primary" />
              Your Scan & Check History
            </h2>
            <p className="text-muted-foreground mt-1">
              Devices checked by {session?.user?.name || 'you'}
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={onClear} className="text-destructive hover:bg-destructive/10 hover:text-destructive">
            Clear History
          </Button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {history.map((item) => (
            <Card 
              key={item.id} 
              className="relative overflow-hidden cursor-pointer hover:shadow-md transition-shadow group"
              onClick={() => onItemClick(item)}
            >
              <div className={`absolute top-0 left-0 w-1 h-full ${item.status === 'Certified' ? 'bg-success' : item.status === 'Error' ? 'bg-muted-foreground' : 'bg-destructive'} group-hover:w-2 transition-all`} />
              <CardContent className="p-4 pl-5">
                <div className="flex justify-between items-start mb-2">
                  <Badge variant="outline" className="text-xs">
                    {item.type === 'scan' ? <Camera className="size-3 mr-1" /> : <Search className="size-3 mr-1" />}
                    {item.type === 'scan' ? 'Scanned' : 'Searched'}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    {new Date(item.timestamp).toLocaleString()}
                  </span>
                </div>

                {item.query && (
                  <p className="text-sm font-medium mb-1">Query: "{item.query}"</p>
                )}

                {item.brand || item.model ? (
                  <div className="mb-2">
                    <p className="font-semibold text-lg">{item.brand || 'Unknown Brand'} {item.model || ''}</p>
                    {item.certificate_number && (
                      <p className="text-xs font-mono text-muted-foreground mt-1">Cert: {item.certificate_number}</p>
                    )}
                  </div>
                ) : (
                  <p className="font-medium text-muted-foreground mb-2 italic">Device details not identified</p>
                )}

                <Badge
                  variant={item.status === 'Certified' ? 'default' : item.status === 'Error' ? 'secondary' : 'destructive'}
                  className={item.status === 'Certified' ? 'bg-success/10 text-success hover:bg-success/20 border-success/20' : item.status === 'Error' ? '' : 'bg-destructive/10 text-destructive hover:bg-destructive/20 border-destructive/20'}
                >
                  {item.status}
                </Badge>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}

function ChatbotWidget() {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState<{ role: string, text: string }[]>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [language, setLanguage] = useState('English')

  const translations: Record<string, { greeting: string, suggestions: string[], placeholder: string }> = {
    English: {
      greeting: "Hi! Ask me anything about CCTV cameras or BIS certification.",
      suggestions: [
        "What is BIS certification?",
        "Which CCTV brands are certified?",
        "How to check my camera model?",
      ],
      placeholder: "Type your message..."
    },
    Hindi: {
      greeting: "नमस्ते! सीसीटीवी कैमरे या बीआईएस प्रमाणीकरण के बारे में कुछ भी पूछें।",
      suggestions: [
        "बीआईएस प्रमाणीकरण क्या है?",
        "कौन से सीसीटीवी ब्रांड प्रमाणित हैं?",
        "अपने कैमरा मॉडल की जांच कैसे करें?",
      ],
      placeholder: "अपना संदेश लिखें..."
    },
    Telugu: {
      greeting: "నమస్కారం! సీసీటీవీ కెమెరాలు లేదా BIS సర్టిఫికేషన్ గురించి ఏదైనా అడగండి.",
      suggestions: [
        "BIS సర్టిఫికేషన్ అంటే ఏమిటి?",
        "ఏ సీసీటీవీ బ్రాండ్‌లు సర్టిఫై చేయబడ్డాయి?",
        "నా కెమెరా మోడల్‌ని ఎలా చెక్ చేయాలి?",
      ],
      placeholder: "మీ సందేశాన్ని టైప్ చేయండి..."
    }
  }

  const currentLang = translations[language] || translations['English']

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim() || isLoading) return
    const userMessage = { role: 'user', text: textToSend }
    setMessages(prev => [...prev, userMessage])
    if (textToSend === input) setInput('')
    setIsLoading(true)

    try {
      const apiKey = "AIzaSyAmt9OPgbzQh-gX33MeZEUxRDPBw4MB9GY"
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`

      const contents = [...messages, userMessage].map(msg => ({
        role: msg.role === 'user' ? 'user' : 'model',
        parts: [{ text: msg.text }]
      }))

      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: `You are a helpful expert guide about CCTV cameras. Answer questions related to CCTV, models, BIS/STQC certification. Keep responses concise. CRITICAL INSTRUCTION: You MUST reply ENTIRELY in ${language}, regardless of the language the user speaks. Translate your final response to ${language} before answering.` }]
          },
          contents: contents
        })
      })

      const data = await response.json()
      if (data.candidates && data.candidates[0].content.parts[0].text) {
        setMessages(prev => [...prev, { role: 'model', text: data.candidates[0].content.parts[0].text }])
      } else {
        setMessages(prev => [...prev, { role: 'model', text: "Sorry, I couldn't understand that." }])
      }
    } catch (error) {
      console.error(error)
      setMessages(prev => [...prev, { role: 'model', text: "Error connecting to the AI." }])
    } finally {
      setIsLoading(false)
    }
  }

  const sendMessage = () => handleSend(input)

  return (
    <>
      {!isOpen && (
        <Button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 size-14 rounded-full shadow-lg"
        >
          <MessageSquare className="size-6" />
        </Button>
      )}
      {isOpen && (
        <Card className="fixed bottom-6 right-6 w-80 sm:w-96 shadow-xl z-50 flex flex-col h-[500px] max-h-[80vh]">
          <CardHeader className="p-4 border-b bg-primary text-primary-foreground rounded-t-xl flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <MessageSquare className="size-4" /> Smart Assistant
            </CardTitle>
            <div className="flex items-center gap-1">
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="text-xs bg-primary-foreground/10 border-none rounded text-primary-foreground focus:ring-0 cursor-pointer p-1 mr-1"
              >
                <option value="English" className="text-black">English</option>
                <option value="Hindi" className="text-black">Hindi</option>
                <option value="Telugu" className="text-black">Telugu</option>
              </select>
              <Button variant="ghost" size="icon" className="size-8 hover:bg-primary-foreground/10 text-primary-foreground" onClick={() => setMessages([])} title="New Chat">
                <Plus className="size-4" />
              </Button>
              <Button variant="ghost" size="icon" className="size-8 hover:bg-primary-foreground/10 text-primary-foreground" onClick={() => setIsOpen(false)} title="Close">
                <X className="size-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto p-4 space-y-4 bg-muted/20">
            {messages.length === 0 && (
              <div className="flex flex-col items-center gap-3 mt-4">
                <div className="text-center text-sm text-muted-foreground mb-2">
                  {currentLang.greeting}
                </div>
                <div className="flex flex-wrap justify-center gap-2">
                  {currentLang.suggestions.map((q, idx) => (
                    <Badge
                      key={idx}
                      variant="secondary"
                      className="cursor-pointer hover:bg-primary/20 text-xs py-1.5 px-3 font-normal text-center"
                      onClick={() => handleSend(q)}
                    >
                      {q}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] rounded-lg px-3 py-2 text-sm ${msg.role === 'user'
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted border border-border'
                  }`}>
                  {msg.text}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-muted border border-border rounded-lg px-3 py-2 text-sm flex items-center gap-2">
                  <Spinner className="size-3" /> Thinking...
                </div>
              </div>
            )}
          </CardContent>
          <div className="p-3 border-t bg-background rounded-b-xl flex gap-2">
            <Input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && sendMessage()}
              placeholder={currentLang.placeholder}
              className="flex-1"
            />
            <Button size="icon" onClick={sendMessage} disabled={isLoading || !input.trim()}>
              <Send className="size-4" />
            </Button>
          </div>
        </Card>
      )}
    </>
  )
}

export default function Home() {
  const { data: session, status } = useSession()
  const userEmail = session?.user?.email
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState('')
  const [searchTerm, setSearchTerm] = useState('')

  const [scanFile, setScanFile] = useState<File | null>(null)
  const [isScanning, setIsScanning] = useState(false)
  const [scanResult, setScanResult] = useState<ScanResponse | null>(null)

  const [history, setHistory] = useState<HistoryItem[]>([])
  const lastAddedSearch = useRef<string>('')

  useEffect(() => {
    if (userEmail) {
      const stored = localStorage.getItem(`cctv_history_${userEmail}`)
      if (stored) {
        try {
          setHistory(JSON.parse(stored))
        } catch (e) { }
      }
    }
  }, [userEmail])

  const addToHistory = (item: Omit<HistoryItem, 'id' | 'timestamp'>) => {
    if (!userEmail) return
    const newItem: HistoryItem = {
      ...item,
      id: Math.random().toString(36).substr(2, 9),
      timestamp: Date.now()
    }
    setHistory(prev => {
      if (prev.length > 0 && prev[0].type === item.type && prev[0].query === item.query && prev[0].brand === item.brand && prev[0].model === item.model) {
        return prev;
      }
      const updated = [newItem, ...prev].slice(0, 50)
      localStorage.setItem(`cctv_history_${userEmail}`, JSON.stringify(updated))
      return updated
    })
  }

  const clearHistory = () => {
    if (!userEmail) return
    localStorage.removeItem(`cctv_history_${userEmail}`)
    setHistory([])
  }

  const devicesData = { devices: certifiedDevicesList, total: certifiedDevicesList.length }
  const isLoadingDevices = false

  const { data: searchResults, isLoading: isSearching } = useSWR<CheckResponse>(
    searchTerm.length >= 2 ? `/api/check?query=${encodeURIComponent(searchTerm)}` : null,
    fetcher
  )

  useEffect(() => {
    if (searchResults && searchTerm && lastAddedSearch.current !== searchTerm) {
      lastAddedSearch.current = searchTerm
      if (searchResults.results.length > 0) {
        const device = searchResults.results[0]
        addToHistory({
          type: 'search',
          query: searchTerm,
          brand: device.brand,
          model: device.model,
          certificate_number: device.certificate_number,
          status: device.certified ? 'Certified' : 'Not Certified'
        })
      } else {
        addToHistory({
          type: 'search',
          query: searchTerm,
          status: 'Not Certified'
        })
      }
    }
  }, [searchResults, searchTerm, userEmail])

  const handleSearch = () => {
    if (searchQuery.length >= 2) {
      setSearchTerm(searchQuery)
      setScanResult(null)
    }
  }

  const handleClearSearch = () => {
    setSearchQuery('')
    setSearchTerm('')
    setScanResult(null)
  }

  const handleHistoryItemClick = (item: HistoryItem) => {
    let query = item.query || '';
    if (!query && (item.brand || item.model)) {
      query = `${item.brand || ''} ${item.model || ''}`.trim();
    }
    
    if (query.length >= 2) {
      setSearchQuery(query);
      setSearchTerm(query);
      setScanResult(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  const handleScan = async () => {
    if (!scanFile) return
    setIsScanning(true)
    setScanResult(null)
    setSearchTerm('')

    const formData = new FormData()
    formData.append('image', scanFile)

    try {
      const response = await fetch('/api/scan', {
        method: 'POST',
        body: formData,
      })
      const data = await response.json()
      setScanResult(data)

      addToHistory({
        type: 'scan',
        brand: data.brand,
        model: data.model,
        certificate_number: data.certificate_number,
        status: data.status as 'Certified' | 'Not Certified' | 'Error'
      })
    } catch (error) {
      console.error("Scan error:", error)
      setScanResult({ status: "Error", detected_text: "Failed to connect to scanner API" })
      addToHistory({
        type: 'scan',
        status: 'Error'
      })
    } finally {
      setIsScanning(false)
    }
  }

  if (status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Spinner className="size-8" />
      </div>
    )
  }

  if (!session) {
    return (
      <div className="flex min-h-screen flex-col bg-muted/20">
        <Navbar forcedLogin={true} />
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <WarningBanner />

      <main className="flex-1">
        <HeroSection
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          onSearch={handleSearch}
          isSearching={isSearching}
          scanFile={scanFile}
          setScanFile={setScanFile}
          onScan={handleScan}
          isScanning={isScanning}
          onClearSearch={handleClearSearch}
        />

        {/* Scan Results */}
        {scanResult && (
          <section className="py-8">
            <div className="container mx-auto px-4">
              <ScanResultCard result={scanResult} />
            </div>
          </section>
        )}

        {/* Search Results */}
        {!scanResult && searchTerm && (
          <section className="py-8">
            <div className="container mx-auto px-4">
              {isSearching ? (
                <div className="flex items-center justify-center py-8">
                  <Spinner className="size-8" />
                  <span className="ml-3 text-muted-foreground">Checking compliance...</span>
                </div>
              ) : searchResults ? (
                <ResultCard results={searchResults.results} query={searchTerm} />
              ) : null}
            </div>
          </section>
        )}

        <HistorySection history={history} onClear={clearHistory} onItemClick={handleHistoryItemClick} />

        {/* All Certified Devices */}
        <section className="border-t py-12">
          <div className="container mx-auto px-4">
            <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-2xl font-bold">All Certified Devices</h2>
                <p className="text-muted-foreground">
                  Complete list of BIS/STQC certified CCTV devices in our database
                </p>
              </div>
              {devicesData && (
                <Badge variant="secondary" className="text-base">
                  {devicesData.total} Devices
                </Badge>
              )}
            </div>
            <DevicesTable
              devices={devicesData?.devices || []}
              isLoading={isLoadingDevices}
              onDeviceClick={(device) => {
                router.push(`/device/${device.id}`)
              }}
            />
          </div>
        </section>
      </main>

      <Footer />
      <ChatbotWidget />
    </div>
  )
}
