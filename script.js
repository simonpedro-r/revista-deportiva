const $=i=>document.getElementById(i);
$('goals').innerHTML=[['Ida','Ventaja inicial del América',4,2],['41′','Geyse Ferreira, América',5,2],['44′','Alice Soto, Rayadas',5,3],['45′','Alice Soto, Rayadas',5,4],['72′','Valeria del Campo, Rayadas',5,5],['87′','Scarlett Camberos, América',6,5],['90+1′','Priscila, América',7,5]]
 .map(([m,t,a,b])=>`<div class="goal"><b>${m}</b><div><span>${t}</span><i style="width:${a/7*100}%"></i><i style="width:${b/7*100}%"></i></div><span class="big">${a}-${b}</span></div>`).join('');
const tab=r=>r.map(x=>`<tr>${x.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('');
$('esp').innerHTML=tab([['Barcelona',18,'71-18',51],['Real Madrid',18,'47-14',43],['Atlético de Madrid',18,'39-22',38],['Real Betis',17,'29-25',31],['Sevilla',17,'32-23',29]]);
$('eng').innerHTML=tab([['Arsenal',16,'28-14',37],['Manchester City',16,'32-21',31],['Brighton',16,'32-11',30],['Liverpool',16,'23-16',29],['Leeds',16,'22-12',27]]);
const ag=r=>r.map(([h,p])=>`<div><dt>${h}</dt><dd>${p}</dd></div>`).join('');
$('nba').innerHTML=ag([['12:00','Spurs en Knicks'],['14:30','Heat en Celtics'],['17:00','76ers en Lakers'],['20:00','Thunder en Timberwolves'],['22:30','Nuggets en Warriors']]);
$('nfl').innerHTML=ag([['13:00','Packers en Bears'],['16:30','Bills en Broncos'],['20:15','Rams en Seahawks']]);

// Balón: icosaedro truncado proyectado, sobre una red deformada por el impacto
const svg=$('ball'),g=(1+Math.sqrt(5))/2,L=v=>Math.hypot(...v),N=v=>v.map(c=>c/L(v));
const V=[];for(const a of[-1,1])for(const b of[-g,g])V.push([0,a,b],[a,b,0],[b,0,a]);
const rot=([x,y,z])=>{const a=.5,b=.42;[x,z]=[x*Math.cos(a)+z*Math.sin(a),z*Math.cos(a)-x*Math.sin(a)];[y,z]=[y*Math.cos(b)-z*Math.sin(b),z*Math.cos(b)+y*Math.sin(b)];return[x,y,z]};
const P=V.map(rot),near=(p,q)=>{const d=L(p.map((c,i)=>c-q[i]));return d>.1&&d<2.1};
const mix=(p,q,t)=>N(p.map((c,i)=>c+(q[i]-c)*t));
const draw=()=>{
 const w=svg.clientWidth,h=svg.clientHeight;if(!w)return;
 const R=Math.min(w*.36,h*.36),cx=w*.54,cy=h*.48,s=Math.max(26,R/4.6);
 const pt=(x,y)=>{const dx=x-cx,dy=y-cy,d=Math.hypot(dx,dy)||1,k=Math.exp(-((d/(R*1.5))**2))*R*.42;return(x+dx/d*k).toFixed(1)+' '+(y+dy/d*k).toFixed(1)};
 let net='';
 for(let c=-h;c<w+h;c+=s*1.5){let a=[],b=[];for(let y=-20;y<=h+20;y+=12){a.push(pt(c+y,y));b.push(pt(c+h-y,y))}net+='M'+a.join('L')+'M'+b.join('L')}
 const xy=v=>{let[x,y,z]=v;if(z<0){const m=Math.hypot(x,y)||1;x/=m;y/=m}return(cx+x*R).toFixed(1)+' '+(cy+y*R).toFixed(1)};
 let pent='',seam='';
 P.forEach((p,i)=>{const n=P.filter(q=>near(p,q));
  if(N(p)[2]>-.25){const q=n.map(o=>mix(p,o,1/3)),u=N(p),r=N(q[0].map((c,k)=>c-u[k]*q[0].reduce((s,c,j)=>s+c*u[j],0))),t=[u[1]*r[2]-u[2]*r[1],u[2]*r[0]-u[0]*r[2],u[0]*r[1]-u[1]*r[0]],dot=(a,b)=>a.reduce((s,c,j)=>s+c*b[j],0);
   q.sort((a,b)=>Math.atan2(dot(a,t),dot(a,r))-Math.atan2(dot(b,t),dot(b,r)));pent+='M'+q.map(xy).join('L')+'Z'}
  P.forEach((q,j)=>{if(j>i&&near(p,q)){const a=mix(p,q,1/3),b=mix(p,q,2/3);if(a[2]>0||b[2]>0)seam+='M'+xy(a)+'L'+xy(b)}})});
 svg.innerHTML=`<defs><radialGradient id="sh" cx=".36" cy=".3" r=".8"><stop offset=".45" stop-color="#0d1a4f" stop-opacity="0"/><stop offset="1" stop-color="#0d1a4f" stop-opacity=".5"/></radialGradient><linearGradient id="fd"><stop stop-color="#000"/><stop offset=".3" stop-color="#fff"/></linearGradient><mask id="mk"><rect width="${w}" height="${h}" fill="url(#fd)"/></mask><clipPath id="cp"><circle cx="${cx}" cy="${cy}" r="${R}"/></clipPath></defs>
 <g mask="url(#mk)"><ellipse cx="${cx+R*.3}" cy="${cy+R*.34}" rx="${R*1.1}" ry="${R*1.04}" fill="#e8ac00"/><path d="${net}" fill="none" stroke="#0d1a4f" stroke-width="2.5"/></g>
 <circle cx="${cx}" cy="${cy}" r="${R}" fill="#fff"/><g clip-path="url(#cp)"><path d="${pent}" fill="#0d1a4f" stroke="#0d1a4f" stroke-width="3" stroke-linejoin="round"/><path d="${seam}" stroke="#0d1a4f" stroke-width="3"/></g><circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#sh)"/>`;
};
draw();const ro=new ResizeObserver(draw);ro.observe(svg);

// Repetición de la final: muestra los goles uno a uno
const btn=$('replay'),rows=[...document.querySelectorAll('.goal')];
let timer=0;
const stop=()=>{clearInterval(timer);timer=0;rows.forEach(r=>r.classList.remove('off'));btn.textContent='Repetir la final gol a gol'};
btn.addEventListener('click',()=>{
 if(timer)return stop();
 let n=1;
 rows.forEach((r,i)=>r.classList.toggle('off',i>0));
 btn.textContent='Mostrar todo';
 timer=setInterval(()=>{rows[n++].classList.remove('off');if(n===rows.length)stop()},1100);
});

// Menú: marca la sección que se está leyendo
const links=[...document.querySelectorAll('nav a')],bar=document.querySelector('nav div');
let current=null;
const mark=()=>{
 let on=null;
 for(const a of links)if($(a.hash.slice(1)).getBoundingClientRect().top<innerHeight*.35)on=a;
 if(scrollY>0&&innerHeight+scrollY>=document.documentElement.scrollHeight-4)on=links.at(-1);
 if(on===current)return;
 current=on;
 links.forEach(a=>a===on?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));
 if(on)bar.scrollLeft=on.offsetLeft-bar.clientWidth/2+on.offsetWidth/2;
};
addEventListener('scroll',mark,{passive:true});addEventListener('resize',mark);mark();
