'use client';

import React from 'react';

const DesktopContext = React.createContext(true);

/**
 * Tells the client components whether to draw the laptop layout (768px and wider), so the server
 * renders one layout of a list or a photo block instead of both (a phone and a laptop variant of
 * every card doubled the DOM and the HTML of a page, BLD-485). On the server and while hydrating
 * the User-Agent decides, then the real width does.
 *
 * The width is applied in a transition: a synchronous swap of every card at once crashed the home
 * page when the window went from a laptop to a phone width (React error #185).
 */
export const DeviceProvider = ({
  phone,
  children
}: React.PropsWithChildren<{ phone: boolean }>) => {
  const [isDesktop, setIsDesktop] = React.useState(!phone);

  React.useEffect(() => {
    const query = window.matchMedia('(min-width: 768px)');
    const update = () => React.startTransition(() => setIsDesktop(query.matches));
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  return <DesktopContext.Provider value={isDesktop}>{children}</DesktopContext.Provider>;
};

/** Whether the screen is a laptop (see `DeviceProvider`). */
export const useIsDesktop = () => React.useContext(DesktopContext);
