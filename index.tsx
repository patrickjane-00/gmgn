import React, { useState, useEffect } from 'react';
import { Wallet, Send, Users, TrendingUp, ArrowLeft, Sun, Moon, Zap } from 'lucide-react';

// Farcaster SDK - Note: In production, import from '@farcaster/miniapp-sdk'
const sdk = {
  actions: {
    ready: async () => {
      console.log('✅ Mini App is ready');
    },
    close: () => {
      console.log('Closing mini app');
    },
    addMiniApp: async () => {
      console.log('Add mini app prompt');
    }
  },
  context: {
    user: { fid: 12345, username: 'basebuilder', displayName: 'Base Builder' },
    location: { type: 'default' }
  }
};

// Mock chain data
const CHAINS = [
  { name: 'Base', logo: '/chain-logos/base.webp', color: 'from-blue-500 to-blue-700' },
  { name: 'Optimism', logo: '/chain-logos/optimism.webp', color: 'from-red-500 to-red-700' },
  { name: 'Mode', logo: '/chain-logos/mode.webp', color: 'from-lime-500 to-lime-700' },
  { name: 'Lisk', logo: '/chain-logos/lisk.webp', color: 'from-indigo-500 to-indigo-700' },
];

export default function FarcasterBaseMiniApp() {
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'home' | 'chains' | 'greeting'>('home');
  const [selectedChain, setSelectedChain] = useState<string | null>(null);
  const [xp, setXp] = useState(0);
  const [gmCount, setGmCount] = useState(0);
  const [gnCount, setGnCount] = useState(0);
  const [streak, setStreak] = useState(0);

  useEffect(() => {
    async function init() {
      try {
        // Initialize Farcaster SDK
        await sdk.actions.ready();
        
        // Load user stats from localStorage
        setXp(parseInt(localStorage.getItem('xp') || '0'));
        setGmCount(parseInt(localStorage.getItem('gm_count') || '0'));
        setGnCount(parseInt(localStorage.getItem('gn_count') || '0'));
        setStreak(parseInt(localStorage.getItem('streak') || '0'));
      } catch (error) {
        console.error('Failed to initialize:', error);
      } finally {
        setLoading(false);
      }
    }
    init();
  }, []);

  const handleGreeting = async (type: 'gm' | 'gn') => {
    const xpGain = type === 'gm' ? 10 : 5;
    const newXp = xp + xpGain;
    const newStreak = streak + 1;
    
    setXp(newXp);
    setStreak(newStreak);
    
    if (type === 'gm') {
      const newCount = gmCount + 1;
      setGmCount(newCount);
      localStorage.setItem('gm_count', newCount.toString());
    } else {
      const newCount = gnCount + 1;
      setGnCount(newCount);
      localStorage.setItem('gn_count', newCount.toString());
    }
    
    localStorage.setItem('xp', newXp.toString());
    localStorage.setItem('streak', newStreak.toString());
    
    // Show success message
    alert(`${type.toUpperCase()} sent on ${selectedChain}! +${xpGain} XP 🎉`);
    
    // Return to chains view
    setView('chains');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-20 h-20 border-4 border-white border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-white text-xl font-bold">Loading GMGN...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900">
      {/* Header */}
      <header className="bg-black/20 backdrop-blur-lg border-b border-white/10 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
              <Zap className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-white font-bold text-lg">GMGN</h1>
              <p className="text-blue-300 text-xs">Multi-Chain Greetings</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="text-right hidden sm:block">
              <p className="text-white font-bold text-sm">@{sdk.context.user.username}</p>
              <p className="text-blue-300 text-xs">{xp} XP</p>
            </div>
            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-600 rounded-full flex items-center justify-center">
              <span className="text-white font-bold">{sdk.context.user.username[0].toUpperCase()}</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 py-8">
        {view === 'home' && (
          <HomeView 
            xp={xp} 
            gmCount={gmCount} 
            gnCount={gnCount} 
            streak={streak}
            onStart={() => setView('chains')}
          />
        )}
        
        {view === 'chains' && (
          <ChainsView 
            chains={CHAINS}
            onSelectChain={(chain) => {
              setSelectedChain(chain);
              setView('greeting');
            }}
            onBack={() => setView('home')}
          />
        )}
        
        {view === 'greeting' && selectedChain && (
          <GreetingView 
            chain={selectedChain}
            onGreeting={handleGreeting}
            onBack={() => setView('chains')}
          />
        )}
      </main>

      {/* Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 bg-black/20 backdrop-blur-lg border-t border-white/10">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex justify-around py-3">
            <NavButton icon={<Wallet />} label="Home" active={view === 'home'} onClick={() => setView('home')} />
            <NavButton icon={<Send />} label="Send" active={view === 'chains'} onClick={() => setView('chains')} />
            <NavButton icon={<Users />} label="Friends" onClick={() => alert('Coming soon!')} />
            <NavButton icon={<TrendingUp />} label="Stats" onClick={() => alert(`XP: ${xp} | GM: ${gmCount} | GN: ${gnCount}`)} />
          </div>
        </div>
      </nav>
    </div>
  );
}

// Component: Home View
function HomeView({ xp, gmCount, gnCount, streak, onStart }: any) {
  return (
    <div className="space-y-6 pb-24">
      {/* Hero Card */}
      <div className="bg-white/10 backdrop-blur-lg rounded-3xl p-8 border border-white/20 text-center">
        <h2 className="text-white text-5xl font-bold mb-4">Say GM or GN</h2>
        <p className="text-blue-200 text-lg mb-6">Spread positivity across multiple chains</p>
        <button 
          onClick={onStart}
          className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-bold py-4 px-8 rounded-xl transition-all transform hover:scale-105 shadow-lg"
        >
          Get Started 🚀
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon="⚡" label="Total XP" value={xp} color="from-yellow-500 to-orange-600" />
        <StatCard icon="🌞" label="GM Sent" value={gmCount} color="from-green-500 to-emerald-600" />
        <StatCard icon="🌙" label="GN Sent" value={gnCount} color="from-purple-500 to-indigo-600" />
        <StatCard icon="🔥" label="Streak" value={streak} color="from-red-500 to-pink-600" />
      </div>

      {/* Features */}
      <div className="bg-white/5 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
        <h3 className="text-white font-bold text-xl mb-4">How It Works</h3>
        <div className="space-y-3">
          <FeatureItem number="1" text="Choose your favorite chain" />
          <FeatureItem number="2" text="Send GM (morning) or GN (night)" />
          <FeatureItem number="3" text="Earn XP and climb the leaderboard" />
        </div>
      </div>
    </div>
  );
}

