import React from 'react';
import Link from 'next/link';
import { Zap, Plus } from 'lucide-react';
import s from '@/styles/Navbar.module.scss';

export default function Navbar() {
  return (
    <nav className={s.navbar}>
      <div className={s.inner}>
        <Link href="/">
          <a className={s.logo}>
            <div className={s.logoIcon}>
              <Zap />
            </div>
            <span className={s.logoText}>Crowd<span>Spark</span></span>
          </a>
        </Link>

        <div className={s.nav}>
          <Link href="/"><a className={s.navLink}>Campaigns</a></Link>
          <Link href="/campaigns/new">
            <a className={s.createBtn}><Plus size={16} /> Create</a>
          </Link>
        </div>
      </div>
    </nav>
  );
}
