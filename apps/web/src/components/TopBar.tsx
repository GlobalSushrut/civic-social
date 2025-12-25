'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { Badge } from '@/components/ui/Badge';
import styles from './TopBar.module.css';

export default function TopBar() {
  const router = useRouter();
  const pathname = usePathname();
  const [searchQuery, setSearchQuery] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showCreateMenu, setShowCreateMenu] = useState(false);
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const [searchFilter, setSearchFilter] = useState('all');
  const [isSearching, setIsSearching] = useState(false);
  const [isLoadingNotifications, setIsLoadingNotifications] = useState(false);
  const unreadCount = 3; // TODO: Get from API
  const notificationCount = 5; // TODO: Get from API
  
  const notificationRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const createMenuRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);
  const searchDebounceRef = useRef<NodeJS.Timeout | null>(null);

  // Sample data - TODO: Replace with API
  const recentSearches = ['Community Guidelines', 'Privacy Policy', 'Group Management'];
  const trendingTopics = [
    { name: 'Climate Action', count: 1234 },
    { name: 'Digital Rights', count: 892 },
    { name: 'Education Reform', count: 756 },
  ];
  const suggestions = [
    { type: 'issue', title: 'Improve accessibility features', category: 'Feature Request' },
    { type: 'group', title: 'Climate Action Network', members: 2341 },
    { type: 'user', title: 'Sarah Johnson', role: 'Community Leader' },
  ];

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
      }
      if (createMenuRef.current && !createMenuRef.current.contains(event.target as Node)) {
        setShowCreateMenu(false);
      }
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSearchDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Debounced search for live suggestions
  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    
    // Clear previous timeout
    if (searchDebounceRef.current) {
      clearTimeout(searchDebounceRef.current);
    }

    // Set loading state
    if (value.trim()) {
      setIsSearching(true);
      
      // Debounce API call
      searchDebounceRef.current = setTimeout(() => {
        // TODO: Fetch suggestions from API
        setIsSearching(false);
      }, 300);
    } else {
      setIsSearching(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setIsSearching(true);
      // Smooth transition
      setTimeout(() => {
        router.push(`/search?q=${encodeURIComponent(searchQuery)}&filter=${searchFilter}`);
        setShowSearchDropdown(false);
        setIsSearching(false);
      }, 150);
    }
  };

  const handleSearchFocus = () => {
    setShowSearchDropdown(true);
  };

  const handleSuggestionClick = (query: string) => {
    setSearchQuery(query);
    setIsSearching(true);
    // Smooth navigation
    setTimeout(() => {
      router.push(`/search?q=${encodeURIComponent(query)}`);
      setShowSearchDropdown(false);
      setIsSearching(false);
    }, 150);
  };

  const handleNotificationsOpen = () => {
    setShowNotifications(true);
    setIsLoadingNotifications(true);
    // Simulate loading
    setTimeout(() => {
      setIsLoadingNotifications(false);
    }, 500);
  };

  const handleLogout = () => {
    // TODO: Implement logout
    router.push('/login');
  };

  const isActive = (path: string) => {
    if (path === '/nearby') return pathname === '/nearby' || pathname === '/';
    return pathname === path;
  };

  return (
    <header className={styles.topBar} role="banner">
      <div className={styles.container}>
        {/* Brand Logo */}
        <Link href="/nearby" className={styles.brand}>
          <span className={styles.brandIcon}>🏛️</span>
          <span className={styles.brandName}>Movement</span>
        </Link>

        {/* Main Navigation */}
        <nav className={styles.mainNav}>
          <Link href="/nearby" className={`${styles.navLink} ${isActive('/nearby') ? styles.navLinkActive : ''}`}>
            Home
          </Link>
          <Link href="/groups" className={`${styles.navLink} ${isActive('/groups') ? styles.navLinkActive : ''}`}>
            Groups
          </Link>
          <Link href="/verified" className={`${styles.navLink} ${isActive('/verified') ? styles.navLinkActive : ''}`}>
            Verified
          </Link>
          <Link href="/enterprise" className={`${styles.navLink} ${isActive('/enterprise') ? styles.navLinkActive : ''}`}>
            Enterprise
          </Link>
          <Link href="/pricing" className={`${styles.navLink} ${isActive('/pricing') ? styles.navLinkActive : ''}`}>
            Pricing
          </Link>
        </nav>

        {/* Enhanced Search Form */}
        <div className={styles.searchContainer} ref={searchRef}>
          <form onSubmit={handleSearch} className={styles.searchForm}>
            <div className={styles.searchWrapper}>
              <svg className={styles.searchIcon} width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              
              <input
                type="search"
                placeholder="Search anything..."
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                onFocus={handleSearchFocus}
                className={styles.searchInput}
                aria-label="Search"
              />

              {/* Loading Spinner */}
              {isSearching && (
                <div className={styles.searchLoading}>
                  <svg className={styles.spinner} width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeDasharray="50.265" strokeDashoffset="25" />
                  </svg>
                </div>
              )}

              {/* Filter Selector */}
              <div className={styles.searchFilter}>
                <select 
                  value={searchFilter} 
                  onChange={(e) => setSearchFilter(e.target.value)}
                  className={styles.filterSelect}
                >
                  <option value="all">All</option>
                  <option value="issues">Issues</option>
                  <option value="groups">Groups</option>
                  <option value="people">People</option>
                </select>
              </div>

              <kbd className={styles.searchShortcut}>⌘K</kbd>
            </div>
          </form>

          {/* Search Dropdown */}
          {showSearchDropdown && (
            <div className={styles.searchDropdown}>
              {isSearching && searchQuery ? (
                /* Loading Skeletons */
                <div className={styles.searchSection}>
                  <div className={styles.searchSectionTitle}>Searching...</div>
                  {[1, 2, 3].map((i) => (
                    <div key={i} className={styles.skeletonItem}>
                      <div className={styles.skeletonIcon} />
                      <div className={styles.skeletonContent}>
                        <div className={styles.skeletonTitle} />
                        <div className={styles.skeletonMeta} />
                      </div>
                    </div>
                  ))}
                </div>
              ) : searchQuery ? (
                /* Search Suggestions */
                <div className={styles.searchSection}>
                  <div className={styles.searchSectionTitle}>Suggestions</div>
                  {suggestions.map((item, index) => (
                    <button
                      key={index}
                      className={styles.suggestionItem}
                      onClick={() => handleSuggestionClick(item.title)}
                    >
                      <div className={styles.suggestionIcon}>
                        {item.type === 'issue' && (
                          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                        )}
                        {item.type === 'group' && (
                          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                          </svg>
                        )}
                        {item.type === 'user' && (
                          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                          </svg>
                        )}
                      </div>
                      <div className={styles.suggestionContent}>
                        <div className={styles.suggestionTitle}>{item.title}</div>
                        <div className={styles.suggestionMeta}>
                          {'category' in item && item.category}
                          {'members' in item && item.members && `${item.members.toLocaleString()} members`}
                          {'role' in item && item.role}
                        </div>
                      </div>
                      <svg className={styles.suggestionArrow} width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                        <path d="M6.22 3.22a.75.75 0 011.06 0l4.25 4.25a.75.75 0 010 1.06l-4.25 4.25a.75.75 0 01-1.06-1.06L9.94 8 6.22 4.28a.75.75 0 010-1.06z"/>
                      </svg>
                    </button>
                  ))}
                </div>
              ) : (
                <>
                  {/* Recent Searches */}
                  {recentSearches.length > 0 && (
                    <div className={styles.searchSection}>
                      <div className={styles.searchSectionHeader}>
                        <div className={styles.searchSectionTitle}>
                          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                            <path d="M8 16A8 8 0 1 1 8 0a8 8 0 0 1 0 16zm0-1.5A6.5 6.5 0 1 0 8 1.5a6.5 6.5 0 0 0 0 13z"/>
                            <path d="M8 3.5a.5.5 0 0 1 .5.5v4a.5.5 0 0 1-.5.5H5.5a.5.5 0 0 1 0-1H7.5V4a.5.5 0 0 1 .5-.5z"/>
                          </svg>
                          Recent
                        </div>
                        <button className={styles.clearButton}>Clear</button>
                      </div>
                      {recentSearches.map((search, index) => (
                        <button
                          key={index}
                          className={styles.recentItem}
                          onClick={() => handleSuggestionClick(search)}
                        >
                          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                            <path d="M8 16A8 8 0 1 1 8 0a8 8 0 0 1 0 16zm0-1.5A6.5 6.5 0 1 0 8 1.5a6.5 6.5 0 0 0 0 13z"/>
                            <path d="M8 3.5a.5.5 0 0 1 .5.5v4a.5.5 0 0 1-.5.5H5.5a.5.5 0 0 1 0-1H7.5V4a.5.5 0 0 1 .5-.5z"/>
                          </svg>
                          {search}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Trending Topics */}
                  <div className={styles.searchSection}>
                    <div className={styles.searchSectionTitle}>
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                        <path d="M8 0a.5.5 0 0 1 .5.5v7h7a.5.5 0 0 1 0 1h-7v7a.5.5 0 0 1-1 0v-7h-7a.5.5 0 0 1 0-1h7v-7A.5.5 0 0 1 8 0z"/>
                      </svg>
                      Trending
                    </div>
                    {trendingTopics.map((topic, index) => (
                      <button
                        key={index}
                        className={styles.trendingItem}
                        onClick={() => handleSuggestionClick(topic.name)}
                      >
                        <span className={styles.trendingRank}>#{index + 1}</span>
                        <div className={styles.trendingContent}>
                          <div className={styles.trendingName}>{topic.name}</div>
                          <div className={styles.trendingCount}>{topic.count.toLocaleString()} discussions</div>
                        </div>
                        <svg className={styles.trendingIcon} width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                          <path d="M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0zM5.496 6.033h.825c.138 0 .248-.113.266-.25.09-.656.54-1.134 1.342-1.134.686 0 1.314.343 1.314 1.168 0 .635-.374.927-.965 1.371-.673.489-1.206 1.06-1.168 1.987l.003.217a.25.25 0 0 0 .25.246h.811a.25.25 0 0 0 .25-.25v-.105c0-.718.273-.927 1.01-1.486.609-.463 1.244-.977 1.244-2.056 0-1.511-1.276-2.241-2.673-2.241-1.267 0-2.655.59-2.75 2.286a.237.237 0 0 0 .241.247zm2.325 6.443c.61 0 1.029-.394 1.029-.927 0-.552-.42-.94-1.029-.94-.584 0-1.009.388-1.009.94 0 .533.425.927 1.01.927z"/>
                        </svg>
                      </button>
                    ))}
                  </div>

                  {/* Quick Actions */}
                  <div className={styles.searchSection}>
                    <div className={styles.searchSectionTitle}>Quick Actions</div>
                    <div className={styles.quickActions}>
                      <Link href="/create" className={styles.quickAction}>
                        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        Create
                      </Link>
                      <Link href="/groups/create" className={styles.quickAction}>
                        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        New Group
                      </Link>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className={styles.actions}>
          {/* Create Button with Dropdown */}
          <div className={styles.dropdown} ref={createMenuRef}>
            <button 
              className={styles.createButton}
              onClick={() => setShowCreateMenu(!showCreateMenu)}
              aria-label="Create"
            >
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              <span>Create</span>
            </button>
            {showCreateMenu && (
              <div className={styles.dropdownMenu}>
                <Link href="/issue/new" className={styles.dropdownItem}>
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  New Issue
                </Link>
                <Link href="/post/new" className={styles.dropdownItem}>
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4h12M4 8h12M4 12h12M4 16h7" />
                  </svg>
                  Post to Group
                </Link>
                <Link href="/discussion/new" className={styles.dropdownItem}>
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M21 12c0 4.418-4.03 8-9 8a9.77 9.77 0 01-4-.8L3 20l1.2-3.2A7.73 7.73 0 013 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                  Start Discussion
                </Link>
                <Link href="/marketplace/create" className={styles.dropdownItem}>
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2 9m12-9l2 9M10 21a1 1 0 100-2 1 1 0 000 2zm8 0a1 1 0 100-2 1 1 0 000 2z" />
                  </svg>
                  Request Listing
                </Link>
                <Link href="/create" className={styles.dropdownItem}>
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  Create Hub
                </Link>
                <Link href="/groups/create" className={styles.dropdownItem}>
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                  New Group
                </Link>
                <Link href="/inmail/compose" className={styles.dropdownItem}>
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  Send InMail
                </Link>
              </div>
            )}
          </div>

          {/* InMail */}
          <Link href="/inmail" className={styles.actionButton} aria-label="InMail">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            {unreadCount > 0 && (
              <span className={styles.badge}>{unreadCount}</span>
            )}
          </Link>

          {/* Notifications Dropdown */}
          <div className={styles.dropdown} ref={notificationRef}>
            <button 
              className={styles.actionButton}
              onClick={handleNotificationsOpen}
              aria-label="Notifications"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
              {notificationCount > 0 && (
                <span className={styles.badge}>{notificationCount}</span>
              )}
            </button>
            {showNotifications && (
              <div className={`${styles.dropdownMenu} ${styles.notificationsMenu}`}>
                <div className={styles.dropdownHeader}>
                  <h3>Notifications</h3>
                  <button className={styles.markAllRead}>Mark all read</button>
                </div>
                <div className={styles.notificationsList}>
                  {isLoadingNotifications ? (
                    /* Loading Skeletons */
                    <>
                      {[1, 2, 3].map((i) => (
                        <div key={i} className={styles.skeletonNotification}>
                          <div className={styles.skeletonNotifIcon} />
                          <div className={styles.skeletonNotifContent}>
                            <div className={styles.skeletonNotifText} />
                            <div className={styles.skeletonNotifTime} />
                          </div>
                        </div>
                      ))}
                    </>
                  ) : (
                    /* Actual Notifications */
                    <>
                  <div className={styles.notificationItem}>
                    <div className={styles.notificationIcon}>👤</div>
                    <div className={styles.notificationContent}>
                      <p><strong>John Doe</strong> joined your group</p>
                      <span className={styles.notificationTime}>2 hours ago</span>
                    </div>
                  </div>
                  <div className={styles.notificationItem}>
                    <div className={styles.notificationIcon}>💬</div>
                    <div className={styles.notificationContent}>
                      <p><strong>Jane Smith</strong> commented on your issue</p>
                      <span className={styles.notificationTime}>5 hours ago</span>
                    </div>
                  </div>
                  <div className={styles.notificationItem}>
                    <div className={styles.notificationIcon}>⭐</div>
                    <div className={styles.notificationContent}>
                      <p>Your issue received 10 votes</p>
                      <span className={styles.notificationTime}>1 day ago</span>
                    </div>
                  </div>
                    </>
                  )}
                </div>
                <Link href="/notifications" className={styles.viewAll}>
                  View all notifications
                </Link>
              </div>
            )}
          </div>

          {/* User Menu Dropdown */}
          <div className={styles.dropdown} ref={userMenuRef}>
            <button 
              className={styles.userButton}
              onClick={() => setShowUserMenu(!showUserMenu)}
              aria-label="User menu"
            >
              <div className={styles.avatar}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <svg className={styles.chevron} width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                <path d="M4.427 7.427l3.396 3.396a.25.25 0 00.354 0l3.396-3.396A.25.25 0 0011.396 7H4.604a.25.25 0 00-.177.427z"/>
              </svg>
            </button>
            {showUserMenu && (
              <div className={`${styles.dropdownMenu} ${styles.userMenu}`}>
                <div className={styles.userInfo}>
                  <div className={styles.userAvatar}>
                    <svg width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                  <div>
                    <div className={styles.userName}>User Name</div>
                    <div className={styles.userEmail}>user@example.com</div>
                  </div>
                </div>
                <div className={styles.dropdownDivider} />
                <Link href="/profile" className={styles.dropdownItem}>
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  Your Profile
                </Link>
                <Link href="/me" className={styles.dropdownItem}>
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  My Issues
                </Link>
                <Link href="/groups" className={styles.dropdownItem}>
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                  My Groups
                </Link>
                <Link href="/billing" className={styles.dropdownItem}>
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                  </svg>
                  Billing
                </Link>
                <div className={styles.dropdownDivider} />
                <Link href="/settings" className={styles.dropdownItem}>
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  Settings
                </Link>
                <Link href="/help" className={styles.dropdownItem}>
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Help & Support
                </Link>
                <div className={styles.dropdownDivider} />
                <button onClick={handleLogout} className={styles.dropdownItem}>
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
