import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabaseClient';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { 
      topicId, 
      firstName,
      lastName,
      email,
      indexNumber,
      studentReference
    } = body;

    if (!topicId || !firstName || !lastName || !email || !indexNumber || !studentReference) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Call the RPC function for race-condition-safe registration
    const { data, error } = await supabase.rpc('register_student', {
      p_topic_id: topicId,
      p_first_name: firstName,
      p_last_name: lastName,
      p_email: email,
      p_index_number: indexNumber,
      p_student_reference: studentReference
    });

    if (error) {
      console.error('RPC Error:', error);
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }

    if (!data.success) {
      return NextResponse.json(
        { error: data.message },
        { status: 400 }
      );
    }

    return NextResponse.json({ success: true, studentId: data.student_id });

  } catch (err: unknown) {
    console.error('Registration API Error:', err);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
