import { motion } from 'framer-motion';
import { useNavigate, NavLink } from 'react-router-dom';
import { 
  ArrowRight, 
  Play, 
  Mic, 
  Globe, 
  Sparkles, 
  BookOpen, 
  Users, 
  Zap, 
  ShieldCheck,
  CheckCircle2,
  ChevronRight,
  TrendingUp,
  MessageSquare,
  Search,
  Star
} from 'lucide-react';
import { 
  BlurFade, 
  WordPullUp, 
  NumberTicker, 
  Marquee 
} from '../../components/ui/animations';
import { Logo } from '../../components/ui/Logo';
import { cn } from '../../utils/helpers';

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-cream selection:bg-green selection:text-white font-body">
      {/* ── NAVIGATION ── */}
      <nav className="fixed top-0 left-0 right-0 z-[100] px-6 py-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between glass px-8 py-4 rounded-full premium-shadow border-white/20">
          <NavLink to="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
            <Logo className="h-9 w-auto" />
          </NavLink>
          
          <div className="hidden lg:flex items-center gap-10">
            <a href="#features" className="text-[15px] font-medium text-near-black hover:text-green transition-colors">Features</a>
            <a href="#how-it-works" className="text-[15px] font-medium text-near-black hover:text-green transition-colors">How it works</a>
            <a href="#tiers" className="text-[15px] font-medium text-near-black hover:text-green transition-colors">Tiers</a>
            <a href="#pricing" className="text-[15px] font-medium text-near-black hover:text-green transition-colors">Pricing</a>
          </div>

          <div className="flex items-center gap-6">
            <button 
              onClick={() => navigate('/login')}
              className="text-[15px] font-bold text-near-black hover:text-green transition-colors"
            >
              Log in
            </button>
            <button 
              onClick={() => navigate('/signup')}
              className="bg-green text-white px-7 py-3.5 rounded-full text-[15px] font-bold premium-shadow hover:bg-green-dark hover:-translate-y-0.5 transition-all active:translate-y-0 flex items-center gap-2"
            >
              Get Started Free
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </nav>

      {/* ── HERO SECTION ── */}
      <section className="pt-44 pb-24 px-6 relative">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-10">
            <BlurFade delay={0.1}>
              <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-pale border border-green/10 text-green text-[13px] font-bold uppercase tracking-widest">
                <div className="w-1.5 h-1.5 rounded-full bg-green animate-pulse" />
                AI-Powered Learning — Built for India
              </div>
            </BlurFade>

            <div className="space-y-6">
              <h1 className="text-6xl md:text-[84px] leading-[1.05] tracking-tight text-near-black font-display italic">
                The AI tutor <br />
                that grows <br />
                with <span className="text-green">your child.</span>
              </h1>
              <p className="text-xl text-body max-w-xl leading-relaxed font-medium">
                From nursery rhymes to engineering interviews — Lumi, our 
                AI companion, adapts to every age, every syllabus, every 
                learning style. In 11 Indian languages.
              </p>
            </div>

            <BlurFade delay={0.3} className="flex flex-col sm:flex-row items-center gap-6 pt-4">
              <button 
                onClick={() => navigate('/signup')}
                className="w-full sm:w-auto h-16 px-10 bg-green text-white rounded-full font-bold text-lg flex items-center justify-center gap-3 group premium-shadow hover:bg-green-dark transition-all"
              >
                Start Learning Free
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
              <button className="flex items-center gap-2.5 text-lg font-bold text-near-black hover:text-green transition-colors group">
                See how it works
                <div className="w-10 h-10 rounded-full border border-border flex items-center justify-center group-hover:border-green group-hover:bg-pale transition-all">
                  <ArrowRight className="w-5 h-5 rotate-45" />
                </div>
              </button>
            </BlurFade>

            <BlurFade delay={0.4} className="flex items-center gap-6 pt-6">
              <div className="flex -space-x-3">
                {[1, 2, 3].map(i => (
                  <div key={i} className="w-12 h-12 rounded-full border-[3px] border-cream bg-surface overflow-hidden">
                    <img src={`https://i.pravatar.cc/100?img=${i+20}`} alt="User" />
                  </div>
                ))}
              </div>
              <p className="text-sm font-medium text-muted leading-tight">
                Trusted by <span className="text-near-black font-bold">2,400+ students</span> across <br />
                Karnataka, Tamil Nadu & Maharashtra
              </p>
            </BlurFade>
          </div>

          <div className="lg:col-span-5 relative">
            <div className="relative z-10 p-2 bg-white rounded-[3rem] shadow-2xl border border-border/50">
              <img 
                src="/assets/landing/lumi_chat_mockup_1778160299317.png" 
                alt="Lumi AI Chat Interface" 
                className="rounded-[2.5rem] w-full h-auto"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ── STATS BAR ── */}
      <section className="bg-white border-y border-border py-12 px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-12 text-center">
          <StatItem value={2400} label="Students Learning" suffix="+" />
          <StatItem value={11} label="Indian Languages" />
          <StatItem value={4} label="Learning Tiers" />
          <StatItem value={3} label="User Roles" />
        </div>
      </section>

      {/* ── THE PROBLEM SECTION ── */}
      <section className="py-32 px-6">
        <div className="max-w-7xl mx-auto space-y-24">
          <div className="text-center space-y-4">
            <span className="text-[12px] font-bold uppercase tracking-[0.2em] text-muted">The Problem</span>
            <h2 className="text-5xl md:text-[64px] font-bold leading-tight font-display italic">
              Every child learns differently. <br />
              <span className="text-green">Most schools don't.</span>
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-10">
            <ProblemCard 
              number="01"
              icon={<Users className="w-6 h-6" />}
              title="One pace for all"
              description="Classrooms move at the average speed. Your child, who learns faster or needs more time, gets left behind."
            />
            <ProblemCard 
              number="02"
              icon={<MessageSquare className="w-6 h-6" />}
              title="No personalised help at home"
              description="Tuitions are expensive. WhatsApp groups aren't teaching. Parents can't always explain Class 9 Physics."
            />
            <ProblemCard 
              number="03"
              icon={<Globe className="w-6 h-6" />}
              title="Learning stops without internet"
              description="250 million Indian students live in areas with unreliable connectivity. Learning shouldn't stop when WiFi does."
            />
          </div>
        </div>
      </section>

      {/* ── TIERS SECTION ── */}
      <section id="tiers" className="py-32 px-6 bg-near-black text-white rounded-[4rem] mx-6 mb-32 overflow-hidden relative">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_0%,rgba(45,106,79,0.2),transparent)] pointer-events-none" />
        
        <div className="max-w-7xl mx-auto space-y-20 relative z-10">
          <div className="flex flex-col md:flex-row items-center gap-8 justify-center text-center md:text-left">
            <div className="w-20 h-20 rounded-full bg-green/20 flex items-center justify-center border border-green/30">
              <Sparkles className="w-10 h-10 text-green" />
            </div>
            <h2 className="text-4xl md:text-5xl font-bold font-heading">
              Lumi knows how old you are. <br />
              And <span className="text-green font-display">teaches accordingly.</span>
            </h2>
          </div>

          <div className="grid md:grid-cols-4 gap-6">
            <TierCard 
              tier="Sprout"
              age="Ages 3-8"
              color="amber"
              description="Rhymes, ABCs, storytelling. Lumi speaks slowly, sings, and celebrates every answer."
            />
            <TierCard 
              tier="Scholar"
              age="Ages 9-14"
              color="blue"
              description="NCERT & ICSE syllabus. Explains concepts, solves problems, reads chapters aloud."
            />
            <TierCard 
              tier="Achiever"
              age="Ages 15-18"
              color="purple"
              description="Board exam prep, PYQs, weak topic detection, complex problem solving."
            />
            <TierCard 
              tier="Builder"
              age="Ages 18-24"
              color="green"
              description="DSA sprints, AI mock interviews via video avatar, placement prep."
            />
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS SECTION ── */}
      <section id="how-it-works" className="py-32 px-6">
        <div className="max-w-7xl mx-auto space-y-32">
          <div className="text-center space-y-4">
            <span className="text-[12px] font-bold uppercase tracking-[0.2em] text-muted">What Learnly Does</span>
            <h2 className="text-5xl md:text-[64px] font-bold leading-tight font-display italic">
              Three things that change <br />
              <span className="text-green">how learning feels.</span>
            </h2>
          </div>

          {/* STEP 1 */}
          <StepSection 
            number="01"
            title="Upload a chapter. Get an audiobook."
            description="Students upload any textbook page — PDF or photo. Lumi reads it, structures it, and converts it into natural-sounding audiobooks in their language. Then they can ask Lumi about it."
            tags={['PDF & image upload', '11 Indian languages', 'Talk to Lumi after']}
            image="/assets/landing/audiobook_step_mockup_1778160316410.png"
          />

          {/* STEP 2 */}
          <StepSection 
            number="02"
            title="Quizzes that teach, not just test."
            description="Teachers or Lumi auto-generates MCQ quizzes from any topic. Students get instant feedback with Lumi explaining every wrong answer — turning mistakes into learning moments."
            tags={['Teacher upload', 'AI generation', 'Instant Lumi feedback']}
            image="/assets/landing/quiz_step_mockup_1778160333583.png"
            reverse
          />

          {/* STEP 3 */}
          <StepSection 
            number="03"
            title="Interview practice with an AI you can't fool."
            description="Engineering students interview with a Beyond Presence AI avatar. Lumi scores answer clarity, technical accuracy, and confidence in real time. You get a report that tells you exactly what to fix."
            tags={['AI avatar interview', 'Real-time scoring', 'Actionable feedback']}
            image="/assets/landing/interview_step_mockup_1778160348266.png"
          />
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section className="py-32 px-6 bg-white border-y border-border">
        <div className="max-w-7xl mx-auto space-y-20">
          <div className="text-center space-y-4">
            <span className="text-[12px] font-bold uppercase tracking-[0.2em] text-muted">What they say</span>
            <h2 className="text-5xl font-bold font-heading">
              Real students. <span className="font-display text-green">Real results.</span>
            </h2>
          </div>

          <div className="grid md:grid-cols-5 gap-6">
            <TestimonialCard 
              name="Rohan S."
              role="Class 8, Mangaluru"
              content="Lumi explains Newton's laws better than my teacher did for 3 months. I cleared my Science test!"
            />
            <TestimonialCard 
              name="Priya M."
              role="Parent, Bengaluru"
              content="My daughter used to avoid studying. Now she opens Learnly on her own. The audiobooks changed everything."
            />
            <TestimonialCard 
              name="Vivek R."
              role="Engineering Student"
              content="The mock interview with the AI avatar felt real. I got placed at Infosys and genuinely credit the DSA sprint."
            />
            <TestimonialCard 
              name="Suresh T."
              role="Teacher, Indore"
              content="I uploaded my entire question bank and Lumi created 20 quizzes in 2 minutes. I can't go back."
            />
             <TestimonialCard 
              name="Ananya K."
              role="Class 6, Rural Kerala"
              content="I use it offline at home. Lumi speaks Kannada for me. I didn't think it could do that."
            />
          </div>
        </div>
      </section>

      {/* ── PRICING SECTION ── */}
      <section id="pricing" className="py-32 px-6">
        <div className="max-w-7xl mx-auto space-y-24">
          <div className="text-center space-y-4">
            <span className="text-[12px] font-bold uppercase tracking-[0.2em] text-muted">Pricing</span>
            <h2 className="text-5xl md:text-6xl font-bold font-heading">
              Free to learn. <span className="font-display text-green">Powerful when you need more.</span>
            </h2>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            <PricingCard 
              title="ALWAYS FREE"
              price="0"
              subtitle="For students getting started."
              features={[
                'Lumi chat (20 queries/day)',
                '5 quiz attempts/month',
                '1 chapter upload/month',
                'Offline mode (limited)',
                'Basic progress tracking'
              ]}
              cta="Start Free"
            />
            <PricingCard 
              title="MOST POPULAR"
              price="149"
              subtitle="For students serious about results."
              highlight
              features={[
                'All Free features, plus',
                'Unlimited Lumi queries',
                'Unlimited chapter uploads + audiobooks',
                'Full offline mode',
                'Detailed AI progress reports',
                'Mock interview access'
              ]}
              cta="Get Premium"
            />
            <PricingCard 
              title="FOR SCHOOLS & COLLEGES"
              price="15,000"
              subtitle="Per school. Unlimited students."
              features={[
                'All Premium features, plus',
                'Teacher dashboard',
                'Parent portal',
                'Analytics export',
                'Bulk onboarding',
                'Priority support'
              ]}
              cta="Contact Us"
            />
          </div>
        </div>
      </section>

      {/* ── FINAL CTA ── */}
      <section className="pb-32 px-6">
        <div className="max-w-7xl mx-auto bg-near-black rounded-[4rem] p-16 md:p-24 text-center space-y-12 relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(45,106,79,0.3),transparent)] pointer-events-none" />
          
          <div className="flex flex-col items-center gap-10 relative z-10">
            <div className="w-24 h-24 rounded-full bg-green/20 flex items-center justify-center border border-green/30">
              <Sparkles className="w-12 h-12 text-green" />
            </div>
            
            <h2 className="text-5xl md:text-[84px] font-bold text-white leading-tight">
              Ready to learn <br />
              the smarter way?
            </h2>

            <p className="text-white/60 text-xl font-medium max-w-2xl">
              Join 2,400+ students already learning with Lumi. 
              Free forever to start.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-6 w-full justify-center">
              <button 
                onClick={() => navigate('/signup')}
                className="h-18 px-12 bg-white text-near-black rounded-full font-bold text-xl hover:bg-surface transition-all premium-shadow"
              >
                Start Learning Free
              </button>
              <button className="h-18 px-12 bg-white/10 text-white border border-white/20 backdrop-blur-sm rounded-full font-bold text-xl hover:bg-white/20 transition-all">
                Talk to our team
              </button>
            </div>
            
            <p className="text-white/40 text-sm font-bold uppercase tracking-widest pt-4">
              No credit card required • NCERT & ICSE Aligned
            </p>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="bg-cream border-t border-border py-24 px-6">
        <div className="max-w-7xl mx-auto grid md:grid-cols-12 gap-16">
          <div className="md:col-span-4 space-y-8">
            <Logo className="h-10 w-auto" />
            <p className="text-muted text-lg leading-relaxed">
              Making education accessible, engaging, and personalized for every student in India. 
              Powered by AI, built for love.
            </p>
            <div className="flex gap-6">
              {['Twitter', 'LinkedIn', 'Instagram'].map(social => (
                <a key={social} href="#" className="text-sm font-bold text-near-black hover:text-green transition-colors uppercase tracking-widest">{social}</a>
              ))}
            </div>
          </div>
          
          <div className="md:col-span-2 space-y-8">
            <h4 className="font-bold text-near-black uppercase tracking-[0.2em] text-xs">Product</h4>
            <ul className="space-y-5">
              <li><a href="#" className="text-[15px] font-medium text-muted hover:text-green transition-colors">Audiobooks</a></li>
              <li><a href="#" className="text-[15px] font-medium text-muted hover:text-green transition-colors">Lumi Chat</a></li>
              <li><a href="#" className="text-[15px] font-medium text-muted hover:text-green transition-colors">Quizzes</a></li>
              <li><a href="#" className="text-[15px] font-medium text-muted hover:text-green transition-colors">Teacher Tools</a></li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-8">
            <h4 className="font-bold text-near-black uppercase tracking-[0.2em] text-xs">Explore</h4>
            <ul className="space-y-5">
              <li><a href="#" className="text-[15px] font-medium text-muted hover:text-green transition-colors">Features</a></li>
              <li><a href="#" className="text-[15px] font-medium text-muted hover:text-green transition-colors">How it works</a></li>
              <li><a href="#" className="text-[15px] font-medium text-muted hover:text-green transition-colors">Pricing</a></li>
              <li><a href="#" className="text-[15px] font-medium text-muted hover:text-green transition-colors">Download App</a></li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-8">
            <h4 className="font-bold text-near-black uppercase tracking-[0.2em] text-xs">Support</h4>
            <ul className="space-y-5">
              <li><a href="#" className="text-[15px] font-medium text-muted hover:text-green transition-colors">Help Center</a></li>
              <li><a href="#" className="text-[15px] font-medium text-muted hover:text-green transition-colors">Contact</a></li>
              <li><a href="#" className="text-[15px] font-medium text-muted hover:text-green transition-colors">Privacy</a></li>
              <li><a href="#" className="text-[15px] font-medium text-muted hover:text-green transition-colors">Terms</a></li>
            </ul>
          </div>
        </div>
        
        <div className="max-w-7xl mx-auto mt-24 pt-12 border-t border-border flex flex-col md:flex-row justify-between items-center gap-8">
          <p className="text-[15px] font-medium text-muted">© {new Date().getFullYear()} Learnly AI. All rights reserved.</p>
          <div className="flex items-center gap-3 px-4 py-2 bg-white rounded-full border border-border">
            <div className="w-2 h-2 rounded-full bg-green animate-pulse" />
            <span className="text-[11px] font-bold text-near-black uppercase tracking-widest">All Systems Operational</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

