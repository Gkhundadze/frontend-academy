/**
 * Frontend Academy — Custom Soft Flat Color Icon Library
 * ------------------------------------------------------
 * Single source of truth for all UI & documentation icons.
 * Injects one hidden inline SVG <symbol> sprite into the document (works on
 * HTTPS, localhost, offline and file:// without CORS issues) and registers
 * the <fa-icon name="..."> Custom Element.
 *
 * Usage in HTML:
 *   <fa-icon name="tip"></fa-icon>
 *   <h1><fa-icon name="bolt" badge></fa-icon> Asynchronous JavaScript</h1>
 *
 * Usage in JS:
 *   FaIcons.html('play')  // -> '<fa-icon name="play"></fa-icon>'
 */
(function () {
  'use strict';

  const SPRITE_ID = 'fa-icon-sprite';

  // 84 custom Soft Flat Color icons (24×24 viewBox, no url(#) gradients so
  // <use href="#..."> renders identically across Chrome, Firefox & Safari)
  const SYMBOLS = {
    // ================= 1. STATUS, CALLOUTS & FEEDBACK =================
    check:
      '<circle cx="12" cy="12" r="10" fill="#10B981"/>' +
      '<circle cx="12" cy="12" r="7.4" fill="#34D399" opacity="0.35"/>' +
      '<path d="M8.2 12.4l2.5 2.6 5.2-5.6" fill="none" stroke="#FFFFFF" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>',

    cross:
      '<circle cx="12" cy="12" r="10" fill="#F43F5E"/>' +
      '<path d="M9 9l6 6M15 9l-6 6" fill="none" stroke="#FFFFFF" stroke-width="2.3" stroke-linecap="round"/>',

    tip:
      '<path d="M8.8 14.4A6.2 6.2 0 1 1 15.2 14.4c-.7.6-1.1 1.5-1.2 2.4h-4c-.1-.9-.5-1.8-1.2-2.4Z" fill="#FBBF24"/>' +
      '<path d="M10.5 7.5a3.2 3.2 0 0 1 3.8 1.2" fill="none" stroke="#FEF3C7" stroke-width="1.8" stroke-linecap="round"/>' +
      '<rect x="9.5" y="16.8" width="5" height="2.4" rx="1" fill="#64748B"/>' +
      '<path d="M10.3 20.5h3.4a1 1 0 0 1-1 1h-1.4a1 1 0 0 1-1-1Z" fill="#475569"/>',

    warn:
      '<path d="M10.2 3.8 2.3 18a2.1 2.1 0 0 0 1.8 3.1h15.8a2.1 2.1 0 0 0 1.8-3.1L13.8 3.8a2.1 2.1 0 0 0-3.6 0Z" fill="#F59E0B"/>' +
      '<path d="M12 9v5" fill="none" stroke="#FFFFFF" stroke-width="2.3" stroke-linecap="round"/>' +
      '<circle cx="12" cy="17.2" r="1.3" fill="#FFFFFF"/>',

    stop:
      '<circle cx="12" cy="12" r="10" fill="#E11D48"/>' +
      '<rect x="6.5" y="10.4" width="11" height="3.2" rx="1.6" fill="#FFFFFF"/>',

    note:
      '<rect x="4" y="3" width="16" height="18" rx="3" fill="#38BDF8"/>' +
      '<rect x="5.6" y="4.6" width="12.8" height="14.8" rx="2" fill="#F0F9FF"/>' +
      '<path d="M8.5 9h7M8.5 12.5h7M8.5 16h4.5" fill="none" stroke="#0284C7" stroke-width="1.9" stroke-linecap="round"/>',

    info:
      '<circle cx="12" cy="12" r="10" fill="#0EA5E9"/>' +
      '<circle cx="12" cy="7.6" r="1.3" fill="#FFFFFF"/>' +
      '<path d="M12 11v5.5" fill="none" stroke="#FFFFFF" stroke-width="2.3" stroke-linecap="round"/>',

    question:
      '<circle cx="12" cy="12" r="10" fill="#6366F1"/>' +
      '<path d="M9.6 9.3a2.6 2.6 0 0 1 4.9 1.1c0 1.6-2.5 2-2.5 3.4" fill="none" stroke="#FFFFFF" stroke-width="2.1" stroke-linecap="round"/>' +
      '<circle cx="12" cy="17.2" r="1.25" fill="#FFFFFF"/>',

    pin:
      '<path d="M12 13.5v7.5" fill="none" stroke="#64748B" stroke-width="2.2" stroke-linecap="round"/>' +
      '<path d="M8.5 4h7l-1.1 5 3.1 3v2H6.5v-2l3.1-3L8.5 4Z" fill="#F43F5E"/>' +
      '<rect x="8" y="3" width="8" height="2.4" rx="1.2" fill="#FB7185"/>',

    compass:
      '<circle cx="12" cy="12" r="10" fill="#0EA5E9"/>' +
      '<circle cx="12" cy="12" r="7.5" fill="#E0F2FE"/>' +
      '<polygon points="16.2,7.8 13.6,13.6 10.4,10.4" fill="#F43F5E"/>' +
      '<polygon points="7.8,16.2 10.4,10.4 13.6,13.6" fill="#334155"/>' +
      '<circle cx="12" cy="12" r="1.2" fill="#FFFFFF"/>',

    sparkle:
      '<path d="M12 2.5l2.4 5.6 5.6 2.4-5.6 2.4L12 18.5l-2.4-5.6L4 10.5l5.6-2.4L12 2.5Z" fill="#8B5CF6"/>' +
      '<path d="M18.5 15.5l1 2.2 2.2 1-2.2 1-1 2.2-1-2.2-2.2-1 2.2-1 1-2.2Z" fill="#F59E0B"/>',

    star:
      '<path d="M12 2.8l2.8 5.7 6.3.9-4.5 4.4 1.1 6.2L12 17l-5.7 3 1.1-6.2-4.5-4.4 6.3-.9L12 2.8Z" fill="#F59E0B"/>' +
      '<path d="M12 5.4l1.7 3.6 3.9.6-2.8 2.7.7 3.8-3.5-1.9V5.4Z" fill="#FDE68A" opacity="0.5"/>',

    flame:
      '<path d="M12.5 2.5c.8 3.6-2.3 5.2-2.3 8.2 0 1.3.9 2.2 2 2.2 1.5 0 2.3-1.4 2.2-3.2 2.8 1.6 4.6 4.4 4.6 7.3a7 7 0 0 1-14 0c0-4.3 3.4-7.6 7.5-14.5Z" fill="#F97316"/>' +
      '<path d="M12 12.2c2.1 1.4 3.2 3.1 3.2 5a3.2 3.2 0 0 1-6.4 0c0-1.9 1.2-3.4 3.2-5Z" fill="#FDE047"/>',

    shield:
      '<path d="M12 2.5 4.5 5.6v5.8c0 5.1 3.2 8.7 7.5 10.3 4.3-1.6 7.5-5.2 7.5-10.3V5.6L12 2.5Z" fill="#4F46E5"/>' +
      '<path d="M12 4.8v14.5c3-1.3 5.3-4.1 5.3-7.9V7L12 4.8Z" fill="#818CF8" opacity="0.5"/>' +
      '<path d="M9 12l2 2.2 4.2-4.4" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',

    lock:
      '<path d="M8 11V7.5a4 4 0 0 1 8 0V11" fill="none" stroke="#64748B" stroke-width="2.4" stroke-linecap="round"/>' +
      '<rect x="4.5" y="10.5" width="15" height="10.5" rx="2.8" fill="#10B981"/>' +
      '<circle cx="12" cy="15.5" r="1.5" fill="#FFFFFF"/>',

    key:
      '<circle cx="8.5" cy="12" r="4.8" fill="#F59E0B"/>' +
      '<circle cx="8.5" cy="12" r="2" fill="#FEF3C7"/>' +
      '<path d="M13 12h8M17.5 12v3M20.5 12v2.4" fill="none" stroke="#D97706" stroke-width="2.3" stroke-linecap="round"/>',

    trophy:
      '<path d="M7 4h10v6a5 5 0 0 1-10 0V4Z" fill="#F59E0B"/>' +
      '<path d="M7 5.5H4.5a1.5 1.5 0 0 0-1.5 1.5v1a3.5 3.5 0 0 0 3.5 3.5H7M17 5.5h2.5A1.5 1.5 0 0 1 21 7v1a3.5 3.5 0 0 1-3.5 3.5H17" fill="none" stroke="#FBBF24" stroke-width="2"/>' +
      '<rect x="10.5" y="14.5" width="3" height="3.5" fill="#D97706"/>' +
      '<rect x="7.5" y="18" width="9" height="2.6" rx="1.2" fill="#B45309"/>',

    crown:
      '<path d="M3 17.5 5 7.5l4.5 4.2L12 5.5l2.5 6.2L19 7.5l2 10H3Z" fill="#F59E0B"/>' +
      '<rect x="3" y="17.5" width="18" height="2.8" rx="1.2" fill="#D97706"/>' +
      '<circle cx="12" cy="14" r="1.3" fill="#FEF3C7"/>',

    // ================= 2. CONTROLS, PLAYBACK & EDITOR =================
    play:
      '<circle cx="12" cy="12" r="10" fill="#E0E7FF"/>' +
      '<path d="M9.8 8v8a.8.8 0 0 0 1.24.66l6.2-4a.8.8 0 0 0 0-1.32l-6.2-4A.8.8 0 0 0 9.8 8Z" fill="#4338CA"/>',

    pause:
      '<circle cx="12" cy="12" r="10" fill="#EDE9FE"/>' +
      '<rect x="8.3" y="7.4" width="2.8" height="9.2" rx="1.2" fill="#6D28D9"/>' +
      '<rect x="12.9" y="7.4" width="2.8" height="9.2" rx="1.2" fill="#6D28D9"/>',

    reset:
      '<circle cx="12" cy="12" r="10" fill="#E2E8F0"/>' +
      '<path d="M7.5 11.5a4.8 4.8 0 1 1 1.4 3.5" fill="none" stroke="#334155" stroke-width="2.1" stroke-linecap="round"/>' +
      '<path d="M7.2 8.2v3.6h3.6" fill="none" stroke="#334155" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>',

    copy:
      '<rect x="4" y="3.5" width="11" height="13" rx="2.2" fill="#94A3B8"/>' +
      '<rect x="8.5" y="7.5" width="11.5" height="13" rx="2.2" fill="#6366F1"/>' +
      '<path d="M11.5 12h5.5M11.5 15.5h3.5" fill="none" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round"/>',

    trash:
      '<path d="M5.5 7.5h13l-1 12.2a2 2 0 0 1-2 1.8h-7a2 2 0 0 1-2-1.8l-1-12.2Z" fill="#F43F5E"/>' +
      '<rect x="4" y="5.5" width="16" height="2.4" rx="1.2" fill="#BE123C"/>' +
      '<path d="M9 5.5V4a1.2 1.2 0 0 1 1.2-1.2h3.6A1.2 1.2 0 0 1 15 4v1.5" fill="none" stroke="#BE123C" stroke-width="1.8"/>' +
      '<path d="M10 11v6M14 11v6" fill="none" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round"/>',

    sun:
      '<circle cx="12" cy="12" r="5" fill="#F59E0B"/>' +
      '<path d="M12 2.5v2.3M12 19.2v2.3M4.8 4.8l1.6 1.6M17.6 17.6l1.6 1.6M2.5 12h2.3M19.2 12h2.3M4.8 19.2l1.6-1.6M17.6 6.4l1.6-1.6" fill="none" stroke="#FBBF24" stroke-width="2.2" stroke-linecap="round"/>',

    moon:
      '<path d="M20.2 14.6A8.5 8.5 0 1 1 9.4 3.8a6.8 6.8 0 0 0 10.8 10.8Z" fill="#6366F1"/>' +
      '<circle cx="16.5" cy="6.5" r="1.4" fill="#FBBF24"/>' +
      '<circle cx="19.5" cy="9.8" r="0.9" fill="#FDE68A"/>',

    turtle:
      '<path d="M4 15.2a6.8 6.8 0 0 1 13.6 0H4Z" fill="#059669"/>' +
      '<path d="M7.5 11.5c1.5-1.2 4.5-1.2 6 0" fill="none" stroke="#6EE7B7" stroke-width="1.5" stroke-linecap="round"/>' +
      '<circle cx="19.5" cy="14.2" r="2.2" fill="#34D399"/>' +
      '<circle cx="20.1" cy="13.7" r="0.55" fill="#0F172A"/>' +
      '<rect x="6" y="15.2" width="2.4" height="2.8" rx="1" fill="#34D399"/>' +
      '<rect x="13.5" y="15.2" width="2.4" height="2.8" rx="1" fill="#34D399"/>',

    rabbit:
      '<path d="M13 11.5V4.8a1.5 1.5 0 0 1 2.9-.4L17 11.5" fill="#A5B4FC"/>' +
      '<path d="M15.8 11.5l1.8-5a1.3 1.3 0 0 1 2.4.9l-1.5 4.8" fill="#818CF8"/>' +
      '<path d="M5.5 17.5c0-3.6 2.8-6.5 6.4-6.5h2.3c2.5 0 4.5 2 4.5 4.5v2H5.5Z" fill="#6366F1"/>' +
      '<circle cx="4.4" cy="15.8" r="1.8" fill="#C7D2FE"/>' +
      '<circle cx="15.8" cy="13.8" r="0.8" fill="#FFFFFF"/>',

    eye:
      '<path d="M2 12S5.8 5.8 12 5.8 22 12 22 12s-3.8 6.2-10 6.2S2 12 2 12Z" fill="#BAE6FD"/>' +
      '<circle cx="12" cy="12" r="4" fill="#0284C7"/>' +
      '<circle cx="12" cy="12" r="1.7" fill="#0F172A"/>' +
      '<circle cx="13.2" cy="10.8" r="0.8" fill="#FFFFFF"/>',

    eyeOff:
      '<path d="M2 12S5.8 5.8 12 5.8 22 12 22 12s-3.8 6.2-10 6.2S2 12 2 12Z" fill="#CBD5E1"/>' +
      '<circle cx="12" cy="12" r="3.4" fill="#64748B"/>' +
      '<path d="M4.5 4.5 19.5 19.5" fill="none" stroke="#F43F5E" stroke-width="2.4" stroke-linecap="round"/>',

    clock:
      '<circle cx="12" cy="12" r="10" fill="#6366F1"/>' +
      '<circle cx="12" cy="12" r="7.4" fill="#EEF2FF"/>' +
      '<path d="M12 7.5v4.8l3.2 2" fill="none" stroke="#3730A3" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>',

    gear:
      '<circle cx="12" cy="12" r="8.5" fill="#64748B" stroke="#64748B" stroke-width="2" stroke-dasharray="3.2 3.5"/>' +
      '<circle cx="12" cy="12" r="6.8" fill="#94A3B8"/>' +
      '<circle cx="12" cy="12" r="3.2" fill="#F8FAFC"/>',

    wrench:
      '<path d="M14.7 6.3a4.5 4.5 0 0 0-5.8 5.8l-5.2 5.2a1.8 1.8 0 0 0 2.6 2.6l5.2-5.2a4.5 4.5 0 0 0 5.8-5.8l-2.4 2.4-2.6-2.6 2.4-2.4Z" fill="#6366F1"/>' +
      '<circle cx="5.2" cy="18.8" r="1" fill="#E0E7FF"/>',

    sliders:
      '<path d="M4 7h16M4 12h16M4 17h16" fill="none" stroke="#94A3B8" stroke-width="2.2" stroke-linecap="round"/>' +
      '<circle cx="9" cy="7" r="2.6" fill="#4F46E5"/>' +
      '<circle cx="16" cy="12" r="2.6" fill="#10B981"/>' +
      '<circle cx="11" cy="17" r="2.6" fill="#F59E0B"/>',

    // ================= 3. WEB, DEVICES & FILES =================
    globe:
      '<circle cx="12" cy="12" r="10" fill="#0EA5E9"/>' +
      '<ellipse cx="12" cy="12" rx="4.5" ry="9.5" fill="none" stroke="#BAE6FD" stroke-width="1.6"/>' +
      '<path d="M2.8 9.2h18.4M2.8 14.8h18.4" fill="none" stroke="#BAE6FD" stroke-width="1.6"/>',

    monitor:
      '<path d="M12 16v4M8.2 20h7.6" fill="none" stroke="#64748B" stroke-width="2.2" stroke-linecap="round"/>' +
      '<rect x="2.5" y="3.5" width="19" height="13" rx="2.5" fill="#334155"/>' +
      '<rect x="4.5" y="5.5" width="15" height="9" rx="1.2" fill="#38BDF8"/>',

    laptop:
      '<rect x="4" y="4.5" width="16" height="11" rx="2" fill="#334155"/>' +
      '<rect x="5.8" y="6.3" width="12.4" height="7.4" rx="1" fill="#818CF8"/>' +
      '<path d="M2 17.5h20a1.5 1.5 0 0 1-1.5 1.8h-17A1.5 1.5 0 0 1 2 17.5Z" fill="#94A3B8"/>',

    keyboard:
      '<rect x="2.5" y="5.5" width="19" height="13" rx="2.5" fill="#475569"/>' +
      '<rect x="5" y="8.5" width="2.5" height="2" rx="0.5" fill="#E2E8F0"/>' +
      '<rect x="9" y="8.5" width="2.5" height="2" rx="0.5" fill="#E2E8F0"/>' +
      '<rect x="13" y="8.5" width="2.5" height="2" rx="0.5" fill="#E2E8F0"/>' +
      '<rect x="17" y="8.5" width="2" height="2" rx="0.5" fill="#E2E8F0"/>' +
      '<rect x="7" y="13.5" width="10" height="2.2" rx="0.8" fill="#38BDF8"/>',

    phone:
      '<rect x="6.5" y="2.5" width="11" height="19" rx="2.5" fill="#334155"/>' +
      '<rect x="8.2" y="5" width="7.6" height="12.5" rx="1" fill="#38BDF8"/>' +
      '<circle cx="12" cy="19.5" r="0.9" fill="#CBD5E1"/>',

    cpu:
      '<path d="M9 2v3M12 2v3M15 2v3M9 19v3M12 19v3M15 19v3M2 9h3M2 12h3M2 15h3M19 9h3M19 12h3M19 15h3" fill="none" stroke="#94A3B8" stroke-width="2" stroke-linecap="round"/>' +
      '<rect x="5" y="5" width="14" height="14" rx="2.8" fill="#4F46E5"/>' +
      '<rect x="8.2" y="8.2" width="7.6" height="7.6" rx="1.5" fill="#A5B4FC"/>' +
      '<circle cx="12" cy="12" r="1.7" fill="#312E81"/>',

    memory:
      '<path d="M5 17v3M8.5 17v3M12 17v3M15.5 17v3M19 17v3" fill="none" stroke="#F59E0B" stroke-width="2.1" stroke-linecap="round"/>' +
      '<rect x="2.2" y="6.5" width="19.6" height="10.8" rx="2.2" fill="#10B981"/>' +
      '<rect x="4.8" y="9" width="3.4" height="5.8" rx="0.8" fill="#1E293B"/>' +
      '<rect x="10.3" y="9" width="3.4" height="5.8" rx="0.8" fill="#1E293B"/>' +
      '<rect x="15.8" y="9" width="3.4" height="5.8" rx="0.8" fill="#1E293B"/>',

    drive:
      '<rect x="3.5" y="4" width="17" height="16" rx="2.8" fill="#334155"/>' +
      '<rect x="5.5" y="6" width="13" height="8" rx="1.4" fill="#475569"/>' +
      '<path d="M7.5 10h6" fill="none" stroke="#94A3B8" stroke-width="1.8" stroke-linecap="round"/>' +
      '<rect x="5.5" y="15.8" width="13" height="2.4" rx="1.2" fill="#1E293B"/>' +
      '<circle cx="16" cy="17" r="1.1" fill="#38BDF8"/>',

    binary:
      '<rect x="2.5" y="3.5" width="19" height="17" rx="3.2" fill="#312E81"/>' +
      '<rect x="6" y="7.2" width="4" height="9.6" rx="2" fill="none" stroke="#38BDF8" stroke-width="2"/>' +
      '<path d="M14.2 8.6 16 7.4v9.4M13.8 16.8h4.4" fill="none" stroke="#34D399" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',

    terminal:
      '<rect x="2.5" y="4" width="19" height="16" rx="2.8" fill="#1E293B"/>' +
      '<rect x="2.5" y="4" width="19" height="4" rx="2" fill="#334155"/>' +
      '<path d="M6.8 11l3.2 2.6-3.2 2.6" fill="none" stroke="#34D399" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M12.2 16.2h4.8" fill="none" stroke="#38BDF8" stroke-width="2.2" stroke-linecap="round"/>',

    server:
      '<rect x="3" y="3.5" width="18" height="7.2" rx="2" fill="#475569"/>' +
      '<rect x="3" y="13.3" width="18" height="7.2" rx="2" fill="#334155"/>' +
      '<circle cx="7" cy="7.1" r="1.3" fill="#34D399"/>' +
      '<circle cx="7" cy="16.9" r="1.3" fill="#38BDF8"/>' +
      '<path d="M11.5 7.1h6M11.5 16.9h6" fill="none" stroke="#CBD5E1" stroke-width="1.9" stroke-linecap="round"/>',

    power:
      '<circle cx="12" cy="12" r="10" fill="#ECFDF5"/>' +
      '<path d="M8.3 7.6a6.2 6.2 0 1 0 7.4 0" fill="none" stroke="#10B981" stroke-width="2.3" stroke-linecap="round"/>' +
      '<path d="M12 4.8v6.4" fill="none" stroke="#059669" stroke-width="2.4" stroke-linecap="round"/>',

    file:
      '<path d="M5 4.5A2 2 0 0 1 7 2.5h7l5 5v12a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-15Z" fill="#E2E8F0"/>' +
      '<path d="M14 2.5v5h5l-5-5Z" fill="#94A3B8"/>' +
      '<path d="M8.5 12h7M8.5 15.5h5" fill="none" stroke="#475569" stroke-width="1.8" stroke-linecap="round"/>',

    folder:
      '<path d="M3 6.5A2.2 2.2 0 0 1 5.2 4.3h4.2l2 2.2H18.8A2.2 2.2 0 0 1 21 8.7v8.8a2.2 2.2 0 0 1-2.2 2.2H5.2A2.2 2.2 0 0 1 3 17.5v-11Z" fill="#F59E0B"/>' +
      '<rect x="3" y="9" width="18" height="10.7" rx="2" fill="#FBBF24"/>',

    link:
      '<path d="M10.5 13.5l3-3" fill="none" stroke="#6366F1" stroke-width="2.4" stroke-linecap="round"/>' +
      '<path d="M9.5 16.5l-1.8 1.8a3.8 3.8 0 0 1-5.4-5.4l2.8-2.8a3.8 3.8 0 0 1 5.4 0" fill="none" stroke="#4F46E5" stroke-width="2.4" stroke-linecap="round"/>' +
      '<path d="M14.5 7.5l1.8-1.8a3.8 3.8 0 0 1 5.4 5.4l-2.8 2.8a3.8 3.8 0 0 1-5.4 0" fill="none" stroke="#0EA5E9" stroke-width="2.4" stroke-linecap="round"/>',

    mail:
      '<rect x="2.5" y="5" width="19" height="14" rx="2.5" fill="#38BDF8"/>' +
      '<path d="M3.5 6.5 12 13l8.5-6.5" fill="none" stroke="#FFFFFF" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>',

    chat:
      '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8A2.5 2.5 0 0 1 17.5 16H10l-4.5 4v-4H6.5A2.5 2.5 0 0 1 4 13.5v-8Z" fill="#6366F1"/>' +
      '<circle cx="9" cy="9.5" r="1.2" fill="#FFFFFF"/>' +
      '<circle cx="12.5" cy="9.5" r="1.2" fill="#FFFFFF"/>' +
      '<circle cx="16" cy="9.5" r="1.2" fill="#FFFFFF"/>',

    image:
      '<rect x="2.5" y="4" width="19" height="16" rx="2.8" fill="#38BDF8"/>' +
      '<circle cx="8.2" cy="9" r="2" fill="#FDE047"/>' +
      '<path d="M2.5 17.2 8.2 12l3.5 3.2L15.8 11l5.7 5.8v1.2a2 2 0 0 1-2 2h-15a2 2 0 0 1-2-2v-.8Z" fill="#10B981"/>',

    video:
      '<rect x="2.5" y="5.5" width="13.5" height="13" rx="2.5" fill="#8B5CF6"/>' +
      '<polygon points="16,10 21.5,7 21.5,17 16,14" fill="#6366F1"/>' +
      '<polygon points="7.8,9.5 12.2,12 7.8,14.5" fill="#FFFFFF"/>',

    speaker:
      '<path d="M4 9.5a1.5 1.5 0 0 1 1.5-1.5H9l4.5-3.6a.8.8 0 0 1 1.3.6v14a.8.8 0 0 1-1.3.6L9 16H5.5A1.5 1.5 0 0 1 4 14.5v-5Z" fill="#0EA5E9"/>' +
      '<path d="M17.5 8.8a4.5 4.5 0 0 1 0 6.4M20 6.2a8 8 0 0 1 0 11.6" fill="none" stroke="#38BDF8" stroke-width="2" stroke-linecap="round"/>',

    mute:
      '<path d="M4 9.5a1.5 1.5 0 0 1 1.5-1.5H9l4.5-3.6a.8.8 0 0 1 1.3.6v14a.8.8 0 0 1-1.3.6L9 16H5.5A1.5 1.5 0 0 1 4 14.5v-5Z" fill="#94A3B8"/>' +
      '<path d="M17 9.5l4.5 5M21.5 9.5l-4.5 5" fill="none" stroke="#F43F5E" stroke-width="2.2" stroke-linecap="round"/>',

    home:
      '<path d="M3 11.2 12 3.5l9 7.7v8.8a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 20v-8.8Z" fill="#6366F1"/>' +
      '<path d="M2 11.5 12 3l10 8.5" fill="none" stroke="#4338CA" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<rect x="9.5" y="13.5" width="5" height="8" rx="1" fill="#E0E7FF"/>',

    save:
      '<path d="M4 5a2 2 0 0 1 2-2h10.5L20 6.5V19a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5Z" fill="#4F46E5"/>' +
      '<rect x="7.5" y="3" width="7.5" height="5.5" rx="1" fill="#E0E7FF"/>' +
      '<rect x="7" y="13" width="10" height="8" rx="1.2" fill="#FFFFFF"/>',

    tag:
      '<path d="M3.5 11.5V5.2A1.7 1.7 0 0 1 5.2 3.5h6.3l8.8 8.8a2 2 0 0 1 0 2.8l-5.2 5.2a2 2 0 0 1-2.8 0l-8.8-8.8Z" fill="#06B6D4"/>' +
      '<circle cx="8" cy="8" r="1.6" fill="#FFFFFF"/>',

    cart:
      '<path d="M3 4.5h2.5l2.2 10.2a1.5 1.5 0 0 0 1.5 1.2h8.6a1.5 1.5 0 0 0 1.4-1.1L21 8H6.5" fill="none" stroke="#4F46E5" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<circle cx="9.5" cy="19.5" r="1.7" fill="#6366F1"/>' +
      '<circle cx="17.5" cy="19.5" r="1.7" fill="#6366F1"/>',

    // ================= 4. TOPICS, CONCEPTS & PEDAGOGY =================
    palette:
      '<path d="M12 2.8a9.2 9.2 0 0 0 0 18.4h1.6a2.2 2.2 0 0 0 1.6-3.7 1.8 1.8 0 0 1 1.3-3H18a3.2 3.2 0 0 0 3.2-3.2A8.8 8.8 0 0 0 12 2.8Z" fill="#8B5CF6"/>' +
      '<circle cx="8" cy="11" r="1.5" fill="#FDE047"/>' +
      '<circle cx="11.5" cy="7.3" r="1.5" fill="#FB7185"/>' +
      '<circle cx="16" cy="9" r="1.5" fill="#34D399"/>' +
      '<circle cx="8.5" cy="15.5" r="1.4" fill="#38BDF8"/>',

    bolt:
      '<polygon points="13.5,2 4.5,13.5 11.2,13.5 10,22 19.5,10.2 12.8,10.2" fill="#F59E0B"/>' +
      '<polygon points="13.5,2 9.5,10.2 12.8,10.2" fill="#FDE68A"/>',

    rocket:
      '<path d="M5.5 18.5c-1.8.8-2.5.5-2.5.5s-.3-.7.5-2.5c.6-1.2 1.8-1.5 2.7-.6.9.9.6 2-.7 2.6Z" fill="#F59E0B"/>' +
      '<path d="M8.5 11.7 4.8 12.5 3.5 15.8l3.5-.8M12.3 15.5l-.8 3.7-3.3 1.3.8-3.5" fill="#F43F5E"/>' +
      '<path d="M14.4 4.2c3-1.1 5.6-1.2 5.6-1.2s-.1 2.6-1.2 5.6c-1.1 2.8-3.6 5.4-6.5 6.9L8.5 11.7c1.5-2.9 4.1-6.4 5.9-7.5Z" fill="#6366F1"/>' +
      '<circle cx="14.6" cy="9.4" r="1.7" fill="#E0E7FF"/>',

    atom:
      '<ellipse cx="12" cy="12" rx="9.5" ry="3.8" fill="none" stroke="#06B6D4" stroke-width="1.8"/>' +
      '<ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(60 12 12)" fill="none" stroke="#0EA5E9" stroke-width="1.8"/>' +
      '<ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(120 12 12)" fill="none" stroke="#38BDF8" stroke-width="1.8"/>' +
      '<circle cx="12" cy="12" r="2.2" fill="#0284C7"/>',

    box:
      '<polygon points="12,2.5 20.5,7 12,11.5 3.5,7" fill="#FBBF24"/>' +
      '<polygon points="3.5,7 12,11.5 12,21.5 3.5,17" fill="#D97706"/>' +
      '<polygon points="20.5,7 12,11.5 12,21.5 20.5,17" fill="#F59E0B"/>',

    layers:
      '<polygon points="12,3 21,8 12,13 3,8" fill="#6366F1"/>' +
      '<path d="M3 12.5 12 17.5 21 12.5" fill="none" stroke="#8B5CF6" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M3 16.8 12 21.5 21 16.8" fill="none" stroke="#06B6D4" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',

    target:
      '<circle cx="12" cy="12" r="10" fill="#F43F5E"/>' +
      '<circle cx="12" cy="12" r="6.6" fill="#FFFFFF"/>' +
      '<circle cx="12" cy="12" r="3.4" fill="#F43F5E"/>',

    search:
      '<path d="M15.8 15.8l5 5" fill="none" stroke="#475569" stroke-width="2.8" stroke-linecap="round"/>' +
      '<circle cx="10.8" cy="10.8" r="7.2" fill="#6366F1"/>' +
      '<circle cx="10.8" cy="10.8" r="4.8" fill="#E0E7FF"/>',

    book:
      '<path d="M3.5 5.5A2.5 2.5 0 0 1 6 3h6v17H6a2.5 2.5 0 0 0-2.5 2V5.5Z" fill="#4F46E5"/>' +
      '<path d="M20.5 5.5A2.5 2.5 0 0 0 18 3h-6v17h6a2.5 2.5 0 0 1 2.5 2V5.5Z" fill="#818CF8"/>' +
      '<path d="M6.5 7.5h3M6.5 11h3M14.5 7.5h3M14.5 11h3" fill="none" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round"/>',

    puzzle:
      '<path d="M5 9a2 2 0 0 1 2-2h2.2a2.2 2.2 0 1 1 4.4 0H16a2 2 0 0 1 2 2v2.2a2.2 2.2 0 1 1 0 4.4V18a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-9Z" fill="#10B981"/>' +
      '<circle cx="11.4" cy="13.5" r="1.5" fill="#D1FAE5"/>',

    shuffle:
      '<circle cx="12" cy="12" r="10" fill="#8B5CF6"/>' +
      '<path d="M15.5 7h2.8v2.8M6.5 17 18 7.3M15.5 17h2.8v-2.8M13.3 13.3l4.7 3.7M6.5 7.3l4 3.5" fill="none" stroke="#FFFFFF" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>',

    chart:
      '<rect x="3.5" y="13" width="4.2" height="8" rx="1.2" fill="#38BDF8"/>' +
      '<rect x="9.9" y="8" width="4.2" height="13" rx="1.2" fill="#6366F1"/>' +
      '<rect x="16.3" y="3.5" width="4.2" height="17.5" rx="1.2" fill="#10B981"/>',

    tree:
      '<rect x="10.5" y="15" width="3" height="6.5" rx="1" fill="#B45309"/>' +
      '<circle cx="12" cy="9.5" r="6.2" fill="#10B981"/>' +
      '<circle cx="8.2" cy="12" r="4" fill="#059669"/>' +
      '<circle cx="15.8" cy="12" r="4" fill="#34D399"/>',

    brain:
      '<circle cx="9.2" cy="9.5" r="4.5" fill="#EC4899"/>' +
      '<circle cx="14.8" cy="9.5" r="4.5" fill="#F472B6"/>' +
      '<circle cx="9.2" cy="14.5" r="4.2" fill="#DB2777"/>' +
      '<circle cx="14.8" cy="14.5" r="4.2" fill="#EC4899"/>' +
      '<path d="M12 6.5v11" fill="none" stroke="#FCE7F3" stroke-width="1.5" stroke-linecap="round"/>',

    flask:
      '<path d="M9 3h6M10 3v5.5L5 18.2A2 2 0 0 0 6.8 21h10.4a2 2 0 0 0 1.8-2.8L14 8.5V3" fill="#E0E7FF" stroke="#4F46E5" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M7.2 15.5h9.6l1.7 3.2a1.2 1.2 0 0 1-1.1 1.7H6.6a1.2 1.2 0 0 1-1.1-1.7l1.7-3.2Z" fill="#10B981"/>',

    users:
      '<circle cx="9" cy="8.2" r="3.4" fill="#6366F1"/>' +
      '<path d="M3 19.5c0-3.2 2.7-5.5 6-5.5s6 2.3 6 5.5" fill="#6366F1"/>' +
      '<circle cx="16.5" cy="9.2" r="2.7" fill="#38BDF8"/>' +
      '<path d="M15.2 14.3c2.5.3 5.3 2 5.3 5.2H16" fill="#38BDF8"/>',

    a11y:
      '<circle cx="12" cy="12" r="10" fill="#4F46E5"/>' +
      '<circle cx="12" cy="6.8" r="1.6" fill="#FFFFFF"/>' +
      '<path d="M7 10.5h10M12 10.5v3.5l-2.3 4.2M12 14l2.3 4.2" fill="none" stroke="#FFFFFF" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>',

    heart:
      '<path d="M12 20.5S3.5 15.2 3.5 9.2A4.8 4.8 0 0 1 12 6.3a4.8 4.8 0 0 1 8.5 2.9c0 6-8.5 11.3-8.5 11.3Z" fill="#F43F5E"/>',

    thumbsup:
      '<path d="M7 10.5h2.2l2.5-6.2a1.7 1.7 0 0 1 3.2.8v4.4h3.5a2 2 0 0 1 2 2.3l-1 6a2.2 2.2 0 0 1-2.2 1.9H9.2A2.2 2.2 0 0 1 7 17.5v-7Z" fill="#10B981"/>' +
      '<rect x="3" y="10.2" width="3.8" height="9.5" rx="1.2" fill="#047857"/>',

    thumbsdown:
      '<path d="M7 13.5h2.2l2.5 6.2a1.7 1.7 0 0 0 3.2-.8v-4.4h3.5a2 2 0 0 0 2-2.3l-1-6a2.2 2.2 0 0 0-2.2-1.9H9.2A2.2 2.2 0 0 0 7 6.5v7Z" fill="#F43F5E"/>' +
      '<rect x="3" y="4.3" width="3.8" height="9.5" rx="1.2" fill="#BE123C"/>',

    hand:
      '<path d="M12 3.5v8M9 5v6.5M15 5.2v6.3M18 8v5.5c0 4-2.8 7-6.5 7s-6-2.5-6-6.2V10" fill="none" stroke="#F59E0B" stroke-width="2.4" stroke-linecap="round"/>' +
      '<path d="M6.5 12.5c0 4.5 2.4 7.5 5.5 7.5s5.8-2.8 5.8-6.8v-2H6.5v1.3Z" fill="#FBBF24"/>',

    coffee:
      '<path d="M4.5 9h11.5v6.5a4.5 4.5 0 0 1-4.5 4.5H9a4.5 4.5 0 0 1-4.5-4.5V9Z" fill="#B45309"/>' +
      '<path d="M16 10.5h2a2.5 2.5 0 0 1 0 5h-2" fill="none" stroke="#92400E" stroke-width="2.2"/>' +
      '<path d="M8.5 5.5c0-1 1-1.5 1-2.5M12 5.5c0-1 1-1.5 1-2.5" fill="none" stroke="#94A3B8" stroke-width="1.8" stroke-linecap="round"/>',

    ghost:
      '<path d="M5 20V11a7 7 0 0 1 14 0v9l-2.8-2-2.2 2-2-2-2 2-2.2-2L5 20Z" fill="#C7D2FE"/>' +
      '<circle cx="9.5" cy="11" r="1.4" fill="#312E81"/>' +
      '<circle cx="14.5" cy="11" r="1.4" fill="#312E81"/>',

    dotRed:    '<circle cx="12" cy="12" r="7.5" fill="#F43F5E"/>',
    dotYellow: '<circle cx="12" cy="12" r="7.5" fill="#F59E0B"/>',
    dotGreen:  '<circle cx="12" cy="12" r="7.5" fill="#10B981"/>',
  };

  function ensureSprite() {
    if (document.getElementById(SPRITE_ID)) return;
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.id = SPRITE_ID;
    svg.setAttribute('aria-hidden', 'true');
    svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none;';
    svg.innerHTML = Object.entries(SYMBOLS)
      .map(([name, body]) => `<symbol id="fa-ic-${name}" viewBox="0 0 24 24">${body}</symbol>`)
      .join('');
    if (document.body) {
      document.body.prepend(svg);
    } else {
      document.addEventListener('DOMContentLoaded', () => {
        if (!document.getElementById(SPRITE_ID)) document.body.prepend(svg);
      }, { once: true });
    }
  }

  class FaIcon extends HTMLElement {
    static get observedAttributes() {
      return ['name', 'badge'];
    }

    connectedCallback() {
      ensureSprite();
      this._render();
    }

    attributeChangedCallback() {
      if (this.isConnected) this._render();
    }

    _render() {
      const name = this.getAttribute('name') || '';
      if (!this.hasAttribute('aria-hidden') && !this.hasAttribute('aria-label')) {
        this.setAttribute('aria-hidden', 'true');
      }
      if (!SYMBOLS[name]) {
        this.textContent = '';
        return;
      }
      this.innerHTML = `<svg class="fa-ic" viewBox="0 0 24 24" focusable="false"><use href="#fa-ic-${name}"></use></svg>`;
    }
  }

  if (window.customElements && !customElements.get('fa-icon')) {
    customElements.define('fa-icon', FaIcon);
  }

  ensureSprite();

  window.FaIcons = {
    names: Object.keys(SYMBOLS),
    symbols: SYMBOLS,
    html: (name, badge = false) => `<fa-icon name="${name}"${badge ? ' badge' : ''}></fa-icon>`,
    ensureSprite,
  };
})();
