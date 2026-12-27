'use strict';
// Recorded NZBGet JSON-RPC API for the tests, written by hand in the shape of
// NZBGet's API documentation (nzbget.com/documentation/api); NOT captured from
// a real downloader. Every name, path and size in it is made up.
//
// Basic sign-in with ControlUsername and ControlPassword. POST /jsonrpc with
// { method, params }; the answer is { version, result }. Times are seconds.

const ORIGIN = 'http://nzbget.example.com:6789';
const USER = 'nzbget';
const PASSWORD = 'nz-recorded';

const createNzbgetApi = () => {
  let calls = 0;
  let now = Date.parse('2026-12-20T10:00:00Z') / 1000;
  const common = (id, status) => ({ NZBID: id, Kind: 'NZB', Category: 'tv', Status: status, FileSizeLo: 0, FileSizeHi: 0, FileSizeMB: 1500, FileCount: 40, DownloadedSizeMB: 700, DownloadTimeSec: 120, PostTotalTimeSec: 30, Health: 1000, CriticalHealth: 950, ParStatus: 'NONE', UnpackStatus: 'NONE', MoveStatus: 'NONE', ScriptStatus: 'NONE', DeleteStatus: 'NONE', MarkStatus: 'NONE', MinPostTime: now - 86400, MaxPostTime: now - 86000, TotalArticles: 2000, SuccessArticles: 2000, FailedArticles: 0, DestDir: `/downloads/inter/item${id}`, FinalDir: '', DupeKey: '', DupeScore: 0, DupeMode: 'SCORE', Parameters: [{ Name: '*unpack:', Value: 'yes' }], ServerStats: [] });
  const queue = [{ ...common(11, 'DOWNLOADING'), NZBName: 'Sample.Show.S01E01', NZBNicename: 'Sample.Show.S01E01', RemainingSizeMB: 800, PausedSizeMB: 0, RemainingFileCount: 20, RemainingParCount: 2, MinPriority: 0, MaxPriority: 0, ActiveDownloads: 4, PostInfoText: '', PostStageProgress: 0, PostStageTimeSec: 0 }];
  const history = [{ ...common(7, 'SUCCESS/ALL'), Name: 'Sample.Show.S00E01', HistoryTime: now - 3600, UrlStatus: 'NONE', ExParStatus: 'NONE', MessageCount: 50, Deleted: false, ParStatus: 'SUCCESS', UnpackStatus: 'SUCCESS' }, { ...common(6, 'FAILURE/HEALTH'), Name: 'Broken.Item', HistoryTime: now - 7200, UrlStatus: 'NONE', ExParStatus: 'NONE', MessageCount: 12, Deleted: false, Health: 400 }];
  const vol = (id, mb) => ({ ServerID: id, DataTime: now, FirstDay: 20000, TotalSizeLo: 0, TotalSizeHi: 0, TotalSizeMB: mb, CustomSizeLo: 0, CustomSizeHi: 0, CustomSizeMB: mb / 10, CustomTime: now - 86400, SecSlot: 0, MinSlot: 0, HourSlot: 0, DaySlot: 0, BytesPerSeconds: [], BytesPerMinutes: [], BytesPerHours: [], BytesPerDays: [{ SizeLo: 1, SizeHi: 0, SizeMB: 1 }] });
  const status = () => ({ RemainingSizeLo: 0, RemainingSizeHi: 0, RemainingSizeMB: queue.reduce((a, g) => a + g.RemainingSizeMB, 0), ForcedSizeMB: 0, DownloadedSizeMB: 52000, MonthSizeMB: 9000, DaySizeMB: 700, ArticleCacheMB: 64, DownloadRate: 5242880, AverageDownloadRate: 4194304, DownloadLimit: 0, ThreadCount: 9, ParJobCount: 0, PostJobCount: 0, UrlCount: 0, UpTimeSec: 7200, DownloadTimeSec: 6000, ServerStandBy: false, DownloadPaused: false, PostPaused: false, ScanPaused: false, FreeDiskSpaceMB: 400000, ServerTime: now, ResumeTime: 0, FeedActive: false, QueueScriptCount: 0, NewsServers: [{ ID: 1, Active: true }] });
  const handler = (req) => {
    if (req.headers.authorization !== `Basic ${Buffer.from(`${USER}:${PASSWORD}`).toString('base64')}`) return { status: 401, text: 'Unauthorized' };
    calls += 1;
    if (calls === 3) return { status: 503, headers: { 'retry-after': '1' }, text: 'busy' };
    if (req.path !== '/jsonrpc' || req.method !== 'POST') return { status: 404, text: 'not found' };
    const { method, params } = req.body;
    const result = { version: () => '24.5', status, listgroups: () => queue, history: () => (params && params[0] === false ? history : []), servervolumes: () => [vol(0, 52000), vol(1, 52000)] }[method];
    if (!result) return { json: { version: '1.1', error: { name: 'JSONRPCError', code: 1, message: 'Invalid procedure' } } };
    return { json: { version: '1.1', result: result() } };
  };
  const advance = () => {
    now += 600;
    history.unshift({ ...common(11, 'SUCCESS/ALL'), Name: 'Sample.Show.S01E01', HistoryTime: now, UrlStatus: 'NONE', ExParStatus: 'NONE', MessageCount: 40, Deleted: false });
    queue.splice(0, 1);
  };
  return { handler, user: USER, password: PASSWORD, advance };
};

module.exports = { createNzbgetApi, ORIGIN };
