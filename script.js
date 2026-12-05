document.addEventListener('DOMContentLoaded', async () => {
 const links=document.querySelectorAll('nav a');
 links.forEach(link=>link.addEventListener('click',()=>{links.forEach(x=>x.classList.remove('active'));link.classList.add('active')}));
 const gallery=document.getElementById('artwork-gallery'); if(!gallery)return; gallery.replaceChildren();
 try {
  const r=await fetch('content/portfolio.json',{cache:'no-store'}); if(!r.ok)throw Error('Portfolio load failed');
  const data=await r.json(), collections=Array.isArray(data.collections)?data.collections:[];
  collections.forEach((c,i)=>{
   const section=document.createElement('section');section.className='collection-section';
   const heading=document.createElement('div');heading.className='collection-heading';
   const number=document.createElement('p');number.textContent=`${String(i+1).padStart(2,'0')} / COLLECTION`;
   const title=document.createElement('h3');title.textContent=c.title||'Untitled Collection';heading.append(number,title);
   if(c.description){const p=document.createElement('p');p.className='collection-description';p.textContent=c.description;heading.appendChild(p)}
   section.appendChild(heading);
   const grid=document.createElement('div');grid.className='artwork-grid';const works=Array.isArray(c.works)?c.works:[];
   if(!works.length)grid.textContent='New artworks will be added soon.';
   works.forEach(w=>{
    const card=document.createElement('article');card.className='artwork-card';
    if(w.image){const img=document.createElement('img');img.src=w.image;img.alt=`${c.title||'Collection'} artwork by Mehdi Mehrara`;img.loading='lazy';card.appendChild(img)}
    const details=document.createElement('div');details.className='artwork-details';
    const meta=document.createElement('p');meta.className='artwork-meta';meta.textContent=[w.year,w.medium,w.dimensions].filter(Boolean).join('  ·  ');if(meta.textContent)details.appendChild(meta);
    if(w.description){const p=document.createElement('p');p.className='artwork-description';p.textContent=w.description;details.appendChild(p)}
    card.appendChild(details);grid.appendChild(card)
   });
   section.appendChild(grid);gallery.appendChild(section)
  });
  console.log('MEHDI MEHRARA Portfolio loaded successfully.')
 } catch(e){console.error(e);gallery.textContent='The gallery could not be loaded.'}
});