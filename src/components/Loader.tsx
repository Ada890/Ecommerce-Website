import React from 'react';

const Loader: React.FC<{ label?: string }> = ({ label = 'Loading' }) => {
    return (
        <div role="status" aria-live="polite" className="loader-container">
            <div className="flex flex-col items-center gap-4">
                <div className="growing-spinner" />
                <span className="text-sm font-medium text-content-muted">{label}…</span>
            </div>
        </div>
    );
};

export default Loader;
