import React, {useEffect,useState} from 'react';
import {signIn,membership,recentEvents,refreshSession,type CloudSession,type Membership} from './cloud-client';
import type {CloudEvent} from './cloud-queue';
export function CloudAccess({children}:{children:React.ReactNode}){
 const [offline,setOffline]=useState(false);
 const [account,setAccount]=useState<{session:CloudSession;member:Membership}|null>(null);
 const [email,setEmail]=useState(''),[password,setPassword]=useState(''),[error,setError]=useState(''),[busy,setBusy]=useState(false);
 const [events,setEvents]=useState<CloudEvent[]>([]);
 const [updated,setUpdated]=useState('');
 useEffect(()=>{
  if(!account||account.member.role!=='manager')return;
  let active=true, running=false;
  const poll=async()=>{if(running)return;running=true;try{const rows=await recentEvents(account.session);if(active){setEvents(rows);setUpdated(new Date().toLocaleTimeString());setError('');}}catch{if(active)setError('Não foi possível atualizar as atividades.');}finally{running=false;}};
  void poll();const timer=setInterval(poll,5000);
  return()=>{active=false;clearInterval(timer);};
 },[account]);
 useEffect(()=>{
  if(!account)return;
  let active=true;
  const timer=setTimeout(async()=>{try{const session=await refreshSession(account.session.refresh_token);const member=await membership(session);if(active)setAccount({session,member});}catch{if(active){setAccount(null);setEvents([]);setError('Sessão expirada. Entre novamente.');}}},Math.max(1000,(account.session.expires_in-60)*1000));
  return()=>{active=false;clearTimeout(timer);};
 },[account]);
 if(offline)return <>{children}</>;
 if(account?.member.role==='technician')return <main><p>Conta técnica conectada. Envio automático ainda indisponível nesta versão.</p><button onClick={()=>setAccount(null)}>Sair</button>{children}</main>;
 if(account?.member.role==='manager')return <main><h1>FitCheck Manager</h1><p>Atualização a cada 5 segundos · {updated||'Aguardando dados'}</p><button onClick={()=>{setAccount(null);setEvents([]);setUpdated('');setError('');}}>Sair</button>{error&&<p role="alert">{error}</p>}<h2>Atividades recentes</h2>{events.length===0&&<p>Nenhuma atividade recebida.</p>}{events.map(e=><section key={e.id}><strong>{e.unit_name} · {e.sector_name}</strong><p>{e.equipment_name} — {e.status}</p><small>{new Date(e.occurred_at).toLocaleString()}</small></section>)}</main>;
 return <main><h1>FitCheck</h1><p>Gestão de operações técnicas</p><form onSubmit={async e=>{e.preventDefault();setBusy(true);setError('');try{const session=await signIn(email.trim(),password);const member=await membership(session);setAccount({session,member});}catch{setError('Não foi possível entrar. Verifique suas credenciais e vínculo.');}finally{setBusy(false);setPassword('');}}}><label>E-mail profissional<input type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)}/></label><label>Senha<input type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)}/></label><button disabled={busy} type="submit">{busy?'Entrando…':'Entrar'}</button></form>{error&&<p role="alert">{error}</p>}<button disabled={busy} onClick={()=>setOffline(true)}>Continuar no modo offline</button></main>;
}