// ── HELPER COMPONENTS ──

function StatItem({ value, label, suffix = "" }: { value: number, label: string, suffix?: string }) {
  return (
    <div className="space-y-2">
      <div className="text-4xl md:text-5xl font-bold text-near-black flex items-center justify-center">
        <NumberTicker value={value} />{suffix}
      </div>
      <div className="text-[13px] font-bold text-muted uppercase tracking-widest">{label}</div>
    </div>
  );
}

function ProblemCard({ number, icon, title, description }: { number: string, icon: React.ReactNode, title: string, description: string }) {
  return (
    <div className="bg-white p-10 rounded-[2.5rem] border border-border hover:shadow-2xl transition-all duration-500 group relative overflow-hidden">
      <div className="absolute top-8 right-8 text-5xl font-bold text-cream group-hover:text-pale transition-colors duration-500">{number}</div>
      <div className="w-14 h-14 rounded-2xl bg-cream flex items-center justify-center mb-8 text-green relative z-10">
        {icon}
      </div>
      <h3 className="text-2xl font-bold mb-4 relative z-10">{title}</h3>
      <p className="text-muted leading-relaxed relative z-10">{description}</p>
    </div>
  );
}

function TierCard({ tier, age, color, description }: { tier: string, age: string, color: string, description: string }) {
  const colors: any = {
    amber: "border-amber-500/30 text-amber-500 bg-amber-500/5",
    blue: "border-blue-500/30 text-blue-500 bg-blue-500/5",
    purple: "border-purple-500/30 text-purple-500 bg-purple-500/5",
    green: "border-green/30 text-green bg-green/5"
  };

  return (
    <div className="bg-white/5 border border-white/10 p-8 rounded-[2rem] hover:bg-white/10 transition-all duration-300 group">
      <div className={cn("inline-flex items-center gap-2 px-3 py-1 rounded-full text-[12px] font-bold uppercase tracking-wider mb-6", colors[color])}>
        <div className={cn("w-1.5 h-1.5 rounded-full", color === 'green' ? 'bg-green' : `bg-${color}-500`)} />
        {tier}
      </div>
      <p className="text-white leading-relaxed mb-8 h-20">{description}</p>
      <div className={cn("inline-block px-4 py-2 rounded-xl text-sm font-bold bg-white/10", colors[color])}>
        {age}
      </div>
    </div>
  );
}

