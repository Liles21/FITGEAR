import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import productService from '../services/productService';
import '../../sass/styles/pages/Products.scss';

const PRODUCTS_CACHE_KEY = 'fitgear_products_cache';
const PRODUCTS_LAST_CACHE_KEY = '__last__';

const loadCachedProducts = () => {
	try {
		const cached = localStorage.getItem(PRODUCTS_CACHE_KEY);
		return cached ? JSON.parse(cached) : null;
	} catch (error) {
		return null;
	}
};

function Products() {
	const [searchParams] = useSearchParams();
	const [filters, setFilters] = useState({
		search: searchParams.get('search') || '',
		category_id: searchParams.get('category') || '',
		min_price: searchParams.get('min_price') || '',
		max_price: searchParams.get('max_price') || '',
		in_stock: searchParams.get('in_stock') || '',
	});

	const [currentPage, setCurrentPage] = useState(1);
	const cacheKey = JSON.stringify({ filters, currentPage });
	const cachedProducts = loadCachedProducts();
	const cachedEntry = cachedProducts?.[cacheKey] || cachedProducts?.[PRODUCTS_LAST_CACHE_KEY] || null;
	const [products, setProducts] = useState(cachedEntry?.products || []);
	const [categories, setCategories] = useState(cachedEntry?.categories || []);
	const [pagination, setPagination] = useState(
		cachedEntry?.pagination || { total: 0, current_page: 1, last_page: 1 }
	);
	const [hasFetched, setHasFetched] = useState(Boolean(cachedEntry));


	useEffect(() => {
		const fetchData = async () => {
			try {
				const params = {
					...filters,
					page: currentPage,
				};

				Object.keys(params).forEach((key) => {
					if (params[key] === '' || params[key] === null) {
						delete params[key];
					}
				});

				const [categoriesData, productsData] = await Promise.all([
					productService.getCategories(),
					productService.getProducts(currentPage, 12, params),
				]);

				setCategories(categoriesData);
				setProducts(productsData.data);
				setPagination({
					current_page: productsData.current_page,
					last_page: productsData.last_page,
					total: productsData.total,
				});
				setHasFetched(true);

				try {
					const existingCache = loadCachedProducts() || {};
					const payload = {
						products: productsData.data,
						categories: categoriesData,
						pagination: {
							current_page: productsData.current_page,
							last_page: productsData.last_page,
							total: productsData.total,
						},
					};
					localStorage.setItem(
						PRODUCTS_CACHE_KEY,
						JSON.stringify({
							...existingCache,
							[cacheKey]: payload,
							[PRODUCTS_LAST_CACHE_KEY]: payload,
						})
					);
				} catch (storageError) {
					// Ignore storage write failures.
				}
			} catch (error) {
				console.error('Error fetching products:', error);
				setHasFetched(true);
			}
		};

		fetchData();
	}, [filters, currentPage]);

	const handleFilterChange = (e) => {
		const { name, value } = e.target;
		setFilters((prev) => ({ ...prev, [name]: value }));
		setCurrentPage(1);
	};

	const handlePriceChange = (e) => {
		const { name, value } = e.target;
		const numericValue = value.replace(/[^0-9]/g, '');
		setFilters((prev) => ({ ...prev, [name]: numericValue }));
		setCurrentPage(1);
	};

	const handleCategoryChange = (value) => {
		setFilters((prev) => ({ ...prev, category_id: value }));
		setCurrentPage(1);
	};

	const handleResetFilters = () => {
		setFilters({
			search: '',
			category_id: '',
			min_price: '',
			max_price: '',
			in_stock: '',
		});
		setCurrentPage(1);
	};

	return (
		<div className="products-page">
			<h1 className="products-title">Shop All Products</h1>
			<div className="products-container">
				{/* Sidebar Filters */}
				<aside className="sidebar">
					{/* Search */}
					<section className="filter-section">
						<h3 className="filter-title">Search</h3>
						<form onSubmit={(e) => e.preventDefault()} className="search-form">
							<div className="search-input-wrapper">
								<Search className="search-icon" size={16} strokeWidth={2} aria-hidden="true" />
								<input
									type="text"
									name="search"
									placeholder="Search products..."
									value={filters.search}
									onChange={handleFilterChange}
									className="filter-input"
								/>
							</div>
							<button type="submit" className="filter-btn">Search</button>
						</form>
					</section>

					{/* Category Filter */}
					<section className="filter-section">
						<h3 className="filter-title">Category</h3>
						<div className="category-options">
							<label className={`category-option ${!filters.category_id ? 'active' : ''}`}>
								<input
									type="radio"
									name="category_id"
									value=""
									checked={!filters.category_id}
									onChange={() => handleCategoryChange('')}
								/>
								<span className="category-dot" />
								<span className="category-label">All Categories</span>
							</label>
							{categories.map((cat) => (
								<label
									key={cat.id}
									className={`category-option ${
										String(filters.category_id) === String(cat.id) ? 'active' : ''
									}`}
								>
									<input
										type="radio"
										name="category_id"
										value={cat.id}
										checked={String(filters.category_id) === String(cat.id)}
										onChange={(e) => handleCategoryChange(e.target.value)}
									/>
									<span className="category-dot" />
									<span className="category-label">{cat.name}</span>
								</label>
							))}
						</div>
					</section>

					{/* Price Filter */}
					<section className="filter-section">
						<h3 className="filter-title">Price Range</h3>
						<div className="price-range">
							<input
								type="number"
								name="min_price"
								min="0"
								value={filters.min_price}
								onChange={handlePriceChange}
								placeholder="0"
								className="filter-input"
							/>
							<span className="price-separator">-</span>
							<input
								type="number"
								name="max_price"
								min="0"
								value={filters.max_price}
								onChange={handlePriceChange}
								placeholder="2000"
								className="filter-input"
							/>
						</div>
					</section>

					{/* In Stock Filter */}
					<section className="filter-section">
						<h3 className="filter-title">Availability</h3>
						<label className="availability-option">
							<input
								type="checkbox"
								name="in_stock"
								checked={filters.in_stock === '1'}
								onChange={(e) =>
									setFilters((prev) => ({
										...prev,
										in_stock: e.target.checked ? '1' : '',
									}))
								}
							/>
							<span>In Stock Only</span>
						</label>
					</section>

					<button type="button" className="reset-btn" onClick={handleResetFilters}>
						Reset Filters
					</button>
				</aside>

				{/* Products Grid */}
				<main className="products-main">
					<p className="products-count">{pagination.total} products found</p>
					{hasFetched && products.length === 0 ? (
						<div className="no-products">
							<p className="no-products-message">No products found matching your criteria.</p>
							<span
								className="no-products-reset"
								role="button"
								tabIndex={0}
								onClick={handleResetFilters}
								onKeyDown={(e) => {
									if (e.key === 'Enter' || e.key === ' ') {
										e.preventDefault();
										handleResetFilters();
									}
								}}
							>
								Reset filters
							</span>
						</div>
					) : (
						<div className="products-grid">
							{products.map((product) => (
								<ProductCard key={product.id} product={product} />
							))}
						</div>
					)}

					{pagination.last_page > 1 && (
						<div className="pagination">
							<button
								disabled={currentPage === 1}
								onClick={() => setCurrentPage((p) => p - 1)}
								className="pagination-btn"
							>
								Previous
							</button>
							<span className="page-info">
								Page {pagination.current_page} of {pagination.last_page}
							</span>
							<button
								disabled={currentPage === pagination.last_page}
								onClick={() => setCurrentPage((p) => p + 1)}
								className="pagination-btn"
							>
								Next
							</button>
						</div>
					)}
				</main>
			</div>
		</div>
	);
}

export default Products;

