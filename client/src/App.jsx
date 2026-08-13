import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Link,
  useNavigate,
} from "react-router-dom";

import api from "./api";

function ProtectedRoute({ children, roles }) {
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "null");

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

function Navbar() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <Link to="/dashboard" className="brand">
        StoreRating
      </Link>

     <div className="nav-right">
  {user && (
    <>
      <span className="nav-user">
        {user.name}
      </span>

      <span className="role-badge">
        {user.role}
      </span>

      {user.role === "USER" && (
        <Link
          to="/user/change-password"
          className="nav-link"
        >
          Change Password
        </Link>
      )}

      {user.role === "STORE_OWNER" && (
        <Link
          to="/owner/change-password"
          className="nav-link"
        >
          Change Password
        </Link>
      )}

      <button
        className="btn btn-outline"
        onClick={logout}
      >
        Logout
      </button>
    </>
  )}
</div>
    </nav>
  );
}

/* =========================
   LOGIN
========================= */

function Login() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await api.post("/auth/login", form);

      localStorage.setItem("token", response.data.token);
      localStorage.setItem(
        "user",
        JSON.stringify(response.data.user)
      );

      navigate("/dashboard");
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Login failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <h1>StoreRating</h1>
          <p>Sign in to your account</p>
        </div>

        {error && (
          <div className="error-message">{error}</div>
        )}

        <form onSubmit={handleSubmit}>
          <label>Email</label>
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="Enter your email"
            required
          />

          <label>Password</label>
          <input
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Enter your password"
            required
          />

          <button
            className="btn btn-primary full-width"
            disabled={loading}
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <p className="auth-footer">
          Don't have an account?{" "}
          <Link to="/register">Create an account</Link>
        </p>
      </div>
    </div>
  );
}

/* =========================
   REGISTER
========================= */

function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    address: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    try {
      await api.post("/auth/register", form);

      setSuccess(
        "Registration successful. You can now sign in."
      );

      setTimeout(() => {
        navigate("/login");
      }, 1200);
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Registration failed"
      );
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card register-card">
        <div className="auth-header">
          <h1>Create Account</h1>
          <p>Register as a normal user</p>
        </div>

        {error && (
          <div className="error-message">{error}</div>
        )}

        {success && (
          <div className="success-message">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <label>Name</label>
          <input
            type="text"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="20-60 characters"
            minLength={20}
            maxLength={60}
            required
          />

          <label>Email</label>
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="Enter your email"
            required
          />

          <label>Address</label>
          <textarea
            name="address"
            value={form.address}
            onChange={handleChange}
            placeholder="Maximum 400 characters"
            maxLength={400}
            rows="4"
            required
          />

          <label>Password</label>
          <input
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            placeholder="8-16 characters"
            minLength={8}
            maxLength={16}
            required
          />

          <small className="field-help">
            Password must contain at least one uppercase
            letter and one special character.
          </small>

          <button className="btn btn-primary full-width">
            Create Account
          </button>
        </form>

        <p className="auth-footer">
          Already have an account?{" "}
          <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}

/* =========================
   DASHBOARD REDIRECT
========================= */

function DashboardRedirect() {
  const user = JSON.parse(
    localStorage.getItem("user") || "null"
  );

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role === "ADMIN") {
    return <Navigate to="/admin/dashboard" replace />;
  }

  if (user.role === "STORE_OWNER") {
    return <Navigate to="/owner/dashboard" replace />;
  }

  return <Navigate to="/user/dashboard" replace />;
}

/* =========================
   ADMIN DASHBOARD
========================= */

