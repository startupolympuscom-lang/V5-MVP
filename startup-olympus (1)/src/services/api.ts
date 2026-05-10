let isUnauthorizedHandled = false;
const handleUnauthorized = (reason?: string) => {
  if (isUnauthorizedHandled) return;
  isUnauthorizedHandled = true;
  console.warn('Unauthorized access detected, logging out...', reason);
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.reload();
};

export const requirePremium = (): boolean => {
  const userStr = localStorage.getItem('user');
  if (userStr) {
    try {
      const user = JSON.parse(userStr);
      const isPremium = user.role === 'SOI Staff' || 
                  user.role === 'Mentor' || 
                  user.isPaymentExempt === 1 || 
                  (user.subscriptionStatus === 'active' && 
                   (!user.subscriptionExpiresAt || new Date(user.subscriptionExpiresAt) > new Date()));
      
      if (!isPremium) {
        window.dispatchEvent(new CustomEvent('require-premium'));
        return false;
      }
    } catch (e) {}
  }
  return true;
};

  const checkPremiumAccess = (url: string, method: string) => {
    if (method === 'GET') return true;
    
    const allowedEndpoints = [
      '/api/auth/login',
      '/api/auth/register',
      '/api/auth/reset-password',
      '/api/auth/forgot-password',
      '/api/users/onboarding',
      '/api/subscription/activate',
      '/api/wallet/topup',
      '/api/users/profile',
      '/api/upload',
      '/api/users/me',
      '/api/users/online'
    ];
    if (allowedEndpoints.some(ep => url.includes(ep))) return true;

    return requirePremium();
  };

