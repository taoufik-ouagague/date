import { useState, useEffect, useCallback } from 'react';
import { Heart, Clock, Coffee, Sparkles, Trash2, RefreshCw, ArrowLeft, Calendar, CheckCircle2, Inbox } from 'lucide-react';
import { listDateResponses, deleteDateResponse, type DateResponse } from './lib/dateResponses';
import { isISODate, formatFriendlyDate } from './lib/dates';

type Props = {
  onBack: () => void;
};

function AdminPanel({ onBack }: Props) {
  const [responses, setResponses] = useState<DateResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchResponses = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setResponses(await listDateResponses());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load responses');
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchResponses();
  }, [fetchResponses]);

  const handleDelete = async (id: string) => {
    try {
      await deleteDateResponse(id);
      setResponses(prev => prev.filter(r => r.id !== id));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to delete response');
    }
  };

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-pink-50 to-rose-100 p-4 sm:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className="flex items-center gap-2 text-gray-500 hover:text-rose-500 transition-colors font-medium"
            >
              <ArrowLeft size={20} />
              <span className="hidden sm:inline">Back to invitation</span>
            </button>
          </div>
          <button
            onClick={fetchResponses}
            disabled={loading}
            className="flex items-center gap-2 bg-white text-rose-500 hover:bg-rose-50 px-4 py-2 rounded-full shadow-sm border border-rose-100 transition-all disabled:opacity-50 font-medium text-sm"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>

        {/* Title */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-3">
            <div className="relative">
              <Heart className="w-12 h-12 text-rose-500 fill-rose-500" />
            </div>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-2">
            Responses from Asmae
          </h1>
          <p className="text-gray-500">
            {responses.length > 0
              ? `${responses.length} response${responses.length > 1 ? 's' : ''} so far`
              : 'No responses yet — waiting for her to say yes!'}
          </p>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 rounded-2xl p-4 mb-6 text-center text-sm">
            {error}
          </div>
        )}

        {/* Loading */}
        {loading && responses.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-gray-400">
            <RefreshCw className="w-8 h-8 animate-spin mb-3" />
            <p>Loading responses…</p>
          </div>
        )}

        {/* Empty state */}
        {!loading && responses.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-gray-400">
            <Inbox className="w-16 h-16 mb-4 text-rose-200" />
            <p className="text-lg font-medium text-gray-500">No responses yet</p>
            <p className="text-sm mt-1">Once Asmae answers the invitation, her responses will appear here.</p>
          </div>
        )}

        {/* Response cards */}
        <div className="flex flex-col gap-5">
          {responses.map(r => (
            <div
              key={r.id}
              className="bg-white/90 backdrop-blur rounded-3xl shadow-lg shadow-rose-100/50 p-6 sm:p-8 border border-rose-50 animate-fade-in-up"
            >
              <div className="flex items-start justify-between mb-5">
                <div className="flex items-center gap-3">
                  <div className="flex items-center justify-center w-11 h-11 rounded-full bg-rose-100 text-rose-500">
                    <Heart className="w-5 h-5 fill-rose-400" size={20} />
                  </div>
                  <div>
                    <p className="font-bold text-gray-800 text-lg">{r.recipient_name}</p>
                    <p className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
                      <Calendar size={12} />
                      {formatDate(r.created_at)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {r.accepted ? (
                    <span className="flex items-center gap-1.5 bg-green-50 text-green-600 px-3 py-1.5 rounded-full text-xs font-semibold border border-green-100">
                      <CheckCircle2 size={14} />
                      Accepted
                    </span>
                  ) : (
                    <span className="flex items-center gap-1.5 bg-gray-50 text-gray-400 px-3 py-1.5 rounded-full text-xs font-semibold border border-gray-100">
                      Declined
                    </span>
                  )}
                  <button
                    onClick={() => handleDelete(r.id)}
                    className="flex items-center justify-center w-9 h-9 rounded-full text-gray-300 hover:text-red-400 hover:bg-red-50 transition-colors"
                    title="Delete response"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              {r.accepted && (r.when_pref || r.activity_pref || r.vibe_pref) && (
                <div className="grid sm:grid-cols-3 gap-3">
                  {r.when_pref && (
                    <div className="bg-rose-50/60 rounded-xl p-4 border border-rose-50">
                      <div className="flex items-center gap-2 text-rose-400 mb-1.5">
                        <Clock size={15} />
                        <span className="text-xs font-semibold tracking-wider uppercase">When</span>
                      </div>
                      <p className="text-gray-700 font-medium text-sm">
                        {isISODate(r.when_pref) ? formatFriendlyDate(r.when_pref) : r.when_pref}
                      </p>
                    </div>
                  )}
                  {r.activity_pref && (
                    <div className="bg-rose-50/60 rounded-xl p-4 border border-rose-50">
                      <div className="flex items-center gap-2 text-rose-400 mb-1.5">
                        <Coffee size={15} />
                        <span className="text-xs font-semibold tracking-wider uppercase">Activity</span>
                      </div>
                      <p className="text-gray-700 font-medium text-sm">{r.activity_pref}</p>
                    </div>
                  )}
                  {r.vibe_pref && (
                    <div className="bg-rose-50/60 rounded-xl p-4 border border-rose-50">
                      <div className="flex items-center gap-2 text-rose-400 mb-1.5">
                        <Sparkles size={15} />
                        <span className="text-xs font-semibold tracking-wider uppercase">Vibe</span>
                      </div>
                      <p className="text-gray-700 font-medium text-sm">{r.vibe_pref}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default AdminPanel;
