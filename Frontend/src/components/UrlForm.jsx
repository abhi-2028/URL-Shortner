import React, { useState } from 'react'

const UrlForm = ({ handleSubmit, isLoading }) => {
    const [url, setUrl] = useState('');

    const onFormSubmit = (e) => {
        e.preventDefault();
        handleSubmit(url);
    }

    return (
        <form onSubmit={onFormSubmit} className="form">
            <input
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://example.com"
                className="input"
            />
            <button type="submit" className="button" disabled={isLoading} >
                {isLoading ? 'Shortening...' : 'Shorten URL'}
            </button>
        </form>
    )
}

export default UrlForm;