function AdminDashboard() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalStores: 0,
    totalRatings: 0,
  });

  const [activeTab, setActiveTab] = useState("overview");

  const loadStats = async () => {
    try {
      const response = await api.get(
        "/admin/dashboard"
      );

      setStats(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  return (
    <div className="page">
      <Navbar />

      <main className="container">
        <div className="page-heading">
          <div>
            <h1>Admin Dashboard</h1>
            <p>
              Manage users, stores and platform activity.
            </p>
          </div>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <span>Total Users</span>
            <strong>{stats.totalUsers}</strong>
          </div>

          <div className="stat-card">
            <span>Total Stores</span>
            <strong>{stats.totalStores}</strong>
          </div>

          <div className="stat-card">
            <span>Total Ratings</span>
            <strong>{stats.totalRatings}</strong>
          </div>
        </div>

        <div className="tabs">
          <button
            className={
              activeTab === "overview"
                ? "tab active"
                : "tab"
            }
            onClick={() => setActiveTab("overview")}
          >
            Overview
          </button>

          <button
            className={
              activeTab === "users"
                ? "tab active"
                : "tab"
            }
            onClick={() => setActiveTab("users")}
          >
            Users
          </button>

          <button
            className={
              activeTab === "stores"
                ? "tab active"
                : "tab"
            }
            onClick={() => setActiveTab("stores")}
          >
            Stores
          </button>

          <button
            className={
              activeTab === "add-user"
                ? "tab active"
                : "tab"
            }
            onClick={() => setActiveTab("add-user")}
          >
            Add User
          </button>

          <button
            className={
              activeTab === "add-store"
                ? "tab active"
                : "tab"
            }
            onClick={() => setActiveTab("add-store")}
          >
            Add Store
          </button>
        </div>

        {activeTab === "overview" && (
          <div className="panel">
            <h2>Platform Overview</h2>
            <p>
              Use the tabs above to manage users and
              stores.
            </p>
          </div>
        )}

        {activeTab === "users" && <AdminUsers />}

        {activeTab === "stores" && <AdminStores />}

        {activeTab === "add-user" && (
          <AdminAddUser
            onSuccess={() => {
              loadStats();
              setActiveTab("users");
            }}
          />
        )}

        {activeTab === "add-store" && (
          <AdminAddStore
            onSuccess={() => {
              loadStats();
              setActiveTab("stores");
            }}
          />
        )}
      </main>
    </div>
  );
}

/* =========================
   ADMIN USERS
========================= */

function AdminUsers() {
  const [users, setUsers] = useState([]);

  const [filters, setFilters] = useState({
    name: "",
    email: "",
    address: "",
    role: "",
  });

  const [sortBy, setSortBy] = useState("name");
  const [order, setOrder] = useState("asc");

  const loadUsers = async () => {
    try {
      const params = {
        ...filters,
        sortBy,
        order,
      };

      const response = await api.get("/admin/users", {
        params,
      });

      setUsers(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    loadUsers();
  }, [sortBy, order]);

  const handleFilter = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <div className="panel">
      <div className="panel-header">
        <div>
          <h2>Users</h2>
          <p>View and filter registered users.</p>
        </div>

        <button
          className="btn btn-primary"
          onClick={loadUsers}
        >
          Apply Filters
        </button>
      </div>

      <div className="filter-grid">
        <input
          name="name"
          placeholder="Search by name"
          value={filters.name}
          onChange={handleFilter}
        />

        <input
          name="email"
          placeholder="Search by email"
          value={filters.email}
          onChange={handleFilter}
        />

        <input
          name="address"
          placeholder="Search by address"
          value={filters.address}
          onChange={handleFilter}
        />

        <select
          name="role"
          value={filters.role}
          onChange={handleFilter}
        >
          <option value="">All Roles</option>
          <option value="ADMIN">Admin</option>
          <option value="USER">Normal User</option>
          <option value="STORE_OWNER">
            Store Owner
          </option>
        </select>
      </div>

      <div className="sort-row">
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
        >
          <option value="name">Sort by Name</option>
          <option value="email">Sort by Email</option>
          <option value="address">
            Sort by Address
          </option>
          <option value="role">Sort by Role</option>
        </select>

        <button
          className="btn btn-outline"
          onClick={() =>
            setOrder(order === "asc" ? "desc" : "asc")
          }
        >
          {order === "asc"
            ? "Ascending"
            : "Descending"}
        </button>
      </div>

      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Address</th>
              <th>Role</th>
              <th>Rating</th>
<th>Action</th>
            </tr>
          </thead>

          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td>{user.name}</td>
                <td>{user.email}</td>
                <td>{user.address}</td>
                <td>
                  <span className="role-badge">
                    {user.role}
                  </span>
                </td>
              <td>
  {user.rating !== null
    ? user.rating
    : "—"}
</td>

<td>
  <button
    className="btn btn-outline"
    onClick={() =>
      alert(
        `Name: ${user.name}\nEmail: ${user.email}\nAddress: ${user.address}\nRole: ${user.role}\nRating: ${
          user.rating ?? "—"
        }`
      )
    }
  >
    View
  </button>
</td>
              </tr>
            ))}
          </tbody>
        </table>

        {users.length === 0 && (
          <div className="empty-state">
            No users found.
          </div>
        )}
      </div>
    </div>
  );
}

/* =========================
   ADMIN STORES
========================= */

