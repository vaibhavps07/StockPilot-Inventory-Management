import { useState } from "react";
import { Link } from "react-router-dom";

function Categories({ products = [], categories = [], onAddCategory = () => ({ ok: false }) }) {
  const [categoryName, setCategoryName] = useState("");
  const [formError, setFormError] = useState("");
  const productCategories = products.map((product) => product.category).filter(Boolean);
  const allCategories = [...new Set([...categories, ...productCategories])];
  const palette = ["blue", "violet", "amber", "green"];

  const handleSubmit = (event) => {
    event.preventDefault();
    setFormError("");
    const result = onAddCategory(categoryName);
    if (!result?.ok) {
      setFormError(result?.reason === "exists" ? "That category already exists." : "The category could not be saved in this browser. Try again.");
      return;
    }
    setCategoryName("");
  };

  return <>
    <div className="page-heading"><div><div className="eyebrow">INVENTORY / ORGANIZATION</div><h1>Categories</h1><p>Organize products into categories for easier browsing and reporting.</p></div><Link to="/add-product" className="primary-button"><span>＋</span> Add product</Link></div>
    <form className="supplier-add-form category-add-form" onSubmit={handleSubmit}>
      <div className="category-add-copy"><b>Add a category</b><small>New categories will be available when adding products.</small></div>
      <label className="form-group"><span>Category name <i>*</i></span><input value={categoryName} onChange={(event) => setCategoryName(event.target.value)} placeholder="e.g. Packaging" maxLength={40} required /></label>
      <button className="primary-button" type="submit"><span>＋</span> Add category</button>
    </form>
    {formError && <p className="category-add-error" role="alert">{formError}</p>}
    <div className="category-grid">{allCategories.map((category, index) => { const categoryProducts = products.filter((product) => product.category === category); const count = categoryProducts.length; const units = categoryProducts.reduce((sum, product) => sum + Number(product.stock || 0), 0); return <article className="category-card" key={category}><div className={`category-art ${palette[index % palette.length]}`}><span>{category.slice(0, 1).toUpperCase()}</span><i>✦</i></div><div className="category-card-body"><div className="eyebrow">CATEGORY {String(index + 1).padStart(2, "0")}</div><h2>{category}</h2><div className="category-stats"><span><b>{count}</b> products</span><span><b>{units.toLocaleString("en-IN")}</b> units</span></div><Link to={`/products?category=${encodeURIComponent(category)}`} className="text-button">Browse products →</Link></div></article>; })}{allCategories.length === 0 && <div className="empty-state"><h3>No categories yet</h3><p>Add your first category above.</p></div>}</div>
  </>;
}
export default Categories;