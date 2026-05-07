import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Code, 
  Timer, 
  Terminal, 
  Play, 
  CheckCircle, 
  ChevronRight,
  Layout,
  Brain,
  History,
  Trophy,
  Search
} from 'lucide-react';
import { Button } from '../../components/ui/Button';

const TOPICS = [
  { name: 'Arrays', count: 42, icon: <Layout className="h-4 w-4" /> },
  { name: 'Linked Lists', count: 28, icon: <div className="h-4 w-4 border-2 border-current rounded-sm" /> },
  { name: 'Trees', count: 35, icon: <div className="h-4 w-4 border-b-2 border-r-2 border-current rotate-45" /> },
  { name: 'Graphs', count: 24, icon: <Brain className="h-4 w-4" /> },
  { name: 'DP', count: 18, icon: <Terminal className="h-4 w-4" /> },
];

export function DsaSprint() {
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const [isSprintActive, setIsSprintActive] = useState(false);
  const [timeLeft, setTimeLeft] = useState(1800); // 30 mins

  useEffect(() => {
    let timer: any;
    if (isSprintActive && timeLeft > 0) {
      timer = setInterval(() => setTimeLeft((t) => t - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [isSprintActive, timeLeft]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white">
      {/* Top Bar */}
      <div className="border-b border-white/5 bg-black/40 p-4 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4">
          <div className="flex items-center space-x-4">
            <div className="rounded-xl bg-green/10 p-2 border border-green/20">
              <Code className="h-5 w-5 text-green" />
            </div>
            <div>
              <h1 className="text-sm font-bold">DSA SPRINT SYSTEM</h1>
              <p className="text-[10px] uppercase tracking-widest text-white/30">Active Training // Builder Tier</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-6">
            <div className="flex items-center space-x-3 px-4 py-2 rounded-full bg-white/5 border border-white/10">
              <Timer className={`h-4 w-4 ${isSprintActive ? 'text-green animate-pulse' : 'text-white/20'}`} />
              <span className="font-mono text-sm font-bold tabular-nums">
                {isSprintActive ? formatTime(timeLeft) : '30:00'}
              </span>
            </div>
            {isSprintActive ? (
              <Button 
                onClick={() => setIsSprintActive(false)}
                className="bg-red-500 hover:bg-red-600 text-white font-bold px-6 py-2 rounded-btn text-xs"
              >
                END SPRINT
              </Button>
            ) : (
              <Button 
                onClick={() => setIsSprintActive(true)}
                disabled={!selectedTopic}
                className="bg-green hover:bg-green-dark text-white font-bold px-6 py-2 rounded-btn text-xs"
              >
                START SPRINT
              </Button>
            )}
          </div>
        </div>
      </div>

      <main className="mx-auto max-w-7xl p-6 lg:p-12">
        {!isSprintActive ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            {/* Left Column: Topic Selection */}
            <div className="lg:col-span-8">
               <h2 className="text-3xl font-bold mb-2">Initialize Training</h2>
               <p className="text-white/40 mb-10">Select a core topic to begin your high-intensity coding session.</p>
               
               <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {TOPICS.map((topic) => (
                    <button
                      key={topic.name}
                      onClick={() => setSelectedTopic(topic.name)}
                      className={`group relative flex flex-col items-start p-6 rounded-2xl border transition-all ${
                        selectedTopic === topic.name 
                        ? 'bg-green/10 border-green/50' 
                        : 'bg-white/[0.02] border-white/5 hover:border-white/20'
                      }`}
                    >
                      <div className={`mb-4 rounded-xl p-3 ${
                        selectedTopic === topic.name ? 'bg-green/20 text-green' : 'bg-white/5 text-white/40'
                      }`}>
                        {topic.icon}
                      </div>
                      <h3 className="text-lg font-bold mb-1">{topic.name}</h3>
                      <p className="text-xs text-white/30">{topic.count} problems available</p>
                      
                      {selectedTopic === topic.name && (
                        <motion.div 
                          layoutId="topic-active"
                          className="absolute top-6 right-6"
                        >
                          <CheckCircle className="h-5 w-5 text-green" />
                        </motion.div>
                      )}
                    </button>
                  ))}
               </div>
            </div>

            {/* Right Column: Stats & History */}
            <div className="lg:col-span-4 space-y-6">
               <div className="rounded-3xl border border-white/5 bg-white/[0.02] p-8">
                  <h3 className="text-[10px] font-bold uppercase tracking-widest text-white/40 mb-6 flex items-center">
                    <History className="mr-2 h-4 w-4" /> Recent Sprints
                  </h3>
                  <div className="space-y-4">
                     <SprintLog date="Today" topic="Graphs" result="3 Solved" xp="+150" />
                     <SprintLog date="Yesterday" topic="Arrays" result="5 Solved" xp="+250" />
                     <SprintLog date="05 May" topic="DP" result="2 Solved" xp="+100" />
                  </div>
               </div>

               <div className="rounded-3xl bg-gradient-to-br from-green/20 to-transparent p-8 border border-green/20">
                  <Trophy className="h-8 w-8 text-green mb-4" />
                  <h3 className="text-xl font-bold mb-2">Sprint Leaderboard</h3>
                  <p className="text-sm text-white/50 leading-relaxed mb-6">
                    You're currently in the top 5% of "Arrays" specialists this week.
                  </p>
                  <Button variant="ghost" className="w-full justify-between text-green hover:bg-green/10 border-green/20 px-4">
                    View Rankings <ChevronRight className="h-4 w-4" />
                  </Button>
               </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-200px)]">
             {/* Coding Workspace Simulation */}
             <div className="lg:col-span-8 rounded-3xl border border-white/10 bg-black overflow-hidden flex flex-col shadow-2xl">
                <div className="bg-[#111] border-b border-white/5 px-6 py-3 flex items-center justify-between">
                   <div className="flex items-center space-x-4">
                      <div className="flex space-x-1.5">
                         <div className="h-3 w-3 rounded-full bg-red-500/50" />
                         <div className="h-3 w-3 rounded-full bg-yellow-500/50" />
                         <div className="h-3 w-3 rounded-full bg-green-500/50" />
                      </div>
                      <span className="text-xs font-mono text-white/40">solution.py</span>
                   </div>
                   <div className="flex items-center space-x-4">
                      <select className="bg-transparent text-[10px] uppercase font-bold text-white/40 border-none outline-none">
                         <option>Python 3</option>
                         <option>Java 17</option>
                         <option>C++ 20</option>
                      </select>
                      <Button size="sm" className="bg-green/20 text-green border border-green/30 text-[10px] font-bold px-3 py-1 h-auto">
                        RUN TEST
                      </Button>
                   </div>
                </div>
                
                <div className="flex-1 p-8 font-mono text-sm overflow-y-auto">
                   <div className="text-white/20 mb-4"># Task: Implement Breadth First Search for a directed graph</div>
                   <div className="text-white/20 mb-4"># Input: adj_list: Dict[int, List[int]], start_node: int</div>
                   <div className="flex">
                      <span className="text-white/20 mr-4 w-6">1</span>
                      <span className="text-green">def</span>
                      <span className="text-white ml-2">bfs_traversal(adj_list, start_node):</span>
                   </div>
                   <div className="flex">
                      <span className="text-white/20 mr-4 w-6">2</span>
                      <span className="text-white/50 ml-6">visited = set()</span>
                   </div>
                   <div className="flex">
                      <span className="text-white/20 mr-4 w-6">3</span>
                      <span className="text-white/50 ml-6">queue = [start_node]</span>
                   </div>
                   <div className="flex">
                      <span className="text-white/20 mr-4 w-6">4</span>
                      <span className="text-white/50 ml-6 italic"># Start implementation below...</span>
                   </div>
                   <div className="mt-4 h-4 w-1 bg-green animate-pulse ml-6" />
                </div>
                
                <div className="h-1/4 bg-[#080808] border-t border-white/5 p-6 font-mono">
                   <div className="text-[10px] uppercase tracking-widest text-white/20 mb-3">Output Console</div>
                   <div className="text-xs text-white/40 leading-relaxed">
                      [INFO] Session initialized for topic: {selectedTopic}<br />
                      [INFO] Timer started: {formatTime(timeLeft)} remaining<br />
                      [WAIT] Waiting for code execution...
                   </div>
                </div>
             </div>

             {/* Problem Description Panel */}
             <div className="lg:col-span-4 flex flex-col space-y-6">
                <div className="flex-1 rounded-3xl border border-white/10 bg-white/[0.02] p-8 overflow-y-auto">
                   <h2 className="text-xl font-bold mb-4">01. Breadth First Search</h2>
                   <div className="flex items-center space-x-2 mb-6">
                      <span className="rounded-full bg-green-500/10 px-2 py-0.5 text-[10px] font-bold text-green-500 uppercase">Easy</span>
                      <span className="text-[10px] text-white/30 uppercase font-bold">150 XP</span>
                   </div>
                   
                   <div className="prose prose-invert prose-sm">
                      <p className="text-white/60 leading-relaxed">
                         Given an adjacency list representing a directed graph and a starting node, return a list containing the nodes in the order they are visited using BFS.
                      </p>
                      <h4 className="text-sm font-bold text-white/80 mt-6 mb-2">Example 1:</h4>
                      <pre className="bg-black/50 p-4 rounded-xl border border-white/5 text-[10px]">
                         Input: adj = &#123;0: [1, 2], 1: [2], 2: [0, 3], 3: [3]&#125;, start = 2<br />
                         Output: [2, 0, 3, 1]
                      </pre>
                   </div>
                </div>
                
                <div className="rounded-3xl border border-white/10 bg-green p-8 text-black">
                   <h3 className="text-sm font-bold uppercase tracking-widest mb-2">AI Hint (Lumi)</h3>
                   <p className="text-sm font-medium leading-relaxed opacity-80">
                      "Remember that BFS uses a Queue. Don't forget to mark nodes as visited immediately after adding them to the queue to avoid infinite loops."
                   </p>
                </div>
             </div>
          </div>
        )}
      </main>
    </div>
  );
}

function SprintLog({ date, topic, result, xp }: any) {
  return (
    <div className="flex items-center justify-between group cursor-default">
       <div className="flex flex-col">
          <span className="text-[10px] text-white/30 uppercase font-bold">{date}</span>
          <span className="text-sm font-bold text-white/80 group-hover:text-green transition-colors">{topic}</span>
       </div>
       <div className="text-right">
          <div className="text-xs font-bold">{result}</div>
          <div className="text-[10px] text-green font-black">{xp}</div>
       </div>
    </div>
  );
}
