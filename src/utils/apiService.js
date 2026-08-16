/**
 * Swastik Titans Netlify Cloud Storage API Client
 * Manages transparent synchronization with Netlify Blobs serverless backend
 */

const API_BASE = '/api/students';
const FALLBACK_FUNC_URL = '/.netlify/functions/students';

/**
 * Fetch all students from Netlify Cloud Storage
 */
export const fetchStudentsFromNetlify = async () => {
  try {
    const res = await fetch(API_BASE, {
      method: 'GET',
      headers: { 'Accept': 'application/json' }
    });

    if (!res.ok) {
      // Try fallback direct function path
      const fallbackRes = await fetch(FALLBACK_FUNC_URL, {
        method: 'GET',
        headers: { 'Accept': 'application/json' }
      });
      if (!fallbackRes.ok) return null;
      const data = await fallbackRes.json();
      return (data.success && data.students && data.students.length > 0) ? data.students : null;
    }

    const data = await res.json();
    if (data.success && data.students && data.students.length > 0) {
      return data.students;
    }
    return null;
  } catch (err) {
    // In local dev without netlify dev, graceful fallback to local storage
    console.log('[Swastik Titans Storage] Netlify Cloud API not reachable in current environment. Using synced local storage.');
    return null;
  }
};

/**
 * Save complete students list to Netlify Cloud Storage
 */
export const saveStudentsToNetlify = async (studentsList) => {
  if (!Array.isArray(studentsList)) return false;

  try {
    const res = await fetch(API_BASE, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ students: studentsList })
    });

    if (!res.ok) {
      // Try fallback direct function path
      const fallbackRes = await fetch(FALLBACK_FUNC_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ students: studentsList })
      });
      return fallbackRes.ok;
    }

    return true;
  } catch (err) {
    console.log('[Swastik Titans Storage] Netlify Cloud Storage sync pending (will sync upon Netlify deployment).');
    return false;
  }
};

/**
 * Add or update a single student to Netlify Cloud Storage
 */
export const addStudentToNetlify = async (studentObj) => {
  if (!studentObj) return false;

  try {
    const res = await fetch(API_BASE, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(studentObj)
    });

    if (!res.ok) {
      const fallbackRes = await fetch(FALLBACK_FUNC_URL, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(studentObj)
      });
      return fallbackRes.ok;
    }

    return true;
  } catch (err) {
    return false;
  }
};

/**
 * Reset Netlify Cloud Storage data
 */
export const resetNetlifyStore = async () => {
  try {
    await fetch(API_BASE, { method: 'DELETE' });
    return true;
  } catch {
    return false;
  }
};
