import React from 'react';

import { HeaderBottom, HeaderMiddle, HeaderTop } from './components';

export const AppHeader = () => {
  return (
    <header className='bg-background hidden md:block'>
      <HeaderTop />
      <HeaderMiddle />
      <HeaderBottom />
    </header>
  );
};
