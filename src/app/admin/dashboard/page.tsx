'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';
import { Loader2, Trash, RotateCcw, Lock, Unlock, ArrowRight, LogOut, Eye, EyeOff } from 'lucide-react';

interface Topic {
  id: number;
  title: string;
  capacity: number;
  registered_count: number;
}

interface Student {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  index_number: string;
  student_reference: string;
  topic_id: number;
  topics: { title: string } | null;
  created_at: string;
}

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<'settings' | 'topics' | 'students'>('settings');
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [topics, setTopics] = useState<Topic[]>([]);
  const [students, setStudents] = useState<Student[]>([]);

  const [message, setMessage] = useState<{type: 'success' | 'error', text: string} | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();

  const fetchData = useCallback(async () => {
    // Loading set by tab change handler

    if (activeTab === 'settings') {
      const { data } = await supabase.from('app_settings').select('*');
      const settingsMap = data?.reduce((acc: Record<string, string>, curr: { key: string, value: string }) => ({ ...acc, [curr.key]: curr.value }), {}) || {};
      setSettings(settingsMap);
    } else if (activeTab === 'topics') {
      const { data } = await supabase.from('topics').select('*').order('id');
      setTopics(data || []);
    } else if (activeTab === 'students') {
      const { data } = await supabase.from('students').select('*, topics(title)').order('created_at', { ascending: false });
      setStudents(data || []);
    }
    setLoading(false);
  }, [activeTab]);

  useEffect(() => {
    // eslint-disable-next-line
    fetchData();
  }, [fetchData]);

  const handleUpdateSetting = async (key: string, value: string) => {
    const { error } = await supabase.from('app_settings').upsert({ key, value });
    if (error) setMessage({ type: 'error', text: 'Failed to update setting' });
    else {
      setMessage({ type: 'success', text: 'Setting updated' });
      setSettings({ ...settings, [key]: value });
    }
  };

  const handleUpdateTopic = async (id: number, capacity: number) => {
    const { error } = await supabase.from('topics').update({ capacity }).eq('id', id);
    if (error) setMessage({ type: 'error', text: 'Failed to update topic' });
    else {
      setMessage({ type: 'success', text: 'Topic capacity updated' });
      fetchData();
    }
  };

  const handleDeleteStudent = async (id: number, topicId: number) => {
    if (!confirm('Are you sure you want to remove this registration?')) return;
    
    // Deleting student
    const { error } = await supabase.from('students').delete().eq('id', id);
    
    if (error) {
       console.error(error);
       setMessage({ type: 'error', text: 'Failed to delete student' });
       return;
    }

    // Decrement topic count manually (or trigger could handle this, but manual is safer without triggers)
    await supabase.rpc('decrement_topic_count', { p_topic_id: topicId }); // Need to add this RPC or do raw update logic here

    setMessage({ type: 'success', text: 'Student removed' });
    fetchData();
  };

  const handleResetAll = async () => {
      if (!confirm('EXTREME WARNING: This will delete ALL registrations. Are you sure?')) return;
      const { error } = await supabase.rpc('admin_reset_registrations');
      if (error) setMessage({ type: 'error', text: error.message });
      else { 
          setMessage({ type: 'success', text: 'All registrations cleared' });
          fetchData();
      }
  };

  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    router.push('/admin/login');
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white font-sans">
      <nav className="bg-white/5 border-b border-white/10 px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-4">
             <Link href="/" className="text-gray-400 hover:text-white transition-colors">
                <ArrowRight className="w-5 h-5 rotate-180" />
             </Link>
             <h1 className="text-xl font-bold">Registration Admin</h1>
        </div>
        <div className="flex gap-4">
           {['settings', 'topics', 'students'].map((tab) => (
             <button
               key={tab}
               onClick={() => {
                 setActiveTab(tab as 'settings' | 'topics' | 'students');
                 setLoading(true);
               }}
               className={`px-4 py-2 rounded-lg capitalize transition-colors ${activeTab === tab ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:text-white'}`}
             >
               {tab}
             </button>
           ))}
           <div className="w-px h-10 bg-white/10 mx-2" />
           <button 
             onClick={handleLogout}
             className="px-4 py-2 rounded-lg text-red-400 hover:bg-red-500/10 transition-colors flex items-center gap-2"
             title="Logout"
           >
             <LogOut className="w-4 h-4" />
           </button>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto p-6">
         {message && (
             <div className={`fixed bottom-6 right-6 p-4 rounded-lg border z-50 ${message.type === 'success' ? 'bg-green-500/10 border-green-500/20 text-green-400' : 'bg-red-500/10 border-red-500/20 text-red-400'}`}>
                {message.text}
                <button onClick={() => setMessage(null)} className="ml-4 font-bold">x</button>
             </div>
         )}
         
         {loading ? (
             <div className="flex justify-center p-20"><Loader2 className="animate-spin" /></div>
         ) : (
            <div className="space-y-6">
                {activeTab === 'settings' && (
                    <div className="grid gap-6 max-w-4xl">
                        <div className="bg-white/5 border border-white/10 p-6 rounded-xl">
                           <h2 className="text-lg font-bold mb-4">Course Configuration</h2>
                           <div className="space-y-4">
                              {[
                                { k: 'course_title', l: 'Course Title' },
                                { k: 'course_description', l: 'Hero Description', type: 'textarea' },
                                { k: 'video_url', l: 'Video Embed URL' },
                                { k: 'syllabus_url', l: 'Syllabus Link' },
                                { k: 'lecturer_name', l: 'Lecturer Name' },
                                { k: 'lecturer_title', l: 'Lecturer Title' }
                              ].map((field) => (
                                <div key={field.k}>
                                   <label className="block text-sm text-gray-400 mb-1">{field.l}</label>
                                   {field.type === 'textarea' ? (
                                     <textarea 
                                       className="w-full bg-black/20 border border-white/10 rounded p-2"
                                       value={settings[field.k] || ''}
                                       onChange={(e) => setSettings({...settings, [field.k]: e.target.value})}
                                       onBlur={(e) => handleUpdateSetting(field.k, e.target.value)}
                                     />
                                   ) : (
                                     <input 
                                       className="w-full bg-black/20 border border-white/10 rounded p-2"
                                       value={settings[field.k] || ''}
                                       onChange={(e) => setSettings({...settings, [field.k]: e.target.value})}
                                       onBlur={(e) => handleUpdateSetting(field.k, e.target.value)}
                                     />
                                   )}
                                </div>
                              ))}
                           </div>
                        </div>

                        <div className="bg-white/5 border border-white/10 p-6 rounded-xl">
                           <h2 className="text-lg font-bold mb-4">Admin Security</h2>
                           <div>
                              <label className="block text-sm text-gray-400 mb-1">Change Admin Password</label>
                              <div className="flex gap-2">
                                <div className="relative flex-1">
                                    <input 
                                      type={showPassword ? "text" : "password"}
                                      className="w-full bg-black/20 border border-white/10 rounded p-2 pr-10"
                                      placeholder="New password..."
                                      value={settings['admin_password'] || ''}
                                      onChange={(e) => setSettings({...settings, 'admin_password': e.target.value})}
                                    />
                                    <button
                                      type="button"
                                      onClick={() => setShowPassword(!showPassword)}
                                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                                    >
                                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                    </button>
                                </div>
                                <button
                                  onClick={() => handleUpdateSetting('admin_password', settings['admin_password'])}
                                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 rounded text-sm font-bold"
                                >
                                  Update
                                </button>
                              </div>
                           </div>
                        </div>

                        <div className="bg-white/5 border border-white/10 p-6 rounded-xl">
                           <h2 className="text-lg font-bold mb-4">Registration Control</h2>
                           <div className="flex items-center gap-4">
                              <span className="text-gray-400">Current Status:</span>
                              <button
                                onClick={() => handleUpdateSetting('registration_open', settings['registration_open'] === 'true' ? 'false' : 'true')}
                                className={`px-4 py-2 rounded-lg flex items-center gap-2 ${settings['registration_open'] === 'true' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}
                              >
                                {settings['registration_open'] === 'true' ? <Unlock className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                                {settings['registration_open'] === 'true' ? 'Registration OPEN' : 'Registration CLOSED'}
                              </button>
                           </div>
                        </div>

                        <div className="bg-red-900/10 border border-red-500/20 p-6 rounded-xl">
                            <h2 className="text-lg font-bold text-red-400 mb-2">Danger Zone</h2>
                            <button
                             onClick={handleResetAll}
                             className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg flex items-center gap-2"
                            >
                               <RotateCcw className="w-4 h-4" /> Reset ALL Registrations
                            </button>
                        </div>
                    </div>
                )}

                {activeTab === 'topics' && (
                    <div className="space-y-6">
                        <div className="bg-white/5 border border-white/10 p-4 rounded-xl flex gap-4 items-end">
                             <div className="flex-1">
                                <label className="block text-sm text-gray-400 mb-1">New Topic Title</label>
                                <input 
                                   className="w-full bg-black/20 border border-white/10 rounded p-2"
                                   placeholder="Enter topic name..."
                                   id="new-topic-title"
                                />
                             </div>
                             <div className="w-24">
                                <label className="block text-sm text-gray-400 mb-1">Capacity</label>
                                <input 
                                   type="number"
                                   className="w-full bg-black/20 border border-white/10 rounded p-2"
                                   defaultValue={7}
                                   id="new-topic-capacity"
                                />
                             </div>
                             <button 
                               onClick={async () => {
                                  const title = (document.getElementById('new-topic-title') as HTMLInputElement).value;
                                  const capacity = (document.getElementById('new-topic-capacity') as HTMLInputElement).value;
                                  if (!title) return setMessage({type: 'error', text: 'Title required'});
                                  
                                  const { error } = await supabase.rpc('add_topic', { p_title: title, p_capacity: parseInt(capacity) });
                                  if (error) setMessage({type: 'error', text: error.message});
                                  else {
                                      setMessage({type: 'success', text: 'Topic added'});
                                      (document.getElementById('new-topic-title') as HTMLInputElement).value = '';
                                      fetchData();
                                  }
                               }}
                               className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 rounded text-sm font-bold h-[42px]"
                             >
                                Add Topic
                             </button>
                        </div>

                        <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
                           <table className="w-full text-left">
                              <thead className="bg-white/5 text-gray-400">
                                 <tr>
                                    <th className="p-4">ID</th>
                                    <th className="p-4">Topic Title</th>
                                    <th className="p-4">Registered</th>
                                    <th className="p-4">Capacity</th>
                                 </tr>
                              </thead>
                              <tbody className="divide-y divide-white/5">
                                 {topics.map((t) => (
                                    <tr key={t.id}>
                                       <td className="p-4 text-gray-500">#{t.id}</td>
                                       <td className="p-4 font-medium">{t.title}</td>
                                       <td className="p-4">{t.registered_count}</td>
                                       <td className="p-4">
                                          <input 
                                            type="number"
                                            className="w-20 bg-black/20 border border-white/10 rounded p-1 text-center"
                                            defaultValue={t.capacity}
                                            onBlur={(e) => handleUpdateTopic(t.id, parseInt(e.target.value))}
                                          />
                                          {t.capacity === 0 && <span className="ml-2 text-xs text-red-400">(Hidden)</span>}
                                       </td>
                                    </tr>
                                 ))}
                              </tbody>
                           </table>
                        </div>
                    </div>
                )}

                {activeTab === 'students' && (
                   <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
                      <div className="p-4 border-b border-white/10 flex justify-between items-center">
                         <h2 className="font-bold">Total Registered: {students.length}</h2>
                         <button onClick={fetchData} className="text-sm text-indigo-400 hover:text-indigo-300">Refresh</button>
                      </div>
                      <table className="w-full text-left">
                         <thead className="bg-white/5 text-gray-400">
                            <tr>
                               <th className="p-4">Name</th>
                               <th className="p-4">Index No.</th>
                               <th className="p-4">Reference No.</th>
                               <th className="p-4">Topic</th>
                               <th className="p-4 text-right">Actions</th>
                            </tr>
                         </thead>
                         <tbody className="divide-y divide-white/5">
                            {students.map((s) => (
                               <tr key={s.id} className="hover:bg-white/5">
                                  <td className="p-4">
                                    <div className="font-bold">{s.first_name} {s.last_name}</div>
                                    <div className="text-xs text-gray-400">{s.email}</div>
                                  </td>
                                  <td className="p-4 font-mono text-sm">{s.index_number}</td>
                                  <td className="p-4 font-mono text-sm">{s.student_reference}</td>
                                  <td className="p-4 text-sm text-indigo-300">{s.topics?.title || 'Unknown'}</td>
                                  <td className="p-4 text-right">
                                     <button 
                                       onClick={() => handleDeleteStudent(s.id, s.topic_id)}
                                       className="p-2 text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
                                       title="Remove Student"
                                     >
                                        <Trash className="w-4 h-4" />
                                     </button>
                                  </td>
                               </tr>
                            ))}
                         </tbody>
                      </table>
                      {students.length === 0 && (
                          <div className="p-8 text-center text-gray-500">No students registered yet.</div>
                      )}
                   </div>
                )}
            </div>
         )}
      </div>
    </div>
  );
}
