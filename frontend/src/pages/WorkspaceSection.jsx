import { useState } from "react";
import { Link } from "react-router-dom";

const sections = {
  warehouses: { title: "Warehouses", kicker: "WAREHOUSE NETWORK", description: "Locations represented in your product records." },
  transfers: { title: "Stock transfers", kicker: "WAREHOUSE OPERATIONS", description: "Review stock assigned to each location." },
  "purchase-orders": { title: "Purchase orders", kicker: "PROCUREMENT", description: "Products that may need replenishment." },
  reports: { title: "Reports", kicker: "INVENTORY INSIGHTS", description: "A snapshot of your current inventory." },
  activity: { title: "Activity log", kicker: "RECENT ACTIVITY", description: "Recently updated inventory records." },
  team: { title: "Team & access", kicker: "ADMINISTRATION", description: "Team access is managed by your administrator." },
  settings: { title: "Settings", kicker: "ADMINISTRATION", description: "Workspace and database status." },
};

function TransferPanel({ products, locations, onTransferProduct }) {
  const [productId, setProductId] = useState("");
  const [destination, setDestination] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [history, setHistory] = useState(() => {
    try { const saved = JSON.parse(localStorage.getItem("warehouse-stock-transfers") || "[]"); return Array.isArray(saved) ? saved : []; }
    catch { return []; }
  });
  const selected = products.find((product) => String(product._id || product.id || product.sku) === productId) || null;
  const choices = [...new Set([...locations, ...products.map((product) => product.warehouse).filter(Boolean)])].filter((location) => location !== selected?.warehouse).sort((a, b) => a.localeCompare(b));

  const submitTransfer = async (event) => {
    event.preventDefault();
    if (!selected || !destination || destination === selected.warehouse) return;
    setBusy(true); setError("");
    const moved = await onTransferProduct(selected, destination);
    setBusy(false);
    if (!moved) { setError("The transfer could not be saved. Check the database connection and try again."); return; }
    const entry = { id: `${Date.now()}-${selected.sku}`, name: selected.name, sku: selected.sku, units: Number(selected.stock || 0), from: selected.warehouse || "Unassigned", to: destination, transferredAt: new Date().toISOString() };
    const next = [entry, ...history].slice(0, 10);
    setHistory(next);
    try { localStorage.setItem("warehouse-stock-transfers", JSON.stringify(next)); } catch { /* Keep the transfer visible for this session. */ }
    setProductId(""); setDestination("");
  };

  return <div className="transfer-workspace">
    <section className="console-panel transfer-form-panel">
      <div className="console-panel-head"><div><span className="console-kicker">MOVE INVENTORY</span><h2>Transfer stock</h2><p>Move a product and its recorded stock from one location to another.</p></div><span className="transfer-step">01 <i>/</i> 01</span></div>
      <form className="transfer-form" onSubmit={submitTransfer}>
        <label className="form-group"><span>Product <i>*</i></span><select value={productId} onChange={(event) => { setProductId(event.target.value); setDestination(""); }} required><option value="">Select a product</option>{products.map((product) => <option key={product._id || product.id || product.sku} value={product._id || product.id || product.sku}>{product.name} · {Number(product.stock || 0).toLocaleString("en-IN")} units · {product.warehouse || "Unassigned"}</option>)}</select></label>
        <label className="form-group"><span>From location</span><input value={selected?.warehouse || "Select a product first"} readOnly /></label>
        <label className="form-group"><span>To location <i>*</i></span><select value={destination} onChange={(event) => setDestination(event.target.value)} required disabled={!selected}><option value="">Select destination</option>{choices.map((location) => <option key={location} value={location}>{location}</option>)}</select></label>
        <div className="transfer-quantity"><span>Units moving</span><b>{selected ? Number(selected.stock || 0).toLocaleString("en-IN") : "—"}</b><small>All stock for the selected product moves together.</small></div>
        <button className="primary-button" type="submit" disabled={!selected || !destination || busy || !Number(selected?.stock)}>{busy ? "Saving transfer…" : "⇄ Transfer stock"}</button>
      </form>
      {error && <p className="transfer-error" role="alert">{error}</p>}
      {!products.length && <p className="transfer-empty-note">Add products before creating a transfer.</p>}
    </section>
    <section className="console-panel transfer-history-panel"><div className="console-panel-head"><div><span className="console-kicker">RECENT ACTIVITY</span><h2>Transfer history</h2><p>{history.length ? `${history.length} recent transfers` : "Completed transfers will appear here."}</p></div></div>
      {history.length ? <div className="transfer-history-list">{history.map((item) => <article className="transfer-history-row" key={item.id}><div><b>{item.name}</b><small>{item.sku} · {new Date(item.transferredAt).toLocaleString("en-IN")}</small></div><span>{item.from}</span><i>→</i><span>{item.to}</span><strong>{Number(item.units).toLocaleString("en-IN")} units</strong></article>)}</div> : <div className="console-empty">No transfers recorded yet. Choose a product above to move its stock.</div>}
    </section>
  </div>;
}
function WorkspaceSection({ section, products = [], locations: availableLocations = [], onTransferProduct, apiStatus }) {
  const page = sections[section] || sections.reports;
  const locations = [...new Set([...availableLocations, ...products.map((product) => product.warehouse).filter(Boolean)])];
  const lowStock = products.filter((product) => Number(product.stock || 0) <= Number(product.reorderLevel || 10));
  const updated = [...products].sort((a, b) => new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0));

  if (section === "transfers") return <div className="ops-dashboard console-dashboard transfers-dashboard"><header className="console-heading"><div><div className="eyebrow">STOCKPILOT <span>/</span> {page.kicker}</div><h1>{page.title}</h1><p>{page.description}</p></div><div className="console-heading-actions"><Link to="/products" className="console-secondary">View products</Link></div></header><TransferPanel products={products} locations={locations} onTransferProduct={onTransferProduct} /></div>;

  let rows = [];
  if (section === "warehouses" || section === "transfers") {
    rows = locations.map((name) => {
      const items = products.filter((product) => product.warehouse === name);
      return { name, detail: `${items.length} products`, quantity: items.reduce((sum, item) => sum + Number(item.stock || 0), 0) };
    });
  } else if (section === "purchase-orders") {
    rows = lowStock.map((product) => ({ name: product.name, detail: product.supplier || "Supplier not assigned", quantity: Math.max(0, Number(product.reorderLevel || 10) - Number(product.stock || 0)) }));
  } else if (section === "activity") {
    rows = updated.slice(0, 12).map((product) => ({ name: product.name, detail: product.updatedAt ? new Date(product.updatedAt).toLocaleString("en-IN") : "Inventory record", quantity: Number(product.stock || 0) }));
  } else if (section === "reports") {
    rows = [
      { name: "Products in catalog", detail: "Active inventory records", quantity: products.length },
      { name: "Warehouse locations", detail: "Locations assigned to products", quantity: locations.length },
      { name: "Products at or below reorder level", detail: "Review these products for replenishment", quantity: lowStock.length },
      { name: "Units in stock", detail: "Combined quantity across products", quantity: products.reduce((sum, product) => sum + Number(product.stock || 0), 0) },
    ];
  }

  return <div className={`ops-dashboard console-dashboard${section === "activity" ? " activity-dashboard" : section === "reports" ? " reports-dashboard" : section === "purchase-orders" ? " purchase-orders-dashboard" : section === "team" ? " team-dashboard" : section === "settings" ? " settings-dashboard" : section === "warehouses" ? " locations-dashboard" : section === "transfers" ? " transfers-dashboard" : ""}`}>
    <header className="console-heading"><div><div className="eyebrow">STOCKPILOT <span>/</span> {page.kicker}</div><h1>{page.title}</h1><p>{page.description}</p></div><div className="console-heading-actions"><Link to="/products" className="console-secondary">View products</Link>{section === "purchase-orders" && <Link to="/add-product" className="console-add">＋ Add product</Link>}</div></header>
    {section === "settings" ? <div className="settings-overview"><section className="console-panel settings-connection-panel"><div className="console-panel-head"><div><span className="console-kicker">CONNECTION</span><h2>Database status</h2><p>{apiStatus === "connected" ? "Your inventory is connected to MongoDB." : apiStatus === "loading" ? "Checking the database connection." : "The database is currently offline."}</p></div><span className={`settings-connection-status${apiStatus === "connected" ? " online" : ""}`}><i />{apiStatus === "connected" ? "Connected" : apiStatus === "loading" ? "Checking" : "Offline"}</span></div></section><section className="console-panel settings-defaults-panel"><div className="console-panel-head"><div><span className="console-kicker">WORKSPACE DEFAULTS</span><h2>Current settings</h2><p>These defaults are used across your inventory workspace.</p></div><span className="settings-readonly-tag">Overview</span></div><div className="settings-default-grid"><article className="settings-default-card"><span className="settings-default-label">CURRENCY</span><strong>INR <small>₹</small></strong><p>Product prices are shown in Indian rupees.</p></article><article className="settings-default-card"><span className="settings-default-label">DATE &amp; NUMBER FORMAT</span><strong>English (India)</strong><p>Dates and quantities use Indian formatting.</p></article><article className="settings-default-card"><span className="settings-default-label">LOW STOCK RULE</span><strong>Per product</strong><p>Uses each product&apos;s reorder level, defaulting to 10 units.</p></article></div></section></div>
      : section === "team" ? <section className="console-panel"><section className="console-panel team-access-panel"><div className="console-panel-head"><div><span className="console-kicker">WORKSPACE ACCESS</span><h2>Roles and permissions</h2><p>A quick guide to the access each role should have.</p></div><span className="team-access-status">Role guide</span></div><div className="team-role-grid"><article className="team-role-card"><div className="team-role-top"><span className="team-role-icon">A</span><span className="team-role-scope">FULL ACCESS</span></div><h3>Administrator</h3><p>Oversees the workspace and team access.</p><ul><li>Manage products, categories, and stock</li><li>Review reports and purchase suggestions</li><li>Manage workspace settings and team access</li></ul></article><article className="team-role-card"><div className="team-role-top"><span className="team-role-icon manager">M</span><span className="team-role-scope">INVENTORY</span></div><h3>Inventory manager</h3><p>Handles day-to-day inventory operations.</p><ul><li>Add and update products and quantities</li><li>Review suppliers and replenishment needs</li><li>View reports and warehouse records</li></ul></article><article className="team-role-card"><div className="team-role-top"><span className="team-role-icon viewer">V</span><span className="team-role-scope">READ ONLY</span></div><h3>Viewer</h3><p>Can check inventory information without editing it.</p><ul><li>View products, stock, and locations</li><li>Read reports and recent activity</li><li>Cannot change inventory or settings</li></ul></article></div><div className="team-access-note"><span>i</span><p><b>Team invitations are not connected yet.</b> This page is a role guide; adding members and changing permissions are not available yet.</p></div></section></section>
        : <section className="console-panel"><div className="console-panel-head"><div><span className="console-kicker">{page.kicker}</span><h2>{section === "purchase-orders" ? "Replenishment suggestions" : page.title}</h2><p>{rows.length ? `${rows.length} records` : "Records will appear here as your inventory grows."}</p></div></div>{rows.length ? <div className="table-wrap"><table className="product-table console-product-table"><thead><tr><th>{section === "warehouses" || section === "transfers" ? "LOCATION" : "RECORD"}</th><th>DETAILS</th><th>{section === "purchase-orders" ? "SUGGESTED UNITS" : "COUNT"}</th></tr></thead><tbody>{rows.map((row) => <tr key={row.name}><td><b>{row.name}</b></td><td>{row.detail}</td><td>{row.quantity.toLocaleString("en-IN")}</td></tr>)}</tbody></table></div> : <div className="console-empty">No records to show yet. <Link to="/products">Review products</Link></div>}</section>}
  </div>;
}

export default WorkspaceSection;
