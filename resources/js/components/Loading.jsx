import React from 'react';
import '../../sass/styles/Loading.scss';

function Loading() {
    return (
        <div className="loading-container">
            <div className="loading-skeleton">
                <span className="loading-dot" />
                <span className="loading-dot" />
                <span className="loading-dot" />
            </div>
        </div>
    );
}

export default Loading;

