import { useCallback, useEffect, useRef, useState } from "react";
import { BrowserRouter, Routes, Route, NavLink, Link, useNavigate } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import Categories from "./pages/Categories";
import Locations from "./pages/Locations";
import AddProduct from "./pages/AddProduct";
import Suppliers from "./pages/Suppliers";
import Stock from "./pages/Stock";
import Login from "./pages/Login";
import Home from "./pages/Home";
import WorkspaceSection from "./pages/WorkspaceSection";
import { fromApiProduct, requestProducts } from "./lib/productsApi";

const demoProducts = [
  { name: "Wireless Keyboard", sku: "WH-KEY-001", category: "Electronics", price: 2499, quantity: 45, reorderLevel: 10, warehouse: "Main warehouse", supplier: "TechSource India" },
  { name: "Wireless Mouse", sku: "WH-MOU-002", category: "Electronics", price: 1299, quantity: 32, reorderLevel: 10, warehouse: "Main warehouse", supplier: "TechSource India" },
  { name: "USB-C Fast Charging Cable", sku: "WH-CAB-003", category: "Accessories", price: 499, quantity: 8, reorderLevel: 12, warehouse: "Main warehouse", supplier: "CableCraft" },
  { name: "Noise-Canceling Headphones", sku: "WH-AUD-004", category: "Electronics", price: 5499, quantity: 14, reorderLevel: 5, warehouse: "Main warehouse", supplier: "SoundWave Distributors" },
  { name: "1080p Webcam", sku: "WH-CAM-005", category: "Electronics", price: 3299, quantity: 18, reorderLevel: 6, warehouse: "Main warehouse", supplier: "TechSource India" },
  { name: "65W USB-C Charger", sku: "WH-CHG-006", category: "Accessories", price: 1899, quantity: 27, reorderLevel: 8, warehouse: "Main warehouse", supplier: "CableCraft" },
  { name: "Aluminum Laptop Stand", sku: "WH-OFF-007", category: "Office Supplies", price: 1599, quantity: 6, reorderLevel: 8, warehouse: "Main warehouse", supplier: "WorkSpace Goods" },
  { name: "Portable SSD 1TB", sku: "WH-SSD-008", category: "Electronics", price: 6999, quantity: 11, reorderLevel: 4, warehouse: "Main warehouse", supplier: "DataLink Systems" },
];

const navGroups = [
  { label: "OVERVIEW", items: [{ icon: "⌂", label: "Dashboard", to: "/dashboard" }] },
  { label: "INVENTORY", items: [{ icon: "▦", label: "Products", to: "/products" }, { icon: "◇", label: "Categories", to: "/categories" }, { icon: "⇄", label: "Stock control", to: "/stock" }] },
  { label: "WAREHOUSE OPERATIONS", items: [
    { icon: "⌖", label: "Warehouses", children: [{ label: "Locations", to: "/warehouses" }, { label: "Stock transfers", to: "/transfers" }] },
    { icon: "▤", label: "Procurement", children: [{ label: "Purchase orders", to: "/purchase-orders" }, { label: "Suppliers", to: "/suppliers" }] },
  ] },
  { label: "INSIGHTS", items: [{ icon: "▥", label: "Reports", to: "/reports" }, { icon: "◷", label: "Activity log", to: "/activity" }] },
  { label: "ADMINISTRATION", items: [{ icon: "♙", label: "Team & access", to: "/team" }, { icon: "⚙", label: "Settings", to: "/settings" }] },
];

