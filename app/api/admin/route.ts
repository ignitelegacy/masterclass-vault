import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function POST(req: Request) {
  const { id, action } = await req.json();
  if (!id || !action) return NextResponse.json({ error: 'Missing' }, { status: 400 });

  if (action === 'approve') {
    const { error } = await supabase.from('masterclasses').update({ approved: true }).eq('id', id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  } else if (action === 'reject') {
    const { error } = await supabase.from('masterclasses').delete().eq('id', id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}

export async function GET() {
  const { data, error } = await supabase
    .from('masterclasses').select('*').eq('approved', false)
    .order('created_at', { ascending: false });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ items: data });
}
