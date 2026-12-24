// Draw the layers on an isometric grid at the canvas's backing resolution.
function draw(canvas) {
  const ctx = canvas.getContext('2d');
  const kind = canvas.dataset.art;
  const hero = kind === 'index';
  const blue = '#234ee8';
  const ink = '#112665';
  const paper = '#f8f8f3';
  const accent = '#d1ff62';
  ctx.scale(canvas.width / 600, canvas.width / 600);
  ctx.translate(300, hero ? 282 : 212);

  function path(points, fill, stroke = ink, width = 1.2) {
    ctx.beginPath();
    points.forEach(([x,y]) => ctx.lineTo(x,y));
    if (fill) {
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
    }
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.stroke();
  }

  function point(x,y,z) {
    return [(x-y)*.9, (x+y)*.44-z];
  }

  function tile(x,y,z,w,h,depth,colour,edge = ink) {
    const corners = [[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
    const top = corners.map(([a,b]) => point(a,b,z));
    const base = corners.map(([a,b]) => point(a,b,z-depth));
    if (depth) {
      path([top[1],top[2],base[2],base[1]],ink);
      path([top[2],top[3],base[3],base[2]],blue);
    }
    path(top, colour, edge);
  }

  for (let i=-18;i<=18;i++) {
    for (let j=-18;j<=18;j++) {
      const [x,y] = point(i*18,j*18,0);
      ctx.fillStyle='#cad0dc';
      ctx.fillRect(x,y,1.6,1.6);
    }
  }
  if (!hero) {
    const pattern = ['system','memory','proof','performance','threads','tools','compare','language','blog','release','why','uses','safety','rattle','neighbours','download','local'].indexOf(kind);
    const n = 4 + pattern % 3;
    const step = 232/n;
    for (let x=0;x<n;x++) {
      for (let y=0;y<n;y++) {
        const levels = [x===y, x>0 && y>0, x+y===n-1, x%2, y%2, x===1 || y===1, x===y%3, x<2, y===2, (x+y)%2, x===0 || y===0, x+y>=n,
          x===0 || y===n-1, x===y || x===n-y-1, (x+y)%3===0,
          x===2 || y===2, x===0 || x===n-1, y%3===1, x===y || x===y+1];
        const raised = levels[pattern];
        const height = raised ? 75 : 14;
        const colour = raised ? (x+y===n-1 ? accent : blue) : paper;
        tile(x*step-116,y*step-116,height,step-5,step-5,height,colour);
      }
    }
    return;
  }

  ctx.setLineDash([4,5]);
  for(const x of [-126,126]) {
    for(const y of [-126,126]) path([point(x,y,146),point(x,y,-119)],null,blue);
  }
  ctx.setLineDash([]);
  for(let k=-108;k<=108;k+=12) {
    for(const dir of [-1,1]) {
      tile(k,dir*145,-102,5,20,3,paper);
      tile(dir*145,k,-102,20,5,3,paper);
    }
  }
  tile(-132,-132,-94,264,264,21,ink);
  for(let i=-110;i<110;i+=11) {
    tile(i,-112,-92,4,220,0,blue,blue);
  }
  tile(-129,-129,17,258,258,9,blue);
  for(let i=-110;i<110;i+=32) {
    for(let j=-110;j<110;j+=32) {
      const active = i===j || i===-14;
      tile(i,j,active ? 27 : 19,25,25,active ? 9 : 0,active ? accent : '#5476ff');
    }
  }
  tile(-129,-129,144,258,258,7,paper);
  const rows = [106,177,134,82,150,91,48,113,64];
  rows.forEach((length,i) => {
    const indent = i>1 && i<8 ? 24 : 0;
    const y = -101+i*23;
    tile(-103+indent,y,145,22,9,0,blue,blue);
    tile(-73+indent,y,145,length-22,9,0,ink,ink);
  });
  ctx.font='bold 13px monospace';
  for(const [text,y] of [['SOURCE',-183],['EVIDENCE',-59],['NATIVE',57]]) {
    path([[130,y+31],[178,y],[262,y]],null,blue);
    ctx.fillStyle = ink;
    ctx.fillText(text,190,y-7);
  }
}

document.querySelectorAll('canvas[data-art]').forEach(draw);

// Mark the section being read in the page menu.
const steps = [...document.querySelectorAll('aside a')];
if (steps.length) {
  const headings = steps.map(link => document.querySelector(link.hash));
  const update = () => {
    let current = -1;
    headings.forEach((heading,i) => { if (heading.getBoundingClientRect().top < 120) current = i; });
    steps.forEach((link,i) => {
      if (i === current) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
  };
  addEventListener('scroll',update,{passive:true});
  update();
}

// Turn each group of panes into tabs. The window grows or shrinks to fit the chosen pane.
document.querySelectorAll('.tabs').forEach((box,group) => {
  const panels = [...box.children];
  const list = document.createElement('div');
  list.setAttribute('role','tablist');
  const tabs = panels.map((panel,i) => {
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.id = `tab-${group}-${i}`;
    tab.textContent = panel.querySelector('h3').textContent;
    tab.className = panel.className.replace('pane','').trim();
    tab.setAttribute('role','tab');
    tab.setAttribute('aria-controls',panel.id = `panel-${group}-${i}`);
    panel.setAttribute('role','tabpanel');
    panel.setAttribute('aria-labelledby',tab.id);
    tab.addEventListener('click',() => select(i));
    list.append(tab);
    return tab;
  });
  function select(index,animate = true) {
    const before = box.offsetHeight;
    tabs.forEach((tab,i) => {
      tab.setAttribute('aria-selected',String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
      panels[i].hidden = i !== index;
    });
    box.getAnimations().forEach(animation => animation.cancel());
    const after = box.offsetHeight;
    if (animate && before !== after && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      box.animate([{height:`${before}px`},{height:`${after}px`}],{duration:220,easing:'ease-out'});
    }
  }
  list.addEventListener('keydown',event => {
    const move = {ArrowRight:1,ArrowLeft:-1}[event.key];
    if (!move) return;
    event.preventDefault();
    const next = (tabs.indexOf(document.activeElement)+move+tabs.length) % tabs.length;
    select(next);
    tabs[next].focus();
  });
  box.prepend(list);
  select(0,false);
});
