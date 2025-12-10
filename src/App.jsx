import React, { useEffect, useMemo, useState } from "react";
import productData from "./data/products.json"; // <-- your JSON file imported

// ---------- helper: useDebounce hook ----------
function useDebounce(value, delay = 500) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}

// ---------- Validation helpers ----------
function validateProductInput(input) {
  const errors = {};
  if (!input.name || !input.name.trim()) errors.name = "Name is required.";
  if (input.price === "" || input.price === null || isNaN(Number(input.price))) errors.price = "Price must be a valid number.";
  else if (Number(input.price) < 0) errors.price = "Price cannot be negative.";
  if (!input.category || !input.category.trim()) errors.category = "Category is required.";
  if (input.stock !== "" && (isNaN(Number(input.stock)) || Number(input.stock) < 0)) errors.stock = "Stock must be a non-negative number.";
  return errors;
}

// ---------- Product Form (Add/Edit) ----------
function ProductForm({ initial, onCancel, onSave }) {
  const [form, setForm] = useState(() => ({
    id: initial?.id ?? null,
    name: initial?.name ?? "",
    price: initial?.price ?? "",
    category: initial?.category ?? "",
    stock: initial?.stock ?? "",
    description: initial?.description ?? "",
  }));
  const [errors, setErrors] = useState({});

  useEffect(() => setForm({
    id: initial?.id ?? null,
    name: initial?.name ?? "",
    price: initial?.price ?? "",
    category: initial?.category ?? "",
    stock: initial?.stock ?? "",
    description: initial?.description ?? "",
  }), [initial]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    const validation = validateProductInput(form);
    setErrors(validation);
    if (Object.keys(validation).length) return;

    // Normalize numbers
    const payload = {
      ...form,
      price: Number(form.price),
      stock: form.stock === "" ? 0 : Number(form.stock),
    };
    onSave(payload);
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-xl w-full max-w-xl p-6">
        <h2 className="text-xl font-semibold mb-4">{form.id ? "Edit Product" : "Add Product"}</h2>

        <div className="grid grid-cols-1 gap-3">
          <label className="flex flex-col">
            <span className="text-sm">Name *</span>
            <input name="name" value={form.name} onChange={handleChange} className="border p-2 rounded" />
            {errors.name && <small className="text-red-600">{errors.name}</small>}
          </label>

          <label className="flex flex-col">
            <span className="text-sm">Price *</span>
            <input name="price" value={form.price} onChange={handleChange} className="border p-2 rounded" />
            {errors.price && <small className="text-red-600">{errors.price}</small>}
          </label>

          <label className="flex flex-col">
            <span className="text-sm">Category *</span>
            <input name="category" value={form.category} onChange={handleChange} className="border p-2 rounded" />
            {errors.category && <small className="text-red-600">{errors.category}</small>}
          </label>

          <label className="flex flex-col">
            <span className="text-sm">Stock</span>
            <input name="stock" value={form.stock} onChange={handleChange} className="border p-2 rounded" />
            {errors.stock && <small className="text-red-600">{errors.stock}</small>}
          </label>

          <label className="flex flex-col">
            <span className="text-sm">Description</span>
            <textarea name="description" value={form.description} onChange={handleChange} className="border p-2 rounded" rows={3} />
          </label>
        </div>

        <div className="mt-4 flex gap-2 justify-end">
          <button type="button" onClick={onCancel} className="px-4 py-2 rounded border">Cancel</button>
          <button type="submit" className="px-4 py-2 rounded bg-blue-600 text-white">Save</button>
        </div>
      </form>
    </div>
  );
}

// ---------- Pagination Component ----------
function Pagination({ total, pageSize, currentPage, onPageChange }) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const pages = [];
  for (let i = 1; i <= totalPages; i++) pages.push(i);

  if (totalPages === 1) return null;

  return (
    <div className="flex items-center gap-2">
      <button onClick={() => onPageChange(Math.max(1, currentPage - 1))} className="px-3 py-1 border rounded" disabled={currentPage === 1}>Prev</button>
      {pages.map(p => (
        <button key={p} onClick={() => onPageChange(p)} className={`px-3 py-1 border rounded ${p === currentPage ? "bg-gray-200" : ""}`}>{p}</button>
      ))}
      <button onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))} className="px-3 py-1 border rounded" disabled={currentPage === totalPages}>Next</button>
    </div>
  );
}

