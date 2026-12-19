import { useState } from 'react'
import { createShortUrl } from '../api/shortUrl.api';
import ShortUrlResult from '../components/ShortUrlResult';
import UrlForm from '../components/UrlForm';

const HomePage = () => {
  const [shortUrl, setShortUrl] = useState('');
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (rawUrl) => {
    setError('');

    if (!rawUrl.trim()) {
      setError('Please enter a URL');
      return;
    }

    setIsLoading(true);

    try {
      const short = await createShortUrl(rawUrl.trim(), '');
      setShortUrl(short);
    } catch (err) {
      setError(err.message || 'Could not create short URL');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="card">
        <h1>URL Shortener</h1>
        <p className="subtitle">Enter a long URL to shorten it.</p>

        <UrlForm handleSubmit={handleSubmit} isLoading={isLoading} />

        {error && <p className="error">{error}</p>}

        {shortUrl && (
          <ShortUrlResult shortUrl={shortUrl}/>
        )}
      </div>
    </div>
  );
}

export default HomePage