'use client';

import React from 'react';
import { Icons } from '@/components/shared/Icons';

export default function Topbar({
  title = 'Dashboard',
  subtitle = "Welcome back — here's what needs your attention",
  onOpenMobileMenu,
}) {
  const currentDate = new Date().toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="topbar">
      {onOpenMobileMenu && (
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>
      )}
      {title && <span className="topbar-title">{title}</span>}
      {title && subtitle && <div className="topbar-sep"></div>}
      {!title && subtitle && <span className="topbar-sep-text text-[#9A8C82] text-[10px] mr-2 opacity-50">|</span>}
      <span className="topbar-sub">{subtitle}</span>
      
      <div className="topbar-right">
        <span className="topbar-date">{currentDate}</span>
        <button className="icon-btn" aria-label="Notifications">
          <Icons.notification />
          <div className="notif-dot"></div>
        </button>
      </div>
    </div>
  );
}
