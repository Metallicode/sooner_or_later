'use strict';
const art=(()=>{
  const ink='#402037',cream='#ffedbc';
  let ctx,W,H,ground,air,airNight,land,landNight,front,frontNight,cast,sun,stars,iconKey;
  const layer=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
  const box=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)};
  const dots=(x,y,rows,pal,unit=1,mirror=false)=>{
    for(let j=0;j<rows.length;j++) for(let i=0;i<rows[j].length;i++){
      const col=pal?pal[rows[j][i]]:rows[j][i];
      if(col)box(x+(mirror?-i-1:i)*unit,y+j*unit,unit,unit,col);
    }
  };
  const mix=(a,b,t)=>{
    const part=(c,i)=>parseInt(c.slice(i,i+2),16);
    return '#'+[1,3,5].map(i=>Math.round(part(a,i)+(part(b,i)-part(a,i))*t).toString(16).padStart(2,'0')).join('');
  };
  const smooth=(lo,hi,v)=>{const t=Math.max(0,Math.min(1,(v-lo)/(hi-lo)));return t*t*(3-2*t)};
  // Washes night over whatever is already painted on the current layer.
  const dusk=alpha=>{
    ctx.save();
    ctx.globalCompositeOperation='source-atop';ctx.globalAlpha=alpha;
    box(0,0,W,H,'#1c1442');
    ctx.restore();
  };
  const nightOf=day=>{
    const copy=layer(W,H);
    ctx=copy.getContext('2d');ctx.drawImage(day,0,0);dusk(.64);
    return copy;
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
    ctx=air.getContext('2d');
    const fade=(start,end,colors)=>{
      const g=ctx.createLinearGradient(0,start,0,end);
      colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));
      box(0,start,W,end-start,g);
    };
    const sunX=Math.round(W*(W/H<1?.63:.66)),sunY=n(.34),r=Math.min(n(.159),Math.round(W*.25));
    fade(0,n(.58),['#e87b9b','#fa939f','#ffac99','#ffc28f','#ffdb98']);
    sun={x:sunX-r,y:sunY-r,image:layer(2*r+1,2*r+1)};
    ctx=sun.image.getContext('2d');
    for(let y=-r;y<=r;y++){
      const d=Math.round(Math.sqrt(r*r-y*y));
      const t=y/r;
      if(t>.2 && Math.floor((y-r*.2)/(r*.14))%2===1)continue;
      box(r-d,r+y,d*2+1,1,t<0?'#fff5c5':t<.28?'#ffedaf':'#ffe396');
    }
    ctx=airNight.getContext('2d');
    fade(0,n(.58),['#15132f','#241c49','#45305f','#74456c']);
    ctx=land.getContext('2d');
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
    stars=Array.from({length:Math.round(W*.22)},()=>({x:rand()*W,y:rand()*H*.44,size:rand()<.12?2:1,beat:rand()*6}));
    landNight=nightOf(land);frontNight=nightOf(front);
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
  // A person at any age. Up to BEND he is the boy, lengthening and greying. From FULL on
  // he is the old man. Between them his outline bends slowly from one drawing to the other.
  const BEND=.54,FULL=.94,TALL=5,LONG=4;
  const grown=[...jacket.slice(0,8),...Array(LONG).fill(jacket[8]),...jacket.slice(8)];
  const bearded=kid.map((row,i)=>i>13&&i<17?row.replace(/p/gi,'b'):row);
  const sleeve=(rows,n)=>[...rows.slice(0,3),...Array(n).fill(rows[2]),...rows.slice(3)];
  const armFront=['.XXX..','XRRRX.','XRRRX.','.XrrX.','.XPPPX','.XpppX','..XXX.'];
  const armBack=['.XXX.','XRRRX','XRRRX','XrrrX','XPPPX','XpppX','.XXX.'];
  const hand=['.XXXX.','XPPPPX','XPpppX','.XXXX.'];

  // Both drawings on one grid, each cell a colour key and the kind of thing it belongs to.
  const GW=36,GH=42,GX=18,GY=46;
  const kinds=['none','hair','skin','cloth','pants'];
  function figure(parts){
    const key=Array(GW*GH).fill('.'),kind=new Uint8Array(GW*GH);
    for(const [x,y,rows,cloth] of parts)rows.forEach((row,j)=>[...row].forEach((c,i)=>{
      if(c==='.')return;
      const at=(y+GY+j)*GW+x+GX+i;
      key[at]=cloth&&c==='B'?'k':c;
      kind[at]=c==='X'?9:'DT'.includes(c)?4:cloth?('Pp'.includes(c)?2:3):'Pp'.includes(c)?2:1;
    }));
    const near=(at,test)=>{
      let best=0,most=Infinity;
      for(let i=0;i<GW*GH;i++)if(test(kind[i])){
        const d=(i%GW-at%GW)**2+(Math.floor(i/GW)-Math.floor(at/GW))**2;
        if(d<most){most=d;best=i}
      }
      return [Math.sqrt(most),best];
    };
    // Ink belongs to whatever it outlines.
    const whole=kind.map((k,at)=>k===9?kind[near(at,v=>v>0&&v<9)[1]]:k);
    kind.set(whole);
    const field=kinds.map((_,k)=>Float32Array.from(kind,(v,at)=>{
      const d=near(at,v===k?o=>o!==k:o=>o===k)[0];
      return v===k?d-.5:Math.max(-9,.5-d);
    }));
    const edge=Array.from(kind,(k,at)=>k>0&&[1,-1,GW,-GW].some(o=>!kind[at+o]));
    return {key,kind,field,edge};
  }
  let ends;
  function bending(){
    if(ends)return ends;
    const plain=bearded.map((row,j)=>j>9&&j<13?row.slice(0,19)+'P'+row.slice(20):row);
    const bare=elder.map((row,j)=>j>9&&j<15?row.slice(0,14)+row.slice(14,25).replace(/[XWw]/g,'P')+row.slice(25):row);
    return ends=[
      figure([[5,-14-TALL-LONG,sleeve(armFront,LONG),1],[-8,-17-TALL-LONG,grown,1],[-14,-33-TALL-LONG,plain],
        [-8,-13-TALL-LONG,sleeve(armBack,LONG),1],[-6,-7-TALL,['DDTTTTTTDDD','DDDDDDDDDDD'],1]]),
      figure([[-12,-20-TALL,coat,1],[-12,-38-TALL,bare],[2,-14-TALL,['CCCCCC','CCCCCC','XXXXXX'],1],[6,-15-TALL,hand,1]])
    ];
  }
  function bent(t,pal){
    const [A,B]=bending(),kind=new Uint8Array(GW*GH),out=Array.from({length:GH},()=>Array(GW).fill(null));
    for(let at=0;at<kind.length;at++){
      let most=-Infinity;
      kinds.forEach((_,k)=>{
        const v=A.field[k][at]*(1-t)+B.field[k][at]*t;
        if(v>most){most=v;kind[at]=k}
      });
    }
    const from={...pal,k:pal.B},to={...palette,k:palette.B};
    const base=[null,['B','W'],['P','P'],['R','C'],['D','D']];
    const lineA=Math.max(0,1-t*2.2),lineB=Math.max(0,t*2.2-1.2);
    for(let at=0;at<kind.length;at++){
      const k=kind[at];
      if(!k)continue;
      const around=[1,-1,GW,-GW].map(o=>kind[at+o]);
      // An outline all round, and one where the head meets the clothes.
      let col=ink;
      if(!around.includes(0)&&!(k===3&&around.some(v=>v===1||v===2))){
        const shade=(F,pal,plain)=>F.kind[at]===k&&F.key[at]!=='X'?pal[F.key[at]]:pal[plain];
        col=mix(shade(A,from,base[k][0]),shade(B,to,base[k][1]),t);
        const line=Math.max(A.key[at]==='X'&&!A.edge[at]?lineA:0,B.key[at]==='X'&&!B.edge[at]?lineB:0);
        col=mix(col,ink,line);
      }
      out[Math.floor(at/GW)][at%GW]=col;
    }
    // The eye drifts forward with the head, and glasses settle over it.
    const slide=Math.round(3*(t-1)),specs=smooth(.2,.45,t),drop=Math.round(-t);
    const put=(x,y,c,a)=>{
      const row=out[y-38-TALL+GY],i=x-12+slide+GX;
      if(row[i]&&row[i]!==ink)row[i]=mix(row[i],c,a);
    };
    for(let j=10;j<15;j++)for(let i=14;i<25;i++){
      const c=elder[j][i];
      if(c==='X'||c==='W')put(i,j,to[c],specs);
    }
    const open=1-smooth(.25,.6,t);
    for(const j of [10,11,12])put(20,j+1+drop,ink,j===11?1:open);
    return out;
  }
  const looks=new Map();
  function look(age){
    const key=Math.round(Math.min(age,FULL)*150);
    if(!looks.has(key)){
      const a=key/150,t=Math.max(0,Math.min(1,(a-BEND)/(FULL-BEND)));
      const grey=smooth(.4,.85,a),worn=smooth(.4,.85,a),growth=smooth(.05,.45,a);
      const torso=Math.round(LONG*growth);
      const pal={...palette,B:mix(palette.B,'#b79a9c',grey),H:mix(palette.H,'#ecd9c6',grey),
        R:mix(palette.R,palette.C,worn),r:mix(palette.r,palette.B,worn),T:mix(palette.T,palette.d,worn),
        b:mix(palette.p,mix(palette.B,'#d9c4b8',grey),smooth(.4,.54,a))};
      looks.set(key,{
        t,torso,pal,legs:t?Math.round(TALL*(1-t)):Math.round(TALL*growth),
        swing:2*(1-smooth(.36,.52,a)),
        head:a>.4?bearded:kid,
        jacket:[...jacket.slice(0,8),...Array(torso).fill(jacket[8]),...jacket.slice(8)],
        shoe:mix(palette.R,palette.B,t),sole:mix(palette.W,ink,t),
        body:t>0&&t<1?bent(t,pal):null
      });
    }
    return looks.get(key);
  }
  function person(p){
    const me=look(p.elder?1:p.age),{t,body}=me,old=t===1;
    const step=p.moving?Math.floor(p.phase)%4:0;
    const lift=step%2;
    const y=Math.round(p.y),x=Math.round(p.x);
    const side=p.dir,up=me.legs,high=me.legs+me.torso;
    const spr=(a,b,rows,pal=me.pal)=>dots(x+side*a,y+b,rows,pal,1,side<0);
    const solid=(a,b,w,h,c)=>box(x+side*a-(side===-1?w:0),y+b,w,h,me.pal[c]||c);
    const young=[0,4,0,-4][step],aged=[1,0,-2,0][step];
    for(const k of [-1,1]){
      const dx=k*2+Math.round((young*(1-t)+aged*t)*k*.5),dy=step&&k===-1?1:0;
      const leg=(t>.5?-9:-8)-up;
      const ankle=dx+Math.round(k*young*(1-t));
      solid(dx-2,leg,5,-leg-3,'X');
      solid(dx-1,leg,3,-leg-3,k>0?'d':'D');
      solid(ankle-2,-5-dy,5,4,'X');
      solid(ankle-1,-5-dy,3,3,k>0?'D':'d');
      solid(ankle-2,-3-dy,7,4,'X');
      solid(ankle-1,-2-dy,5,1,me.shoe);
      solid(ankle-1,-1-dy,5,1,me.sole);
    }
    // He first holds the cane close, then leans out over it.
    const cane=old?(step===1?2:step===3?-1:0):-Math.round(8*(1-smooth(.22,.6,t)));
    if(t>.22){
      solid(13+cane,-11-up,4,12+up,'X');
      solid(14+cane,-11-up,2,10+up,palette.C);
      solid(14+cane,-11-up,1,9+up,palette.c);
      spr(9+cane,-14-up,['.XXXXXXX.','XcccccccX','XCCCCCXXX','.XXXXX...'],palette);
    }
    if(old){
      spr(-12,-20-lift,coat,palette);
      spr(-12,-38-lift,elder,palette);
      solid(2,-14-lift,6+cane,3,'X');
      solid(2,-14-lift,6+cane,2,palette.C);
      spr(6+cane,-15-lift,hand,palette);
    }else if(body)spr(-GX,-GY+TALL-up-lift,body,null);
    else{
      const arm=Math.round(step===1?me.swing:step===3?-me.swing:0);
      spr(5+arm,-14-lift-high,sleeve(armFront,me.torso));
      spr(-8,-17-lift-high,me.jacket);
      spr(-14,-33-lift-high,me.head);
      spr(-8-arm,-13-lift-high,sleeve(armBack,me.torso));
      solid(-6,-7-up,11,2,'D');
      solid(-4,-7-up,6,1,'T');
    }
  }
  // Draws a person falling, or lifting away as dust.
  const SIZE=96,FOOT=84,puppet=layer(SIZE,SIZE);
  const puppetCtx=puppet.getContext('2d',{willReadFrequently:true});
  const grain=new Float32Array(SIZE*SIZE).map((_,i)=>{const v=Math.sin(i%SIZE*12.9898+Math.floor(i/SIZE)*78.233)*43758.5453;return v-Math.floor(v)});
  // Tips a drawn person over at the feet, in a few hard steps to suit the pixels.
  function topple(src,p){
    const out=new Uint32Array(src.length);
    const angle=Math.ceil(p.fall*5)/5*Math.PI/2*p.dir,c=Math.cos(angle),s=Math.sin(angle);
    const raise=Math.round(12*Math.abs(s));
    for(let j=0;j<SIZE;j++)for(let i=0;i<SIZE;i++){
      const dx=i-SIZE/2,dy=j-FOOT+raise;
      const x=Math.round(dx*c+dy*s)+SIZE/2,y=Math.round(dy*c-dx*s)+FOOT;
      if(x>=0&&x<SIZE&&y>=0&&y<SIZE)out[j*SIZE+i]=src[y*SIZE+x];
    }
    return out;
  }
  function scatter(p,t){
    const before=ctx;
    ctx=puppetCtx;ctx.clearRect(0,0,SIZE,SIZE);
    person({...p,x:SIZE/2,y:FOOT});
    const from=ctx.getImageData(0,0,SIZE,SIZE),to=ctx.createImageData(SIZE,SIZE);
    const src=p.fall>0?topple(new Uint32Array(from.data.buffer),p):new Uint32Array(from.data.buffer),dst=new Uint32Array(to.data.buffer);
    for(let i=0;i<src.length;i++){
      if(!src[i])continue;
      const g=grain[i];
      let at=i;
      const gone=(t*1.35-g)/.35;
      if(gone>=1)continue;
      if(gone>0)at=i-SIZE*Math.round(gone*22)+Math.round(gone*8*g);
      if(at<0)continue;
      dst[at]=src[i];
    }
    ctx.putImageData(to,0,0);
    ctx=before;
    ctx.drawImage(puppet,Math.round(p.x)-SIZE/2,Math.round(p.y)-FOOT);
  }
  function shadows(p){
    const x=Math.round(p.x+p.dir*18*p.fall),y=Math.round(p.y);
    for(let i=0;i<5;i++)box(x-11+Math.abs(2-i),y+i-1,24-2*Math.abs(2-i),1,'#bc5267');
    box(x-7,y+1,16,1,'#8c3f59');
  }
  function size(canvas,w,h){
    bending();   // worked out once, up front, so it never interrupts the chase
    const px=Math.max(1.25,Math.min(h/265,w/208));
    W=Math.round(w/px);H=Math.round(h/px);
    canvas.width=W;canvas.height=H;
    ground=canvas.getContext('2d');
    [air,airNight,land,front,cast]=Array.from({length:5},()=>layer(W,H));iconKey='';
    scenery();
    ctx=ground;
    return {W,H,scale:w/W,top:Math.round(H*.616),bottom:Math.round(H*.856),left:22,right:W-22};
  }
  function speaker(on,color=ink){
    ctx=document.getElementById('speaker').getContext('2d');
    ctx.clearRect(0,0,18,18);
    dots(1,3,['......11','.....111','....1111','11111111','11111111','11111111','11111111','11111111','11111111','....1111','.....111','......11'],{1:color});
    dots(10,2,on?['....1..','.....1.','.....1.','.1....1','..1...1','..1...1','..1...1','..1...1','..1...1','..1...1','.1....1','.....1.','.....1.','....1..']:['.......','.......','.......','.......','1.....1','.1...1.','..1.1..','...1...','..1.1..','.1...1.','1.....1'],{1:color});
    ctx=ground;
  }
  const blend=(day,dark,n)=>{
    ctx.drawImage(day,0,0);
    if(n>0){ctx.globalAlpha=n;ctx.drawImage(dark,0,0);ctx.globalAlpha=1}
  };
  // scene: people, t (seconds), hour (0 late sun .. 1 deep night), hint, on (music)
  function draw({people,t,hour,hint,on}){
    ctx=ground;
    const night=smooth(.3,.85,hour);
    blend(air,airNight,night);
    for(const s of stars){
      const glow=smooth(.55,1,hour)*(.65+.35*Math.sin(t*1.3+s.beat));
      if(glow>0){ctx.globalAlpha=glow;box(s.x,s.y,s.size,s.size,'#fff1cf')}
    }
    ctx.globalAlpha=1;
    ctx.drawImage(sun.image,sun.x,sun.y+Math.round(H*.38*Math.min(1,hour/.75)));
    blend(land,landNight,night);
    const birds=[[-.09,.25],[-.15,.29],[-.12,.32],[-.19,.26]];
    ctx.globalAlpha=1-night;
    birds.forEach(([x,y],i)=>{
      const shift=(t*.43)%(.5*W);
      const wings=(Math.floor(t*2+i)%2)?['1.....1','.11.11.','...1...']:['.11.11.','...1...'];
      dots(W*(.57+x)-shift,H*y,wings,{1:'#83445c'});
    });
    ctx.globalAlpha=1;
    const stage=(alpha,paint)=>{
      ctx=cast.getContext('2d');ctx.clearRect(0,0,W,H);
      paint();dusk(alpha*night);
      ctx=ground;ctx.drawImage(cast,0,0);
    };
    stage(.64,()=>people.forEach(p=>{if(!(p.dust>.6))shadows(p)}));
    stage(.4,()=>[...people].sort((a,b)=>a.y-b.y).forEach(p=>{
      if(p.dust>0||p.fall>0)scatter(p,p.dust);
      else person(p);
    }));
    blend(front,frontNight,night);

    const gap=Math.round(W*.05),y=Math.round(H*.068),shade=Math.round(smooth(.28,.42,night)*8)/8;
    const words=mix(ink,cream,shade);
    if(iconKey!==on+words){iconKey=on+words;speaker(on,words)}
    const title='Sooner or Later';
    type(title,gap,y+1,2,mix('#ffbb96','#2b2050',shade),false,true);
    type(title,gap,y,2,words,false,true);
    if(hint){
      const hy=Math.round(H*.944)-4,hw=width(hint,1);
      box(Math.floor((W-hw)/2)-8,hy-4,hw+16,15,ink);
      type(hint,W/2,hy,1,cream,true);
      return;
    }
    const hh=Math.floor(t/3600),m=Math.floor(t/60)%60,s=Math.floor(t)%60;
    const stamp=[...(hh?[hh]:[]),m,s].map(n=>String(n).padStart(2,'0')).join(':');
    const u=W>390?2:1;
    type(stamp,W<340?gap:W-gap-31-width(stamp,u),W<340?y+20:y+6-u*3,u,words);
  }
  return {size,draw};
})();
