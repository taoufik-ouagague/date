import { useState, useEffect, useCallback, useMemo } from 'react';
import { Heart, Sparkles, Star, Clock, Utensils, Coffee, Sunset, Flower2, Check, ChevronRight, CalendarHeart, type LucideIcon } from 'lucide-react';
import { saveDateResponse } from './lib/dateResponses';
import { getUpcomingSunday, toISODate, dateFromISO, isISODate, formatFriendlyDate } from './lib/dates';
import AdminPanel from './AdminPanel';
import DateConfirmation from './DateConfirmation';
import InviteScreen from './InviteScreen';
import DatePicker from './DatePicker';

type Screen = 'invite' | 'questions' | 'done';

type Answers = {
  when: string | null;
  activity: string | null;
  vibe: string | null;
};

function FloatingHeart({ delay }: { delay: number }) {
  const style = {
    left: Math.random() * 100 + '%',
    animationDuration: Math.random() * 4 + 4 + 's',
    animationDelay: delay + 's',
    opacity: Math.random() * 0.4 + 0.2,
  };
  const size = Math.random() * 18 + 8;

  return (
    <Heart
      className="absolute text-rose-300 fill-rose-300"
      style={style}
      size={size}
    />
  );
}

function Petal({ delay }: { delay: number }) {
  const style = {
    left: Math.random() * 100 + '%',
    animationDuration: Math.random() * 5 + 6 + 's',
    animationDelay: delay + 's',
  };
  return (
    <div
      className="absolute rounded-full bg-gradient-to-br from-pink-300 to-rose-400"
      style={{
        ...style,
        width: 10,
        height: 10,
        opacity: 0.5,
      }}
    />
  );
}

function ChoiceCard({
  icon: Icon,
  label,
  sublabel,
  selected,
  onClick,
}: {
  icon: LucideIcon;
  label: string;
  sublabel?: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`group flex items-center gap-4 w-full text-left px-6 py-5 rounded-2xl border-2 transition-all duration-300 ${
        selected
          ? 'border-amber-400 bg-gradient-to-r from-amber-50 to-rose-50 shadow-lg shadow-amber-200/50 scale-[1.02]'
          : 'border-rose-100 bg-white/80 hover:border-amber-300 hover:bg-amber-50/40 hover:scale-[1.01]'
      }`}
    >
      <div
        className={`flex items-center justify-center w-12 h-12 rounded-xl transition-all duration-300 ${
          selected
            ? 'bg-gradient-to-br from-rose-500 to-amber-400 text-white'
            : 'bg-rose-100 text-rose-500 group-hover:bg-amber-100 group-hover:text-amber-600'
        }`}
      >
        <Icon size={24} />
      </div>
      <div className="flex-1">
        <p className={`font-semibold text-lg ${selected ? 'text-rose-700' : 'text-gray-800'}`}>{label}</p>
        {sublabel && <p className="text-sm text-gray-500 mt-0.5">{sublabel}</p>}
      </div>
      {selected && <Check className="text-amber-500 shrink-0" size={22} />}
    </button>
  );
}

function ProgressBar({ step, total }: { step: number; total: number }) {
  return (
    <div className="flex items-center justify-center gap-2 mb-8">
      {Array.from({ length: total }, (_, i) => (
        <div
          key={i}
          className={`h-2 rounded-full transition-all duration-500 ${
            i <= step ? 'w-8 bg-gradient-to-r from-rose-500 to-amber-400' : 'w-2 bg-rose-200'
          }`}
        />
      ))}
    </div>
  );
}

