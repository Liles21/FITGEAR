import React from 'react';
import { Link } from 'react-router-dom';
import '../../sass/styles/ProductCard.scss';

function ProductCard({ product }) {
    const inStock = product.stock > 0;
    const fallbackImage = '/images/product-placeholder.svg';

    let imageUrl = product.image_url || product.image || fallbackImage;

    const description = product.description || '';
    const truncatedDescription =
        description.length > 110 ? `${description.substring(0, 110)}...` : description;

    return (
        <Link to={`/products/${product.id}`} className="product-card">
            <div className="product-image">
                <img
                    src={imageUrl}
                    alt={product.name}
                    onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = '/images/product-placeholder.svg';
                    }}
                />
            </div>

            <div className="product-info">
                <p className="product-category">{product.category?.name || 'Uncategorized'}</p>
                <h3 className="product-name">{product.name}</h3>
                <p className="product-description">{truncatedDescription}</p>
                <div className="product-footer">
                    <span className="product-price">₱{Number(product.price).toFixed(2)}</span>
                    <span className={`product-stock ${inStock ? 'in-stock' : 'out-of-stock'}`}>
                        {inStock ? 'In Stock' : 'Out of Stock'}
                    </span>
                </div>
            </div>
        </Link>
    );
}

export default ProductCard;