function Workspace({ products, categories, locations, onAddCategory, onAddLocation, onTransferProduct, onAdd, onAdjustStock, onDelete, apiStatus, apiError, onRetry, onLogout }) {
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState("");
  const [expandedNav, setExpandedNav] = useState({ Warehouses: true, Procurement: true });
  const searchRef = useRef(null);
  const navigate = useNavigate();
  useEffect(() => {
    const onShortcut = (event) => { if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") { event.preventDefault(); searchRef.current?.focus(); } };
    window.addEventListener("keydown", onShortcut);
    return () => window.removeEventListener("keydown", onShortcut);
  }, []);

  const onSearchKeyDown = (event) => { if (event.key === "Enter") navigate("/products"); };
  const handleAdd = async (product) => {
    const saved = await onAdd(product);
    if (saved) setNotice(`${product.name} saved to MongoDB`);
    return saved;
  };

  const handleDelete = async (product) => {
    const removed = await onDelete(product);
    if (removed) setNotice(`${product.name} removed from inventory`);
  };

  return <div className="app-shell">
    <aside className="sidebar">
      <Link to="/dashboard" className="brand"><span className="brand-mark">S</span><span>STOCKPILOT<small>INVENTORY CONTROL</small></span></Link>
      <div className="workspace-label">YOUR WORKSPACE</div>
      <nav className="sidebar-nav">{navGroups.map((group) => <div className="nav-group" key={group.label}><p className="nav-heading">{group.label}</p>{group.items.map((item) => item.children ? <div className="nav-nested-group" key={item.label}><button className="nav-parent" aria-expanded={Boolean(expandedNav[item.label])} onClick={() => setExpandedNav((current) => ({ ...current, [item.label]: !current[item.label] }))}><span className="nav-icon">{item.icon}</span>{item.label}<span className={`nav-chevron${expandedNav[item.label] ? " open" : ""}`}>⌄</span></button>{expandedNav[item.label] && <div className="nav-children">{item.children.map((child) => <NavLink key={child.to} to={child.to} className={({ isActive }) => `nav-child${isActive ? " active" : ""}`}>{child.label}</NavLink>)}</div>}</div> : <NavLink key={item.to} to={item.to} className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}><span className="nav-icon">{item.icon}</span>{item.label}{item.label === "Products" && <span className="nav-count">{products.length}</span>}</NavLink>)}</div>)}</nav>
      <div className="sidebar-promo"><span>✦</span><b>Stay ahead of stockouts</b><p>Check low inventory and keep every order moving.</p><Link to="/products">Review products →</Link></div>
      <div className="sidebar-bottom"><div className={`status-dot ${apiStatus === "connected" ? "" : "status-offline"}`} />{apiStatus === "connected" ? "MongoDB connected" : apiStatus === "loading" ? "Connecting to database" : "Database offline"}<button onClick={onLogout} className="logout-link">Sign out</button></div>
    </aside>
    <div className="main-area">
      <header className="topbar"><div className="breadcrumb"><span>Workspace</span><b>/</b><strong>Inventory</strong></div><label className="global-search"><span>⌕</span><input aria-label="Search products" placeholder="Search products, categories..." ref={searchRef} value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={onSearchKeyDown} /><kbd>Ctrl K</kbd></label><div className="user-profile"><span className="avatar">AD</span><span><b>Admin</b><small>Inventory manager</small></span><button className="top-signout" onClick={onLogout}>Sign out</button></div></header>
      {apiError && <div className="api-alert" role="alert"><span>{apiError}</span><button onClick={onRetry}>Retry</button></div>}
      {notice && <button className="toast" onClick={() => setNotice("")}><span>✓</span>{notice}<b>×</b></button>}
      <main className="page-content"><Routes>
        <Route path="/dashboard" element={<Dashboard products={products} />} />
        <Route path="/products" element={<Products products={products} search={search} setSearch={setSearch} onDelete={handleDelete} onAdjustStock={onAdjustStock} />} />
        <Route path="/add-product" element={<AddProduct onAdd={handleAdd} categories={categories} locations={locations} apiError={apiError} saving={apiStatus === "saving"} />} />
        <Route path="/categories" element={<Categories products={products} categories={categories} onAddCategory={onAddCategory} />} />
        <Route path="/suppliers" element={<Suppliers />} />
        <Route path="/stock" element={<Stock products={products} onAdjustStock={onAdjustStock} />} />
        <Route path="/warehouses" element={<Locations products={products} locations={locations} onAddLocation={onAddLocation} />} />
        <Route path="/transfers" element={<WorkspaceSection section="transfers" products={products} locations={locations} onTransferProduct={onTransferProduct} />} />
        <Route path="/purchase-orders" element={<WorkspaceSection section="purchase-orders" products={products} />} />
        <Route path="/reports" element={<WorkspaceSection section="reports" products={products} />} />
        <Route path="/activity" element={<WorkspaceSection section="activity" products={products} />} />
        <Route path="/team" element={<WorkspaceSection section="team" products={products} />} />
        <Route path="/settings" element={<WorkspaceSection section="settings" products={products} apiStatus={apiStatus} />} />
      </Routes></main>
    </div>
  </div>;
}

