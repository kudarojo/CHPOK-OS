let tx=0,ty=0;
addEventListener('pointermove',e=>{tx=(e.clientX/innerWidth-.5)*34;ty=(e.clientY/innerHeight-.5)*30;});
const tau=Math.PI*2;
export function drawPet(canvas,ms,mode,style,color,mouth) {
 const d=canvas.getContext('2d'),t=ms*.001;
 const W='#fff',R=color,B='#000',sin=Math.sin,cos=Math.cos;
 d.fillStyle=B;d.fillRect(0,0,466,466);
 function ellipse(x,y,rx,ry,c){d.beginPath();d.ellipse(x,y,rx,ry,0,0,tau);d.fillStyle=c;d.fill();}
 function stroke(c,w){d.strokeStyle=c;d.lineWidth=w;d.lineCap='round';d.lineJoin='round';d.stroke();}
 function arc(x,y,r,a,b,c,w){d.beginPath();d.arc(x,y,r,a,b);stroke(c,w);}
 function line(pts,c,w){d.beginPath();for(let i=0;i<pts.length;i+=2)d.lineTo(pts[i],pts[i+1]);stroke(c,w);}
 function heart(x,y,k){
  d.beginPath();d.moveTo(x,y+k);d.bezierCurveTo(x-2*k,y-.55*k,x-.61*k,y-1.42*k,x,y-.54*k);
  d.bezierCurveTo(x+.61*k,y-1.42*k,x+2*k,y-.55*k,x,y+k);d.fillStyle=R;d.fill();
 }
 const x=233+9*sin(t*1.6)+(mode===2?3*sin(78*t):0),y=210+6*cos(t*1.7)-(mode===1?Math.abs(sin(6*t))*24:0);
 if(mode===3){for(let i=0;i<5;i++){let b=80+(t*86+10*i)%52;line([165+32*i,b,161+32*i,b+10],W,4);}
 ellipse(233,66,34,32,W);ellipse(232,81,68,16,W);}
 if(mode===5)for(let i=0;i<3;i++)heart(145+i*88,130-(t*32+i*55)%88,15+i*3);
 if(mode===6)for(let i=0;i<4;i++)arc(245+19*i,125-(31*t+24*i)%89,6+i*2,0,tau,i===2?R:W,3);
 if(mode===8)for(let i=0;i<4;i++){let a=t*3+i*1.57;ellipse(233+105*cos(a),88+25*sin(a),8,8,i%2?R:W);}
 if(mode===9){d.font='600 28px Plex';d.fillStyle=W;d.fillText('82%',234,91);line([150,79,201,79],R,22);}
 if(mode===11)for(let i=0;i<6;i++){let v=(t*86+28*i)%168;d.font='600 '+(20+v/7)+'px Plex';d.fillStyle=W;d.fillText('Z',185+v,192-v*.88);}
 if(mode===10)for(let a=0;a<3.15;a+=.14){const r=195+sin(t*12+a*12)*13;line([233+236*cos(a),233+236*sin(a),233+r*cos(a),233+r*sin(a)],R,21);}
 for(const s of [-1,1]){
  const u=x+s*94;
  if(mode===1){arc(u,y+23,58,3.54,5.88,W,22);continue;}
  if(mode===5){heart(u,y,68);continue;}
  if(mode===11||mode===9){arc(u,y-27,70,.73,2.4,W,15);continue;}
  if(mode===4||mode===10){line([u+s*42,y-26,u-s*38,y,u+s*42,y+24],W,16);
    if(mode===4){let v=y+48+(t*138+s*38+132)%132;line([u,v,u,v+16],W,14);}continue;}
  if(mode===8){for(let j=0;j<2;j++){let a=t*7*s+j*3;arc(u,y,57-27*j,a,a+5.4,j?R:W,13);}continue;}
  const blink=Math.min(1,Math.abs((ms+2300)%4200-2100)/105);
  const w=mode===7?152:132,h=(mode===2||mode===3||mode===6?74:mode===7?152:style===1?132:166)*(.07+blink*.93);
  const dx=mode===6?18:tx+7*sin(t*1.6)+4,dy=mode===3?10:mode===6?-10:ty-6+3*cos(t*1.4);
  d.save();d.beginPath();d.roundRect(u-w/2,y-h/2,w,h,style===1?70:48);d.clip();
  if(style!==2){
   d.fillStyle=W;d.fillRect(u-w/2,y-h/2,w,h);
   const p=Math.min(36,h/3);ellipse(u+dx,y+dy,p,p,B);ellipse(u+dx+12,y+dy-12,8,8,R);
  }else{
   for(let j=-72;j<81;j+=12)for(let i=-60;i<72;i+=12)ellipse(u+i,y+j,5,5,(i-dx)**2+(j-dy)**2<940?R:W);
  }
  d.restore();
  if(mode===2||mode===3)line([u-58*s,y-50,u+58*s,y-(mode===2?90:36)],mode===2?R:W,12);
 }
 if(!mouth)return;
 if(mode===2||mode===3)arc(x,y+156,52,3.95,5.47,W,10);
 else if([7,4,10,11].includes(mode))arc(x,y+116,mode===11?10:22,0,tau,W,9);
 else if(mode===8)line([x-40,y+110,x-20,y+122,x,y+110,x+20,y+122,x+40,y+110],W,9);
 else arc(x,y+62,mode===1||mode===5?84:60,.77,2.37,W,11);
}
