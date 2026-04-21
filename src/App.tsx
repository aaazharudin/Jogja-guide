import { useState, useEffect } from 'react';
import { MapPin, Navigation, Compass, Star, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Map from './components/Map';
import { getRecommendations } from './lib/gemini';
import type { Place } from './lib/gemini';

function App() {
  const [location, setLocation] = useState<[number, number]>([-7.7956, 110.3695]); // Default to Jogja
  const [places, setPlaces] = useState<Place[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGetLocation = () => {
    setError(null);
    if (!navigator.geolocation) {
      setError("Geolocation tidak didukung oleh browser Anda.");
      return;
    }

    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        setLocation([latitude, longitude]);
        try {
          const recs = await getRecommendations(latitude, longitude);
          if (recs.length === 0) {
            setError("Tidak ada rekomendasi ditemukan atau terjadi kesalahan API.");
          }
          setPlaces(recs);
        } catch (err: any) {
          setError(`Gagal mendapatkan rekomendasi AI: ${err.message || 'Error tidak diketahui'}`);
        } finally {
          setLoading(false);
        }
      },
      () => {
        setError("Izin lokasi ditolak atau tidak tersedia.");
        setLoading(false);
      }
    );
  };

  useEffect(() => {
    const loadDefaults = async () => {
      setLoading(true);
      setError(null);
      try {
        const recs = await getRecommendations(location[0], location[1]);
        setPlaces(recs);
      } catch (err: any) {
        console.error("Initial load error:", err);
        setError(`Gagal memuat data awal: ${err.message || 'Error tidak diketahui'}`);
      } finally {
        setLoading(false);
      }
    };
    loadDefaults();
  }, []);

  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col font-sans">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b sticky top-0 z-50 px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="bg-emerald-600 p-2 rounded-xl text-white">
            <Compass size={24} />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">JogjaAI <span className="text-emerald-600">Guide</span></h1>
            <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Turis Cerdas di Jogja</p>
          </div>
        </div>
        <button
          onClick={handleGetLocation}
          className="bg-slate-100 hover:bg-slate-200 p-2.5 rounded-full transition-colors text-slate-700"
          title="Cek Lokasi Saya"
        >
          <Navigation size={20} />
        </button>
      </header>

      {/* Error Banner */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="bg-red-50 border-b border-red-100 overflow-hidden"
          >
            <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
              <p className="text-sm text-red-600 font-medium">{error}</p>
              <button onClick={() => setError(null)} className="text-red-400 hover:text-red-600">
                &times;
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="flex-1 flex flex-col md:flex-row gap-4 p-4 max-w-7xl mx-auto w-full overflow-hidden">
        {/* Left Side: Map */}
        <div className="flex-[2] h-[50vh] md:h-full min-h-[400px]">
          <Map center={location} places={places} />
        </div>

        {/* Right Side: Recommendations List */}
        <div className="flex-1 flex flex-col gap-4 overflow-y-auto max-h-screen pb-20 md:pb-4">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-lg font-bold flex items-center gap-2">
              <Sparkles size={18} className="text-amber-500" />
              Favorit Sekitar 5km
            </h2>
            {loading && <div className="text-xs text-slate-400 animate-pulse">Mencari...</div>}
          </div>

          <AnimatePresence mode="popLayout">
            {places.length === 0 && !loading && (
              <div className="p-8 text-center bg-white rounded-2xl border border-dashed border-slate-300">
                <MapPin size={32} className="mx-auto text-slate-300 mb-2" />
                <p className="text-slate-500 text-sm">Tidak ada rekomendasi ditemukan.</p>
              </div>
            )}

            {places.map((place, idx) => (
              <motion.div
                key={place.name}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ delay: idx * 0.1 }}
                className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 hover:border-emerald-200 transition-all cursor-pointer group"
                onClick={() => setLocation([place.lat, place.lng])}
              >
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-bold text-slate-800 group-hover:text-emerald-700 transition-colors uppercase tracking-tight text-sm">
                    {place.name}
                  </h3>
                  <div className="flex items-center gap-1 text-amber-500 bg-amber-50 px-2 py-0.5 rounded-full text-xs font-bold">
                    <Star size={12} fill="currentColor" />
                    <span>POPULER</span>
                  </div>
                </div>
                <p className="text-sm text-slate-500 mb-4 line-clamp-2 leading-relaxed">
                  {place.description}
                </p>
                <div className="flex items-center justify-between mt-auto">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{place.category}</span>
                  <button className="text-emerald-600 text-xs font-bold flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                    LIHAT DI PETA
                    <Navigation size={12} />
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </main>

      {/* Floating Action Button (Mobile) - Just for AI Chat/Ask more later maybe */}
      <footer className="fixed bottom-6 right-6 md:hidden">
        <button
          className="bg-emerald-600 text-white p-4 rounded-2xl shadow-xl hover:bg-emerald-700 transition-all active:scale-95 flex items-center gap-2"
          onClick={handleGetLocation}
        >
          <Sparkles size={24} />
          <span className="font-bold">Cari Spot Baru</span>
        </button>
      </footer>
    </div>
  );
}

export default App;
