import{c as K,a as se,j as r,r as c,A as R,u as ce,g as le,b as de}from"./main-Cd2epCer.js";var N=c.createContext({}),J=["openid","profile","offline_access"],X=c.createContext(null);function ue({clientId:e,installationId:a,idpBaseUrl:i,apiBaseUrl:t,logoutRedirectUri:n,runtime:o,children:l}){const s=c.useMemo(()=>o??K({clientId:e,installationId:a,idpBaseUrl:i,apiBaseUrl:t,logoutRedirectUri:n,scopes:[...J]}),[o,e,a,i,t,n]),[d,u]=c.useState("initializing"),f=c.useContext(N);c.useEffect(()=>{const g=s.onAuthStateChange(u);return()=>{g(),o||s.destroy()}},[s,o]),c.useEffect(()=>{if(f.onAuthStateChange)return s.onAuthStateChange(g=>{var x;return(x=f.onAuthStateChange)==null?void 0:x.call(f,g)})},[s,f]),c.useEffect(()=>{if(f.onSecurityEvent)return s.onSecurityEvent(g=>{var x;return(x=f.onSecurityEvent)==null?void 0:x.call(f,g)})},[s,f]);const w=c.useCallback(()=>s.ensureAuthenticated(),[s]),p=c.useCallback(()=>s.logout({redirectToIdP:!0}),[s]),m=c.useMemo(()=>({authState:d,runtime:s,ensureAuthenticated:w,logout:p}),[d,s,w,p]);return r.jsx(X.Provider,{value:m,children:l})}function L(){const e=c.useContext(X);if(!e)throw new Error("useAuth must be used within an AuthProvider");return e}var fe={"auth.login":"Login","auth.signingOut":"Signing out...","auth.signOut":"Sign Out","auth.loading":"Loading authentication","contacts.title":"Contacts","contacts.edit":"Edit contacts","contacts.done":"Done editing","contacts.add":"+ Add Contact","contacts.addPlaceholder":"email@example.com or +254...","contacts.cancel":"Cancel","contacts.adding":"Adding...","contacts.addCta":"Add","contacts.primary":"Primary","contacts.verified":"Verified","contacts.verify":"Verify","contacts.remove":"Remove {{value}}","verify.title":"Verify Contact","verify.label":"Enter the verification code:","verify.submit":"Verify","verify.submitting":"Verifying...","verify.cta":"Verify","verify.cancel":"Cancel","verify.minimize":"Minimize","verify.enterCode":"Enter code","verify.dismiss":"Dismiss verification","verify.pendingBanner":"Verify {{value}}","verify.pendingFallback":"your contact","errors.loadProfile":"Couldn't load your profile","errors.network":"Network error — please retry","errors.generic":"Something went wrong: {{message}}","admin.open":"Admin Panel","profile.changeAvatar":"Change avatar","profile.editAvatar":"Edit","profile.openMenu":"Open profile menu","profile.dialog":"Profile","profile.fallbackName":"Profile","settings.country":"Country","settings.language":"Language","settings.selectCountry":"Select country","settings.selectLanguage":"Select language",tryAgain:"Try again"},pe={"auth.login":"Connexion","auth.signingOut":"Déconnexion…","auth.signOut":"Déconnexion","auth.loading":"Chargement de l'authentification","contacts.title":"Contacts","contacts.edit":"Modifier les contacts","contacts.done":"Terminer","contacts.add":"+ Ajouter un contact","contacts.addPlaceholder":"email@exemple.com ou +33…","contacts.cancel":"Annuler","contacts.adding":"Ajout…","contacts.addCta":"Ajouter","contacts.primary":"Principal","contacts.verified":"Vérifié","contacts.verify":"Vérifier","contacts.remove":"Supprimer {{value}}","verify.title":"Vérifier le contact","verify.label":"Entrez le code de vérification :","verify.submit":"Vérifier","verify.submitting":"Vérification…","verify.cta":"Vérifier","verify.cancel":"Annuler","verify.minimize":"Réduire","verify.enterCode":"Saisir le code","verify.dismiss":"Ignorer la vérification","verify.pendingBanner":"Vérifier {{value}}","verify.pendingFallback":"votre contact","errors.loadProfile":"Impossible de charger votre profil","errors.network":"Erreur réseau — veuillez réessayer","errors.generic":"Une erreur s'est produite : {{message}}","admin.open":"Panneau d'administration","profile.changeAvatar":"Modifier l'avatar","profile.editAvatar":"Modifier","profile.openMenu":"Ouvrir le menu du profil","profile.dialog":"Profil","profile.fallbackName":"Profil","settings.country":"Pays","settings.language":"Langue","settings.selectCountry":"Sélectionnez un pays","settings.selectLanguage":"Sélectionnez une langue",tryAgain:"Réessayer"},ge={"auth.login":"Ingia","auth.signOut":"Toka","verify.title":"Thibitisha Mawasiliano"},me={"auth.login":"تسجيل الدخول","auth.signOut":"تسجيل الخروج","verify.title":"تأكيد جهة الاتصال"},M={en:fe,fr:pe,sw:ge,ar:me};function we(e){const a=(e??"en").toLowerCase(),i=a.split("-")[0]??"en",t=M[a]??M[i]??M.en,n=M.en;return(o,l)=>{let s=t[o]??n[o]??o;if(l)for(const[d,u]of Object.entries(l))s=s.replace(`{{${d}}}`,u);return s}}function he(e){const a=(e??"en").toLowerCase().split("-")[0]??"";return a==="ar"||a==="he"||a==="fa"||a==="ur"}function C(){const{locale:e}=c.useContext(N);return c.useMemo(()=>we(e),[e])}var ve="/profile/profile.v1.ProfileService",xe="/profile/public";function be(){return crypto.randomUUID()}function V(e,a,i,t=!0){const n={"Content-Type":"application/json"};return t&&(n["Idempotency-Key"]=be()),e.fetch(`${ve}/${a}`,{method:"POST",headers:n,body:JSON.stringify(i)})}function ye(e){return e.fetch(`${xe}/user/info`,{method:"GET"})}function F(e,a,i){return V(e,"Update",{id:a,properties:i})}function Ce(e,a,i,t){return V(e,"AddContact",{profile_id:a,type:i,detail:t})}function Ee(e,a){return V(e,"CreateContactVerification",{contact_id:a})}function je(e,a,i){return V(e,"CheckVerification",{verification_id:a,code:i})}function ke(e,a){return V(e,"RemoveContact",{contact_id:a})}var Ae="/files/v1/media",Se="/files/files.v1.FilesService";async function Ne(e,a){var d;const i=((d=a.name)==null?void 0:d.trim())||"avatar.bin",t=await a.arrayBuffer(),n=a.type||"application/octet-stream",o=await e.fetch(`${Ae}/upload?filename=${encodeURIComponent(i)}`,{method:"POST",headers:{"Content-Type":n},body:t,timeoutMs:6e4}),l=o.content_uri??o.contentUri??"";if(!l)throw new Error("files upload: empty content_uri");const s=Z(l);if(!s)throw new Error(`files upload: unparseable content_uri ${l}`);return{contentUri:l,mediaId:s.mediaId,serverName:s.serverName}}async function Ie(e,a,i=86400){const t=await e.fetch(`${Se}/GetSignedDownloadUrl`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({media_id:a,expires_seconds:i})}),n=t.download_url??t.downloadUrl??"";if(!n)throw new Error("files: empty signed download_url");return{downloadUrl:n}}function Z(e){const a=e.trim();if(!a)return null;if(a.startsWith("mxc://")){const t=a.slice(6),n=t.indexOf("/");return n<=0||n===t.length-1?null:{serverName:t.slice(0,n),mediaId:t.slice(n+1).split(/[?#]/)[0]}}const i=a.match(/\/(?:files\/)?v1\/media\/(?:download|thumbnail)\/([^/]+)\/([^/?#]+)/);return i?{serverName:i[1],mediaId:i[2]}:null}function Pe(e){return e.contentUri.startsWith("mxc://")?e.contentUri:`mxc://${e.serverName}/${e.mediaId}`}var Te=512*1024,ze=/^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$/,De=/^mxc:\/\/[A-Za-z0-9._-]+\/[A-Za-z0-9_=-]+$/;function Y(e){if(e){if(e.startsWith("https://"))return e;if(e.startsWith("mxc://"))return De.test(e)?e:void 0;if(e.startsWith("data:"))return e.length>Te?void 0:ze.test(e)?e:void 0}}function Re(e){return e===0?"email":"phone"}function q(e,a){const i=Re(e.type);return{id:e.id,type:i,value:e.detail,verified:e.verified,primary:i==="email"&&!!a&&e.detail.toLowerCase()===a.toLowerCase()}}function Oe(e){return e===0||e===0||e==="EMAIL"||e==="email"||e==="ContactType_EMAIL"}function Q(e){const a=e.filter(t=>{var n;return Oe(t.type)&&!!((n=t.detail)!=null&&n.trim())});return a.length===0?"":(a.find(t=>t.verified)??a[0]).detail.trim()}function _e(e){const a=e.properties,i=a.au_name??"",t=Y(a.au_avater_uri||void 0),n=a.language||void 0,o=a.country||void 0,l=Q(e.contacts),s=e.contacts.map(d=>q(d,l));return{id:e.id,name:i,email:l,picture:t,language:n,country:o,contacts:s}}function Ue(e){const a=e.name??"",i=Y(e.url||void 0),t=e.contacts??[],n=Q(t)||(typeof e.email=="string"?e.email.trim():""),o=t.map(l=>q(l,n));return{id:e.sub,name:a,email:n,picture:i,contacts:o}}function Le(e){const a={};return e.name!==void 0&&(a.au_name=e.name),e.picture!==void 0&&(a.au_avater_uri=e.picture),e.language!==void 0&&(a.language=e.language),e.country!==void 0&&(a.country=e.country),a}var Ve={loading:!0,error:null,profile:null,pendingVerification:null};function Me(e,a){var i;switch(a.type){case"LOADING":return{...e,loading:!0,error:null};case"LOADED":return{loading:!1,error:null,profile:a.profile,pendingVerification:null};case"ERROR":return{...e,loading:!1,error:a.error};case"UPDATED_PROFILE":return e.profile?{...e,profile:{...e.profile,...a.updates}}:e;case"ADDED_CONTACT":return e.profile?{...e,profile:{...e.profile,contacts:[...e.profile.contacts,a.contact]}}:e;case"REMOVED_CONTACT":return e.profile?{...e,profile:{...e.profile,contacts:e.profile.contacts.filter(t=>t.id!==a.contactId)},pendingVerification:((i=e.pendingVerification)==null?void 0:i.contactId)===a.contactId?null:e.pendingVerification}:e;case"UPDATED_CONTACT":return e.profile?{...e,profile:{...e.profile,contacts:e.profile.contacts.map(t=>t.id===a.contact.id?a.contact:t)}}:e;case"PENDING_VERIFICATION":return{...e,pendingVerification:a.pending};default:return e}}var ee=c.createContext(null);function Fe({children:e}){var x,j,E,P,T,B,$;const{runtime:a}=L(),[i,t]=c.useReducer(Me,Ve);c.useEffect(()=>{let h=!1;return t({type:"LOADING"}),(async()=>{try{const v=await ye(a);h||t({type:"LOADED",profile:Ue(v)})}catch(v){h||t({type:"ERROR",error:v instanceof Error?v.message:"Failed to load profile"})}})(),()=>{h=!0}},[a]);const n=c.useCallback(async h=>{var y;const v=(y=i.profile)==null?void 0:y.id;v&&(await F(a,v,Le(h)),t({type:"UPDATED_PROFILE",updates:h}))},[a,(x=i.profile)==null?void 0:x.id]),o=c.useCallback(async h=>{var S;const v=(S=i.profile)==null?void 0:S.id;if(!v)return;const y=await Ne(a,h),I=Pe(y);await F(a,v,{au_avater_uri:I}),t({type:"UPDATED_PROFILE",updates:{picture:I}})},[a,(j=i.profile)==null?void 0:j.id]),l=c.useCallback(async h=>{var y;const v=(y=i.profile)==null?void 0:y.id;v&&(await F(a,v,{language:h}),t({type:"UPDATED_PROFILE",updates:{language:h}}))},[a,(E=i.profile)==null?void 0:E.id]),s=c.useCallback(async h=>{var y;const v=(y=i.profile)==null?void 0:y.id;v&&(await F(a,v,{country:h}),t({type:"UPDATED_PROFILE",updates:{country:h}}))},[a,(P=i.profile)==null?void 0:P.id]),d=c.useCallback(async(h,v)=>{var G;const y=(G=i.profile)==null?void 0:G.id;if(!y)return;const S=await Ce(a,y,h==="email"?0:1,v),z=_e(S.data),D=z.contacts.find(oe=>oe.value===v)??z.contacts.at(-1);D&&(t({type:"ADDED_CONTACT",contact:D}),t({type:"PENDING_VERIFICATION",pending:{contactId:D.id,verificationId:S.verification_id}}))},[a,(T=i.profile)==null?void 0:T.id]),u=c.useCallback(async h=>{await ke(a,h),t({type:"REMOVED_CONTACT",contactId:h})},[a]),f=c.useCallback(async h=>{const v=await Ee(a,h);t({type:"PENDING_VERIFICATION",pending:{contactId:h,verificationId:v.id}})},[a]),w=c.useCallback(async(h,v)=>{var S,z;const y=(S=i.pendingVerification)==null?void 0:S.verificationId;if(!y)return;await je(a,y,v);const I=(z=i.profile)==null?void 0:z.contacts.find(D=>D.id===h);I&&t({type:"UPDATED_CONTACT",contact:{...I,verified:!0}}),t({type:"PENDING_VERIFICATION",pending:null})},[a,(B=i.pendingVerification)==null?void 0:B.verificationId,($=i.profile)==null?void 0:$.contacts]),p=c.useCallback(()=>t({type:"PENDING_VERIFICATION",pending:null}),[]),m=c.useCallback((h,v)=>{t({type:"PENDING_VERIFICATION",pending:{contactId:h,verificationId:v}})},[]),g=c.useMemo(()=>({state:i,updateProfile:n,uploadAvatar:o,setLanguage:l,setCountry:s,addContact:d,removeContact:u,sendVerification:f,verifyContact:w,dismissVerification:p,requestVerification:m}),[i,n,o,l,s,d,u,f,w,p,m]);return r.jsx(ee.Provider,{value:g,children:e})}function k(){const e=c.useContext(ee);if(!e)throw new Error("useProfile must be used within a ProfileProvider");return e}async function Be(e){const a=new TextEncoder().encode(e),i=await crypto.subtle.digest("SHA-256",a);return Array.from(new Uint8Array(i)).map(t=>t.toString(16).padStart(2,"0")).join("")}function ae(e,a){const i=c.useContext(N),[t,n]=c.useState(null);return c.useEffect(()=>{if(!i.gravatar||!e){n(null);return}let o=!1;const l=e.trim().toLowerCase();return Be(l).then(s=>{o||n(`https://www.gravatar.com/avatar/${s}?s=${a}&d=identicon`)}),()=>{o=!0}},[i.gravatar,e,a]),t}function te(e){const{runtime:a}=L(),[i,t]=c.useState(()=>W(e));return c.useEffect(()=>{let n=!1;const o=W(e);if(o!==null&&!re(e)){t(o);return}if(!e||!a){t(null);return}const l=Z(e);if(!l){t(o);return}return t(null),Ie(a,l.mediaId).then(s=>{n||t(s.downloadUrl)}).catch(()=>{n||t(null)}),()=>{n=!0}},[e,a]),i}function W(e){return e&&(e.startsWith("https://")&&!re(e)||e.startsWith("data:image/")||e.startsWith("blob:"))?e:null}function re(e){return e?e.startsWith("mxc://")?!0:/\/(?:files\/)?v1\/media\/(?:download|thumbnail)\//.test(e):!1}function ie(e){return e.split(/\s+/).slice(0,2).map(a=>a[0]??"").join("").toUpperCase()}var $e=[137,80,78,71,13,10,26,10],Ge=[255,216,255],We=[71,73,70,56,55,97],He=[71,73,70,56,57,97],Ke=[82,73,70,70];function O(e,a){if(e.length<a.length)return!1;for(let i=0;i<a.length;i++)if(e[i]!==a[i])return!1;return!0}async function Je(e){return typeof e.arrayBuffer=="function"?e.arrayBuffer():new Promise((a,i)=>{const t=new FileReader;t.onload=()=>a(t.result),t.onerror=()=>i(t.error??new Error("FileReader error")),t.readAsArrayBuffer(e)})}async function Xe(e,a){if(e.size>a.maxBytes)throw new R("AVATAR_TOO_LARGE",`avatar too large (${e.size} > ${a.maxBytes})`);const i=e.slice(0,16),t=new Uint8Array(await Je(i)),n=O(t,$e),o=O(t,Ge),l=O(t,We)||O(t,He),s=O(t,Ke)&&t[8]===87&&t[9]===69&&t[10]===66&&t[11]===80;if(!(n||o||l||s))throw new R("AVATAR_TYPE_UNSUPPORTED","avatar type unsupported");if(a.skipDimensionsCheck)return;const d=a.maxDimension??4096;try{const u=await createImageBitmap(e);if(u.width>d||u.height>d)throw new R("AVATAR_DIMENSIONS_EXCEEDED",`avatar dimensions exceed ${d}`)}catch(u){throw u instanceof R?u:new R("AVATAR_DIMENSIONS_EXCEEDED","avatar dimension check failed",u)}}function Ze({maxAvatarBytes:e=2*1024*1024,onError:a}={}){const{state:i,uploadAvatar:t}=k(),n=c.useContext(N),o=C(),l=c.useRef(null),s=i.profile,d=te(s==null?void 0:s.picture),u=ae(s==null?void 0:s.email,112),f=c.useCallback(()=>{var m;return(m=l.current)==null?void 0:m.click()},[]),w=c.useCallback(async m=>{var x,j;const g=(x=m.target.files)==null?void 0:x[0];if(m.target.value="",!!g)try{await Xe(g,{maxBytes:e}),await t(g)}catch(E){(j=a??n.onError)==null||j(E)}},[t,e,a,n]);if(!s)return null;const p=d||u;return r.jsxs(r.Fragment,{children:[r.jsxs("div",{className:"aiw-avatar-large",onClick:f,role:"button",tabIndex:0,"aria-label":o("profile.changeAvatar"),onKeyDown:m=>{(m.key==="Enter"||m.key===" ")&&f()},children:[p?r.jsx("img",{src:p,alt:s.name,onError:m=>{m.currentTarget.style.display="none"}}):r.jsx("span",{className:"aiw-avatar-initials",children:ie(s.name)}),r.jsx("div",{className:"aiw-avatar-overlay",children:o("profile.editAvatar")})]}),r.jsx("input",{ref:l,type:"file",accept:"image/png,image/jpeg,image/webp,image/gif",className:"aiw-hidden-input",onChange:w,tabIndex:-1,"aria-label":o("profile.changeAvatar"),"aria-hidden":"true"})]})}var Ye=[{code:"en",name:"English"},{code:"sw",name:"Kiswahili"},{code:"fr",name:"Français"},{code:"ar",name:"العربية"},{code:"pt",name:"Português"},{code:"es",name:"Español"},{code:"de",name:"Deutsch"},{code:"zh",name:"中文"},{code:"hi",name:"हिन्दी"},{code:"ja",name:"日本語"}],_={fill:"none",stroke:"currentColor",strokeWidth:1.7,strokeLinecap:"round",strokeLinejoin:"round"};function A({size:e=18,children:a}){return r.jsx("svg",{width:e,height:e,viewBox:"0 0 24 24",fill:_.fill,stroke:_.stroke,strokeWidth:_.strokeWidth,strokeLinecap:_.strokeLinecap,strokeLinejoin:_.strokeLinejoin,children:a})}function qe({size:e=18}){return r.jsxs(A,{size:e,children:[r.jsx("rect",{x:"3",y:"5",width:"18",height:"14",rx:"2"}),r.jsx("path",{d:"M3 7l9 6 9-6"})]})}function Qe({size:e=18}){return r.jsx(A,{size:e,children:r.jsx("path",{d:"M6.62 10.79a15.05 15.05 0 006.59 6.59l2.2-2.2a1 1 0 011.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 011 1V20a1 1 0 01-1 1A17 17 0 013 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.46.57 3.58a1 1 0 01-.24 1.01l-2.2 2.2z"})})}function ea({size:e=18}){return r.jsxs(A,{size:e,children:[r.jsx("circle",{cx:"12",cy:"8",r:"4"}),r.jsx("path",{d:"M4 21v-1a6 6 0 0112 0v1"})]})}function aa({size:e=16}){return r.jsx(A,{size:e,children:r.jsx("path",{d:"M16.47 3.53a2.1 2.1 0 013 3L8.36 17.64l-4.36 1 1-4.36L16.47 3.53z"})})}function ne({size:e=14}){return r.jsx(A,{size:e,children:r.jsx("path",{d:"M18 6L6 18M6 6l12 12"})})}function ta({size:e=18}){return r.jsxs(A,{size:e,children:[r.jsx("path",{d:"M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"}),r.jsx("polyline",{points:"16 17 21 12 16 7"}),r.jsx("line",{x1:"21",y1:"12",x2:"9",y2:"12"})]})}function ra({size:e=16}){return r.jsxs(A,{size:e,children:[r.jsx("path",{d:"M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6"}),r.jsx("polyline",{points:"15 3 21 3 21 9"}),r.jsx("line",{x1:"10",y1:"14",x2:"21",y2:"3"})]})}function ia({size:e=16}){return r.jsxs(A,{size:e,children:[r.jsx("circle",{cx:"12",cy:"12",r:"10"}),r.jsx("line",{x1:"2",y1:"12",x2:"22",y2:"12"}),r.jsx("path",{d:"M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"})]})}function na({size:e=16}){return r.jsxs(A,{size:e,children:[r.jsx("path",{d:"M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"}),r.jsx("circle",{cx:"12",cy:"9",r:"2.5"})]})}function oa(){const{state:e,setLanguage:a}=k(),i=C(),t=c.useCallback(o=>{a(o.target.value).catch(console.error)},[a]),n=e.profile;return n?r.jsxs("div",{className:"aiw-field",children:[r.jsxs("span",{className:"aiw-field-label",children:[r.jsx(ia,{}),i("settings.language")]}),r.jsx("select",{className:"aiw-select",value:n.language??"en",onChange:t,"aria-label":i("settings.selectLanguage"),children:Ye.map(o=>r.jsx("option",{value:o.code,children:o.name},o.code))})]}):null}var sa=[{code:"KE",name:"Kenya"},{code:"TZ",name:"Tanzania"},{code:"UG",name:"Uganda"},{code:"RW",name:"Rwanda"},{code:"ET",name:"Ethiopia"},{code:"NG",name:"Nigeria"},{code:"GH",name:"Ghana"},{code:"ZA",name:"South Africa"},{code:"US",name:"United States"},{code:"GB",name:"United Kingdom"},{code:"CA",name:"Canada"},{code:"AU",name:"Australia"},{code:"DE",name:"Germany"},{code:"FR",name:"France"},{code:"IN",name:"India"},{code:"BR",name:"Brazil"},{code:"CN",name:"China"},{code:"JP",name:"Japan"}];function ca(){const{state:e,setCountry:a}=k(),i=C(),t=c.useCallback(o=>{a(o.target.value).catch(console.error)},[a]),n=e.profile;return n?r.jsxs("div",{className:"aiw-field",children:[r.jsxs("span",{className:"aiw-field-label",children:[r.jsx(na,{}),i("settings.country")]}),r.jsxs("select",{className:"aiw-select",value:n.country??"",onChange:t,"aria-label":i("settings.selectCountry"),children:[r.jsx("option",{value:"",disabled:!0,children:i("settings.selectCountry")}),sa.map(o=>r.jsx("option",{value:o.code,children:o.name},o.code))]})]}):null}function la({contact:e,editing:a}){const{removeContact:i,sendVerification:t}=k(),n=c.useContext(N),o=C(),l=c.useCallback(()=>{e.primary||i(e.id).catch(d=>{var u;(u=n==null?void 0:n.onError)==null||u.call(n,d),console.error(d)})},[e.id,e.primary,i,n]),s=c.useCallback(()=>{t(e.id).catch(d=>{var u;(u=n==null?void 0:n.onError)==null||u.call(n,d),console.error(d)})},[e.id,t,n]);return r.jsxs("div",{className:"aiw-contact-item",children:[r.jsx("span",{className:"aiw-contact-icon",children:e.type==="email"?r.jsx(qe,{size:16}):r.jsx(Qe,{size:16})}),r.jsx("span",{className:"aiw-contact-value",children:e.value}),a&&r.jsxs(r.Fragment,{children:[e.primary&&r.jsx("span",{className:"aiw-badge aiw-badge--primary",children:o("contacts.primary")}),e.verified?r.jsx("span",{className:"aiw-badge aiw-badge--verified",children:o("contacts.verified")}):r.jsx("button",{className:"aiw-badge aiw-badge--unverified aiw-badge--clickable",onClick:s,title:o("contacts.verify"),children:o("contacts.verify")}),!e.primary&&r.jsx("button",{className:"aiw-contact-delete",onClick:l,"aria-label":o("contacts.remove",{value:e.value}),title:o("contacts.remove",{value:e.value}),children:r.jsx(ne,{size:12})})]})]})}function da(e){return e.includes("@")?"email":"phone"}function ua(){const{state:e,addContact:a}=k(),i=C(),[t,n]=c.useState(!1),[o,l]=c.useState(!1),[s,d]=c.useState(""),[u,f]=c.useState(!1),w=c.useCallback(async m=>{m.preventDefault();const g=s.trim();if(g){f(!0);try{const x=da(g);await a(x,g),l(!1),d("")}catch(x){console.error("Failed to add contact:",x)}finally{f(!1)}}},[s,a]),p=e.profile;return p?r.jsxs("div",{className:"aiw-section",children:[r.jsxs("div",{className:"aiw-section-header",children:[r.jsx("div",{className:"aiw-section-title",children:i("contacts.title")}),r.jsx("button",{className:`aiw-section-action${t?" aiw-section-action--active":""}`,onClick:()=>{n(!t),t&&(l(!1),d(""))},"aria-label":i(t?"contacts.done":"contacts.edit"),title:i(t?"contacts.done":"contacts.edit"),children:r.jsx(aa,{})})]}),p.contacts.map(m=>r.jsx(la,{contact:m,editing:t},m.id)),t&&(o?r.jsxs("form",{onSubmit:w,style:{marginTop:8},children:[r.jsx("input",{className:"aiw-input",type:"text",value:s,onChange:m=>d(m.target.value),placeholder:i("contacts.addPlaceholder"),autoFocus:!0}),r.jsxs("div",{className:"aiw-dialog-actions",children:[r.jsx("button",{type:"button",className:"aiw-btn aiw-btn--secondary",onClick:()=>{l(!1),d("")},children:i("contacts.cancel")}),r.jsx("button",{type:"submit",className:"aiw-btn aiw-btn--primary",disabled:!s.trim()||u,children:i(u?"contacts.adding":"contacts.addCta")})]})]}):r.jsx("div",{className:"aiw-add-buttons",children:r.jsx("button",{className:"aiw-btn-add",onClick:()=>l(!0),children:i("contacts.add")})}))]}):null}function fa(){const{runtime:e,authState:a}=L(),[i,t]=c.useState([]);return c.useEffect(()=>{if(a!=="authenticated"){t([]);return}let n=!1;return e.getRoles().then(o=>{n||t(o)}),()=>{n=!0}},[e,a]),i}var pa=["owner","admin"];function ga({adminPanelUrl:e}){const a=fa(),i=C();return a.some(n=>pa.includes(n))?r.jsx("div",{className:"aiw-section",children:r.jsxs("a",{href:e,target:"_blank",rel:"noopener noreferrer",className:"aiw-btn-admin",children:[r.jsx(ra,{}),i("admin.open")]})}):null}function ma({onLogout:e}){const{logout:a}=L(),i=C(),[t,n]=c.useState(!1),o=c.useCallback(async()=>{n(!0);try{await a(),e==null||e()}catch(l){console.error("Logout failed:",l)}finally{n(!1)}},[a,e]);return r.jsx("div",{className:"aiw-section",children:r.jsxs("button",{className:"aiw-btn-logout",onClick:o,disabled:t,children:[r.jsx(ta,{size:16}),i(t?"auth.signingOut":"auth.signOut")]})})}function wa(){return r.jsx("div",{className:"aiw-loading-container",children:r.jsx("div",{className:"aiw-spinner",children:r.jsx("div",{className:"aiw-spinner-circle"})})})}var ha=["a[href]","area[href]","button:not([disabled])","input:not([disabled])","select:not([disabled])","textarea:not([disabled])",'[tabindex]:not([tabindex="-1"])'].join(",");function H(e){const a=e.querySelectorAll(ha),i=[];return a.forEach(t=>{t.hasAttribute("disabled")||t.getAttribute("aria-hidden")!=="true"&&i.push(t)}),i}function va(e,a){c.useEffect(()=>{var l;if(!a)return;const i=e.current;if(!i)return;const t=document.activeElement,n=H(i);n.length>0&&!i.contains(document.activeElement)&&((l=n[0])==null||l.focus());const o=s=>{if(s.key!=="Tab")return;const d=H(i);if(d.length===0){s.preventDefault();return}const u=d[0],f=d[d.length-1],w=document.activeElement;s.shiftKey?(w===u||!i.contains(w))&&(s.preventDefault(),f.focus()):(w===f||!i.contains(w))&&(s.preventDefault(),u.focus())};return i.addEventListener("keydown",o),()=>{if(i.removeEventListener("keydown",o),t&&typeof t.focus=="function")try{t.focus()}catch{}}},[e,a])}function xa({open:e=!0,onMinimize:a}){const{state:i,verifyContact:t,dismissVerification:n}=k(),o=c.useContext(N),l=C(),[s,d]=c.useState(""),[u,f]=c.useState(!1),w=c.useRef(null),p=i.pendingVerification,m=e&&p!==null;va(w,m),c.useEffect(()=>{d("")},[p==null?void 0:p.verificationId]);const g=c.useCallback(async E=>{var P;if(E.preventDefault(),!(!s.trim()||!p)){f(!0);try{await t(p.contactId,s.trim()),d("")}catch(T){(P=o==null?void 0:o.onError)==null||P.call(o,T),console.error("Verification failed:",T)}finally{f(!1)}}},[s,p,t,o]),x=c.useCallback(()=>{a&&a()},[a]),j=c.useCallback(()=>{x()},[x]);return m?r.jsx("div",{className:"aiw-dialog-backdrop",onClick:j,children:r.jsxs("div",{ref:w,className:"aiw-dialog",onClick:E=>E.stopPropagation(),role:"dialog","aria-modal":"true","aria-label":l("verify.title"),children:[r.jsxs("div",{className:"aiw-dialog-header",children:[r.jsx("div",{className:"aiw-dialog-title",children:l("verify.title")}),r.jsx("button",{type:"button",className:"aiw-dialog-close","aria-label":l("verify.minimize"),title:l("verify.minimize"),onClick:x,children:r.jsx(ne,{size:14})})]}),r.jsxs("form",{onSubmit:g,children:[r.jsxs("label",{children:[r.jsx("span",{className:"aiw-field-label",children:l("verify.label")}),r.jsx("input",{className:"aiw-input",type:"text",value:s,onChange:E=>d(E.target.value),placeholder:"000000",autoFocus:!0,inputMode:"numeric",maxLength:8})]}),r.jsxs("div",{className:"aiw-dialog-actions",children:[r.jsx("button",{type:"button",className:"aiw-btn aiw-btn--secondary",onClick:n,children:l("verify.cancel")}),r.jsx("button",{type:"submit",className:"aiw-btn aiw-btn--primary",disabled:!s.trim()||u,children:l(u?"verify.submitting":"verify.submit")})]})]})]})}):null}function ba({onEnterCode:e}){var s;const{state:a,dismissVerification:i}=k(),t=C(),n=a.pendingVerification;if(!n)return null;const o=(s=a.profile)==null?void 0:s.contacts.find(d=>d.id===n.contactId),l=(o==null?void 0:o.value)??t("verify.pendingFallback");return r.jsxs("div",{className:"aiw-verify-banner",role:"status","aria-live":"polite",children:[r.jsx("span",{className:"aiw-verify-banner-text",children:t("verify.pendingBanner",{value:l})}),r.jsxs("div",{className:"aiw-verify-banner-actions",children:[r.jsx("button",{type:"button",className:"aiw-verify-banner-btn",onClick:e,children:t("verify.enterCode")}),r.jsx("button",{type:"button",className:"aiw-verify-banner-dismiss","aria-label":t("verify.dismiss"),title:t("verify.dismiss"),onClick:i,children:"×"})]})]})}function ya({adminPanelUrl:e,onLogout:a}){const{state:i}=k(),t=i.pendingVerification,[n,o]=c.useState(!1),l=(t==null?void 0:t.verificationId)??null;c.useEffect(()=>{o(!!l)},[l]);const s=c.useCallback(()=>o(!1),[]),d=c.useCallback(()=>o(!0),[]);if(i.loading)return r.jsx(wa,{});if(i.error)return r.jsx("div",{className:"aiw-error",role:"status","aria-live":"polite",children:i.error});const u=i.profile;return u?r.jsxs(r.Fragment,{children:[r.jsxs("div",{className:"aiw-profile-header",children:[r.jsx(Ze,{}),r.jsxs("div",{className:"aiw-profile-info",children:[r.jsx("div",{className:"aiw-profile-name",children:u.name}),r.jsx("div",{className:"aiw-profile-email",children:u.email})]})]}),r.jsxs("div",{className:"aiw-section",children:[r.jsx(oa,{}),r.jsx(ca,{})]}),r.jsx(ua,{}),e&&r.jsx(ga,{adminPanelUrl:e}),r.jsx(ma,{onLogout:a}),t&&!n&&r.jsx(ba,{onEnterCode:d}),r.jsx(xa,{open:n,onMinimize:s})]}):null}function Ca({adminPanelUrl:e,onLogout:a}){const[i,t]=c.useState(!1),n=c.useRef(null),o=c.useRef(null),{state:l}=k(),s=C(),d=l.profile,u=te(d==null?void 0:d.picture),f=ae(d==null?void 0:d.email,80),w=c.useCallback(()=>t(g=>!g),[]),p=c.useCallback(()=>{t(!1),queueMicrotask(()=>{var g;try{(g=o.current)==null||g.focus()}catch{}})},[]);c.useEffect(()=>{if(!i)return;const g=x=>{const j=x.composedPath();n.current&&!j.includes(n.current)&&p()};return document.addEventListener("click",g,!0),()=>document.removeEventListener("click",g,!0)},[i,p]),c.useEffect(()=>{if(!i)return;const g=x=>{x.key==="Escape"&&p()};return document.addEventListener("keydown",g),()=>document.removeEventListener("keydown",g)},[i,p]);const m=u||f;return r.jsxs("div",{ref:n,style:{position:"relative",display:"inline-block"},children:[r.jsx("button",{ref:o,className:"aiw-trigger",onClick:w,"aria-label":s("profile.openMenu"),"aria-expanded":i,children:m?r.jsx("img",{src:m,alt:(d==null?void 0:d.name)??s("profile.fallbackName"),onError:g=>{g.currentTarget.style.display="none"}}):r.jsx("span",{className:"aiw-trigger-initials",children:d?ie(d.name):"?"})}),r.jsx("div",{className:`aiw-popover ${i?"aiw-popover--open":""}`,role:"dialog","aria-label":s("profile.dialog"),children:r.jsx(ya,{adminPanelUrl:e,onLogout:a})})]})}function Ea(e){switch(e){case"authenticated":case"refreshing":return"profile";case"unauthenticated":case"error":return"login";case"initializing":default:return"hidden"}}var ja={OAUTH_POPUP_BLOCKED:"Pop-ups are blocked for this site. Allow pop-ups and try again.",OAUTH_POPUP_TIMEOUT:"Sign-in took too long to complete. Please try again.",OAUTH_STATE_MISMATCH:"Sign-in session expired. Please try again.",TOKEN_EXCHANGE_FAILED:"Couldn't exchange authorization code — contact support if this persists.",NETWORK_ERROR:"Network error — please check your connection and retry.",NETWORK_TIMEOUT:"Network timed out — please retry.",OFFLINE:"You appear to be offline.",DISCOVERY_FAILED:"Authentication service is unreachable — please try again in a moment."};function ka({adminPanelUrl:e,onLogout:a}){const{authState:i,ensureAuthenticated:t}=L(),n=C(),[o,l]=c.useState(null),[s,d]=c.useState(!1),u=c.useCallback(async()=>{d(!0),l(null);try{await t()}catch(w){const p=w==null?void 0:w.code;if(p==="OAUTH_POPUP_CLOSED")return;const m=p&&ja[p],g=w instanceof Error?w.message:"Sign-in failed.";l(m??g),console.error("[stawi/profile] sign-in failed:",w)}finally{d(!1)}},[t]),f=Ea(i);return f==="hidden"?null:f==="profile"?r.jsx(Fe,{children:r.jsx(Ca,{adminPanelUrl:e,onLogout:a})}):r.jsxs("div",{className:"aiw-signin-wrapper",children:[r.jsxs("button",{className:"aiw-signin-trigger",onClick:()=>void u(),"aria-label":n("auth.login"),disabled:s,children:[r.jsx("span",{className:"aiw-signin-label",children:n("auth.login")}),r.jsx("span",{className:"aiw-signin-avatar",children:r.jsx(ea,{size:18})})]}),o&&r.jsx("div",{role:"alert",className:"aiw-signin-error",children:o})]})}var Aa=class extends c.Component{constructor(){super(...arguments),this.state={error:null}}static getDerivedStateFromError(e){return{error:e.message}}componentDidCatch(e,a){console.error("[profile] Error:",e,a.componentStack)}render(){return this.state.error?r.jsxs("div",{className:"aiw-error",role:"alert","aria-live":"assertive",children:["Something went wrong: ",this.state.error]}):this.props.children}};function Sa({installationId:e,clientId:a,idpBaseUrl:i,apiBaseUrl:t,logoutRedirectUri:n,adminPanelUrl:o,onLogout:l,locale:s,gravatar:d,onError:u,onAuthStateChange:f,onSecurityEvent:w,onMetric:p,runtime:m}){const g=c.useMemo(()=>({onError:u,onAuthStateChange:f,onSecurityEvent:w,onMetric:p,gravatar:d??!1,locale:s??"en"}),[u,f,w,p,d,s]);return r.jsx(Aa,{children:r.jsx(N.Provider,{value:g,children:r.jsx(ue,{clientId:a??e,installationId:e,idpBaseUrl:i,apiBaseUrl:t,logoutRedirectUri:n,runtime:m,children:r.jsx(ka,{adminPanelUrl:o,onLogout:l})})})})}var Na="",Ia=`${Na}
:host {
  color-scheme: dark light;
  --aiw-bg: #2c2a28;
  --aiw-surface: #363432;
  --aiw-text: #e8e6e1;
  --aiw-text-secondary: #9c9a94;
  --aiw-border: #4a4745;
  --aiw-primary: #d97757;
  --aiw-primary-hover: #c4633f;
  --aiw-danger: #c44040;
  --aiw-danger-hover: #a83232;
  --aiw-muted: rgba(255,255,255,0.08);
  --aiw-muted-strong: rgba(255,255,255,0.14);
  --aiw-radius: 16px;
  --aiw-radius-sm: 10px;
  --aiw-shadow: 0 8px 32px rgba(0,0,0,0.25), 0 2px 8px rgba(0,0,0,0.15);
  --aiw-font-heading: 'Poppins', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  --aiw-font-body: 'Lora', Georgia, "Times New Roman", serif;
  --aiw-font-size-base: 14px;
  --aiw-font-weight-heading: 600;
  --aiw-font-weight-body: 400;
  --aiw-popover-width: 360px;
  --aiw-popover-offset: 8px;
  --aiw-z-popover: 10000;
  --aiw-z-dialog: 10001;
  --aiw-trigger-size: 40px;
  --aiw-avatar-large-size: 72px;
  --aiw-focus-ring: 2px solid var(--aiw-primary);

  font-family: var(--aiw-font-body);
  font-size: var(--aiw-font-size-base);
  line-height: 1.5;
  color: var(--aiw-text);
  display: inline-block;
  position: relative;
}

:host([data-theme="light"]) {
  --aiw-bg: #fafaf9;
  --aiw-surface: #ffffff;
  --aiw-text: #2a2a2a;
  --aiw-text-secondary: #6b6b6b;
  --aiw-border: #e5e5e2;
  --aiw-muted: rgba(0,0,0,0.05);
  --aiw-muted-strong: rgba(0,0,0,0.09);
  --aiw-shadow: 0 8px 24px rgba(0,0,0,0.08), 0 2px 6px rgba(0,0,0,0.05);
}

@media (prefers-color-scheme: light) {
  :host([data-theme="auto"]) {
    --aiw-bg: #fafaf9;
    --aiw-surface: #ffffff;
    --aiw-text: #2a2a2a;
    --aiw-text-secondary: #6b6b6b;
    --aiw-border: #e5e5e2;
    --aiw-muted: rgba(0,0,0,0.05);
    --aiw-muted-strong: rgba(0,0,0,0.09);
    --aiw-shadow: 0 8px 24px rgba(0,0,0,0.08), 0 2px 6px rgba(0,0,0,0.05);
  }
}

*, *::before, *::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

/* --- Trigger button --- */

.aiw-trigger {
  width: var(--aiw-trigger-size);
  height: var(--aiw-trigger-size);
  border-radius: 50%;
  border: 2px solid var(--aiw-border);
  background: var(--aiw-surface);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
  padding: 0;
}

.aiw-trigger:hover {
  border-color: var(--aiw-primary);
  box-shadow: 0 0 0 3px rgba(217,119,87,0.2);
}

.aiw-trigger img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.aiw-trigger-initials {
  font-family: var(--aiw-font-heading);
  font-size: 14px;
  font-weight: 600;
  color: var(--aiw-primary);
  text-transform: uppercase;
}

/* --- Logged-out trigger --- */

.aiw-signin-wrapper {
  display: inline-flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 6px;
  position: relative;
}

/* Solid primary-filled button. White text on the theme's primary
 * colour gives a WCAG AA contrast ratio on every ships-preset theme
 * (claudeLight #d97757, claudeDark #d97757, neutralLight #111827,
 * highContrast #000000). The old design was a transparent trigger
 * with secondary-grey text — ~2.8:1 contrast on light themes, well
 * below the 4.5:1 minimum for normal-size text. */
.aiw-signin-trigger {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 18px;
  border: 1px solid var(--aiw-primary);
  border-radius: 999px;
  background: var(--aiw-primary);
  color: #ffffff;
  font-family: var(--aiw-font-heading);
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.01em;
  cursor: pointer;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08);
  transition: background-color 0.15s ease, border-color 0.15s ease,
    box-shadow 0.15s ease, transform 0.05s ease;
}

.aiw-signin-trigger:hover {
  background: var(--aiw-primary-hover, var(--aiw-primary));
  border-color: var(--aiw-primary-hover, var(--aiw-primary));
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.12);
}

.aiw-signin-trigger:active {
  transform: translateY(1px);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08);
}

.aiw-signin-trigger:focus-visible {
  outline: var(--aiw-focus-ring, 2px solid var(--aiw-primary));
  outline-offset: 2px;
}

.aiw-signin-trigger:disabled {
  cursor: wait;
  opacity: 0.7;
}

.aiw-signin-error {
  max-width: 280px;
  padding: 8px 10px;
  border-radius: 6px;
  background: color-mix(in srgb, var(--aiw-danger, #c53030) 12%, transparent);
  color: var(--aiw-danger, #c53030);
  border: 1px solid color-mix(in srgb, var(--aiw-danger, #c53030) 30%, transparent);
  font-family: var(--aiw-font-body);
  font-size: 12px;
  line-height: 1.4;
}

.aiw-signin-label {
  /* Inherit colour, size, weight from the button; this span exists
   * purely as a click-target landmark for the translation key. */
  color: inherit;
  font: inherit;
}

/* The icon sits flush with the text — same colour, no separate
 * border treatment. The pill-shape button is already the visual
 * affordance; a secondary bordered avatar was redundant. */
.aiw-signin-avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  color: inherit;
}

/* --- Loading trigger --- */

.aiw-trigger--loading {
  cursor: default;
}

.aiw-trigger-pulse {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: var(--aiw-primary);
  animation: aiw-pulse 1.5s ease-in-out infinite;
}

@keyframes aiw-pulse {
  0%, 100% { scale: 0.8; opacity: 0.3; }
  50% { scale: 1; opacity: 0.6; }
}

/* --- Popover panel --- */

.aiw-popover {
  position: absolute;
  top: calc(100% + var(--aiw-popover-offset));
  right: 0;
  width: var(--aiw-popover-width);
  background: var(--aiw-bg);
  border-radius: var(--aiw-radius);
  box-shadow: var(--aiw-shadow);
  border: 1px solid var(--aiw-border);
  z-index: var(--aiw-z-popover);
  opacity: 0;
  transform: scale(0.95);
  transform-origin: top right;
  transition: opacity 0.2s ease, transform 0.2s ease;
  pointer-events: none;
  overflow: hidden;
}

.aiw-popover.aiw-popover--open {
  opacity: 1;
  transform: scale(1);
  pointer-events: auto;
}

.aiw-section {
  padding: 20px 24px;
}

.aiw-section + .aiw-section {
  border-top: 1px solid var(--aiw-border);
}

/* --- Profile header (centered, Google-style) --- */

.aiw-profile-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  padding: 28px 24px 24px;
}

.aiw-avatar-large {
  width: var(--aiw-avatar-large-size);
  height: var(--aiw-avatar-large-size);
  border-radius: 50%;
  background: var(--aiw-surface);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  flex-shrink: 0;
  cursor: pointer;
  border: 3px solid var(--aiw-border);
  transition: border-color 0.2s ease;
  position: relative;
}

.aiw-avatar-large:hover {
  border-color: var(--aiw-primary);
}

.aiw-avatar-large img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.aiw-avatar-initials {
  font-family: var(--aiw-font-heading);
  font-size: 24px;
  font-weight: 600;
  color: var(--aiw-primary);
  text-transform: uppercase;
}

.aiw-avatar-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0,0,0,0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  opacity: 0;
  transition: opacity 0.15s ease;
  color: white;
  font-size: 11px;
  font-weight: 500;
}

.aiw-avatar-large:hover .aiw-avatar-overlay {
  opacity: 1;
}

.aiw-profile-info {
  text-align: center;
  min-width: 0;
  width: 100%;
}

.aiw-profile-name {
  font-family: var(--aiw-font-heading);
  font-size: 18px;
  font-weight: 600;
  color: var(--aiw-text);
}

.aiw-profile-email {
  font-size: 13px;
  color: var(--aiw-text-secondary);
  margin-top: 2px;
}

/* --- Settings row (language, country) --- */

.aiw-field {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 6px 0;
  margin: 0 -4px;
  padding-left: 4px;
  padding-right: 4px;
  border-radius: 8px;
  transition: background 0.15s ease;
}

.aiw-field:hover {
  background: var(--aiw-muted);
}

.aiw-field + .aiw-field {
  margin-top: 2px;
}

.aiw-field-label {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: var(--aiw-text-secondary);
  flex-shrink: 0;
}

.aiw-field-label svg {
  flex-shrink: 0;
  opacity: 0.7;
}

.aiw-select {
  flex: 1;
  min-width: 0;
  padding: 6px 24px 6px 0;
  border: none;
  border-radius: 0;
  background: transparent;
  color: var(--aiw-text);
  font-size: 13px;
  font-family: var(--aiw-font-body);
  cursor: pointer;
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='10' viewBox='0 0 12 12'%3E%3Cpath d='M3 5l3 3 3-3' stroke='%239c9a94' stroke-width='1.5' fill='none'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 0 center;
  padding-right: 20px;
  text-align: right;
}

.aiw-select:focus {
  outline: none;
  color: var(--aiw-primary);
}

/* --- Section title with optional action icon --- */

.aiw-section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.aiw-section-title {
  font-family: var(--aiw-font-heading);
  font-size: 11px;
  font-weight: 600;
  color: var(--aiw-text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.8px;
  margin-bottom: 0;
}

.aiw-section-action {
  background: none;
  border: none;
  cursor: pointer;
  color: var(--aiw-text-secondary);
  padding: 4px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: color 0.15s ease, background 0.15s ease;
}

.aiw-section-action:hover {
  color: var(--aiw-text);
  background: var(--aiw-muted);
}

.aiw-section-action--active {
  color: var(--aiw-primary);
}

.aiw-section-action--active:hover {
  color: var(--aiw-primary-hover);
}

/* --- Contact items --- */

.aiw-contact-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 0;
}

.aiw-contact-icon {
  flex-shrink: 0;
  width: 22px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--aiw-text-secondary);
  opacity: 0.7;
}

.aiw-contact-value {
  flex: 1;
  min-width: 0;
  font-size: 13px;
  color: var(--aiw-text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* --- Badges (muted, monochrome) --- */

.aiw-badge {
  font-size: 10px;
  padding: 2px 7px;
  border-radius: 10px;
  font-weight: 500;
  flex-shrink: 0;
  background: var(--aiw-muted);
  color: var(--aiw-text-secondary);
}

.aiw-badge--verified {
  background: var(--aiw-muted);
  color: var(--aiw-text-secondary);
}

.aiw-badge--primary {
  background: var(--aiw-muted);
  color: var(--aiw-text-secondary);
}

.aiw-badge--unverified {
  background: rgba(217,119,87,0.12);
  color: var(--aiw-primary);
}

.aiw-badge--clickable {
  cursor: pointer;
  border: none;
  font-family: var(--aiw-font-body);
  transition: background 0.15s ease;
}

.aiw-badge--clickable:hover {
  background: rgba(217,119,87,0.2);
}

/* --- Inline verify row --- */

.aiw-verify-row {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 0 2px 32px;
}

.aiw-verify-input {
  width: 80px;
  padding: 4px 8px;
  border: 1px solid var(--aiw-border);
  border-radius: 6px;
  background: var(--aiw-surface);
  color: var(--aiw-text);
  font-size: 12px;
  font-family: var(--aiw-font-body);
}

.aiw-verify-input:focus {
  outline: 1.5px solid var(--aiw-primary);
  outline-offset: -1px;
}

.aiw-verify-btn {
  padding: 4px 10px;
  border-radius: 6px;
  border: none;
  background: var(--aiw-primary);
  color: white;
  font-size: 11px;
  font-family: var(--aiw-font-heading);
  font-weight: 500;
  cursor: pointer;
  transition: background 0.15s ease;
}

.aiw-verify-btn:hover {
  background: var(--aiw-primary-hover);
}

.aiw-verify-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.aiw-verify-cancel {
  padding: 4px 8px;
  border-radius: 6px;
  border: none;
  background: transparent;
  color: var(--aiw-text-secondary);
  font-size: 11px;
  font-family: var(--aiw-font-body);
  cursor: pointer;
  transition: color 0.15s ease;
}

.aiw-verify-cancel:hover {
  color: var(--aiw-text);
}

/* --- Contact actions --- */

.aiw-contact-delete {
  background: none;
  border: none;
  cursor: pointer;
  color: var(--aiw-text-secondary);
  padding: 4px;
  border-radius: 4px;
  font-size: 14px;
  line-height: 1;
  display: flex;
  transition: color 0.15s ease;
}

.aiw-contact-delete:hover {
  color: var(--aiw-danger);
}

.aiw-add-buttons {
  display: flex;
  gap: 8px;
  margin-top: 10px;
}

.aiw-btn-add {
  flex: 1;
  padding: 8px 12px;
  border: none;
  border-radius: 8px;
  background: var(--aiw-muted);
  color: var(--aiw-text-secondary);
  font-size: 12px;
  font-family: var(--aiw-font-body);
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease;
}

.aiw-btn-add:hover {
  background: var(--aiw-muted-strong);
  color: var(--aiw-text);
}

/* --- Action buttons --- */

.aiw-btn-logout {
  width: 100%;
  padding: 10px 16px;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: var(--aiw-text-secondary);
  font-size: 13px;
  font-family: var(--aiw-font-body);
  font-weight: 500;
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.aiw-btn-logout:hover {
  background: rgba(196,64,64,0.1);
  color: var(--aiw-danger);
}

.aiw-btn-admin {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  padding: 10px 16px;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: var(--aiw-text-secondary);
  font-size: 13px;
  font-family: var(--aiw-font-body);
  font-weight: 500;
  text-decoration: none;
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease;
  box-sizing: border-box;
}

.aiw-btn-admin:hover {
  background: var(--aiw-muted);
  color: var(--aiw-text);
}

/* --- Dialog --- */

.aiw-dialog-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: var(--aiw-z-dialog);
}

.aiw-dialog {
  background: var(--aiw-bg);
  border-radius: var(--aiw-radius);
  box-shadow: var(--aiw-shadow);
  border: 1px solid var(--aiw-border);
  padding: 24px;
  width: 320px;
  max-width: 90vw;
}

.aiw-dialog-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 16px;
}

.aiw-dialog-title {
  font-family: var(--aiw-font-heading);
  font-size: 16px;
  font-weight: 600;
}

.aiw-dialog-close {
  background: transparent;
  border: none;
  cursor: pointer;
  color: var(--aiw-text-secondary);
  padding: 4px;
  border-radius: var(--aiw-radius-sm);
  display: flex;
  transition: color 0.15s ease, background 0.15s ease;
}

.aiw-dialog-close:hover {
  background: var(--aiw-muted);
  color: var(--aiw-text);
}

/* --- Verify banner --- */

.aiw-verify-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 12px;
  padding: 10px 12px;
  border: 1px solid var(--aiw-border);
  border-radius: var(--aiw-radius-sm);
  background: var(--aiw-muted);
  color: var(--aiw-text);
  font-family: var(--aiw-font-body);
  font-size: 13px;
}

.aiw-verify-banner-text {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.aiw-verify-banner-actions {
  display: flex;
  align-items: center;
  gap: 6px;
}

.aiw-verify-banner-btn {
  padding: 6px 10px;
  border: none;
  border-radius: var(--aiw-radius-sm);
  background: var(--aiw-primary);
  color: white;
  font-family: var(--aiw-font-heading);
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.15s ease;
}

.aiw-verify-banner-btn:hover {
  background: var(--aiw-primary-hover);
}

.aiw-verify-banner-dismiss {
  background: transparent;
  border: none;
  color: var(--aiw-text-secondary);
  font-size: 18px;
  line-height: 1;
  padding: 2px 6px;
  cursor: pointer;
  border-radius: var(--aiw-radius-sm);
  transition: color 0.15s ease, background 0.15s ease;
}

.aiw-verify-banner-dismiss:hover {
  color: var(--aiw-text);
  background: var(--aiw-muted-strong);
}

.aiw-input {
  width: 100%;
  padding: 10px 14px;
  border: 1px solid var(--aiw-border);
  border-radius: var(--aiw-radius-sm);
  background: var(--aiw-surface);
  color: var(--aiw-text);
  font-size: 14px;
  font-family: var(--aiw-font-body);
}

.aiw-input:focus {
  outline: 2px solid var(--aiw-primary);
  outline-offset: -1px;
}

.aiw-dialog-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 16px;
}

.aiw-btn {
  padding: 8px 16px;
  border-radius: var(--aiw-radius-sm);
  font-size: 13px;
  font-family: var(--aiw-font-body);
  font-weight: 500;
  cursor: pointer;
  border: 1px solid var(--aiw-border);
  transition: background 0.15s ease;
}

.aiw-btn--secondary {
  background: transparent;
  color: var(--aiw-text);
}

.aiw-btn--secondary:hover {
  background: var(--aiw-muted);
}

.aiw-btn--primary {
  background: var(--aiw-primary);
  color: white;
  border-color: var(--aiw-primary);
}

.aiw-btn--primary:hover {
  background: var(--aiw-primary-hover);
}

.aiw-btn--primary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* --- Spinner --- */

.aiw-spinner {
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.aiw-spinner-circle {
  width: 24px;
  height: 24px;
  border: 2.5px solid var(--aiw-border);
  border-top-color: var(--aiw-primary);
  border-radius: 50%;
  animation: aiw-spin 0.6s linear infinite;
}

@keyframes aiw-spin {
  to { transform: rotate(360deg); }
}

.aiw-loading-container {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px;
}

.aiw-error {
  padding: 20px;
  color: var(--aiw-danger);
  font-size: 13px;
  text-align: center;
}

.aiw-hidden-input {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0,0,0,0);
}
`,Pa={colorBg:"--aiw-bg",colorSurface:"--aiw-surface",colorText:"--aiw-text",colorTextSecondary:"--aiw-text-secondary",colorBorder:"--aiw-border",colorPrimary:"--aiw-primary",colorPrimaryHover:"--aiw-primary-hover",colorDanger:"--aiw-danger",colorDangerHover:"--aiw-danger-hover",colorMuted:"--aiw-muted",colorMutedStrong:"--aiw-muted-strong",colorFocusRing:"--aiw-focus-ring",fontHeading:"--aiw-font-heading",fontBody:"--aiw-font-body",fontSizeBase:"--aiw-font-size-base",fontWeightHeading:"--aiw-font-weight-heading",fontWeightBody:"--aiw-font-weight-body",radius:"--aiw-radius",radiusSm:"--aiw-radius-sm",popoverWidth:"--aiw-popover-width",popoverOffset:"--aiw-popover-offset",shadow:"--aiw-shadow",zIndexPopover:"--aiw-z-popover",zIndexDialog:"--aiw-z-dialog",triggerSize:"--aiw-trigger-size",avatarLargeSize:"--aiw-avatar-large-size"};function Ta(e){return Pa[e]}function U(e,a){const i=[];for(const[t,n]of Object.entries(a)){if(n==null)continue;const o=Ta(t);o&&i.push(`${o}: ${String(n)};`)}return i.length?`${e}{${i.join("")}}`:""}function za({shadowRoot:e,externalFonts:a,tokens:i,css:t,children:n}){const o=c.useRef(!1);return c.useEffect(()=>{if(o.current)return;if(o.current=!0,a){const s=document.createElement("link");s.rel="stylesheet",s.href="https://fonts.googleapis.com/css2?family=Poppins:wght@500;600;700&family=Lora:wght@400;500&display=swap",e.prepend(s)}const l=document.createElement("style");if(l.textContent=Ia,e.prepend(l),i){const s=document.createElement("style"),d=[],{dark:u,light:f,...w}=i;if(d.push(U(":host",w)),u){d.push(U(':host([data-theme="dark"])',u));const p=U(':host([data-theme="auto"])',u);p&&d.push(`@media (prefers-color-scheme: dark){${p}}`)}if(f){d.push(U(':host([data-theme="light"])',f));const p=U(':host([data-theme="auto"])',f);p&&d.push(`@media (prefers-color-scheme: light){${p}}`)}s.textContent=d.filter(Boolean).join(""),s.textContent&&e.appendChild(s)}if(t){const s=document.createElement("style");s.textContent=t,e.appendChild(s)}},[e,a,i,t]),r.jsx(r.Fragment,{children:n})}var Da="1.1.0";function Ra(e){if(e)try{const a=new URL(e);if(a.protocol!=="http:"&&a.protocol!=="https:")throw new Error(`bad protocol: ${a.protocol}`);return e}catch(a){console.error("[profile] invalid adminPanelUrl; ignoring",a);return}}function Oa(e){const a=Ra(e.adminPanelUrl);a!==e.adminPanelUrl&&(e={...e,adminPanelUrl:a});const i=e.target??document.body,t=document.createElement("div");t.setAttribute("data-antinvestor-profile","");const n=e.theme??"auto";t.setAttribute("data-theme",n),he(e.locale)&&t.setAttribute("dir","rtl"),i.appendChild(t);const o=t.attachShadow({mode:"open"}),l=document.createElement("div");o.appendChild(l);const s=e.runtime===void 0,d=e.runtime??K({clientId:e.clientId??e.installationId,installationId:e.installationId,idpBaseUrl:e.idpBaseUrl,apiBaseUrl:e.apiBaseUrl,logoutRedirectUri:e.logoutRedirectUri,scopes:[...J]}),u=se.createRoot(l);return u.render(r.jsx(za,{shadowRoot:o,hostElement:t,externalFonts:e.externalFonts??!1,tokens:e.tokens,css:e.css,children:r.jsx(Sa,{installationId:e.installationId,clientId:e.clientId,idpBaseUrl:e.idpBaseUrl,apiBaseUrl:e.apiBaseUrl,logoutRedirectUri:e.logoutRedirectUri,theme:n,adminPanelUrl:e.adminPanelUrl,onLogout:e.onLogout,maxAvatarBytes:e.maxAvatarBytes,locale:e.locale,gravatar:e.gravatar,onError:e.onError,onAuthStateChange:e.onAuthStateChange,onSecurityEvent:e.onSecurityEvent,onMetric:e.onMetric,runtime:d})})),{version:Da,getAuthState(){return d.getState()},prefetchDiscovery(){return d.prefetchDiscovery()},unmount(){u.unmount(),t.remove(),s&&d.destroy()}}}const b=e=>`rgb(var(--sw-${e}))`,_a={colorBg:b("page"),colorSurface:b("surface"),colorText:b("main"),colorTextSecondary:b("secondary"),colorBorder:b("muted"),colorMuted:b("surface-muted"),colorMutedStrong:b("muted-strong"),colorPrimary:b("brand"),colorPrimaryHover:b("brand-deep"),colorDanger:b("danger"),colorDangerHover:b("danger-ink"),colorFocusRing:b("focus"),radius:"var(--sw-radius-lg)",radiusSm:"var(--sw-radius-sm)",shadow:"var(--sw-shadow-pop)",fontHeading:"var(--sw-font)",fontBody:"var(--sw-font)",fontWeightHeading:700,triggerSize:"40px",avatarLargeSize:"72px"},Ua=`
  .aiw-signin-trigger {
    min-height: 40px;
    padding: 0 18px;
    font: 600 0.9375rem/1 var(--sw-font);
    letter-spacing: -0.01em;
    color: ${b("main")};
    background: ${b("surface")};
    border: 1.5px solid ${b("muted")};
    border-radius: var(--sw-pill);
    gap: 8px;
    box-shadow: none;
  }
  .aiw-signin-trigger:hover {
    color: ${b("main")};
    border-color: ${b("main")};
    box-shadow: none;
  }
  .aiw-signin-trigger:focus-visible,
  .aiw-trigger:focus-visible {
    outline: 3px solid ${b("focus")};
    outline-offset: 3px;
  }
  .aiw-signin-avatar { display: none; }

  .aiw-trigger {
    width: var(--aiw-trigger-size, 40px);
    height: var(--aiw-trigger-size, 40px);
    min-width: var(--aiw-trigger-size, 40px);
    min-height: var(--aiw-trigger-size, 40px);
    border-radius: var(--sw-pill);
    overflow: hidden;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 0;
    border: 1.5px solid ${b("muted")};
    background: ${b("surface-muted")};
    cursor: pointer;
  }
  .aiw-trigger:hover { border-color: ${b("brand")}; }
  .aiw-trigger img,
  .aiw-trigger picture,
  .aiw-trigger [data-avatar],
  .aiw-avatar-overlay img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    border-radius: var(--sw-pill);
    display: block;
  }
  .aiw-trigger-initials,
  .aiw-avatar-initials {
    width: 100%;
    height: 100%;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 0.8125rem;
    font-weight: 700;
    color: ${b("brand-ink")};
    background: ${b("brand-soft")};
    border-radius: var(--sw-pill);
  }
`;function La(){const e=c.useRef(null),a=c.useRef(null),{resolved:i}=ce();return c.useEffect(()=>{var o;const t=e.current;if(!t)return;(o=a.current)==null||o.unmount(),a.current=null,t.replaceChildren();const n=le();try{a.current=Oa({target:t,runtime:de(),installationId:n.oidcInstallationID,clientId:n.oidcClientID,idpBaseUrl:n.oidcIssuer,apiBaseUrl:n.candidatesAPIURL,theme:i==="dark"?"dark":"light",tokens:_a,css:Ua,gravatar:!0,onLogout:()=>{window.location.href="/"},onError:l=>{console.error("[stawi/profile] onError:",l)}})}catch(l){console.error("[stawi/profile] mount failed:",l)}return()=>{var l;(l=a.current)==null||l.unmount(),a.current=null}},[i]),r.jsx("div",{className:"relative flex min-h-10 min-w-10 items-center justify-end",children:r.jsx("div",{ref:e,className:"flex items-center"})})}function Ma(){return r.jsx(La,{})}export{Ma as default};