export const api = {
  get: async (url: string): Promise<any> => {
    let res;
    try {
      const token = localStorage.getItem('token');
      const headers: any = { 'Accept': 'application/json' };
      if (token && token !== 'null' && token !== 'undefined' && token.length > 10) {
        headers.Authorization = `Bearer ${token}`;
        headers['X-Authorization'] = `Bearer ${token}`;
      }
      res = await fetch(url, {
        headers
      });
    } catch (err: any) {
      if (isUnauthorizedHandled || err.name === 'AbortError' || err.message.includes('aborted') || err.message.includes('NetworkError') || err.message.includes('Failed to fetch')) {
        throw new Error('SERVER_RESTARTING');
      }
      console.error(`Fetch Error [GET ${url}]:`, err);
      throw err;
    }
    if (res.status === 401) {
      handleUnauthorized(`401 on GET ${url}`);
      return new Promise(() => {});
    }
    if (!res.ok) {
      const errText = await res.text();
      let errorMessage = `API Error: ${res.status}`;
      try {
        const errJson = JSON.parse(errText);
        if (errJson.message) errorMessage = errJson.message;
        if (errJson.error) errorMessage = errJson.error;
      } catch (e) {
        console.error(`Failed to parse error JSON from GET ${url}. Response body:`, errText);
        if (errText) errorMessage = errText;
      }
      throw new Error(errorMessage);
    }
    
    const text = await res.text();
    try {
      return text ? JSON.parse(text) : {};
    } catch (e) {
      if (text.trim().toLowerCase().startsWith('<!doctype html>') || text.trim().toLowerCase().startsWith('<html')) {
        throw new Error('SERVER_RESTARTING');
      }
      console.error(`[api.get] Failed to parse JSON response from ${url}. Body:`, text);
      throw new Error(`Invalid JSON response from ${url}`);
    }
  },
  post: async (url: string, data: any): Promise<any> => {
    if (!checkPremiumAccess(url, 'POST')) throw new Error('PREMIUM_REQUIRED');
    let res;
    try {
      const token = localStorage.getItem('token');
      const headers: any = { 'Content-Type': 'application/json', 'Accept': 'application/json' };
      if (token && token !== 'null' && token !== 'undefined' && token.length > 20) {
        headers.Authorization = `Bearer ${token}`;
        headers['X-Authorization'] = `Bearer ${token}`;
      }
      res = await fetch(url, {
        method: 'POST',
        headers,
        body: JSON.stringify(data)
      });
    } catch (err: any) {
      if (isUnauthorizedHandled || err.name === 'AbortError' || err.message.includes('aborted') || err.message.includes('NetworkError') || err.message.includes('Failed to fetch')) {
        throw new Error('SERVER_RESTARTING');
      }
      console.error(`Fetch Error [POST ${url}]:`, err);
      throw err;
    }
    if (res.status === 401) {
      handleUnauthorized(`401 on POST ${url}`);
      return new Promise(() => {});
    }
    if (!res.ok) {
      const errText = await res.text();
      let errorMessage = `API Error: ${res.status}`;
      try {
        const errJson = JSON.parse(errText);
        if (errJson.message) errorMessage = errJson.message;
        if (errJson.error) errorMessage = errJson.error;
      } catch (e) {
        console.error(`Failed to parse error JSON from POST ${url}. Response body:`, errText);
        if (errText) errorMessage = errText;
      }
      throw new Error(errorMessage);
    }
    const text = await res.text();
    try {
      return text ? JSON.parse(text) : {};
    } catch (e) {
      if (text.trim().toLowerCase().startsWith('<!doctype html>') || text.trim().toLowerCase().startsWith('<html')) {
        throw new Error('SERVER_RESTARTING');
      }
      console.error(`[api.post] Failed to parse JSON response from ${url}. Body:`, text);
      throw new Error(`Invalid JSON response from ${url}`);
    }
  },
  patch: async (url: string, data: any): Promise<any> => {
    if (!checkPremiumAccess(url, 'PATCH')) throw new Error('PREMIUM_REQUIRED');
    let res;
    try {
      const token = localStorage.getItem('token');
      const headers: any = { 'Content-Type': 'application/json', 'Accept': 'application/json' };
      if (token && token !== 'null' && token !== 'undefined' && token.length > 20) {
        headers.Authorization = `Bearer ${token}`;
      }
      res = await fetch(url, {
        method: 'PATCH',
        headers,
        body: JSON.stringify(data)
      });
    } catch (err: any) {
      if (isUnauthorizedHandled || err.name === 'AbortError' || err.message.includes('aborted') || err.message.includes('NetworkError') || err.message.includes('Failed to fetch')) {
        throw new Error('SERVER_RESTARTING');
      }
      console.error(`Fetch Error [PATCH ${url}]:`, err);
      throw err;
    }
    if (res.status === 401) {
      handleUnauthorized(`401 on PATCH ${url}`);
      return new Promise(() => {});
    }
    if (!res.ok) {
      const errText = await res.text();
      let errorMessage = `API Error: ${res.status}`;
      try {
        const errJson = JSON.parse(errText);
        if (errJson.message) errorMessage = errJson.message;
        if (errJson.error) errorMessage = errJson.error;
      } catch (e) {
        if (errText) errorMessage = errText;
      }
      throw new Error(errorMessage);
    }
    const text = await res.text();
    try {
      return text ? JSON.parse(text) : {};
    } catch (e) {
      if (text.trim().toLowerCase().startsWith('<!doctype html>') || text.trim().toLowerCase().startsWith('<html')) {
        throw new Error('SERVER_RESTARTING');
      }
      console.error(`[api.patch] Failed to parse JSON response from ${url}. Body:`, text);
      throw new Error(`Invalid JSON response from ${url}`);
    }
  },
  put: async (url: string, data: any): Promise<any> => {
    if (!checkPremiumAccess(url, 'PUT')) throw new Error('PREMIUM_REQUIRED');
    let res;
    try {
      const token = localStorage.getItem('token');
      const headers: any = { 'Content-Type': 'application/json', 'Accept': 'application/json' };
      if (token && token !== 'null' && token !== 'undefined' && token.length > 20) {
        headers.Authorization = `Bearer ${token}`;
      }
      res = await fetch(url, {
        method: 'PUT',
        headers,
        body: JSON.stringify(data)
      });
    } catch (err: any) {
      if (isUnauthorizedHandled || err.name === 'AbortError' || err.message.includes('aborted') || err.message.includes('NetworkError') || err.message.includes('Failed to fetch')) {
        throw new Error('SERVER_RESTARTING');
      }
      console.error(`Fetch Error [PUT ${url}]:`, err);
      throw err;
    }
    if (res.status === 401) {
      handleUnauthorized(`401 on PUT ${url}`);
      return new Promise(() => {});
    }
    if (!res.ok) {
      const errText = await res.text();
      let errorMessage = `API Error: ${res.status}`;
      try {
        const errJson = JSON.parse(errText);
        if (errJson.message) errorMessage = errJson.message;
        if (errJson.error) errorMessage = errJson.error;
      } catch (e) {
        if (errText) errorMessage = errText;
      }
      throw new Error(errorMessage);
    }
    const text = await res.text();
    try {
      return text ? JSON.parse(text) : {};
    } catch (e) {
      if (text.trim().toLowerCase().startsWith('<!doctype html>') || text.trim().toLowerCase().startsWith('<html')) {
        throw new Error('SERVER_RESTARTING');
      }
      console.error(`[api.put] Failed to parse JSON response from ${url}. Body:`, text);
      throw new Error(`Invalid JSON response from ${url}`);
    }
  },
  delete: async (url: string): Promise<any> => {
    if (!checkPremiumAccess(url, 'DELETE')) throw new Error('PREMIUM_REQUIRED');
    let res;
    try {
      const token = localStorage.getItem('token');
      const headers: any = { 'Accept': 'application/json' };
      if (token && token !== 'null' && token !== 'undefined' && token.length > 20) {
        headers.Authorization = `Bearer ${token}`;
      }
      res = await fetch(url, {
        method: 'DELETE',
        headers
      });
    } catch (err: any) {
      if (isUnauthorizedHandled || err.name === 'AbortError' || err.message.includes('aborted') || err.message.includes('NetworkError') || err.message.includes('Failed to fetch')) {
        throw new Error('SERVER_RESTARTING');
      }
      console.error(`Fetch Error [DELETE ${url}]:`, err);
      throw err;
    }
    if (res.status === 401) {
      handleUnauthorized(`401 on DELETE ${url}`);
      return new Promise(() => {});
    }
    if (!res.ok) {
      const errText = await res.text();
      let errorMessage = `API Error: ${res.status}`;
      try {
        const errJson = JSON.parse(errText);
        if (errJson.message) errorMessage = errJson.message;
        if (errJson.error) errorMessage = errJson.error;
      } catch (e) {
        if (errText) errorMessage = errText;
      }
      throw new Error(errorMessage);
    }
    const text = await res.text();
    try {
      return text ? JSON.parse(text) : {};
    } catch (e) {
      if (text.trim().toLowerCase().startsWith('<!doctype html>') || text.trim().toLowerCase().startsWith('<html')) {
        throw new Error('SERVER_RESTARTING');
      }
      console.error(`[api.delete] Failed to parse JSON response from ${url}. Body:`, text);
      throw new Error(`Invalid JSON response from ${url}`);
    }
  }
};
