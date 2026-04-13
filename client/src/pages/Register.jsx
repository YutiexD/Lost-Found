"use client";

import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";
import { Eye, EyeOff } from "lucide-react";
import { HiUserAdd, HiUser, HiMail, HiLockClosed, HiArrowRight } from 'react-icons/hi';
import { GlowingEffect } from '../components/ui/glowing-effect';

// Styled Components extracted from original Login/Register Pages
const fullWidthBtnStyle = {
    width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
};

const dividerStyle = {
    height: 1,
    background: 'linear-gradient(90deg, transparent, rgba(16,185,129,0.15), transparent)',
    margin: '28px 0',
};

const linkStyle = {
    color: '#a5b4fc', textDecoration: 'none', fontWeight: 700, transition: 'color 0.2s',
};

const inputIconStyle = {
    position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)',
    color: '#475569', fontSize: 16,
};

const Pupil = ({
    size = 12,
    maxDistance = 5,
    pupilColor = "black",
    forceLookX,
    forceLookY,
    mouseX = 0,
    mouseY = 0
}) => {
    const pupilRef = useRef(null);

    const calculatePupilPosition = () => {
        if (!pupilRef.current) return { x: 0, y: 0 };
        if (forceLookX !== undefined && forceLookY !== undefined) {
            return { x: forceLookX, y: forceLookY };
        }

        const pupil = pupilRef.current.getBoundingClientRect();
        const pupilCenterX = pupil.left + pupil.width / 2;
        const pupilCenterY = pupil.top + pupil.height / 2;

        const deltaX = mouseX - pupilCenterX;
        const deltaY = mouseY - pupilCenterY;
        const distance = Math.min(Math.sqrt(deltaX ** 2 + deltaY ** 2), maxDistance);

        const angle = Math.atan2(deltaY, deltaX);
        const x = Math.cos(angle) * distance;
        const y = Math.sin(angle) * distance;

        return { x, y };
    };

    const pupilPosition = calculatePupilPosition();

    return (
        <div
            ref={pupilRef}
            className="rounded-full"
            style={{
                width: `${size}px`,
                height: `${size}px`,
                backgroundColor: pupilColor,
                transform: `translate(${pupilPosition.x}px, ${pupilPosition.y}px)`,
                transition: 'transform 0.1s ease-out',
            }}
        />
    );
};

const EyeBall = ({
    size = 48,
    pupilSize = 16,
    maxDistance = 10,
    eyeColor = "white",
    pupilColor = "black",
    isBlinking = false,
    forceLookX,
    forceLookY,
    mouseX = 0,
    mouseY = 0
}) => {
    const eyeRef = useRef(null);

    const calculatePupilPosition = () => {
        if (!eyeRef.current) return { x: 0, y: 0 };
        if (forceLookX !== undefined && forceLookY !== undefined) {
            return { x: forceLookX, y: forceLookY };
        }

        const eye = eyeRef.current.getBoundingClientRect();
        const eyeCenterX = eye.left + eye.width / 2;
        const eyeCenterY = eye.top + eye.height / 2;

        const deltaX = mouseX - eyeCenterX;
        const deltaY = mouseY - eyeCenterY;
        const distance = Math.min(Math.sqrt(deltaX ** 2 + deltaY ** 2), maxDistance);

        const angle = Math.atan2(deltaY, deltaX);
        const x = Math.cos(angle) * distance;
        const y = Math.sin(angle) * distance;

        return { x, y };
    };

    const pupilPosition = calculatePupilPosition();

    return (
        <div
            ref={eyeRef}
            className="rounded-full flex items-center justify-center transition-all duration-150"
            style={{
                width: `${size}px`,
                height: isBlinking ? '2px' : `${size}px`,
                backgroundColor: eyeColor,
                overflow: 'hidden',
            }}
        >
            {!isBlinking && (
                <div
                    className="rounded-full"
                    style={{
                        width: `${pupilSize}px`,
                        height: `${pupilSize}px`,
                        backgroundColor: pupilColor,
                        transform: `translate(${pupilPosition.x}px, ${pupilPosition.y}px)`,
                        transition: 'transform 0.1s ease-out',
                    }}
                />
            )}
        </div>
    );
};

