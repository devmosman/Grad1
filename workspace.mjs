// Keep the tracing model under the transparent ink. An eraser never removes the guide.
function copybook(canvas, sentence) {
  const frame=document.createElement('div');
  frame.className='copybook';
  canvas.replaceWith(frame);
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 640 400');
  svg.setAttribute('aria-hidden','true');
  const measure=document.createElement('canvas').getContext('2d');
  measure.font='58px sans-serif';
  const lines=[''];
  for(const word of sentence.split(' ')) {
    const next=(lines.at(-1)+' '+word).trim();
    if(measure.measureText(next).width>590) lines.push(word);
    else lines[lines.length-1]=next;
  }
  for(let i=0;i<4;i++) {
    const y=72+i*96;
    for(const offset of [-45,-23,0,16]) {
      const rule=document.createElementNS(svg.namespaceURI,'path');
      rule.setAttribute('d','M 8 '+(y+offset)+' H 632');
      rule.setAttribute('stroke',offset===0?'#83a7cf':'#c5d8ea');
      if(offset===-23)rule.setAttribute('stroke-dasharray','6 6');
      svg.append(rule);
    }
    if(!lines[i])continue;
    const text=document.createElementNS(svg.namespaceURI,'text');
    text.setAttribute('x',16);text.setAttribute('y',y);
    text.setAttribute('style','font:58px sans-serif;fill:none;stroke:#57718b;stroke-width:2;stroke-linecap:round;stroke-dasharray:0.5 5');
    text.textContent=lines[i];
    svg.append(text);
  }
  frame.append(svg,canvas);
}

export function workspace(host,ar) {
  host.innerHTML=`<details><summary>${ar?'مساحة الكتابة':'Write or draw'}</summary>
  <div class="row">${(ar?['قلم','ممحاة','تراجع','مسح']:['Pen','Eraser','Undo','Clear']).map(x=>'<button type="button">'+x+'</button>').join('')}</div>
  <canvas aria-label="${ar?'مساحة الرسم':'Drawing area'}"></canvas>
  <textarea placeholder="${ar?'أو اكتب هنا':'Or type your working here'}" aria-label="${ar?'ملاحظات':'Notes'}"></textarea></details>`;
  const canvas=host.querySelector('canvas'), ctx=canvas.getContext('2d');
  if(host.dataset.guide) copybook(canvas,host.dataset.guide);
  const buttons=host.querySelectorAll('button'), strokes=[];
  let erase=false, active=null;
  function paint() {
    const w=canvas.clientWidth,h=canvas.clientHeight,d=window.devicePixelRatio||1;
    if(!w||!h) return;
    canvas.width=w*d; canvas.height=h*d;
    ctx.scale(d,d); ctx.lineCap=ctx.lineJoin='round'; ctx.strokeStyle='#173e89';
    for(const stroke of strokes) {
      ctx.globalCompositeOperation=stroke.erase?'destination-out':'source-over';
      ctx.lineWidth=stroke.erase?24:4;
      ctx.beginPath();
      for(const [x,y] of stroke.points) ctx.lineTo(x*w,y*h);
      ctx.lineTo(stroke.points.at(-1)[0]*w+.01,stroke.points.at(-1)[1]*h);
      ctx.stroke();
    }
  }
  function draw(e) {
    if(active!==e.pointerId||!strokes.length) return;
    const r=canvas.getBoundingClientRect();
    strokes.at(-1).points.push([(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]);
    paint();
  }
  canvas.onpointerdown=e=>{
    if(active!==null) return;
    canvas.setPointerCapture(e.pointerId); active=e.pointerId;
    strokes.push({erase,points:[]});draw(e);
  };
  canvas.onpointermove=draw;
  canvas.onlostpointercapture=e=>{if(active===e.pointerId)active=null;};
  buttons.forEach((b,i)=>b.onclick=()=>{
    if(i<2) erase=!!i;
    else if(i===2) strokes.pop();
    else strokes.length=0;
    buttons[0].setAttribute('aria-pressed',!erase);
    buttons[1].setAttribute('aria-pressed',erase);
    paint();
  });
  buttons[0].click();
  const observer=new ResizeObserver(paint);
  observer.observe(canvas);
  return ()=>observer.disconnect();
}

export function lab(host) {
  host.innerHTML=`<details><summary>Math lab</summary>
    <select aria-label="Model">${['Number line','Ten-frame','Doubles & near doubles','Make ten','Fact family house','Part and whole','Balance'].map(t=>'<option>'+t+'</option>').join('')}</select>
    <div>${['A','B','Target'].map((x,i)=>`<label>${x} <input type="range" min="0" max="20" value="${[6,4,10][i]}"><b></b></label>`).join('')}</div>
    <div class="model" aria-live="polite"></div>
    <div class="row"><button type="button">Back −1</button><button type="button">Jump +1</button></div>
  </details>`;
  const mode=host.querySelector('select'), sliders=[...host.querySelectorAll('input')], buttons=host.querySelectorAll('button');
  const cells=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const dots=(a,b=0)=>'<div class="frame">'+cells(10,i=>'<i class="'+(i<a?'blue':i<a+b?'orange':'')+'"></i>')+'</div>';
  function update() {
    const m=mode.selectedIndex;
    sliders[0].max=m===0?20:10;
    sliders[1].max=m===2?Math.min(1,10-Number(sliders[0].value)):10;
    sliders.forEach((s,i)=>{
      s.parentElement.hidden=i===2?m!==6:i===1&&m===0;
      s.nextElementSibling.textContent=s.value;
    });
    const [a,b,t]=sliders.map(x=>+x.value), z=a+b;
    buttons[0].parentElement.hidden=m!==0;
    buttons[0].disabled=a===0;buttons[1].disabled=a===20;
    host.querySelector('.model').innerHTML=[
      '<div class="line">'+cells(21,i=>'<span class="'+(i===a?'primary':'')+'">'+i+'</span>')+'</div>',
      dots(a,b)+(z>10?dots(0,z-10):'')+a+' + '+b+' = '+z,
      dots(a)+dots(a,b)+(z>10?dots(0,1):'')+a+' + '+z+' = '+(a+z),
      dots(a,b)+(z>10?dots(0,z-10):'')+ (z>=10?'10 + '+(z-10)+' = '+z:'Add '+(10-z)+' more to make 10'),
      '<div class="house">'+z+'<br>'+a+' + '+b+' = '+z+'<br>'+b+' + '+a+' = '+z+'<br>'+z+' − '+a+' = '+b+'<br>'+z+' − '+b+' = '+a+'</div>',
      '<b class="pill">Whole '+z+'</b><br>↙　↘<br><b class="pill">'+a+'</b> <b class="pill">'+b+'</b>',
      '<div class="beam" style="transform:rotate('+Math.sign(t-z)*8+'deg)">'+a+' + '+b+'　'+(z===t?'=':z<t?'&lt;':'&gt;')+'　'+t+'</div>▲'
    ][m];
  }
  buttons.forEach((b,i)=>b.onclick=()=>{sliders[0].value=+sliders[0].value+(i?1:-1);update();});
  host.oninput=update;update();
}
