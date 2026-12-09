
const panel=document.getElementById('st117-account'), by=id=>document.getElementById('st117-'+id);
const status=t=>by('state').textContent=t;
let client, session=null, recovery=false, busy=false, cloudLabel='Local saves · cloud backup optional';
const site='https://stiiizybon.github.io/STIIIZYBON-TD-Live/';
const bridge=()=>{const b=window.st117Bridge;if(!b?.available())throw Error('Return to the main menu first.');return b;};
const check=({data,error})=>{if(error)throw error;return data;};
function paint(){document.querySelectorAll('.st117-open').forEach(b=>{b.textContent=session?'MY ONLINE ACCOUNT':'ONLINE ACCOUNT / GUEST';});const badge=document.getElementById('st118-cloud-state');if(badge)badge.textContent=session?cloudLabel:'Guest · saved on this device';by('auth').hidden=!!session||recovery;by('user').hidden=!session||recovery;by('recovery').hidden=!recovery;}
function open(){panel.hidden=false;panel.removeAttribute('inert');paint();if(!client)status('Account service loading or unavailable. Guest play remains available.');}
document.addEventListener('click',e=>{if(e.target.closest('.st117-open'))open();});
async function action(a){
 if(a==='close'){panel.hidden=true;by('pass').value='';return;}
 if(!client){status('Account service unavailable or loading. Try again after reloading.');return;}if(busy)return;
 busy=true;panel.querySelectorAll('button:not([data-act="close"])').forEach(b=>b.disabled=true);
 try{
 const email=by('email').value.trim(),password=by('pass').value;
 if(a==='signup'||a==='login'){if(!email||password.length<8)throw Error('Enter your email and a password of at least 8 characters.');const data=check(await (a==='signup'?client.auth.signUp({email,password,options:{emailRedirectTo:site}}):client.auth.signInWithPassword({email,password})));session=data.session;by('pass').value='';status(session?'Signed in. Local progress has not been changed.':'Check your email for a confirmation link.');}
 else if(a==='reset'){if(!email)throw Error('Enter your email first.');check(await client.auth.resetPasswordForEmail(email,{redirectTo:site}));status('If eligible, a recovery email will be sent.');}
 else if(a==='password'){if(by('new').value.length<8)throw Error('Use at least 8 characters.');check(await client.auth.updateUser({password:by('new').value}));by('new').value='';recovery=false;status('Password updated.');}
 else if(a==='logout'){check(await client.auth.signOut());session=null;cloudLabel='Cloud backup not checked';status('Signed out. Local profiles remain on this device.');}
 else {
 const u=check(await client.auth.getUser()).user;if(!u)throw Error('Sign in again.');
 if(a==='profile'){const username=by('name').value.trim();if(username.length<3||username.length>24)throw Error('Username must be 3–24 characters.');check(await client.from('player_profiles').upsert({user_id:u.id,username},{onConflict:'user_id'}));status('Username saved.');}
 if(a==='upload'||a==='download'){
 const b=bridge();
 const old=check(await client.from('cloud_saves').select('save_data,revision,updated_at').eq('user_id',u.id).maybeSingle());
 if(a==='upload'){
 const data=b.backup();
 if(!confirm('Back up ALL local profiles on this browser to your signed-in account? Only continue if these profiles belong to you.' ))return;
 if(old&&!confirm('Replace cloud backup revision '+old.revision+' from '+new Date(old.updated_at).toLocaleString()+'?'))return;
 const row={save_data:data,game_version:window.stReleaseConfig?.version||'9.10.126',revision:old?Number(old.revision)+1:1,updated_at:new Date().toISOString()};
 const result=old?check(await client.from('cloud_saves').update(row).eq('user_id',u.id).eq('revision',old.revision).select('revision')):check(await client.from('cloud_saves').insert({...row,user_id:u.id}).select('revision'));
 if(result.length!==1)throw Error('Cloud save changed elsewhere. Reopen and review before retrying.');
 cloudLabel='Cloud backup saved · revision '+result[0].revision;status('Cloud backup saved. Revision '+result[0].revision+'.');
 }else{
 if(!old)throw Error('No cloud backup yet.');
 if(!confirm('Restore revision '+old.revision+'? This replaces the local profile list. Export a device backup first if needed.'))return;
 b.restore(old.save_data);
 }
 }
 }
 }catch(e){status(e.message||'Account request failed. Local progress remains available.');}
 finally{busy=false;paint();panel.querySelectorAll('button').forEach(b=>b.disabled=false);}
}
panel.addEventListener('click',e=>{const a=e.target.closest('button[data-act]')?.dataset.act;if(a)action(a);});
try{
 const {createClient}=await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/+esm');
 client=createClient('https://dxqgnrp npcjqgalggdfx.supabase.co'.replace(' ',''),'sb_publishable_43KedFWnab_1WVxL6u3nyA_V-xm5OHt');
 client.auth.onAuthStateChange((event,s)=>{session=s;if(event==='PASSWORD_RECOVERY'){recovery=true;open();status('Enter your new password.');}else if(!busy&&!recovery){status(s?'Signed in as '+(s.user.email||'player'):'Guest mode. Sign in or create an account.');}paint();});
 const data=check(await client.auth.getSession());session=data.session;paint();if(!recovery)status(session?'Signed in as '+(session.user.email||'player'):'Guest mode. Sign in or create an account.');
}catch(e){status('Online service unavailable. Guest play still works. '+(e.message||''));}
