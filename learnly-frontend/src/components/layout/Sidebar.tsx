import { NavLink, useNavigate } from 'react-router-dom';
import {
  Home, Headphones, MessageSquare, Target,
  User, LogOut, Accessibility, Video, Code,
  BookOpen, Mic2, PlayCircle
} from 'lucide-react';
import { LumiAvatar } from '../lumi/LumiAvatar';
import { Logo } from '../ui/Logo';

import { useAuthStore } from '../../store/authStore';
import { useVoiceStore } from '../../store/voiceStore';
import { useAccessibilityStore } from '../../store/accessibilityStore';

const NAV_ITEMS = [
  { name: 'Home',        path: '/dashboard',     icon: Home },
  { name: 'Audiobooks',  path: '/chapters',      icon: Headphones },
  { name: 'Lumi Chat',  path: '/lumi',          icon: MessageSquare },
  { name: 'Quizzes',    path: '/quizzes',       icon: Target },
  { name: 'Accessibility', path: '/accessibility', icon: Accessibility },
];

function NavItem({
  name,
  path,
  icon: Icon,
}: {
  name: string;
  path: string;
  icon: React.ElementType;
}) {
  return (
    <NavLink
      to={path}
      className={({ isActive }) =>
        `flex items-center px-4 py-3.5 text-[15px] font-semibold rounded-2xl transition-all duration-300 ${
          isActive
            ? 'bg-green text-white shadow-[0_8px_20px_rgba(45,106,79,0.25)] scale-[1.02]'
            : 'text-muted hover:bg-cream hover:text-near-black hover:translate-x-1'
        }`
      }
      aria-label={name}
    >
      <Icon className="mr-3 h-5 w-5" aria-hidden="true" />
      {name}
    </NavLink>
  );
}