function AdminStores() {
  const [stores, setStores] = useState([]);

  const [filters, setFilters] = useState({
    name: "",
    email: "",
    address: "",
  });

  const [sortBy, setSortBy] = useState("name");
  const [order, setOrder] = useState("asc");

  const loadStores = async () => {
    try {
      const response = await api.get("/admin/stores", {
        params: {
          ...filters,
          sortBy,
          order,
        },
      });

      setStores(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    loadStores();
  }, [sortBy, order]);

  return (
    <div className="panel">
      <div className="panel-header">
        <div>
          <h2>Stores</h2>
          <p>View all registered stores.</p>
        </div>

        <button
          className="btn btn-primary"
          onClick={loadStores}
        >
          Apply Filters
        </button>
      </div>

      <div className="filter-grid">
        <input
          placeholder="Search by name"
          value={filters.name}
          onChange={(e) =>
            setFilters({
              ...filters,
              name: e.target.value,
            })
          }
        />

        <input
          placeholder="Search by email"
          value={filters.email}
          onChange={(e) =>
            setFilters({
              ...filters,
              email: e.target.value,
            })
          }
        />

        <input
          placeholder="Search by address"
          value={filters.address}
          onChange={(e) =>
            setFilters({
              ...filters,
              address: e.target.value,
            })
          }
        />
      </div>

      <div className="sort-row">
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
        >
          <option value="name">Sort by Name</option>
          <option value="email">Sort by Email</option>
          <option value="address">
            Sort by Address
          </option>
        </select>

        <button
          className="btn btn-outline"
          onClick={() =>
            setOrder(order === "asc" ? "desc" : "asc")
          }
        >
          {order === "asc"
            ? "Ascending"
            : "Descending"}
        </button>
      </div>

      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Address</th>
              <th>Rating</th>
              <th>Owner</th>
            </tr>
          </thead>

          <tbody>
            {stores.map((store) => (
              <tr key={store.id}>
                <td>{store.name}</td>
                <td>{store.email}</td>
                <td>{store.address}</td>
                <td>{store.rating}</td>
                <td>
                  {store.owner?.name || "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {stores.length === 0 && (
          <div className="empty-state">
            No stores found.
          </div>
        )}
      </div>
    </div>
  );
}

/* =========================
   ADMIN ADD USER
========================= */

function AdminAddUser({ onSuccess }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    address: "",
    role: "USER",
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    try {
      await api.post("/admin/users", form);

      setMessage("User created successfully.");

      setForm({
        name: "",
        email: "",
        password: "",
        address: "",
        role: "USER",
      });

      setTimeout(onSuccess, 700);
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Failed to create user"
      );
    }
  };

  return (
    <div className="panel form-panel">
      <h2>Add User</h2>

      {error && (
        <div className="error-message">{error}</div>
      )}

      {message && (
        <div className="success-message">
          {message}
        </div>
      )}

      <form onSubmit={submit}>
        <div className="form-grid">
          <div>
            <label>Name</label>
            <input
              value={form.name}
              onChange={(e) =>
                setForm({
                  ...form,
                  name: e.target.value,
                })
              }
              minLength={20}
              maxLength={60}
              required
            />
          </div>

          <div>
            <label>Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) =>
                setForm({
                  ...form,
                  email: e.target.value,
                })
              }
              required
            />
          </div>

          <div>
            <label>Password</label>
            <input
              type="password"
              value={form.password}
              onChange={(e) =>
                setForm({
                  ...form,
                  password: e.target.value,
                })
              }
              minLength={8}
              maxLength={16}
              required
            />
          </div>

          <div>
            <label>Role</label>
            <select
              value={form.role}
              onChange={(e) =>
                setForm({
                  ...form,
                  role: e.target.value,
                })
              }
            >
              <option value="USER">
                Normal User
              </option>
              <option value="ADMIN">Admin</option>
              <option value="STORE_OWNER">
                Store Owner
              </option>
            </select>
          </div>
        </div>

        <label>Address</label>
        <textarea
          rows="4"
          maxLength={400}
          value={form.address}
          onChange={(e) =>
            setForm({
              ...form,
              address: e.target.value,
            })
          }
          required
        />

        <button className="btn btn-primary">
          Create User
        </button>
      </form>
    </div>
  );
}

/* =========================
   ADMIN ADD STORE
========================= */

