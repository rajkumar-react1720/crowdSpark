import React from 'react';
import Navbar from './Navbar';
import s from '@/styles/AppLayout.module.scss';

export default function AppLayout({ children }) {
  return (
    <div className={s.layout}>
      <Navbar />
      <main className={s.main}>{children}</main>
      <footer className={s.footer}>
        This app is for educational purposes only. Do not use it for real fundraising or financial transactions.
      </footer>
    </div>
  );
}
