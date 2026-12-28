export const ICON = {
  up: '<path d="M12 3l9 10h-5.5v8h-7v-8H3z"/>',
  down: '<path d="M12 21L3 11h5.5V3h7v8H21z"/>',
  comment: '<path d="M4 3h16a2 2 0 012 2v10a2 2 0 01-2 2H9.5L4 21V3z"/>',
  share: '<path d="M14 3v4C7.5 7.6 4 12.2 3 20c2.6-3.8 6.2-5.4 11-5.4V19l7-8z"/>',
  repost: '<path d="M7 7h9v3l5-4.5L16 1v3H5v7h2V7zm10 10H8v-3l-5 4.5L8 23v-3h11v-7h-2v4z"/>',
  follow: '<path d="M12 22a2.2 2.2 0 002.2-2h-4.4A2.2 2.2 0 0012 22zm6.5-6.3V11a6.5 6.5 0 10-13 0v4.7L3.6 18v1h16.8v-1z"/>',
  save: '<path d="M6 2h12a1 1 0 011 1v19l-7-4.2L5 22V3a1 1 0 011-1z"/>',
  hide: '<path d="M12 5.5c5.4 0 9.6 6.5 9.6 6.5s-1.3 2-3.6 3.7l-2.3-2.3A3.8 3.8 0 0012 8.2c-.4 0-.8 0-1.2.2L9 6.6c1-.7 1.9-1.1 3-1.1zM3.1 3.5l17.4 17.4-1.6 1.6-2.9-2.9c-1.3.4-2.6.6-4 .6-5.4 0-9.6-6.5-9.6-6.5.7-1.2 1.9-2.8 3.5-4.2L1.5 5.1z"/>',
  report: '<path d="M5 2v20H3V2h2zm2 1.2h13.5l-3.2 4.6 3.2 4.6H7V3.2z"/>',
};

// Post buttons offered in the lightbox toolbar. "state" ones light up when active.
export const ACTIONS = [
  { key: 'upvote', label: 'Upvote', on: 'Upvoted', icon: ICON.up },
  { key: 'downvote', label: 'Downvote', on: 'Downvoted', icon: ICON.down, cls: 'down' },
  { key: 'comment', label: 'Comments', icon: ICON.comment },
  { key: 'share', label: 'Copy link', icon: ICON.share },
  { key: 'repost', label: 'Crosspost', icon: ICON.repost, menu: true },
  { key: 'follow', label: 'Follow post', on: 'Following', icon: ICON.follow, menu: true },
  { key: 'save', label: 'Save', on: 'Saved', icon: ICON.save, menu: true },
  { key: 'hide', label: 'Hide', on: 'Hidden', icon: ICON.hide, menu: true },
  { key: 'report', label: 'Report', on: 'Reported', icon: ICON.report, menu: true },
];

export const REPORT_REASONS = [
  'spam', 'vote manipulation', 'personal information', 'sexualizing minors',
  'harassment', 'threatening violence', 'hate', 'copyright', 'breaking reddit', 'other',
];
