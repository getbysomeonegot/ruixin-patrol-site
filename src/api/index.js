import devicesMock from '../mock/devices.json';
import alertsMock from '../mock/alerts.json';
import dashboardMock from '../mock/dashboard.json';

const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false';
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

const MOCK_MIN_DELAY = 300;
const MOCK_MAX_DELAY = 500;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const clone = (value) => JSON.parse(JSON.stringify(value));

async function mock(data) {
  const delay = MOCK_MIN_DELAY + Math.round(Math.random() * (MOCK_MAX_DELAY - MOCK_MIN_DELAY));
  await wait(delay);
  return clone(data);
}

async function request(path) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: { Accept: 'application/json' },
  });
  if (!response.ok) {
    throw new Error(`API ${path} 请求失败：${response.status}`);
  }
  return response.json();
}

export async function getDevices() {
  if (!USE_MOCK) return request('/devices');
  return mock(devicesMock.devices);
}

export async function getAlerts() {
  if (!USE_MOCK) return request('/alerts');
  return mock(alertsMock.records);
}

export async function getDashboard() {
  if (!USE_MOCK) return request('/dashboard');
  return mock(dashboardMock);
}

export function isMockEnabled() {
  return USE_MOCK;
}
