// Original, reference-built visualization of the 1981 Honda CB750K.
// Scale is metres. Wheelbase 1.520 m and nominal wheel/tire sizes are factory
// references; contours, casting, details and fitment are visually reconstructed.
// Visual references: Honda 1981 CB750 K/C/F addendum; stock CB750K archive photos
// (https://bringatrailer.com/listing/1981-honda-cb750k-6/). No third-party model,
// photograph, or texture is incorporated. Not factory CAD or a repair drawing.
export function buildRealisticBike({T,part:registerPart,mesh:registerMesh,M}) {
  const localParts=[];
  const part=(...args)=>{const p=registerPart(...args);localParts.push(p);return p};
  // Stage local sub-meshes; consolidate by material at the end of the build so
  // mobile devices do not need to submit a draw call per bolt or spoke.
  const mesh=(p,geometry,material,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{
    let o=new T.Mesh(geometry,material);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);p.g.add(o);return o;
  };
  const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), TAU=Math.PI*2;
  const mat=(color,metalness,roughness,extra={})=>new T.MeshStandardMaterial({color,metalness,roughness,...extra});
  const paint=new T.MeshPhysicalMaterial({color:0x591723,metalness:.52,roughness:.23,clearcoat:1,clearcoatRoughness:.15});
  const polished=mat(0xe0dfd8,.93,.16), satin=mat(0xaeb1af,.73,.39), casting=mat(0x8b9090,.63,.48,{bumpMap:M.cast.bumpMap,bumpScale:.00045});
  const edge=mat(0xc2c6c2,.82,.25), steel=mat(0x656d70,.85,.34), dark=mat(0x212629,.55,.44);
  const black=mat(0x101417,.28,.4), rubber=mat(0x141719,.02,.89,{bumpMap:M.rubber.bumpMap,bumpScale:.00055});
  const ceramic=mat(0xe5dfcf,0,.42);
  const leather=mat(0x191b1d,0,.72,{bumpMap:M.seat.bumpMap,bumpScale:.00035}), seam=mat(0x353639,.02,.65);
  const gold=mat(0xd3a44a,.68,.31), orange=mat(0xb85425,.45,.35), amber=new T.MeshPhysicalMaterial({color:0xe5a323,metalness:.15,roughness:.24,clearcoat:.9}), redlens=new T.MeshPhysicalMaterial({color:0xae2019,metalness:.05,roughness:.23,clearcoat:1});
  const glass=new T.MeshPhysicalMaterial({color:0xa5b5b5,metalness:.58,roughness:.13,clearcoat:.9});
  const abs=Math.abs, cl=(v,a,b)=>Math.min(b,Math.max(a,v));
  const outline=(points)=>{let s=new T.Shape();for(let i=0;i<points.length;i++){let a=points[(i+points.length-1)%points.length],b=points[i],c=points[(i+1)%points.length],start=[a[0]+(b[0]-a[0])*.82,a[1]+(b[1]-a[1])*.82],end=[b[0]+(c[0]-b[0])*.18,b[1]+(c[1]-b[1])*.18];i===0?s.moveTo(...start):s.lineTo(...start);s.quadraticCurveTo(...b,...end)}s.closePath();return s;};
  function slab(p,points,depth,bevel,m,x=0,y=0,z=0,rx=0,ry=0,rz=0){
    let g=new T.ExtrudeGeometry(outline(points),{depth:Math.max(.001,depth-2*bevel),bevelEnabled:bevel>0,bevelThickness:bevel,bevelSize:bevel,bevelSegments:3,curveSegments:6,steps:1});g.translate(0,0,-(depth-2*bevel)/2);return mesh(p,g,m,x,y,z,rx,ry,rz);
  }
  const capsule=(w,h)=>[[-w*.5,-h*.3],[-w*.4,-h*.5],[w*.4,-h*.5],[w*.5,-h*.3],[w*.5,h*.3],[w*.4,h*.5],[-w*.4,h*.5],[-w*.5,h*.3]];
  const c=(p,r1,r2,len,m,x=0,y=0,z=0,axis='y',n=40)=>mesh(p,new T.CylinderGeometry(r1,r2,len,n),m,x,y,z,axis==='z'?Math.PI/2:0,0,axis==='x'?-Math.PI/2:0);
  const tor=(p,R,r,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>mesh(p,new T.TorusGeometry(R,r,10,64),m,x,y,z,rx,ry,rz);
  const sphere=(p,rx,ry,rz,m,x=0,y=0,z=0)=>{let o=mesh(p,new T.SphereGeometry(1,30,20),m,x,y,z);o.scale.set(rx,ry,rz);return o};
  function rod(p,a,b,r,m,n=16,r2=r){let A=V(...a),B=V(...b),d=B.clone().sub(A),o=mesh(p,new T.CylinderGeometry(r2,r,d.length(),n),m);o.position.copy(A.clone().add(B).multiplyScalar(.5));o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return o}
  const pipe=(p,pts,r,m,n=40,sides=10)=>mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>V(...a))),n,r,sides,false),m);
  function grid(uCount,vCount,point,flip=false,uv=true){
    let vs=[],us=[],ix=[];for(let i=0;i<=uCount;i++)for(let j=0;j<=vCount;j++){let v=point(i/uCount,j/vCount);vs.push(...v);us.push(i/uCount,j/vCount)}
    for(let i=0;i<uCount;i++)for(let j=0;j<vCount;j++){let a=i*(vCount+1)+j,b=a+vCount+1,d=a+1,e=b+1;flip?ix.push(a,d,b,b,d,e):ix.push(a,b,d,b,e,d)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vs,3));if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(us,2));g.setIndex(ix);g.computeVertexNormals();return g;
  }
  function interp(stations,u){
    let n=stations.length-1,k=Math.min(n-1,Math.floor(u*n)),t=u*n-k;
    let A=stations[Math.max(0,k-1)],B=stations[k],C=stations[k+1],D=stations[Math.min(n,k+2)];
    let q=B.map((v,j)=>.5*((2*v)+(-A[j]+C[j])*t+(2*A[j]-5*v+4*C[j]-D[j])*t*t+(-A[j]+3*v-3*C[j]+D[j])*t*t*t));
    q[0]=B[0]+(C[0]-B[0])*t; // maintain monotonic longitudinal stations
    return q;
  }
  function loftPoint(stations,u,v,power=.82){
    let [x,y,height,width]=interp(stations,u),a=v*TAU;
    let sy=Math.sign(Math.cos(a))*Math.pow(abs(Math.cos(a)),power),sz=Math.sign(Math.sin(a))*Math.pow(abs(Math.sin(a)),power);
    return [x,y+Math.max(height,.0002)*sy,Math.max(width,.0002)*sz];
  }
  function loft(p,stations,m,power=.82){return mesh(p,grid(Math.max(42,stations.length*6),56,(u,v)=>loftPoint(stations,u,v,power),true),m)}
  function ring(p,R,r,h,m,x=0,y=0,z=0,holes=0){let s=new T.Shape();s.absarc(0,0,R,0,TAU,false);let q=new T.Path();q.absarc(0,0,r,0,TAU,true);s.holes.push(q);for(let i=0;i<holes;i++){let a=i*TAU/holes,rad=(R+r)*.49;let slot=new T.Path();slot.absarc(rad*Math.cos(a),rad*Math.sin(a),Math.min((R-r)*.22,.005),0,TAU,true);s.holes.push(slot)}let g=new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:false,curveSegments:60});g.translate(0,0,-h/2);return mesh(p,g,m,x,y,z)}
  function bolt(p,x,y,z,axis='z',r=.006){const out=axis==='Z'?-1:1,ax=axis==='Z'?'z':axis;let xx=x,yy=y,zz=z;if(ax==='z')zz+=out*.0015;if(ax==='y')yy+=.0015;if(ax==='x')xx+=.0015;c(p,r*1.2,r*1.2,.002,edge,xx,yy,zz,ax,20);if(ax==='z')zz+=out*.002;if(ax==='y')yy+=.002;if(ax==='x')xx+=.002;c(p,r,r,.0035,polished,xx,yy,zz,ax,6)}
  function spring(p,a,b,r,wire,turns){let A=V(...a),B=V(...b),d=B.clone().sub(A),l=d.length(),axis=d.normalize(),u=V(0,0,1).cross(axis).normalize(),v=axis.clone().cross(u),pts=[];for(let i=0;i<=turns*20;i++){let t=i/(turns*20),ang=t*turns*TAU,q=A.clone().addScaledVector(axis,l*t).addScaledVector(u,r*Math.cos(ang)).addScaledVector(v,r*Math.sin(ang));pts.push(q.toArray())}pipe(p,pts,wire,polished,turns*22,10)}
  function decal(text,w=512,h=160,color='#d8a94e',font='bold 98px Arial'){
    if(typeof document==='undefined')return null;
    let canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;let g=canvas.getContext('2d');g.clearRect(0,0,w,h);g.font=font;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=3;g.strokeStyle='#33240e';g.strokeText(text,w/2,h/2);g.fillStyle=color;g.fillText(text,w/2,h/2);let tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return new T.MeshStandardMaterial({map:tex,transparent:true,side:T.DoubleSide,alphaTest:.08,depthWrite:false,roughness:.5,metalness:.08,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  }
  function wheel(sys,x,y,outer,bead,width) {
    let p=part(sys,sys+'Wheel',sys==='front'?'Front wheel & tire':'Rear wheel & tire','Wire-spoke wheel with formed rim, laced hub, nipples, curved tire carcass and directional tread. Rim size and profile width are nominal, visual geometry is illustrative.',[x,y,0],[sys==='front'?.26:-.25,-.14,0]);
    // Carcass cross-section closed smoothly at bead radius. Raised shoulders and shallow
    // directional grooves are formed in the actual geometry rather than black box treads.
    const tireG=grid(288,44,(u,v)=>{let a=u*TAU,b=v*TAU,cos=Math.cos(b),sin=Math.sin(b);let radius=(outer+bead)/2+(outer-bead)/2*cos;let z=width*.49*Math.sign(sin)*Math.pow(abs(sin),.82);
      const shoulder=cl((cos+.07)/.65,0,1),s=z/(width*.5);const f=(u*53+(abs(s)*.72+Math.sin(s*10)*.11))%1;let zig=cl((.092-Math.min(f,1-f))/.07,0,1);let center=cl((.075-abs(s+.09*Math.sin(a*53)))/.04,0,1);radius-=shoulder*(.0023*zig+.0012*center);
      return [radius*Math.cos(a),radius*Math.sin(a),z];
    });
    mesh(p,tireG,rubber);
    for(let side of [-1,1]){
      tor(p,bead+.004,.0048,polished,0,0,side*width*.29);tor(p,bead-.004,.0028,edge,0,0,side*width*.31);
      // Sidewall molding rings sit on the surface, not proud of the tire.
      tor(p,bead+.024,.0009,seam,0,0,side*width*.455);
      tor(p,outer-.022,.0007,seam,0,0,side*width*.35);
    }
    c(p,bead-.007,bead-.007,.045,polished,0,0,0,'z',72); // material only on rim band below
    // Remove disc face of the central rim: use a continuous open U-section annulus instead of solid cylinder.
    let last=p.g.children[p.g.children.length-1]; if(last&&last.geometry){last.geometry.dispose();last.geometry=new T.CylinderGeometry(bead-.006,bead-.006,.047,72,1,true)}
    let hub=sys==='front'?.057:.092;
    c(p,hub*.72,hub*.72,.12,casting,0,0,0,'z');for(let side of [-1,1]){c(p,hub,hub,.015,satin,0,0,side*.053,'z');c(p,hub*.85,hub*.85,.004,edge,0,0,side*.062,'z');c(p,.018,.018,.015,polished,0,0,side*.072,'z')}
    for(let i=0;i<40;i++){let angle=i*TAU/40,side=(i%2?1:-1),b=angle+side*(i%4<2?.42:-.42),R=bead-.007,A=[hub*.87*Math.cos(b),hub*.87*Math.sin(b),side*.051],B=[R*Math.cos(angle),R*Math.sin(angle),side*.010];rod(p,A,B,.0016,edge,7);rod(p,B,[R*.968*Math.cos(angle),R*.968*Math.sin(angle),side*.012],.0028,polished,9)}
    c(p,.012,.012,.23,polished,0,0,0,'z',16);for(let z of [-.12,.12])c(p,.021,.021,.011,edge,0,0,z,'z',6);
    return p;
  }
  wheel('front',.76,.326,.326,.2413,.090);wheel('rear',-.76,.324,.324,.2159,.1143);
  let p=part('front','disc','Front brake disc & caliper','Single front disc and floating caliper exterior. Disc dimensions and mount hardware are illustrative, not specifications.',[.76,.326,.086],[.05,0,.20]);
  ring(p,.137,.073,.0065,steel,0,0,0,20);ring(p,.086,.025,.0085,satin,0,0,0,0);
  for(let i=0;i<6;i++){let a=i*TAU/6;bolt(p,Math.cos(a)*.061,Math.sin(a)*.061,.006,'z',.005)}
  slab(p,[[-.047,-.041],[.02,-.039],[.039,-.013],[.022,.043],[-.030,.043],[-.056,.012]],.042,.004,dark,-.102,.078,.014);sphere(p,.026,.028,.014,casting,-.092,.082,.04);bolt(p,-.113,.107,.041,'z',.007);bolt(p,-.118,.054,.041,'z',.006);pipe(p,[[-.1,.11,.012],[-.113,.16,.012],[-.14,.21,.012]],.0035,rubber,16);
  p=part('front','fork','Telescopic front suspension','Air-assist telescopic fork, sliders, stanchions, and upper/lower triple clamps; inner damping components omitted.',[.76,.326,0],[.22,.12,0]);
  for(let z of [-.092,.092]){
    let A=[0,0,z],B=[-.148,.345,z],C=[-.273,.667,z];rod(p,A,B,.027,casting,36,.024);rod(p,[-.015,.033,z],[-.137,.318,z],.029,satin,36,.0235);rod(p,B,C,.0178,polished,42);rod(p,[-.137,.318,z],[-.151,.353,z],.026,rubber,28,.025);
    sphere(p,.036,.045,.032,casting,-.006,.022,z);c(p,.019,.019,.014,polished,0,.002,z+(z>0?.034:-.034),'z',6);
    rod(p,[-.21,.50,z],[-.226,.537,z],.029,black);rod(p,[-.262,.64,z],C,.023,edge);
  }
  for(let [x,y] of [[-.225,.535],[-.274,.667]]){slab(p,capsule(.10,.21),.025,.006,casting,x,y,0,-Math.PI/2,0,0);for(let z of [-.092,.092])c(p,.027,.027,.011,edge,x,y+.015,z)}
  rod(p,[-.23,.53,0],[-.28,.68,0],.035,black);
  function fender(p,R,w,a0,a1,rise=.012){
    mesh(p,grid(65,20,(u,v)=>{let a=a0+(a1-a0)*u,t=2*v-1;let rr=R+rise*(1-t*t);let z=w*.5*t*(.9+.1*Math.sin(u*Math.PI));return [rr*Math.cos(a),rr*Math.sin(a),z]}),new T.MeshStandardMaterial({color:0xe1e1dc,metalness:.94,roughness:.18,side:T.DoubleSide}));
    for(let side of [-1,1]){let pts=[];for(let i=0;i<=48;i++){let u=i/48,a=a0+(a1-a0)*u;pts.push([R*Math.cos(a),R*Math.sin(a),side*w*.5*(.9+.1*Math.sin(u*Math.PI))])}pipe(p,pts,.0023,polished,56)}
  }
  p=part('front','fenderFront','Chrome front fender','Formed steel mudguard with rolled edges and support stays.',[.76,.326,0],[.15,.23,0]);fender(p,.34,.112,.18,2.93,.012);for(let z of [-.061,.061]){rod(p,[-.018,.055,z],[-.258,.225,z],.004,steel,12);rod(p,[-.018,.055,z],[.23,.25,z],.0037,polished,12);bolt(p,-.258,.225,z,'z',.004)}
  p=part('rear','swingarm','Rear swingarm','Tubular rear swingarm and axle adjuster; not dimensionally verified.',[-.29,.355,0],[-.08,-.10,0]);
  for(let z of [-.094,.094]){rod(p,[0,0,z],[-.47,-.03,z],.025,black,24,.021);slab(p,capsule(.105,.052),.022,.005,black,-.426,-.027,z);bolt(p,-.47,-.031,z+(z>0?.02:-.02),z>0?'z':'Z',.012)}
  rod(p,[0,0,-.124],[0,0,.124],.033,black);
  for(let side of [-1,1]) {
    p=part('rear','shock'+side,side===1?'Left rear shock':'Right rear shock','Twin preload-adjustable chrome shock and spring. Compression and attachment geometry are illustrative.',[-.656,.34,.133*side],[-.12,.07,.17*side]);
    let a=[0,0,0],b=[.125,.405,0];rod(p,a,[.045,.145,0],.027,casting,28);rod(p,[.025,.08,0],b,.014,polished);rod(p,[.07,.23,0],[.118,.382,0],.025,polished,32);rod(p,[.01,.04,0],[.028,.091,0],.033,edge);spring(p,[.018,.06,0],[.109,.35,0],.033,.0055,10);
    for(let [x,y] of [[0,0],[.125,.405]]){c(p,.020,.020,.025,satin,x,y,0,'z');c(p,.008,.008,.03,steel,x,y,0,'z');bolt(p,x,y,side*.014,side>0?'z':'Z',.008)}
  }
  p=part('rear','drum','Rear drum brake','Rear drum housing with brake arm and axle. Brake shoe geometry not represented.',[-.76,.324,-.077],[0,0,-.20]);c(p,.096,.096,.021,satin,0,0,0,'z');c(p,.089,.089,.006,edge,0,0,-.015,'z');c(p,.036,.036,.016,casting,0,0,-.022,'z');for(let i=0;i<9;i++){let a=i*TAU/9;rod(p,[.043*Math.cos(a),.043*Math.sin(a),-.025],[.08*Math.cos(a),.08*Math.sin(a),-.015],.0026,casting)}rod(p,[.040,0,-.033],[.078,.073,-.035],.006,steel);bolt(p,.078,.073,-.035,'Z',.006);rod(p,[.075,.068,-.032],[.42,.06,-.026],.0038,steel);
  p=part('frame','frame','Double-cradle steel frame','Tubed front downrails, rear subframe, gussets and center/side stands. Welds, clearances, frame strength and dimensions are not verified.',[0,0,0],[0,.10,-.20]);
  for(let z of [-.122,.122]) {
    pipe(p,[[.478,.953,0],[.415,.86,z*.5],[.372,.69,z],[.329,.40,z],[.27,.235,z],[.08,.179,z],[-.24,.185,z],[-.34,.27,z],[-.37,.46,z],[-.325,.72,z],[-.22,.80,z]],.016,black,60,12);
    pipe(p,[[.47,.95,0],[.28,.879,z*.70],[.02,.81,z*.9],[-.24,.785,z],[-.51,.745,z],[-.86,.752,z]],.016,black,48);
    pipe(p,[[-.34,.34,z],[-.445,.52,z],[-.58,.708,z],[-.83,.745,z]],.015,black,35);
    slab(p,[[-.06,-.08],[.06,-.08],[.06,.06],[0,.09],[-.06,.015]],.010,.002,black,.35,.75,z*.70);
  }
  for(let x of [-.325,.25])rod(p,[x,.26,-.126],[x,.26,.126],.018,black);
  rod(p,[-.28,.40,-.144],[-.28,.40,.144],.024,steel);c(p,.036,.036,.13,black,.447,.89,0,'y');
  for(let side of [-1,1]){pipe(p,[[-.27,.23,.10*side],[-.29,.11,.14*side],[-.31,.064,.17*side]],.009,black,24);rod(p,[-.31,.064,.14*side],[-.30,.064,.20*side],.010,black);rod(p,[-.23,.34,.13*side],[-.23,.34,.23*side],.012,steel);for(let j=0;j<8;j++)c(p,.013,.013,.009,rubber,-.23,.34,side*(.15+j*.010),'z',16)}
  p=part('frame','seat','Stepped two-up seat','Sculpted two-level vinyl saddle with stitched cover, edge piping and chrome trim.',[-.52,.751,0],[-.10,.18,0]);
  const saddle=[[-.386,.030,.003,.020],[-.355,.058,.033,.098],[-.30,.065,.046,.130],[-.22,.069,.049,.141],[-.12,.061,.046,.142],[-.055,.048,.035,.134],[.02,.029,.021,.127],[.11,.028,.022,.119],[.20,.029,.021,.107],[.268,.034,.021,.075],[.295,.032,.002,.014]];
  loft(p,saddle,leather,.65);
  for(let side of [-1,1]){let pts=[];for(let i=0;i<=50;i++)pts.push(loftPoint(saddle,i/50,side===1?.315:.685,.65));pipe(p,pts,.0024,seam,52,8);for(let q of pts)q[1]-=.008;pipe(p,pts,.0028,polished,52,8)}
  for(let j=2;j<17;j++){let u=.06+j*.052,pts=[];for(let i=0;i<=18;i++){let v=(.79+i*.024)%1,pt=loftPoint(saddle,u,v,.65);pt[1]+=.001;pts.push(pt)}pipe(p,pts,.0011,seam,22,6)}
  for(let side of [-1,1])pipe(p,[[-.22,.004,side*.145],[-.22,.045,side*.141],[-.22,.105,0],[-.22,.045,-side*.141]],.003,leather,24);
  p=part('frame','sidepanel','Side covers & badges','Maroon molded side panels with gold/orange graphics and model-name marking; outline estimated.',[-.37,.585,0],[-.12,0,.22]);
  for(let side of [-1,1]){
    const pts=[[-.167,.085],[-.085,.11],[.137,.11],[.158,.073],[.080,-.092],[-.040,-.112],[-.135,-.058]];
    slab(p,pts,.035,.009,paint,0,0,side*.145);
    let q=pts.map(([x,y])=>[x*.88,y*.82,side*.166]);q.push(q[0]);pipe(p,q,.0019,gold,45,6);
    let q2=pts.map(([x,y])=>[x*.82,y*.72,side*.167]);q2.push(q2[0]);pipe(p,q2,.0012,orange,45,6);
    let d=decal('CB750K',512,128,'#e0b45c','bold italic 100px Arial');if(d)mesh(p,new T.PlaneGeometry(.128,.032),d,-.005,.024,side*.166,0,side===1?0:Math.PI);
    bolt(p,-.126,.016,side*.167,side===1?'z':'Z',.0035);
  }
  p=part('frame','rearFender','Rear fender, grab rail & rear lamp','Rolled chrome rear mudguard, chrome grab rail and tail/turn signals; decorative light details are approximate.',[-.76,.324,0],[-.27,.20,0]);fender(p,.342,.139,.88,3.03,.013);for(let side of [-1,1])pipe(p,[[.19,.407,side*.15],[.05,.471,side*.153],[-.12,.48,side*.145],[-.18,.45,side*.08],[-.19,.44,0]],.010,polished,38);
  slab(p,capsule(.152,.069),.066,.005,dark,-.264,.397,0,0,Math.PI/2);slab(p,capsule(.145,.056),.015,.004,redlens,-.302,.409,0,0,Math.PI/2);for(let j=-5;j<=5;j++)rod(p,[-.312,.39,j*.010],[-.312,.427,j*.010],.0009,redlens);
  slab(p,capsule(.16,.09),.004,.004,dark,-.313,.304,0,0,Math.PI/2);slab(p,capsule(.148,.078),.003,.003,steel,-.317,.303,0,0,Math.PI/2);
  for(let side of [-1,1]){rod(p,[-.231,.38,0],[-.231,.38,.171*side],.0065,polished);c(p,.031,.031,.047,polished,-.251,.38,side*.171,'x');c(p,.029,.029,.009,amber,-.277,.38,side*.171,'x')}
  p=part('fuel','tank','Fuel tank','Reference-sculpted Candy Muse Red tank with two-tone perimeter pinstriping, Honda-style name marking and locking cap. Nominal 20 L, internal geometry not modeled.',[.095,.829,0],[0,.29,0]);
  const tank=[[-.332,-.015,.004,.013],[-.309,.001,.042,.064],[-.268,.026,.068,.104],[-.217,.048,.083,.139],[-.135,.056,.096,.161],[-.035,.056,.103,.166],[.070,.050,.107,.161],[.155,.037,.102,.145],[.225,.018,.085,.115],[.277,-.001,.062,.071],[.301,-.023,.029,.038],[.311,-.029,.004,.010]];
  loft(p,tank,paint,.82);
  for(let side of [-1,1]){
    const ringpt=(u,v)=>{let q=loftPoint(tank,u,side>0?v:1-v,.82);q[2]+=side*.0024;return q};
    // Thin pinstripes are continuous on the actual surface, wrapping the lower perimeter.
    for(let [adjust,metal,rad] of [[0,gold,.0018],[.016,orange,.0014]]){
      let pts=[];for(let i=0;i<=75;i++){let t=i/75,u=.09+t*.83,v=.30+adjust-.073*Math.sin(t*Math.PI);pts.push(ringpt(u,v))}
      for(let i=0;i<=70;i++){let t=i/70,u=.92-t*.83,v=.215-adjust-.071*Math.sin(t*Math.PI);pts.push(ringpt(u,v))}pts.push(pts[0]);pipe(p,pts,rad,metal,132,7);
    }
    const label=decal('HONDA',512,140,'#e1c17c','bold 122px Georgia');
    if(label){let g=grid(28,12,(u,v)=>ringpt(side>0?.46+u*.34:.80-u*.34,.165+(1-v)*.09),side<0);mesh(p,g,label)}
  }
  c(p,.033,.038,.008,polished,.024,.156,0);c(p,.022,.028,.004,dark,.024,.161,0);slab(p,capsule(.049,.018),.004,.002,polished,.024,.165,0,-Math.PI/2);bolt(p,.025,.171,0,'y',.006);
  p=part('frame','bars','Handlebar, instruments, headlight & mirrors','Chrome handlebars, twin gauges and lock, controls, round headlight, front signals and mirrors. Wiring and hydraulic routing are suggestive.',[.486,1.008,0],[.12,.23,0]);
  for(let side of [-1,1]){
    const pts=[[0,0,0],[-.011,.021,side*.105],[-.032,.074,side*.212],[-.075,.095,side*.295],[-.147,.081,side*.392],[-.176,.076,side*.431]];pipe(p,pts,.0108,polished,42);
    rod(p,pts[4],pts[5],.016,rubber,18);let A=V(...pts[3]),B=V(...pts[5]);for(let i=0;i<11;i++){let t=.28+i*.055,q=A.clone().lerp(B,t);sphere(p,.016,.016,.012,rubber,q.x,q.y,q.z)}
    slab(p,capsule(.052,.044),.041,.004,black,-.122,.08,side*.334);
    // Curved lever blade and adjuster.
    pipe(p,[[-.10,.071,side*.325],[-.075,.067,side*.367],[-.087,.066,side*.422],[-.108,.064,side*.441]],.0045,polished,22);sphere(p,.0065,.0065,.0065,polished,-.108,.064,side*.441);
    pipe(p,[[-.10,.11,side*.32],[-.08,.182,side*.385],[-.07,.235,side*.41]],.005,polished,20);
    sphere(p,.012,.041,.061,polished,-.068,.242,side*.412);sphere(p,.009,.034,.053,glass,-.079,.242,side*.412);
    pipe(p,[[-.11,.06,side*.33],[-.045,.028,side*.20],[.02,-.10,side*.115],[-.10,-.21,side*.105]],.0031,rubber,34);
    // Gauges lean toward the rider.
    let g=c(p,.045,.043,.065,dark,-.022,.011,side*.054,'y');g.rotation.z=-.19;c(p,.046,.046,.009,polished,-.028,.043,side*.054);
    c(p,.039,.039,.005,black,-.029,.048,side*.054);
    for(let i=0;i<20;i++){let a=(-.74+i/19*1.48)*Math.PI,xx=-.029+.033*Math.cos(a),zz=side*.054+.033*Math.sin(a);rod(p,[xx,.051,zz],[-.029+.028*Math.cos(a),.051,side*.054+.028*Math.sin(a)],i%5===0?.0012:.0007,edge,6)}
    rod(p,[-.029,.052,side*.054],[-.011,.053,side*.054-.025],.0009,redlens,6);
    rod(p,[.11,-.105,0],[.11,-.105,.176*side],.007,polished);c(p,.029,.033,.045,polished,.113,-.104,side*.176,'x');c(p,.030,.030,.009,amber,.141,-.104,side*.176,'x');
  }
  // Rounded headlamp shell and fluted lens.
  sphere(p,.080,.090,.090,polished,.071,-.108,0);
  c(p,.091,.084,.027,polished,.123,-.108,0,'x');c(p,.077,.077,.007,glass,.141,-.108,0,'x');
  for(let k=-6;k<=6;k++){let z=k*.011,y=Math.sqrt(Math.max(0,.072*.072-z*z));rod(p,[.146,-.108-y,z],[.146,-.108+y,z],.0007,edge,6)}
  slab(p,capsule(.07,.035),.035,.005,black,-.045,-.018,0,Math.PI/2);
  p=part('engine','case','Crankcase & oil sump','Reference-cast crankcase with irregular casing sections, oil pan, seams, ribs and fasteners; crankshaft and gearbox separately modeled where available.',[.01,.355,0],[0,-.18,0]);
  const caseShape=[[-.230,-.044],[-.214,.064],[-.115,.117],[.045,.115],[.132,.086],[.167,.023],[.159,-.044],[.107,-.092],[-.05,-.12],[-.175,-.097]];
  slab(p,caseShape,.425,.018,casting);slab(p,caseShape.map(([x,y])=>[x*.99,y*.98]),.433,.006,satin,0,-.013,0);
  const sump=[[-.181,.029],[.15,.029],[.122,-.052],[-.149,-.052],[-.18,-.016]];
  slab(p,sump,.335,.009,casting,0,-.125,0);for(let z of [-.15,-.12,-.09,-.06,-.03,0,.03,.06,.09,.12,.15])rod(p,[-.138,-.176,z],[.108,-.176,z],.004,dark,10);
  const ignition=[[-.102,-.071],[-.128,.012],[-.093,.081],[-.024,.102],[.046,.079],[.083,.026],[.064,-.051],[.009,-.085]];
  slab(p,ignition,.046,.009,satin,.082,-.002,-.224);sphere(p,.072,.068,.018,edge,.082,-.001,-.25);tor(p,.057,.003,casting,.082,-.001,-.268);
  for(let i=0;i<7;i++){let a=i*TAU/7;bolt(p,.064+.078*Math.cos(a),.002+.074*Math.sin(a),-.252,'Z',.0055)}
  for(let side of [-1,1]){
    for(let k=0;k<6;k++){rod(p,[-.186+k*.052,.083,side*.216],[-.16+k*.052,.017,side*.224],.0034,casting,10);bolt(p,-.184+k*.06,-.063,side*.221,side>0?'z':'Z',.005)}
    for(let k=0;k<4;k++)rod(p,[-.18+k*.066,-.055,side*.219],[-.16+k*.067,-.10,side*.207],.0052,casting,12);
  }
  // Continuous finned block: each aluminum fin is a rounded, scalloped casting,
  // with valleys between the four cylinder barrels instead of independent boxes.
  const fourFins=(halfD,halfW)=>{let q=[];for(let i=0;i<=20;i++){let z=-halfW+2*halfW*i/20;let s=cl(abs(z)/halfW,0,1),scallop=.004*Math.cos((z/.105+.5)*TAU);q.push([halfD*(1-.12*s*s)-scallop,z])}for(let i=20;i>=0;i--){let z=-halfW+2*halfW*i/20,s=abs(z)/halfW,scallop=.004*Math.cos((z/.105+.5)*TAU);q.push([-halfD*(1-.10*s*s)+scallop,z])}return q};
  p=part('engine','block','Cylinder barrels & cooling fins','Four joined air-cooled cylinder barrels and continuous scalloped cooling fins. Nominal 62 mm bore; fin and casting layout are reconstructed.',[.055,.523,0],[0,.13,0]);
  for(let z of [-.1575,-.0525,.0525,.1575])c(p,.043,.045,.148,casting,0,0,z,'y');
  for(let i=0;i<12;i++){let y=-.064+i*.0118,t=i/11,dep=.082+.019*Math.sin(t*Math.PI*.8),w=.204+.010*Math.sin(t*Math.PI);slab(p,fourFins(dep,w),.006,.0009,edge,0,y,0,Math.PI/2)}
  for(let side of [-1,1])for(let i=0;i<4;i++){let z=(i-1.5)*.105;rod(p,[side*.051,-.073,z-.025],[side*.065,.073,z-.025],.006,casting)}
  p=part('engine','head','Cylinder head','DOHC four-valve head exterior with cylinders, continuous fins and individual intake/exhaust flange fittings. Port geometry is illustrative.',[.055,.649,0],[0,.20,0]);
  slab(p,fourFins(.096,.219),.074,.007,casting,0,0,0,Math.PI/2);
  for(let i=0;i<7;i++)slab(p,fourFins(.109+.006*Math.sin(i*Math.PI/6),.229),.005,.0010,satin,0,-.034+i*.012,0,Math.PI/2);
  for(let z of [-.1575,-.0525,.0525,.1575]){c(p,.030,.030,.026,satin,.111,-.036,z,'x');c(p,.024,.023,.024,casting,-.109,-.023,z,'x');for(let k of [-1,1]){bolt(p,.128,-.036+Math.max(k,0)*.004,z+k*.025,'x',.0045)}}
  p=part('engine','cams','Camshafts & valve train','A representative pair of camshafts and sixteen valve stems underneath the cover. Exact lift, timing, machining and train layout are not specified.',[.055,.712,0],[0,.33,0]);
  for(let x of [-.06,.06]){c(p,.0095,.0095,.435,steel,x,0,0,'z');for(let z of [-.182,-.132,-.078,-.027,.027,.078,.132,.182]){let o=sphere(p,.017,.023,.011,polished,x,.005,z);o.rotation.z=z*10;rod(p,[x,-.014,z],[x,-.065,z],.0035,steel,12);c(p,.013,.013,.003,edge,x,-.02,z)}}
  p=part('engine','gasket','Valve-cover seal','Representative gasket perimeter between cylinder head and cam cover. Confirm the actual seal and sealant positions in factory documentation.',[.055,.734,0],[0,.44,0]);
  for(let x of [-.116,.116])rod(p,[x,0,-.20],[x,0,.20],.003,M.gasket,10);
  for(let z of [-.217,.217])rod(p,[-.099,0,z],[.099,0,z],.003,M.gasket,10);
  for(let x of [-1,1])for(let z of [-1,1]){let pts=[];for(let j=0;j<=12;j++){let a=j/12*Math.PI/2;pts.push([x*(.099+.017*Math.cos(a)),0,z*(.20+.017*Math.sin(a))])}pipe(p,pts,.003,M.gasket,14,8)}
  p=part('engine','cover','Valve / camshaft cover','Double-overhead-cam aluminum cover with sculpted shoulders, long twin lobes and camshaft end caps.',[.055,.752,0],[0,.54,0]);
  slab(p,capsule(.244,.462),.030,.005,casting,0,-.009,0,Math.PI/2);for(let x of [-.06,.06]){
    slab(p,capsule(.121,.438),.050,.013,satin,x,.013,0,Math.PI/2);let dome=sphere(p,.057,.032,.236,satin,x,.025,0);
    for(let side of [-1,1]){c(p,.040,.040,.012,edge,x,.012,side*.231,'z');c(p,.033,.033,.006,casting,x,.012,side*.239,'z');}
  }
  for(let x of [-.027,0,.027])rod(p,[x,.016,-.20],[x,.016,.20],.0022,edge,10);
  for(let side of [-1,1]){let d=decal('DOHC',256,115,'#26282a','bold 68px Arial');if(d)mesh(p,new T.PlaneGeometry(.064,.024),d,0,.009,side*.242,0,side===1?0:Math.PI)}
  p=part('engine','coverbolts','Cam-cover fasteners','Eight visual fasteners. Do not infer actual count, size, position or torque from this geometry.',[.055,.786,0],[0,.65,0]);for(let x of [-.083,.083])for(let z of [-.183,-.061,.061,.183])bolt(p,x,0,z,'y',.0068);
  p=part('engine','plugs','Spark plugs & ignition leads','Four angled plug insulators, caps and ignition-lead routes; exact installation and firing order not represented.',[.055,.687,0],[.20,.25,0]);
  for(let z of [-.1575,-.0525,.0525,.1575]){rod(p,[.09,-.008,z],[.128,.016,z],.0063,edge,12);rod(p,[.113,.007,z],[.144,.031,z],.006,ceramic,14);for(let i=0;i<4;i++)sphere(p,.008,.008,.007,ceramic,.126+i*.004,.018+i*.003,z);pipe(p,[[.145,.032,z],[.151,.055,z],[.105,.105,z],[-.010,.136,z*.75],[-.19,.106,z*.70]],.006,rubber,38)}
  p=part('fuel','carbs','Four Keihin-style CV carburetors','Reference carburetor rack with four cast bodies, float bowls, vacuum caps, intake rubbers and throttle linkage. Internal parts and clearances not modeled.',[-.163,.566,0],[-.28,.11,0]);
  for(let z of [-.1575,-.0525,.0525,.1575]){
    c(p,.036,.039,.073,casting,0,0,z,'x');c(p,.030,.032,.042,rubber,.058,0,z,'x');c(p,.029,.034,.040,rubber,-.066,0,z,'x');for(let x of [-.052,.057])c(p,.033,.033,.003,edge,x,0,z,'x');
    c(p,.037,.033,.025,satin,0,.043,z);sphere(p,.038,.013,.038,polished,0,.056,z);slab(p,capsule(.072,.067),.043,.005,casting,0,-.040,z,Math.PI/2);slab(p,capsule(.060,.056),.017,.005,satin,0,-.067,z,Math.PI/2);bolt(p,.001,-.078,z,'y',.004);
    for(let x of [-.028,.028])bolt(p,x,-.039,z+.032,'z',.0035);
    rod(p,[-.012,.007,z+.036],[.017,.013,z+.054],.004,steel);c(p,.013,.013,.005,steel,.021,.015,z+.057,'z');
  }
  rod(p,[0,.022,-.213],[0,.022,.213],.0041,steel);rod(p,[.015,-.021,-.214],[.015,-.021,.214],.0034,edge);
  pipe(p,[[-.011,.045,-.18],[-.02,.077,-.10],[-.02,.092,.10],[-.011,.045,.18]],.0038,black,32);
  slab(p,[[-.13,.045],[-.02,.075],[.04,.029],[.04,-.07],[-.13,-.07]],.270,.009,black,-.12,.013,0);for(let z of [-.12,.12])bolt(p,-.15,.02,z,'z',.005);
  for(let i=0;i<4;i++){
    let z=(i-1.5)*.105,side=z>0?1:-1,outer=i===0||i===3,zz=side*(outer?.175:.208),low=outer?.205:.255;
    p=part('exhaust','pipe'+i,'Exhaust '+(i+1)+' / silencer','Separate chromed header bends and long tapered silencer, four-into-four stock layout reference. Routing and dimensions are visually estimated.',[.183,.611,z],[.19,-.15,side*(.13+i*.035)]);
    pipe(p,[[0,0,0],[.092,-.064,0],[.108,-.195,0],[.071,-.32,zz-z],[-.10,low-.611,zz-z],[-.38,low-.611,zz-z],[-.58,low-.605,zz-z]],.0185,polished,72,16);
    // Drawn tube transitions to a larger center section and a conically tapered outlet.
    const muff=[[-1.216,low-.55,.002,.002],[-1.213,low-.55,.021,.021],[-1.20,low-.55,.026,.026],[-1.16,low-.553,.030,.030],[-1.03,low-.565,.034,.034],[-.85,low-.580,.036,.036],[-.69,low-.595,.035,.035],[-.61,low-.602,.029,.029],[-.55,low-.606,.020,.020],[-.54,low-.606,.017,.017]];
    let o=loft(p,muff,polished,1);o.position.z=zz-z;c(p,.016,.016,.004,black,-1.22,low-.55,zz-z,'x');c(p,.023,.026,.004,edge,-1.216,low-.55,zz-z,'x');
    c(p,.028,.028,.011,edge,.0,0,0,'x');for(let dz of [-.029,.029])bolt(p,.002,0,dz,'x',.004);
  }
  p=part('electric','motor','Electric starter motor','Cast motor endbells, cylindrical starter motor and terminal boot. Actual electrical connections must be checked against the manual.',[-.123,.409,0],[.04,.12,-.34]);
  c(p,.037,.037,.191,black,0,0,0,'z');for(let z of [-.104,.104]){c(p,.043,.039,.030,casting,0,0,z,'z');c(p,.040,.040,.004,edge,0,0,z+Math.sign(z)*.017,'z');for(let y of [-.027,.027])bolt(p,0,y,z+Math.sign(z)*.02,z>0?'z':'Z',.004)}
  c(p,.014,.014,.051,steel,0,0,-.133,'z');c(p,.009,.009,.014,polished,0,0,-.163,'z');pipe(p,[[0,.037,.061],[0,.06,.061],[-.04,.10,.03],[-.12,.16,.02]],.004,rubber,20);
  p=part('electric','battery','Battery & tray','Battery outer case, tray, terminal and hold-down strap; wire layout is illustrative.',[-.365,.575,0],[-.18,.25,0]);slab(p,capsule(.18,.138),.116,.005,black);slab(p,capsule(.184,.032),.12,.003,dark,0,.071,0);for(let z of [-.038,.038]){c(p,.008,.008,.010,edge,.05,.088,z);bolt(p,.05,.094,z,'y',.004)}rod(p,[-.09,.084,0],[.09,.084,0],.008,rubber);
  p=part('drive','clutch','Clutch-side exterior housing','Large irregular aluminum side cover and mounting fasteners. Actual clutch pack and internal dimensions are not represented.',[-.056,.375,.235],[0,0,.29]);
  const clutchOutline=[[-.12,-.04],[-.095,-.088],[-.036,-.115],[.055,-.111],[.105,-.06],[.121,.02],[.096,.082],[.035,.118],[-.052,.104],[-.115,.061],[-.137,.016]];
  slab(p,clutchOutline,.052,.010,satin);sphere(p,.11,.108,.025,edge,.0,0,.035);tor(p,.091,.003,satin,0,0,.051);for(let i=0;i<10;i++){let a=i*TAU/10;bolt(p,.112*Math.cos(a),.102*Math.sin(a),.028,'z',.0058)}
  p=part('drive','chain','Drive chain & sprockets','Visually reconstructed chain loop, linked plates and sprockets. Tooth counts and chain adjustment are not specifications.',[-.45,.324,-.112],[0,-.02,-.22]);
  ring(p,.103,.034,.008,steel,-.31,0,0,8);ring(p,.049,.015,.009,steel,.23,.051,0,5);
  const chainCurve=new T.CatmullRomCurve3([V(-.31,.104,0),V(.23,.100,0),V(.277,.051,0),V(.23,.002,0),V(-.31,-.104,0),V(-.414,.0,0)],true);
  mesh(p,new T.TubeGeometry(chainCurve,126,.0065,10,true),dark);
  for(let i=0;i<92;i++){let u=i/92,q=chainCurve.getPointAt(u),t=chainCurve.getTangentAt(u),o=slab(p,capsule(.015,.0075),.004,.001,steel,q.x,q.y,.008);o.rotation.z=Math.atan2(t.y,t.x);c(p,.0025,.0025,.003,edge,q.x,q.y,.013,'z',8)}
  // Gear lever, rear brake pedal and rider/passenger footrests.
  for(let side of [-1,1]){p=part('drive','controls'+side,side===1?'Foot brake & footrest':'Gear lever & footrest','External foot control and rubber-covered footpeg; operating position is illustrative.',[-.23,.325,side*.18],[-.05,-.06,.15*side]);rod(p,[0,0,0],[0,0,side*.12],.013,rubber,20);for(let i=0;i<7;i++)c(p,.014,.014,.004,seam,0,0,side*(.025+i*.012),'z',14);pipe(p,[[0,0,0],[-.008,-.035,side*.02],[.14,-.045,side*.043],[.155,-.04,side*.065]],.006,polished,25);rod(p,[.15,-.041,side*.055],[.15,-.041,side*.095],.011,rubber,16)}
  // Consolidate local meshes by material within each selectable part only.
  // Preserve normal and UV transforms, indexing, all material boundaries, and
  // the existing part-group pivot used by the explosion slider.
  function combine(objects){
    let count=0,indexCount=0;
    for(let o of objects){let g=o.geometry,n=g.attributes.position.count;count+=n;indexCount+=g.index?g.index.count:n}
    let pos=new Float32Array(count*3),normal=new Float32Array(count*3),uvs=new Float32Array(count*2),indices=count>65535?new Uint32Array(indexCount):new Uint16Array(indexCount);
    let v0=0,i0=0;const vec=new T.Vector3(),nrm=new T.Vector3(),normMatrix=new T.Matrix3();
    for(let o of objects){
      const g=o.geometry,a=g.attributes.position,b=g.attributes.normal,c=g.attributes.uv;const n=a.count;
      o.updateMatrix();normMatrix.getNormalMatrix(o.matrix);
      for(let i=0;i<n;i++){
        vec.fromBufferAttribute(a,i).applyMatrix4(o.matrix);vec.toArray(pos,(v0+i)*3);
        if(b){nrm.fromBufferAttribute(b,i).applyMatrix3(normMatrix).normalize();nrm.toArray(normal,(v0+i)*3)}
        if(c){uvs[(v0+i)*2]=c.getX(i);uvs[(v0+i)*2+1]=c.getY(i)}
      }
      const num=g.index?g.index.count:n;for(let i=0;i<num;i++)indices[i0+i]=v0+(g.index?g.index.getX(i):i);
      v0+=n;i0+=num;
    }
    let result=new T.BufferGeometry();result.setAttribute('position',new T.BufferAttribute(pos,3));result.setAttribute('normal',new T.BufferAttribute(normal,3));result.setAttribute('uv',new T.BufferAttribute(uvs,2));result.setIndex(new T.BufferAttribute(indices,1));result.computeBoundingBox();result.computeBoundingSphere();return result;
  }
  for(let partEntry of localParts){
    const groups=new Map(),children=[...partEntry.g.children];for(let o of children){if(!groups.has(o.material))groups.set(o.material,[]);groups.get(o.material).push(o)}
    for(let [material,objects] of groups){let geo=combine(objects);registerMesh(partEntry,geo,material);for(let o of objects){partEntry.g.remove(o);o.geometry.dispose()}}
  }
  // All final meshes are registered through the application's pickable helper;
  // no third-party models or photographs are incorporated.
}

