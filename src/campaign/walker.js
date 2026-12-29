// Both walking commanders use two flank hardpoints and a rear module.
// Registration wraps the previous renderer so the ordinary mech path is untouched.
function walkerModules(key,parts,draw,damageScale=()=>1){
  function mount(e,i){
    const q=parts[i],co=Math.cos(e.a),si=Math.sin(e.a);
    return {x:e.x+e.r*(co*q.x-si*q.y),y:e.y+e.r*(si*q.x+co*q.y)};
  }
  function aim(e,from){
    const a=angle(e,from)-e.a;
    const i=Math.cos(a)<-.74?2:Math.abs(Math.sin(a))>.54?(Math.sin(a)<0?0:1):-1;
    return e[key].hp[i]?mount(e,i):e;
  }
  function impact(e,q,dmg,pen){
    if(e.hp<=0||e.ingress||dmg<=0)return;
    const s=e[key];
    for(let i=0;i<3;i++){
      const m=mount(e,i);
      if(!s.hp[i]||dist(q,m)>.49*e.r+(q.pad||0))continue;
      const factor=damageScale(s,i);
      s.hp[i]=Math.max(0,s.hp[i]-dmg*factor*(.72+.28*clamp(pen,0,1)));
      if(!s.hp[i]){
        blastVisual(m.x,m.y,30,4);
        toast(key.toUpperCase()+' // '+parts[i].name+' OFFLINE');
      }
      break;
    }
  }
  function chassis(c,e,dead,foot,boost=false){
    const r=e.r;
    for(const side of [-1,1]){
      c.save();c.rotate(e.body);c.scale(r,r*side);
      const stride=dead?.45:boost?.24:Math.sin(e.gaitRender||0)*.4;
      c.drawImage(foot,-.88+stride*side,.18,1.66,.8);
      c.restore();
    }
    if(!dead){
      const target=p?{x:p.x-e.x,y:p.y-e.y}:null;
      for(const q of enemyMechMounts({...e,x:0,y:0},target,e.a)){
        c.save();c.translate(q.x,q.y);c.scale(q.scale,q.scale);
        drawMount(c,q.weapon,1,q.aim,q.recoil,q.mountR);c.restore();
      }
    }
    c.rotate(e.a);c.scale(r,r);
  }
  function status(e){
    return parts.map((q,i)=>q.name+' '+(e[key].hp[i]?Math.ceil(e[key].hp[i]*100/q.hp)+'%':'OFFLINE')).join(' • ');
  }
  const baseEnemy=drawEnemy,baseAdd=addWreck,baseWreck=drawWreck;
  drawEnemy=function(e,dead=false){
    if(e[key])return draw(ctx,e,dead);
    return baseEnemy(e,dead);
  };
  addWreck=function(e,id){
    baseAdd(e,id);
    if(e[key])wrecks.at(-1)[key]={hp:e[key].hp.slice(),a:e.a};
  };
  drawWreck=function(w){
    if(!w[key])return baseWreck(w);
    draw(ctx,{...w,body:w.a,a:w[key].a},true,w.crushed);
  };
  return {mount,aim,impact,status,chassis,baseEnemy};
}
