import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { status, loginGoogle, loginLocal, registerLocal, user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [error, setError] = useState('');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    if (status === 'authenticated' && user) {
      if (user.prepLevel) {
        navigate('/dashboard');
      } else {
        navigate('/onboarding');
      }
    }
  }, [status, user, navigate]);

  const handleGoogleSignIn = () => {
    setLoading(true);
    loginGoogle();
  };

  const handleLocalSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const res = isRegistering
      ? await registerLocal(name, email, password)
      : await loginLocal(email, password);

    if (!res.success) {
      setError(res.error);
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full bg-[#181715] text-[#D2CEC6] flex items-center justify-center p-4 sm:p-6 overflow-x-hidden">
      <div className="w-full sm:w-[440px] p-6 sm:p-8 rounded-2xl neo-card text-center">
        <div className="flex justify-center mb-6">
          <div className="w-12 h-12 rounded-xl bg-[#C85A32] flex items-center justify-center">
            <span className="font-serif font-bold text-2xl text-[#EFECE6]">N</span>
          </div>
        </div>

        <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#EFECE6] mb-2">
          {isRegistering ? 'Create an Account' : 'Welcome to NewsBrief'}
        </h2>
        <p className="text-sm text-[#8E8980] mb-8 max-w-xs mx-auto leading-relaxed">
          Start your journey. Get curated current affairs digests and validation quizzes.
        </p>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-6 gap-3">
            <div className="w-8 h-8 rounded-full border-4 border-[#C85A32] border-t-transparent animate-spin" />
            <span className="text-xs text-[#8E8980] font-medium">Securing session...</span>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            <button
              type="button"
              onClick={handleGoogleSignIn}
              className="w-full min-h-[44px] py-3 px-6 rounded-xl neo-btn font-bold flex items-center justify-center gap-3 cursor-pointer"
            >
              <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="currentColor">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              Continue with Google
            </button>

            <div className="relative flex py-2 items-center">
              <div className="flex-grow border-t border-[#36332E]" />
              <span className="flex-shrink-0 mx-4 text-xs text-[#8E8980] font-semibold uppercase">Or with Email</span>
              <div className="flex-grow border-t border-[#36332E]" />
            </div>

            <form onSubmit={handleLocalSubmit} className="flex flex-col gap-3">
              {isRegistering && (
                <input
                  type="text"
                  placeholder="Full Name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full min-h-[44px] px-4 py-3 rounded-xl input-surface text-sm focus:outline-none focus:border-[#C85A32]"
                />
              )}
              <input
                type="email"
                placeholder="Email Address"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full min-h-[44px] px-4 py-3 rounded-xl input-surface text-sm focus:outline-none focus:border-[#C85A32]"
              />
              <input
                type="password"
                placeholder="Password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full min-h-[44px] px-4 py-3 rounded-xl input-surface text-sm focus:outline-none focus:border-[#C85A32]"
              />

              {error && <p className="text-[#D96B6B] text-sm text-left px-1 font-medium">{error}</p>}

              <button
                type="submit"
                className="w-full min-h-[44px] py-3 mt-2 rounded-xl neo-btn-accent font-extrabold text-sm flex items-center justify-center cursor-pointer"
              >
                {isRegistering ? 'Sign Up' : 'Sign In'}
              </button>
            </form>

            <button
              type="button"
              onClick={() => {
                setIsRegistering(!isRegistering);
                setError('');
              }}
              className="min-h-[40px] mt-1 text-sm text-[#C85A32] hover:underline cursor-pointer font-semibold"
            >
              {isRegistering ? 'Already have an account? Sign In' : 'Need an account? Sign Up'}
            </button>
          </div>
        )}

        <div className="mt-8 pt-6 border-t border-[#36332E] flex items-center justify-center gap-1.5 text-xs text-[#8E8980] font-medium">
          <Sparkles className="w-3.5 h-3.5 text-[#D4A359]" />
          Editorial Exam Intelligence
        </div>
      </div>
    </div>
  );
}