function computeTimeLeft(target: Date) {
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

function CountdownTimer({ target }: { target: Date }) {
  const [timeLeft, setTimeLeft] = useState(() => computeTimeLeft(target));

  useEffect(() => {
    setTimeLeft(computeTimeLeft(target));
    const interval = setInterval(() => setTimeLeft(computeTimeLeft(target)), 1000);
    return () => clearInterval(interval);
  }, [target]);

  const box = (value: number, label: string) => (
    <div className="flex flex-col items-center">
      <div className="bg-white/80 backdrop-blur rounded-2xl shadow-lg shadow-amber-100/50 w-16 sm:w-20 h-16 sm:h-20 flex items-center justify-center border border-amber-50">
        <span className="text-2xl sm:text-4xl font-bold text-rose-500 tabular-nums">
          {String(value).padStart(2, '0')}
        </span>
      </div>
      <span className="text-xs text-gray-400 mt-2 uppercase tracking-wider font-medium">{label}</span>
    </div>
  );

  return (
    <div className="mb-6">
      <p className="text-rose-400 font-semibold text-sm tracking-wider uppercase mb-4">
        {timeLeft.expired ? "It's date time!" : "Counting down to our date"}
      </p>
      {!timeLeft.expired ? (
        <div className="flex justify-center gap-3 sm:gap-5">
          {box(timeLeft.days, 'Days')}
          {box(timeLeft.hours, 'Hours')}
          {box(timeLeft.minutes, 'Minutes')}
          {box(timeLeft.seconds, 'Seconds')}
        </div>
      ) : (
        <p className="text-2xl font-bold text-rose-500">See you soon, my love!</p>
      )}
    </div>
  );
}

function App() {
  const [showAdmin, setShowAdmin] = useState(false);
  const [dateResponseId, setDateResponseId] = useState<string | null>(null);
  const [screen, setScreen] = useState<Screen>('invite');
  const [questionStep, setQuestionStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({ when: null, activity: null, vibe: null });
  const [hearts, setHearts] = useState<number[]>([]);
  const [petals, setPetals] = useState<number[]>([]);

  const upcomingSundayISO = useMemo(() => toISODate(getUpcomingSunday()), []);
  const todayISO = useMemo(() => toISODate(new Date()), []);
  const [pickedDate, setPickedDate] = useState<string>(upcomingSundayISO);
  const dateTarget = useMemo(
    () => (isISODate(answers.when) ? dateFromISO(answers.when) : getUpcomingSunday()),
    [answers.when]
  );

  useEffect(() => {
    const checkHash = () => {
      const hash = window.location.hash;
      if (hash === '#admin') {
        setShowAdmin(true);
        setDateResponseId(null);
      } else if (hash.startsWith('#date/')) {
        const id = hash.replace('#date/', '');
        setDateResponseId(id);
        setShowAdmin(false);
      } else {
        setShowAdmin(false);
        setDateResponseId(null);
      }
    };
    checkHash();
    window.addEventListener('hashchange', checkHash);
    return () => window.removeEventListener('hashchange', checkHash);
  }, []);

  useEffect(() => {
    setHearts(Array.from({ length: 18 }, (_, i) => i));
    setPetals(Array.from({ length: 12 }, (_, i) => i));
  }, []);

  const handleYesClick = () => {
    setScreen('questions');
  };

  const totalSteps = 3;

  const saveResponse = useCallback(async (finalAnswers: Answers) => {
    try {
      await saveDateResponse({
        recipient_name: 'Asmae',
        accepted: true,
        when_pref: finalAnswers.when,
        activity_pref: finalAnswers.activity,
        vibe_pref: finalAnswers.vibe,
      });
    } catch (e) {
      console.error('Failed to save response:', e);
    }
  }, []);

  const handleAnswer = (key: keyof Answers, value: string) => {
    const updatedAnswers = { ...answers, [key]: value };
    setAnswers(updatedAnswers);
    setTimeout(() => {
      if (questionStep < totalSteps - 1) {
        setQuestionStep(prev => prev + 1);
      } else {
        saveResponse(updatedAnswers);
        setScreen('done');
      }
    }, 350);
  };

  const restart = useCallback(() => {
    setScreen('invite');
    setQuestionStep(0);
    setAnswers({ when: null, activity: null, vibe: null });
    setPickedDate(upcomingSundayISO);
  }, [upcomingSundayISO]);

  const activityOptions = [
    { icon: Coffee, label: 'Coffee & dessert', sublabel: 'Something sweet as the sun dips low' },
    { icon: Sunset, label: 'A sunset stroll', sublabel: 'A slow walk while the sky turns gold' },
    { icon: Utensils, label: 'A cozy dinner', sublabel: 'Let me take you somewhere lovely' },
  ];

  const vibeOptions = [
    { icon: Heart, label: 'Cozy & intimate', sublabel: 'Just us, somewhere warm and quiet' },
    { icon: Sparkles, label: 'Fun & adventurous', sublabel: "Let's chase something new together" },
    { icon: Star, label: 'Romantic & dreamy', sublabel: 'A golden-hour date to remember' },
  ];

  const questions = [
    {
      title: 'When works for you?',
      subtitle: 'I was hoping for this Sunday…',
      options: [],
      answerKey: 'when' as const,
    },
    {
      title: 'What should we do?',
      subtitle: 'Pick whatever sounds loveliest to you',
      options: activityOptions,
      answerKey: 'activity' as const,
    },
    {
      title: "What's the vibe?",
      subtitle: "Tell me the mood you're dreaming of",
      options: vibeOptions,
      answerKey: 'vibe' as const,
    },
  ];

  const currentQ = questions[questionStep];
  const currentAnswer = answers[currentQ.answerKey];

  if (showAdmin) {
    return <AdminPanel onBack={() => { window.location.hash = ''; }} />;
  }

  if (dateResponseId) {
    return <DateConfirmation responseId={dateResponseId} onBack={() => { window.location.hash = ''; }} />;
  }

  if (screen === 'invite') {
    return <InviteScreen onYes={handleYesClick} />;
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
      style={{
        background:
          'linear-gradient(180deg,#bcd6f0 0%,#e4d6c6 26%,#f6cba3 52%,#f4a78e 76%,#ef8fa1 100%)',
      }}
    >
      <style>{`
        @keyframes floatUp {
          0% { transform: translateY(100vh) rotate(0deg); opacity: 0; }
          10% { opacity: var(--heart-opacity, 0.5); }
          90% { opacity: var(--heart-opacity, 0.5); }
          100% { transform: translateY(-10vh) rotate(360deg); opacity: 0; }
        }
        @keyframes petalFall {
          0% { transform: translateY(-10vh) translateX(0) rotate(0deg); opacity: 0; }
          10% { opacity: 0.5; }
          100% { transform: translateY(110vh) translateX(40px) rotate(360deg); opacity: 0; }
        }
        @keyframes shimmer {
          0%, 100% { opacity: 0.3; transform: scale(1); }
          50% { opacity: 0.7; transform: scale(1.15); }
        }
        .animate-shimmer { animation: shimmer 3s ease-in-out infinite; }
        @keyframes glow {
          0%, 100% { box-shadow: 0 0 25px rgba(244, 63, 94, 0.3); }
          50% { box-shadow: 0 0 50px rgba(244, 63, 94, 0.6); }
        }
        .animate-glow { animation: glow 2.5s ease-in-out infinite; }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-up { animation: fadeInUp 0.6s ease-out forwards; }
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
      `}</style>

      {/* Floating hearts background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {hearts.map(i => (
          <div key={`heart-${i}`} className="animate-floatUp" style={{ animationIterationCount: 'infinite' }}>
            <FloatingHeart delay={Math.random() * 6} />
          </div>
        ))}
      </div>

      {/* Floating petals */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {petals.map(i => (
          <div key={`petal-${i}`} className="absolute" style={{ animation: `petalFall ${Math.random() * 5 + 7}s linear infinite`, animationDelay: Math.random() * 5 + 's' }}>
            <Petal delay={Math.random() * 5} />
          </div>
        ))}
      </div>

      {/* Decorative sparkles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <Sparkles className="absolute top-16 left-16 text-rose-300 w-10 h-10 animate-shimmer" />
        <Sparkles className="absolute top-1/4 right-20 text-pink-400 w-8 h-8 animate-shimmer" style={{ animationDelay: '1.5s' }} />
        <Star className="absolute bottom-1/3 left-1/4 text-rose-200 w-7 h-7 animate-pulse" />
        <Star className="absolute bottom-24 right-1/3 text-pink-200 w-5 h-5 animate-pulse" style={{ animationDelay: '1s' }} />
        <Flower2 className="absolute top-1/2 left-10 text-rose-200 w-8 h-8 animate-shimmer" style={{ animationDelay: '0.8s' }} />
        <Flower2 className="absolute bottom-16 left-1/3 text-pink-200 w-6 h-6 animate-shimmer" style={{ animationDelay: '2s' }} />
      </div>

      {/* === SCREEN 2: QUESTIONS === */}
      {screen === 'questions' && (
        <div
          key={questionStep}
          className="relative z-10 bg-white/90 backdrop-blur-xl rounded-[2rem] shadow-2xl shadow-rose-200/40 p-8 sm:p-12 max-w-2xl w-full animate-fade-in-up border border-white/60"
        >
          <div className="flex items-center justify-center gap-2 mb-2">
            <CalendarHeart className="text-amber-500" size={22} />
            <span className="text-amber-600 font-semibold text-sm tracking-[0.2em] uppercase">
              Let's plan our date
            </span>
          </div>

          <ProgressBar step={questionStep} total={totalSteps} />

          <div className="text-center mb-8">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-2">
              {currentQ.title}
            </h2>
            <p className="text-gray-500 text-lg">{currentQ.subtitle}</p>
          </div>

          {currentQ.answerKey === 'when' ? (
            <div className="flex flex-col gap-4">
              {/* Suggested: this Sunday */}
              <button
                onClick={() => handleAnswer('when', upcomingSundayISO)}
                className="group flex items-center gap-4 w-full text-left px-6 py-5 rounded-2xl border-2 border-amber-300 bg-gradient-to-r from-amber-50 to-rose-50 shadow-lg shadow-amber-200/40 transition-all duration-300 hover:scale-[1.01] hover:border-amber-400"
              >
                <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br from-rose-500 to-amber-400 text-white shrink-0">
                  <Sunset size={24} />
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-lg text-rose-700">This Sunday</p>
                  <p className="text-sm text-gray-500 mt-0.5">{formatFriendlyDate(upcomingSundayISO)} · a golden afternoon</p>
                </div>
                <span className="text-xs font-semibold uppercase tracking-wide text-amber-600 shrink-0">Suggested</span>
              </button>

              {/* Or pick another day */}
              <div className="flex items-center gap-3 py-1">
                <div className="h-px flex-1 bg-rose-100" />
                <span className="text-xs text-gray-400 uppercase tracking-wider">or pick another day</span>
                <div className="h-px flex-1 bg-rose-100" />
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 rounded-2xl border-2 border-rose-100 bg-white/80 px-5 py-4">
                <DatePicker value={pickedDate} min={todayISO} onChange={setPickedDate} />
                <button
                  onClick={() => pickedDate && handleAnswer('when', pickedDate)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-rose-500 to-amber-400 px-6 py-3 text-sm font-bold text-white shadow-md transition-all hover:scale-105 active:scale-95"
                >
                  Choose this day
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {currentQ.options.map(opt => (
                <ChoiceCard
                  key={opt.label}
                  icon={opt.icon}
                  label={opt.label}
                  sublabel={opt.sublabel}
                  selected={currentAnswer === opt.label}
                  onClick={() => handleAnswer(currentQ.answerKey, opt.label)}
                />
              ))}
            </div>
          )}

          <div className="flex items-center justify-center gap-3 mt-8 text-rose-400">
            <Heart className="w-4 h-4 fill-rose-400 animate-pulse" />
            <span className="text-sm text-gray-400">
              Step {questionStep + 1} of {totalSteps}
            </span>
            <Heart className="w-4 h-4 fill-rose-400 animate-pulse" style={{ animationDelay: '0.5s' }} />
          </div>
        </div>
      )}

      {/* === SCREEN 3: DONE === */}
      {screen === 'done' && (
        <div className="relative z-10 bg-white/90 backdrop-blur-xl rounded-[2rem] shadow-2xl shadow-rose-200/40 p-10 sm:p-14 max-w-2xl w-full text-center animate-scale-in border border-white/60">
          <div className="flex justify-center mb-6">
            <div className="relative">
              <Heart className="w-28 h-28 text-rose-500 fill-rose-500 animate-heartbeat" />
              <Sparkles className="absolute -top-2 -right-2 w-8 h-8 text-amber-400 fill-amber-400 animate-shimmer" />
            </div>
          </div>

          <h1 className="text-5xl sm:text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-rose-500 via-orange-500 to-amber-400 mb-4 leading-tight">
            It's a date!
          </h1>

          <p className="text-2xl font-semibold text-gray-800 mb-2">Asmae,</p>
          <p className="text-xl text-gray-600 mb-6 leading-relaxed">
            You just made me the happiest person alive.
          </p>

          {/* Countdown timer */}
          <CountdownTimer target={dateTarget} />

          <div className="h-px w-24 bg-gradient-to-r from-transparent via-amber-300 to-transparent mx-auto mb-6"></div>

          {/* Summary card */}
          <div className="bg-amber-50/70 rounded-2xl p-6 mb-6 text-left border border-amber-100">
            <p className="text-amber-600 font-semibold text-sm tracking-wider uppercase mb-4 text-center">
              Our date plan
            </p>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-amber-100 text-rose-500 shrink-0">
                  <Clock size={18} />
                </div>
                <div>
                  <p className="text-xs text-gray-400">When</p>
                  <p className="text-gray-800 font-semibold">
                    {isISODate(answers.when) ? formatFriendlyDate(answers.when) : answers.when}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-amber-100 text-rose-500 shrink-0">
                  <Coffee size={18} />
                </div>
                <div>
                  <p className="text-xs text-gray-400">What</p>
                  <p className="text-gray-800 font-semibold">{answers.activity}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-amber-100 text-rose-500 shrink-0">
                  <Sparkles size={18} />
                </div>
                <div>
                  <p className="text-xs text-gray-400">Vibe</p>
                  <p className="text-gray-800 font-semibold">{answers.vibe}</p>
                </div>
              </div>
            </div>
          </div>

          <p className="text-lg text-rose-500 font-semibold mb-2">
            I can't wait, my love.
          </p>
          <p className="text-base text-gray-500 mb-8">
            {isISODate(answers.when) ? formatFriendlyDate(answers.when) : 'Our day'} is going to be wonderful — just you and me.
          </p>

          <div className="flex justify-center gap-5 mb-6">
            <Heart className="w-8 h-8 text-rose-500 fill-rose-500 animate-pulse" />
            <Heart className="w-10 h-10 text-pink-500 fill-pink-500 animate-pulse" style={{ animationDelay: '0.2s' }} />
            <Heart className="w-8 h-8 text-rose-500 fill-rose-500 animate-pulse" style={{ animationDelay: '0.4s' }} />
          </div>

          <button
            onClick={restart}
            className="inline-flex items-center gap-2 text-gray-400 hover:text-rose-500 transition-colors text-sm font-medium"
          >
            Start over
            <ChevronRight size={16} />
          </button>
        </div>
      )}
    </div>
  );
}

export default App;
