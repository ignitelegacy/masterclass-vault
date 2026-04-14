import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { title, host, link, description, whats_covered, ideal_audience, enagic_depth, call_to_action } = body;
    if (!title || !host || !link || !description) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }
    const { error } = await supabase.from('masterclasses').insert({
      title, host, link, description,
      whats_covered: whats_covered || null,
      ideal_audience: ideal_audience || null,
      enagic_depth: enagic_depth || null,
      call_to_action: call_to_action || null,
      approved: false,
    });
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Unknown error' }, { status: 500 });
  }
}
