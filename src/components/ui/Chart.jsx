import React from 'react';

const Chart = ({ data, title, type = 'bar', color = 'text-secondary' }) => {
    // Determine max value for scaling
    const maxValue = Math.max(...data.map(d => d.value), 10); // Minimum scale of 10

    return (
        <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100">
            <h3 className="text-lg font-bold text-gray-800 mb-4 font-serif">{title}</h3>

            <div className="flex items-end justify-between h-48 space-x-2">
                {data.map((item, index) => {
                    const heightPercentage = (item.value / maxValue) * 100;
                    return (
                        <div key={index} className="flex flex-col items-center flex-1 group">
                            <div className="relative w-full flex justify-center pb-2">
                                <span className="absolute -top-8 text-xs font-bold text-gray-600 opacity-0 group-hover:opacity-100 transition-opacity">
                                    {item.value}
                                </span>
                                <div
                                    className={`w-full mx-1 rounded-t-sm transition-all duration-500 ease-out ${color.replace('text-', 'bg-')} opacity-80 group-hover:opacity-100`}
                                    style={{ height: `${heightPercentage}%`, minHeight: '4px' }}
                                ></div>
                            </div>
                            <span className="text-xs text-gray-500 mt-2 truncate w-full text-center font-medium">
                                {item.label}
                            </span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default Chart;
