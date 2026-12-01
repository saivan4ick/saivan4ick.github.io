(() => {
    const windows = Array.from(document.querySelectorAll('.os-window[data-window]'));
    const dockItems = Array.from(document.querySelectorAll('.dock-item[data-dock-target]'));
    const startBtn = document.getElementById('os-start-btn');
    const startMenu = document.getElementById('os-start-menu');
    const clockEl = document.getElementById('os-clock');
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    function getWindowById(id) {
        return windows.find((win) => win.dataset.window === id) || null;
    }

    function syncDockState(win) {
        const id = win.dataset.window;
        const dockBtn = dockItems.find((btn) => btn.dataset.dockTarget === id);
        if (!dockBtn) return;

        dockBtn.classList.toggle('is-active', win.classList.contains('is-active'));
        dockBtn.classList.toggle('is-minimized', win.classList.contains('is-minimized'));
        dockBtn.classList.toggle('is-closed', win.classList.contains('is-closed'));
    }

    function setActiveWindow(targetWin) {
        windows.forEach((win) => {
            const isTarget = win === targetWin && !win.classList.contains('is-minimized') && !win.classList.contains('is-closed');
            win.classList.toggle('is-active', isTarget);
            syncDockState(win);
        });
    }

    function restoreAndFocusWindow(id) {
        const targetWin = getWindowById(id);
        if (!targetWin) return;

        targetWin.classList.remove('is-minimized', 'is-closed');
        setActiveWindow(targetWin);

        if (!targetWin.classList.contains('is-maximized')) {
            targetWin.scrollIntoView({
                behavior: prefersReducedMotion.matches ? 'auto' : 'smooth',
                block: 'nearest'
            });
        }
    }

    function toggleStartMenu(forceState) {
        if (!startBtn || !startMenu) return;
        const willOpen = typeof forceState === 'boolean' ? forceState : startMenu.hidden;
        startMenu.hidden = !willOpen;
        startBtn.setAttribute('aria-expanded', String(willOpen));
    }

    // Window click focus & button actions
    windows.forEach((win) => {
        win.addEventListener('pointerdown', () => {
            if (!win.classList.contains('is-active')) {
                setActiveWindow(win);
            }
        });

        const titlebar = win.querySelector('[data-drag-handle]');
        if (titlebar) {
            titlebar.addEventListener('dblclick', (event) => {
                if (event.target.closest('.win-btn')) return;
                win.classList.toggle('is-maximized');
                setActiveWindow(win);
            });
        }

        win.querySelectorAll('[data-win-action]').forEach((btn) => {
            btn.addEventListener('click', (event) => {
                event.stopPropagation();
                const action = btn.dataset.winAction;

                if (action === 'minimize') {
                    win.classList.remove('is-maximized', 'is-active');
                    win.classList.add('is-minimized');
                    syncDockState(win);
                } else if (action === 'maximize') {
                    win.classList.toggle('is-maximized');
                    setActiveWindow(win);
                } else if (action === 'close') {
                    win.classList.remove('is-maximized', 'is-active');
                    win.classList.add('is-closed');
                    syncDockState(win);
                }
            });
        });
    });

    // Dock taskbar buttons
    dockItems.forEach((btn) => {
        btn.addEventListener('click', () => {
            const targetId = btn.dataset.dockTarget;
            const win = getWindowById(targetId);
            if (!win) return;

            const isHidden = win.classList.contains('is-minimized') || win.classList.contains('is-closed');
            if (isHidden) {
                restoreAndFocusWindow(targetId);
            } else if (win.classList.contains('is-active')) {
                win.classList.remove('is-maximized', 'is-active');
                win.classList.add('is-minimized');
                syncDockState(win);
            } else {
                restoreAndFocusWindow(targetId);
            }
            toggleStartMenu(false);
        });
    });

    // Start menu launcher
    if (startBtn && startMenu) {
        startBtn.addEventListener('click', (event) => {
            event.stopPropagation();
            toggleStartMenu();
        });

        startMenu.querySelectorAll('[data-dock-target]').forEach((item) => {
            item.addEventListener('click', () => {
                restoreAndFocusWindow(item.dataset.dockTarget);
                toggleStartMenu(false);
            });
        });

        document.addEventListener('click', (event) => {
            if (!startMenu.hidden && !event.target.closest('.os-taskbar')) {
                toggleStartMenu(false);
            }
        });
    }

    // Escape closes Start menu or restores maximized window
    document.addEventListener('keydown', (event) => {
        if (event.key !== 'Escape') return;
        if (startMenu && !startMenu.hidden) {
            toggleStartMenu(false);
            return;
        }
        const maximized = windows.find((win) => win.classList.contains('is-maximized'));
        if (maximized) {
            maximized.classList.remove('is-maximized');
        }
    });

    // 21st.dev Spotlight Border pointer tracking
    document.querySelectorAll('.os-window--spotlight').forEach((card) => {
        card.addEventListener('pointermove', (event) => {
            if (prefersReducedMotion.matches) return;
            const rect = card.getBoundingClientRect();
            const x = event.clientX - rect.left;
            const y = event.clientY - rect.top;
            card.style.setProperty('--spot-x', `${x}px`);
            card.style.setProperty('--spot-y', `${y}px`);
        });
    });

    // System tray clock
    function updateClock() {
        if (!clockEl) return;
        const now = new Date();
        clockEl.textContent = now.toLocaleTimeString('ru-RU', {
            hour: '2-digit',
            minute: '2-digit'
        });
    }
    updateClock();
    setInterval(updateClock, 15000);
})();
