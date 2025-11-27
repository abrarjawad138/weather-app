import React, { useEffect, useState } from "react";
import {
  CloudRain,
  Sun,
  Droplets,
  MapPin,
  AlertTriangle,
  CheckCircle,
} from "lucide-react";

// Optional manual override options
const UPAZILAS = [
  { name: "গাবতলী, বগুড়া", lat: 24.87, lon: 89.44, value: "gabtali" },
  { name: "মিঠাপুকুর, রংপুর", lat: 25.55, lon: 89.28, value: "mithapukur" },
  { name: "ঈশ্বরদী, পাবনা", lat: 24.13, lon: 89.05, value: "ishwardi" },
  { name: "সদর, সাতক্ষীরা", lat: 22.72, lon: 89.07, value: "satkhira" },
];

// Convert English digits → Bangla digits
const toBn = (num) =>
  num?.toString()?.replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[d]) ?? "০";

// Translate weather text → Bangla
const translateCondition = (t) => {
  const x = t.toLowerCase();
  if (x.includes("rain") || x.includes("drizzle")) return "বৃষ্টি";
  if (x.includes("thunder")) return "ঝড়-বৃষ্টি";
  if (x.includes("cloud") || x.includes("overcast")) return "মেঘলা";
  if (x.includes("sunny") || x.includes("clear")) return "রৌদ্রোজ্জ্বল";
  if (x.includes("mist") || x.includes("fog")) return "কুয়াশা";
  return t;
};

// Advisory generator
const generateAdvisory = (days) => {
  if (!days?.length) return null;

  const today = days[0].day;
  const {
    daily_chance_of_rain: rain,
    maxtemp_c: max,
    avghumidity: hum,
  } = today;

  if (rain > 70)
    return {
      type: "danger",
      text: `আজ ভারী বৃষ্টির সম্ভাবনা (${toBn(
        rain
      )}%)। পাকা ধান থাকলে আজই কেটে ফেলুন।`,
      icon: <CloudRain className="w-8 h-8 text-white" />,
    };

  if (max > 35)
    return {
      type: "warning",
      text: `তীব্র তাপপ্রবাহ (${toBn(
        Math.round(max)
      )}°C)। জমিতে ২–৩ ইঞ্চি পানি ধরে রাখুন।`,
      icon: <Sun className="w-8 h-8 text-white" />,
    };

  if (hum > 85 && max > 28)
    return {
      type: "warning",
      text: `উচ্চ আর্দ্রতা (${toBn(
        hum
      )}%) ও তাপমাত্রা। ব্লাস্ট রোগের ঝুঁকি আছে।`,
      icon: <AlertTriangle className="w-8 h-8 text-white" />,
    };

  return {
    type: "success",
    text: "আবহাওয়া অনুকূল। নিয়মিত সার ও সেচ প্রদান করুন।",
    icon: <CheckCircle className="w-8 h-8 text-white" />,
  };
};