function App() {
  const [products, setProducts] = useState([]);
  const [customCategories, setCustomCategories] = useState(() => {
    try { const saved = JSON.parse(localStorage.getItem("warehouse-custom-categories") || "[]"); return Array.isArray(saved) ? saved.filter((value) => typeof value === "string" && value.trim()) : []; }
    catch { return []; }
  });
  const [customLocations, setCustomLocations] = useState(() => {
    try { const saved = JSON.parse(localStorage.getItem("warehouse-custom-locations") || "[]"); return Array.isArray(saved) ? saved.filter((value) => typeof value === "string" && value.trim()) : []; }
    catch { return []; }
  });
  const [apiStatus, setApiStatus] = useState("loading");
  const [apiError, setApiError] = useState("");
  const [signedIn, setSignedIn] = useState(() => localStorage.getItem("warehouse-demo-login") === "yes" || sessionStorage.getItem("warehouse-demo-login") === "yes");
  const categoryOptions = [...new Set([...customCategories, ...products.map((product) => product.category).filter(Boolean)])].sort((a, b) => a.localeCompare(b));
  const addCategory = (value) => {
    const name = value.trim().replace(/\s+/g, " ");
    if (!name) return { ok: false, reason: "empty" };
    if (categoryOptions.some((item) => item.toLocaleLowerCase() === name.toLocaleLowerCase())) return { ok: false, reason: "exists" };
    const next = [...customCategories, name];
    try { localStorage.setItem("warehouse-custom-categories", JSON.stringify(next)); } catch { return { ok: false, reason: "storage" }; }
    setCustomCategories(next); return { ok: true };
  };
  const locationOptions = [...new Set(["Main warehouse", ...customLocations, ...products.map((product) => product.warehouse).filter(Boolean)])].sort((a, b) => a.localeCompare(b));
  const addLocation = (value) => {
    const name = value.trim().replace(/\s+/g, " ");
    if (!name) return { ok: false, reason: "empty" };
    if (locationOptions.some((location) => location.toLocaleLowerCase() === name.toLocaleLowerCase())) return { ok: false, reason: "exists" };
    const next = [...customLocations, name];
    try { localStorage.setItem("warehouse-custom-locations", JSON.stringify(next)); } catch { return { ok: false, reason: "storage" }; }
    setCustomLocations(next);
    return { ok: true };
  };

  const refreshProducts = useCallback(async () => {
    setApiStatus("loading");
    setApiError("");
    try {
      let rows = await requestProducts();
      if (rows.length === 0) {
        rows = await Promise.all(demoProducts.map((product) => requestProducts("", {
          method: "POST",
          body: JSON.stringify(product),
        })));
      }
      setProducts(rows.map(fromApiProduct));
      setApiStatus("connected");
    } catch (error) {
      setApiStatus("offline");
      setApiError(error.message);
    }
  }, []);
  useEffect(() => {
    const timer = window.setTimeout(() => refreshProducts(), 0);
    return () => window.clearTimeout(timer);
  }, [refreshProducts]);

  const addProduct = async (product) => {
    setApiStatus("saving"); setApiError("");
    try {
      const saved = await requestProducts("", { method: "POST", body: JSON.stringify({ name: product.name, sku: product.sku, category: product.category, price: Number(product.price), quantity: Number(product.stock), reorderLevel: Number(product.reorderLevel), warehouse: product.warehouse, supplier: product.supplier }) });
      setProducts((rows) => [...rows, fromApiProduct(saved)]); setApiStatus("connected"); return true;
    } catch (error) { setApiError(error.message); setApiStatus("connected"); return false; }
  };

  const transferProduct = async (product, destination) => {
    if (!product?._id || !destination || destination === product.warehouse) { setApiError("Choose a product and a different destination location."); return false; }
    setApiError("");
    try {
      const saved = await requestProducts(`/${product._id}`, { method: "PUT", body: JSON.stringify({ warehouse: destination }) });
      setProducts((rows) => rows.map((row) => row._id === product._id ? fromApiProduct(saved) : row));
      return true;
    } catch (error) { setApiError(error.message); return false; }
  };

  const adjustStock = async (product, delta) => {
    if (!product?._id) { setApiError("This product has no database ID. Refresh the catalog and try again."); return; }
    const quantity = Math.max(0, Number(product.stock) + delta);
    try {
      const saved = await requestProducts(`/${product._id}`, { method: "PUT", body: JSON.stringify({ quantity }) });
      setProducts((rows) => rows.map((row) => row._id === product._id ? fromApiProduct(saved) : row)); setApiError("");
    } catch (error) { setApiError(error.message); }
  };

  const removeProduct = async (product) => {
    try {
      await requestProducts(`/${product._id}`, { method: "DELETE" });
      setProducts((rows) => rows.filter((row) => row._id !== product._id)); setApiError(""); return true;
    } catch (error) { setApiError(error.message); return false; }
  };
  
  const signIn = (remember) => { (remember ? localStorage : sessionStorage).setItem("warehouse-demo-login", "yes"); setSignedIn(true); };
  const signOut = () => { localStorage.removeItem("warehouse-demo-login"); sessionStorage.removeItem("warehouse-demo-login"); setSignedIn(false); };
  return <BrowserRouter><Routes><Route path="/" element={<Home />} /><Route path="/login" element={<Login onSignIn={signIn} />} /><Route path="*" element={signedIn ? <Workspace products={products} categories={categoryOptions} locations={locationOptions} onAddCategory={addCategory} onAddLocation={addLocation} onTransferProduct={transferProduct} onAdd={addProduct} onAdjustStock={adjustStock} onDelete={removeProduct} apiStatus={apiStatus} apiError={apiError} onRetry={refreshProducts} onLogout={signOut} /> : <Login onSignIn={signIn} />} /></Routes></BrowserRouter>;
}
export default App;
