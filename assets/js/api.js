/**
 * GOBEYOND TRAVELS — Unified Backend API Client
 * Connects Frontend to Node.js / Express Backend (http://localhost:5000/api)
 * Automatically attaches JWT, handles real-time Socket.io, and falls back gracefully.
 */

(function () {
  'use strict';

  const getBackendOrigin = () => {
    if (window.GOBEYOND_API_URL) return window.GOBEYOND_API_URL.replace(/\/$/, '');
    try {
      const stored = localStorage.getItem('gobeyond_backend_url');
      if (stored) return stored.replace(/\/$/, '');
    } catch (e) {}

    const isLocalhost = ['localhost', '127.0.0.1'].includes(window.location.hostname) || window.location.protocol === 'file:';
    if (isLocalhost) {
      return 'http://localhost:5000';
    }
    // Default production Render backend URL
    return 'https://frontend-project-2-way8.onrender.com';
  };

  const getBackendUrl = () => `${getBackendOrigin()}/api`;
  const API_BASE = getBackendUrl();
  const SOCKET_URL = getBackendOrigin();

  const getAuthToken = () => {
    try {
      return localStorage.getItem('gobeyond_token');
    } catch (e) {
      return null;
    }
  };

  const setAuthToken = (token) => {
    if (token) {
      localStorage.setItem('gobeyond_token', token);
    } else {
      localStorage.removeItem('gobeyond_token');
    }
  };

  async function apiRequest(endpoint, options = {}) {
    const url = `${API_BASE}${endpoint.startsWith('/') ? '' : '/'}${endpoint}`;
    const token = getAuthToken();

    const headers = {
      ...(options.headers || {})
    };

    if (!(options.body instanceof FormData)) {
      headers['Content-Type'] = 'application/json';
    }

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || `API error: ${response.status}`);
      }

      return data;
    } catch (err) {
      console.warn(`[GoBeyond API] ${endpoint} failed:`, err.message);
      throw err;
    }
  }

  // Socket.io Client Manager
  let socket = null;
  function getSocket() {
    if (!socket && window.io) {
      try {
        socket = window.io(SOCKET_URL);
        console.log('[Socket.io] Connected to GoBeyond real-time backend');
      } catch (err) {
        console.warn('[Socket.io] Failed to connect to server', err);
      }
    }
    return socket;
  }

  window.GoBeyondAPI = {
    BASE_URL: API_BASE,
    getAuthToken,
    setAuthToken,
    getSocket,

    // 1. Auth API
    auth: {
      login: async (email, password) => {
        const res = await apiRequest('/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email, password })
        });
        if (res.token) setAuthToken(res.token);
        if (res.user) window.GoBeyond?.setCurrentUser(res.user);
        return res;
      },
      register: async (userData) => {
        const res = await apiRequest('/auth/register', {
          method: 'POST',
          body: JSON.stringify(userData)
        });
        if (res.token) setAuthToken(res.token);
        if (res.user) window.GoBeyond?.setCurrentUser(res.user);
        return res;
      },
      getMe: () => apiRequest('/auth/me'),
      logout: () => {
        setAuthToken(null);
        if (window.GoBeyond) window.GoBeyond.setCurrentUser(null);
      }
    },

    // 2. Destinations API
    destinations: {
      getAll: (params = {}) => {
        const q = new URLSearchParams(params).toString();
        return apiRequest(`/destinations${q ? '?' + q : ''}`);
      },
      getById: (id) => apiRequest(`/destinations/${id}`)
    },

    // 3. Guides API
    guides: {
      getAll: (params = {}) => {
        const q = new URLSearchParams(params).toString();
        return apiRequest(`/guides${q ? '?' + q : ''}`);
      },
      getById: (id) => apiRequest(`/guides/${id}`),
      message: (id, payload) => apiRequest(`/guides/${id}/message`, {
        method: 'POST',
        body: JSON.stringify(payload)
      }),
      apply: (formData) => apiRequest('/guides/apply', { method: 'POST', body: formData })
    },

    // 4. Bookings API
    bookings: {
      checkAvailability: (params) => {
        const q = new URLSearchParams(params).toString();
        return apiRequest(`/bookings/availability?${q}`);
      },
      create: (bookingData) => apiRequest('/bookings', { method: 'POST', body: JSON.stringify(bookingData) }),
      getMyBookings: () => apiRequest('/bookings'),
      getById: (id) => apiRequest(`/bookings/${id}`),
      cancel: (id, reason) => apiRequest(`/bookings/${id}/cancel`, { method: 'POST', body: JSON.stringify({ reason }) })
    },

    // 5. Crowd Density Engine
    crowd: {
      getAll: () => apiRequest('/crowd'),
      getStatus: (destId) => apiRequest(`/crowd/${destId}`),
      report: (data) => apiRequest('/crowd/report', { method: 'POST', body: JSON.stringify(data) }),
      onUpdate: (callback) => {
        const s = getSocket();
        if (s) {
          s.on('crowd:global_update', callback);
          s.on('crowd:update', callback);
        }
      }
    },

    // 6. Recommendation Engine
    recommendations: {
      get: (params = {}) => {
        const q = new URLSearchParams(params).toString();
        return apiRequest(`/recommendations${q ? '?' + q : ''}`);
      }
    },

    // 7. Routes & Transit
    routes: {
      getOptimization: (destId) => apiRequest(`/routes/${destId}`),
      getMultiStop: (destinationIds) => apiRequest('/routes/multi-stop', {
        method: 'POST',
        body: JSON.stringify({ destinationIds })
      })
    },

    // 8. Reviews
    reviews: {
      getByDestination: (destId) => apiRequest(`/reviews/destination/${destId}`),
      add: (reviewData) => apiRequest('/reviews', { method: 'POST', body: JSON.stringify(reviewData) }),
      reply: (reviewId, reply) => apiRequest(`/reviews/${reviewId}/reply`, {
        method: 'POST',
        body: JSON.stringify({ reply })
      })
    },

    // 9. Payments
    payments: {
      createOrder: (bookingId) => apiRequest('/payments/create-order', {
        method: 'POST',
        body: JSON.stringify({ bookingId })
      }),
      verify: (paymentData) => apiRequest('/payments/verify', {
        method: 'POST',
        body: JSON.stringify(paymentData)
      }),
      getWallet: () => apiRequest('/payments/wallet')
    },

    // 10. Notifications
    notifications: {
      getAll: () => apiRequest('/notifications'),
      markAsRead: (id = 'all') => apiRequest(`/notifications/${id}/read`, { method: 'PATCH' }),
      onNew: (callback) => {
        const s = getSocket();
        if (s) s.on('notification:new', callback);
      }
    },

    // 11. Admin API
    admin: {
      getMetrics: () => apiRequest('/admin/metrics'),
      getPendingGuides: () => apiRequest('/admin/guides/pending'),
      verifyGuide: (guideId, verificationStatus, badgeTier) => apiRequest(`/guides/${guideId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ verificationStatus, badgeTier })
      }),
      toggleBlockUser: (userId, isBlocked) => apiRequest(`/admin/users/${userId}/block`, {
        method: 'PATCH',
        body: JSON.stringify({ isBlocked })
      })
    },

    // 12. AI Engine
    ai: {
      chat: (message, history = []) => apiRequest('/ai/chat', {
        method: 'POST',
        body: JSON.stringify({ message, history })
      }),
      generateItinerary: (data) => apiRequest('/ai/itinerary', {
        method: 'POST',
        body: JSON.stringify(data)
      }),
      summarizeReviews: (destId) => apiRequest(`/ai/summarize/${destId}`)
    },

    // 13. Data Normalizers (aligns Prisma API JSON with UI card/modal fields)
    helpers: {
      normalizeDestination: (dest) => {
        if (!dest) return dest;
        return {
          ...dest,
          guideName: dest.guideName || dest.guide?.user?.name || 'Native Guide',
          highlights: Array.isArray(dest.highlights)
            ? dest.highlights
            : (typeof dest.highlights === 'string'
                ? (() => { try { return JSON.parse(dest.highlights); } catch { return []; } })()
                : []),
          mapCoords: dest.mapCoords || {
            x: typeof dest.mapCoordsX === 'number' ? dest.mapCoordsX : 50,
            y: typeof dest.mapCoordsY === 'number' ? dest.mapCoordsY : 50
          },
          routeGuide: dest.routeGuide || {
            flight: dest.routeFlight || null,
            train: dest.routeTrain || null,
            road: dest.routeRoad || null,
            insiderTip: dest.insiderTip || ''
          }
        };
      },
      normalizeGuide: (guide) => {
        if (!guide) return guide;
        const toList = (val) => Array.isArray(val)
          ? val
          : (typeof val === 'string' && val.trim() ? val.split(',').map(s => s.trim()).filter(Boolean) : []);
        const badgeLabel = guide.badgeTier
          ? guide.badgeTier.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
          : 'Verified Custodian';
        return {
          ...guide,
          name: guide.name || guide.user?.name || 'Local Heritage Guide',
          avatar: guide.avatar || guide.user?.avatar || 'assets/images/guides/guide-ramesh.jpg',
          languages: toList(guide.languages),
          specialties: guide.specialties || toList(guide.niches),
          badges: guide.badges || [badgeLabel],
          reviewsCount: guide.reviewsCount ?? guide.reviewCount ?? 0,
          toursCount: guide.toursCount ?? guide.completedTours ?? 0
        };
      },
      normalizeReview: (rev, destination) => {
        if (!rev) return rev;
        const guideName = rev.guideName || rev.guide?.user?.name || destination?.guideName || 'Native Guide';
        const createdDate = rev.date || (rev.createdAt
          ? new Date(rev.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
          : 'Verified stay');
        return {
          ...rev,
          author: rev.author || rev.user?.name || 'Verified Traveler',
          authorAvatar: rev.authorAvatar || rev.user?.avatar || 'assets/images/travelers/traveler-anita.jpg',
          authorCity: rev.authorCity || 'India',
          date: createdDate,
          destinationId: rev.destinationId || destination?.id || '',
          destinationName: rev.destinationName || destination?.name || 'Indian Heritage Trail',
          guideName,
          verifiedTraveler: rev.verifiedTraveler ?? rev.isVerifiedStay ?? true,
          title: rev.title || (rev.comment ? rev.comment.split('.')[0].slice(0, 68) : 'Authentic Heritage Journey'),
          tags: rev.tags || ['LiveReview', 'VerifiedStay'],
          guideResponse: rev.guideResponse || (rev.guideReply ? {
            guideName,
            role: 'Certified Native Host',
            date: createdDate,
            text: rev.guideReply
          } : null)
        };
      }
    },

    // 14. System & Config
    config: {
      getBackendOrigin,
      setBackendUrl: (url) => {
        if (url) {
          localStorage.setItem('gobeyond_backend_url', url);
        } else {
          localStorage.removeItem('gobeyond_backend_url');
        }
      }
    }
  };
})();
