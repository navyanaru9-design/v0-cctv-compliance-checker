'use client'

import { useState } from 'react'
import useSWR from 'swr'
import { Search, Shield, ShieldCheck, ShieldX, AlertTriangle, CheckCircle2, XCircle, Database } from 'lucide-react'
import { Button } from '@/components/ui/button'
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

const fetcher = (url: string) => fetch(url).then(res => res.json())

function Navbar() {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-primary text-primary-foreground">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-3">
          <Shield className="size-8" />
          <div>
            <h1 className="text-lg font-bold leading-tight">CCTV Compliance Checker</h1>
            <p className="text-xs text-primary-foreground/80">Government of India Initiative</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-2xl" role="img" aria-label="India Flag">🇮🇳</span>
          <Badge variant="secondary" className="hidden sm:inline-flex bg-primary-foreground/10 text-primary-foreground border-primary-foreground/20">
            <Database className="mr-1 size-3" />
            Powered by BIS Database
          </Badge>
        </div>
      </div>
    </header>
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
  isSearching 
}: { 
  searchQuery: string
  setSearchQuery: (q: string) => void
  onSearch: () => void
  isSearching: boolean
}) {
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
                className="h-12 pl-10 text-base"
              />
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
          <p className="mt-3 text-sm text-muted-foreground">
            Try searching: Hikvision, CP Plus, Dahua, Honeywell, Bosch, Axis, Godrej
          </p>
        </div>
      </div>
    </section>
  )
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
                <div className={`flex size-12 items-center justify-center rounded-full ${
                  device.certified ? 'bg-success/10' : 'bg-destructive/10'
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
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Brand</p>
                <p className="text-base font-semibold">{device.brand}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Model</p>
                <p className="text-base font-semibold">{device.model}</p>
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
              <div className="sm:col-span-2 lg:col-span-4">
                <p className="text-sm font-medium text-muted-foreground">Category</p>
                <Badge variant="outline" className="mt-1">{device.category}</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

function DevicesTable({ devices, isLoading }: { devices: Device[], isLoading: boolean }) {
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
            <TableHead>Brand</TableHead>
            <TableHead>Model</TableHead>
            <TableHead className="hidden md:table-cell">Certificate No.</TableHead>
            <TableHead className="hidden lg:table-cell">Category</TableHead>
            <TableHead className="hidden sm:table-cell">Valid Until</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {devices.map((device) => (
            <TableRow key={device.id}>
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
              <TableCell className="font-medium">{device.brand}</TableCell>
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
        <div className="mt-6 border-t pt-6 text-center text-sm text-muted-foreground">
          <p>This is a demonstration application. For official certification verification, 
          please visit the official BIS website.</p>
        </div>
      </div>
    </footer>
  )
}

export default function Home() {
  const [searchQuery, setSearchQuery] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  
  const { data: devicesData, isLoading: isLoadingDevices } = useSWR<DevicesResponse>(
    '/api/devices',
    fetcher
  )

  const { data: searchResults, isLoading: isSearching } = useSWR<CheckResponse>(
    searchTerm.length >= 2 ? `/api/check?query=${encodeURIComponent(searchTerm)}` : null,
    fetcher
  )

  const handleSearch = () => {
    if (searchQuery.length >= 2) {
      setSearchTerm(searchQuery)
    }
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
        />

        {/* Search Results */}
        {searchTerm && (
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
            />
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