function StepSection({ number, title, description, tags, image, reverse = false }: { number: string, title: string, description: string, tags: string[], image: string, reverse?: boolean }) {
  return (
    <div className={cn("grid lg:grid-cols-2 gap-20 items-center", reverse ? "lg:flex-row-reverse" : "")}>
      <div className={cn("space-y-8", reverse ? "lg:order-2" : "")}>
        <div className="text-6xl font-bold text-cream font-heading">{number}</div>
        <h3 className="text-4xl md:text-5xl font-bold leading-tight">{title}</h3>
        <p className="text-xl text-muted leading-relaxed">{description}</p>
        <div className="flex flex-wrap gap-3">
          {tags.map(tag => (
            <span key={tag} className="px-4 py-2 bg-pale text-green text-[13px] font-bold rounded-full border border-green/10">
              {tag}
            </span>
          ))}
        </div>
      </div>
      <div className={cn("relative", reverse ? "lg:order-1" : "")}>
        <div className="p-3 bg-white rounded-[3rem] shadow-2xl border border-border/50">
          <img src={image} alt={title} className="rounded-[2.5rem] w-full h-auto" />
        </div>
      </div>
    </div>
  );
}

function TestimonialCard({ name, role, content }: { name: string, role: string, content: string }) {
  return (
    <div className="bg-white p-8 rounded-[2rem] border border-border hover:border-green/20 transition-all space-y-6">
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map(i => <Star key={i} className="w-4 h-4 fill-amber-500 text-amber-500" />)}
      </div>
      <p className="text-near-black font-medium leading-relaxed italic">"{content}"</p>
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 rounded-full bg-green/10 flex items-center justify-center text-green font-bold text-sm">
          {name[0]}
        </div>
        <div>
          <p className="text-sm font-bold text-near-black">{name}</p>
          <p className="text-[11px] font-medium text-muted uppercase tracking-wider">{role}</p>
        </div>
      </div>
    </div>
  );
}

