import React from 'react';
import { createRoot } from 'react-dom/client';
import { AdminDashboard } from './AdminDashboard.jsx';

let activeRoot = null;

export function mountAdminDashboard(container, props = {}) {
  if (!container) return;
  if (activeRoot) {
    activeRoot.unmount();
    activeRoot = null;
  }
  activeRoot = createRoot(container);
  activeRoot.render(<AdminDashboard {...props} />);
}

export function unmountAdminDashboard() {
  if (activeRoot) {
    activeRoot.unmount();
    activeRoot = null;
  }
}
