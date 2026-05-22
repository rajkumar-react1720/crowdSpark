import React from 'react';
import s from '@/styles/StatCard.module.scss';

export default function StatCard({ label, value, icon: Icon }) {
  return (
    <div className={s.card}>
      <div className={s.top}>
        <span className={s.label}>{label}</span>
        {Icon && <div className={s.icon}><Icon /></div>}
      </div>
      <div className={s.value}>{value}</div>
    </div>
  );
}