export default function WeatherAdvisory() {
  const [coords, setCoords] = useState(null); // Auto-detected GPS position
  const [overrideLocation, setOverrideLocation] = useState(null); // Manual dropdown override
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);

  // Detect GPS location once
  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
        });
      },
      () => {
        console.warn("GPS blocked → Using fallback location (Gabtali)");
        setCoords({ lat: 24.87, lon: 89.44 });
      }
    );
  }, []);

  // Fetch weather whenever coords or override changes
  useEffect(() => {
    const loc = overrideLocation ?? coords;
    if (!loc) return;

    const fetchWeather = async () => {
      setLoading(true);
      const API_KEY = "64576073ecc94867b7e183011252611";

      const url = `https://api.weatherapi.com/v1/forecast.json?key=${API_KEY}&q=${loc.lat},${loc.lon}&days=5&aqi=no&alerts=no`;

      try {
        const res = await fetch(url);
        const data = await res.json();
        setWeather(data.forecast.forecastday);
      } catch (err) {
        console.error("Weather fetch error:", err);
      }

      setLoading(false);
    };

    fetchWeather();
  }, [coords, overrideLocation]);

  const advisory = generateAdvisory(weather);

  return (
    <div className="max-w-md mx-auto bg-slate-50 min-h-screen p-4 font-sans">
      {/* HEADER */}
      <div className="bg-white p-4 rounded-xl shadow-sm mb-6 border border-slate-100">
        <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
          <MapPin className="text-emerald-600" /> কৃষি আবহাওয়া
        </h2>

        {/* Optional manual override */}
        <select
          className="w-full bg-emerald-50 border border-emerald-200 py-3 px-3 rounded-lg"
          onChange={(e) => {
            const loc = UPAZILAS.find((x) => x.value === e.target.value);
            setOverrideLocation(loc ? { lat: loc.lat, lon: loc.lon } : null);
          }}
        >
          <option value="">বর্তমান অবস্থান (GPS)</option>
          {UPAZILAS.map((u) => (
            <option key={u.value} value={u.value}>
              {u.name}
            </option>
          ))}
        </select>
      </div>

      {loading && (
        <div className="flex justify-center py-10">
          <div className="animate-spin h-10 w-10 rounded-full border-b-2 border-emerald-600"></div>
        </div>
      )}

      {!loading && weather && (
        <>
          {/* Advisory */}
          {advisory && (
            <div
              className={`mb-6 p-4 rounded-xl shadow-md border-l-8 flex items-center gap-4 ${
                advisory.type === "danger"
                  ? "bg-red-50 border-red-500"
                  : advisory.type === "warning"
                  ? "bg-orange-50 border-orange-500"
                  : "bg-emerald-50 border-emerald-500"
              }`}
            >
              {/* FIXED ICON BUBBLE */}
              <div
                className={`w-12 h-12 rounded-full flex items-center justify-center ${
                  advisory.type === "danger"
                    ? "bg-red-500"
                    : advisory.type === "warning"
                    ? "bg-orange-500"
                    : "bg-emerald-500"
                }`}
              >
                {/* icon stays centered always */}
                {advisory.icon}
              </div>

              <div className="flex flex-col justify-center">
                <h3 className="font-bold text-lg mb-1">
                  {advisory.type === "danger" ? "সতর্কবার্তা!" : "পরামর্শ"}
                </h3>
                <p className="text-slate-700 font-medium">{advisory.text}</p>
              </div>
            </div>
          )}

          {/* Today summary */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-white p-4 rounded-xl shadow-sm text-center">
              <span className="text-sm text-slate-500">সর্বোচ্চ তাপমাত্রা</span>
              <div className="flex justify-center items-center gap-2 mt-1">
                <Sun className="text-orange-500" />
                <span className="text-2xl font-bold">
                  {toBn(Math.round(weather[0].day.maxtemp_c))}°C
                </span>
              </div>
            </div>

            <div className="bg-white p-4 rounded-xl shadow-sm text-center">
              <span className="text-sm text-slate-500">বৃষ্টির সম্ভাবনা</span>
              <div className="flex justify-center items-center gap-2 mt-1">
                <CloudRain className="text-blue-500" />
                <span className="text-2xl font-bold">
                  {toBn(weather[0].day.daily_chance_of_rain)}%
                </span>
              </div>
            </div>
          </div>

          {/* Forecast list */}
          <h3 className="font-bold text-slate-700 mb-3">আগামী ৫ দিন</h3>
          <div className="space-y-3">
            {weather.map((item, i) => {
              const d = new Date(item.date);
              const day =
                i === 0
                  ? "আজ"
                  : i === 1
                  ? "কাল"
                  : ["রবি", "সোম", "মঙ্গল", "বুধ", "বৃহঃ", "শুক্র", "শনি"][
                      d.getDay()
                    ];

              return (
                <div
                  key={i}
                  className="bg-white p-4 rounded-xl flex justify-between items-center shadow-sm"
                >
                  <div className="w-16 font-bold">{day}</div>

                  <div className="flex items-center gap-2 w-36 text-slate-600">
                    {item.day.daily_chance_of_rain > 50 ? (
                      <CloudRain size={18} className="text-blue-500" />
                    ) : (
                      <Sun size={18} className="text-orange-500" />
                    )}
                    <span className="text-sm truncate">
                      {translateCondition(item.day.condition.text)}
                    </span>
                  </div>

                  <div className="text-right">
                    <span className="font-bold text-slate-800">
                      {toBn(Math.round(item.day.maxtemp_c))}°
                    </span>
                    <div className="text-xs flex items-center gap-1 justify-end text-slate-500">
                      <Droplets size={10} /> {toBn(item.day.avghumidity)}%
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
