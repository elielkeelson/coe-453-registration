'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Globe, Server, Cloud, Download } from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';

export default function Home() {
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchSettings() {
      const { data } = await supabase.from('app_settings').select('*');
      const map = data?.reduce((acc: Record<string, string>, curr: { key: string, value: string }) => ({ ...acc, [curr.key]: curr.value }), {}) || {};
      setSettings(map);
      setLoading(false);
    }
    fetchSettings();
  }, []);

  if (loading) return <div className="min-h-screen bg-[#0a0a0a]" />;

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white font-sans selection:bg-indigo-500/30 overflow-x-hidden">
      {/* Background Gradients */}
      <div className="fixed inset-0 z-0 pointer-events-none">
         <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-500/10 rounded-full blur-[120px]" />
         <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-rose-500/10 rounded-full blur-[120px]" />
      </div>

      <nav className="relative z-10 flex items-center justify-between px-6 py-6 max-w-7xl mx-auto">
        <div className="text-2xl font-bold tracking-tighter bg-gradient-to-r from-indigo-400 to-rose-400 bg-clip-text text-transparent">
          COE 453
        </div>
        {settings.registration_open === 'false' ? (
           <span className="px-5 py-2 text-sm font-medium bg-red-500/10 border border-red-500/20 text-red-400 rounded-full backdrop-blur-sm cursor-not-allowed">
             Registration Closed
           </span>
        ) : (
          <Link 
            href="/register"
            className="px-5 py-2 text-sm font-medium bg-white/5 hover:bg-white/10 border border-white/10 rounded-full transition-all duration-300 backdrop-blur-sm"
          >
            Register
          </Link>
        )}
      </nav>

      <main className="relative z-10 flex flex-col items-center px-6 pt-12 pb-32 mx-auto w-full max-w-7xl">
        
        {/* Hero Section */}
        <div className="text-center max-w-4xl mx-auto mb-20 animate-in fade-in slide-in-from-bottom-8 duration-700">
          <div className="mb-6 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-medium uppercase tracking-wider">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
            </span>
            Course Registration Open
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-8 leading-[1.1]">
            {settings.course_title?.split(':')[0] || 'COE 453'}: <br />
            <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-rose-400 bg-clip-text text-transparent">
              {settings.course_title?.split(':')[1] || 'Distributed Computing'}
            </span>
          </h1>
          
          <p className="text-xl md:text-2xl font-light text-gray-300 mb-4">
            Master Scalable Systems for the Modern Cloud Era
          </p>
          
          <p className="text-base text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            {settings.course_description}
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {settings.registration_open === 'false' ? (
              <button 
                disabled
                className="group relative inline-flex items-center justify-center px-8 py-3.5 text-base font-semibold text-gray-400 bg-white/5 border border-white/5 rounded-full cursor-not-allowed"
              >
                Registration Closed
              </button>
            ) : (
              <Link 
                href="/register"
                className="group relative inline-flex items-center justify-center px-8 py-3.5 text-base font-semibold text-white bg-indigo-600 rounded-full overflow-hidden transition-all duration-300 hover:bg-indigo-700 hover:scale-105 hover:shadow-lg hover:shadow-indigo-500/25 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-[#0a0a0a]"
              >
                <span className="relative z-10 flex items-center gap-2">
                  Register for Presentation
                  <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                </span>
                <div className="absolute inset-0 -z-10 bg-gradient-to-r from-indigo-600 to-purple-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </Link>
            )}
            
            {settings.syllabus_url && (
              <a 
                href={settings.syllabus_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center px-8 py-3.5 text-base font-medium text-gray-300 bg-white/5 border border-white/10 rounded-full hover:bg-white/10 transition-all duration-300 backdrop-blur-sm gap-2"
              >
                <Download className="w-4 h-4" />
                Syllabus & Policy
              </a>
            )}
          </div>
        </div>

        {/* Video & Info Grid */}
        <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-32 animate-in fade-in slide-in-from-bottom-12 duration-700 delay-200">
          
          {/* Video Section */}
          <div className="relative group rounded-2xl overflow-hidden border border-white/10 bg-black/40 shadow-2xl aspect-video">
             <div className="absolute inset-0 bg-indigo-500/5 group-hover:bg-indigo-500/0 transition-colors duration-500 pointer-events-none" />
             <iframe 
               width="100%" 
               height="100%" 
               src={settings.video_url}
               title="Course Intro" 
               allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
               allowFullScreen
               className="w-full h-full"
             ></iframe>
          </div>

          {/* Why Distributed Computing */}
          <div className="space-y-8">
            <h2 className="text-3xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
              Why Distributed Computing?
            </h2>
            
            <div className="space-y-6">
              {[
                {
                  icon: Globe,
                  title: "Industry Demand",
                  desc: "High demand for distributed systems engineers in modern tech companies."
                },
                {
                  icon: Cloud,
                  title: "Wide Applications",
                  desc: "Essential for IoT systems, cloud platforms, and big data processing."
                },
                {
                  icon: Server,
                  title: "AWS Certification",
                  desc: "Opportunity to earn valuable AWS certifications during the course."
                }
              ].map((item, i) => (
                <div key={i} className="flex gap-4 items-start p-4 rounded-xl hover:bg-white/5 transition-colors duration-300 border border-transparent hover:border-white/5">
                  <div className="w-12 h-12 rounded-lg bg-indigo-500/10 flex items-center justify-center flex-shrink-0">
                    <item.icon className="w-6 h-6 text-indigo-400" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-1">{item.title}</h3>
                    <p className="text-gray-400 text-sm leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Lecturer Section */}
        <div className="w-full max-w-4xl mx-auto bg-gradient-to-br from-white/5 to-white/0 border border-white/10 rounded-3xl p-8 md:p-12 backdrop-blur-sm relative overflow-hidden animate-in fade-in slide-in-from-bottom-16 duration-700 delay-300">
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/2" />
          
          <div className="flex flex-col md:flex-row items-center gap-10 relative z-10">
            <div className="relative w-48 h-48 md:w-56 md:h-56 rounded-full border-4 border-indigo-500/20 overflow-hidden shadow-2xl flex-shrink-0">
              <Image 
                src="/lecturer.png" 
                alt={settings.lecturer_name || 'Lecturer'} 
                fill
                className="object-cover"
              />
            </div>
            
            <div className="text-center md:text-left">
              <span className="text-indigo-400 font-medium tracking-wide uppercase text-sm mb-2 block">Course Lecturer</span>
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">{settings.lecturer_name}</h2>
              
              <div className="flex flex-wrap justify-center md:justify-start gap-3 mb-6">
                {settings.lecturer_title?.split('|').map((part: string, i: number) => (
                  <span key={i} className="px-3 py-1 rounded-full bg-white/10 text-sm text-gray-300 border border-white/5">
                    {part.trim()}
                  </span>
                ))}
              </div>
              
              <p className="text-gray-400 leading-relaxed max-w-lg">
                Leading the way in researching scalable architectures and decentralized networks. 
                Dedicated to equipping students with the tools to build the future of the internet.
              </p>
            </div>
          </div>
        </div>

      </main>

      <footer className="relative z-10 border-t border-white/5 py-8 text-center text-gray-500 text-sm">
        <p>&copy; {new Date().getFullYear()} COE 453. All rights reserved.</p>
        <Link href="/admin/login" className="text-xs text-gray-800 hover:text-gray-600 mt-2 inline-block">Admin</Link>
      </footer>
    </div>
  );
}
