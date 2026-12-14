import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";

const makeSku = () => `INV-${Date.now().toString().slice(-6)}`;
function AddProduct({ onAdd = async () => false, categories = [], locations = ["Main warehouse"], saving = false }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [product, setProduct] = useState({ name: "", sku: makeSku(), category: "", price: "", stock: "", reorderLevel: "10", warehouse: searchParams.get("warehouse") || locations[0] || "Main warehouse", supplier: "" });
  const [formError, setFormError] = useState("");
  const handleChange = (event) => setProduct((current) => ({ ...current, [event.target.name]: event.target.value }));
  const handleSubmit = async (event) => {
    event.preventDefault(); setFormError("");
    const saved = await onAdd({ ...product, price: Number(product.price), stock: Number(product.stock), reorderLevel: Number(product.reorderLevel) });
    if (saved) navigate("/products");
    else setFormError("The product wasn’t saved. Check the message above and try again.");
  };
  return <>
    <div className="page-heading"><div><div className="eyebrow">INVENTORY / CATALOG</div><h1>Add a product</h1><p>Save product details and stock levels to your inventory database.</p></div><Link className="secondary-button" to="/products">← Back to products</Link></div>
    <section className="content-panel form-panel"><div className="panel-heading"><div><h2>Product details</h2><p>SKU, warehouse, and supplier are required by your inventory system.</p></div><span className="form-step">01 <i>/</i> 01</span></div><form onSubmit={handleSubmit} className="product-form">
      <div className="form-section-label"><span>01</span><div><b>Product information</b><small>Identify the product and where it belongs.</small></div></div>
      <div className="form-grid"><label className="form-group wide"><span>Product name <i>*</i></span><input name="name" placeholder="e.g. Wireless Keyboard" value={product.name} onChange={handleChange} required /></label><label className="form-group"><span>SKU <i>*</i></span><input name="sku" placeholder="INV-10001" value={product.sku} onChange={handleChange} required /></label><label className="form-group"><span>Category <i>*</i></span><select name="category" value={product.category} onChange={handleChange} required><option value="">Select a category</option>{categories.map((category) => <option key={category} value={category}>{category}</option>)}</select></label><label className="form-group"><span>Unit price (₹) <i>*</i></span><input type="number" name="price" min="0" step="0.01" placeholder="0.00" value={product.price} onChange={handleChange} required /></label><label className="form-group"><span>Supplier <i>*</i></span><input name="supplier" placeholder="Supplier or vendor name" value={product.supplier} onChange={handleChange} required /></label><label className="form-group"><span>Warehouse location <i>*</i></span><select name="warehouse" value={product.warehouse} onChange={handleChange} required>{locations.map((location) => <option key={location} value={location}>{location}</option>)}</select></label></div>
      <div className="form-section-label second"><span>02</span><div><b>Stock information</b><small>Set starting quantity and a reorder reminder.</small></div></div>
      <div className="form-grid"><label className="form-group"><span>Quantity on hand <i>*</i></span><input type="number" name="stock" min="0" step="1" placeholder="0" value={product.stock} onChange={handleChange} required /></label><label className="form-group"><span>Low stock threshold</span><input type="number" name="reorderLevel" min="0" step="1" placeholder="10" value={product.reorderLevel} onChange={handleChange} /></label></div>
      {formError && <p className="form-error" role="alert">{formError}</p>}
      <div className="form-actions"><Link className="secondary-button" to="/products">Cancel</Link><button className="primary-button" type="submit" disabled={saving}>{saving ? "Saving…" : "Save product"} <span>→</span></button></div>
    </form></section>
  </>;
}
export default AddProduct;

