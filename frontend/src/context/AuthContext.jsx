import React, { createContext, useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

// ── Local user store (no backend needed) ──────────────────────
const USERS_KEY = 'outbreak_sentinel_users';
const TOKEN_KEY = 'outbreak_sentinel_token';
const USER_KEY = 'outbreak_sentinel_user';

function getUsers() {
    try { return JSON.parse(localStorage.getItem(USERS_KEY)) || []; }
    catch { return []; }
}
function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

// Pre-seed a demo account so login always works out of the box
function ensureDemo() {
    const users = getUsers();
    if (!users.find(u => u.email === 'admin@sentinel.com')) {
        users.push({ email: 'admin@sentinel.com', password: 'admin123', name: 'Admin User', hospitalName: 'Demo Hospital' });
        saveUsers(users);
    }
}
ensureDemo();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Restore session from localStorage on mount
    useEffect(() => {
        const savedUser = localStorage.getItem(USER_KEY);
        if (savedUser) {
            try { setUser(JSON.parse(savedUser)); }
            catch { localStorage.removeItem(USER_KEY); }
        }
        setLoading(false);
    }, []);

    const login = async (email, password) => {
        const users = getUsers();
        const found = users.find(
            u => u.email.toLowerCase() === email.toLowerCase() && u.password === password
        );
        if (found) {
            const sessionUser = { email: found.email, name: found.name, hospitalName: found.hospitalName };
            setUser(sessionUser);
            localStorage.setItem(USER_KEY, JSON.stringify(sessionUser));
            localStorage.setItem(TOKEN_KEY, btoa(`${email}:${Date.now()}`));
            return true;
        }
        return false;
    };

    const registerHospital = async (data) => {
        // RegisterPage uses: admin_email, admin_password, admin_name, name (hospital)
        const email = data.admin_email || data.email || '';
        const password = data.admin_password || data.password || '';
        const name = data.admin_name || data.name || 'User';
        const hospital = data.name || data.hospitalName || 'My Hospital';

        const users = getUsers();
        if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
            throw new Error('An account with this email already exists.');
        }
        const newUser = { email, password, name, hospitalName: hospital };
        users.push(newUser);
        saveUsers(users);
        // Auto-login after register
        await login(email, password);
        return true;
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem(USER_KEY);
        localStorage.removeItem(TOKEN_KEY);
    };

    return (
        <AuthContext.Provider value={{
            user, login, logout, registerHospital,
            loading, isAuthenticated: !!user,
            token: localStorage.getItem(TOKEN_KEY),
        }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};
