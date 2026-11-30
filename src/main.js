import { getAlerts, getDashboard, getDevices } from './api/index.js';

const $ = (id) => document.getElementById(id);
const setText = (id, value) => {
  const el = $(id);
  if (el) el.textContent = value;
};
const setAttr = (id, name, value) => {
  const el = $(id);
  if (el) el.setAttribute(name, value);
};

const toPath = (points, width) => points
  .map((y, index) => `${index === 0 ? 'M' : 'L'}${((index / (points.length - 1)) * width).toFixed(1)},${y}`)
  .join(' ');

// 正常态基线，报警结束后恢复到这里
let baseline = null;

function renderPhone(device) {
  if (!device) return;

  setText('app-device-id', device.id);
  setText('app-device-status', device.status);
  setText('app-battery', device.battery);

  setText('app-risk-level', device.risk.label);
  setText('app-risk-note', device.risk.note);
  setText('app-risk-updated', device.risk.updatedSecondsAgo);

  setText('app-pressure', device.metrics.pressure);
  setText('app-temperature', device.metrics.temperature.toFixed(1));
  setText('app-vibration', device.metrics.vibration.toFixed(2));

  setText('app-trend-status', device.trend.status);
  setAttr('app-trend-path', 'd', toPath(device.trend.points, 210));

  setText('app-advice', device.advice);

  setText('app-mine-device', device.id);
  setText('app-mine-battery', device.battery);

  baseline = {
    pressure: device.metrics.pressure,
    temperature: device.metrics.temperature.toFixed(1),
    vibration: device.metrics.vibration.toFixed(2),
    trendStatus: device.trend.status,
    riskLabel: device.risk.label,
    riskNote: device.risk.note,
  };
}

function renderRecords(records) {
  const container = $('dash-records');
  if (!container) return;

  container.innerHTML = records
    .map((record, index) => `
      <div class="grid grid-cols-[1fr_auto] items-center gap-2 px-3 py-2 font-mono text-[9px] sm:grid-cols-[1.2fr_1fr_auto]${index < records.length - 1 ? ' border-b border-line/60' : ''}">
        <span class="truncate text-ink">${record.user}</span>
        <span class="hidden text-soft sm:block">${record.prosthesis}</span>
        <span class="${record.riskLevel === 'low' ? 'text-pine' : 'text-clay'}">${record.riskLabel}</span>
      </div>`)
    .join('');
}

function renderDashboard(dashboard, records) {
  const stats = dashboard.stats;
  setText('dash-users', stats.users.toLocaleString('en-US'));
  setText('dash-user-delta', stats.userDelta);
  setText('dash-risks', stats.risks);
  setText('dash-risk-pending', stats.riskPending);
  setText('dash-followups', stats.followUps);
  setText('dash-completeness', stats.completeness.toFixed(1));

  const events = dashboard.riskEvents;
  setText('dash-chart-peak', events.peak);

  const line = toPath(events.points, 520);
  setAttr('dash-chart-line', 'd', line);
  setAttr('dash-chart-area', 'd', `${line} L520,122 L0,122 Z`);

  const peakIndex = events.points.indexOf(Math.min(...events.points));
  setAttr('dash-chart-dot', 'cx', ((peakIndex / (events.points.length - 1)) * 520).toFixed(1));
  setAttr('dash-chart-dot', 'cy', events.points[peakIndex]);

  renderRecords(records);
}

async function init() {
  const started = performance.now();
  try {
    const [devices, alerts, dashboard] = await Promise.all([
      getDevices(),
      getAlerts(),
      getDashboard(),
    ]);

    renderPhone(devices[0]);
    renderDashboard(dashboard, alerts);

    document.body.dataset.apiLoaded = 'true';
    console.info(`[api] mock 数据加载完成，用时 ${Math.round(performance.now() - started)} ms`);
  } catch (error) {
    document.body.dataset.apiLoaded = 'false';
    console.error('[api] 数据加载失败，请检查 VITE_USE_MOCK / VITE_API_BASE_URL 配置', error);
  }
}

init();

/* ==================== 小程序 Tab 切换（纯前端状态） ==================== */

const tabs = Array.from(document.querySelectorAll('[data-tab]'));
const panels = Array.from(document.querySelectorAll('[data-panel]'));

