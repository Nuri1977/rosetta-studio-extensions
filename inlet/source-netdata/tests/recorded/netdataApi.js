'use strict';
// Recorded Netdata Agent API (v1) for the tests, written by hand in the shape
// of Netdata's API documentation (learn.netdata.cloud, Agent REST API); NOT
// captured from a real Agent. Every host name and value in it is made up.
//
// No sign-in by default. Charts and alerts are objects keyed by chart ID or
// alert name; the alert log is a list, newest first; times are seconds.

const ORIGIN = 'http://netdata.example.com:19999';

const createNetdataApi = () => {
  let calls = 0;
  const now = Date.parse('2026-12-20T10:00:00Z') / 1000;
  const chart = (id, title) => ({ id, name: id, type: id.split('.')[0], family: id.split('.')[1], context: id, title, priority: 100, plugin: 'proc.plugin', module: '/proc/stat', units: 'percentage', data_url: `/api/v1/data?chart=${id}`, chart_type: 'stacked', duration: 3600, first_entry: now - 3600, last_entry: now, update_every: 1, dimensions: { user: { name: 'user' } }, chart_variables: {}, green: null, red: null, enabled: true });
  const charts = { 'system.cpu': chart('system.cpu', 'Total CPU utilization'), 'system.ram': chart('system.ram', 'System RAM') };
  const alarm = (id, name, chartId, status) => ({ id, status, name, chart: chartId, family: 'cpu', class: 'Utilization', component: 'CPU', type: 'System', active: true, disabled: false, silenced: false, exec: '/usr/libexec/netdata/plugins.d/alarm-notify.sh', recipient: 'sysadmin', source: '4@/usr/lib/netdata/conf.d/health.d/cpu.conf', units: '%', info: 'Average CPU utilization', value_string: '12.5%', last_status_change: now - 600, last_updated: now, next_update: now + 60, update_every: 60, delay_up_to_timestamp: now, warn: '$this > 75', crit: '$this > 85', value: 12.5 });
  const alarms = { 'system.cpu.10min_cpu_usage': alarm(11, '10min_cpu_usage', 'system.cpu', 'CLEAR') };
  const entry = (u, status) => ({ hostname: 'node1', utc_offset: 0, timezone: 'UTC', unique_id: u, alarm_id: 11, alarm_event_id: u - 100, name: '10min_cpu_usage', chart: 'system.cpu', context: 'system.cpu', family: 'cpu', class: 'Utilization', component: 'CPU', type: 'System', processed: true, updated: false, exec_run: now - 600, exec_failed: false, exec: '', recipient: 'sysadmin', exec_code: 0, source: 'cpu.conf', units: '%', when: now - 600 + u, duration: 30, non_clear_duration: 30, status, old_status: 'CLEAR', delay: 0, delay_up_to_timestamp: now, updated_by_id: 0, updates_id: 0, value_string: '80%', old_value_string: '12%', last_repeat: 0, silenced: false, info: 'Average CPU utilization', no_clear_notification: false, value: 80, old_value: 12 });
  const log = [entry(1002, 'WARNING'), entry(1001, 'CLEAR')];
  const handler = (req) => {
    calls += 1;
    if (calls === 3) return { status: 503, headers: { 'retry-after': '1' }, text: 'busy' };
    if (req.path === '/api/v1/info') return { json: { version: 'v2.1.0', uid: 'b1e2-0000-node1', mirrored_hosts: ['node1'], mirrored_hosts_status: [], alarms: { normal: 1, warning: 0, critical: 0 }, os_name: 'Debian GNU/Linux', os_id: 'debian', os_version: '12', kernel_name: 'Linux', kernel_version: '6.1.0', is_k8s_node: 'false', architecture: 'x86_64', virtualization: 'kvm', virt_detection: 'systemd-detect-virt', container: 'none', container_detection: 'none', host_labels: {}, collectors: [{ plugin: 'proc.plugin', module: '/proc/stat' }], cores_total: '4', total_disk_space: '107374182400', cpu_freq: '2400000000', ram_total: '8589934592' } };
    if (req.path === '/api/v1/charts') return { json: { hostname: 'node1', version: 'v2.1.0', release_channel: 'stable', os: 'linux', timezone: 'UTC', update_every: 1, history: 3600, memory_mode: 'dbengine', custom_info: '', charts, charts_count: Object.keys(charts).length, dimensions_count: 2, alarms_count: 1, rrd_memory_bytes: 0 } };
    if (req.path === '/api/v1/alarms') return { json: { hostname: 'node1', latest_alarm_log_unique_id: log[0].unique_id, status: true, now, alarms } };
    if (req.path === '/api/v1/alarm_log') return { json: log };
    return { status: 404, text: 'not found' };
  };
  const advance = () => {
    charts['disk.sda'] = { ...chart('disk.sda', 'Disk I/O bandwidth'), units: 'KiB/s' };
    alarms['system.ram.ram_in_use'] = alarm(12, 'ram_in_use', 'system.ram', 'WARNING');
    log.unshift(entry(1003, 'CRITICAL'));
  };
  return { handler, advance };
};

module.exports = { createNetdataApi, ORIGIN };
