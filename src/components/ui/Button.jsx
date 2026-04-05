import React from 'react';

const Button = ({ children, variant = 'primary', className = '', ...props }) => {
    const baseStyles = "inline-flex items-center justify-center px-6 py-3 border text-base font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 transition-all duration-300 transform hover:-translate-y-0.5 shadow-lg";

    const variants = {
        primary: "border-transparent text-white bg-primary hover:bg-slate-800 focus:ring-primary shadow-primary/30",
        secondary: "border-transparent text-primary bg-secondary hover:bg-yellow-500 focus:ring-secondary text-slate-900 shadow-secondary/30",
        outline: "border-primary text-primary bg-transparent hover:bg-primary hover:text-white focus:ring-primary",
        ghost: "border-transparent text-primary hover:bg-slate-100 focus:ring-primary shadow-none",
    };

    return (
        <button
            className={`${baseStyles} ${variants[variant]} ${className}`}
            {...props}
        >
            {children}
        </button>
    );
};

export default Button;