// Component: Chains View
function ChainsView({ chains, onSelectChain, onBack }: any) {
  return (
    <div className="space-y-6 pb-24">
      <div className="flex items-center gap-4 mb-6">
        <button onClick={onBack} className="text-white hover:text-blue-300 transition-colors">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h2 className="text-white text-3xl font-bold">Select a Chain</h2>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {chains.map((chain: any) => (
          <button
            key={chain.name}
            onClick={() => onSelectChain(chain.name)}
            className="bg-white/10 hover:bg-white/20 backdrop-blur-lg rounded-2xl p-6 border border-white/20 transition-all transform hover:scale-105 text-center"
          >
            <div className={`w-16 h-16 rounded-full bg-gradient-to-br ${chain.color} flex items-center justify-center mx-auto mb-3`}>
              <span className="text-2xl font-bold text-white">{chain.name[0]}</span>
            </div>
            <h3 className="text-white font-bold">{chain.name}</h3>
          </button>
        ))}
      </div>
    </div>
  );
}

// Component: Greeting View
function GreetingView({ chain, onGreeting, onBack }: any) {
  return (
    <div className="space-y-6 pb-24">
      <div className="flex items-center gap-4 mb-6">
        <button onClick={onBack} className="text-white hover:text-blue-300 transition-colors">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <div>
          <h2 className="text-white text-3xl font-bold">Send Greeting</h2>
          <p className="text-blue-300">on {chain}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* GM Button */}
        <button
          onClick={() => onGreeting('gm')}
          className="bg-gradient-to-br from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 rounded-3xl p-12 transform hover:scale-105 transition-all shadow-2xl"
        >
          <div className="text-center space-y-4">
            <Sun className="w-20 h-20 text-white mx-auto animate-pulse" />
            <h3 className="text-white text-4xl font-bold">GM</h3>
            <p className="text-green-100">Good Morning</p>
            <p className="text-green-200 text-sm font-semibold">+10 XP</p>
          </div>
        </button>

        {/* GN Button */}
        <button
          onClick={() => onGreeting('gn')}
          className="bg-gradient-to-br from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 rounded-3xl p-12 transform hover:scale-105 transition-all shadow-2xl"
        >
          <div className="text-center space-y-4">
            <Moon className="w-20 h-20 text-white mx-auto animate-pulse" />
            <h3 className="text-white text-4xl font-bold">GN</h3>
            <p className="text-purple-100">Good Night</p>
            <p className="text-purple-200 text-sm font-semibold">+5 XP</p>
          </div>
        </button>
      </div>
    </div>
  );
}

// Helper Components
function StatCard({ icon, label, value, color }: any) {
  return (
    <div className={`bg-gradient-to-br ${color} rounded-2xl p-6 text-center shadow-lg`}>
      <div className="text-4xl mb-2">{icon}</div>
      <div className="text-white text-3xl font-bold mb-1">{value}</div>
      <div className="text-white/80 text-sm">{label}</div>
    </div>
  );
}

function FeatureItem({ number, text }: any) {
  return (
    <div className="flex items-center gap-3">
      <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0">
        <span className="text-white font-bold">{number}</span>
      </div>
      <p className="text-white">{text}</p>
    </div>
  );
}

function NavButton({ icon, label, active, onClick }: any) {
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center gap-1 px-4 py-2 rounded-xl transition-all ${
        active ? 'bg-white/20 text-white' : 'text-white/60 hover:text-white hover:bg-white/10'
      }`}
    >
      <div className="w-6 h-6">{icon}</div>
      <span className="text-xs font-semibold">{label}</span>
    </button>
  );
}
