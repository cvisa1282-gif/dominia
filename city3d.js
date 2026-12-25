"use strict";

let cityAngle=Math.PI/4;
let cityZoom=1;
let manualNight=false;
let reducedMotion=false;

let cityAnimationId=0;
let lastCityFrame=0;

const previousCityView=cityView;

cityView=function(){
 return previousCityView();
};

cityMap=function(){
 return `
 <div class="map">
  <canvas id="dominiaCityCanvas"
   width="900"
   height="560"
   style="display:block;width:100%;
   height:auto;touch-action:pan-y">
  </canvas>
 </div>

 <div class="row" style="margin-bottom:15px">

  <button class="secondary"
   onclick="rotateCamera(-1)">
   ↶ Rotation
  </button>

  <button class="secondary"
   onclick="rotateCamera(1)">
   Rotation ↷
  </button>

  <button class="secondary"
   onclick="zoomCamera(.15)">
   ＋
  </button>

  <button class="secondary"
   onclick="zoomCamera(-.15)">
   −
  </button>

  <button class="secondary"
   onclick="toggleNight()">
   Jour / Nuit
  </button>

  <button class="secondary"
   onclick="toggleMotion()">
   Animation : ${reducedMotion?"Non":"Oui"}
  </button>
 </div>`;
};

function rotateCamera(direction){
 cityAngle+=direction*Math.PI/2;
 drawCity(performance.now());
}

function zoomCamera(value){
 cityZoom=clamp(cityZoom+value,.65,1.7);
 drawCity(performance.now());
}

function toggleNight(){
 manualNight=!manualNight;
 drawCity(performance.now());
}

function toggleMotion(){
 reducedMotion=!reducedMotion;
 render();
}

