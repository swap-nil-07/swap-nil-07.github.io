"use strict";
const $=q=>document.querySelector(q);
const $$=q=>[...document.querySelectorAll(q)];
const menu=$('#menu-button');
function menuState(open){
  menu.setAttribute("aria-expanded",String(open));
  menu.setAttribute("aria-label",open?"Close navigation":"Open navigation");
  $('#links').classList.toggle('open',open);
  menu.querySelector('use').setAttribute('href',open?'#x':'#menu');
}
menu.onclick=()=>menuState(menu.getAttribute('aria-expanded')!=='true');
document.addEventListener('click',e=>{if(!menu.contains(e.target))menuState(false)});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){menuState(false);menu.focus()}
});
const sections=$$('main>section'), links=$$('#links a');
let active='';
function scrollNav(){
  const atBottom = document.documentElement.scrollHeight-innerHeight-scrollY<4;
  const current=atBottom?sections.at(-1):sections.filter(s=>s.getBoundingClientRect().top<=Math.min(innerHeight*.31,215)).at(-1)||sections[0];
  if(current.id===active)return;
  active=current.id;
  links.forEach(a=>a.hash==='#'+active?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
}
window.addEventListener('scroll',scrollNav,{passive:true});
window.addEventListener('resize',scrollNav);scrollNav();

const gallery=[
  ["motor","EV traction motor",$('#hero-img').alt],
  ["chassis","Rolling chassis","Concept of a rolling EV chassis with an underfloor battery and two drive units."],
  ["motor-detail","Stator windings","Detail of the copper windings around the motor’s rotor."],
];
let idx=0;
const changeSlide=(step)=>{
 idx=(idx+step+gallery.length)%gallery.length;
 const [image,name,description]=gallery[idx];
 const el=$('#hero-img');
 el.src='assets/'+image+'.webp';el.alt=description;
 el.dataset.view=image;
 $('#render-name').textContent=name;
};
$$('[data-gallery]').forEach(b=>b.onclick=()=>changeSlide(+b.dataset.gallery));
$('.gallery').onkeydown=e=>{
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();changeSlide(e.key==='ArrowRight'?1:-1)}
};
let start;
$('.stage').addEventListener('touchstart',e=>{start=e.touches[0].clientX},{passive:true});
$('.stage').addEventListener('touchend',e=>{
 const delta=start-e.changedTouches[0].clientX;
 if(Math.abs(delta)>50)changeSlide(delta>0?1:-1)
},{passive:true});

$$('[data-filter]').forEach(b=>b.onclick=()=>{
 $$('[data-filter]').forEach(x=>x.setAttribute('aria-pressed',String(b===x)));
 $$('[data-category]').forEach(card=>card.hidden=b.dataset.filter!=='all'&&b.dataset.filter!==card.dataset.category);
 const count=$$('[data-category]:not([hidden])').length;
 $('#filter-status').textContent=count+(count===1?' project':' projects')+' shown.';
 scrollNav();
});

const project=$('#project');
$$('[data-open]').forEach(b=>b.onclick=()=>{
 const id=b.dataset.open;
 $('#dialog-heading').textContent=b.querySelector('.name').textContent;
 $('#project-kind').replaceChildren(...b.querySelector('.type').cloneNode(true).childNodes);
 $('#dialog-image').src=b.querySelector('img').src;
 $('#dialog-image').alt=b.querySelector('img').alt;
 $('#project-detail').replaceChildren($('#'+id).content.cloneNode(true));
 if(id==='drive'){
  const ratio=$('#ratio');ratio.oninput=()=>{
   $('#ratio-value').value=ratio.value+' : 1';
   $('#wheel').value=(6000/ratio.value).toLocaleString('en-US',{maximumFractionDigits:1})+' rpm';
  };
 }
 if(id==='penta'){
  $('#destination').onchange=showPath;
  showPath();
 }
 project.showModal();project.scrollTop=0;
});
$('.close').onclick=()=>project.close();
project.addEventListener('click',e=>{if(e.target===project)project.close()});

function showPath(){
 const nodes={Gate:[33,74],Hall:[140,32],'Café':[140,114],Lab:[260,32],Library:[351,98]};
 const edges=[['Gate','Hall'],['Gate','Café'],['Hall','Lab'],['Café','Lab'],['Café','Library'],['Lab','Library']];
 const dest=$('#destination').value;
 const queue=[['Gate']], visited=new Set(['Gate']);
 let route=[];
 while(queue.length){
   const chain=queue.shift(),u=chain.at(-1);
   if(u===dest){route=chain;break}
   for(const pair of edges)if(pair.includes(u)){
     const v=pair.find(x=>x!==u);
     if(!visited.has(v)){visited.add(v);queue.push([...chain,v])}
   }
 }
 const graph=$('.network');
 graph.replaceChildren();
 function add(shape,attrs,text){
   const s=document.createElementNS('http://www.w3.org/2000/svg',shape);
   Object.entries(attrs).forEach(([key,v])=>s.setAttribute(key,v));
   if(text)s.textContent=text;
   graph.append(s);
 }
 for(const [a,b] of edges){
   const [x1,y1]=nodes[a],[x2,y2]=nodes[b];
   const used=route.includes(a)&&route.includes(b)&&Math.abs(route.indexOf(a)-route.indexOf(b))===1;
   add('line',{x1,y1,x2,y2,stroke:used?'#ff752b':'#65717a','stroke-width':used?4:2});
 }
 for(const [name,[cx,cy]] of Object.entries(nodes)){
   add('circle',{cx,cy,r:8,fill:route.includes(name)?'#ff752b':'#a9b3ba',stroke:'#161b20','stroke-width':3});
   add('text',{x:cx,y:cy+(cy<50?-17:27),fill:'white','text-anchor':'middle','font-size':16},name);
 }
 const n=route.length-1;
 $('#path').value=route.join(' → ')+' · '+n+(n===1?' step':' steps');
}
let timer;
$('#copy-mail').onclick=async()=>{
 const feedback=$('#copied');
 try{
   await navigator.clipboard.writeText($('#email').textContent);
   feedback.textContent='Email copied';
 }catch{
   const range=document.createRange();range.selectNodeContents($('#email'));
   const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);
   feedback.textContent='Email selected. Use Copy to save it.';
 }
 clearTimeout(timer);timer=setTimeout(()=>feedback.textContent='',2800);
};
