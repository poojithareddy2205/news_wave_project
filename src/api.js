import axios from "axios";

// ✅ NewsData.io & OpenWeather API Keys
const NEWS_API_KEY = "pub_b756b7e07f7e49ba99f252fad0e3f7f5";
const WEATHER_API_KEY = "55eba10e9bbcaf19a4880019d4792a3d";
// ✅ Cricket API Key
const CRICKET_API_KEY = "035d2994-eaf8-4067-9534-7d98afb94cf3";

// 🗺️ State → City mapping
export const STATE_CITY_MAP = {
  "Andhra Pradesh": "Vijayawada",
  "Arunachal Pradesh": "Itanagar",
  Assam: "Guwahati",
  Bihar: "Patna",
  Chhattisgarh: "Raipur",
  Delhi: "Delhi",
  Goa: "Panaji",
  Gujarat: "Ahmedabad",
  Haryana: "Chandigarh",
  "Himachal Pradesh": "Shimla",
  Jharkhand: "Ranchi",
  Karnataka: "Bengaluru",
  Kerala: "Kochi",
  "Madhya Pradesh": "Bhopal",
  Maharashtra: "Mumbai",
  Manipur: "Imphal",
  Meghalaya: "Shillong",
  Mizoram: "Aizawl",
  Nagaland: "Kohima",
  Odisha: "Bhubaneswar",
  Punjab: "Chandigarh",
  Rajasthan: "Jaipur",
  Sikkim: "Gangtok",
  "Tamil Nadu": "Chennai",
  Telangana: "Hyderabad",
  Tripura: "Agartala",
  "Uttar Pradesh": "Lucknow",
  Uttarakhand: "Dehradun",
  "West Bengal": "Kolkata",
  "All India": "Delhi",
};

// ------------------ NEWS ------------------
export async function fetchNews({
  category = "top",
  city = "All India",
  q = "",
  nextPage = "",
  language = "en",
}) {
  try {
    const cityQuery = STATE_CITY_MAP[city] || city;

    let params = {
      apikey: NEWS_API_KEY,
      country: "in",
      language,
    };

    // Prioritize city regardless of language
    if (q && q.trim() !== "") {
      params.q = `${q} ${cityQuery}`;
    } else if (city === "All India") {
      params.category = category;
    } else {
      params.q = `${cityQuery} ${category}`;
    }

    if (nextPage) params.page = nextPage;

    const res = await axios.get("https://newsdata.io/api/1/news", { params });

    const articles = res.data?.results || [];
    const nextPageToken = res.data?.nextPage || null;

    // Standardize article fields a bit to avoid undefined in UI
    const normalized = articles.map((a) => ({
      title: a.title || a.title_no_format || "No title",
      description: a.description || a.content || "",
      content: a.content || "",
      image_url: a.image_url || a.image || "",
      link: a.link || a.url || "#",
      source: a.source_id || a.source || "",
    }));

    return { articles: normalized, nextPage: nextPageToken };
  } catch (err) {
    console.error("❌ Error fetching news:", err?.message || err);
    return { articles: [], nextPage: null };
  }
}

// ------------------ WEATHER ------------------
export async function fetchWeatherByCity(city) {
  try {
    const query = STATE_CITY_MAP[city] || "Delhi";
    const res = await axios.get("https://api.openweathermap.org/data/2.5/weather", {
      params: {
        q: query,
        appid: WEATHER_API_KEY,
        units: "metric",
      },
    });
    return res.data;
  } catch (err) {
    console.error("❌ Weather fetch error:", err?.message || err);
    return null;
  }
}

// ------------------ LIVE CRICKET ------------------
export async function fetchCricketData() {
  try {
    const res = await axios.get(
      `https://api.cricapi.com/v1/currentMatches?apikey=${CRICKET_API_KEY}&offset=0`
    );
    const matches = res.data?.data || [];
    if (!matches || matches.length === 0) return null;

    // Prefer a match involving India
    const indiaMatch = matches.find((m) =>
      m.teams?.some((t) => t?.toLowerCase() === "india")
    );
    const match = indiaMatch || matches[0];

    // Compose score string
    const score =
      match?.score && match.score.length > 0
        ? `${match.score[0].r}/${match.score[0].w} (${match.score[0].o})`
        : "Score unavailable";

    // Teams sometimes may be array of team names
    const teamsStr =
      match.teams && match.teams.length >= 2
        ? `${match.teams[0]} vs ${match.teams[1]}`
        : match.name || "Live Match";

    return {
      name: match.name || teamsStr,
      teams: match.teams || [],
      score,
      status: match.status || "Live",
    };
  } catch (err) {
    console.error("❌ Cricket API Error:", err?.message || err);
    return null;
  }
}

// ------------------ DUMMY/APIs ------------------
export async function fetchGoldRate() {
  return { price: "₹6,250 / gram", type: "24K Gold" };
}

export async function fetchPetrolRate() {
  return { city: "Hyderabad", price: "₹109.45 / L" };
}

export default {
  fetchNews,
  fetchWeatherByCity,
  fetchCricketData,
  fetchGoldRate,
  fetchPetrolRate,
  STATE_CITY_MAP,
};