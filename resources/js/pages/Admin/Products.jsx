import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { LayoutGrid, Package, ShoppingCart, Users as UsersIcon, Search, Edit, Trash2 } from 'lucide-react';
import { AuthContext } from '../../contexts/AuthContext';
import adminService from '../../services/adminService';
import '../../../sass/styles/pages/Admin/Dashboard.scss';
import '../../../sass/styles/pages/Admin/Products.scss';

const ADMIN_PRODUCTS_CACHE_KEY = 'fitgear_admin_products_cache';

const loadCachedProducts = () => {
	try {
		const cached = localStorage.getItem(ADMIN_PRODUCTS_CACHE_KEY);
		return cached ? JSON.parse(cached) : null;
	} catch (error) {
		return null;
	}
};

function AdminProducts() {
	const navigate = useNavigate();
	const { isLoggedIn, user } = useContext(AuthContext);

	const cachedData = loadCachedProducts();
	const [products, setProducts] = useState(cachedData?.products || []);
	const [categories, setCategories] = useState(cachedData?.categories || []);
	const [search, setSearch] = useState('');
	const [categoryFilter, setCategoryFilter] = useState('');
	const [stockFilter, setStockFilter] = useState('');

	const [showModal, setShowModal] = useState(false);
	const [editingProduct, setEditingProduct] = useState(null);
	const [saving, setSaving] = useState(false);
	const [formData, setFormData] = useState({
		name: '',
		category_id: '',
		price: '',
		stock: '',
		description: '',
		specifications: '',
		image: '',
		imageFile: null,
		imagePreview: '',
	});

	useEffect(() => {
		if (!isLoggedIn || user?.role !== 'admin') {
			navigate('/');
			return;
		}

		const loadInitial = async () => {
			try {
				const [productsPage, categoriesPage] = await Promise.all([
					adminService.getAdminProducts(1, 100),
					adminService.getAdminCategories(1, 100),
				]);

				const productsData = productsPage?.data || productsPage || [];
				const categoriesData = categoriesPage?.data || categoriesPage || [];
				setProducts(productsData);
				setCategories(categoriesData);

				try {
					localStorage.setItem(
						ADMIN_PRODUCTS_CACHE_KEY,
						JSON.stringify({
							products: productsData,
							categories: categoriesData,
						})
					);
				} catch (storageError) {
					// Ignore storage write failures.
				}
			} catch (error) {
				console.error('Error loading admin products:', error);
			}
		};

		loadInitial();
	}, [isLoggedIn, user, navigate]);

	const filteredProducts = products.filter((product) => {
		const matchesSearch = search
			? product.name.toLowerCase().includes(search.toLowerCase())
			: true;

		const matchesCategory = categoryFilter
			? String(product.category_id) === String(categoryFilter)
			: true;

		let stockStatus = 'in';
		const stock = Number(product.stock ?? 0);
		if (stock === 0) stockStatus = 'out';
		else if (stock > 0 && stock < 10) stockStatus = 'low';

		const matchesStock = stockFilter ? stockStatus === stockFilter : true;

		return matchesSearch && matchesCategory && matchesStock;
	});

	const openAddModal = () => {
		setEditingProduct(null);
		setFormData({
			name: '',
			category_id: categories[0]?.id || '',
			price: '',
			stock: '',
			description: '',
			specifications: '',
			image: '',
			imageFile: null,
			imagePreview: '',
		});
		setShowModal(true);
	};

	const openEditModal = (product) => {
		setEditingProduct(product);

		let imagePreview = product.image_url || product.image || '';
		if (imagePreview && !imagePreview.startsWith('http') && !imagePreview.startsWith('/')) {
			imagePreview = `/storage/${imagePreview}`;
		}

		setFormData({
			name: product.name || '',
			category_id: product.category_id || product.category?.id || '',
			price: product.price ?? '',
			stock: product.stock ?? '',
			description: product.description || '',
			specifications: product.specifications || '',
			image: product.image || product.image_url || '',
			imageFile: null,
			imagePreview,
		});
		setShowModal(true);
	};

	const closeModal = () => {
		if (saving) return;
		setShowModal(false);
		setEditingProduct(null);
	};

	const handleFormChange = (e) => {
		const { name, value } = e.target;
		setFormData((prev) => ({ ...prev, [name]: value }));
	};

	const handleImageChange = (e) => {
		const file = e.target.files && e.target.files[0] ? e.target.files[0] : null;
		const previewUrl = file ? URL.createObjectURL(file) : '';
		setFormData((prev) => ({ ...prev, imageFile: file, imagePreview: previewUrl }));
	};

	const reloadProducts = async () => {
		try {
			const productsPage = await adminService.getAdminProducts(1, 100);
			setProducts(productsPage?.data || productsPage || []);
		} catch (error) {
			console.error('Error reloading products:', error);
		}
	};

	const handleSaveProduct = async (e) => {
		e.preventDefault();
		setSaving(true);

		const payload = {
			name: formData.name,
			category_id: formData.category_id,
			price: formData.price,
			stock: Number.parseInt(formData.stock, 10) || 0,
			description: formData.description,
			specifications: formData.specifications,
		};

		if (formData.imageFile) {
			payload.image = formData.imageFile;
		}

		try {
			if (editingProduct) {
				await adminService.updateProduct(editingProduct.id, payload);
			} else {
				await adminService.createProduct(payload);
			}

			await reloadProducts();
			setShowModal(false);
			setEditingProduct(null);
		} catch (error) {
			console.error('Error saving product:', error);
			const serverMessage = error?.response?.data?.message;
			const serverErrors = error?.response?.data?.errors;
			let msg = 'Error saving product. Please check the form and try again.';
			if (serverMessage) msg = serverMessage;
			if (serverErrors) {
				const details = Object.values(serverErrors).flat().join('\n');
				msg += '\n' + details;
			}
			alert(msg);
		} finally {
			setSaving(false);
		}
	};

	const handleDeleteProduct = async (product) => {
		if (!window.confirm(`Delete product "${product.name}"?`)) return;

		try {
			await adminService.deleteProduct(product.id);
			await reloadProducts();
		} catch (error) {
			console.error('Error deleting product:', error);
			alert('Error deleting product.');
		}
	};

	const handleQuickStockChange = async (product, delta) => {
		const currentStock = Number(product.stock ?? 0);
		const newStock = Math.max(0, currentStock + delta);
		if (newStock === currentStock) return;

		setProducts((prevProducts) =>
			prevProducts.map((item) =>
				item.id === product.id ? { ...item, stock: newStock } : item
			)
		);

		const payload = {
			stock: newStock,
		};

		try {
			await adminService.updateProduct(product.id, payload);
			await reloadProducts();
		} catch (error) {
			console.error('Error updating stock:', error);
			await reloadProducts();
			alert('Error updating stock.');
		}
	};

	if (!isLoggedIn || user?.role !== 'admin') return null;

	return (
		<div className="admin-dashboard-page admin-products-page">
			<aside className="admin-sidebar">
				<nav className="sidebar-nav">
					<Link to="/admin" className="sidebar-link">
						<span className="sidebar-icon"><LayoutGrid size={20} strokeWidth={1.9} /></span>
						<span>Dashboard</span>
					</Link>
					<Link to="/admin/products" className="sidebar-link active">
						<span className="sidebar-icon"><Package size={20} strokeWidth={1.9} /></span>
						<span>Products</span>
					</Link>
					<Link to="/admin/orders" className="sidebar-link">
						<span className="sidebar-icon"><ShoppingCart size={20} strokeWidth={1.9} /></span>
						<span>Orders</span>
					</Link>
					<Link to="/admin/users" className="sidebar-link">
						<span className="sidebar-icon"><UsersIcon size={20} strokeWidth={1.9} /></span>
						<span>Users</span>
					</Link>
				</nav>
			</aside>

			<main className="admin-main admin-products-main">
				<div className="admin-products-header">
					<h1 className="admin-page-title">Manage Products</h1>
					<button type="button" className="primary-btn add-product-btn" onClick={openAddModal}>
						<span className="btn-icon">+</span>
						<span>Add Product</span>
					</button>
				</div>

				<div className="admin-products-filters">
					<div className="search-input-wrapper">
						<span className="search-icon">
							<Search size={18} strokeWidth={1.8} />
						</span>
						<input
							type="text"
							placeholder="Search products..."
							value={search}
							onChange={(e) => setSearch(e.target.value)}
						/>
					</div>

					<select
						className="filter-select"
						value={categoryFilter}
						onChange={(e) => setCategoryFilter(e.target.value)}
					>
						<option value="">All Categories</option>
						{categories.map((category) => (
							<option key={category.id} value={category.id}>
								{category.name}
							</option>
						))}
					</select>

					<select
						className="filter-select"
						value={stockFilter}
						onChange={(e) => setStockFilter(e.target.value)}
					>
						<option value="">All Stock Levels</option>
						<option value="in">In Stock</option>
						<option value="low">Low Stock</option>
						<option value="out">Out of Stock</option>
					</select>
				</div>

				<div className="admin-products-table-card">
					<table className="admin-products-table">
						<thead>
							<tr>
								<th>Product</th>
								<th>Category</th>
								<th>Price</th>
								<th>Stock</th>
								<th>Quick Stock</th>
								<th>Status</th>
								<th>Actions</th>
							</tr>
						</thead>
						<tbody>
							{filteredProducts.length === 0 ? (
								<tr>
									<td colSpan="7" className="empty-row">
										No products found.
									</td>
								</tr>
							) : (
								filteredProducts.map((product) => {
									const stock = Number(product.stock ?? 0);
									let stockClass = 'stock-ok';
									if (stock === 0) stockClass = 'stock-empty';
									else if (stock > 0 && stock < 10) stockClass = 'stock-low';

									const statusLabel = stock === 0 ? 'Out of Stock' : stock < 10 ? 'Low Stock' : 'In Stock';
									const statusClass = stock === 0 ? 'out' : stock < 10 ? 'low' : 'in';

									// Resolve product thumbnail image with fallback
									let thumbUrl = product.image_url || product.image || '/images/product-placeholder.svg';
									if (thumbUrl && !thumbUrl.startsWith('http') && !thumbUrl.startsWith('/')) {
										thumbUrl = `/storage/${thumbUrl}`;
									}

									return (
										<tr key={product.id}>
											<td>
												<div className="product-cell">
													<div className="product-thumb">
														<img
															src={thumbUrl}
															alt={product.name}
															onError={(e) => {
																e.currentTarget.onerror = null;
																e.currentTarget.src = '/images/product-placeholder.svg';
															}}
														/>
													</div>
													<div className="product-info">
														<div className="product-name">{product.name}</div>
													</div>
												</div>
											</td>
											<td>{product.category?.name || 'Uncategorized'}</td>
											<td>₱{Number(product.price ?? 0).toFixed(2)}</td>
											<td className={stockClass}>{stock}</td>
											<td className="quick-stock-cell">
												<div className="quick-stock-buttons">
													<button
														type="button"
														className="quick-btn down"
														onClick={() => handleQuickStockChange(product, -1)}
													>
														<svg width="14" height="14" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
															<path d="M5 8L10 13L15 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
														</svg>
													</button>
													<button
														type="button"
														className="quick-btn up"
														onClick={() => handleQuickStockChange(product, 1)}
													>
														<svg width="14" height="14" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
															<path d="M5 12L10 7L15 12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
														</svg>
													</button>
												</div>
											</td>
											<td>
												<span className={`status-pill ${statusClass}`}>{statusLabel}</span>
											</td>
											<td>
												<div className="row-actions">
													<button
														type="button"
														className="icon-btn edit"
														onClick={() => openEditModal(product)}
													>
														<Edit size={16} strokeWidth={1.8} />
													</button>
													<button
														type="button"
														className="icon-btn delete"
														onClick={() => handleDeleteProduct(product)}
													>
														<Trash2 size={16} strokeWidth={1.8} />
													</button>
												</div>
											</td>
										</tr>
									);
								})
							)}
						</tbody>
					</table>
				</div>

				{showModal && (
					<div className="admin-product-modal-backdrop">
						<div className="admin-product-modal">
							<div className="modal-header">
								<h2>{editingProduct ? 'Edit Product' : 'Add Product'}</h2>
								<span className="modal-close" onClick={closeModal} role="button" tabIndex="0" aria-label="Close modal">
									✕
								</span>
							</div>

							<form className="product-form" onSubmit={handleSaveProduct}>
								<div className="field">
									<label>Product Name *</label>
									<input
										type="text"
										name="name"
										value={formData.name}
										onChange={handleFormChange}
										required
									/>
								</div>

								<div className="field">
									<label>Category *</label>
									<select
										name="category_id"
										value={formData.category_id}
										onChange={handleFormChange}
										required
									>
										<option value="" disabled>
											Select category
										</option>
										{categories.map((category) => (
											<option key={category.id} value={category.id}>
												{category.name}
											</option>
										))}
									</select>
								</div>

								<div className="field-grid">
									<div className="field">
										<label>Price *</label>
										<input
											type="number"
											step="0.01"
											name="price"
											value={formData.price}
											onChange={handleFormChange}
											required
										/>
									</div>
									<div className="field">
										<label>Stock *</label>
										<input
											type="number"
											name="stock"
											min="0"
											step="1"
											value={formData.stock}
											onChange={handleFormChange}
											onWheel={(e) => e.currentTarget.blur()}
											required
										/>
									</div>
								</div>

								<div className="field">
									<label>Description *</label>
									<textarea
										name="description"
										value={formData.description}
										onChange={handleFormChange}
										rows="3"
										required
									/>
								</div>

								<div className="field">
									<label>Specifications *</label>
									<textarea
										name="specifications"
										value={formData.specifications}
										onChange={handleFormChange}
										rows="3"
										required
									/>
								</div>

								<div className="field">
									<label>Product Image</label>
									<input
										type="file"
										name="image"
										accept="image/*"
										onChange={handleImageChange}
									/>
									{formData.imagePreview && (
										<div className="product-image-preview">
											<img src={formData.imagePreview} alt="Product preview" />
										</div>
									)}
								</div>

								<div className="modal-actions">
									<button
										type="submit"
										className="primary-btn"
										disabled={saving}
									>
										{saving ? 'Saving...' : editingProduct ? 'Save Changes' : 'Add Product'}
									</button>
									<button
										type="button"
										className="secondary-btn"
										onClick={closeModal}
										disabled={saving}
									>
										Cancel
									</button>
								</div>
							</form>
						</div>
					</div>
				)}
			</main>
		</div>
	);
}

export default AdminProducts;