function PricingCard({ title, price, subtitle, features, cta, highlight = false }: { title: string, price: string, subtitle: string, features: string[], cta: string, highlight?: boolean }) {
  return (
    <div className={cn(
      "p-12 rounded-[3rem] border transition-all duration-500 relative flex flex-col",
      highlight 
        ? "bg-white border-green ring-8 ring-green/5 shadow-2xl scale-105 z-10" 
        : "bg-white border-border hover:border-muted shadow-sm"
    )}>
      {highlight && (
        <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1.5 bg-green text-white text-[11px] font-bold uppercase tracking-widest rounded-full">
          Recommended
        </div>
      )}
      
      <div className="space-y-6 mb-10">
        <h4 className="text-[11px] font-bold text-green uppercase tracking-[0.2em]">{title}</h4>
        <div className="flex items-baseline gap-1">
          <span className="text-5xl font-bold text-near-black">₹{price}</span>
          <span className="text-muted font-medium">/month</span>
        </div>
        <p className="text-muted font-medium">{subtitle}</p>
      </div>

      <div className="space-y-5 flex-grow mb-12">
        {features.map(f => (
          <div key={f} className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-green shrink-0 mt-0.5" />
            <span className="text-[15px] font-medium text-near-black">{f}</span>
          </div>
        ))}
      </div>

      <button className={cn(
        "w-full h-16 rounded-2xl font-bold text-lg transition-all",
        highlight 
          ? "bg-green text-white shadow-xl hover:bg-green-dark" 
          : "bg-surface text-near-black hover:bg-border"
      )}>
        {cta}
      </button>
    </div>
  );
}
