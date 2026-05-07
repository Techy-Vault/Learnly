import { useState } from 'react';
import { Search, UserPlus, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import api from '../../../api/axios';
import { useAuthStore } from '../../../store/authStore';

export function LinkChildForm() {
  const { parent, updateParent } = useAuthStore();
  const [email, setEmail] = useState('');
  const [searching, setSearching] = useState(false);
  const [foundStudent, setFoundStudent] = useState<{ id: string; name: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setSearching(true);
    setError(null);
    setFoundStudent(null);

    try {
      const res = await api.get(`/auth/find-student?email=${encodeURIComponent(email)}`);
      setFoundStudent(res.data);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Could not find a student with that email.');
    } finally {
      setSearching(false);
    }
  };

  const handleLink = async () => {
    if (!foundStudent || !parent) return;

    setSearching(true);
    try {
      const currentChildIds = parent.child_ids || [];
      if (currentChildIds.includes(foundStudent.id)) {
        setError('This child is already linked to your account.');
        return;
      }

      await updateParent({
        child_ids: [...currentChildIds, foundStudent.id]
      });
      
      setSuccess(true);
      setTimeout(() => {
        window.location.reload(); // Refresh to update dashboard
      }, 1500);
    } catch (err) {
      setError('Failed to link child. Please try again.');
    } finally {
      setSearching(false);
    }
  };

  if (success) {
    return (
      <div className="bg-green/10 border border-green/20 rounded-2xl p-8 text-center animate-fade-in">
        <div className="w-16 h-16 bg-green rounded-full flex items-center justify-center mx-auto mb-4 text-white shadow-lg">
          <CheckCircle2 size={32} />
        </div>
        <h3 className="text-xl font-bold text-near-black font-heading">Successfully Linked!</h3>
        <p className="text-muted mt-2">Linking {foundStudent?.name} to your dashboard...</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-3xl border border-border shadow-sm overflow-hidden animate-fade-in">
      <div className="p-8 border-b border-border bg-pale/30">
        <h3 className="text-xl font-bold text-near-black font-heading">Link your child's account</h3>
        <p className="text-sm text-muted mt-1">Enter your child's Learnly email address to track their progress.</p>
      </div>

      <div className="p-8 space-y-6">
        <form onSubmit={handleSearch} className="relative">
          <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-muted">
            <Search size={18} />
          </div>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="child@example.com"
            className="w-full pl-12 pr-32 py-4 rounded-xl border-2 border-border focus:border-green focus:ring-0 transition-all font-medium"
            required
          />
          <button
            type="submit"
            disabled={searching || !email}
            className="absolute right-2 top-2 bottom-2 px-6 bg-near-black text-white rounded-lg font-bold text-sm
                       hover:bg-near-black/90 transition-all disabled:opacity-50"
          >
            {searching ? <Loader2 size={18} className="animate-spin" /> : 'Search'}
          </button>
        </form>

        {error && (
          <div className="flex items-center gap-3 p-4 rounded-xl bg-red-50 text-red-700 border border-red-100 animate-shake">
            <AlertCircle size={18} className="shrink-0" />
            <p className="text-sm font-medium">{error}</p>
          </div>
        )}

        {foundStudent && !success && (
          <div className="p-6 rounded-2xl bg-cream border border-border-mid flex items-center justify-between animate-slide-up">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-green/10 flex items-center justify-center text-green font-bold text-xl">
                {foundStudent.name[0]}
              </div>
              <div>
                <p className="font-bold text-near-black">{foundStudent.name}</p>
                <p className="text-xs text-muted">Learnly Student</p>
              </div>
            </div>
            <button
              onClick={handleLink}
              disabled={searching}
              className="flex items-center gap-2 px-6 py-3 bg-green text-white rounded-xl font-bold text-sm
                         hover:bg-green-dark shadow-md transition-all active:scale-95"
            >
              <UserPlus size={16} />
              Link Account
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
