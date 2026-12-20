import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getAllUserUrls } from '../api/user.api.js';

const UserUrl = () => {
  const [copiedId, setCopiedId] = useState(null);

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['userUrls'],
    queryFn: getAllUserUrls,
    refetchInterval: 30000,
    staleTime: 0,
  });

  const handleCopy = async (shortUrl, id) => {
    await navigator.clipboard.writeText(shortUrl);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  if (isLoading) {
    return <p className="mt-6 text-center text-sm text-slate-500">Loading your URLs...</p>;
  }

  if (isError) {
    return (
      <div className="mt-6 rounded-md bg-red-50 p-3 text-sm text-red-700">
        Error loading your URLs: {error.message}
      </div>
    );
  }

  const urls = data?.urls || [];

  if (urls.length === 0) {
    return (
      <div className="mt-6 rounded-lg border border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-500">
        You haven&apos;t created any shortened URLs yet.
      </div>
    );
  }

  return (
    <div className="mt-6 overflow-hidden rounded-lg border border-slate-200 bg-white">
      <div className="max-h-72 overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Original URL</th>
              <th className="px-4 py-3">Short URL</th>
              <th className="px-4 py-3">Clicks</th>
              <th className="px-4 py-3">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {urls.map((item) => (
              <tr key={item.id} className="hover:bg-slate-50">
                <td className="max-w-xs truncate px-4 py-3 text-slate-800" title={item.full}>
                  {item.full}
                </td>
                <td className="px-4 py-3">
                  <a
                    href={item.shortUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="font-medium text-indigo-600 hover:underline"
                  >
                    {item.shortUrl}
                  </a>
                </td>
                <td className="px-4 py-3 text-slate-700">{item.clicks}</td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => handleCopy(item.shortUrl, item.id)}
                    className="cursor-pointer rounded-md border border-slate-300 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                  >
                    {copiedId === item.id ? 'Copied!' : 'Copy'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default UserUrl;