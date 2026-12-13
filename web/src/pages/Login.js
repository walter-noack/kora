import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline';
import { useAuth } from '../store/auth';
export default function Login() {
    const login = useAuth((s) => s.login);
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPw, setShowPw] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    async function handleSubmit(e) {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await login(email, password);
            navigate('/', { replace: true });
        }
        catch (err) {
            setError(err.message);
        }
        finally {
            setLoading(false);
        }
    }
    return (_jsxs("div", { style: {
            minHeight: '100vh',
            display: 'flex',
            backgroundImage: 'url(/fondo-login.jpeg)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
        }, children: [_jsx("div", { style: {
                    position: 'fixed', inset: 0,
                    background: 'rgba(10,15,30,0.55)',
                    backdropFilter: 'blur(1px)',
                } }), _jsxs("div", { style: {
                    position: 'relative', zIndex: 1,
                    margin: 'auto',
                    background: 'rgba(255,255,255,0.97)',
                    borderRadius: 18,
                    padding: '44px 40px',
                    width: '100%',
                    maxWidth: 380,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 28,
                    boxShadow: '0 24px 64px rgba(0,0,0,0.28)',
                    animation: 'fadeUp 0.4s cubic-bezier(0.16,1,0.3,1) both',
                }, children: [_jsxs("div", { style: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }, children: [_jsx("img", { src: "/logo.png", alt: "Kora", style: { width: 72, height: 72, objectFit: 'contain', borderRadius: 16 } }), _jsx("span", { style: {
                                    fontSize: '1.75rem', fontWeight: 700, letterSpacing: '-0.04em',
                                    background: 'linear-gradient(135deg,#FD5256,#FA8400)',
                                    WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                                    backgroundClip: 'text',
                                }, children: "Kora" })] }), _jsxs("form", { onSubmit: handleSubmit, style: { width: '100%', display: 'flex', flexDirection: 'column', gap: 10 }, children: [_jsx("input", { type: "email", placeholder: "Email", value: email, onChange: (e) => setEmail(e.target.value), required: true, style: inputStyle }), _jsxs("div", { style: { position: 'relative' }, children: [_jsx("input", { type: showPw ? 'text' : 'password', placeholder: "Contrase\u00F1a", value: password, onChange: (e) => setPassword(e.target.value), required: true, style: { ...inputStyle, paddingRight: 40 } }), _jsx("button", { type: "button", onClick: () => setShowPw((v) => !v), style: {
                                            position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
                                            background: 'none', border: 'none', cursor: 'pointer',
                                            color: '#94A3B8', padding: 2, display: 'flex',
                                        }, children: showPw ? _jsx(EyeSlashIcon, { width: 18 }) : _jsx(EyeIcon, { width: 18 }) })] }), error && _jsx("p", { style: { color: '#FD5256', fontSize: '0.84rem', textAlign: 'center', margin: 0 }, children: error }), _jsx("button", { type: "submit", disabled: loading, style: {
                                    marginTop: 4,
                                    background: 'linear-gradient(135deg,#FD5256,#FA8400)',
                                    color: '#fff', border: 'none', padding: 12,
                                    borderRadius: 8, fontSize: '0.9rem', fontWeight: 600,
                                    fontFamily: 'Inter, -apple-system, sans-serif',
                                    cursor: loading ? 'not-allowed' : 'pointer',
                                    opacity: loading ? 0.6 : 1,
                                    transition: 'opacity 0.15s',
                                }, children: loading ? 'Entrando...' : 'Entrar' })] })] })] }));
}
const inputStyle = {
    width: '100%',
    background: '#F8FAFC',
    border: '1px solid #E2E8F0',
    color: '#0F172A',
    padding: '10px 13px',
    borderRadius: 8,
    fontSize: '0.9rem',
    fontFamily: 'Inter, -apple-system, sans-serif',
    outline: 'none',
    boxSizing: 'border-box',
};
