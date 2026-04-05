import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { User, Lock, ArrowRight, Church } from 'lucide-react';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Card from '../components/ui/Card';

// const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'; // Ensure this environment variable is set or fallback

const LoginPage = () => {
    const navigate = useNavigate();
    const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();
    const [loginError, setLoginError] = useState('');

    const onSubmit = async (data) => {
        setLoginError('');
        try {
            const response = await fetch('http://localhost:5000/api/admin/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data),
            });

            const result = await response.json();

            if (response.ok) {
                // Store token (in real app using context or redux)
                localStorage.setItem('token', result.token);
                localStorage.setItem('user', JSON.stringify(result));
                navigate('/dashboard');
            } else {
                setLoginError(result.message || 'Login failed');
            }
        } catch (error) {
            setLoginError('Failed to connect to server');
        }
    };

    return (
        <div className="min-h-screen flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden bg-gradient-to-br from-indigo-50 via-white to-indigo-50/30">
            {/* Decorative Background Elements */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
                <div className="absolute -top-[20%] -right-[10%] w-[60%] h-[60%] rounded-full bg-primary/5 blur-3xl opacity-30"></div>
                <div className="absolute top-[30%] -left-[10%] w-[40%] h-[40%] rounded-full bg-secondary/10 blur-3xl opacity-30"></div>
            </div>

            <div className="sm:mx-auto sm:w-full sm:max-w-md z-10">
                <div className="flex justify-center mb-10">
                    <div className="bg-white rounded-full shadow-2xl ring-8 ring-primary/5 w-44 h-44 overflow-hidden flex items-center justify-center p-1.5 transition-transform hover:scale-105 duration-500">
                        <img 
                            src="/logo.jpg" 
                            alt="Church Logo" 
                            className="w-full h-full object-cover rounded-full"
                        />
                    </div>
                </div>
            </div>

            <div className="sm:mx-auto sm:w-full sm:max-w-md z-10">
                <Card className="py-10 px-6 sm:px-10 border-none shadow-2xl bg-white/70 backdrop-blur-xl rounded-[2.5rem] relative overflow-hidden group">
                    {/* Inner highlight for glass effect */}
                    <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-primary to-secondary"></div>
                    
                    <form className="space-y-6 relative z-10" onSubmit={handleSubmit(onSubmit)}>
                        <div>
                            <Input
                                label="Username"
                                id="identifier"
                                type="text"
                                {...register('identifier', { required: 'Username is required' })}
                                error={errors.identifier?.message}
                                placeholder="Enter your username"
                                icon={<User className="h-5 w-5 text-gray-400 group-focus-within:text-primary transition-colors" />}
                            />
                        </div>

                        <div>
                            <Input
                                label="Password"
                                id="password"
                                type="password"
                                {...register('password', { required: 'Password is required' })}
                                error={errors.password?.message}
                                placeholder="••••••••"
                                icon={<Lock className="h-5 w-5 text-gray-400 group-focus-within:text-primary transition-colors" />}
                            />
                        </div>

                        {loginError && (
                            <div className="rounded-2xl bg-red-50 p-4 border border-red-100 flex items-center text-red-600 bg-red-50/50 backdrop-blur-sm animate-shake">
                                <div className="text-sm font-bold">{loginError}</div>
                            </div>
                        )}

                        <div className="flex items-center justify-between">
                            <div className="flex items-center">
                                <input
                                    id="remember-me"
                                    type="checkbox"
                                    className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded cursor-pointer"
                                />
                                <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-600 font-medium cursor-pointer">
                                    Remember me
                                </label>
                            </div>

                            <div className="text-sm">
                                <a href="#" className="font-bold text-primary hover:text-indigo-700 transition-colors">
                                    Forgot password?
                                </a>
                            </div>
                        </div>

                        <div>
                            <Button
                                type="submit"
                                disabled={isSubmitting}
                                className="w-full text-lg h-14 bg-primary hover:bg-indigo-700 text-white shadow-xl shadow-primary/20 transition-all duration-500 rounded-2xl flex items-center justify-center font-bold"
                            >
                                {isSubmitting ? 'Verifying...' : 'Sign In'}
                                {!isSubmitting && <ArrowRight className="ml-2 h-5 w-5" />}
                            </Button>
                        </div>
                    </form>
                </Card>
            </div>
        </div>
    );
};

export default LoginPage;