function showPanel(name) {
  panels.forEach((panel) => {
    const active = panel.dataset.panel === name;
    panel.classList.toggle('hidden', !active);
    if (active) {
      panel.classList.remove('panel-in');
      void panel.offsetWidth;
      panel.classList.add('panel-in');
    }
  });
  tabs.forEach((tab) => {
    const active = tab.dataset.tab === name;
    tab.classList.toggle('is-active', active);
    tab.setAttribute('aria-selected', active ? 'true' : 'false');
  });
}

tabs.forEach((tab) => {
  tab.addEventListener('click', () => showPanel(tab.dataset.tab));
});

/* ==================== 风险预警演示（状态机） ==================== */

const ALARM_DURATION = 3000;

const METRIC_UNITS = { pressure: 'kPa', temperature: '℃', vibration: 'g' };

const ALARMS = {
  pressure: {
    value: '128',
    state: '局部高压',
    riskLabel: '高',
    riskNote: '检测到残肢压疮风险，请立即调整姿态。',
    toast: '检测到残肢压疮风险，请立即调整姿态',
  },
  temperature: {
    value: '38.6',
    state: '异常升温',
    riskLabel: '高',
    riskNote: '接受腔温度异常升高，请取下检查衬垫与皮肤。',
    toast: '检测到接受腔异常升温，请尽快取下检查',
  },
  vibration: {
    value: '2.15',
    state: '振动松动',
    riskLabel: '中',
    riskNote: '检测到接口振动松动，建议检查卡扣与对线。',
    toast: '检测到接口振动松动，请检查卡扣与对线',
  },
};

const alarmButtons = Array.from(document.querySelectorAll('[data-alarm]'));
const resetButton = $('alarm-reset');
const riskCard = $('app-risk-card');
const toast = $('toast');

let alarmTimer = null;

function resetPhoneState() {
  document.querySelectorAll('.metric-tile').forEach((tile) => tile.classList.remove('is-alarm'));
  riskCard.classList.remove('is-alarm');
  alarmButtons.forEach((btn) => btn.classList.remove('is-active'));

  if (!baseline) return;

  setText('app-pressure', baseline.pressure);
  setText('app-temperature', baseline.temperature);
  setText('app-vibration', baseline.vibration);
  Object.keys(METRIC_UNITS).forEach((kind) => setText(`metric-${kind}-state`, METRIC_UNITS[kind]));

  setText('app-risk-level', baseline.riskLabel);
  setText('app-risk-note', baseline.riskNote);
  setText('app-trend-status', baseline.trendStatus);
}

function showToast(message) {
  $('toast-msg').textContent = message;
  toast.classList.remove('is-visible');
  void toast.offsetWidth;
  toast.classList.add('is-visible');
  toast.setAttribute('aria-hidden', 'false');

  const bar = $('toast-bar');
  bar.style.animation = 'none';
  void bar.offsetWidth;
  bar.style.animation = `drain ${ALARM_DURATION}ms linear forwards`;
}

function hideToast() {
  toast.classList.remove('is-visible');
  toast.setAttribute('aria-hidden', 'true');
}

function triggerAlarm(kind) {
  const config = ALARMS[kind];
  if (!config) return;

  clearTimeout(alarmTimer);
  resetPhoneState();

  $(`metric-${kind}`).classList.add('is-alarm');
  setText(`app-${kind}`, config.value);
  setText(`metric-${kind}-state`, config.state);

  riskCard.classList.add('is-alarm');
  setText('app-risk-level', config.riskLabel);
  setText('app-risk-note', config.riskNote);

  alarmButtons.forEach((btn) => btn.classList.toggle('is-active', btn.dataset.alarm === kind));

  showToast(config.toast);

  alarmTimer = setTimeout(() => {
    resetPhoneState();
    hideToast();
  }, ALARM_DURATION);
}

alarmButtons.forEach((btn) => {
  btn.addEventListener('click', () => triggerAlarm(btn.dataset.alarm));
});

resetButton.addEventListener('click', () => {
  clearTimeout(alarmTimer);
  resetPhoneState();
  hideToast();
});

// ---------- 折叠面板：纯前端状态，无网络请求 ----------
document.querySelectorAll('.acc-head').forEach((head) => {
  head.addEventListener('click', () => {
    const acc = head.closest('.acc');
    if (!acc) return;
    const isOpen = acc.classList.toggle('is-open');
    head.setAttribute('aria-expanded', String(isOpen));
  });
});
