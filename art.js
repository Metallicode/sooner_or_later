'use strict';
const art=(()=>{
  const ink='#402037',cream='#ffedbc';
  let ctx,W,H,ground,sky,front;
  const layer=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
  const box=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)};
  const dots=(x,y,rows,pal,unit=1,mirror=false)=>{
    for(let j=0;j<rows.length;j++) for(let i=0;i<rows[j].length;i++){
      const col=pal[rows[j][i]];
      if(col)box(x+(mirror?-i-1:i)*unit,y+j*unit,unit,unit,col);
    }
  };
  const font={
    S:'01111 10000 10000 01110 00001 00001 11110',
    L:'10000 10000 10000 10000 10000 10000 11111',
    o:'00000 00000 01110 10001 10001 10001 01110',
    n:'00000 00000 11110 10001 10001 10001 10001',
    e:'00000 00000 01110 10001 11111 10000 01111',
    r:'00000 00000 1011 1100 1000 1000 1000',
    a:'00000 00000 01110 00001 01111 10001 01111',
    t:'0100 0100 1111 0100 0100 0100 0011',
    ' ':'000 000 000 000 000 000 000',
    A:'01110 10001 10001 11111 10001 10001 10001',
    D:'11110 10001 10001 10001 10001 10001 11110',
    E:'11111 10000 10000 11110 10000 10000 11111',
    G:'01111 10000 10000 10111 10001 10001 01110',
    K:'10001 10010 10100 11000 10100 10010 10001',
    M:'10001 11011 10101 10101 10001 10001 10001',
    O:'01110 10001 10001 10001 10001 10001 01110',
    R:'11110 10001 10001 11110 10100 10010 10001',
    T:'11111 00100 00100 00100 00100 00100 00100',
    V:'10001 10001 10001 10001 10001 01010 00100',
    W:'10001 10001 10001 10101 10101 11011 10001',
    Y:'10001 10001 01010 00100 00100 00100 00100',
    '/':'00001 00001 00010 00100 01000 10000 10000',
    ':':'0 0 1 0 0 1 0',
    '0':'01110 10001 10011 10101 11001 10001 01110',
    '1':'00100 01100 00100 00100 00100 00100 01110',
    '2':'01110 10001 00001 00010 00100 01000 11111',
    '3':'11110 00001 00001 01110 00001 00001 11110',
    '4':'00010 00110 01010 10010 11111 00010 00010',
    '5':'11111 10000 10000 11110 00001 00001 11110',
    '6':'01110 10000 10000 11110 10001 10001 01110',
    '7':'11111 00001 00010 00100 01000 01000 01000',
    '8':'01110 10001 10001 01110 10001 10001 01110',
    '9':'01110 10001 10001 01111 00001 00001 01110'
  };
  const width=(str,u)=> ([...str].reduce((sum,ch)=>sum+font[ch].indexOf(' ')+1,0)-1)*u;
  function type(str,x,y,u,col,center=false,bold=false){
    if(center)x-=Math.floor(width(str,u)/2);
    for(const ch of str){
      const rows=font[ch].split(' ');
      dots(x,y,rows,{1:col},u);
      if(bold)dots(x+1,y,rows,{1:col},u);
      x+=(rows[0].length+1)*u;
    }
  }
  function scenery(){
    let seed=213;
    const rand=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
    const pick=a=>a[Math.floor(rand()*a.length)];
    const n=v=>Math.round(H*v);
    ctx=sky.getContext('2d');
    const fade=(start,end,colors)=>{
      const g=ctx.createLinearGradient(0,start,0,end);
      colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));
      box(0,start,W,end-start,g);
    };
    const sunX=Math.round(W*(W/H<1?.63:.66)),sunY=n(.34),r=Math.min(n(.159),Math.round(W*.25));
    fade(0,n(.58),['#e87b9b','#fa939f','#ffac99','#ffc28f','#ffdb98']);
    for(let y=-r;y<=r;y++){
      const d=Math.round(Math.sqrt(r*r-y*y));
      const t=y/r;
      if(t>.2 && Math.floor((y-r*.2)/(r*.14))%2===1)continue;
      box(sunX-d,sunY+y,d*2+1,1,t<0?'#fff5c5':t<.28?'#ffedaf':'#ffe396');
    }
    function cloud(x,y,w,h){
      const a=Math.floor(w*.5);
      let top=0;
      for(let i=0;i<w;i+=3){
        const t=i/w;
        const peak=Math.sin(t*Math.PI)*(.45+.29*Math.cos(9*t)+.25*Math.sin(17*t));
        if(i%6===0)top=Math.round(h*peak+rand()*1.7);
        const low=Math.round((Math.sin(t*8)+1)*1.3);
        if(top>0){
          box(x+i,y-top,3,top+low,'#ffcbad');
          box(x+i,y-top,3,Math.ceil(top*.58),'#ffdfb4');
        }
      }
      box(x-a*.42,y+1,Math.floor(w*1.3),1,'#ffdaad');
      box(x+a*.16,y+4,Math.floor(w*.5),1,'#ffbc9e');
      box(x+w+4,y-2,Math.floor(w*.14),1,'#ffddae');
    }
    cloud(W*.06,n(.241),Math.min(n(.30),W*.30),n(.053));
    cloud(W*.29,n(.299),Math.min(n(.22),W*.16),n(.035));
    cloud(W*.81,n(.20),n(.31),n(.052));
    cloud(W*.90,n(.353),n(.25),n(.038));
    cloud(-n(.064),n(.378),n(.28),n(.032));
    for(let i=0;i<28;i++){
      const x=rand()*W,y=n(.19+rand()*.24);
      if(Math.abs(x-sunX)>r+10)box(x,y,3+Math.floor(rand()*n(.08)),1,'#ffd3a5');
    }
    const hill=(base,amp,phase,c,detail=0)=>{
      let y=0,noise=0;
      for(let x=0;x<W;x++){
        const t=x/W;
        if(x%3===0){
          noise=noise*.72+(rand()-.5)*detail;
          y=n(base+amp*(.59*Math.sin(9*t+phase)+.3*Math.cos(17*t+phase)+.11*Math.sin(36*t+phase)))+Math.round(noise);
        }
        box(x,y,1,H-y,c);
      }
    };
    hill(.465,.054,2,'#e5888b',2.1);
    hill(.482,.061,4,'#bf657d',2);
    hill(.508,.054,4.6,'#9b4e69',1.6);
    for(let x=0;x<W;x+=1+Math.floor(rand()*4)){
      const t=x/W,edge=Math.max(0,1-Math.min(t,1-t)*3.7);
      const y=n(.54-.015*Math.cos(t*11));
      const h=Math.floor((rand()*.45+.55)*(n(.042)+edge*n(.07)));
      box(x,y-h,1,h,'#783752');
      for(let i=2;i<h-1;i++){
        const w=Math.floor(i*.34*(.5+.45*((i%5)/5)+.21*rand()));
        box(x-w,y-h+i,2*w+1,1,'#783752');
      }
    }
    hill(.534,.018,2.8,'#673149',1.5);
    const line=n(.55);
    fade(line,H,['#dc7581','#eb8583','#ef9291','#d56573']);
    for(let x=0;x<W;x++){
      const y=line+Math.round(2*Math.sin(x*.04)+rand()*2);
      box(x,y-5,1,6,'#9a465d');
      box(x,y-2,1,3,'#b45569');
    }
    for(let i=0;i<W*.26;i++){
      const x=rand()*W,y=line+rand()*n(.06);
      box(x,y,Math.floor(2+rand()*n(.07)),1,pick(['#f79889','#d56b77','#bd5969']));
    }
    for(let i=0;i<W*.4;i++){
      const x=rand()*W,y=line+rand()*n(.36);
      box(x,y,1+Math.floor(rand()*6),1,pick(['#ffac94','#d66a79','#e67a79']));
    }
    const tuft=(x,y,c)=>dots(x,y,['1...1','1.1.1','.11.1','..11.'],{1:c});
    for(let i=0;i<W*.10;i++){
      const x=rand()*W,y=line+rand()*n(.35);
      tuft(x,y,'#ae4a61');
      if(rand()<.3)box(x+2,y-1,2,2,'#ffe7a1');
    }
    ctx=front.getContext('2d');
    for(let x=0;x<W;x++){
      const t=x/W;
      const y=n(.929-.013*Math.sin(t*18)-.055*Math.pow(2*t-1,4))+Math.floor(rand()*4);
      box(x,y,1,H-y,'#81354f');
      if(rand()<.7)tuft(x,y-3,'#81354f');
      const y2=y+n(.024)+Math.floor(rand()*5);
      box(x,y2,1,H-y2,ink);
      if(rand()<.65)tuft(x,y2-3,ink);
      if(rand()<.14){
        let h=4+Math.floor(rand()*11);
        const c=pick(['#d65b72','#ff957c','#ffd98d']);
        box(x,y2-h,1,h,ink);
        box(x-2,y2-h+4,2,2,ink);
        dots(x-2,y2-h-3,['..1..','.111.','11211','.111.','..1..'],{1:c,2:'#ffe69c'});
      }
    }
  }
  const palette={
    X:ink,B:'#713945',H:'#d46d4f',Y:'#ffce82',p:'#ffaf78',
    P:'#ffd5a0',W:'#fff4d1',w:'#d3b1a9',R:'#ed4444',r:'#ae2e46',
    D:'#393458',d:'#5a6a84',T:'#82adb1',C:'#a45a35',c:'#e6974d'
  };
  const kid=[
    '...........XX..............',
    '.........XXHX.XXXXX........',
    '......XXXHBBXXHHHHXXX......',
    '.....XHHHHHHHHBBBBBBXX.....',
    '...XXHBBBBBBBBBHBBBHHXX....',
    '..XHBBBBBBBBBHBBBBBBBBXX...',
    '...XXBBBBBBXBXXBBBBBBBHX...',
    '..XBBBBBBBXBBPPXXBBXXBXX...',
    '.XHBBBBBBXBPpPPPPXXPPXX....',
    '..XXBBBBXXPPPPPPPPPPPPX....',
    '...XBBBBXPPpPPPPPPPXPPX....',
    '....XBBXPPPPXPPPPPPXPPXX...',
    '.....XBXpPPPXPPpppPXPPPPX..',
    '......XXpPPXPPppppPPPPpX...',
    '.......XXppPPPPPPPPPPPXX...',
    '........XpppPPPPPPPPPX.....',
    '.........XXppPPPPPPXX......',
    '...........XXXXXXXX........'
  ];
  const elder=[
    '.............XXXXXXXX......',
    '...........XXPPPPPPPPXX....',
    '..........XPPPPPPPPPPPPX...',
    '.........XPPPPPPPPPPPPPPX..',
    '........XPPPPPPPPPPPPPPPX..',
    '.......XWPPPPPPPPPPPPPPPPX.',
    '......XWWPPPPPPPPPPPPPPPPX.',
    '.....XWWWWXPPPPPPPWWPPPPPX.',
    '.....XWWWWWXPPPPWWWWWWPPPX.',
    '....XWWWWWWXPPPPPPPPPPPPX..',
    '....XWWWWWXPPPPPPPXXXXXX.X.',
    '...XWWwWWXPPPXPPPXWWWWXXXPX',
    '....XWwwwXPPPPXXXWXWXWXPpXX',
    '.....XwwwXPPpPXPPXWWWWXPPPX',
    '......XwXXppPXPPPPXXXXPPPPX',
    '.......XwXXXXppPPPPPPPppppX',
    '........XwwwXppPPPPPWWWWXX.',
    '.........XwwWWWWWWWWWWWWX..',
    '.........XwWWWWWWWWWWWWWX..',
    '..........XwwWWWWWWWWWWX...',
    '...........XXwwwWWWWWwX....',
    '.............XXXXwwXXX.....'
  ];
  const coat=[
    '......XXXXX.......',
    '....XXcccCcX......',
    '...XccCCCCCCX.....',
    '..XcCCXXCCCcCX....',
    '..XCcXccXCCCCCX...',
    '.XCcXcCCXCCCCCX...',
    '.XCCXCCCXCCCBCX...',
    '.XCCXCCCXCCCBCX...',
    'XCCBXCCCBXCCBCX...',
    'XCCBBXCCCXXCBCX...',
    'XCCBBXXcccccXXX...',
    'XCCBBBXXXXXX......',
    'XXXXXXXXXXXXX.....'
  ];
  const jacket=[
    '....XXXXXXXX....',
    '...XRYRRRRRRX...',
    '..XRYrrrrRRrRX..',
    '.XRRRRRRrRRRrX..',
    '.XRRRRRrXRRRRX..',
    'XRRRrrrXRRRRrX..',
    'XRRrrXXRRRRRrX..',
    'XrrXXRRRRRRRrX..',
    '.XXrrRRRRRRrrX..',
    '..XrrrrrrrrrX...',
    '..XXXXXXXXXXX...'
  ];
  function person(p,old){
    const step=p.moving?Math.floor(p.phase)%4:0;
    const lift=step%2;
    const y=Math.round(p.y),x=Math.round(p.x);
    const side=p.dir;
    const spr=(a,b,rows)=>dots(x+side*a,y+b,rows,palette,1,side<0);
    const solid=(a,b,w,h,c)=>box(x+side*a-(side===-1?w:0),y+b,w,h,palette[c]);
    const stride=old?[1,0,-2,0][step]:[0,4,0,-4][step];
    for(const k of [-1,1]){
      const dx=k*2+stride*k*.5,dy=step&&k===-1?1:0;
      const leg=old?-9:-8;
      const ankle=dx+(old?0:k*stride);
      solid(dx-2,leg,5,5,'X');
      solid(dx-1,leg,3,5,k>0?'d':'D');
      solid(ankle-2,-5-dy,5,4,'X');
      solid(ankle-1,-5-dy,3,3,k>0?'D':'d');
      solid(ankle-2,-3-dy,7,4,'X');
      solid(ankle-1,-2-dy,5,1,old?'B':'R');
      if(!old)solid(ankle-1,-1-dy,5,1,'W');
    }
    if(old){
      const cane=step===1?2:step===3?-1:0;
      solid(13+cane,-11,4,12,'X');
      solid(14+cane,-11,2,10,'C');
      solid(14+cane,-11,1,9,'c');
      spr(9+cane,-14,['.XXXXXXX.','XcccccccX','XCCCCCXXX','.XXXXX...']);
      spr(-12,-20-lift,coat);
      spr(-12,-38-lift,elder);
      solid(2,-14-lift,6+cane,3,'X');
      solid(2,-14-lift,6+cane,2,'C');
      spr(6+cane,-15-lift,['.XXXX.','XPPPPX','XPpppX','.XXXX.']);
    }else{
      const arm=step===1?2:step===3?-2:0;
      spr(5+arm,-14-lift,['.XXX..','XRRRX.','XRRRX.','.XrrX.','.XPPPX','.XpppX','..XXX.']);
      spr(-8,-17-lift,jacket);
      spr(-14,-33-lift,kid);
      spr(-8-arm,-13-lift,['.XXX.','XRRRX','XRRRX','XrrrX','XPPPX','XpppX','.XXX.']);
      solid(-6,-7,11,2,'D');
      solid(-4,-7,6,1,'T');
    }
  }
  function shadows(p){
    const x=Math.round(p.x),y=Math.round(p.y);
    for(let i=0;i<5;i++)box(x-11+Math.abs(2-i),y+i-1,24-2*Math.abs(2-i),1,'#bc5267');
    box(x-7,y+1,16,1,'#8c3f59');
  }
  function size(canvas,w,h){
    const px=Math.max(1.25,Math.min(h/265,w/208));
    W=Math.round(w/px);H=Math.round(h/px);
    canvas.width=W;canvas.height=H;
    ground=canvas.getContext('2d');
    sky=layer(W,H);front=layer(W,H);
    scenery();
    ctx=ground;
    return {W,H,scale:w/W,top:Math.round(H*.616),bottom:Math.round(H*.856),left:22,right:W-22};
  }
  function speaker(on){
    ctx=document.getElementById('speaker').getContext('2d');
    ctx.clearRect(0,0,18,18);
    dots(1,3,['......11','.....111','....1111','11111111','11111111','11111111','11111111','11111111','11111111','....1111','.....111','......11'],{1:ink});
    dots(10,2,on?['....1..','.....1.','.....1.','.1....1','..1...1','..1...1','..1...1','..1...1','..1...1','..1...1','.1....1','.....1.','.....1.','....1..']:['.......','.......','.......','.......','1.....1','.1...1.','..1.1..','...1...','..1.1..','.1...1.','1.....1'],{1:ink});
    ctx=ground;
  }
  function draw(old,kid,t,state,touch){
    ctx=ground;
    ctx.drawImage(sky,0,0);
    const gap=Math.round(W*.05),title='Sooner or Later';
    const y=Math.round(H*.068);
    const birds=[[-.09,.25],[-.15,.29],[-.12,.32],[-.19,.26]];
    birds.forEach(([x,y],i)=>{
      const shift=(t*.43)%(.5*W);
      const wings=(Math.floor(t*2+i)%2)?['1.....1','.11.11.','...1...']:['.11.11.','...1...'];
      dots(W*(.57+x)-shift,H*y,wings,{1:'#83445c'});
    });
    shadows(old);shadows(kid);
    if(kid.y>=old.y){person(old,true);person(kid,false)}
    else{person(kid,false);person(old,true)}
    ctx.drawImage(front,0,0);
    const hh=Math.floor(t/3600),m=Math.floor(t/60)%60,s=Math.floor(t)%60;
    const stamp=[...(hh?[hh]:[]),m,s].map(n=>String(n).padStart(2,'0')).join(':');
    if(state==='caught'){
      box(0,0,W,H,'#42213470');
      type(title,W/2,Math.round(H*.30),2,cream,true,true);
      type(stamp,W/2,Math.round(H*.39),2,cream,true);
      return;
    }
    type(title,gap,y+1,2,'#ffbb96',false,true);
    type(title,gap,y,2,ink,false,true);
    if(state==='running'){
      const u=W>390?2:1;
      const tx=W-gap-31-width(stamp,u);
      type(stamp,W<340?gap:tx,W<340?y+20:y+6-u*3,u,ink);
    }else{
      const hint=touch?'DRAG TO MOVE':'WASD / ARROW KEYS TO MOVE';
      const hy=Math.round(H*.944)-4;
      const hw=width(hint,1);
      box(Math.floor((W-hw)/2)-8,hy-4,hw+16,15,ink);
      type(hint,W/2,hy,1,cream,true);
    }
  }
  return {size,draw,speaker};
})();
