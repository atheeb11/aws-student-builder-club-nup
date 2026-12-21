"use client";

import Link from "next/link";

import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  ArrowUpRight, Bell, ChevronDown, ChevronRight, Command, Globe, LogOut, Maximize2,
  IdCard, Menu, Minimize2, PanelLeftClose, PanelLeftOpen, Search, X, UserRound,
} from "lucide-react";
import { useEnterprise, formatJakartaDate } from "@/context/EnterpriseContext";
import { useLanguage } from "@/context/LanguageContext";
import { dashboardURL } from "@/lib/portalRoutes";
import type {CommitteeAccount} from "@/types/enterprise";
import {ClubBrand,ThemeButton} from "./PortalUI";

export interface SidebarNavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  badge?: number;
}
export interface SidebarNavGroup { group:string;items:SidebarNavItem[] }
interface DashboardShellProps {
  title:string;portalLabel:string;navGroups:SidebarNavGroup[];activeTab:string;
  onSelectTab:(id:string)=>void;account:CommitteeAccount;viewingId?:string;
  onSwitchAccount?:(id:string)=>void;children:React.ReactNode;
}
type Popup="profile"|"notifications"|"search"|"menu"|null;

export function DashboardShell({title,portalLabel,navGroups,activeTab,onSelectTab,account,viewingId,onSwitchAccount,children}:DashboardShellProps){
  const {state,darkMode,logout,updateState,hasPermission}=useEnterprise();
  const {language,setLanguage}=useLanguage();
  const [collapsed,setCollapsed]=useState(false);
  const [popup,setPopup]=useState<Popup>(null);
  const [query,setQuery]=useState("");
  const [full,setFull]=useState(false);
  const searchBox=useRef<HTMLDialogElement>(null);
  const drawer=useRef<HTMLDialogElement>(null);
  const toolbar=useRef<HTMLDivElement>(null);
  const pages=navGroups.flatMap(g=>g.items);
  const current=pages.find(p=>p.id===activeTab);
  const shown=pages.filter(p=>p.label.toLowerCase().includes(query.trim().toLowerCase()));
  const notifications=state.notifications.filter(n=>n.recipientId===account.id||n.recipientId==="all");
  const unread=notifications.filter(n=>!n.read).length;
  const select=(id:string)=>{onSelectTab(id);setPopup(null);};
  const openSearch=()=>{setQuery("");setPopup("search");};
  useEffect(()=>{
    const key=(e:KeyboardEvent)=>{
      if(e.key==="Escape")setPopup(null);
      if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"&&!document.querySelector("dialog[open]")){
        e.preventDefault();openSearch();
      }
    };
    const outside=(e:PointerEvent)=>{
      if(!toolbar.current?.contains(e.target as Node))setPopup(p=>p==="notifications"||p==="profile"?null:p);
    };
    const changed=()=>setFull(!!document.fullscreenElement);
    window.addEventListener("keydown",key);
    document.addEventListener("pointerdown",outside);
    document.addEventListener("fullscreenchange",changed);
    return ()=>{window.removeEventListener("keydown",key);document.removeEventListener("pointerdown",outside);document.removeEventListener("fullscreenchange",changed);};
  },[]);
  useLayoutEffect(()=>{
    const dialog=popup==="menu"?drawer.current:popup==="search"?searchBox.current:null;
    if(!dialog)return;
    dialog.showModal();
    if(popup==="search")dialog.querySelector("input")?.focus();
    if(popup==="menu")dialog.querySelector('[aria-current="page"]')?.scrollIntoView({block:"nearest",behavior:"instant"});
    return ()=>dialog.close();
  },[popup]);
  useLayoutEffect(()=>{
    window.scrollTo({top:0,behavior:"instant"});
    document.title=(current?.label||title)+" · "+title+" | AWS Student Builder Club";
  },[activeTab,current?.label,title]);
  const nav=(compact:boolean)=><>
    <nav className="club-nav" aria-label={title}>
    {navGroups.map(g=><div key={g.group}>
      {!compact&&<p>{g.group}</p>}
      {g.items.map(item=><button key={item.id} aria-label={item.label} title={compact?item.label:undefined}
        aria-current={activeTab===item.id?"page":undefined} onClick={()=>select(item.id)}>
        {item.icon}{!compact&&<><span>{item.label}</span>{!!item.badge&&<b>{item.badge}</b>}</>}
      </button>)}
    </div>)}
    </nav>
    <div className="club-sidefoot">
      <a href={dashboardURL("member")} aria-label="Member portal" title="Member portal"><IdCard size={17}/>{!compact&&<>Member portal<ArrowUpRight size={15}/></>}</a>
      <Link prefetch={false} href="/" aria-label="Visit club site" title="Visit club site"><Globe size={17}/>{!compact&&<>Visit club site<ArrowUpRight size={15}/></>}</Link>
    </div>
  </>;
  return <div className="club-ui club-admin" data-mode={darkMode?"dark":"light"} data-compact={collapsed}>
    <header className="club-header">
      <button className="club-icon club-mobile" aria-label="Open navigation" aria-haspopup="dialog" aria-expanded={popup==="menu"} onClick={()=>setPopup("menu")}><Menu size={21}/></button>
      <div className="club-brandzone"><ClubBrand/></div>
      <div className="club-bar">
        <button className="club-icon club-desktop" aria-label={collapsed?"Expand sidebar":"Collapse sidebar"} onClick={()=>setCollapsed(v=>!v)}>
          {collapsed?<PanelLeftOpen size={18}/>:<PanelLeftClose size={18}/>}
        </button>
        <div className="club-crumb"><span>{title}</span><ChevronRight size={14}/><strong>{current?.label||portalLabel}</strong></div>
        <div className="club-tools" ref={toolbar}>
          <button className="club-find" aria-label="Find a page" onClick={openSearch}>
            <Search size={16}/><span>Find a page</span><kbd><Command size={11}/> K</kbd>
          </button>
          <ThemeButton/>
          {hasPermission("notifications")&&<button className="club-icon" aria-label={unread?unread+" unread notifications":"Notifications"} aria-expanded={popup==="notifications"}
            onClick={()=>setPopup(popup==="notifications"?null:"notifications")}><Bell size={19}/>{unread>0&&<i/>}</button>}
          <button className="club-account" aria-label="Account menu" aria-expanded={popup==="profile"} onClick={()=>setPopup(popup==="profile"?null:"profile")}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img alt="" src={account.portraitUrl} width="34" height="34"/>
            <span>{account.fullName}<small>{account.position}</small></span><ChevronDown size={15}/>
          </button>
          {popup==="notifications"&&<section className="club-pop club-inbox" aria-label="Notifications">
            <div className="club-section-title"><h2>Notifications</h2>{unread>0&&<button className="club-link" onClick={()=>updateState(prev=>({
              ...prev,notifications:prev.notifications.map(n=>(n.recipientId===account.id||n.recipientId==="all")&&!n.read?{...n,read:true}:n),
            }))}>Mark all as read</button>}</div>
            {notifications.length===0&&<p className="club-empty">No notifications yet.</p>}
            {notifications.map(n=><article key={n.id} data-unread={!n.read}><strong>{n.title}</strong><p>{n.message}</p><small>{formatJakartaDate(n.createdAt)}</small></article>)}
          </section>}
          {popup==="profile"&&<section className="club-pop club-menu" aria-label="Account options">
            <div><strong>{account.fullName}</strong><small>{account.email||portalLabel}</small></div>
            {onSwitchAccount&&account.accessLevel==="super_admin"&&<label>View committee dashboard<select value={viewingId||account.id} onChange={e=>{onSwitchAccount(e.target.value);setPopup(null)}}>
              {state.committee.map(c=><option key={c.id} value={c.id}>{c.fullName} · {c.position}</option>)}</select></label>}
            {pages.some(p=>p.id==="profile")&&<button onClick={()=>select("profile")}><UserRound size={16}/>My profile</button>}
            <a href={dashboardURL("member")}><IdCard size={16}/>Member portal</a>
            {account.accessLevel==="super_admin"&&<a href={onSwitchAccount?"/admin":"/committee"}><ArrowUpRight size={16}/>{onSwitchAccount?"Administration":"Committee dashboard"}</a>}
            <ThemeButton withText/>
            <button onClick={()=>setLanguage(language==="en"?"id":"en")}><Globe size={16}/>Site language · {language==="en"?"English":"Indonesia"}</button>
            {typeof document!=="undefined"&&document.fullscreenEnabled&&<button onClick={()=>{setPopup(null);void (full?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>{})}}>
              {full?<Minimize2 size={16}/>:<Maximize2 size={16}/>}{full?"Exit full screen":"Full screen"}</button>}
            <button onClick={()=>void logout()}><LogOut size={16}/>Sign out</button>
          </section>}
        </div>
      </div>
    </header>
    <aside className="club-side">{nav(collapsed)}</aside>
    <main className="club-work">
      {activeTab!=="overview"&&activeTab!=="dashboard"&&<div className="club-pagehead"><h1>{current?.label||portalLabel}</h1></div>}
      <div className="club-module">{children}</div>
    </main>
    <dialog aria-label="Dashboard navigation" className="club-drawer" ref={drawer} onCancel={()=>setPopup(null)} onClick={e=>{if(e.target===drawer.current)setPopup(null)}}>
      {popup==="menu"&&<div>
        <div className="club-drawer-head"><ClubBrand/><button aria-label="Close menu" className="club-icon" onClick={()=>setPopup(null)}><X size={19}/></button></div>
        <button className="club-drawer-search" onClick={openSearch}><Search size={17}/>Find a page</button>
        {nav(false)}
      </div>}
    </dialog>
    <dialog className="club-searchbox" ref={searchBox} aria-label="Find a page" onCancel={()=>setPopup(null)} onClick={e=>{if(e.target===searchBox.current)setPopup(null)}}>
      {popup==="search"&&<div><label><Search size={19}/><input value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&shown.length)select(shown[0].id)}} placeholder="Search dashboard pages" aria-label="Search dashboard pages"/>
        <button className="club-icon" aria-label="Close search" onClick={()=>setPopup(null)}><X size={18}/></button></label>
        {shown.map(i=><button key={i.id} onClick={()=>select(i.id)}>{i.icon}{i.label}<ChevronRight size={15}/></button>)}
        {!shown.length&&<p className="club-empty">No matching pages</p>}
      </div>}
    </dialog>
  </div>;
}
