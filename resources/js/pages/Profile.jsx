import React, { useState, useContext, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { User, MapPin, Lock, Save, Plus, Pencil, Trash2 } from 'lucide-react';
import { AuthContext } from '../contexts/AuthContext';
import addressService from '../services/addressService';
import '../../sass/styles/pages/Profile.scss';

function Profile() {
    const navigate = useNavigate();
    const location = useLocation();
    const { isLoggedIn, user, updateProfile, changePassword } = useContext(AuthContext);
    const isAdminMode = location.pathname.startsWith('/admin/profile');

    const [activeTab, setActiveTab] = useState('profile'); // 'profile' | 'addresses' | 'password'
    const [profileForm, setProfileForm] = useState({
        name: '',
        phone: '',
        gender: '',
        dateOfBirth: '',
        address: '', // still sent to backend but not edited directly
    });
    const [addresses, setAddresses] = useState([]);
    const [showAddressModal, setShowAddressModal] = useState(false);
    const [editingAddressId, setEditingAddressId] = useState(null);
    const [addressForm, setAddressForm] = useState({
        fullName: '',
        phone: '',
        region: '',
        province: '',
        city: '',
        barangay: '',
        details: '',
        isDefault: true,
    });
    const [passwordForm, setPasswordForm] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
    });
    const [loading, setLoading] = useState(false);
    const [addressLoading, setAddressLoading] = useState(false);
    const [success, setSuccess] = useState(null);
    const [error, setError] = useState(null);
    const [passwordMessage, setPasswordMessage] = useState(null);

    useEffect(() => {
        if (!isLoggedIn) {
            navigate('/login');
        } else if (user) {
            setProfileForm((prev) => ({
                ...prev,
                name: user.name || '',
                phone: user.phone || '',
                address: user.address || '',
                gender: user.gender || '',
                dateOfBirth: user.date_of_birth || '',
            }));
        }
    }, [isLoggedIn, user]);

    const mapAddressFromApi = (address) => ({
        id: address.id,
        fullName: address.full_name,
        phone: address.phone,
        region: address.region,
        province: address.province,
        city: address.city,
        barangay: address.barangay,
        details: address.details || '',
        isDefault: Boolean(address.is_default),
    });

    const loadAddresses = async () => {
        try {
            setAddressLoading(true);
            const fetchedAddresses = await addressService.getAddresses();
            setAddresses(fetchedAddresses.map(mapAddressFromApi));
        } catch (err) {
            setError(err.response?.data?.message || 'Unable to load addresses');
        } finally {
            setAddressLoading(false);
        }
    };

    useEffect(() => {
        if (!isLoggedIn) {
            return;
        }

        loadAddresses();
    }, [isLoggedIn, user?.id]);

    const handleProfileChange = (e) => {
        const { name, value } = e.target;
        setProfileForm((prev) => ({ ...prev, [name]: value }));
    };

    const handleProfileSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setSuccess(null);

        try {
            setLoading(true);
            await updateProfile(profileForm.name, profileForm.phone, profileForm.address, profileForm.gender, profileForm.dateOfBirth);
            setSuccess('Profile updated successfully!');
            setTimeout(() => setSuccess(null), 3000);
        } catch (err) {
            setError(err.response?.data?.message || 'Error updating profile');
        } finally {
            setLoading(false);
        }
    };

    const handleAddressChange = (e) => {
        const { name, value, type, checked } = e.target;
        setAddressForm((prev) => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value,
        }));
    };

    const openAddressModal = () => {
        setEditingAddressId(null);
        setAddressForm((prev) => ({
            ...prev,
            fullName: profileForm.name || prev.fullName,
            phone: profileForm.phone || prev.phone,
            isDefault: addresses.length === 0,
        }));
        setShowAddressModal(true);
    };

    const openEditAddressModal = (address) => {
        setEditingAddressId(address.id);
        setAddressForm({
            fullName: address.fullName,
            phone: address.phone,
            region: address.region,
            province: address.province,
            city: address.city,
            barangay: address.barangay,
            details: address.details || '',
            isDefault: address.isDefault,
        });
        setShowAddressModal(true);
    };

    const closeAddressModal = () => {
        setShowAddressModal(false);
        setEditingAddressId(null);
        setAddressForm({
            fullName: profileForm.name || '',
            phone: profileForm.phone || '',
            region: '',
            province: '',
            city: '',
            barangay: '',
            details: '',
            isDefault: addresses.length === 0,
        });
    };

    const handleSubmitAddress = async (e) => {
        e.preventDefault();

        try {
            setAddressLoading(true);
            const payload = {
                full_name: addressForm.fullName,
                phone: addressForm.phone,
                region: addressForm.region,
                province: addressForm.province,
                city: addressForm.city,
                barangay: addressForm.barangay,
                details: addressForm.details,
                is_default: addressForm.isDefault,
            };

            if (editingAddressId) {
                await addressService.updateAddress(editingAddressId, payload);
                await loadAddresses();
                closeAddressModal();
                return;
            }

            const createdAddress = await addressService.addAddress(payload);
            const mapped = mapAddressFromApi(createdAddress);

            setAddresses((prev) => {
                if (mapped.isDefault) {
                    return [{ ...mapped }, ...prev.map((item) => ({ ...item, isDefault: false }))];
                }

                return [...prev, mapped];
            });

            closeAddressModal();
        } catch (err) {
            setError(err.response?.data?.message || 'Unable to save address');
        } finally {
            setAddressLoading(false);
        }
    };

    const handleSetDefaultAddress = async (addressId) => {
        try {
            await addressService.setDefaultAddress(addressId);
            setAddresses((prev) =>
                prev.map((address) => ({
                    ...address,
                    isDefault: address.id === addressId,
                }))
            );
        } catch (err) {
            setError(err.response?.data?.message || 'Unable to update default address');
        }
    };

    const handleDeleteAddress = async (addressId) => {
        try {
            await addressService.deleteAddress(addressId);
            await loadAddresses();
        } catch (err) {
            setError(err.response?.data?.message || 'Unable to delete address');
        }
    };

    const handlePasswordChange = (e) => {
        const { name, value } = e.target;
        setPasswordForm((prev) => ({ ...prev, [name]: value }));
    };

    const handlePasswordSubmit = async (e) => {
        e.preventDefault();
        setPasswordMessage(null);
        
        if (passwordForm.newPassword !== passwordForm.confirmPassword) {
            setPasswordMessage('New password and confirm password do not match.');
            return;
        }

        try {
            setLoading(true);
            await changePassword(passwordForm.currentPassword, passwordForm.newPassword, passwordForm.confirmPassword);
            setPasswordMessage('Password changed successfully!');
            setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
            setTimeout(() => setPasswordMessage(null), 3000);
        } catch (err) {
            setPasswordMessage(err.response?.data?.message || 'Error changing password');
        } finally {
            setLoading(false);
        }
    };

    if (!isLoggedIn) return null;

    return (
        <div className="account-page">
            <div className="account-layout">
                <aside className="account-sidebar">
                    <h2 className="account-title">My Account</h2>
                    <button
                        className={`account-tab ${activeTab === 'profile' ? 'active' : ''}`}
                        onClick={() => setActiveTab('profile')}
                    >
                        <User className="tab-icon" size={21} strokeWidth={2.1} aria-hidden="true" />
                        <span>Profile</span>
                    </button>
                    {!isAdminMode && (
                        <button
                            className={`account-tab ${activeTab === 'addresses' ? 'active' : ''}`}
                            onClick={() => setActiveTab('addresses')}
                        >
                            <MapPin className="tab-icon" size={21} strokeWidth={2.1} aria-hidden="true" />
                            <span>Addresses</span>
                        </button>
                    )}
                    <button
                        className={`account-tab ${activeTab === 'password' ? 'active' : ''}`}
                        onClick={() => setActiveTab('password')}
                    >
                        <Lock className="tab-icon" size={21} strokeWidth={2.1} aria-hidden="true" />
                        <span>Change Password</span>
                    </button>
                </aside>

                <main className="account-main">
                    {activeTab === 'profile' && (
                        <section className="account-section">
                            <h1 className="section-title">Profile Information</h1>
                            {success && <div className="success-message">{success}</div>}
                            {error && <div className="error-message">{error}</div>}

                            <form className="profile-form" onSubmit={handleProfileSubmit}>
                                <div className="field">
                                    <label>Full Name *</label>
                                    <input
                                        type="text"
                                        name="name"
                                        value={profileForm.name}
                                        onChange={handleProfileChange}
                                        required
                                    />
                                </div>

                                <div className="field">
                                    <label>Email Address *</label>
                                    <input type="email" value={user?.email || ''} disabled />
                                    <p className="field-help">Email cannot be changed</p>
                                </div>

                                <div className="field">
                                    <label>Phone Number</label>
                                    <input
                                        type="tel"
                                        name="phone"
                                        value={profileForm.phone}
                                        onChange={handleProfileChange}
                                        placeholder="+63 XXX XXX XXXX"
                                    />
                                </div>

                                <div className="field-grid">
                                    <div className="field">
                                        <label>Gender</label>
                                        <select
                                            name="gender"
                                            value={profileForm.gender}
                                            onChange={handleProfileChange}
                                        >
                                            <option value="">Select Gender</option>
                                            <option value="male">Male</option>
                                            <option value="female">Female</option>
                                            <option value="other">Other</option>
                                        </select>
                                    </div>

                                    <div className="field">
                                        <label>Date of Birth</label>
                                        <input
                                            type="date"
                                            name="dateOfBirth"
                                            value={profileForm.dateOfBirth}
                                            onChange={handleProfileChange}
                                        />
                                    </div>
                                </div>

                                <button type="submit" className="primary-btn full-width" disabled={loading}>
                                    {!loading && <Save className="btn-icon" size={18} strokeWidth={2.2} aria-hidden="true" />}
                                    {loading ? 'Saving...' : 'Save Changes'}
                                </button>
                            </form>
                        </section>
                    )}

                    {activeTab === 'addresses' && !isAdminMode && (
                        <section className="account-section addresses-section">
                            <div className="addresses-header">
                                <h1 className="section-title">My Addresses</h1>
                                <button
                                    className="primary-btn"
                                    type="button"
                                    onClick={openAddressModal}
                                >
                                    <Plus size={20} strokeWidth={2.2} aria-hidden="true" />
                                    <span>Add Address</span>
                                </button>
                            </div>

                            {addressLoading ? (
                                <div className="addresses-empty">
                                    <h2>Loading addresses...</h2>
                                </div>
                            ) : addresses.length === 0 ? (
                                <div className="addresses-empty">
                                    <MapPin className="empty-icon" size={72} strokeWidth={1.75} aria-hidden="true" />
                                    <h2>No addresses yet</h2>
                                    <p>Add your first delivery address</p>
                                    <button
                                        className="primary-btn"
                                        type="button"
                                        onClick={openAddressModal}
                                    >
                                        <span>Add Address</span>
                                    </button>
                                </div>
                            ) : (
                                <div className="addresses-list">
                                    {addresses.map((addr) => (
                                        <article
                                            key={addr.id}
                                            className={`address-card ${addr.isDefault ? 'is-default' : ''}`}
                                        >
                                            {addr.isDefault && <span className="default-pill">Default Address</span>}
                                            <div className="address-actions" aria-label="Address actions">
                                                <button
                                                    type="button"
                                                    className="icon-btn edit"
                                                    aria-label="Edit address"
                                                    onClick={() => openEditAddressModal(addr)}
                                                >
                                                    <Pencil size={18} strokeWidth={2.1} aria-hidden="true" />
                                                </button>
                                                <button
                                                    type="button"
                                                    className="icon-btn delete"
                                                    aria-label="Delete address"
                                                    onClick={() => handleDeleteAddress(addr.id)}
                                                >
                                                    <Trash2 size={18} strokeWidth={2.1} aria-hidden="true" />
                                                </button>
                                            </div>

                                            <h3>{addr.fullName}</h3>
                                            <p>{addr.phone}</p>
                                            <p className="address-line">
                                                {addr.city}, {addr.region}
                                            </p>
                                            <p className="address-line">
                                                {addr.province}, {addr.barangay}
                                            </p>
                                            {addr.details && <p>{addr.details}</p>}

                                            {!addr.isDefault && (
                                                <button
                                                    type="button"
                                                    className="set-default-link"
                                                    onClick={() => handleSetDefaultAddress(addr.id)}
                                                >
                                                    Set as Default
                                                </button>
                                            )}
                                        </article>
                                    ))}
                                </div>
                            )}

                            {showAddressModal && (
                                <div className="address-modal-backdrop">
                                    <div className="address-modal">
                                        <div className="modal-header">
                                            <h2>{editingAddressId ? 'Edit Address' : 'Add New Address'}</h2>
                                            <button
                                                type="button"
                                                className="modal-close"
                                                onClick={closeAddressModal}
                                            >
                                                ✕
                                            </button>
                                        </div>

                                        <form onSubmit={handleSubmitAddress} className="address-form">
                                            <div className="field">
                                                <label>Full Name *</label>
                                                <input
                                                    type="text"
                                                    name="fullName"
                                                    value={addressForm.fullName}
                                                    onChange={handleAddressChange}
                                                    required
                                                />
                                            </div>

                                            <div className="field">
                                                <label>Phone Number *</label>
                                                <input
                                                    type="tel"
                                                    name="phone"
                                                    value={addressForm.phone}
                                                    onChange={handleAddressChange}
                                                    placeholder="+63 XXX XXX XXXX"
                                                    required
                                                />
                                            </div>

                                            <div className="field-grid">
                                                <div className="field">
                                                    <label>Region *</label>
                                                    <input
                                                        type="text"
                                                        name="region"
                                                        value={addressForm.region}
                                                        onChange={handleAddressChange}
                                                        placeholder="e.g., NCR, Region III"
                                                        required
                                                    />
                                                </div>

                                                <div className="field">
                                                    <label>Province *</label>
                                                    <input
                                                        type="text"
                                                        name="province"
                                                        value={addressForm.province}
                                                        onChange={handleAddressChange}
                                                        placeholder="e.g., Metro Manila, Bulacan"
                                                        required
                                                    />
                                                </div>
                                            </div>

                                            <div className="field-grid">
                                                <div className="field">
                                                    <label>City *</label>
                                                    <input
                                                        type="text"
                                                        name="city"
                                                        value={addressForm.city}
                                                        onChange={handleAddressChange}
                                                        placeholder="e.g., Quezon City, Makati"
                                                        required
                                                    />
                                                </div>

                                                <div className="field">
                                                    <label>Barangay *</label>
                                                    <input
                                                        type="text"
                                                        name="barangay"
                                                        value={addressForm.barangay}
                                                        onChange={handleAddressChange}
                                                        placeholder="e.g., Brgy. San Antonio"
                                                        required
                                                    />
                                                </div>
                                            </div>

                                            <div className="field">
                                                <label>Address Details (Optional)</label>
                                                <textarea
                                                    name="details"
                                                    value={addressForm.details}
                                                    onChange={handleAddressChange}
                                                    placeholder="House/Unit number, Street name, Building name, Landmarks"
                                                    rows="3"
                                                />
                                            </div>

                                            <label className="checkbox-row">
                                                <input
                                                    type="checkbox"
                                                    name="isDefault"
                                                    checked={addressForm.isDefault}
                                                    onChange={handleAddressChange}
                                                />
                                                <span>Set as default address</span>
                                            </label>

                                            <div className="modal-actions">
                                                <button
                                                    type="button"
                                                    className="secondary-btn"
                                                    onClick={closeAddressModal}
                                                >
                                                    Cancel
                                                </button>
                                                <button type="submit" className="primary-btn" disabled={addressLoading}>
                                                    {addressLoading
                                                        ? editingAddressId
                                                            ? 'Saving...'
                                                            : 'Adding...'
                                                        : editingAddressId
                                                            ? 'Save Changes'
                                                            : 'Add Address'}
                                                </button>
                                            </div>
                                        </form>
                                    </div>
                                </div>
                            )}
                        </section>
                    )}

                    {activeTab === 'password' && (
                        <section className="account-section">
                            <h1 className="section-title">Change Password</h1>
                            {passwordMessage && <div className="info-message">{passwordMessage}</div>}

                            <form className="password-form" onSubmit={handlePasswordSubmit}>
                                <div className="field">
                                    <label>Current Password *</label>
                                    <input
                                        type="password"
                                        name="currentPassword"
                                        value={passwordForm.currentPassword}
                                        onChange={handlePasswordChange}
                                        required
                                    />
                                </div>

                                <div className="field">
                                    <label>New Password *</label>
                                    <input
                                        type="password"
                                        name="newPassword"
                                        value={passwordForm.newPassword}
                                        onChange={handlePasswordChange}
                                        required
                                    />
                                </div>

                                <div className="field">
                                    <label>Confirm New Password *</label>
                                    <input
                                        type="password"
                                        name="confirmPassword"
                                        value={passwordForm.confirmPassword}
                                        onChange={handlePasswordChange}
                                        required
                                    />
                                </div>

                                <button type="submit" className="primary-btn full-width">
                                    <Lock className="btn-icon" size={18} strokeWidth={2.2} aria-hidden="true" />
                                    Update Password
                                </button>
                            </form>
                        </section>
                    )}
                </main>
            </div>
        </div>
    );
}

export default Profile;