export function Sidebar() {
  const navigate   = useNavigate();
  const { signOut, student } = useAuthStore();
  const { wakeWordActive } = useVoiceStore();
  const { wakeWordEnabled } = useAccessibilityStore();

  const handleSignOut = async () => {
    await signOut?.();
    navigate('/login');
  };

  return (
    <>
      {/* ── Desktop Sidebar ─────────────────────────────────── */}
      <aside
        className="hidden md:flex flex-col w-64 bg-surface border-r border-border h-screen fixed top-0 left-0"
        aria-label="Main navigation"
      >
        <NavLink to="/dashboard" className="p-8 flex items-center gap-2 hover:opacity-80 transition-opacity">
          <Logo className="h-9 w-auto" />
          {/* Wake word indicator */}
          {wakeWordEnabled && wakeWordActive && (
            <span
              className="wake-dot ml-auto"
              role="status"
              aria-label="Hey Lumi wake word is active"
              title="Listening for 'Hey Lumi'"
            />
          )}
        </NavLink>

        {/* Nav links */}
        <nav className="flex-1 px-4 mt-4 space-y-1" aria-label="App navigation">
          {NAV_ITEMS.map(item => (
            <NavItem key={item.path} {...item} />
          ))}
          
          {/* Builder Tier Specific */}
          {student?.tier === 'builder' && (
            <div className="pt-4 mt-4 border-t border-border">
              <p className="px-4 mb-2 text-[10px] font-bold uppercase tracking-widest text-green">Builder Tier</p>
              <NavItem name="DSA Sprint" path="/builder/dsa" icon={Code} />
              <NavItem name="Mock Interview" path="/builder/interview" icon={Video} />
              <NavItem name="Voice Studio" path="/builder/audiobook" icon={Mic2} />
            </div>
          )}
        </nav>


        {/* Bottom: Ask Lumi + profile + sign out */}
        <div className="p-4 border-t border-border mt-auto space-y-2">
          {/* Ask Lumi button */}
          <NavLink
            to="/lumi"
            className="flex items-center gap-3 px-4 py-3 bg-green text-white rounded-btn hover:bg-green-dark transition-all duration-200 shadow-[0_4px_16px_rgba(45,106,79,0.2)] hover:-translate-y-0.5"
            aria-label="Ask Lumi"
          >
            <LumiAvatar size={24} />
            <span className="text-sm font-semibold">Ask Lumi</span>
          </NavLink>

          <NavLink
            to="/profile"
            className={({ isActive }) =>
              `flex items-center px-4 py-3 text-sm font-medium rounded-xl transition-colors ${
                isActive
                  ? 'bg-cream text-green shadow-sm'
                  : 'text-muted hover:bg-cream hover:text-near-black'
              }`
            }
            aria-label="Profile"
          >
            <User className="mr-3 h-5 w-5" aria-hidden="true" />
            Profile
          </NavLink>

          <button
            onClick={handleSignOut}
            className="flex w-full items-center px-4 py-3 text-sm font-medium rounded-xl
                       text-red hover:bg-red/10 transition-colors
                       focus-visible:ring-2 focus-visible:ring-red focus-visible:ring-offset-2"
            aria-label="Sign out of Learnly"
          >
            <LogOut className="mr-3 h-5 w-5" aria-hidden="true" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* ── Mobile Bottom Nav ───────────────────────────────── */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 bg-surface border-t border-border z-50 flex justify-around items-center h-16 pb-safe"
        aria-label="Mobile navigation"
      >
        <NavLink
          to="/dashboard"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center flex-1 h-full space-y-1 transition-colors ${
              isActive ? 'text-green' : 'text-muted hover:text-near-black'
            }`
          }
          aria-label="Home"
        >
          <Home className="h-5 w-5" aria-hidden="true" />
          <span className="text-[10px] font-medium">Home</span>
        </NavLink>

        <NavLink
          to="/chapters"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center flex-1 h-full space-y-1 transition-colors ${
              isActive ? 'text-green' : 'text-muted hover:text-near-black'
            }`
          }
          aria-label="Chapters"
        >
          <Headphones className="h-5 w-5" aria-hidden="true" />
          <span className="text-[10px] font-medium">Chapters</span>
        </NavLink>

        {student?.tier === 'builder' ? (
          <NavLink
            to="/builder/interview"
            className={({ isActive }) =>
              `flex flex-col items-center justify-center flex-1 h-full space-y-1 transition-colors ${
                isActive ? 'text-green' : 'text-muted hover:text-near-black'
              }`
            }
            aria-label="Mock Interview"
          >
            <Video className="h-5 w-5" aria-hidden="true" />
            <span className="text-[10px] font-medium">Interview</span>
          </NavLink>
        ) : (
          <NavLink
            to="/lumi"
            className={({ isActive }) =>
              `flex flex-col items-center justify-center flex-1 h-full space-y-1 transition-colors ${
                isActive ? 'text-green' : 'text-muted hover:text-near-black'
              }`
            }
            aria-label="Lumi Chat"
          >
            <MessageSquare className="h-5 w-5" aria-hidden="true" />
            <span className="text-[10px] font-medium">Lumi</span>
          </NavLink>
        )}

        <NavLink
          to="/quizzes"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center flex-1 h-full space-y-1 transition-colors ${
              isActive ? 'text-green' : 'text-muted hover:text-near-black'
            }`
          }
          aria-label="Quizzes"
        >
          <Target className="h-5 w-5" aria-hidden="true" />
          <span className="text-[10px] font-medium">Quizzes</span>
        </NavLink>

        <NavLink
          to="/profile"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center flex-1 h-full space-y-1 transition-colors ${
              isActive ? 'text-green' : 'text-muted hover:text-near-black'
            }`
          }
          aria-label="Profile"
        >
          <User className="h-5 w-5" aria-hidden="true" />
          <span className="text-[10px] font-medium">Profile</span>
        </NavLink>
      </nav>

    </>
  );
}
