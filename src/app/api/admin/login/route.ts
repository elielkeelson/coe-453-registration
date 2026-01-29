import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { supabase } from '@/lib/supabaseClient';

export async function POST(request: Request) {
  try {
    const { password } = await request.json();
    
    // Check DB first
    let valid = false;
    const { data } = await supabase.from('app_settings').select('value').eq('key', 'admin_password').single();
    
    if (data && data.value === password) {
      valid = true;
    } else if (!data && process.env.ADMIN_PASSWORD === password) {
       // Fallback to env if DB setting missing
       valid = true;
    }

    if (valid) {
      const response = NextResponse.json({ success: true });
      response.cookies.set('admin_session', 'true', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        path: '/',
        maxAge: 60 * 60 * 24 // 1 day
      });
      return response;
    } else {
      return NextResponse.json({ error: 'Invalid password' }, { status: 401 });
    }
  } catch (err) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
