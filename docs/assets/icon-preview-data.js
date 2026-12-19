/**
 * Frontend Academy — Custom Icon Library Prototype (3 Styles × 32 Icons)
 * All paths crafted on a 24×24 viewBox with optical balance at 16px–36px.
 *
 * Styles:
 *   - duotone   : 1.8px rounded stroke + soft translucent accent fill (Modern Indigo)
 *   - softcolor : friendly multi-color flat vector mini-illustrations
 *   - mono      : ultra-clean 1.75px monochrome stroke (currentColor)
 */
window.FA_ICON_PREVIEW = (function () {
  'use strict';

  const ICONS = [
    // ================= CALLOUTS & STATUS =================
    {
      name: 'check', emoji: '✅', count: 149, cat: 'status', tone: 'success', label: 'Success / Good',
      duotone:
        '<circle class="ic-fill" cx="12" cy="12" r="9"/>' +
        '<circle cx="12" cy="12" r="9"/>' +
        '<path d="M8.5 12.3l2.3 2.4 4.8-5.2"/>',
      softcolor:
        '<circle cx="12" cy="12" r="10" fill="#10B981"/>' +
        '<circle cx="12" cy="12" r="7.5" fill="#34D399" opacity="0.35"/>' +
        '<path d="M8.2 12.4l2.5 2.6 5.2-5.6" fill="none" stroke="#FFFFFF" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>',
      mono:
        '<circle cx="12" cy="12" r="9"/>' +
        '<path d="M8.5 12.3l2.3 2.4 4.8-5.2"/>',
    },
    {
      name: 'cross', emoji: '❌', count: 70, cat: 'status', tone: 'danger', label: 'Error / Avoid',
      duotone:
        '<circle class="ic-fill" cx="12" cy="12" r="9"/>' +
        '<circle cx="12" cy="12" r="9"/>' +
        '<path d="M9.2 9.2l5.6 5.6M14.8 9.2l-5.6 5.6"/>',
      softcolor:
        '<circle cx="12" cy="12" r="10" fill="#F43F5E"/>' +
        '<path d="M9 9l6 6M15 9l-6 6" fill="none" stroke="#FFFFFF" stroke-width="2.3" stroke-linecap="round"/>',
      mono:
        '<circle cx="12" cy="12" r="9"/>' +
        '<path d="M9.2 9.2l5.6 5.6M14.8 9.2l-5.6 5.6"/>',
    },
    {
      name: 'tip', emoji: '💡', count: 100, cat: 'status', tone: 'warning', label: 'Tip / Key Idea',
      duotone:
        '<path class="ic-fill" d="M9 14.2A6 6 0 1 1 15 14.2c-.7.6-1 1.4-1 2.3H10c0-.9-.3-1.7-1-2.3Z"/>' +
        '<path d="M9 14.2A6 6 0 1 1 15 14.2c-.7.6-1 1.4-1 2.3H10c0-.9-.3-1.7-1-2.3Z"/>' +
        '<path d="M10 19.5h4M10.8 22h2.4"/>',
      softcolor:
        '<path d="M8.8 14.4A6.2 6.2 0 1 1 15.2 14.4c-.7.6-1.1 1.5-1.2 2.4h-4c-.1-.9-.5-1.8-1.2-2.4Z" fill="#FBBF24"/>' +
        '<path d="M10.5 7.5a3.2 3.2 0 0 1 3.8 1.2" fill="none" stroke="#FEF3C7" stroke-width="1.8" stroke-linecap="round"/>' +
        '<rect x="9.5" y="16.8" width="5" height="2.4" rx="1" fill="#64748B"/>' +
        '<path d="M10.3 20.5h3.4a1 1 0 0 1-1 1h-1.4a1 1 0 0 1-1-1Z" fill="#475569"/>',
      mono:
        '<path d="M9 14.2A6 6 0 1 1 15 14.2c-.7.6-1 1.4-1 2.3H10c0-.9-.3-1.7-1-2.3Z"/>' +
        '<path d="M10 19.5h4M10.8 22h2.4"/>',
    },
    {
      name: 'warn', emoji: '⚠️', count: 93, cat: 'status', tone: 'warning', label: 'Warning',
      duotone:
        '<path class="ic-fill" d="M10.3 4.6 2.8 18a2 2 0 0 0 1.7 3h15a2 2 0 0 0 1.7-3L13.7 4.6a2 2 0 0 0-3.4 0Z"/>' +
        '<path d="M10.3 4.6 2.8 18a2 2 0 0 0 1.7 3h15a2 2 0 0 0 1.7-3L13.7 4.6a2 2 0 0 0-3.4 0Z"/>' +
        '<path d="M12 9.5v4.5"/><circle cx="12" cy="17.2" r="0.9" fill="currentColor" stroke="none"/>',
      softcolor:
        '<path d="M10.2 3.8 2.3 18a2.1 2.1 0 0 0 1.8 3.1h15.8a2.1 2.1 0 0 0 1.8-3.1L13.8 3.8a2.1 2.1 0 0 0-3.6 0Z" fill="#F59E0B"/>' +
        '<path d="M12 9v5" fill="none" stroke="#FFFFFF" stroke-width="2.3" stroke-linecap="round"/>' +
        '<circle cx="12" cy="17.2" r="1.3" fill="#FFFFFF"/>',
      mono:
        '<path d="M10.3 4.6 2.8 18a2 2 0 0 0 1.7 3h15a2 2 0 0 0 1.7-3L13.7 4.6a2 2 0 0 0-3.4 0Z"/>' +
        '<path d="M12 9.5v4.5"/><circle cx="12" cy="17.2" r="0.9" fill="currentColor" stroke="none"/>',
    },
    {
      name: 'note', emoji: '📝', count: 48, cat: 'status', tone: 'info', label: 'Note',
      duotone:
        '<rect class="ic-fill" x="4" y="3" width="16" height="18" rx="3"/>' +
        '<rect x="4" y="3" width="16" height="18" rx="3"/>' +
        '<path d="M8 8h8M8 12h8M8 16h5"/>',
      softcolor:
        '<rect x="4" y="3" width="16" height="18" rx="3" fill="#38BDF8"/>' +
        '<rect x="5.5" y="4.5" width="13" height="15" rx="2" fill="#F0F9FF"/>' +
        '<path d="M8.5 9h7M8.5 12.5h7M8.5 16h4.5" fill="none" stroke="#0284C7" stroke-width="1.9" stroke-linecap="round"/>',
      mono:
        '<rect x="4" y="3" width="16" height="18" rx="3"/>' +
        '<path d="M8 8h8M8 12h8M8 16h5"/>',
    },
    {
      name: 'pin', emoji: '📌', count: 25, cat: 'status', tone: 'brand', label: 'Important / Pin',
      duotone:
        '<path class="ic-fill" d="M9 4h6l-1 5 3 3v2H7v-2l3-3-1-5Z"/>' +
        '<path d="M9 4h6l-1 5 3 3v2H7v-2l3-3-1-5Z"/>' +
        '<path d="M12 14v7"/>',
      softcolor:
        '<path d="M12 13.5v7.5" fill="none" stroke="#64748B" stroke-width="2.2" stroke-linecap="round"/>' +
        '<path d="M8.5 4h7l-1.1 5 3.1 3v2H6.5v-2l3.1-3L8.5 4Z" fill="#F43F5E"/>' +
        '<rect x="8" y="3" width="8" height="2.4" rx="1.2" fill="#FB7185"/>',
      mono:
        '<path d="M9 4h6l-1 5 3 3v2H7v-2l3-3-1-5Z"/>' +
        '<path d="M12 14v7"/>',
    },
    {
      name: 'compass', emoji: '🧭', count: 25, cat: 'status', tone: 'info', label: 'Browser Support',
      duotone:
        '<circle class="ic-fill" cx="12" cy="12" r="9"/>' +
        '<circle cx="12" cy="12" r="9"/>' +
        '<polygon points="15.8,8.2 13.4,13.4 8.2,15.8 10.6,10.6" fill="currentColor" fill-opacity="0.28"/>',
      softcolor:
        '<circle cx="12" cy="12" r="10" fill="#0EA5E9"/>' +
        '<circle cx="12" cy="12" r="7.5" fill="#E0F2FE"/>' +
        '<polygon points="16.2,7.8 13.6,13.6 10.4,10.4" fill="#F43F5E"/>' +
        '<polygon points="7.8,16.2 10.4,10.4 13.6,13.6" fill="#334155"/>' +
        '<circle cx="12" cy="12" r="1.2" fill="#FFFFFF"/>',
      mono:
        '<circle cx="12" cy="12" r="9"/>' +
        '<polygon points="15.8,8.2 13.4,13.4 8.2,15.8 10.6,10.6"/>',
    },
    {
      name: 'new', emoji: '🆕', count: 22, cat: 'status', tone: 'violet', label: 'Modern / New',
      duotone:
        '<path class="ic-fill" d="M12 3l2.2 5.2L19.5 10l-5.3 1.8L12 17l-2.2-5.2L4.5 10l5.3-1.8L12 3Z"/>' +
        '<path d="M12 3l2.2 5.2L19.5 10l-5.3 1.8L12 17l-2.2-5.2L4.5 10l5.3-1.8L12 3Z"/>' +
        '<path d="M18.5 16v4M16.5 18h4"/>',
      softcolor:
        '<path d="M12 2.5l2.4 5.6 5.6 2.4-5.6 2.4L12 18.5l-2.4-5.6L4 10.5l5.6-2.4L12 2.5Z" fill="#8B5CF6"/>' +
        '<path d="M18.5 15.5l1 2.2 2.2 1-2.2 1-1 2.2-1-2.2-2.2-1 2.2-1 1-2.2Z" fill="#F59E0B"/>',
      mono:
        '<path d="M12 3l2.2 5.2L19.5 10l-5.3 1.8L12 17l-2.2-5.2L4.5 10l5.3-1.8L12 3Z"/>' +
        '<path d="M18.5 16v4M16.5 18h4"/>',
    },

    // ================= CONTROLS & EDITOR UI =================
    {
      name: 'play', emoji: '▶', count: 80, cat: 'controls', tone: 'brand', label: 'Run / Play',
      duotone:
        '<path class="ic-fill" d="M7 5.2v13.6a1 1 0 0 0 1.5.86l11-6.8a1 1 0 0 0 0-1.72l-11-6.8A1 1 0 0 0 7 5.2Z"/>' +
        '<path d="M7 5.2v13.6a1 1 0 0 0 1.5.86l11-6.8a1 1 0 0 0 0-1.72l-11-6.8A1 1 0 0 0 7 5.2Z"/>',
      softcolor:
        '<circle cx="12" cy="12" r="10" fill="#4F46E5"/>' +
        '<path d="M10 8.3v7.4a.7.7 0 0 0 1.08.6l5.8-3.7a.7.7 0 0 0 0-1.2l-5.8-3.7a.7.7 0 0 0-1.08.6Z" fill="#FFFFFF"/>',
      mono:
        '<path d="M7 5.2v13.6a1 1 0 0 0 1.5.86l11-6.8a1 1 0 0 0 0-1.72l-11-6.8A1 1 0 0 0 7 5.2Z"/>',
    },
    {
      name: 'pause', emoji: '⏸', count: 15, cat: 'controls', tone: 'brand', label: 'Pause',
      duotone:
        '<rect class="ic-fill" x="6" y="4.5" width="4.2" height="15" rx="1.4"/>' +
        '<rect class="ic-fill" x="13.8" y="4.5" width="4.2" height="15" rx="1.4"/>' +
        '<rect x="6" y="4.5" width="4.2" height="15" rx="1.4"/>' +
        '<rect x="13.8" y="4.5" width="4.2" height="15" rx="1.4"/>',
      softcolor:
        '<circle cx="12" cy="12" r="10" fill="#6366F1"/>' +
        '<rect x="8.5" y="7.5" width="2.6" height="9" rx="1.2" fill="#FFFFFF"/>' +
        '<rect x="12.9" y="7.5" width="2.6" height="9" rx="1.2" fill="#FFFFFF"/>',
      mono:
        '<rect x="6" y="4.5" width="4.2" height="15" rx="1.4"/>' +
        '<rect x="13.8" y="4.5" width="4.2" height="15" rx="1.4"/>',
    },
    {
      name: 'reset', emoji: '↺', count: 40, cat: 'controls', tone: 'neutral', label: 'Reset / Replay',
      duotone:
        '<circle class="ic-fill" cx="12" cy="12" r="7.5"/>' +
        '<path d="M4.5 11.5a7.5 7.5 0 1 1 2 5.3"/>' +
        '<path d="M4.5 6.5v5h5"/>',
      softcolor:
        '<circle cx="12" cy="12" r="10" fill="#E2E8F0"/>' +
        '<path d="M7.5 11.5a4.8 4.8 0 1 1 1.4 3.5" fill="none" stroke="#334155" stroke-width="2.1" stroke-linecap="round"/>' +
        '<path d="M7.2 8.2v3.6h3.6" fill="none" stroke="#334155" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>',
      mono:
        '<path d="M4.5 11.5a7.5 7.5 0 1 1 2 5.3"/>' +
        '<path d="M4.5 6.5v5h5"/>',
    },
    {
      name: 'copy', emoji: '📋', count: 11, cat: 'controls', tone: 'neutral', label: 'Copy Code',
      duotone:
        '<rect class="ic-fill" x="9" y="9" width="11" height="11" rx="2.2"/>' +
        '<rect x="9" y="9" width="11" height="11" rx="2.2"/>' +
        '<path d="M5 15H4.8A1.8 1.8 0 0 1 3 13.2V4.8A1.8 1.8 0 0 1 4.8 3h8.4A1.8 1.8 0 0 1 15 4.8V5"/>',
      softcolor:
        '<rect x="4" y="3.5" width="11" height="13" rx="2.2" fill="#94A3B8"/>' +
        '<rect x="8.5" y="7.5" width="11.5" height="13" rx="2.2" fill="#6366F1"/>' +
        '<path d="M11.5 12h5.5M11.5 15.5h3.5" fill="none" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round"/>',
      mono:
        '<rect x="9" y="9" width="11" height="11" rx="2.2"/>' +
        '<path d="M5 15H4.8A1.8 1.8 0 0 1 3 13.2V4.8A1.8 1.8 0 0 1 4.8 3h8.4A1.8 1.8 0 0 1 15 4.8V5"/>',
    },
    {
      name: 'sun', emoji: '☀️', count: 8, cat: 'controls', tone: 'warning', label: 'Light Mode',
      duotone:
        '<circle class="ic-fill" cx="12" cy="12" r="4.2"/>' +
        '<circle cx="12" cy="12" r="4.2"/>' +
        '<path d="M12 2.8v2.2M12 19v2.2M4.8 4.8l1.6 1.6M17.6 17.6l1.6 1.6M2.8 12H5M19 12h2.2M4.8 19.2l1.6-1.6M17.6 6.4l1.6-1.6"/>',
      softcolor:
        '<circle cx="12" cy="12" r="5" fill="#F59E0B"/>' +
        '<path d="M12 2.5v2.3M12 19.2v2.3M4.8 4.8l1.6 1.6M17.6 17.6l1.6 1.6M2.5 12h2.3M19.2 12h2.3M4.8 19.2l1.6-1.6M17.6 6.4l1.6-1.6" fill="none" stroke="#FBBF24" stroke-width="2.2" stroke-linecap="round"/>',
      mono:
        '<circle cx="12" cy="12" r="4.2"/>' +
        '<path d="M12 2.8v2.2M12 19v2.2M4.8 4.8l1.6 1.6M17.6 17.6l1.6 1.6M2.8 12H5M19 12h2.2M4.8 19.2l1.6-1.6M17.6 6.4l1.6-1.6"/>',
    },
    {
      name: 'moon', emoji: '🌙', count: 8, cat: 'controls', tone: 'brand', label: 'Dark Mode',
      duotone:
        '<path class="ic-fill" d="M20 14.5A8.2 8.2 0 1 1 9.5 4a6.6 6.6 0 0 0 10.5 10.5Z"/>' +
        '<path d="M20 14.5A8.2 8.2 0 1 1 9.5 4a6.6 6.6 0 0 0 10.5 10.5Z"/>',
      softcolor:
        '<path d="M20.2 14.6A8.5 8.5 0 1 1 9.4 3.8a6.8 6.8 0 0 0 10.8 10.8Z" fill="#6366F1"/>' +
        '<circle cx="16.5" cy="6.5" r="1.4" fill="#FBBF24"/>' +
        '<circle cx="19.5" cy="9.8" r="0.9" fill="#FDE68A"/>',
      mono:
        '<path d="M20 14.5A8.2 8.2 0 1 1 9.5 4a6.6 6.6 0 0 0 10.5 10.5Z"/>',
    },
    {
      name: 'turtle', emoji: '🐢', count: 8, cat: 'controls', tone: 'success', label: 'Slow Speed',
      duotone:
        '<path class="ic-fill" d="M4.5 15a6.5 6.5 0 0 1 13 0Z"/>' +
        '<path d="M4.5 15a6.5 6.5 0 0 1 13 0H4.5Z"/>' +
        '<path d="M17.5 13.5h2a1.5 1.5 0 0 1 0 3h-2M7 15v2.5M15 15v2.5M3 15h1.5"/>',
      softcolor:
        '<path d="M4 15.2a6.8 6.8 0 0 1 13.6 0H4Z" fill="#059669"/>' +
        '<path d="M7.5 11.5c1.5-1.2 4.5-1.2 6 0" fill="none" stroke="#6EE7B7" stroke-width="1.5" stroke-linecap="round"/>' +
        '<circle cx="19.5" cy="14.2" r="2.2" fill="#34D399"/>' +
        '<circle cx="20.1" cy="13.7" r="0.55" fill="#0F172A"/>' +
        '<rect x="6" y="15.2" width="2.4" height="2.8" rx="1" fill="#34D399"/>' +
        '<rect x="13.5" y="15.2" width="2.4" height="2.8" rx="1" fill="#34D399"/>',
      mono:
        '<path d="M4.5 15a6.5 6.5 0 0 1 13 0H4.5Z"/>' +
        '<path d="M17.5 13.5h2a1.5 1.5 0 0 1 0 3h-2M7 15v2.5M15 15v2.5"/>',
    },
    {
      name: 'rabbit', emoji: '🐇', count: 8, cat: 'controls', tone: 'brand', label: 'Fast Speed',
      duotone:
        '<path class="ic-fill" d="M5 17c0-3.3 2.7-6 6-6h2c2.2 0 4 1.8 4 4v2H5Z"/>' +
        '<path d="M5 17c0-3.3 2.7-6 6-6h2c2.2 0 4 1.8 4 4v2H5Z"/>' +
        '<path d="M13 11V5.2a1.3 1.3 0 0 1 2.5-.4L16.5 11M16.5 11l1.5-4.5"/>' +
        '<circle cx="4.2" cy="15.5" r="1.4"/>',
      softcolor:
        '<path d="M13 11.5V4.8a1.5 1.5 0 0 1 2.9-.4L17 11.5" fill="#A5B4FC"/>' +
        '<path d="M15.8 11.5l1.8-5a1.3 1.3 0 0 1 2.4.9l-1.5 4.8" fill="#818CF8"/>' +
        '<path d="M5.5 17.5c0-3.6 2.8-6.5 6.4-6.5h2.3c2.5 0 4.5 2 4.5 4.5v2H5.5Z" fill="#6366F1"/>' +
        '<circle cx="4.4" cy="15.8" r="1.8" fill="#C7D2FE"/>' +
        '<circle cx="15.8" cy="13.8" r="0.8" fill="#FFFFFF"/>',
      mono:
        '<path d="M5 17c0-3.3 2.7-6 6-6h2c2.2 0 4 1.8 4 4v2H5Z"/>' +
        '<path d="M13 11V5.2a1.3 1.3 0 0 1 2.5-.4L16.5 11M16.5 11l1.5-4.5"/>' +
        '<circle cx="4.2" cy="15.5" r="1.4"/>',
    },

    // ================= TOPICS & LESSON HEADINGS =================
    {
      name: 'globe', emoji: '🌐', count: 13, cat: 'topics', tone: 'info', label: 'Web / Network',
      duotone:
        '<circle class="ic-fill" cx="12" cy="12" r="9"/>' +
        '<circle cx="12" cy="12" r="9"/>' +
        '<ellipse cx="12" cy="12" rx="4" ry="9"/>' +
        '<path d="M3.5 9.5h17M3.5 14.5h17"/>',
      softcolor:
        '<circle cx="12" cy="12" r="10" fill="#0EA5E9"/>' +
        '<ellipse cx="12" cy="12" rx="4.5" ry="9.5" fill="none" stroke="#BAE6FD" stroke-width="1.6"/>' +
        '<path d="M2.8 9.2h18.4M2.8 14.8h18.4" fill="none" stroke="#BAE6FD" stroke-width="1.6"/>',
      mono:
        '<circle cx="12" cy="12" r="9"/>' +
        '<ellipse cx="12" cy="12" rx="4" ry="9"/>' +
        '<path d="M3.5 9.5h17M3.5 14.5h17"/>',
    },
    {
      name: 'palette', emoji: '🎨', count: 15, cat: 'topics', tone: 'violet', label: 'CSS / Styling',
      duotone:
        '<path class="ic-fill" d="M12 3a9 9 0 0 0 0 18h1.5a2.2 2.2 0 0 0 1.6-3.7 1.8 1.8 0 0 1 1.3-3H18a3 3 0 0 0 3-3A8.5 8.5 0 0 0 12 3Z"/>' +
        '<path d="M12 3a9 9 0 0 0 0 18h1.5a2.2 2.2 0 0 0 1.6-3.7 1.8 1.8 0 0 1 1.3-3H18a3 3 0 0 0 3-3A8.5 8.5 0 0 0 12 3Z"/>' +
        '<circle cx="8" cy="10.5" r="1" fill="currentColor"/><circle cx="11.5" cy="7.5" r="1" fill="currentColor"/><circle cx="15.5" cy="9" r="1" fill="currentColor"/>',
      softcolor:
        '<path d="M12 2.8a9.2 9.2 0 0 0 0 18.4h1.6a2.2 2.2 0 0 0 1.6-3.7 1.8 1.8 0 0 1 1.3-3H18a3.2 3.2 0 0 0 3.2-3.2A8.8 8.8 0 0 0 12 2.8Z" fill="#8B5CF6"/>' +
        '<circle cx="8" cy="11" r="1.5" fill="#FDE047"/>' +
        '<circle cx="11.5" cy="7.3" r="1.5" fill="#FB7185"/>' +
        '<circle cx="16" cy="9" r="1.5" fill="#34D399"/>' +
        '<circle cx="8.5" cy="15.5" r="1.4" fill="#38BDF8"/>',
      mono:
        '<path d="M12 3a9 9 0 0 0 0 18h1.5a2.2 2.2 0 0 0 1.6-3.7 1.8 1.8 0 0 1 1.3-3H18a3 3 0 0 0 3-3A8.5 8.5 0 0 0 12 3Z"/>' +
        '<circle cx="8" cy="10.5" r="1" fill="currentColor"/><circle cx="11.5" cy="7.5" r="1" fill="currentColor"/><circle cx="15.5" cy="9" r="1" fill="currentColor"/>',
    },
    {
      name: 'bolt', emoji: '⚡', count: 15, cat: 'topics', tone: 'warning', label: 'Async / Events',
      duotone:
        '<polygon class="ic-fill" points="13,2.5 4.8,13.5 11.2,13.5 10.4,21.5 19.2,10.5 12.8,10.5"/>' +
        '<polygon points="13,2.5 4.8,13.5 11.2,13.5 10.4,21.5 19.2,10.5 12.8,10.5"/>',
      softcolor:
        '<polygon points="13.5,2 4.5,13.5 11.2,13.5 10,22 19.5,10.2 12.8,10.2" fill="#F59E0B"/>' +
        '<polygon points="13.5,2 9.5,10.2 12.8,10.2" fill="#FDE68A"/>',
      mono:
        '<polygon points="13,2.5 4.8,13.5 11.2,13.5 10.4,21.5 19.2,10.5 12.8,10.5"/>',
    },
    {
      name: 'target', emoji: '🎯', count: 25, cat: 'topics', tone: 'danger', label: 'Selectors / Goals',
      duotone:
        '<circle class="ic-fill" cx="12" cy="12" r="9"/>' +
        '<circle cx="12" cy="12" r="9"/>' +
        '<circle cx="12" cy="12" r="5"/>' +
        '<circle cx="12" cy="12" r="1.5" fill="currentColor"/>',
      softcolor:
        '<circle cx="12" cy="12" r="10" fill="#F43F5E"/>' +
        '<circle cx="12" cy="12" r="6.6" fill="#FFFFFF"/>' +
        '<circle cx="12" cy="12" r="3.4" fill="#F43F5E"/>',
      mono:
        '<circle cx="12" cy="12" r="9"/>' +
        '<circle cx="12" cy="12" r="5"/>' +
        '<circle cx="12" cy="12" r="1.5" fill="currentColor"/>',
    },
    {
      name: 'search', emoji: '🔍', count: 21, cat: 'topics', tone: 'brand', label: 'Inspect / Search',
      duotone:
        '<circle class="ic-fill" cx="10.8" cy="10.8" r="6.8"/>' +
        '<circle cx="10.8" cy="10.8" r="6.8"/>' +
        '<path d="M16 16l4.8 4.8"/>',
      softcolor:
        '<path d="M15.8 15.8l5 5" fill="none" stroke="#475569" stroke-width="2.8" stroke-linecap="round"/>' +
        '<circle cx="10.8" cy="10.8" r="7.2" fill="#6366F1"/>' +
        '<circle cx="10.8" cy="10.8" r="4.8" fill="#E0E7FF"/>',
      mono:
        '<circle cx="10.8" cy="10.8" r="6.8"/>' +
        '<path d="M16 16l4.8 4.8"/>',
    },
    {
      name: 'book', emoji: '📚', count: 21, cat: 'topics', tone: 'brand', label: 'Summary / Docs',
      duotone:
        '<path class="ic-fill" d="M4 5.5A2.5 2.5 0 0 1 6.5 3H12v17H6.5A2.5 2.5 0 0 0 4 22V5.5Z"/>' +
        '<path class="ic-fill" d="M20 5.5A2.5 2.5 0 0 0 17.5 3H12v17h5.5A2.5 2.5 0 0 1 20 22V5.5Z"/>' +
        '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H12v17H6.5A2.5 2.5 0 0 0 4 22V5.5ZM20 5.5A2.5 2.5 0 0 0 17.5 3H12v17h5.5A2.5 2.5 0 0 1 20 22V5.5Z"/>',
      softcolor:
        '<path d="M3.5 5.5A2.5 2.5 0 0 1 6 3h6v17H6a2.5 2.5 0 0 0-2.5 2V5.5Z" fill="#4F46E5"/>' +
        '<path d="M20.5 5.5A2.5 2.5 0 0 0 18 3h-6v17h6a2.5 2.5 0 0 1 2.5 2V5.5Z" fill="#818CF8"/>' +
        '<path d="M6.5 7.5h3M6.5 11h3M14.5 7.5h3M14.5 11h3" fill="none" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round"/>',
      mono:
        '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H12v17H6.5A2.5 2.5 0 0 0 4 22V5.5ZM20 5.5A2.5 2.5 0 0 0 17.5 3H12v17h5.5A2.5 2.5 0 0 1 20 22V5.5Z"/>',
    },
    {
      name: 'speaker', emoji: '🔊', count: 20, cat: 'topics', tone: 'info', label: 'Screen Reader / Audio',
      duotone:
        '<polygon class="ic-fill" points="4,9 8.5,9 13.5,5 13.5,19 8.5,15 4,15"/>' +
        '<polygon points="4,9 8.5,9 13.5,5 13.5,19 8.5,15 4,15"/>' +
        '<path d="M16.8 8.8a4.5 4.5 0 0 1 0 6.4M19.5 6.2a8 8 0 0 1 0 11.6"/>',
      softcolor:
        '<path d="M4 9.5a1.5 1.5 0 0 1 1.5-1.5H9l4.5-3.6a.8.8 0 0 1 1.3.6v14a.8.8 0 0 1-1.3.6L9 16H5.5A1.5 1.5 0 0 1 4 14.5v-5Z" fill="#0EA5E9"/>' +
        '<path d="M17.5 8.8a4.5 4.5 0 0 1 0 6.4M20 6.2a8 8 0 0 1 0 11.6" fill="none" stroke="#38BDF8" stroke-width="2" stroke-linecap="round"/>',
      mono:
        '<polygon points="4,9 8.5,9 13.5,5 13.5,19 8.5,15 4,15"/>' +
        '<path d="M16.8 8.8a4.5 4.5 0 0 1 0 6.4M19.5 6.2a8 8 0 0 1 0 11.6"/>',
    },
    {
      name: 'file', emoji: '📄', count: 16, cat: 'topics', tone: 'neutral', label: 'Code File',
      duotone:
        '<path class="ic-fill" d="M6 3h8l5 5v13a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 21V4.5A1.5 1.5 0 0 1 6 3Z"/>' +
        '<path d="M14 3H6.5A1.5 1.5 0 0 0 5 4.5v15A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5V8l-5-5Z"/>' +
        '<path d="M14 3v5h5M8.5 13h7M8.5 16.5h4.5"/>',
      softcolor:
        '<path d="M5 4.5A2 2 0 0 1 7 2.5h7l5 5v12a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-15Z" fill="#E2E8F0"/>' +
        '<path d="M14 2.5v5h5l-5-5Z" fill="#94A3B8"/>' +
        '<path d="M8.5 12h7M8.5 15.5h5" fill="none" stroke="#475569" stroke-width="1.8" stroke-linecap="round"/>',
      mono:
        '<path d="M14 3H6.5A1.5 1.5 0 0 0 5 4.5v15A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5V8l-5-5Z"/>' +
        '<path d="M14 3v5h5M8.5 13h7M8.5 16.5h4.5"/>',
    },
    {
      name: 'lock', emoji: '🔒', count: 13, cat: 'topics', tone: 'success', label: 'HTTPS / Security',
      duotone:
        '<rect class="ic-fill" x="5" y="10.5" width="14" height="10" rx="2.5"/>' +
        '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/>' +
        '<path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>' +
        '<circle cx="12" cy="15.5" r="1.1" fill="currentColor"/>',
      softcolor:
        '<path d="M8 11V7.5a4 4 0 0 1 8 0V11" fill="none" stroke="#64748B" stroke-width="2.4" stroke-linecap="round"/>' +
        '<rect x="4.5" y="10.5" width="15" height="10.5" rx="2.8" fill="#10B981"/>' +
        '<circle cx="12" cy="15.5" r="1.5" fill="#FFFFFF"/>',
      mono:
        '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/>' +
        '<path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>' +
        '<circle cx="12" cy="15.5" r="1.1" fill="currentColor"/>',
    },
    {
      name: 'monitor', emoji: '🖥️', count: 12, cat: 'topics', tone: 'brand', label: 'Preview / Console',
      duotone:
        '<rect class="ic-fill" x="3" y="4" width="18" height="12.5" rx="2.2"/>' +
        '<rect x="3" y="4" width="18" height="12.5" rx="2.2"/>' +
        '<path d="M8.5 20.5h7M12 16.5v4"/>',
      softcolor:
        '<path d="M12 16v4M8.2 20h7.6" fill="none" stroke="#64748B" stroke-width="2.2" stroke-linecap="round"/>' +
        '<rect x="2.5" y="3.5" width="19" height="13" rx="2.5" fill="#334155"/>' +
        '<rect x="4.5" y="5.5" width="15" height="9" rx="1.2" fill="#38BDF8"/>',
      mono:
        '<rect x="3" y="4" width="18" height="12.5" rx="2.2"/>' +
        '<path d="M8.5 20.5h7M12 16.5v4"/>',
    },
    {
      name: 'eye', emoji: '👁️', count: 11, cat: 'topics', tone: 'info', label: 'Visual / Inspect',
      duotone:
        '<path class="ic-fill" d="M2.5 12S6 6 12 6s9.5 6 9.5 6-3.5 6-9.5 6S2.5 12 2.5 12Z"/>' +
        '<path d="M2.5 12S6 6 12 6s9.5 6 9.5 6-3.5 6-9.5 6S2.5 12 2.5 12Z"/>' +
        '<circle cx="12" cy="12" r="2.8"/>',
      softcolor:
        '<path d="M2 12S5.8 5.8 12 5.8 22 12 22 12s-3.8 6.2-10 6.2S2 12 2 12Z" fill="#BAE6FD"/>' +
        '<circle cx="12" cy="12" r="4" fill="#0284C7"/>' +
        '<circle cx="12" cy="12" r="1.7" fill="#0F172A"/>' +
        '<circle cx="13.2" cy="10.8" r="0.8" fill="#FFFFFF"/>',
      mono:
        '<path d="M2.5 12S6 6 12 6s9.5 6 9.5 6-3.5 6-9.5 6S2.5 12 2.5 12Z"/>' +
        '<circle cx="12" cy="12" r="2.8"/>',
    },
    {
      name: 'folder', emoji: '📁', count: 11, cat: 'topics', tone: 'warning', label: 'Files / Structure',
      duotone:
        '<path class="ic-fill" d="M3 6.5A2 2 0 0 1 5 4.5h4.2l2 2.2H19a2 2 0 0 1 2 2v8.8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-11Z"/>' +
        '<path d="M3 6.5A2 2 0 0 1 5 4.5h4.2l2 2.2H19a2 2 0 0 1 2 2v8.8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-11Z"/>',
      softcolor:
        '<path d="M3 6.5A2.2 2.2 0 0 1 5.2 4.3h4.2l2 2.2H18.8A2.2 2.2 0 0 1 21 8.7v8.8a2.2 2.2 0 0 1-2.2 2.2H5.2A2.2 2.2 0 0 1 3 17.5v-11Z" fill="#F59E0B"/>' +
        '<rect x="3" y="9" width="18" height="10.7" rx="2" fill="#FBBF24"/>',
      mono:
        '<path d="M3 6.5A2 2 0 0 1 5 4.5h4.2l2 2.2H19a2 2 0 0 1 2 2v8.8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-11Z"/>',
    },
    {
      name: 'box', emoji: '📦', count: 10, cat: 'topics', tone: 'brand', label: 'Box Model / Packets',
      duotone:
        '<path class="ic-fill" d="M12 2.8 20 7.2v9.6L12 21.2 4 16.8V7.2L12 2.8Z"/>' +
        '<path d="M12 2.8 20 7.2v9.6L12 21.2 4 16.8V7.2L12 2.8Z"/>' +
        '<path d="M4 7.2 12 11.6 20 7.2M12 11.6v9.6"/>',
      softcolor:
        '<polygon points="12,2.5 20.5,7 12,11.5 3.5,7" fill="#FBBF24"/>' +
        '<polygon points="3.5,7 12,11.5 12,21.5 3.5,17" fill="#D97706"/>' +
        '<polygon points="20.5,7 12,11.5 12,21.5 20.5,17" fill="#F59E0B"/>',
      mono:
        '<path d="M12 2.8 20 7.2v9.6L12 21.2 4 16.8V7.2L12 2.8Z"/>' +
        '<path d="M4 7.2 12 11.6 20 7.2M12 11.6v9.6"/>',
    },
    {
      name: 'shuffle', emoji: '🔀', count: 9, cat: 'topics', tone: 'violet', label: 'Promises / Flow',
      duotone:
        '<path d="M16 4h4v4M4 19 20 4M16 20h4v-4M14 14l6 6M4 5l5.5 5.5"/>' +
        '<circle class="ic-fill" cx="12" cy="12" r="8.5" stroke="none"/>',
      softcolor:
        '<circle cx="12" cy="12" r="10" fill="#8B5CF6"/>' +
        '<path d="M15.5 7h2.8v2.8M6.5 17 18 7.3M15.5 17h2.8v-2.8M13.3 13.3l4.7 3.7M6.5 7.3l4 3.5" fill="none" stroke="#FFFFFF" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>',
      mono:
        '<path d="M16 4h4v4M4 19 20 4M16 20h4v-4M14 14l6 6M4 5l5.5 5.5"/>',
    },
    {
      name: 'image', emoji: '🖼️', count: 9, cat: 'topics', tone: 'success', label: 'Images / Media',
      duotone:
        '<rect class="ic-fill" x="3" y="4" width="18" height="16" rx="2.5"/>' +
        '<rect x="3" y="4" width="18" height="16" rx="2.5"/>' +
        '<circle cx="8.5" cy="9.2" r="1.4"/>' +
        '<path d="M21 16l-5-5-4.5 4.5L9 13l-6 5"/>',
      softcolor:
        '<rect x="2.5" y="4" width="19" height="16" rx="2.8" fill="#38BDF8"/>' +
        '<circle cx="8.2" cy="9" r="2" fill="#FDE047"/>' +
        '<path d="M2.5 17.2 8.2 12l3.5 3.2L15.8 11l5.7 5.8v1.2a2 2 0 0 1-2 2h-15a2 2 0 0 1-2-2v-.8Z" fill="#10B981"/>',
      mono:
        '<rect x="3" y="4" width="18" height="16" rx="2.5"/>' +
        '<circle cx="8.5" cy="9.2" r="1.4"/>' +
        '<path d="M21 16l-5-5-4.5 4.5L9 13l-6 5"/>',
    },
    {
      name: 'rocket', emoji: '🚀', count: 12, cat: 'topics', tone: 'brand', label: 'Launch / React',
      duotone:
        '<path class="ic-fill" d="M14.5 4.5c2.8-1 5.2-1 5.2-1s0 2.4-1 5.2c-1 2.7-3.4 5.3-6.4 6.8L8.5 11.7c1.5-3 4.1-6.2 6-7.2Z"/>' +
        '<path d="M14.5 4.5c2.8-1 5.2-1 5.2-1s0 2.4-1 5.2c-1 2.7-3.4 5.3-6.4 6.8L8.5 11.7c1.5-3 4.1-6.2 6-7.2Z"/>' +
        '<path d="M8.5 11.7 5 12.5 3.5 16l3.3-.7M12.3 15.5l-.8 3.5-3.5 1.5.7-3.3"/>' +
        '<circle cx="14.5" cy="9.5" r="1.2" fill="currentColor"/>',
      softcolor:
        '<path d="M5.5 18.5c-1.8.8-2.5.5-2.5.5s-.3-.7.5-2.5c.6-1.2 1.8-1.5 2.7-.6.9.9.6 2-.7 2.6Z" fill="#F59E0B"/>' +
        '<path d="M8.5 11.7 4.8 12.5 3.5 15.8l3.5-.8M12.3 15.5l-.8 3.7-3.3 1.3.8-3.5" fill="#F43F5E"/>' +
        '<path d="M14.4 4.2c3-1.1 5.6-1.2 5.6-1.2s-.1 2.6-1.2 5.6c-1.1 2.8-3.6 5.4-6.5 6.9L8.5 11.7c1.5-2.9 4.1-6.4 5.9-7.5Z" fill="#6366F1"/>' +
        '<circle cx="14.6" cy="9.4" r="1.7" fill="#E0E7FF"/>',
      mono:
        '<path d="M14.5 4.5c2.8-1 5.2-1 5.2-1s0 2.4-1 5.2c-1 2.7-3.4 5.3-6.4 6.8L8.5 11.7c1.5-3 4.1-6.2 6-7.2Z"/>' +
        '<path d="M8.5 11.7 5 12.5 3.5 16l3.3-.7M12.3 15.5l-.8 3.5-3.5 1.5.7-3.3"/>' +
        '<circle cx="14.5" cy="9.5" r="1.2" fill="currentColor"/>',
    },
  ];

  const byName = Object.fromEntries(ICONS.map((ic) => [ic.name, ic]));

  function renderIcon(name, style, extraClass = '') {
    const ic = byName[name];
    if (!ic) return '';
    if (style === 'emoji') {
      return `<span class="fa-emoji ${extraClass}" aria-hidden="true">${ic.emoji}</span>`;
    }
    const toneClass = style === 'duotone' ? ` tone-${ic.tone}` : '';
    return (
      `<svg class="fa-ic fa-ic-${style}${toneClass} ${extraClass}" viewBox="0 0 24 24" aria-hidden="true">` +
        ic[style] +
      `</svg>`
    );
  }

  return { ICONS, byName, renderIcon };
})();