function AdminAddStore({ onSuccess }) {
  const [owners, setOwners] = useState([]);

  const [form, setForm] = useState({
    name: "",
    email: "",
    address: "",
    ownerId: "",
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const loadOwners = async () => {
      try {
        const response = await api.get("/admin/users", {
          params: {
            role: "STORE_OWNER",
          },
        });

        setOwners(response.data);
      } catch (error) {
        console.error(error);
      }
    };

    loadOwners();
  }, []);

  const submit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    try {
      await api.post("/admin/stores", {
        ...form,
        ownerId: Number(form.ownerId),
      });

      setMessage("Store created successfully.");

      setForm({
        name: "",
        email: "",
        address: "",
        ownerId: "",
      });

      setTimeout(onSuccess, 700);
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Failed to create store"
      );
    }
  };

  return (
    <div className="panel form-panel">
      <h2>Add Store</h2>

      {error && (
        <div className="error-message">{error}</div>
      )}

      {message && (
        <div className="success-message">
          {message}
        </div>
      )}

      <form onSubmit={submit}>
        <div className="form-grid">
          <div>
            <label>Store Name</label>
            <input
              value={form.name}
              onChange={(e) =>
                setForm({
                  ...form,
                  name: e.target.value,
                })
              }
              required
            />
          </div>

          <div>
            <label>Store Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) =>
                setForm({
                  ...form,
                  email: e.target.value,
                })
              }
              required
            />
          </div>
        </div>

        <label>Address</label>
        <textarea
          rows="4"
          maxLength={400}
          value={form.address}
          onChange={(e) =>
            setForm({
              ...form,
              address: e.target.value,
            })
          }
          required
        />

        <label>Store Owner</label>

        <select
          value={form.ownerId}
          onChange={(e) =>
            setForm({
              ...form,
              ownerId: e.target.value,
            })
          }
          required
        >
          <option value="">Select Store Owner</option>

          {owners.map((owner) => (
            <option key={owner.id} value={owner.id}>
              {owner.name} — {owner.email}
            </option>
          ))}
        </select>

        <button className="btn btn-primary">
          Create Store
        </button>
      </form>
    </div>
  );
}

/* =========================
   USER DASHBOARD
========================= */

function UserDashboard() {
  const [stores, setStores] = useState([]);

  const [search, setSearch] = useState({
    name: "",
    address: "",
  });

  const [ratingValues, setRatingValues] = useState({});

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadStores = async () => {
    try {
      const response = await api.get("/user/stores", {
        params: search,
      });

      setStores(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    loadStores();
  }, []);

  const submitRating = async (store) => {
    const rating = Number(ratingValues[store.id]);

    if (!rating || rating < 1 || rating > 5) {
      setError("Please select a rating between 1 and 5.");
      return;
    }

    setError("");
    setMessage("");

    try {
      if (store.ratingId) {
        await api.put(
          `/user/ratings/${store.ratingId}`,
          {
            rating,
          }
        );

        setMessage("Rating updated successfully.");
      } else {
        await api.post("/user/ratings", {
          storeId: store.id,
          rating,
        });

        setMessage("Rating submitted successfully.");
      }

      await loadStores();
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Rating operation failed"
      );
    }
  };

  return (
    <div className="page">
      <Navbar />

      <main className="container">
        <div className="page-heading">
          <div>
            <h1>Stores</h1>
            <p>
              Search stores and submit your ratings.
            </p>
          </div>
        </div>

        {error && (
          <div className="error-message">{error}</div>
        )}

        {message && (
          <div className="success-message">
            {message}
          </div>
        )}

        <div className="search-panel">
          <input
            placeholder="Search by store name"
            value={search.name}
            onChange={(e) =>
              setSearch({
                ...search,
                name: e.target.value,
              })
            }
          />

          <input
            placeholder="Search by address"
            value={search.address}
            onChange={(e) =>
              setSearch({
                ...search,
                address: e.target.value,
              })
            }
          />

          <button
            className="btn btn-primary"
            onClick={loadStores}
          >
            Search
          </button>
        </div>

        <div className="store-grid">
          {stores.map((store) => (
            <div className="store-card" key={store.id}>
              <div className="store-card-header">
                <div>
                  <h2>{store.name}</h2>
                  <p>{store.address}</p>
                </div>
              </div>

              <div className="rating-info">
                <div>
                  <span>Overall Rating</span>
                  <strong>
                    {store.overallRating}
                  </strong>
                </div>

                <div>
                  <span>Your Rating</span>
                  <strong>
                    {store.userRating ?? "Not rated"}
                  </strong>
                </div>
              </div>

              <div className="rating-form">
                <label>
                  {store.ratingId
                    ? "Modify your rating"
                    : "Submit your rating"}
                </label>

                <select
                  value={
                    ratingValues[store.id] ??
                    store.userRating ??
                    ""
                  }
                  onChange={(e) =>
                    setRatingValues({
                      ...ratingValues,
                      [store.id]: e.target.value,
                    })
                  }
                >
                  <option value="">
                    Select rating
                  </option>
                  <option value="1">1</option>
                  <option value="2">2</option>
                  <option value="3">3</option>
                  <option value="4">4</option>
                  <option value="5">5</option>
                </select>

                <button
                  className="btn btn-primary"
                  onClick={() =>
                    submitRating(store)
                  }
                >
                  {store.ratingId
                    ? "Update Rating"
                    : "Submit Rating"}
                </button>
              </div>
            </div>
          ))}
        </div>

        {stores.length === 0 && (
          <div className="empty-state">
            No stores found.
          </div>
        )}
      </main>
    </div>
  );
}

