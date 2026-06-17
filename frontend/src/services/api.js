const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3333/api";
const TOKEN_KEY = "petconecta_access_token";

function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

function buildHeaders(options = {}) {
  const token = getToken();
  const isFormData = options.body instanceof FormData;

  return {
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };
}

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: buildHeaders(options),
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(payload?.message || "Erro na API");
  }

  return payload;
}

async function safeRequest(path, options = {}, fallback = []) {
  try {
    return await request(path, options);
  } catch (error) {
    console.warn(`[api] Falha em ${path}:`, error.message);
    return fallback;
  }
}

export const api = {
  getPets: (params = {}) => {
    const search = new URLSearchParams(params).toString();
    return safeRequest(`/pets${search ? `?${search}` : ""}`, {}, []);
  },

  getPetById: (id) => request(`/pets/${id}`),

  createPet: (payload) =>
    request("/pets", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  uploadFile: (file) => {
    const formData = new FormData();
    formData.append("file", file);

    return request("/upload", {
      method: "POST",
      body: formData,
    });
  },

  getOngs: () => safeRequest("/ongs", {}, []),

  getOngById: (id) => request(`/ongs/${id}`),

  getMyOng: () => request("/ongs/mine"),

  saveMyOng: (payload) =>
    request("/ongs/mine", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  getCampaigns: () => safeRequest("/campaigns", {}, []),

  getPartners: (type = "") => safeRequest(`/partners${type ? `?type=${type}` : ""}`, {}, []),

  getForumPosts: () => safeRequest("/forum/posts", {}, []),

  createForumPost: (payload) =>
    request("/forum/posts", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  createAdoptionRequest: (payload) =>
    request("/adoptions", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  getMyAdoptions: () => safeRequest("/adoptions/mine", {}, []),

  createDonation: (payload) =>
    request("/donations", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  getMyDonations: () => safeRequest("/donations/mine", {}, []),

  getFavorites: () => safeRequest("/favorites", {}, []),

  addFavorite: (petId) => request(`/favorites/${petId}`, { method: "POST" }),

  removeFavorite: (petId) => request(`/favorites/${petId}`, { method: "DELETE" }),

  getProfileSummary: () =>
    safeRequest("/profiles/me/summary", {}, {
      donations: 0,
      totalDonated: 0,
      adoptions: 0,
      adoptionsInProgress: 0,
      favorites: 0,
      volunteerSignups: 0,
      notifications: 0,
      points: 0,
    }),

  getNotifications: () => safeRequest("/notifications", {}, []),
};

export { API_URL, TOKEN_KEY };