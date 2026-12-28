import { AxiosError, AxiosHeaders } from 'axios';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import axiosInstance from '../utils/axiosInstance.js';

function makeResponse(config, status, data) {
  return {
    data,
    status,
    statusText: String(status),
    headers: {},
    config,
  };
}

function makeAxiosError(config, status, data) {
  return new AxiosError(
    data?.message || `Request failed with status code ${status}`,
    'ERR_BAD_REQUEST',
    config,
    null,
    makeResponse(config, status, data),
  );
}

describe('axiosInstance refresh interceptor', () => {
  let originalAdapter;

  beforeEach(() => {
    originalAdapter = axiosInstance.defaults.adapter;
  });

  afterEach(() => {
    axiosInstance.defaults.adapter = originalAdapter;
    vi.restoreAllMocks();
  });

  it('refreshes once across concurrent 401 responses and replays both requests', async () => {
    let refreshed = false;
    let refreshCalls = 0;

    axiosInstance.defaults.adapter = vi.fn(async (config) => {
      if (config.url === '/api/auth/refresh') {
        refreshCalls += 1;
        refreshed = true;
        return makeResponse(config, 200, { message: 'Session refreshed' });
      }

      if (!refreshed) {
        throw makeAxiosError(config, 401, { message: 'Unauthorized' });
      }

      if (config.url === '/api/auth/me') {
        return makeResponse(config, 200, { user: { id: 'u1' } });
      }

      if (config.url === '/api/urls') {
        return makeResponse(config, 200, { urls: [] });
      }

      throw new Error(`Unexpected url: ${config.url}`);
    });

    const [meRes, urlsRes] = await Promise.all([
      axiosInstance.get('/api/auth/me'),
      axiosInstance.get('/api/urls'),
    ]);

    expect(refreshCalls).toBe(1);
    expect(meRes.data).toEqual({ user: { id: 'u1' } });
    expect(urlsRes.data).toEqual({ urls: [] });
  });

  it('does not attempt refresh on failed login 401 responses', async () => {
    let refreshCalls = 0;

    axiosInstance.defaults.adapter = vi.fn(async (config) => {
      if (config.url === '/api/auth/refresh') {
        refreshCalls += 1;
        return makeResponse(config, 200, {});
      }
      throw makeAxiosError(config, 401, { message: 'Invalid credentials' });
    });

    await expect(
      axiosInstance.post('/api/auth/login', { email: 'a@b.com', password: 'bad' }),
    ).rejects.toMatchObject({
      message: 'Invalid credentials',
      status: 401,
    });

    expect(refreshCalls).toBe(0);
  });

  it('dispatches auth:session-expired when refresh fails', async () => {
    const expiredListener = vi.fn();
    window.addEventListener('auth:session-expired', expiredListener);

    axiosInstance.defaults.adapter = vi.fn(async (config) => {
      throw makeAxiosError(config, 401, { message: 'Invalid or expired refresh token' });
    });

    try {
      await expect(axiosInstance.get('/api/urls', { headers: new AxiosHeaders() })).rejects.toMatchObject({
        status: 401,
        message: 'Invalid or expired refresh token',
      });
      expect(expiredListener).toHaveBeenCalledTimes(1);
    } finally {
      window.removeEventListener('auth:session-expired', expiredListener);
    }
  });
});
