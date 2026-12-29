/* Marks in the menus the part of the page that is on screen. */
for(const box of [document.querySelector('#menu ul'),document.getElementById('toc')]){
 const pairs=[...(box?.querySelectorAll('a[href^="#"]')??[])].map(a=>[a,document.getElementById(a.hash.slice(1))]).filter(p=>p[1]);
 if(!pairs.length)continue;
 const mark=()=>{const end=innerHeight+scrollY>=document.documentElement.scrollHeight-4;let on=null;for(const[a,s]of pairs)if(s.getBoundingClientRect().top<innerHeight*.35)on=a;if(end)on=pairs.at(-1)[0];
  for(const[a]of pairs)a===on?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current')};
 addEventListener('scroll',mark,{passive:true});addEventListener('resize',mark);mark();
}
