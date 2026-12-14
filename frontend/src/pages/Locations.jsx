import { useState } from "react";
import { Link } from "react-router-dom";

function Locations({ products = [], locations = [], onAddLocation = () => ({ ok: false }) }) {
  const [locationName, setLocationName] = useState("");
  const [formError, setFormError] = useState("");
  const rows = locations.map((name) => {
    const items = products.filter((product) => product.warehouse === name);
    const units = items.reduce((sum, product) => sum + Number(product.stock || 0), 0);
    const lowStock = items.filter((product) => Number(product.stock || 0) <= Number(product.reorderLevel || 10)).length;
    return { name, items, units, lowStock };
  });

  const handleSubmit = (event) => {
    event.preventDefault();
    setFormError("");
    const result = onAddLocation(locationName);
    if (!result?.ok) {
      setFormError(result?.reason === "exists" ? "That location already exists." : "The location could not be saved in this browser. Try again.");
      return;
    }
    setLocationName("");
  };

  return <>
    <div className="page-heading"><div><div className="eyebrow">WAREHOUSE OPERATIONS / LOCATIONS</div><h1>Locations</h1><p>Add warehouse locations and see the products and stock assigned to each one.</p></div><Link to="/add-product" className="primary-button"><span>＋</span> Add product</Link></div>
    <form className="supplier-add-form location-add-form" onSubmit={handleSubmit}>
      <div className="location-add-copy"><b>Add a location</b><small>New locations can be selected when adding products.</small></div>
      <label className="form-group"><span>Location name <i>*</i></span><input value={locationName} onChange={(event) => setLocationName(event.target.value)} placeholder="e.g. East warehouse" maxLength={50} required /></label>
      <button className="primary-button" type="submit"><span>＋</span> Add location</button>
    </form>
    {formError && <p className="location-add-error" role="alert">{formError}</p>}
    <div className="location-grid">{rows.map((location, index) => <article className="location-card" key={location.name}>
      <div className="location-card-top"><span className={`location-mark location-mark-${index % 3}`}>⌖</span><span className="location-index">LOCATION {String(index + 1).padStart(2, "0")}</span></div>
      <h2>{location.name}</h2>
      <div className="location-stats"><div><b>{location.units.toLocaleString("en-IN")}</b><span>units on hand</span></div><div><b>{location.items.length}</b><span>products</span></div><div><b>{location.lowStock}</b><span>low stock</span></div></div>
      <div className="location-stock-heading"><b>Warehouse stock</b><span>{location.items.length ? `${location.items.length} products` : "Empty location"}</span></div>
      {location.items.length ? <ul className="location-stock-list">{location.items.slice(0, 4).map((product) => <li key={product._id || product.sku || product.name}><span>{product.name}</span><b>{Number(product.stock || 0).toLocaleString("en-IN")} units</b></li>)}</ul> : <p className="location-empty-note">No products assigned yet.</p>}
      {location.items.length > 4 && <p className="location-more-note">and {location.items.length - 4} more products</p>}
      <Link to={`/add-product?warehouse=${encodeURIComponent(location.name)}`} className="location-add-product">＋ Add a product here</Link>
    </article>)}</div>
  </>;
}

export default Locations;