// ============================================================
// DEMO MODE - All Supabase calls are mocked
// ============================================================

const DEMO_SESSION_KEY = "demo_session";

function makeFakeSession(email) {
  return {
    user: {
      id: "demo-user-001",
      email: email,
      user_metadata: { full_name: email.split("@")[0] },
    },
    access_token: "demo-token-xyz",
    expires_at: Date.now() + 1000 * 60 * 60 * 24,
  };
}

// In-memory demo database
const mockDB = {
  analytics: [
    { id: 1, month: "Jan", users: 3200,  revenue: 18000, events: 41000,  growth: 5,  created_at: "2024-01-01" },
    { id: 2, month: "Feb", users: 4100,  revenue: 22000, events: 53000,  growth: 8,  created_at: "2024-02-01" },
    { id: 3, month: "Mar", users: 5800,  revenue: 27000, events: 61000,  growth: 12, created_at: "2024-03-01" },
    { id: 4, month: "Apr", users: 7200,  revenue: 31000, events: 74000,  growth: 15, created_at: "2024-04-01" },
    { id: 5, month: "May", users: 8900,  revenue: 38000, events: 88000,  growth: 19, created_at: "2024-05-01" },
    { id: 6, month: "Jun", users: 11200, revenue: 45000, events: 102000, growth: 24, created_at: "2024-06-01" },
  ],
  reports: [
    { id: 1, title: "Q1 Performance Report", date: "2024-03-31", created_at: "2024-03-31" },
    { id: 2, title: "User Growth Analysis",  date: "2024-04-15", created_at: "2024-04-15" },
    { id: 3, title: "Revenue Summary Q2",    date: "2024-06-30", created_at: "2024-06-30" },
  ],
  team_members: [
    { id: 1, full_name: "Alice Johnson", email: "alice@company.com", role: "admin",   created_at: "2024-01-01" },
    { id: 2, full_name: "Bob Smith",     email: "bob@company.com",   role: "manager", created_at: "2024-01-02" },
    { id: 3, full_name: "Carol White",   email: "carol@company.com", role: "user",    created_at: "2024-01-03" },
    { id: 4, full_name: "David Lee",     email: "david@company.com", role: "user",    created_at: "2024-01-04" },
  ],
  profiles: [
    { id: "demo-user-001", full_name: "Demo User", email: "demo@example.com", avatar_url: "" },
  ],
  api_keys: [],
};

// Returns a real Promise so await works correctly
function makeQueryBuilder(tableName) {
  const state = {
    _eqField: null,
    _eqVal:   null,
    _orderBy: null,
    _asc:     true,
    _limit:   null,
    _single:  false,
    _insert:  null,
    _update:  null,
    _delete:  false,
  };

  function resolve() {
    // DELETE
    if (state._delete) {
      if (state._eqField) {
        mockDB[tableName] = mockDB[tableName].filter(
          (r) => String(r[state._eqField]) !== String(state._eqVal)
        );
      }
      return { data: null, error: null };
    }

    // UPDATE
    if (state._update) {
      mockDB[tableName] = mockDB[tableName].map((r) =>
        state._eqField && String(r[state._eqField]) === String(state._eqVal)
          ? { ...r, ...state._update }
          : r
      );
      return { data: null, error: null };
    }

    // INSERT
    if (state._insert) {
      const newRows = state._insert.map((row, i) => ({
        id: Date.now() + i,
        created_at: new Date().toISOString(),
        ...row,
      }));
      mockDB[tableName] = [...(mockDB[tableName] || []), ...newRows];
      if (state._single) return { data: newRows[0], error: null };
      return { data: newRows, error: null };
    }

    // SELECT
    let result = [...(mockDB[tableName] || [])];
    if (state._eqField) {
      result = result.filter(
        (r) => String(r[state._eqField]) === String(state._eqVal)
      );
    }
    if (state._orderBy) {
      result.sort((a, b) =>
        state._asc
          ? a[state._orderBy] > b[state._orderBy] ? 1 : -1
          : a[state._orderBy] < b[state._orderBy] ? 1 : -1
      );
    }
    if (state._limit) result = result.slice(0, state._limit);
    if (state._single) return { data: result[0] || null, error: null };
    return { data: result, error: null };
  }

  // Each method returns a Promise AND the builder (for chaining)
  const builder = {
    select: function ()        { return this; },
    eq:     function (f, v)    { state._eqField = f; state._eqVal = v; return this; },
    order:  function (f, opts) { state._orderBy = f; state._asc = opts?.ascending ?? true; return this; },
    limit:  function (n)       { state._limit = n; return this; },
    single: function ()        { state._single = true; return this; },

    insert: function (rows) {
      state._insert = Array.isArray(rows) ? rows : [rows];
      return this;
    },
    update: function (fields) {
      state._update = fields;
      return this;
    },
    delete: function () {
      state._delete = true;
      return this;
    },

    // Makes the builder awaitable
    then: function (onFulfilled, onRejected) {
      return Promise.resolve(resolve()).then(onFulfilled, onRejected);
    },
  };

  return builder;
}

export const supabase = {
  from: (table) => makeQueryBuilder(table),

  auth: {
    getSession: async () => {
      const raw = localStorage.getItem(DEMO_SESSION_KEY);
      const session = raw ? JSON.parse(raw) : null;
      return { data: { session }, error: null };
    },

    getUser: async () => {
      const raw = localStorage.getItem(DEMO_SESSION_KEY);
      const session = raw ? JSON.parse(raw) : null;
      return { data: { user: session?.user || null }, error: null };
    },

    signInWithPassword: async ({ email }) => {
      const session = makeFakeSession(email);
      localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(session));
      return { data: { session }, error: null };
    },

    signUp: async ({ email }) => {
      const session = makeFakeSession(email);
      localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(session));
      return { data: { session }, error: null };
    },

    signOut: async () => {
      localStorage.removeItem(DEMO_SESSION_KEY);
      return { error: null };
    },

    updateUser: async () => ({ error: null }),

    onAuthStateChange: () => ({
      data: { subscription: { unsubscribe: () => {} } },
    }),
  },

  storage: {
    from: () => ({
      upload:       async () => ({ error: null }),
      getPublicUrl: ()       => ({ data: { publicUrl: "" } }),
    }),
  },

  channel: () => ({
    on:        function () { return this; },
    subscribe: function () { return this; },
  }),
  removeChannel: () => {},
};