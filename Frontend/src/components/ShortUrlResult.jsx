import React, { useState } from 'react'

const ShortUrlResult = ({ shortUrl }) => {
    const [copied, setCopied] = useState(false);
    const handleCopy = async () => {
        await navigator.clipboard.writeText(shortUrl);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };
    return (
        <div className="result">
            <a href={shortUrl} target="_blank" rel="noreferrer">
                {shortUrl}
            </a>
            <button type="button" onClick={handleCopy} className="copy-button">
                {copied ? 'Copied!' : 'Copy'}
            </button>
        </div>
    )
}

export default ShortUrlResult