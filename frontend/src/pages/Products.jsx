import { useState } from "react";
import { Link } from "react-router-dom";

const statusFor = (p) => p.stock === 0 ? "Out of stock" : p.stock <= (Number(p.reorderLevel) || 10) ? "Low stock" : "In stock";
const money = (amount) => `₹${Number(amount || 0).toLocaleString("en-IN")}`;
const iconFor = (product) => {
  const text = `${product.name} ${product.category}`.toLowerCase();
  if (text.includes("keyboard")) return "⌨️";
  if (text.includes("mouse")) return "🖱️";
  if (text.includes("cable")) return "🔌";
  if (text.includes("headphone") || text.includes("audio")) return "🎧";
  if (text.includes("webcam") || text.includes("camera")) return "📷";
  if (text.includes("charger")) return "🔋";
  if (text.includes("stand")) return "💻";
  if (text.includes("ssd") || text.includes("drive")) return "💾";
  if (text.includes("phone")) return "📱";
  return text.includes("office") ? "✏️" : "📦";
};
const departmentIcon = (name) => ({ "All items": "✦", Electronics: "⌘", Accessories: "⚡", "Office Supplies": "▤" }[name] || "◇");

function Products({ products = [], search = "", setSearch = () => {}, onDelete = () => {}, onAdjustStock = () => {} }) {
  const [category, setCategory] = useState("All items");
  const [stockFilter, setStockFilter] = useState("All stock");
  const [sort, setSort] = useState("featured");
  const [favorites, setFavorites] = useState(() => new Set(JSON.parse(localStorage.getItem("warehouse-favorites") || "[]")));
  const [compare, setCompare] = useState([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const categories = ["All items", ...new Set(products.map((p) => p.category).filter(Boolean))];
  const shown = products.filter((p) => {
    const q = search.trim().toLowerCase();
    const matchText = !q || `${p.name} ${p.category} ${p.sku || ""} ${p.supplier || ""}`.toLowerCase().includes(q);
    const matchCategory = category === "All items" || p.category === category;
    const status = statusFor(p);
    const matchStock = stockFilter === "All stock" || (stockFilter === "Low stock" ? status === "Low stock" : status === "Out of stock");
    return matchText && matchCategory && matchStock;
  }).sort((a, b) => sort === "stock" ? b.stock - a.stock : sort === "price-low" ? a.price - b.price : sort === "price-high" ? b.price - a.price : a.name.localeCompare(b.name));
  const totalUnits = products.reduce((sum, product) => sum + Number(product.stock || 0), 0);
  const lowCount = products.filter((product) => statusFor(product) !== "In stock").length;
  const toggleFavorite = (product) => setFavorites((current) => {
    const next = new Set(current);
    if (next.has(product._id)) next.delete(product._id); else next.add(product._id);
    localStorage.setItem("warehouse-favorites", JSON.stringify([...next]));
    return next;
  });
  const toggleCompare = (product) => setCompare((current) => current.some((item) => item._id === product._id) ? current.filter((item) => item._id !== product._id) : current.length < 3 ? [...current, product] : current);

  return <>
    <div className="page-heading shop-heading"><div><div className="eyebrow">YOUR WORKSPACE / INVENTORY MARKET</div><h1>Find it. Track it. Keep it moving.</h1><p>A visual catalog for every item your team stocks, receives, and ships.</p></div><Link className="primary-button" to="/add-product"><span>＋</span> Add product</Link></div>

    <div className="shop-utility"><span className="shop-utility-brand"><b>W</b> Warehouse market</span><span>● Live inventory</span><span>{products.length} catalog items</span><span>{totalUnits.toLocaleString("en-IN")} units ready</span></div>

    <nav className="shop-departments" aria-label="Product departments">{categories.map((item, index) => <button key={item} className={`shop-department${category === item ? " active" : ""}`} onClick={() => setCategory(item)}><span className={`shop-department-icon dept-tone-${index % 5}`}>{departmentIcon(item)}</span><b>{item}</b><small>{item === "All items" ? products.length : products.filter((product) => product.category === item).length}</small></button>)}</nav>

    <section className="shop-hero"><div className="shop-hero-copy"><span className="shop-hero-kicker">WAREHOUSE PICKS · {products.length} ITEMS</span><h2>Everything in its<br/><em>right place.</em></h2><p>Find products fast, spot low stock, and keep every shelf moving.</p><Link to="/add-product" className="shop-hero-cta">＋ Add inventory</Link></div><div className="shop-hero-art" aria-hidden="true"><span className="shop-orbit orbit-one"/><span className="shop-orbit orbit-two"/><span className="shop-art-card art-card-one">⌨️</span><span className="shop-art-card art-card-two">🎧</span><span className="shop-art-card art-card-three">🔌</span><span className="shop-art-spark">✦</span><span className="shop-art-caption">IN STOCK · READY TO MOVE</span></div></section>

    <div className="shop-highlights"><div><span>◈</span><small>Catalog items</small><b>{products.length}</b></div><div><span>↗</span><small>Units available</small><b>{totalUnits.toLocaleString("en-IN")}</b></div><div><span>!</span><small>Needs attention</small><b>{lowCount}</b></div><div><span>♡</span><small>Saved items</small><b>{favorites.size}</b></div></div>

    <section className="shop-catalog"><div className="shop-catalog-heading"><div><div className="eyebrow">THE STOCKROOM</div><h2>{category === "All items" ? "Browse the collection" : category}</h2><p>{shown.length} products to explore</p></div><div className="shop-result-note">Updated from your inventory</div></div>
      <div className="shop-toolbar"><label className="shop-search"><span>⌕</span><input aria-label="Search products" placeholder="Search products, SKU, supplier..." value={search} onChange={(event) => setSearch(event.target.value)}/>{search && <button type="button" onClick={() => setSearch("")} aria-label="Clear search">×</button>}</label><div className="shop-filters"><select value={stockFilter} onChange={(event) => setStockFilter(event.target.value)} aria-label="Filter stock"><option>All stock</option><option>Low stock</option><option>Out of stock</option></select><select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sort products"><option value="featured">Featured</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option><option value="stock">Stock: high to low</option></select></div></div>
      {shown.length ? <div className="shop-product-grid">{shown.map((product, index) => { const status = statusFor(product); const fill = Math.min(100, Math.round(Number(product.stock) / Math.max(Number(product.reorderLevel) * 3, 1) * 100)); return <article className="shop-product-card" key={product._id || product.sku || product.name}><div className={`shop-product-art shop-art-${index % 6}`}><span className="shop-product-label">{product.category}</span><span className={`stock-badge ${status === "In stock" ? "good" : status === "Low stock" ? "low" : "empty"}`}><i/>{status}</span><button className={`shop-favorite${favorites.has(product._id) ? " saved" : ""}`} onClick={() => toggleFavorite(product)} aria-label={favorites.has(product._id) ? `Remove ${product.name} from saved items` : `Save ${product.name}`} title="Save item">{favorites.has(product._id) ? "♥" : "♡"}</button><div className="shop-product-visual">{iconFor(product)}</div><span className="shop-product-orbit"/></div><div className="shop-product-details"><div className="shop-product-meta">WAREHOUSE PICK <span>#{String(index + 1).padStart(2, "0")}</span></div><h3>{product.name}</h3><div className="shop-product-price"><strong>{money(product.price)}</strong><span>per unit</span></div><div className="shop-sku">SKU {product.sku || "—"}</div><div className="shop-stock-line"><span>Available now</span><b>{product.stock} units</b></div><div className="shop-stock-meter"><span style={{ width: `${Math.max(product.stock > 0 ? 5 : 0, fill)}%` }}/></div><div className="shop-product-actions"><div className="quantity-adjust"><button aria-label={`Issue one ${product.name}`} disabled={!product.stock} onClick={() => onAdjustStock(product, -1)}>−</button><span>{product.stock}</span><button aria-label={`Receive one ${product.name}`} onClick={() => onAdjustStock(product, 1)}>＋</button></div><button className="shop-receive" onClick={() => onAdjustStock(product, 1)}>Receive stock <span>↗</span></button></div><label className="shop-compare"><input type="checkbox" checked={compare.some((item) => item._id === product._id)} onChange={() => toggleCompare(product)} disabled={!compare.some((item) => item._id === product._id) && compare.length >= 3}/> Compare item</label><button className="shop-remove" onClick={() => window.confirm(`Remove ${product.name} from inventory?`) && onDelete(product)}>Remove from catalog</button></div></article>; })}</div> : <div className="empty-state"><span>⌕</span><h3>No products found</h3><p>Try another search or department, or add a new catalog item.</p><button className="text-button" onClick={() => { setSearch(""); setCategory("All items"); setStockFilter("All stock"); }}>Clear filters</button></div>}
    </section>
    {compare.length > 0 && <div className="shop-compare-bar"><span><b>{compare.length}</b> item{compare.length === 1 ? "" : "s"} selected to compare <small>(select up to 3)</small></span><button onClick={() => setCompareOpen(true)} disabled={compare.length < 2}>Compare now</button><button className="compare-clear" onClick={() => setCompare([])}>Clear</button></div>}
    {compareOpen && <div className="shop-modal-backdrop" role="presentation" onClick={() => setCompareOpen(false)}><section className="shop-compare-modal" role="dialog" aria-modal="true" aria-labelledby="compare-title" onClick={(event) => event.stopPropagation()}><button className="shop-modal-close" onClick={() => setCompareOpen(false)} aria-label="Close comparison">×</button><div className="eyebrow">SIDE BY SIDE</div><h2 id="compare-title">Compare inventory items</h2><div className="shop-compare-table"><div><b>Product</b>{compare.map((item) => <span key={item._id}>{item.name}</span>)}</div><div><b>Category</b>{compare.map((item) => <span key={item._id}>{item.category}</span>)}</div><div><b>Unit price</b>{compare.map((item) => <span key={item._id}>{money(item.price)}</span>)}</div><div><b>Available stock</b>{compare.map((item) => <span key={item._id}>{item.stock} units · {statusFor(item)}</span>)}</div><div><b>Supplier</b>{compare.map((item) => <span key={item._id}>{item.supplier || "—"}</span>)}</div></div></section></div>}
    <div className="page-footnote"><span>●</span> Catalog and stock updates are saved to your MongoDB inventory.</div>
  </>;
}

export default Products;
