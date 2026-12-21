import { FORM_KINDS } from '@ssa/shared'
import { NextResponse, type NextRequest } from 'next/server'

import { postForm } from '@/lib/cms'

/** The website's forms post here; the message is handed to the CMS Inbox (server to server). */
export async function POST(req: NextRequest, { params }: { params: Promise<{ kind: string }> }) {
  const { kind } = await params
  if (!(FORM_KINDS as readonly string[]).includes(kind)) return NextResponse.json({ message: 'Unknown form.' }, { status: 404 })
  // Only this website's own pages may post (blocks other sites from using the endpoint).
  const origin = req.headers.get('origin')
  if (origin && new URL(origin).host !== req.headers.get('host')) return NextResponse.json({ message: 'Not allowed.' }, { status: 403 })
  const text = await req.text()
  if (text.length > 20_000) return NextResponse.json({ message: 'Message too long.' }, { status: 413 })
  let body: unknown
  try {
    body = JSON.parse(text)
  } catch {
    return NextResponse.json({ message: 'Invalid request.' }, { status: 400 })
  }
  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || req.headers.get('x-real-ip') || 'unknown'
  try {
    const r = await postForm(kind, body, ip)
    return NextResponse.json(r.data, { status: r.status, headers: { 'Cache-Control': 'no-store' } })
  } catch {
    return NextResponse.json({ message: 'We could not send your message right now. Please try again, or email info@sheandsuccess.ca.' }, { status: 502 })
  }
}
