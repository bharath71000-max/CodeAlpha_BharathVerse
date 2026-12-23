let token = localStorage.getItem("bv_t") || "", me = JSON.parse(localStorage.getItem("bv_u") || "null"), reg = false;
const authBtn = document.getElementById("auth-btn"), logoutBtn = document.getElementById("logout-btn"), meEl = document.getElementById("me");
const feed = document.getElementById("feed"), sigForm = document.getElementById("sig-form"), modal = document.getElementById("modal");
const authForm = document.getElementById("auth-form"), mTitle = document.getElementById("m-title"), toggle = document.getElementById("toggle");
const u = document.getElementById("u"), emailEl = document.getElementById("e"), p = document.getElementById("p");
const h = (j=false) => ({ ...(j?{"Content-Type":"application/json"}:{}), ...(token?{Authorization:"Bearer "+token}:{}) });
function sync(){ const ok=!!(token&&me); authBtn.classList.toggle("hidden",ok); logoutBtn.classList.toggle("hidden",!ok); meEl.classList.toggle("hidden",!ok); meEl.textContent=ok?"@"+me.username:""; }
async function load(){
  const signals = await (await fetch("/api/signals",{headers:h()})).json();
  feed.innerHTML = signals.map(s=>`<article class="card"><div class="row"><div class="avatar" style="background:${s.avatar_color}">${s.username[0].toUpperCase()}</div>
  <b>@${s.username}</b><span>${s.tag}</span>${me&&me.id!==s.user_id?`<button onclick="follow(${s.user_id})">${s.following?"Following":"Follow"}</button>`:""}</div>
  <p>${s.caption}</p><button onclick="like(${s.id})">❤ ${s.like_count}</button>${s.comments.map(c=>`<div><b>@${c.username}</b> ${c.text}</div>`).join("")}
  <form class="row" onsubmit="comment(event,${s.id})"><input placeholder="Reply..." required><button>Send</button></form></article>`).join("");
}
sigForm.onsubmit = async ev => { ev.preventDefault(); if(!token) return modal.showModal();
  await fetch("/api/signals",{method:"POST",headers:h(true),body:JSON.stringify({caption:document.getElementById("caption").value,tag:document.getElementById("tag").value})}); sigForm.reset(); load(); };
window.like = async id => { if(!token) return modal.showModal(); await fetch(`/api/signals/${id}/like`,{method:"POST",headers:h()}); load(); }; window.follow = async id => { if(!token) return modal.showModal(); await fetch(`/api/users/${id}/follow`,{method:"POST",headers:h()}); load(); };
window.comment = async (ev,id) => { ev.preventDefault(); if(!token) return modal.showModal(); const i=ev.target.querySelector("input");
  await fetch(`/api/signals/${id}/comments`,{method:"POST",headers:h(true),body:JSON.stringify({text:i.value})}); load(); }; authBtn.onclick = () => modal.showModal(); toggle.onclick = () => { reg=!reg; mTitle.textContent=reg?"Join BV.":"Enter BV."; u.classList.toggle("hidden",!reg); toggle.textContent=reg?"Login":"Sign Up"; }; authForm.onsubmit = async ev => { ev.preventDefault(); const b={email:emailEl.value,password:p.value}; if(reg) b.username=u.value; const r=await fetch(`/api/auth/${reg?"register":"login"}`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(b)});
  const d=await r.json(); if(!r.ok) return alert(d.error); token=d.token; me=d.user; localStorage.setItem("bv_t",token); localStorage.setItem("bv_u",JSON.stringify(me)); sync(); modal.close(); load(); };
logoutBtn.onclick = () => { token=""; me=null; localStorage.clear(); sync(); load(); };
sync(); load();
