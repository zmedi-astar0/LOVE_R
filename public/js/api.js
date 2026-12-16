// عميل REST: يعيد البيانات أو يرمي Error برسالة عربية جاهزة للعرض
export class ApiError extends Error { constructor(msg, code, status) { super(msg); this.code = code; this.status = status; } }

async function request(method, url, body, isForm = false) {
  let res;
  try {
    res = await fetch(url, { method, credentials: 'same-origin', headers: body && !isForm ? { 'Content-Type': 'application/json' } : {}, body: body ? (isForm ? body : JSON.stringify(body)) : undefined });
  } catch { throw new ApiError('تعذّر الاتصال بالخادم. تحقق من الإنترنت', 'network', 0); }
  let data = null;
  try { data = await res.json(); } catch { /* لا محتوى */ }
  if (!res.ok) throw new ApiError(data?.error?.message || 'حدث خطأ غير متوقع', data?.error?.code, res.status);
  return data;
}
export const api = {
  get: (u) => request('GET', u),
  post: (u, b = {}) => request('POST', u, b),
  patch: (u, b) => request('PATCH', u, b),
  upload(u, file, extra = {}) {
    const fd = new FormData();
    fd.append('file', file);
    Object.entries(extra).forEach(([k, v]) => fd.append(k, v));
    return request('POST', u, fd, true);
  },
};
