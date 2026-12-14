'use client';

import { useEffect } from 'react';
import type { Content } from '@/lib/types';
import { mountDashboard } from '@/client/dashboard';

const Tabs = () => (
  <div className="segs dtabs">
    <button type="button" data-view="dashboard">Edit page</button>
    <button type="button" data-view="stats">Stats</button>
  </div>
);

export default function Dashboard({ initial }: { initial: Content }) {
  useEffect(() => mountDashboard(initial), [initial]);

  return (
    <>
      <header className="adm-top">
        <b className="brand">ayawali.one</b>
        <a className="btn ghost" href="/" target="_blank" rel="noopener">View page</a>
        <button type="button" className="btn ghost" data-act="logout">Sign out</button>
      </header>
      <main>
        <div id="dash" className="dwrap">
          <div className="dh"><h1>Dashboard</h1><Tabs /></div>
          <p className="dsub">Every text, image and link can be changed, and the preview updates as you type. Nothing is public until you press Save changes.</p>
          <div className="dgrid">
            <div id="ed" />
            <aside id="pvw" aria-label="Live preview">
              <div className="phone" id="pv" />
              <p className="pcap">Live preview in <span id="pvl" /></p>
            </aside>
          </div>
        </div>
        <div id="stats" className="dwrap">
          <div className="dh"><h1>Stats</h1><Tabs /></div>
          <div className="dh"><p className="dsub" id="sttl" /><div className="segs dtabs" id="rgs" role="group" aria-label="Time range" /></div>
          <div className="kpis" id="kpis" />
          <section className="box">
            <div className="bh"><h2>Visits per day</h2><span className="muted" id="peak" /></div>
            <div className="chart" id="ch"><svg id="chs" role="img" aria-label="Visits per day" /><div className="tip" id="tip" hidden /></div>
            <details className="tbl"><summary>Show as a table</summary><div id="tbl" /></details>
          </section>
          <div className="g2" id="g2" />
          <p className="note">Counted by the site itself, without cookies or ad trackers. A unique visitor is counted once per day. Your own visits while signed in are not counted.</p>
        </div>
      </main>
      <div id="fx" aria-hidden="true" />
      <div id="toast" role="status" hidden />
    </>
  );
}
