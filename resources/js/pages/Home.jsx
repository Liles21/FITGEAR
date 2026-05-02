import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Dumbbell, Bike, Activity, Trophy, Truck, BadgeDollarSign, ShieldCheck } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import productService from '../services/productService';
import '../../sass/styles/pages/Home.scss';

const HOME_CACHE_KEY = 'fitgear_home_cache';

const loadCachedHome = () => {
    try {
        const cached = localStorage.getItem(HOME_CACHE_KEY);
        return cached ? JSON.parse(cached) : null;
    } catch (error) {
        return null;
    }
};

function Home() {
    const cachedData = loadCachedHome();
    const [products, setProducts] = useState(cachedData?.products || []);
    const [categories, setCategories] = useState(cachedData?.categories || []);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [productsData, categoriesData] = await Promise.all([
                    productService.getProducts(1, 8),
                    productService.getCategories(),
                ]);
                setProducts(productsData.data);
                setCategories(categoriesData);

                try {
                    localStorage.setItem(
                        HOME_CACHE_KEY,
                        JSON.stringify({
                            products: productsData.data,
                            categories: categoriesData,
                        })
                    );
                } catch (storageError) {
                    // Ignore storage write failures.
                }
            } catch (err) {
                setError(err.message);
            }
        };

        fetchData();
    }, []);

    const getCategoryMeta = (category) => {
        if (!category) return {};

        switch (category.slug) {
            case 'strength-equipment':
                return {
                    icon: <Dumbbell size={48} strokeWidth={2.2} aria-hidden="true" />,
                    title: 'Strength Equipment',
                    description: 'Build muscle and increase strength with premium weights and machines.',
                };
            case 'cardio-equipment':
                return {
                    icon: <Bike size={48} strokeWidth={2.2} aria-hidden="true" />,
                    title: 'Cardio Equipment',
                    description: 'Improve heart health and endurance with professional cardio gear.',
                };
            case 'fitness-accessories':
                return {
                    icon: <Activity size={48} strokeWidth={2.2} aria-hidden="true" />,
                    title: 'Fitness Accessories',
                    description: 'Complete your workout with essential accessories and tools.',
                };
            default:
                return {
                    icon: <Dumbbell size={48} strokeWidth={2.2} aria-hidden="true" />,
                    title: category.name,
                    description: category.description || 'Shop high-quality fitness equipment.',
                };
        }
    };

    return (
        <div className="home-page">
            {/* Hero Section */}
            <section className="hero">
                <div className="hero-overlay">
                    <div className="hero-content">
                        <p className="hero-kicker">Premium Gym Equipment</p>
                        <h1>
                            Transform Your Fitness
                            <br />
                            Journey
                        </h1>
                        <p className="hero-subtitle">
                            Premium gym equipment for home and commercial use. Build your perfect fitness space.
                        </p>
                        <div className="hero-actions">
                            <Link to="/products" className="hero-btn-primary">
                                <span>Shop Now</span>
                                <span className="hero-btn-arrow">→</span>
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* Featured Categories */}
            <section className="featured-categories">
                <h2>Shop by Category</h2>
                <div className="categories-grid">
                    {categories.slice(0, 3).map((category) => {
                        const meta = getCategoryMeta(category);
                        return (
                            <Link
                                key={category.id}
                                to={`/products?category=${category.id}`}
                                className="category-card"
                            >
                                <div className="category-icon">{meta.icon}</div>
                                <h3>{meta.title}</h3>
                                <p>{meta.description}</p>
                            </Link>
                        );
                    })}
                </div>
            </section>

            {/* Featured Products */}
            <section className="featured-products">
                <div className="section-header">
                    <h2>Featured Products</h2>
                    <Link to="/products" className="section-link">
                        View All <span>→</span>
                    </Link>
                </div>

                {error && <p className="error">{error}</p>}

                <div className="products-grid">
                    {products.slice(0, 6).map((product) => (
                        <ProductCard key={product.id} product={product} />
                    ))}
                </div>
            </section>

            {/* Benefits Section */}
            <section className="benefits">
                <h2>Why Choose FitGear?</h2>
                <div className="benefits-grid">
                    <div className="benefit-card">
                        <div className="benefit-icon"><Trophy size={30} strokeWidth={2.2} aria-hidden="true" /></div>
                        <h3>Premium Quality</h3>
                        <p>Professional-grade equipment built to last.</p>
                    </div>
                    <div className="benefit-card">
                        <div className="benefit-icon"><Truck size={30} strokeWidth={2.2} aria-hidden="true" /></div>
                        <h3>Fast Shipping</h3>
                        <p>Quick delivery straight to your doorstep.</p>
                    </div>
                    <div className="benefit-card">
                        <div className="benefit-icon"><BadgeDollarSign size={30} strokeWidth={2.2} aria-hidden="true" /></div>
                        <h3>Best Prices</h3>
                        <p>Competitive pricing on all products.</p>
                    </div>
                    <div className="benefit-card">
                        <div className="benefit-icon"><ShieldCheck size={30} strokeWidth={2.2} aria-hidden="true" /></div>
                        <h3>Warranty</h3>
                        <p>All products backed by warranty.</p>
                    </div>
                </div>
            </section>
        </div>
    );
}

export default Home;

