import React, { forwardRef, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

const Input = forwardRef(({ label, error, className = '', icon, ...props }, ref) => {
    const [showPassword, setShowPassword] = useState(false);
    const isPassword = props.type === 'password';

    const togglePassword = () => {
        setShowPassword(!showPassword);
    };

    return (
        <div className="w-full group">
            {label && (
                <label className="block text-sm font-bold text-gray-700/80 mb-2 font-sans tracking-wide ml-1 transition-colors group-focus-within:text-primary">
                    {label}
                </label>
            )}
            <div className="relative flex items-center">
                {icon && (
                    <div className="absolute left-4 z-10">
                        {icon}
                    </div>
                )}
                <input
                    ref={ref}
                    {...props}
                    type={isPassword ? (showPassword ? 'text' : 'password') : props.type}
                    className={`
                        block w-full rounded-2xl border-gray-100 bg-gray-50/50 
                        transition-all duration-300 sm:text-sm shadow-sm
                        focus:ring-2 focus:ring-primary/20 focus:border-primary focus:bg-white
                        border-2 ${error ? 'border-red-400 focus:ring-red-200' : 'hover:border-gray-200'}
                        ${icon ? 'pl-12' : 'px-5'}
                        ${isPassword ? 'pr-12' : 'pr-5'}
                        py-3.5
                        ${className}
                    `}
                />
                
                {isPassword && (
                    <button
                        type="button"
                        onClick={togglePassword}
                        className="absolute right-4 p-1.5 rounded-xl hover:bg-gray-100 text-gray-400 hover:text-primary transition-all duration-200 z-10"
                    >
                        {showPassword ? (
                            <EyeOff className="h-5 w-5" />
                        ) : (
                            <Eye className="h-5 w-5" />
                        )}
                    </button>
                )}
            </div>
            {error && (
                <p className="mt-2 text-xs font-bold text-red-500 animate-slideDown ml-1">
                    {error}
                </p>
            )}
        </div>
    );
});

export default Input;
