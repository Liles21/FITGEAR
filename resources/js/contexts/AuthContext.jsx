import React, { createContext, useState, useEffect } from 'react';
import authService from '../services/authService';

export const AuthContext = createContext();

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Check if user is already logged in
        const storedUser = authService.getUser();
        if (storedUser) {
            setUser(storedUser);
            setIsLoggedIn(true);
        }
        setLoading(false);
    }, []);

    const login = async (email, password) => {
        const response = await authService.login(email, password);
        setUser(response.user);
        setIsLoggedIn(true);
        return response;
    };

    const register = async (name, email, password, passwordConfirmation, phone = null, address = null) => {
        const response = await authService.register(name, email, password, passwordConfirmation, phone, address);
        setUser(response.user);
        setIsLoggedIn(true);
        return response;
    };

    const logout = async () => {
        await authService.logout();
        setUser(null);
        setIsLoggedIn(false);
    };

    const updateProfile = async (name, phone, address, gender, dateOfBirth) => {
        const updatedUser = await authService.updateProfile(name, phone, address, gender, dateOfBirth);
        setUser(updatedUser);
        return updatedUser;
    };

    const changePassword = async (currentPassword, newPassword, newPasswordConfirmation) => {
        return await authService.changePassword(currentPassword, newPassword, newPasswordConfirmation);
    };

    return (
        <AuthContext.Provider value={{ user, isLoggedIn, loading, login, register, logout, updateProfile, changePassword }}>
            {children}
        </AuthContext.Provider>
    );
}
