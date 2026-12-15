'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { MAIN_NAV, CAREERS_NAV, SYSTEM_NAV } from '@/constants/navigation';
import { Icons } from '@/components/shared/Icons';
import Lenis from 'lenis';
import { supabase } from '@/lib/supabase/client';

import { useStore } from '@/hooks/useStore';
import { 
  projectsStore, 
  messagesStore, 
  jobApplicationsStore, 
  vacanciesStore, 
  appointmentsStore 
} from '@/lib/store';
import { useUnsavedChanges } from '@/lib/unsavedChangesContext';
import UnsavedChangesModal from '@/components/modals/UnsavedChangesModal';
import ConfirmationModal from '@/components/modals/ConfirmationModal';

export default function Sidebar({ isMobileOpen = false, onCloseMobile }) {
  const pathname = usePathname();
  const router = useRouter();
  const [openGroups, setOpenGroups] = useState({});
  const sidebarRef = useRef(null);
  const [isCollapsed, setIsCollapsed] = useState(false);

  // When open as a mobile drawer, never render in collapsed icon-only mode
  const effectiveCollapsed = isCollapsed && !isMobileOpen;

  // Unsaved changes guard
  const { isDirty, onSaveAsDraft, clearForm } = useUnsavedChanges();
  const [pendingHref, setPendingHref] = useState(null);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  // Called for every sidebar nav link click
  const handleNavClick = useCallback((e, href) => {
    if (isDirty && href && href !== pathname) {
      e.preventDefault();
      setPendingHref(href);
    } else if (onCloseMobile) {
      onCloseMobile();
    }
  }, [isDirty, pathname, onCloseMobile]);

  const handleStay = () => setPendingHref(null);

  const handleLogout = useCallback(async () => {
    try {
      const secureFlag = typeof window !== 'undefined' && window.location.protocol === 'https:' ? '; Secure' : '';
      document.cookie = `pieach_session=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC${secureFlag}; SameSite=Lax`;
      document.cookie = `pieach_stay_logged_in=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC${secureFlag}; SameSite=Lax`;
      sessionStorage.removeItem('pieach_active_session');
      await supabase.auth.signOut();
      window.location.replace('/dashboard/login');
    } catch (err) {
      console.error('Logout error:', err);
    }
  }, []);

  const handleDiscard = () => {
    clearForm();
    const href = pendingHref;
    setPendingHref(null);
    if (href === '/dashboard/login-logout-action') {
      handleLogout();
    } else {
      router.push(href);
    }
  };

  const handleSaveAsDraft = () => {
    if (onSaveAsDraft?.fn) onSaveAsDraft.fn();
    clearForm();
    const href = pendingHref;
    setPendingHref(null);
    if (href === '/dashboard/login-logout-action') {
      handleLogout();
    } else {
      router.push(href);
    }
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('sidebar-collapsed');
      if (stored === 'true') {
        setIsCollapsed(true);
        document.body.classList.add('sidebar-collapsed');
      }
    }
  }, []);

  const toggleCollapse = () => {
    setIsCollapsed(prev => {
      const next = !prev;
      if (typeof window !== 'undefined') {
        localStorage.setItem('sidebar-collapsed', String(next));
        if (next) {
          document.body.classList.add('sidebar-collapsed');
        } else {
          document.body.classList.remove('sidebar-collapsed');
        }
      }
      return next;
    });
  };

  useEffect(() => {
    if (!sidebarRef.current) return;

    const lenis = new Lenis({
      wrapper: sidebarRef.current,
      content: sidebarRef.current.querySelector('.sidebar-inner'),
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }

    requestAnimationFrame(raf);

    return () => {
      lenis.destroy();
    };
  }, []);

  const { data: projects } = useStore(projectsStore);
  const { data: messages } = useStore(messagesStore);
  const { data: applications } = useStore(jobApplicationsStore);
  const { data: vacancies } = useStore(vacanciesStore);
  const { data: appointments } = useStore(appointmentsStore);

  const getDynamicBadge = (label, originalBadge) => {
    switch (label) {
      case 'Projects': return projects.length;
      case 'Messages': {
        const unread = messages.filter(m => m.status === 'unread').length;
        return unread > 0 ? unread : null;
      }
      case 'Job Applications': {
        const newApps = applications.filter(a => a.status === 'new').length;
        return newApps > 0 ? newApps : null;
      }
      case 'Vacancies': {
        const published = vacancies.filter(v => v.status === 'published').length;
        return published > 0 ? published : null;
      }
      case 'Appointments': {
        const pending = appointments.filter(a => a.status === 'Pending').length;
        return pending > 0 ? pending : null;
      }
      default: return originalBadge;
    }
  };

  const toggleGroup = (label, currentEffectiveState) => {
    setOpenGroups((prev) => ({
      ...prev,
      [label]: !currentEffectiveState,
    }));
  };

  const renderNavGroup = (items, sectionLabel) => {
    return (
      <div className="sidebar-section">
        {sectionLabel && !effectiveCollapsed && <div className="sidebar-label">{sectionLabel}</div>}
        {items.map((item) => {
          const Icon = Icons[item.icon];
          const isActive = pathname === item.href;
          const hasSubmenu = item.submenu && item.submenu.length > 0;
          const isSubmenuActive = hasSubmenu && item.submenu.some(sub => pathname === sub.href);
          const effectiveOpen = openGroups[item.label] ?? isSubmenuActive;

          if (hasSubmenu) {
            return (
              <div key={item.label} className={`nav-group ${effectiveOpen && !effectiveCollapsed ? 'open' : ''}`}>
                <button
                  type="button"
                  className={`nav-item nav-parent ${isSubmenuActive ? 'active' : ''}`}
                  onClick={() => !effectiveCollapsed && toggleGroup(item.label, effectiveOpen)}
                  aria-expanded={effectiveOpen && !effectiveCollapsed}
                  title={effectiveCollapsed ? item.label : undefined}
                >
                  {Icon && <Icon className="nav-icon" />}
                  {!effectiveCollapsed && <span className="nav-label">{item.label}</span>}
                  {getDynamicBadge(item.label, item.badge) && !effectiveCollapsed && <span className="nav-badge">{getDynamicBadge(item.label, item.badge)}</span>}
                  {!effectiveCollapsed && <span className="nav-chevron">⌄</span>}
                </button>
                {effectiveOpen && !effectiveCollapsed && (
                  <div className="submenu" style={{ display: 'flex' }}>
                    {item.submenu.map((sub) => (
                      <Link
                        key={sub.label}
                        href={sub.href}
                        className={`submenu-item ${pathname === sub.href ? 'active-sub' : ''}`}
                        onClick={(e) => handleNavClick(e, sub.href)}
                      >
                        {sub.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            );
          }

          return (
            <Link 
              key={item.label} 
              href={item.href || '#'} 
              className={`nav-item ${isActive ? 'active' : ''} ${item.isLogout ? 'logout-item' : ''}`}
              title={effectiveCollapsed ? item.label : undefined}
              onClick={(e) => {
                if (item.isLogout) {
                  e.preventDefault();
                  setShowLogoutConfirm(true);
                } else {
                  handleNavClick(e, item.href);
                }
              }}
            >
              {Icon && <Icon className="nav-icon" />}
              {!effectiveCollapsed && <span className="nav-label">{item.label}</span>}
              {getDynamicBadge(item.label, item.badge) && !effectiveCollapsed && <span className="nav-badge">{getDynamicBadge(item.label, item.badge)}</span>}
            </Link>
          );
        })}
      </div>
    );
  };

  return (
    <>
      <aside className={`sidebar ${effectiveCollapsed ? 'collapsed' : ''} ${isMobileOpen ? 'mobile-open' : ''}`} data-lenis-prevent ref={sidebarRef}>
        <div className="sidebar-inner">
          <div className="sidebar-logo">
            <Link href="/dashboard" className="flex items-center gap-3" style={{ textDecoration: 'none', flex: 1, minWidth: 0 }} onClick={(e) => handleNavClick(e, '/dashboard')}>
              <div className="logo-mark" style={{ background: 'transparent' }}>
                <img 
                  src="/images/mainlogo2.png" 
                  alt="Pieach Logo" 
                  style={{ width: '100%', height: '100%', objectFit: 'contain', borderRadius: '4px' }} 
                />
              </div>
              {!effectiveCollapsed && (
                <div>
                  <div className="logo-name">Pieach</div>
                  <div className="logo-sub">Admin CMS</div>
                </div>
              )}
            </Link>
            <button
              type="button"
              onClick={toggleCollapse}
              className="sidebar-toggle-btn desktop-only-toggle"
              title={effectiveCollapsed ? "Expand Sidebar" : "Minimize Sidebar"}
            >
              {effectiveCollapsed ? <Icons.chevronRight className="w-4 h-4" /> : <Icons.chevronLeft className="w-4 h-4" />}
            </button>
            {onCloseMobile && (
              <button
                type="button"
                onClick={onCloseMobile}
                className="sidebar-toggle-btn mobile-only-close"
                aria-label="Close navigation menu"
                title="Close Menu"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            )}
          </div>

          {renderNavGroup(MAIN_NAV, 'Main')}
          {renderNavGroup(CAREERS_NAV, 'Careers')}
          {renderNavGroup(SYSTEM_NAV, 'System')}

          <div className="sidebar-spacer"></div>

          <div className="sidebar-footer">
            <div className="avatar-circle">AD</div>
            {!effectiveCollapsed && (
              <div>
                <div className="avatar-name">Admin</div>
                <div className="avatar-role">Super Admin</div>
              </div>
            )}
          </div>
        </div>
      </aside>

      <UnsavedChangesModal
        isOpen={pendingHref !== null}
        onStay={handleStay}
        onDiscard={handleDiscard}
        onSaveAsDraft={onSaveAsDraft ? handleSaveAsDraft : null}
      />

      <ConfirmationModal
        isOpen={showLogoutConfirm}
        onClose={() => setShowLogoutConfirm(false)}
        onConfirm={async () => {
          setShowLogoutConfirm(false);
          if (isDirty) {
            setPendingHref('/dashboard/login-logout-action');
          } else {
            await handleLogout();
          }
        }}
        title="Confirm Logout"
        message="Are you sure you want to sign out of the Admin Portal?"
        confirmText="Logout"
        cancelText="Cancel"
        type="warning"
      />
    </>
  );
}