/* =========================
   OWNER DASHBOARD
========================= */

function OwnerDashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  const loadDashboard = async () => {
    try {
      const response = await api.get(
        "/owner/dashboard"
      );

      setData(response.data);
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Failed to load dashboard"
      );
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  if (error) {
    return (
      <div className="page">
        <Navbar />
        <main className="container">
          <div className="error-message">{error}</div>
        </main>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="page">
        <Navbar />
        <main className="container">
          <div className="loading">
            Loading dashboard...
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="page">
      <Navbar />

      <main className="container">
        <div className="page-heading">
          <div>
            <h1>Store Owner Dashboard</h1>
            <p>
              View your store performance and ratings.
            </p>
          </div>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <span>Store</span>
            <strong className="stat-text">
              {data.store.name}
            </strong>
          </div>

          <div className="stat-card">
            <span>Average Rating</span>
            <strong>
              {data.averageRating}
            </strong>
          </div>

          <div className="stat-card">
            <span>Total Ratings</span>
            <strong>
              {data.totalRatings}
            </strong>
          </div>
        </div>

        <div className="panel">
          <h2>Users Who Submitted Ratings</h2>

          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Rating</th>
                  <th>Date</th>
                </tr>
              </thead>

              <tbody>
                {data.ratings.map((rating) => (
                  <tr key={rating.id}>
                    <td>{rating.userName}</td>
                    <td>{rating.userEmail}</td>
                    <td>{rating.rating}</td>
                    <td>
                      {new Date(
                        rating.submittedAt
                      ).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {data.ratings.length === 0 && (
              <div className="empty-state">
                No ratings submitted yet.
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

/* =========================
   CHANGE PASSWORD
========================= */

function ChangePassword({ role }) {
  const [form, setForm] = useState({
    currentPassword: "",
    newPassword: "",
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    try {
      const endpoint =
        role === "STORE_OWNER"
          ? "/owner/change-password"
          : "/user/change-password";

      await api.put(endpoint, form);

      setMessage(
        "Password updated successfully."
      );

      setForm({
        currentPassword: "",
        newPassword: "",
      });
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Failed to update password"
      );
    }
  };

  return (
    <div className="page">
      <Navbar />

      <main className="container narrow-container">
        <div className="panel form-panel">
          <h1>Change Password</h1>

          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          {message && (
            <div className="success-message">
              {message}
            </div>
          )}

          <form onSubmit={submit}>
            <label>Current Password</label>

            <input
              type="password"
              value={form.currentPassword}
              onChange={(e) =>
                setForm({
                  ...form,
                  currentPassword: e.target.value,
                })
              }
              required
            />

            <label>New Password</label>

            <input
              type="password"
              value={form.newPassword}
              onChange={(e) =>
                setForm({
                  ...form,
                  newPassword: e.target.value,
                })
              }
              minLength={8}
              maxLength={16}
              required
            />

            <small className="field-help">
              8-16 characters, including an uppercase
              letter and a special character.
            </small>

            <button className="btn btn-primary">
              Update Password
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}

/* =========================
   APP
========================= */

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={<Navigate to="/login" replace />}
        />

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/register"
          element={<Register />}
        />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardRedirect />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute roles={["ADMIN"]}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/user/dashboard"
          element={
            <ProtectedRoute roles={["USER"]}>
              <UserDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/owner/dashboard"
          element={
            <ProtectedRoute roles={["STORE_OWNER"]}>
              <OwnerDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/user/change-password"
          element={
            <ProtectedRoute roles={["USER"]}>
              <ChangePassword role="USER" />
            </ProtectedRoute>
          }
        />

        <Route
          path="/owner/change-password"
          element={
            <ProtectedRoute roles={["STORE_OWNER"]}>
              <ChangePassword role="STORE_OWNER" />
            </ProtectedRoute>
          }
        />

        <Route
          path="*"
          element={<Navigate to="/login" replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;