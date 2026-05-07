import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { YoutubePlayer } from '../../components/sprout/YoutubePlayer';
import { SproutGarden } from '../../components/sprout/SproutGarden';
import { OfflineAiManager } from '../../components/offline/OfflineAiManager';
import { useOfflineStore } from '../../store/offlineStore';
import { Download, PlayCircle, BookOpen, Waves, Sparkles } from 'lucide-react';

const CURATED_VIDEOS = [
  { id: 'dQw4w9WgXcQ', title: 'The Water Cycle for Kids' },
  { id: 'VnZlA7C17I4', title: 'Learn About Plants' },
  { id: '0p-O2_H9Y2Y', title: 'Solar System Adventure' },
];

const SproutDashboard: React.FC = () => {
  const { offlineChapters, loadOfflineChapters } = useOfflineStore();

  useEffect(() => {
    loadOfflineChapters();
  }, []);

  return (
    <div className="min-h-screen bg-[#FAF9F6] pb-24">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md sticky top-0 z-50 border-b border-emerald-100 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <Waves className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-2xl font-black text-emerald-900 tracking-tight">SPROUT MODE</h1>
        </div>
        <div className="flex items-center gap-2 bg-emerald-50 px-4 py-2 rounded-2xl border border-emerald-100">
          <Sparkles className="w-4 h-4 text-emerald-500" />
          <span className="text-xs font-black text-emerald-700 uppercase tracking-wider">Premium Tier</span>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-6 space-y-12">
        {/* Garden Section */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-black text-emerald-900 flex items-center gap-3">
              <div className="p-2 bg-emerald-100 rounded-xl">
                <BookOpen className="w-6 h-6 text-emerald-600" />
              </div>
              Your Growing Garden
            </h2>
          </div>
          <SproutGarden />
        </section>

        {/* Offline AI Manager */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-black text-emerald-900 flex items-center gap-3">
              <div className="p-2 bg-emerald-100 rounded-xl">
                <Download className="w-6 h-6 text-emerald-600" />
              </div>
              Offline Learning Setup
            </h2>
          </div>
          <OfflineAiManager />
        </section>

        {/* Learning Video */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-black text-emerald-900 flex items-center gap-3">
              <div className="p-2 bg-emerald-100 rounded-xl">
                <PlayCircle className="w-6 h-6 text-emerald-600" />
              </div>
              Fun Learning Today
            </h2>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <YoutubePlayer 
                videoId={CURATED_VIDEOS[0].id} 
                title={CURATED_VIDEOS[0].title} 
              />
            </div>
            <div className="space-y-4">
              <p className="text-emerald-900/40 text-xs font-bold uppercase tracking-widest ml-1">Up Next</p>
              {CURATED_VIDEOS.slice(1).map((vid) => (
                <motion.div 
                  key={vid.id} 
                  whileHover={{ y: -5 }}
                  className="bg-white p-4 rounded-[2rem] border-2 border-emerald-50 border-b-4 border-b-emerald-100 hover:border-emerald-200 transition-all cursor-pointer group flex gap-4"
                >
                  <div className="w-24 aspect-video bg-emerald-100 rounded-2xl flex items-center justify-center overflow-hidden flex-shrink-0">
                    <PlayCircle className="w-8 h-8 text-emerald-500 group-hover:scale-110 transition-transform" />
                  </div>
                  <h3 className="font-bold text-emerald-900 text-sm leading-tight self-center">{vid.title}</h3>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Offline Chapters */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-black text-emerald-900 flex items-center gap-3">
              <div className="p-2 bg-emerald-100 rounded-xl">
                <Download className="w-6 h-6 text-emerald-600" />
              </div>
              My Offline Lessons
            </h2>
          </div>
          {offlineChapters.length === 0 ? (
            <div className="bg-white border-2 border-dashed border-emerald-200 p-16 rounded-[3rem] text-center shadow-inner">
              <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-6">
                <Download className="w-10 h-10 text-emerald-300" />
              </div>
              <h3 className="text-xl font-bold text-emerald-900 mb-2">Your shelf is empty!</h3>
              <p className="text-emerald-900/50 font-medium italic max-w-sm mx-auto leading-relaxed">
                Go to your courses and tap the download icon to save lessons for your next flight or long trip!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {offlineChapters.map((chapter) => (
                <motion.div
                  key={chapter.id}
                  whileHover={{ y: -5 }}
                  className="bg-white p-6 rounded-[2.5rem] border-2 border-emerald-50 flex items-center justify-between group shadow-sm hover:shadow-md transition-all"
                >
                  <div className="flex items-center gap-5">
                    <div className="w-14 h-14 bg-emerald-500 rounded-2xl flex items-center justify-center text-white text-xl font-black shadow-lg shadow-emerald-500/20">
                      {chapter.subject.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="font-black text-emerald-900 tracking-tight">{chapter.title}</h3>
                      <p className="text-xs font-bold text-emerald-500 uppercase tracking-wider">Lesson saved offline</p>
                    </div>
                  </div>
                  <button className="w-14 h-14 bg-emerald-50 text-emerald-500 rounded-2xl flex items-center justify-center group-hover:bg-emerald-500 group-hover:text-white transition-all shadow-sm">
                    <PlayCircle className="w-7 h-7" />
                  </button>
                </motion.div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default SproutDashboard;
