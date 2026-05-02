import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { AuthContext } from '../contexts/AuthContext';
import { CartContext } from '../contexts/CartContext';
import ProductCard from '../components/ProductCard';
import productService from '../services/productService';
import '../../sass/styles/pages/ProductDetail.scss';

const PRODUCT_DETAIL_CACHE_KEY = 'fitgear_product_detail_cache';

const loadCachedProductDetail = (id) => {
    try {
        const cached = localStorage.getItem(PRODUCT_DETAIL_CACHE_KEY);
        if (!cached) return null;
        const parsed = JSON.parse(cached);
        return parsed?.[id] || null;
    } catch (error) {
        return null;
    }
};

function ProductDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { isLoggedIn } = useContext(AuthContext);
    const { addToCart, clearCart } = useContext(CartContext);
    const cachedEntry = loadCachedProductDetail(id);

    const [product, setProduct] = useState(cachedEntry?.product || null);
    const [relatedProducts, setRelatedProducts] = useState(cachedEntry?.relatedProducts || []);
    const [quantity, setQuantity] = useState(1);
    const [pageError, setPageError] = useState(null); // errors loading the page/product
    const [cartError, setCartError] = useState(null); // errors adding to cart
    const [addingToCart, setAddingToCart] = useState(false);
    const [success, setSuccess] = useState(null);

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                const productData = await productService.getProduct(id);
                setProduct(productData);
                setPageError(null);

                // Fetch related products from the same category
                if (productData?.category_id) {
                    try {
                        const related = await productService.getProducts(1, 4, {
                            category_id: productData.category_id,
                        });
                        const filtered = (related.data || []).filter((p) => p.id !== productData.id);
                        setRelatedProducts(filtered);

                        try {
                            const existingCache = JSON.parse(localStorage.getItem(PRODUCT_DETAIL_CACHE_KEY) || '{}');
                            localStorage.setItem(
                                PRODUCT_DETAIL_CACHE_KEY,
                                JSON.stringify({
                                    ...existingCache,
                                    [id]: {
                                        product: productData,
                                        relatedProducts: filtered,
                                    },
                                })
                            );
                        } catch (storageError) {
                            // Ignore storage write failures.
                        }
                    } catch (e) {
                        setRelatedProducts([]);

                        try {
                            const existingCache = JSON.parse(localStorage.getItem(PRODUCT_DETAIL_CACHE_KEY) || '{}');
                            localStorage.setItem(
                                PRODUCT_DETAIL_CACHE_KEY,
                                JSON.stringify({
                                    ...existingCache,
                                    [id]: {
                                        product: productData,
                                        relatedProducts: [],
                                    },
                                })
                            );
                        } catch (storageError) {
                            // Ignore storage write failures.
                        }
                    }
                }
            } catch (err) {
                setPageError('Product not found');
            }
        };

        fetchProduct();
    }, [id]);

    const handleAddToCart = async () => {
        if (!isLoggedIn) {
            setCartError('Please login to add items to your cart');
            return;
        }

        try {
            setAddingToCart(true);
            setCartError(null); // Clear previous cart errors
            setSuccess(null); // Clear previous success
            await addToCart(product.id, quantity);
            setSuccess('Added to cart!');
            setTimeout(() => setSuccess(null), 3000);
        } catch (err) {
            let errorMessage = 'Failed to add to cart';
            if (err.response?.data?.message) {
                errorMessage = typeof err.response.data.message === 'string' ? err.response.data.message : JSON.stringify(err.response.data.message);
            } else if (err.message) {
                errorMessage = typeof err.message === 'string' ? err.message : JSON.stringify(err.message);
            }
            setCartError(errorMessage);
        } finally {
            setAddingToCart(false);
        }
    };

    const handleBuyNow = async () => {
        if (!isLoggedIn) {
            setCartError('Please login to proceed to checkout');
            return;
        }

        try {
            setAddingToCart(true);
            setCartError(null);
            setSuccess(null);

            await clearCart();
            await addToCart(product.id, quantity);
            navigate('/checkout');
        } catch (err) {
            let errorMessage = 'Failed to start checkout';
            if (err.response?.data?.message) {
                errorMessage = typeof err.response.data.message === 'string' ? err.response.data.message : JSON.stringify(err.response.data.message);
            } else if (err.message) {
                errorMessage = typeof err.message === 'string' ? err.message : JSON.stringify(err.message);
            }
            setCartError(errorMessage);
        } finally {
            setAddingToCart(false);
        }
    };

    if (pageError) return <div className="error-message">{pageError}</div>;
    if (!product) {
        return (
            <div className="product-detail-page">
                <button className="back-button" type="button" onClick={() => navigate(-1)}>
                    <ArrowLeft size={18} strokeWidth={2} aria-hidden="true" />
                    <span>Back</span>
                </button>
                <div className="product-detail-placeholder">Loading product...</div>
            </div>
        );
    }

    const inStock = product.stock > 0;
    const fallbackImage = '/images/product-placeholder.svg';
    let imageUrl = product.image_url || product.image || fallbackImage;

    return (
        <div className="product-detail-page">
            <button className="back-button" type="button" onClick={() => navigate(-1)}>
                <ArrowLeft size={18} strokeWidth={2} aria-hidden="true" />
                <span>Back</span>
            </button>

            <div className="product-detail-card">
                <div className="product-detail-container">
                    {/* Product Image */}
                    <div className="product-image-section">
                            <img
                                src={imageUrl}
                                alt={product.name}
                                className="product-image"
                                onError={(e) => {
                                    e.currentTarget.onerror = null;
                                    e.currentTarget.src = '/images/product-placeholder.svg';
                                }}
                            />
                    </div>

                    {/* Product Info */}
                    <div className="product-info-section">
                        {product.category?.name && (
                            <div className="category-pill">{product.category.name}</div>
                        )}

                        <h1 className="product-name">{product.name}</h1>

                        <div className="price-row">
                            <span className="price">₱{Number(product.price).toFixed(2)}</span>
                            <span className={`stock-status ${inStock ? 'in-stock' : 'out-of-stock'}`}>
                                {inStock
                                    ? `In Stock (${product.stock} available)`
                                    : 'Out of Stock'}
                            </span>
                        </div>

                        <div className="section-block">
                            <h2>Description</h2>
                            <p>{product.description}</p>
                        </div>

                        {product.specifications && (
                            <div className="section-block">
                                <h2>Specifications</h2>
                                <p>{product.specifications}</p>
                            </div>
                        )}

                        <div className="purchase-row">
                            <div className="quantity-control">
                                <span className="quantity-label">Quantity:</span>
                                <div className="quantity-box">
                                    <button
                                        type="button"
                                        disabled={quantity <= 1}
                                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                                    >
                                        -
                                    </button>
                                    <span className="quantity-value">{quantity}</span>
                                    <button
                                        type="button"
                                        disabled={!inStock || quantity >= product.stock}
                                        onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                                    >
                                        +
                                    </button>
                                </div>
                            </div>

                            <div className="action-buttons">
                                <button
                                    type="button"
                                    className="btn primary"
                                    onClick={handleAddToCart}
                                    disabled={!inStock || addingToCart}
                                >
                                    {addingToCart ? 'Adding...' : 'Add to Cart'}
                                </button>
                                <button
                                    type="button"
                                    className="btn secondary"
                                    onClick={handleBuyNow}
                                    disabled={!inStock || addingToCart}
                                >
                                    {addingToCart ? 'Starting...' : 'Buy Now'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {(success || cartError) && (
                    <div className="feedback-row">
                        {success && <div className="success-message">{success}</div>}
                        {cartError && <div className="error-message">{cartError}</div>}
                    </div>
                )}

                {relatedProducts.length > 0 && (
                    <div className="related-section">
                        <h2>Related Products</h2>
                        <div className="related-grid">
                            {relatedProducts.map((rp) => (
                                <ProductCard key={rp.id} product={rp} />
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default ProductDetail;

