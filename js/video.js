/* Videos play only while they are on screen, and never on their own if the visitor prefers less motion. */
{
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const see=new IntersectionObserver(l=>{for(const e of l)e.isIntersecting?e.target.play().catch(()=>{}):e.target.pause()},{threshold:.25});
for(const v of document.querySelectorAll('video'))calm?v.controls=true:see.observe(v);
}