function drawCity(time){
 const canvas=document.getElementById(
  "dominiaCityCanvas"
 );

 if(!canvas||!g)return;

 const ctx=canvas.getContext("2d");

 if(!ctx)return;

 const W=canvas.width;
 const H=canvas.height;

 const night=manualNight;

 const gradient=ctx.createLinearGradient(
  0,0,0,H
 );

 gradient.addColorStop(
  0,night?"#07142c":"#7bc6e9"
 );

 gradient.addColorStop(
  1,night?"#122c46":"#276081"
 );

 ctx.fillStyle=gradient;
 ctx.fillRect(0,0,W,H);

 const scale=cityZoom;

 function project(x,y,z=0){
  const rx=x*Math.cos(cityAngle)-
   y*Math.sin(cityAngle);

  const ry=x*Math.sin(cityAngle)+
   y*Math.cos(cityAngle);

  return {
   x:W/2+rx*scale,
   y:H*.52+(ry*.49-z)*scale,
   depth:ry
  };
 }

 function polygon(points,color,stroke=null){
  if(!points.length)return;

  ctx.beginPath();

  points.forEach((p,i)=>{
   if(!i)ctx.moveTo(p.x,p.y);
   else ctx.lineTo(p.x,p.y);
  });

  ctx.closePath();
  ctx.fillStyle=color;
  ctx.fill();

  if(stroke){
   ctx.strokeStyle=stroke;
   ctx.lineWidth=1;
   ctx.stroke();
  }
 }

 function ground(x,y,w,d,color){
  polygon([
   project(x,y),
   project(x+w,y),
   project(x+w,y+d),
   project(x,y+d)
  ],color);
 }

 function shades(color,factor){
  const clean=color.replace("#","");
  let result="#";

  for(let i=0;i<6;i+=2){
   const channel=parseInt(
    clean.slice(i,i+2),16
   );

   result+=Math.round(
    clamp(channel*factor,0,255)
   ).toString(16).padStart(2,"0");
  }

  return result;
 }

 function box(x,y,w,d,h,color){
  const bottom=[
   project(x,y),
   project(x+w,y),
   project(x+w,y+d),
   project(x,y+d)
  ];

  const top=[
   project(x,y,h),
   project(x+w,y,h),
   project(x+w,y+d,h),
   project(x,y+d,h)
  ];

  const faces=[];

  for(let i=0;i<4;i++){
   const j=(i+1)%4;

   faces.push({
    depth:(bottom[i].depth+bottom[j].depth)/2,
    pts:[bottom[i],bottom[j],top[j],top[i]],
    color:shades(
     color,
     (i%2?.72:.96)*(night?.6:1)
    ),
    i
   });
  }

  faces.sort((a,b)=>a.depth-b.depth);

  for(const face of faces){
   polygon(face.pts,face.color);

   if(h>20&&face.depth>=
    (bottom[0].depth+bottom[2].depth)/2){

    const i=face.i;
    const j=(i+1)%4;

    for(let floor=8;floor<h-5;floor+=10){
     for(let k=1;k<=3;k++){

      const u=k/4;

      const x1=bottom[i].x+
       (bottom[j].x-bottom[i].x)*u;

      const y1=bottom[i].y+
       (bottom[j].y-bottom[i].y)*u-
       floor*scale;

      ctx.fillStyle=night?
       ((floor+k+i)%3===0?
        "#354868":"#ffe297"):
       "#b4e8fc";

      ctx.fillRect(
       x1-2*scale,y1-3*scale,
       4*scale,4*scale
      );
     }
    }
   }
  }

  polygon(
   top,
   shades(color,night?.85:1.25),
   night?"#415170":"#cde5ec"
  );
 }

 function tree(x,y){
  const p=project(x,y,8);

  ctx.fillStyle="#775335";
  ctx.fillRect(
   p.x-2*scale,p.y,
   4*scale,9*scale
  );

  ctx.beginPath();

  ctx.arc(
   p.x,p.y-5*scale,
   8*scale,0,Math.PI*2
  );

  ctx.fillStyle=night?"#124338":"#208b57";
  ctx.fill();

  ctx.beginPath();

  ctx.arc(
   p.x-2*scale,p.y-8*scale,
   5*scale,0,Math.PI*2
  );

  ctx.fillStyle=night?"#1c654b":"#4cc577";
  ctx.fill();
 }

 ground(
  -245,-245,490,490,
  night?"#163c36":"#65aa70"
 );

 for(let i=0;i<=6;i++){
  const pos=-240+i*80;

  ground(
   pos-5,-240,10,480,
   night?"#243549":"#53616c"
  );

  ground(
   -240,pos-5,480,10,
   night?"#243549":"#53616c"
  );

  for(let k=-230;k<240;k+=22){

   ground(
    pos-1,k,2,8,
    night?"#74829a":"#e9e7c5"
   );

   ground(
    k,pos-1,8,2,
    night?"#74829a":"#e9e7c5"
   );
  }
 }

 const objects=[];

 for(let row=0;row<6;row++){
  for(let col=0;col<6;col++){

   const i=row*6+col;
   const x=-240+col*80;
   const y=-240+row*80;

   const id=g.city.lots[i];

   ground(
    x+7,y+7,66,66,
    id?
     (night?"#264747":"#91b9a0"):
     (night?"#204737":"#70b579")
   );

   const p=project(x+40,y+40);

   objects.push({
    depth:p.depth,
    draw:()=>{

     if(!id){
      if((row+col)%2===0){
       tree(x+24,y+28);
       tree(x+55,y+48);
      }
      return;
     }

     const b=buildings[id];

     if(id==="park"){
      tree(x+20,y+20);
      tree(x+45,y+48);
      tree(x+50,y+20);
      tree(x+22,y+51);
      return;
     }

     if(id==="solar"){
      for(let a=0;a<3;a++){
       for(let c=0;c<3;c++){
        box(
         x+12+a*19,
         y+12+c*19,
         15,15,4,
         "#295c94"
        );
       }
      }
      return;
     }

     box(
      x+17,y+17,
      45,45,b.height,
      b.color
     );

     if(id==="hospital"){
      const q=project(
       x+40,y+40,b.height+4
      );

      ctx.fillStyle="#e6495c";

      ctx.fillRect(
       q.x-7,q.y-2,14,4
      );

      ctx.fillRect(
       q.x-2,q.y-7,4,14
      );
     }

     tree(x+12,y+61);
    }
   });
  }
 }

 const t=reducedMotion?0:time*.025;

 const carCount=Math.min(
  20,
  3+g.city.lots.length
 );

 for(let i=0;i<carCount;i++){

  const road=-240+(i%7)*80;

  const pos=((t*(1+i%3*.2)+i*79)%470)-235;

  const x=i%2?road-3:pos;
  const y=i%2?pos:road-3;

  const p=project(x,y);

  const colors=[
   "#ef665b",
   "#ffcf54",
   "#5399ed",
   "#f3f7ff",
   "#28c4a6"
  ];

  objects.push({
   depth:p.depth,
   draw:()=>{
    box(
     x,y,
     i%2?6:11,
     i%2?11:6,
     5,
     colors[i%colors.length]
    );

    if(night){
     const light=project(x,y,3);

     ctx.fillStyle="#fff3b0";

     ctx.fillRect(
      light.x-2,light.y-1,3,2
     );
    }
   }
  });
 }

 objects.sort((a,b)=>a.depth-b.depth);

 for(const obj of objects){
  obj.draw();
 }

 ctx.fillStyle=night?"#d9e8ff":"#12374c";
 ctx.font="bold 22px Arial";

 ctx.fillText(
  g.city.name.slice(0,35),
  22,35
 );

 ctx.font="15px Arial";

 ctx.fillText(
  g.city.lots.length+
  " / 36 parcelles · "+
  (night?"Nuit":"Jour"),
  22,60
 );

 if(g.world&&g.world.airport.level>0){
  const planeX=
   reducedMotion?350:
   (time*.055)%1100-100;

  ctx.font="31px Arial";
  ctx.fillText("✈️",planeX,95);
 }
}

function animationCity(time){
 if(document.hidden||reducedMotion){
  cityAnimationId=0;
  return;
 }

 const canvas=document.getElementById(
  "dominiaCityCanvas"
 );

 if(!canvas){
  cityAnimationId=0;
  return;
 }

 if(time-lastCityFrame>42){
  drawCity(time);
  lastCityFrame=time;
 }

 cityAnimationId=requestAnimationFrame(
  animationCity
 );
}

function refreshCityRenderer(){
 if(cityAnimationId){
  cancelAnimationFrame(cityAnimationId);
  cityAnimationId=0;
 }

 if(!document.getElementById(
  "dominiaCityCanvas"
 ))return;

 drawCity(performance.now());

 if(!reducedMotion&&!document.hidden){
  cityAnimationId=requestAnimationFrame(
   animationCity
  );
 }
}

const renderWithWorld=render;

render=function(){
 renderWithWorld();
 refreshCityRenderer();
};

document.addEventListener(
 "visibilitychange",
 ()=>{
  if(!document.hidden){
   refreshCityRenderer();
  }
 }
);
