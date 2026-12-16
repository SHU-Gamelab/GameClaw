// Original landscape. Seeded terrain keeps the scene stable across renders.
function landscape(canvas,theme=0) {
  const c=canvas.getContext('2d'), W=1440,H=360
  canvas.width=W*1.5;canvas.height=H*1.5;c.scale(1.5,1.5)
  let seed=362+theme*82
  const rand=()=> (seed=seed*16807%2147483647)/2147483647
  function gradient(y,h,colors) {
    let g=c.createLinearGradient(0,y,0,h)
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
    return g
  }
  function path(points,color) {
    c.beginPath();points.forEach(([x,y])=>c.lineTo(x,y));c.fillStyle=color;c.fill()
  }
  function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
  function disc(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
  const skies=[['#24406b','#6682a6','#eb9492','#ffcc91'],['#16205b','#664eb2','#c786db','#ffd4cb'],['#09465e','#269189','#95ccba','#fbdfaa'],['#4b2434','#b44e44','#ef9043','#ffdf8a'],['#292b5f','#5962ab','#a1b7fa','#ffe2dc']]
  const sky=skies[theme]
  rect(0,0,W,H,gradient(0,230,sky))
  const x=1030,y=143
  let halo=c.createRadialGradient(x,y,34,x,y,310)
  halo.addColorStop(0,'#ffde94');halo.addColorStop(.45,'#ffad737c');halo.addColorStop(1,'#ffc68100')
  rect(0,0,W,H,halo)
  for(let i=0;i<160;i++)disc(rand()*W,rand()*135,rand()*.95,'#fff8ebaf')
  for(let i=0;i<72;i++){
    let a=rand()*W,b=rand()*195,l=rand()*165
    path([[a,b],[a+l*.34,b-3],[a+l*.5,b-rand()*7],[a+l,b-6],[a+l*.4,b+1]],'#ffe5ba22')
  }
  disc(x,y,79,gradient(64,219,['#ffffe1','#ffd98f']))
  for(let r of [96,112,156]){c.strokeStyle='#fff4c854';c.lineWidth=.85;c.beginPath();c.arc(x,y,r,0,7);c.stroke()}
  c.beginPath();c.ellipse(x,y,365,41,-.37,0,7);c.strokeStyle='#fff7c89b';c.stroke()
  disc(1261,20,4,'#fff7da')
  for(let i=0;i<6;i++){let a=946+rand()*140,b=107+rand()*51;path([[a-9,b-3],[a-3,b-3],[a,b],[a+5,b-5],[a+10,b-5],[a,b+2]],'#694454')}
  function pine(x,y,h,col){
    rect(x-h*.015,y-h,h*.03,h,col)
    for(let i=0;i<9;i++){
      let w=(i+2)*h*.016,a=y-h+i*h*.08
      path([[x,a],[x-w,a+h*.28],[x,a+h*.20],[x+w*.92,a+h*.26]],col)
    }
  }
  function ridge(pts,col,rough,trees=0){
    let vertices=[]
    function edge(a,b){
      if(b[0]-a[0]<3){vertices.push(a);return}
      let mid=[(a[0]+b[0])/2,(a[1]+b[1])/2+(rand()-.5)*Math.pow(b[0]-a[0],.65)*rough]
      edge(a,mid);edge(mid,b)
    }
    pts.slice(1).forEach((b,i)=>edge(pts[i],b))
    path([...vertices,pts.at(-1),[W,H],[0,H]],col)
    if(trees)for(let [a,b] of vertices)if(rand()<.46)pine(a,b+3,rand()*trees+6,col)
  }
  ridge([[0,80],[610,100],[728,143],[815,87],[914,180],[967,162],[1044,204],[1147,137],[1184,148],[1280,74],[1440,146]],gradient(95,227,['#715d80','#f8a083']),1.5)
  ridge([[0,60],[603,97],[779,176],[862,144],[1006,221],[1104,192],[1242,127],[1440,74]],gradient(119,230,['#3e496e','#db8080']),1.35)
  ridge([[0,50],[716,196],[860,202],[947,232],[1110,219],[1280,158],[1440,152]],'#594d6b',.65,10)
  rect(0,230,W,130,gradient(230,H,['#ffb694','#bd7983','#424670']))
  for(let i=0;i<670;i++){
    let a=rand()*W,b=rand()*130
    rect(a,b+230,rand()*65,rand()*2,Math.abs(a-1000)<rand()*(60+b)?'#ffdd95b0':'#52436936')
  }
  ridge([[0,50],[602,137],[762,198],[835,245],[951,273],[0+1440,420]],'#273656',.7,22)
  ridge([[0,407],[967,320],[1090,273],[1178,248],[1287,216],[1440,121]],'#283455',.8,30)
  const dark='#111b31'
  ridge([[0,110],[475,150],[773,309],[945,386],[1130,291],[1101+51,244],[1225,237],[1289,264],[1440,205]],dark,.88,0)
  for(let i=0;i<43;i++){let a=1280+rand()*180;pine(a,282-(a-1280)*.36,rand()*110+28,dark)}
  for(let i=0;i<14;i++)pine(660+rand()*126,329,rand()*85+40,dark)
  // A solitary traveller and windblown scarf.
  c.save();c.translate(1190,243);c.scale(1.22,1.22)
  disc(0,-53,6.2,dark)
  path([[-4,-49],[-10,-41],[-10,-22],[-16,-10],[-7,-13],[-8,0],[-13,2],[-4,2],[0,-16],[6,2],[14,2],[9,-1],[7,-19],[15,-12],[9,-32],[10,-37],[4,-48]],dark)
  path([[-6,-49],[6,-48],[20,-44],[37,-46],[52,-42],[40,-42],[25,-39],[9,-42],[-6,-45]],'#ff613e')
  c.restore()
  // Fine grain in the sky and terrain.
  let img=c.getImageData(0,0,canvas.width,canvas.height)
  for(let i=0;i<img.data.length;i+=4){let d=(rand()-.5)*12;for(let j=0;j<3;j++)img.data[i+j]+=d}
  c.putImageData(img,0,0)
}
