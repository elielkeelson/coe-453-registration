'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { Loader2, CheckCircle, AlertCircle, ArrowRight, User, BookOpen, Lock } from 'lucide-react';
import Link from 'next/link';

type Topic = {
  id: number;
  title: string;
  capacity: number;
  registered_count: number;
};

type FormData = {
  firstName: string;
  lastName: string;
  email: string;
  indexNumber: string;
  studentReference: string;
};

export default function Register() {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState<number | null>(null);
  const [registrationOpen, setRegistrationOpen] = useState(true);
  const [formData, setFormData] = useState<FormData>({ 
    firstName: '', 
    lastName: '', 
    email: '', 
    indexNumber: '', 
    studentReference: '' 
  });
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  const [formErrors, setFormErrors] = useState<Partial<FormData>>({});

  useEffect(() => {
    checkStatusAndFetchTopics();
    const channel = supabase
      .channel('topics_changes')
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'topics' }, (payload) => {
        setTopics(prev => prev.map(t => t.id === payload.new.id ? payload.new as Topic : t));
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const checkStatusAndFetchTopics = async () => {
    // Check registration status
    const { data: settings } = await supabase.from('app_settings').select('*').eq('key', 'registration_open').single();
    if (settings && settings.value === 'false') {
        setRegistrationOpen(false);
        setLoading(false);
        return;
    }

    const { data, error } = await supabase
      .from('topics')
      .select('*')
      .gt('capacity', 0) // Only show available topics
      .order('id');
    
    if (error) console.error('Error fetching topics:', error);
    else setTopics(data || []);
    setLoading(false);
  };

  const validateStep1 = () => {
    const errors: Partial<FormData> = {};
    const indexRegex = /^\d{7}$/;
    const refRegex = /^\d{8}$/;

    if (!formData.firstName) errors.firstName = "First name is required";
    if (!formData.lastName) errors.lastName = "Last name is required";
    if (!formData.email) errors.email = "Email is required";
    
    if (!indexRegex.test(formData.indexNumber)) {
      errors.indexNumber = "Index Number must be exactly 7 digits";
    }
    
    if (!refRegex.test(formData.studentReference)) {
      errors.studentReference = "Student Reference must be exactly 8 digits";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleNextStep = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateStep1()) {
       setStep(2);
    }
  };

  const handleRegister = async () => {
    if (!selectedTopic) return;
    setRegistering(true);
    setMessage(null);

    try {
      const response = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topicId: selectedTopic,
          ...formData
        }),
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.error || 'Registration failed');

      setMessage({ type: 'success', text: 'Registration successful!' });
      setStep(3); // Move to success page
      checkStatusAndFetchTopics();
    } catch (err: unknown) {
      setMessage({ type: 'error', text: (err as Error).message });
    } finally {
      setRegistering(false);
    }
  };

  if (!registrationOpen) {
      return (
        <div className="min-h-screen bg-[#0a0a0a] text-white flex flex-col items-center justify-center p-6 text-center">
            <div className="w-24 h-24 bg-red-500/10 rounded-full flex items-center justify-center mb-6">
                <Lock className="w-10 h-10 text-red-400" />
            </div>
            <h1 className="text-3xl font-bold mb-4">Registration Closed</h1>
            <p className="text-gray-400 max-w-md mb-8">
                Registration for the COE 453 presentation is currently closed. Please contact the lecturer if you believe this is an error.
            </p>
            <Link href="/" className="text-indigo-400 hover:text-indigo-300">Return Home</Link>
        </div>
      );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white font-sans py-12 px-6 flex flex-col items-center">
      
      {/* Steps Indicator */}
      {step < 3 && (
        <div className="flex items-center gap-4 mb-12">
          <div className={`flex items-center gap-2 px-4 py-2 rounded-full border transition-all ${step === 1 ? 'bg-indigo-500/20 border-indigo-500 text-indigo-400' : 'bg-white/5 border-white/10 text-gray-500'}`}>
            <User className="w-4 h-4" />
            <span className="font-medium text-sm">Personal Details</span>
          </div>
          <div className="w-8 h-[1px] bg-white/10" />
          <div className={`flex items-center gap-2 px-4 py-2 rounded-full border transition-all ${step === 2 ? 'bg-indigo-500/20 border-indigo-500 text-indigo-400' : 'bg-white/5 border-white/10 text-gray-500'}`}>
            <BookOpen className="w-4 h-4" />
            <span className="font-medium text-sm">Topic Selection</span>
          </div>
        </div>
      )}

      <div className="w-full max-w-4xl">
        <Link href="/" className="inline-flex items-center gap-2 text-gray-400 hover:text-white mb-8 transition-colors">
            <ArrowRight className="w-4 h-4 rotate-180" /> Back to Home
        </Link>
        
        {step === 1 && (
          <div className="animate-in fade-in slide-in-from-bottom-8 duration-500">
            <h1 className="text-3xl font-bold mb-2 text-center">Student Information</h1>
            <p className="text-gray-400 mb-8 text-center">Please enter your details carefully. Index and Reference numbers are validated.</p>

            <form onSubmit={handleNextStep} className="bg-white/5 border border-white/10 rounded-2xl p-8 backdrop-blur-sm shadow-xl space-y-6 max-w-2xl mx-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                   <label className="block text-sm font-medium text-gray-400 mb-2">First Name</label>
                   <input
                     type="text"
                     className="w-full bg-black/20 border border-white/10 rounded-lg px-4 py-3 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
                     value={formData.firstName}
                     onChange={e => setFormData({...formData, firstName: e.target.value})}
                   />
                   {formErrors.firstName && <p className="text-red-400 text-xs mt-1">{formErrors.firstName}</p>}
                </div>
                <div>
                   <label className="block text-sm font-medium text-gray-400 mb-2">Last Name</label>
                   <input
                     type="text"
                     className="w-full bg-black/20 border border-white/10 rounded-lg px-4 py-3 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
                     value={formData.lastName}
                     onChange={e => setFormData({...formData, lastName: e.target.value})}
                   />
                   {formErrors.lastName && <p className="text-red-400 text-xs mt-1">{formErrors.lastName}</p>}
                </div>
              </div>

              <div>
                 <label className="block text-sm font-medium text-gray-400 mb-2">Email</label>
                 <input
                   type="email"
                   className="w-full bg-black/20 border border-white/10 rounded-lg px-4 py-3 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
                   value={formData.email}
                   onChange={e => setFormData({...formData, email: e.target.value})}
                 />
                 {formErrors.email && <p className="text-red-400 text-xs mt-1">{formErrors.email}</p>}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div>
                   <label className="block text-sm font-medium text-gray-400 mb-2">Index Number (7 digits)</label>
                   <input
                     type="text"
                     maxLength={7}
                     className="w-full bg-black/20 border border-white/10 rounded-lg px-4 py-3 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors font-mono"
                     value={formData.indexNumber}
                     onChange={e => setFormData({...formData, indexNumber: e.target.value.replace(/\D/g, '')})}
                     placeholder="1234567"
                   />
                   {formErrors.indexNumber && <p className="text-red-400 text-xs mt-1">{formErrors.indexNumber}</p>}
                </div>
                <div>
                   <label className="block text-sm font-medium text-gray-400 mb-2">Student Reference (8 digits)</label>
                   <input
                     type="text"
                     maxLength={8}
                     className="w-full bg-black/20 border border-white/10 rounded-lg px-4 py-3 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors font-mono"
                     value={formData.studentReference}
                     onChange={e => setFormData({...formData, studentReference: e.target.value.replace(/\D/g, '')})}
                     placeholder="12345678"
                   />
                   {formErrors.studentReference && <p className="text-red-400 text-xs mt-1">{formErrors.studentReference}</p>}
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-lg transition-all flex items-center justify-center gap-2 mt-4"
              >
                Continue to Topics <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}

        {step === 2 && (
          <div className="animate-in fade-in slide-in-from-right-8 duration-500">
             <div className="flex justify-between items-end mb-8">
               <div>
                  <h1 className="text-3xl font-bold mb-2">Select a Topic</h1>
                  <p className="text-gray-400">Choose carefully. Once a topic has 7 students, it becomes unavailable.</p>
               </div>
               <button onClick={() => setStep(1)} className="text-sm text-gray-500 hover:text-white transition-colors">
                 Use different details
               </button>
             </div>

            {/* Toast Notification */}
             {message && (
                <div className={`fixed bottom-6 right-6 z-50 animate-in slide-in-from-right-full duration-300 flex items-center gap-3 px-6 py-4 rounded-xl border shadow-2xl backdrop-blur-xl ${
                  message.type === 'success' 
                    ? 'bg-green-500/10 border-green-500/20 text-green-400' 
                    : 'bg-red-500/10 border-red-500/20 text-red-400'
                }`}>
                  {message.type === 'success' ? <CheckCircle className="w-5 h-5 flex-shrink-0" /> : <AlertCircle className="w-5 h-5 flex-shrink-0" />}
                  <span className="font-medium">{message.text}</span>
                  <button 
                    onClick={() => setMessage(null)}
                    className="ml-2 p-1 hover:bg-white/10 rounded-full transition-colors"
                  >
                    <span className="sr-only">Dismiss</span>
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                  </button>
                </div>
              )}

             {loading ? (
                <div className="flex justify-center p-20">
                  <Loader2 className="animate-spin w-10 h-10 text-indigo-500" />
                </div>
             ) : (
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-24">
                  {topics.map((topic) => {
                    const isFull = topic.registered_count >= topic.capacity;
                    return (
                      <div 
                        key={topic.id}
                        onClick={() => !isFull && !registering && setSelectedTopic(topic.id)}
                        className={`
                          relative p-5 rounded-xl border transition-all duration-200 
                          ${isFull 
                             ? 'opacity-50 grayscale bg-white/5 border-white/5 cursor-not-allowed' 
                             : 'cursor-pointer hover:bg-white/10'
                          }
                          ${selectedTopic === topic.id 
                             ? 'bg-indigo-600/20 border-indigo-500 ring-1 ring-indigo-500' 
                             : 'bg-white/5 border-white/10'
                          }
                        `}
                      >
                         <div className="flex justify-between items-start gap-4">
                           <h3 className={`font-semibold text-lg ${isFull ? 'line-through decoration-red-500 decoration-2 text-gray-500' : 'text-white'}`}>
                             {topic.title}
                           </h3>
                           {selectedTopic === topic.id && <CheckCircle className="w-6 h-6 text-indigo-400 flex-shrink-0" />}
                         </div>
                         
                         <div className="mt-4 flex items-center justify-between text-sm">
                            <span className={`px-2 py-0.5 rounded ${isFull ? 'bg-red-500/20 text-red-400' : 'bg-green-500/20 text-green-400'}`}>
                              {isFull ? 'Full' : `${topic.capacity - topic.registered_count} spots left`}
                            </span>
                         </div>
                         
                         {/* Progress bar */}
                         <div className="mt-3 w-full bg-black/30 rounded-full h-1">
                            <div 
                              className={`h-full rounded-full transition-all duration-500 ${isFull ? 'bg-red-500' : 'bg-indigo-500'}`}
                              style={{ width: `${(topic.registered_count / topic.capacity) * 100}%` }}
                            />
                         </div>
                      </div>
                    );
                  })}
               </div>
             )}

             {/* Sticky Footer */}
             <div className="fixed bottom-0 left-0 right-0 p-6 bg-[#0a0a0a]/80 backdrop-blur-xl border-t border-white/10 flex justify-center z-50">
                <button
                   onClick={handleRegister}
                   disabled={!selectedTopic || registering}
                   className="w-full max-w-md bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-bold py-4 rounded-lg transition-all transform hover:scale-[1.02] disabled:opacity-50 disabled:grayscale disabled:transform-none shadow-lg shadow-indigo-500/20"
                >
                   {registering ? (
                      <span className="flex items-center justify-center gap-2">
                        <Loader2 className="animate-spin w-5 h-5" /> Confirming...
                      </span>
                   ) : (
                      'Confirm Registration'
                   )}
                </button>
             </div>
          </div>
        )}

        {step === 3 && (
           <div className="animate-in zoom-in duration-500 max-w-lg mx-auto text-center pt-10">
              <div className="w-24 h-24 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="w-12 h-12 text-green-500" />
              </div>
              <h1 className="text-3xl font-bold mb-4">Registration Confirmed!</h1>
              <p className="text-gray-400 mb-8">
                You have successfully secured your spot for the presentation.
              </p>

              <div className="bg-white/5 border border-white/10 rounded-2xl p-6 text-left space-y-4 mb-8">
                 <div>
                    <span className="text-xs text-gray-500 uppercase tracking-wider block mb-1">Student</span>
                    <p className="font-semibold text-lg">{formData.firstName} {formData.lastName}</p>
                 </div>
                 <div className="grid grid-cols-2 gap-4">
                    <div>
                      <span className="text-xs text-gray-500 uppercase tracking-wider block mb-1">Index No.</span>
                      <p className="font-mono">{formData.indexNumber}</p>
                    </div>
                     <div>
                      <span className="text-xs text-gray-500 uppercase tracking-wider block mb-1">Ref No.</span>
                      <p className="font-mono">{formData.studentReference}</p>
                    </div>
                 </div>
                 <div className="pt-4 border-t border-white/10">
                    <span className="text-xs text-gray-500 uppercase tracking-wider block mb-1">Topic</span>
                    <p className="text-indigo-400 font-medium text-lg">
                      {topics.find(t => t.id === selectedTopic)?.title}
                    </p>
                 </div>
              </div>

              <Link 
                href="/" 
                className="inline-block text-indigo-400 hover:text-indigo-300 transition-colors"
                onClick={() => {
                   setStep(1); 
                   setFormData({firstName:'', lastName: '', email:'', indexNumber:'', studentReference:''});
                   setSelectedTopic(null);
                }}
              >
                Back to Home
              </Link>
           </div>
        )}

      </div>
    </div>
  );
}