// ---------- Product Table (List View) ----------
function ProductTable({ products, onEdit }) {
  return (
    <div className="overflow-auto">
      <table className="w-full table-auto border-collapse">
        <thead>
          <tr className="bg-gray-100">
            <th className="p-2 text-left">#</th>
            <th className="p-2 text-left">Name</th>
            <th className="p-2 text-left">Category</th>
            <th className="p-2 text-right">Price</th>
            <th className="p-2 text-right">Stock</th>
            <th className="p-2 text-left">Description</th>
            <th className="p-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {products.map((p, idx) => (
            <tr key={p.id} className="border-b hover:bg-gray-50">
              <td className="p-2">{idx + 1}</td>
              <td className="p-2">{p.name}</td>
              <td className="p-2">{p.category}</td>
              <td className="p-2 text-right">{p.price.toFixed(2)}</td>
              <td className="p-2 text-right">{p.stock}</td>
              <td className="p-2">{p.description}</td>
              <td className="p-2">
                <button onClick={() => onEdit(p)} className="px-2 py-1 border rounded">Edit</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ---------- Product Card (Grid View) ----------
function ProductGrid({ products, onEdit }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
      {products.map(p => (
        <div key={p.id} className="border rounded p-4 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="font-semibold text-lg">{p.name}</h3>
            <p className="text-sm text-gray-600">{p.category}</p>
            <p className="mt-2">{p.description}</p>
          </div>
          <div className="mt-4 flex items-center justify-between">
            <div>
              <div className="text-sm">Price</div>
              <div className="font-medium">₹{p.price.toFixed(2)}</div>
            </div>
            <div>
              <div className="text-sm">Stock</div>
              <div className="font-medium text-right">{p.stock}</div>
            </div>
          </div>
          <div className="mt-3 flex justify-end">
            <button onClick={() => onEdit(p)} className="px-3 py-1 border rounded">Edit</button>
          </div>
        </div>
      ))}
    </div>
  );
}

// ---------- Main App ----------
export default function App() {
  // products stored in memory
  const [products, setProducts] = useState(() => productData);

  // view: 'list' | 'grid'
  const [view, setView] = useState("list");

  // search
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query, 500);

  // pagination
  const [pageSize, setPageSize] = useState(5);
  const [currentPage, setCurrentPage] = useState(1);

  // form modal state
  const [editing, setEditing] = useState(null); // product or null
  const [isFormOpen, setFormOpen] = useState(false);

  // derived filtered products
  const filtered = useMemo(() => {
    const q = debouncedQuery.trim().toLowerCase();
    if (!q) return products;
    return products.filter(p => p.name.toLowerCase().includes(q));
  }, [products, debouncedQuery]);

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  useEffect(() => {
    // ensure currentPage is valid when filter or pageSize changes
    if (currentPage > totalPages) setCurrentPage(1);
  }, [totalPages]);

  const paged = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, currentPage, pageSize]);

  function handleAdd() {
    setEditing(null);
    setFormOpen(true);
  }

  function handleEdit(product) {
    setEditing(product);
    setFormOpen(true);
  }

  function handleSave(product) {
    if (product.id) {
      // update
      setProducts(prev => prev.map(p => p.id === product.id ? { ...p, ...product } : p));
    } else {
      // add new with unique id
      const id = Math.max(0, ...products.map(p => p.id)) + 1;
      setProducts(prev => [{ ...product, id }, ...prev]);
    }
    setFormOpen(false);
  }

  return (
    <div className="min-h-screen p-6 bg-gray-50">
      <div className="max-w-6xl mx-auto">
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <h1 className="text-2xl font-bold">Product Catalog</h1>

          <div className="flex gap-2 items-center">
            <input
              placeholder="Search by product name..."
              value={query}
              onChange={e => { setQuery(e.target.value); setCurrentPage(1); }}
              className="border p-2 rounded w-64"
            />

            <select value={pageSize} onChange={e => { setPageSize(Number(e.target.value)); setCurrentPage(1); }} className="border p-2 rounded">
              <option value={3}>3 / page</option>
              <option value={5}>5 / page</option>
              <option value={10}>10 / page</option>
            </select>

            <div className="border rounded overflow-hidden flex">
              <button onClick={() => setView("list")} className={`px-3 py-2 ${view === "list" ? "bg-white" : "bg-gray-100"}`}>List</button>
              <button onClick={() => setView("grid")} className={`px-3 py-2 ${view === "grid" ? "bg-white" : "bg-gray-100"}`}>Card</button>
            </div>

            <button onClick={handleAdd} className="px-4 py-2 bg-green-600 text-white rounded">Add Product</button>
          </div>
        </header>

        <main className="bg-white p-4 rounded shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <div className="text-sm text-gray-600">Showing {Math.min(total, (currentPage - 1) * pageSize + 1)} - {Math.min(total, currentPage * pageSize)} of {total} products</div>
            <div className="flex items-center gap-4">
              <Pagination total={total} pageSize={pageSize} currentPage={currentPage} onPageChange={setCurrentPage} />
            </div>
          </div>

          {view === "list" ? (
            <ProductTable products={paged} onEdit={handleEdit} />
          ) : (
            <ProductGrid products={paged} onEdit={handleEdit} />
          )}

          <div className="mt-4">
            <Pagination total={total} pageSize={pageSize} currentPage={currentPage} onPageChange={setCurrentPage} />
          </div>
        </main>

        {isFormOpen && (
          <ProductForm initial={editing} onCancel={() => setFormOpen(false)} onSave={handleSave} />
        )}

        <footer className="mt-8 text-xs text-gray-500">This app stores data in memory only — no backend. Use the form to add or edit products.</footer>
      </div>
    </div>
  );
}
