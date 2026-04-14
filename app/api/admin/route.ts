import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  const { data: pending, error: e1 } = await supabase
    .from('masterclasses').select('*').eq('approved', false)
    .order('created_at', { ascending: false });
  if (e1) return NextResponse.json({ error: e1.message }, { status: 500 });

  const { data: approved, error: e2 } = await supabase
    .from('masterclasses').select('*').eq('approved', true)
    .order('created_at', { ascending: false });
  if (e2) return NextResponse.json({ error: e2.message }, { status: 500 });

  return NextResponse.json({ pending: pending || [], approved: approved || [] });
}

export async function POST(req: Request) {
  const { id, action } = await req.json();
  if (!id || !action) return NextResponse.json({ error: 'Missing' }, { status: 400 });

  if (action === 'approve') {
    const { error } = await supabase.from('masterclasses').update({ approved: true }).eq('id', id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  } else if (action === 'delete' || action === 'reject') {
    const { error } = await supabase.from('masterclasses').delete().eq('id', id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
