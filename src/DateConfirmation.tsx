import { useState, useEffect, useMemo } from 'react';
import { Heart, Sparkles, Clock, Coffee, Copy, Check, ArrowLeft } from 'lucide-react';
import { getDateResponse, type DateResponse } from './lib/dateResponses';
import { getUpcomingSunday, dateFromISO, isISODate, formatFriendlyDate } from './lib/dates';

type Props = {
  responseId: string;
  onBack: () => void;
};

function getTimeLeft(target: Date) {
  const diff = target.getTime() - Date.now();
  if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
    expired: false,
  };
}

function TimeBox({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex flex-col items-center">
      <div className="bg-white/80 backdrop-blur rounded-2xl shadow-lg shadow-rose-100/40 w-16 sm:w-20 h-16 sm:h-20 flex items-center justify-center border border-rose-50">
        <span className="text-2xl sm:text-4xl font-bold text-rose-500 tabular-nums">
          {String(value).padStart(2, '0')}
        </span>
      </div>
      <span className="text-xs text-gray-400 mt-2 uppercase tracking-wider font-medium">{label}</span>
    </div>
  );
}

function DateConfirmation({ responseId, onBack }: Props) {
  const [response, setResponse] = useState<DateResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const target = useMemo(
    () => (isISODate(response?.when_pref) ? dateFromISO(response!.when_pref!) : getUpcomingSunday()),
    [response?.when_pref]
  );
  const [timeLeft, setTimeLeft] = useState(() => getTimeLeft(target));

  useEffect(() => {
    const load = async () => {
      try {
        const data = await getDateResponse(responseId);
        if (data) setResponse(data);
      } catch (e) {
        console.error('Failed to load date:', e);
      }
      setLoading(false);
    };
    load();
  }, [responseId]);

  useEffect(() => {
    setTimeLeft(getTimeLeft(target));
    const interval = setInterval(() => {
      setTimeLeft(getTimeLeft(target));
    }, 1000);
    return () => clearInterval(interval);
  }, [target]);

  const shareUrl = `${window.location.origin}/#date/${responseId}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback: select text
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-rose-50 via-pink-50 to-rose-100 flex items-center justify-center">
        <div className="flex flex-col items-center text-gray-400">
          <Heart className="w-10 h-10 text-rose-300 fill-rose-300 animate-pulse mb-3" />
          <p>Loading your date…</p>
        </div>
      </div>
    );
  }

  if (!response) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-rose-50 via-pink-50 to-rose-100 flex items-center justify-center p-4">
        <div className="bg-white/90 backdrop-blur rounded-3xl shadow-xl p-10 text-center max-w-md">
          <Heart className="w-12 h-12 text-rose-300 fill-rose-300 mx-auto mb-4" />
          <p className="text-gray-600 font-medium mb-2">This date invitation couldn't be found.</p>
          <p className="text-gray-400 text-sm mb-6">It may have been removed.</p>
          <button
            onClick={onBack}
            className="inline-flex items-center gap-2 text-rose-500 hover:text-rose-600 font-medium text-sm"
          >
            <ArrowLeft size={16} />
            Back to invitation
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-pink-50 to-rose-100 flex items-center justify-center p-4 relative overflow-hidden">
      <style>{`
        @keyframes shimmer {
          0%, 100% { opacity: 0.3; transform: scale(1); }
          50% { opacity: 0.7; transform: scale(1.15); }
        }
        .animate-shimmer { animation: shimmer 3s ease-in-out infinite; }
        @keyframes scaleIn {
          from { opacity: 0; transform: scale(0.9); }
          to { opacity: 1; transform: scale(1); }
        }
        .animate-scale-in { animation: scaleIn 0.5s ease-out forwards; }
        @keyframes heartbeat {
          0%, 100% { transform: scale(1); }
          15% { transform: scale(1.15); }
          30% { transform: scale(1); }
          45% { transform: scale(1.12); }
          60% { transform: scale(1); }
        }
        .animate-heartbeat { animation: heartbeat 1.5s ease-in-out infinite; }
        @keyframes tickPop {
          0% { transform: scale(1); }
          50% { transform: scale(1.1); }
          100% { transform: scale(1); }
        }
        .animate-tick { animation: tickPop 0.5s ease-out; }
      `}</style>

      {/* Decorative sparkles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <Sparkles className="absolute top-16 left-16 text-rose-300 w-10 h-10 animate-shimmer" />
        <Sparkles className="absolute top-1/4 right-20 text-pink-400 w-8 h-8 animate-shimmer" style={{ animationDelay: '1.5s' }} />
        <Heart className="absolute bottom-1/3 left-1/4 text-rose-200 w-7 h-7 fill-rose-200 animate-pulse" />
        <Heart className="absolute bottom-24 right-1/3 text-pink-200 w-5 h-5 fill-pink-200 animate-pulse" style={{ animationDelay: '1s' }} />
      </div>

      <div className="relative z-10 bg-white/90 backdrop-blur-xl rounded-[2rem] shadow-2xl shadow-rose-200/40 p-8 sm:p-12 max-w-2xl w-full text-center animate-scale-in border border-white/60">
        {/* Heart */}
        <div className="flex justify-center mb-4">
          <div className="relative">
            <Heart className="w-20 h-20 text-rose-500 fill-rose-500 animate-heartbeat" />
            <Sparkles className="absolute -top-1 -right-1 w-6 h-6 text-amber-400 fill-amber-400 animate-shimmer" />
          </div>
        </div>

        <h1 className="text-4xl sm:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-rose-500 to-pink-600 mb-2 leading-tight">
          {timeLeft.expired ? "It's date time!" : "Counting down to our date"}
        </h1>

        <p className="text-lg text-gray-500 mb-6">
          {target.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
        </p>

        {/* Countdown */}
        {!timeLeft.expired ? (
          <div className="flex justify-center gap-3 sm:gap-5 mb-8">
            <TimeBox value={timeLeft.days} label="Days" />
            <TimeBox value={timeLeft.hours} label="Hours" />
            <TimeBox value={timeLeft.minutes} label="Minutes" />
            <TimeBox value={timeLeft.seconds} label="Seconds" />
          </div>
        ) : (
          <div className="flex justify-center gap-4 mb-8">
            <Heart className="w-8 h-8 text-rose-500 fill-rose-500 animate-pulse" />
            <Heart className="w-10 h-10 text-pink-500 fill-pink-500 animate-pulse" style={{ animationDelay: '0.2s' }} />
            <Heart className="w-8 h-8 text-rose-500 fill-rose-500 animate-pulse" style={{ animationDelay: '0.4s' }} />
          </div>
        )}

        <div className="h-px w-20 bg-gradient-to-r from-transparent via-rose-300 to-transparent mx-auto mb-6"></div>

        {/* Date plan summary */}
        <div className="bg-rose-50/80 rounded-2xl p-6 mb-6 text-left border border-rose-100">
          <p className="text-rose-500 font-semibold text-sm tracking-wider uppercase mb-4 text-center">
            Our date plan
          </p>
          <div className="space-y-3">
            {response.when_pref && (
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-rose-100 text-rose-500 shrink-0">
                  <Clock size={18} />
                </div>
                <div>
                  <p className="text-xs text-gray-400">When</p>
                  <p className="text-gray-800 font-semibold">
                    {isISODate(response.when_pref) ? formatFriendlyDate(response.when_pref) : response.when_pref}
                  </p>
                </div>
              </div>
            )}
            {response.activity_pref && (
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-rose-100 text-rose-500 shrink-0">
                  <Coffee size={18} />
                </div>
                <div>
                  <p className="text-xs text-gray-400">What</p>
                  <p className="text-gray-800 font-semibold">{response.activity_pref}</p>
                </div>
              </div>
            )}
            {response.vibe_pref && (
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-rose-100 text-rose-500 shrink-0">
                  <Sparkles size={18} />
                </div>
                <div>
                  <p className="text-xs text-gray-400">Vibe</p>
                  <p className="text-gray-800 font-semibold">{response.vibe_pref}</p>
                </div>
              </div>
            )}
          </div>
        </div>

        <p className="text-lg text-rose-500 font-semibold mb-2">
          I can't wait, my love.
        </p>
        <p className="text-base text-gray-500 mb-6">
          This Sunday is going to be wonderful — just you and me.
        </p>

        {/* Shareable link */}
        <div className="bg-gray-50 rounded-xl p-4 border border-gray-100 mb-6">
          <p className="text-xs text-gray-400 mb-2 font-medium">Save this link to revisit your date plan anytime</p>
          <div className="flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={shareUrl}
              className="flex-1 bg-white rounded-lg px-3 py-2 text-xs text-gray-600 border border-gray-200 outline-none truncate"
            />
            <button
              onClick={handleCopy}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all shrink-0 ${
                copied
                  ? 'bg-green-500 text-white'
                  : 'bg-rose-500 text-white hover:bg-rose-600'
              }`}
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? 'Copied!' : 'Copy'}
            </button>
          </div>
        </div>

        <div className="flex justify-center gap-5 mb-2">
          <Heart className="w-7 h-7 text-rose-500 fill-rose-500 animate-pulse" />
          <Heart className="w-9 h-9 text-pink-500 fill-pink-500 animate-pulse" style={{ animationDelay: '0.2s' }} />
          <Heart className="w-7 h-7 text-rose-500 fill-rose-500 animate-pulse" style={{ animationDelay: '0.4s' }} />
        </div>

        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 text-gray-400 hover:text-rose-500 transition-colors text-sm font-medium mt-4"
        >
          <ArrowLeft size={16} />
          Back to invitation
        </button>
      </div>
    </div>
  );
}

export default DateConfirmation;
