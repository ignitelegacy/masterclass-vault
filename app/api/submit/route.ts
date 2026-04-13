import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function POST(req: Request) {
  const body = await req.json();
  const { title, host, link, description } = body;
  if (!title || !host || !link || !description) {
    return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
  }
  const { error } = await supabase.from('masterclasses').insert({
    title, host, link, description, approved: false,
  });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
