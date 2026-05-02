import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import adminService from '../../services/adminService';
import '../../../sass/styles/pages/Admin/AdminCategories.scss';

const ADMIN_CATEGORIES_CACHE_KEY = 'fitgear_admin_categories_cache';

const loadCachedCategories = () => {
    try {
        const cached = localStorage.getItem(ADMIN_CATEGORIES_CACHE_KEY);
        return cached ? JSON.parse(cached) : null;
    } catch (error) {
        return null;
    }
};

function AdminCategories() {
    const navigate = useNavigate();
    const { isLoggedIn, user } = useContext(AuthContext);
    const cachedData = loadCachedCategories();
    const [categories, setCategories] = useState(cachedData?.categories || []);
    const [showForm, setShowForm] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        slug: '',
        description: '',
    });

    useEffect(() => {
        if (!isLoggedIn || user?.role !== 'admin') {
            navigate('/');
            return;
        }

        fetchCategories();
    }, [isLoggedIn, user, navigate]);

    const fetchCategories = async () => {
        try {
            const data = await adminService.getAdminCategories(1, 100);
            const categoriesData = data.data || [];
            setCategories(categoriesData);

            try {
                localStorage.setItem(
                    ADMIN_CATEGORIES_CACHE_KEY,
                    JSON.stringify({
                        categories: categoriesData,
                    })
                );
            } catch (storageError) {
                // Ignore storage write failures.
            }
        } catch (error) {
            console.error('Error fetching categories:', error);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleEditCategory = (category) => {
        setEditingCategory(category);
        setFormData({
            name: category.name,
            slug: category.slug,
            description: category.description,
        });
        setShowForm(true);
    };

    const handleDeleteCategory = async (id) => {
        if (window.confirm('Are you sure you want to delete this category?')) {
            try {
                await adminService.deleteCategory(id);
                fetchCategories();
            } catch (error) {
                alert('Error deleting category');
            }
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingCategory) {
                await adminService.updateCategory(editingCategory.id, formData);
            } else {
                await adminService.createCategory(formData);
            }
            setShowForm(false);
            setEditingCategory(null);
            setFormData({ name: '', slug: '', description: '' });
            fetchCategories();
        } catch (error) {
            alert('Error saving category');
        }
    };

    if (!isLoggedIn || user?.role !== 'admin') return null;

    return (
        <div className="admin-categories-page">
            <h1>Manage Categories</h1>

            <button onClick={() => setShowForm(!showForm)} className="add-btn">
                {showForm ? 'Cancel' : 'Add New Category'}
            </button>

            {showForm && (
                <form onSubmit={handleSubmit} className="category-form">
                    <fieldset>
                        <legend>{editingCategory ? 'Edit Category' : 'New Category'}</legend>

                        <div className="form-group">
                            <label>Name</label>
                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleInputChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Slug</label>
                            <input
                                type="text"
                                name="slug"
                                value={formData.slug}
                                onChange={handleInputChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Description</label>
                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleInputChange}
                                rows="3"
                            />
                        </div>

                        <button type="submit" className="submit-btn">
                            {editingCategory ? 'Update Category' : 'Create Category'}
                        </button>
                    </fieldset>
                </form>
            )}

            <table className="categories-table">
                <thead>
                    <tr>
                        <th>Name</th>
                        <th>Slug</th>
                        <th>Description</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {categories.map((category) => (
                        <tr key={category.id}>
                            <td>{category.name}</td>
                            <td>{category.slug}</td>
                            <td>{category.description?.substring(0, 50)}...</td>
                            <td>
                                <button
                                    onClick={() => handleEditCategory(category)}
                                    className="edit-btn"
                                >
                                    Edit
                                </button>
                                <button
                                    onClick={() => handleDeleteCategory(category.id)}
                                    className="delete-btn"
                                >
                                    Delete
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

export default AdminCategories;