export default function Register() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [walletAddress, setWalletAddress] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    const { register } = useAuth();
    const navigate = useNavigate();

    // Animation states
    const [mouseX, setMouseX] = useState(0);
    const [mouseY, setMouseY] = useState(0);
    const [isPurpleBlinking, setIsPurpleBlinking] = useState(false);
    const [isBlackBlinking, setIsBlackBlinking] = useState(false);
    const [isTyping, setIsTyping] = useState(false);
    const [isLookingAtEachOther, setIsLookingAtEachOther] = useState(false);
    const [isPurplePeeking, setIsPurplePeeking] = useState(false);

    const purpleRef = useRef(null);
    const blackRef = useRef(null);
    const yellowRef = useRef(null);
    const orangeRef = useRef(null);

    useEffect(() => {
        let ticking = false;
        const handleMouseMove = (e) => {
            if (!ticking) {
                window.requestAnimationFrame(() => {
                    setMouseX(e.clientX);
                    setMouseY(e.clientY);
                    ticking = false;
                });
                ticking = true;
            }
        };
        window.addEventListener("mousemove", handleMouseMove);
        return () => window.removeEventListener("mousemove", handleMouseMove);
    }, []);

    // Blinking effect for purple character
    useEffect(() => {
        const getRandomBlinkInterval = () => Math.random() * 4000 + 3000;
        const scheduleBlink = () => {
            const blinkTimeout = setTimeout(() => {
                setIsPurpleBlinking(true);
                setTimeout(() => {
                    setIsPurpleBlinking(false);
                    scheduleBlink();
                }, 150);
            }, getRandomBlinkInterval());
            return blinkTimeout;
        };
        const timeout = scheduleBlink();
        return () => clearTimeout(timeout);
    }, []);

    // Blinking effect for black character
    useEffect(() => {
        const getRandomBlinkInterval = () => Math.random() * 4000 + 3000;
        const scheduleBlink = () => {
            const blinkTimeout = setTimeout(() => {
                setIsBlackBlinking(true);
                setTimeout(() => {
                    setIsBlackBlinking(false);
                    scheduleBlink();
                }, 150);
            }, getRandomBlinkInterval());
            return blinkTimeout;
        };
        const timeout = scheduleBlink();
        return () => clearTimeout(timeout);
    }, []);

    // Looking at each other animation when typing starts
    useEffect(() => {
        if (isTyping) {
            setIsLookingAtEachOther(true);
            const timer = setTimeout(() => {
                setIsLookingAtEachOther(false);
            }, 800);
            return () => clearTimeout(timer);
        } else {
            setIsLookingAtEachOther(false);
        }
    }, [isTyping]);

    // Purple sneaky peeking animation when typing password and it's hidden
    useEffect(() => {
        if (password.length > 0 && !showPassword) {
            const schedulePeek = () => {
                const peekInterval = setTimeout(() => {
                    setIsPurplePeeking(true);
                    setTimeout(() => {
                        setIsPurplePeeking(false);
                    }, 800);
                }, Math.random() * 3000 + 2000);
                return peekInterval;
            };
            const firstPeek = schedulePeek();
            return () => clearTimeout(firstPeek);
        } else {
            setIsPurplePeeking(false);
        }
    }, [password, showPassword, isPurplePeeking]);

    const calculatePosition = (ref) => {
        if (!ref.current) return { faceX: 0, faceY: 0, bodySkew: 0 };
        const rect = ref.current.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 3;

        const deltaX = mouseX - centerX;
        const deltaY = mouseY - centerY;

        const faceX = Math.max(-15, Math.min(15, deltaX / 20));
        const faceY = Math.max(-10, Math.min(10, deltaY / 30));
        const bodySkew = Math.max(-6, Math.min(6, -deltaX / 120));

        return { faceX, faceY, bodySkew };
    };

    const purplePos = calculatePosition(purpleRef);
    const blackPos = calculatePosition(blackRef);
    const yellowPos = calculatePosition(yellowRef);
    const orangePos = calculatePosition(orangeRef);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await register(name, email, password, walletAddress);
            toast.success('Account created successfully!');
            navigate('/dashboard');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex items-center justify-center w-full p-4" style={{ marginTop: '-32px', marginBottom: '-32px', minHeight: 'calc(100vh - 72px)' }}>
            <div className="animate-fade-in-up w-full max-w-6xl relative z-10 mx-auto" style={{
                borderRadius: 24, border: '1px solid rgba(255,255,255,0.08)', padding: 10,
            }}>
                <GlowingEffect spread={40} glow={true} disabled={false} proximity={64} inactiveZone={0.01} borderWidth={3} />
                <div className="w-full h-full min-h-[600px] lg:min-h-[750px] grid lg:grid-cols-2 rounded-2xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.5)] bg-[#06060e] relative z-20">
                    {/* Left Content Section - Animations */}
                    <div className="relative hidden lg:flex flex-col justify-between bg-gradient-to-br from-[#10b981]/20 via-[#06b6d4]/10 to-transparent p-12 text-white border-r border-white/5 overflow-hidden">
                        <div className="relative z-20" />

                        <div className="relative z-20 flex items-end justify-center h-[500px]">
                            {/* Cartoon Characters */}
                            <div className="relative" style={{ width: '550px', height: '400px' }}>
                                {/* Purple tall rectangle character - Back layer */}
                                <div
                                    ref={purpleRef}
                                    className="absolute bottom-0 transition-all duration-700 ease-in-out"
                                    style={{
                                        left: '70px',
                                        width: '180px',
                                        height: (isTyping || (password.length > 0 && !showPassword)) ? '440px' : '400px',
                                        backgroundColor: '#6C3FF5',
                                        borderRadius: '10px 10px 0 0',
                                        zIndex: 1,
                                        transform: (password.length > 0 && !showPassword)
                                            ? `skewX(0deg)`
                                            : (isTyping || (password.length > 0 && showPassword))
                                                ? `skewX(${(purplePos.bodySkew || 0) - 12}deg) translateX(40px)`
                                                : `skewX(${purplePos.bodySkew || 0}deg)`,
                                        transformOrigin: 'bottom center',
                                    }}
                                >
                                    <div
                                        className="absolute flex gap-8 transition-all duration-700 ease-in-out"
                                        style={{
                                            left: (password.length > 0 && !showPassword) ? `${20}px` : isLookingAtEachOther ? `${55}px` : `${45 + purplePos.faceX}px`,
                                            top: (password.length > 0 && !showPassword) ? `${35}px` : isLookingAtEachOther ? `${65}px` : `${40 + purplePos.faceY}px`,
                                        }}
                                    >
                                        <EyeBall
                                            mouseX={mouseX} mouseY={mouseY}
                                            size={18} pupilSize={7} maxDistance={5} eyeColor="white" pupilColor="#2D2D2D"
                                            isBlinking={isPurpleBlinking}
                                            forceLookX={(password.length > 0 && !showPassword) ? (isPurplePeeking ? 4 : -4) : isLookingAtEachOther ? 3 : undefined}
                                            forceLookY={(password.length > 0 && !showPassword) ? (isPurplePeeking ? 5 : -4) : isLookingAtEachOther ? 4 : undefined}
                                        />
                                        <EyeBall
                                            mouseX={mouseX} mouseY={mouseY}
                                            size={18} pupilSize={7} maxDistance={5} eyeColor="white" pupilColor="#2D2D2D"
                                            isBlinking={isPurpleBlinking}
                                            forceLookX={(password.length > 0 && !showPassword) ? (isPurplePeeking ? 4 : -4) : isLookingAtEachOther ? 3 : undefined}
                                            forceLookY={(password.length > 0 && !showPassword) ? (isPurplePeeking ? 5 : -4) : isLookingAtEachOther ? 4 : undefined}
                                        />
                                    </div>
                                </div>

                                {/* Black tall rectangle character - Middle layer */}
                                <div
                                    ref={blackRef}
                                    className="absolute bottom-0 transition-all duration-700 ease-in-out"
                                    style={{
                                        left: '240px',
                                        width: '120px',
                                        height: '310px',
                                        backgroundColor: '#1E1E2A',
                                        borderRadius: '8px 8px 0 0',
                                        zIndex: 2,
                                        transform: (password.length > 0 && !showPassword)
                                            ? `skewX(0deg)`
                                            : isLookingAtEachOther
                                                ? `skewX(${(blackPos.bodySkew || 0) * 1.5 + 10}deg) translateX(20px)`
                                                : (isTyping || (password.length > 0 && showPassword))
                                                    ? `skewX(${(blackPos.bodySkew || 0) * 1.5}deg)`
                                                    : `skewX(${blackPos.bodySkew || 0}deg)`,
                                        transformOrigin: 'bottom center',
                                    }}
                                >
                                    <div
                                        className="absolute flex gap-6 transition-all duration-700 ease-in-out"
                                        style={{
                                            left: (password.length > 0 && !showPassword) ? `${10}px` : isLookingAtEachOther ? `${32}px` : `${26 + blackPos.faceX}px`,
                                            top: (password.length > 0 && !showPassword) ? `${28}px` : isLookingAtEachOther ? `${12}px` : `${32 + blackPos.faceY}px`,
                                        }}
                                    >
                                        <EyeBall
                                            mouseX={mouseX} mouseY={mouseY}
                                            size={16} pupilSize={6} maxDistance={4} eyeColor="white" pupilColor="#2D2D2D"
                                            isBlinking={isBlackBlinking}
                                            forceLookX={(password.length > 0 && !showPassword) ? -4 : isLookingAtEachOther ? 0 : undefined}
                                            forceLookY={(password.length > 0 && !showPassword) ? -4 : isLookingAtEachOther ? -4 : undefined}
                                        />
                                        <EyeBall
                                            mouseX={mouseX} mouseY={mouseY}
                                            size={16} pupilSize={6} maxDistance={4} eyeColor="white" pupilColor="#2D2D2D"
                                            isBlinking={isBlackBlinking}
                                            forceLookX={(password.length > 0 && showPassword) ? -4 : isLookingAtEachOther ? 0 : undefined}
                                            forceLookY={(password.length > 0 && showPassword) ? -4 : isLookingAtEachOther ? -4 : undefined}
                                        />
                                    </div>
                                </div>

                                {/* Orange semi-circle character - Front left */}
                                <div
                                    ref={orangeRef}
                                    className="absolute bottom-0 transition-all duration-700 ease-in-out"
                                    style={{
                                        left: '0px',
                                        width: '240px',
                                        height: '200px',
                                        zIndex: 3,
                                        backgroundColor: '#FF9B6B',
                                        borderRadius: '120px 120px 0 0',
                                        transform: (password.length > 0 && !showPassword) ? `skewX(0deg)` : `skewX(${orangePos.bodySkew || 0}deg)`,
                                        transformOrigin: 'bottom center',
                                    }}
                                >
                                    <div
                                        className="absolute flex gap-8 transition-all duration-200 ease-out"
                                        style={{
                                            left: (password.length > 0 && !showPassword) ? `${50}px` : `${82 + (orangePos.faceX || 0)}px`,
                                            top: (password.length > 0 && !showPassword) ? `${85}px` : `${90 + (orangePos.faceY || 0)}px`,
                                        }}
                                    >
                                        <Pupil size={12} maxDistance={5} pupilColor="#2D2D2D" mouseX={mouseX} mouseY={mouseY} forceLookX={(password.length > 0 && !showPassword) ? -5 : undefined} forceLookY={(password.length > 0 && !showPassword) ? -4 : undefined} />
                                        <Pupil size={12} maxDistance={5} pupilColor="#2D2D2D" mouseX={mouseX} mouseY={mouseY} forceLookX={(password.length > 0 && !showPassword) ? -5 : undefined} forceLookY={(password.length > 0 && !showPassword) ? -4 : undefined} />
                                    </div>
                                </div>

                                {/* Yellow tall rectangle character - Front right */}
                                <div
                                    ref={yellowRef}
                                    className="absolute bottom-0 transition-all duration-700 ease-in-out"
                                    style={{
                                        left: '310px',
                                        width: '140px',
                                        height: '230px',
                                        backgroundColor: '#E8D754',
                                        borderRadius: '70px 70px 0 0',
                                        zIndex: 4,
                                        transform: (password.length > 0 && !showPassword) ? `skewX(0deg)` : `skewX(${yellowPos.bodySkew || 0}deg)`,
                                        transformOrigin: 'bottom center',
                                    }}
                                >
                                    <div
                                        className="absolute flex gap-6 transition-all duration-200 ease-out"
                                        style={{
                                            left: (password.length > 0 && !showPassword) ? `${20}px` : `${52 + (yellowPos.faceX || 0)}px`,
                                            top: (password.length > 0 && !showPassword) ? `${35}px` : `${40 + (yellowPos.faceY || 0)}px`,
                                        }}
                                    >
                                        <Pupil size={12} maxDistance={5} pupilColor="#2D2D2D" mouseX={mouseX} mouseY={mouseY} forceLookX={(password.length > 0 && !showPassword) ? -5 : undefined} forceLookY={(password.length > 0 && !showPassword) ? -4 : undefined} />
                                        <Pupil size={12} maxDistance={5} pupilColor="#2D2D2D" mouseX={mouseX} mouseY={mouseY} forceLookX={(password.length > 0 && !showPassword) ? -5 : undefined} forceLookY={(password.length > 0 && !showPassword) ? -4 : undefined} />
                                    </div>
                                    <div
                                        className="absolute w-20 h-[4px] bg-[#2D2D2D] rounded-full transition-all duration-200 ease-out"
                                        style={{
                                            left: (password.length > 0 && !showPassword) ? `${10}px` : `${40 + (yellowPos.faceX || 0)}px`,
                                            top: (password.length > 0 && !showPassword) ? `${88}px` : `${88 + (yellowPos.faceY || 0)}px`,
                                        }}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Decorative elements */}
                        <div className="absolute top-1/4 right-1/4 size-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
                        <div className="absolute bottom-1/4 left-1/4 size-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
                    </div>

                    {/* Right Register Section - Standard Glass Form */}
                    <div className="flex items-center justify-center bg-[#0a0a14] relative z-20 w-full h-full">
                        <div className="animate-fade-in-up w-full h-full" style={{
                            position: 'relative',
                        }}>
                            <div className="glass-card h-full flex flex-col justify-center" style={{
                                padding: '48px 64px',
                                borderLeft: '1px solid rgba(255,255,255,0.08)',
                                borderTopLeftRadius: 0,
                                borderBottomLeftRadius: 0
                            }}>
                                <div style={{ textAlign: 'center', marginBottom: 36 }}>
                                    <div style={{
                                        width: 56, height: 56, borderRadius: 16, margin: '0 auto 20px',
                                        background: 'linear-gradient(135deg, rgba(16,185,129,0.15), rgba(6,182,212,0.1))',
                                        border: '1px solid rgba(16,185,129,0.15)',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    }}>
                                        <HiUserAdd style={{ color: '#10b981', fontSize: 24 }} />
                                    </div>
                                    <h1 style={{
                                        fontSize: 30, fontWeight: 900, color: '#e2e8f0', marginBottom: 8,
                                        letterSpacing: '-0.02em',
                                    }}>Create Account</h1>
                                    <p style={{ color: '#64748b', fontSize: 14 }}>Join the AI-powered lost & found platform</p>
                                </div>

                                <form onSubmit={handleSubmit}>
                                    <div style={{ marginBottom: 16 }}>
                                        <label className="form-label">Full Name</label>
                                        <div style={{ position: 'relative' }}>
                                            <HiUser style={{
                                                position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)',
                                                color: '#475569', fontSize: 16,
                                            }} />
                                            <input type="text" className="form-input" placeholder="John Doe"
                                                value={name} onChange={e => setName(e.target.value)} required
                                                style={{ paddingLeft: 40 }}
                                                onFocus={() => setIsTyping(true)}
                                                onBlur={() => setIsTyping(false)} />
                                        </div>
                                    </div>

                                    <div style={{ marginBottom: 16 }}>
                                        <label className="form-label">Email</label>
                                        <div style={{ position: 'relative' }}>
                                            <HiMail style={{
                                                position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)',
                                                color: '#475569', fontSize: 16,
                                            }} />
                                            <input type="email" className="form-input" placeholder="you@email.com"
                                                value={email} onChange={e => setEmail(e.target.value)} required
                                                style={{ paddingLeft: 40 }}
                                                onFocus={() => setIsTyping(true)}
                                                onBlur={() => setIsTyping(false)} />
                                        </div>
                                    </div>

                                    <div style={{ marginBottom: 16 }}>
                                        <label className="form-label">Password</label>
                                        <div style={{ position: 'relative' }}>
                                            <HiLockClosed style={{
                                                position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)',
                                                color: '#475569', fontSize: 16,
                                            }} />
                                            <input type={showPassword ? "text" : "password"} className="form-input" placeholder="Min 6 characters"
                                                value={password} onChange={e => setPassword(e.target.value)} required minLength={6}
                                                style={{ paddingLeft: 40, paddingRight: 40 }} />
                                            <button
                                                type="button"
                                                onClick={() => setShowPassword(!showPassword)}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                                            >
                                                {showPassword ? (
                                                    <Eye size={18} />
                                                ) : (
                                                    <EyeOff size={18} />
                                                )}
                                            </button>
                                        </div>
                                    </div>

                                    <div style={{ marginBottom: 28 }}>
                                        <label className="form-label">
                                            Wallet Address <span style={{ fontWeight: 400, textTransform: 'none', color: '#475569' }}>(optional)</span>
                                        </label>
                                        <div style={{ position: 'relative' }}>
                                            <span style={{
                                                position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)',
                                                color: '#475569', fontSize: 14,
                                            }}>🦊</span>
                                            <input type="text" className="form-input" placeholder="0x..."
                                                value={walletAddress} onChange={e => setWalletAddress(e.target.value)}
                                                style={{ paddingLeft: 40, fontFamily: "'JetBrains Mono', monospace", fontSize: 13 }}
                                                onFocus={() => setIsTyping(true)}
                                                onBlur={() => setIsTyping(false)} />
                                        </div>
                                    </div>

                                    <button type="submit" className="btn btn-primary btn-lg" disabled={loading}
                                        style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                                        {loading ? (
                                            <>
                                                <div className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} />
                                                Creating...
                                            </>
                                        ) : (
                                            <>Create Account <HiArrowRight /></>
                                        )}
                                    </button>
                                </form>

                                {/* Divider */}
                                <div style={dividerStyle} />

                                <p style={{ textAlign: 'center', fontSize: 14, color: '#64748b' }}>
                                    Already have an account?{' '}
                                    <Link to="/login" style={linkStyle}
                                        onMouseOver={e => e.currentTarget.style.color = '#c7d2fe'}
                                        onMouseOut={e => e.currentTarget.style.color = '#a5b4fc'}>
                                        Log In
                                    </Link>
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
