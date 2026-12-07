export const options={
 character:['나의 캐릭터','아이언맨','배트맨','도라에몽','햄스터','오리','토끼','고양이','판다','여우','펭귄','곰돌이','강아지','호랑이','개구리','코알라','병아리','물범','유니콘','로봇'],
 hair:['짧은 머리','긴 생머리','긴 웨이브','단발','묶은 머리','반묶음','올림머리','곱슬머리','양갈래','삭발','모히칸','투블럭','땋은 머리','가르마 펌','히피펌','양쪽 만두머리','하이 포니테일','댄디 숏컷','울프컷','둥근 보브','레게 브레이드'],
 bangs:['앞머리 없음','시스루 앞머리','앞머리','가르마 앞머리','사선 앞머리'],
 face:['기본','웃는 얼굴','활짝 웃기','윙크','무표정','장난기','부끄러움','울기','화남','볼 빵빵','째려보기','놀람','활짝 찡긋','빵 터짐','메롱','눈 감고 미소','하트 눈','별 눈','졸린 얼굴','삐죽','어리둥절'],
 makeup:['원래 스타일','민낯','복숭아 볼','로즈 톤','유리알 립','눈 밑 반짝이','캣 아이라인','주근깨','블랙 립','하트 볼터치'],
 wear:['남색 교복','교복 조끼','셔츠','체육복','후드티','맨투맨','반팔 티셔츠','니트','졸업 가운','야구 점퍼','우주복','산타 코트','산타걸','꼬마 엘프'],
 extra:['없음','안경','선글라스','리본','머리핀','모자','왕관','헤드폰','이어폰','학사모','꽃다발','졸업장','콧수염','별 안경','고양이 귀','볼 반창고','산타 모자','루돌프 머리띠','눈사람 모자','천사 링'],
 pose:['기본','브이','양손 브이','손하트','머리 위 하트','손 흔들기','팔짱','만세','꽃다발 들기','장난스럽게','엄지척','가운뎃손가락','옆으로 세 손가락','오케이','록 사인','턱받침','양 볼 콕','쌍엄지척','꽃받침','경례','양손 하이파이브','입 가리기','미니 손하트','쉿'],
 bg:['살구','연분홍','하늘','연두','연보라','크림','민트','보라빛','체크','하트','별','꽃','구름','벚꽃','운동장','교실','칠판','낙서·무지개']
};
export const avatarDefault={character:0,hair:0,bangs:0,face:1,makeup:0,wear:0,extra:0,pose:0,bg:0,blush:true,hairColor:'#35282b',skin:'#f1c4a0',wearColor:'#253452',bgColor:'#efe1cf'};
export const palettes=['#efe1cf','#f2d5da','#d9e6ed','#e3e9c9','#ded5e8','#f4e7c3','#d7e9df','#dcd9ed'];
const paper='#fff4da', line='#443237';
const newHair = [
  'M76 70q-6-42 34-45 11-3 16 5 29-9 40 23l-1 21-10-14q-21-3-29-21-13 22-39 22z',
  'M74 74q-17-18-2-32-1-15 17-16 9-14 24-8 12-9 25 0 18-2 22 13 18 3 13 19 9 12-6 29l-9-20q-11 7-18-9-14 10-20-7-8 17-21 12-10 12-17 3z',
  'M76 74q-8-36 24-45 27-12 52 5 19 15 13 40l-10-15q-24-3-35-19-13 17-33 20z',
  'M76 77q-8-40 26-50 25-10 49 7 20 13 14 44l-10-18q-20-2-34-18-16 19-36 20z',
  'M76 74q-9-31 9-40 12-18 34-11 27-8 42 15l5 30-11-10-8-13q-16 14-31 13l5-12q-22 12-36 14z',
  'M74 78q-4-41 15-44 15-17 36-10 26-5 39 20l2 31-10-9-8-17-13 13 1-14-19 16 2-15-23 15-4-9z',
  'M72 80q-13-38 12-51 16-12 37-9 32-5 46 25l2 36-11-14-4-18q-39 26-69 11z',
  'M76 76q-9-35 17-47 29-15 57 3 20 14 16 41l-10-14q-35-8-41-20-9 15-29 22z'
];
const newPoses = [
  [['M100 146q-16 6-20 36','M140 146q19 1-3-35'],[[80,182],[137,111]]],
  [['M100 147q-24-5-7-44','M141 146q24-6 6-44'],[[93,103],[147,102]]],
  [['M100 145q-21 10-21-17','M140 145q18 7 17-17'],[[79,128],[157,128]]],
  [['M100 145q-22 5-9-36','M140 144q22 3 9-36'],[[91,109],[149,108]]],
  [['M100 144l-17 38','M140 144q25-20 16-83'],[[83,182],[156,61]]],
  [['M100 145q-28 2-27-41','M140 145q25-3 26-41'],[[73,104],[166,104]]],
  [['M100 147q-18 13-20 34','M140 148q11-36-18-51'],[[80,181],[122,97]]],
  [['M100 147q-20 10-20 34','M140 147q19 1 14-24'],[[80,181],[154,123]]],
  [['M100 146q-16 8-21 35','M140 146q14-15-18-36'],[[79,181],[122,110]]]
];
const extraMouths = [
  'M106 91q14 6 29 0-3 19-14 19-12 0-15-19z',
  'M110 94q10 8 19 0-1 11-9 12-8-1-10-12z',
  'M112 96q7 8 16 0',
  'M111 94q8 9 18 0',
  'M111 92q10 5 18 0-3 13-9 13-6 0-9-13z',
  'M115 99q5-3 10 0',
  'M114 102q6-8 12-1',
  'M114 97l4 2 5-3 4 3'
];
const styles = {
  2:{cheek:'#ef9d89',lip:'#c56362'},
  3:{cheek:'#ce7a8e',eye:'#b16a7b',lip:'#923d55'},
  4:{lip:'#c14d72',gloss:true},
  5:{eye:'#bd91c1',glitter:true},
  6:{liner:true,lip:'#a15c61'},
  7:{freckles:true},
  8:{eye:'#766578',lip:'#37283e'},
  9:{heart:true,cheek:'#e97993'}
};
export function drawAvatar(c,params={},opts={}){
  const a={...avatarDefault,...params}, ctx=typeof c.getContext==='function'?c.getContext('2d'):c;
  const size=c.width??240;
  ctx.imageSmoothingEnabled=true;
  ctx.imageSmoothingQuality='high';
  ctx.save();ctx.translate(opts.x??0,opts.y??0);
  if(opts.portrait){
    ctx.scale((opts.w??c.width)/128,(opts.h??c.height)/170);
    ctx.translate(-56,-3);
  }else ctx.scale((opts.w??size)/240,(opts.h??size)/240);
  const fill=(p,color,stroke=null,thick=2.8)=>{
    const part=new Path2D(p);
    if(color){ctx.fillStyle=color;ctx.fill(part)}
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=thick;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke(part)}
  };
  const oval=(x,y,rx,ry,color,stroke=null)=>{
    ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,2*Math.PI);
    if(color){ctx.fillStyle=color;ctx.fill()} if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=2.7;ctx.stroke()}
  };
  const rect=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h)};
  const glyph=(s,x,y,sz,color)=>{ctx.fillStyle=color;ctx.font=sz+'px Georgia,serif';ctx.textAlign='center';ctx.fillText(s,x,y)};
  if(!opts.clear){
    rect(0,0,240,240,a.bgColor);
    if(a.bg===8)for(let i=0;i<240;i+=20){rect(i,0,10,240,'#ffffff39');rect(0,i,240,10,'#ffffff39')}
    if(a.bg>=9&&a.bg<=11)for(let i=0;i<24;i++)glyph(['♥','✦','✿'][a.bg-9],15+(i%5)*51,(i*41)%238,20,'#ffffff9c');
    if(a.bg===12||a.bg===13){
      for(let i=0;i<6;i++){const x=(i*79)%247,y=20+(i*41)%155;
        if(a.bg===12){oval(x,y,26,9,'#ffffffbf');oval(x+8,y-6,10,10,'#ffffffbf')}
        else glyph('✿',x,y,12+i*3,'#e18b9aa8');
      }
    }
    if(a.bg===14){rect(0,130,240,110,'#9eb18b');rect(0,185,240,55,'#c59377');fill('M0 208h240 M0 231h240',null,'#fff8e0',2)}
    if(a.bg===15){rect(12,30,78,110,'#a4b7c2');fill('M52 30v110 M12 83h78',null,paper,4);rect(0,174,240,66,'#c4a586')}
    if(a.bg===16){rect(10,18,220,177,'#789989');fill('M10 195h220',null,'#8b614e',8);glyph('✩',27,57,20,paper)}
    if(a.bg===17){
      ['#d98d89','#e1b684','#c5c48c','#a9b7d5'].forEach((col,i)=>fill('M12 '+(180-i*10)+' Q120 '+(-5-i*15)+' 228 '+(180-i*10),null,col,7));
      glyph('✦',22,54,21,'#fff2d3');glyph('♡',220,70,26,'#fff2d3');
    }
  }
  const seated=opts.seated===true;
  ctx.translate(0,seated?9:0);
  oval(120,seated?218:230,53,6,'#4f354124');
  ctx.save();
  if(!a.character){
  if(a.hair===1||a.hair===2||a.hair===3){
    const depth=[0,169,176,137][a.hair];
    fill('M71 81Q70 24 121 26Q165 26 170 80L177 '+depth+' Q161 '+(depth+10)+' 149 '+(depth-5)+' Q122 '+(depth+9)+' 95 '+(depth-2)+' Q81 '+(depth+8)+' 65 '+depth+' Z',a.hairColor,line);
    if(a.hair===2){fill('M74 107q-20 17-4 30t-6 27m101-52q20 17 7 30t6 28',null,a.hairColor,13)}
  }
  if(a.hair===4||a.hair===8){oval(72,92,17,33,a.hairColor,line);if(a.hair===8)oval(170,94,16,33,a.hairColor,line)}
  if(a.hair===12){fill('M79 84q-18 18-1 35l-10 18 9 11-8 13m88-77q18 18 1 35l10 18-9 11 8 13',null,a.hairColor,11);oval(70,155,5,4,'#de9b9c');oval(169,155,5,4,'#de9b9c');}
  if(a.hair===14)for(let i=0;i<5;i++){oval(76-(i%2)*5,77+i*15,13,13,a.hairColor,line);oval(164+(i%2)*5,77+i*15,13,13,a.hairColor,line);}
  if(a.hair===15){oval(80,34,18,17,a.hairColor,line);oval(160,35,18,17,a.hairColor,line);}
  if(a.hair===16)fill('M151 38q28-9 28 31 0 27 8 47-21 2-27-15-5-13-3-32z',a.hairColor,line);
  if(a.hair===18)fill('M75 81q-16 13-8 27l-7 18 14-2-8 23q24-8 28-23h51q15 22 34 24l-7-18 11-4-10-19q8-18-8-27z',a.hairColor,line);
  if(a.hair===19)fill('M73 71q1 45-7 62 26 20 54 11 28 7 54-11-8-17-7-62z',a.hairColor,line);
  if(a.hair===20)for(let i=0;i<3;i++){
    fill('M'+(78+i*5)+' 67q-19 24-6 48t-1 '+(25+i*4),null,a.hairColor,6);
    fill('M'+(162-i*5)+' 67q19 24 6 48t1 '+(25+i*4),null,a.hairColor,6);
  }
  if(a.hair===5||a.hair===6) oval(124,a.hair===6?31:37,20,18,a.hairColor,line);
  }
  ctx.restore();
  fill(seated?'M107 173q-18 18-32 28q-4 13 18 14l28-14 25 14q24 0 19-13l-30-29z':'M103 174l-4 43q-23 11-12 15h24l10-41 9 41h26q8-8-13-15l-3-43z','#51464d',line);
  const arms=newPoses[a.pose-15]?.[0]??[['M100 145Q86 155 81 182','M140 145Q154 155 159 182'],['M100 144q-14 5-25-21','M140 147l16 33'],['M100 144q-14 5-25-21','M140 144q14 5 25-21'],['M100 148q-16 13 21 13','M141 144q11 17-20 17'],['M100 149Q58 93 94 21','M140 149q43-56 4-128'],['M100 145q-21 16-36-29','M140 146l17 31'],['M96 147q-13 21 35 18','M145 148q16 18-34 18'],['M100 146Q72 129 56 83','M140 146q25-16 45-62'],['M98 148q-14 18 24 25','M142 148q19 22-20 25'],['M98 147L57 157','M141 151q18-26 41-27'],...Array.from({length:5},()=>['M100 146q-10 18-19 36','M140 145q18 7 17-17'])][a.pose];
  const hands=newPoses[a.pose-15]?.[1]??[[[81,182],[159,182]],[[75,123],[156,180]],[[75,123],[165,123]],[[121,161],[121,161]],[[94,21],[144,21]],[[64,116],[157,177]],[[131,165],[111,166]],[[56,83],[185,84]],[[122,173],[122,173]],[[57,157],[182,124]],...Array.from({length:5},()=>[[81,182],[157,128]])][a.pose];
  const cloth=({1:'#a52e36',2:'#343947',3:'#2695d3',4:'#cc9a70',5:'#fff2ce',6:'#e9dce2',7:'#dba56d',8:'#eee9df',9:'#d9874a',10:'#334b62',11:'#b78d70',12:'#ceaa82',13:'#e5a247',14:'#87b77f',15:'#a0a7af',16:'#f1d36b',17:'#d4e2e4',18:'#d4b8e4',19:'#9aaaba'})[a.character]??(a.wear>=11?['#b52d40','#be3e55','#527455'][a.wear-11]:a.wear===2?'#fff5da':a.wearColor);
  for(const p of arms){fill(p,null,line,13);fill(p,null,cloth,9)}
  fill('M103 131q17-7 34 0l12 50q-29 14-59 0z',cloth,line);
  fill('M112 109h16v28q-8 10-16 0z',a.skin,line);
  if([0,1,2,8].includes(a.wear)){
    fill('M108 133l12 14 13-14-6 22-7-6-7 6z',paper,line,1.4);
    if(a.wear<=1)fill('M120 148l-5 19 5 5 5-5z','#995757',line,1);
    if(a.wear===8)fill('M106 136l15 22 14-22',null,'#d6ae64',5);
  }
  if(a.wear===3||a.wear===7)fill('M98 156h44m-45 8h46m-47 8h48',null,'#fff1d66b',3);
  if(a.wear===9){fill('M105 135l-10 44m39-44l10 44m-40-10h32',null,'#f3d7ac',3);glyph('Y',120,163,17,'#f3d7ac')}
  if(a.wear===10){fill('M105 132q15 8 30 0m-27 15h25v20h-25z',null,'#b9d1dc',3);glyph('✦',121,162,10,'#f6d198')}
  if(a.wear===4)fill('M109 138q11 11 22 0m-16 5v14m13-14v14m-19 17q11 7 24 0',null,'#e6ceaf',2);
  if(a.wear===5||a.wear===6)fill('M113 136q7 8 15 0',null,'#e6ceaf',2.5);
  if(a.wear>=11&&!a.character){
    fill('M118 130v51',null,'#fff7e4',6);
    fill('M94 175q26 11 51 0',null,'#fff7e4',8);
    fill('M96 164h46',null,'#392c36',6);
    fill('M115 159h12v10h-12z','#dfba68',line,1.3);
    if(a.wear===12){fill('M104 133q15 18 30 0',null,'#fff6e6',6);fill('M101 171l-9 15q29 11 57-1l-8-14',cloth,line);}
    if(a.wear===13)fill('M105 131l5 14 10-7 9 8 7-15','#e4b965',line,1.2);
  }
  if(a.character===1){
    fill('M104 135l13 7 4 22-15-5-8-14m36-10l-11 7 1 22 13-5 6-14','#d6ac5e',line,1.3);
    oval(121,149,9,9,'#aedce9','#fbf4da');oval(121,149,4,4,'#f8ffff');
    fill('M103 173l14-3m11 0l12 3',null,'#de9d63',2);
  }else if(a.character===2){
    fill('M99 132L72 182l26-3 22 12 22-12 27 3-29-50z','#252a39',line,1.4);
    fill('M104 132l16 16 16-16 8 50H96z','#626b77',line,1.6);
    oval(120,152,15,8,'#d8b960');fill('M106 149l8 2 6-5 6 5 8-2-7 8-7-3-7 3z','#212638');
    fill('M97 174h46',null,'#d6b067',5);
  }else if(a.character>=3){
    oval(120,161,19,20,a.character===3?'#fff9eb':'#fff7ed',line);
    if(a.character===3){fill('M99 133h43',null,'#d04b4e',7);oval(121,139,6,6,'#e7bb59',line);fill('M118 138h6m-3 1v3',null,line,1);fill('M109 157q11 17 23 0z','#fffaf0',line,1.2);}
    if(a.character===10){fill('M109 136l11 5 11-5v12l-11-6-11 6z','#d17978',line,1);}
  }
  ctx.save();
  if(!a.character){
  oval(75,82,7,11,a.skin,line);oval(165,82,7,11,a.skin,line);oval(120,76,44,44,a.skin,line);
  if(a.hair>=13)fill(newHair[a.hair-13],a.hairColor,line);
  else if(a.hair!==9&&a.hair!==10&&a.hair!==11)fill(a.hair===0?'M77 75Q71 41 92 36Q119 18 144 33Q171 45 163 76L152 61 151 47Q130 66 98 57L91 67 85 57Z':'M76 76q-8-31 24-44 27-12 52 4 18 14 12 41l-9-18q-25-1-33-16-7 17-34 20z',a.hairColor,line);
  if(a.hair===10)fill('M87 57q-1-16 14-26l16-11 4 9 13-13-1 12 15-4-6 14 11 5-9 10q-24-11-57 4z',a.hairColor,line);
  if(a.hair===11){fill('M78 67q-5-22 13-29 39-28 69 5l6 20-14-10q-38 17-58 3l-10 14z',a.hairColor,line);fill('M80 68l2 8m77-5l2 6',null,a.hairColor,5);}
  if(a.hair===7) for(let i=0;i<8;i++)oval(83+i*10,47-7*Math.sin(i*.5),10,9,a.hairColor,line);
  if(a.bangs===1&&a.hair!==9)fill('M105 50q-2 13-8 18m20-19q-2 14-4 20m16-20l3 18m9-16l4 13',null,a.hairColor,2);
  if(a.bangs===2&&a.hair!==9)fill('M85 59q28-26 69-8l5 18-14-5-8 7-12-5-15 4-11-2-13 8z',a.hairColor,line,1.5);
  if(a.bangs===3&&a.hair!==9)fill('M122 51q-7 14-21 18m24-17q8 13 23 14',null,a.hairColor,4);
  if(a.bangs===4&&a.hair!==9)fill('M87 64q24-23 64-18l9 12q-37-3-64 18z',a.hairColor,line,1.2);
  const makeup=styles[a.makeup]??{};
  if((a.makeup===0&&(a.blush||a.face===6))||(makeup.cheek&&!makeup.heart)){
    const cheek=makeup.cheek??'#e8918f';
    oval(94,93,9,4,cheek);oval(146,93,9,4,cheek);
  }
  if(makeup.heart){glyph('♥',94,98,15,makeup.cheek);glyph('♥',146,98,15,makeup.cheek);}
  if(makeup.eye)fill('M96 79q7-8 14-1m20 1q7-8 14-1',null,makeup.eye,4);
  if(makeup.freckles)for(const [x,y] of [[92,89],[97,91],[111,89],[120,87],[130,89],[143,91],[148,89]])oval(x,y,1.3,1.1,'#925f51');
  if(makeup.glitter){glyph('✦',95,91,12,'#ac78a8');glyph('✦',145,91,12,'#ac78a8');}
  if(a.face===16||a.face===17){
    glyph(a.face===16?'♥':'★',103,87,16,a.face===16?'#b4516b':'#a5783d');
    glyph(a.face===16?'♥':'★',137,87,16,a.face===16?'#b4516b':'#a5783d');
  }else if(a.face===18)fill('M97 81l12 1m22 0l12-1',null,line,2.3);
  else if([2,7,12,13,15].includes(a.face))fill('M97 81q5-6 10 0m25 0q5-6 10 0',null,line,2.4);
  else{
    oval(103,82,a.face===11?4.5:2.8,a.face===11?5.5:4,line);
    if(a.face===3)fill('M134 82l8-4',null,line,2.7);else oval(137,82,2.8,4,line);
  }
  if(makeup.liner)fill('M98 80q-6-1-8-5m52 5q6-1 8-5',null,line,2.4);
  if(a.face===20)fill('M96 75l12-2m24-1l12 3',null,line,1.7);
  if(a.face===10)fill('M96 77l13 2m22 0l15-3',null,line,2.3);
  if(a.face===8)fill('M98 74l12 5m24 0l10-5',null,line,2.2);
  if(a.face===7)fill('M102 87q-9 13 0 13t0-13m37 0q-9 13 0 13t0-13','#78bfdf');
  const mouths=['M115 96q5 3 10 0','M112 94q7 10 16 0','M109 94q11 22 22 0z','M113 95q7 10 15-2','M114 98h12','M111 95q9 13 17 3l-5-5z','M116 100q5-2 9 0','M112 104q8-14 17 0','M111 103q7-9 18 0','M115 97q5-7 10 0-5 7-10 0z','M115 102q6-4 11-2','M117 94q4-5 8 0 4 11-4 12-7-1-4-12z','M109 94q10 21 22 0z'];
  const openMouth=[2,5,9,11,12,13,14,17].includes(a.face);
  if(makeup.lip&&!openMouth)oval(120,98,7,3.4,makeup.lip);
  fill(extraMouths[a.face-13]??mouths[a.face]??mouths[0],openMouth?(makeup.lip??'#a85054'):null,makeup.lip??line,2.4);
  if(a.face===14)fill('M117 100h9v7q-5 5-9 0z','#df879b',line,1.2);
  if(makeup.gloss)fill('M120 97l4-.5',null,'#ffe6e5',1.5);
  if(a.face===9){oval(94,96,7,5,'#e8918f');oval(146,96,7,5,'#e8918f')}
  }else{
    const fur={3:'#259bda',4:'#d3a175',5:'#fff5d4',6:'#efe5ea',7:'#dda46e',8:'#faf6ec',9:'#db8b4f',10:'#354d64',11:'#b78d70',12:'#ceaa82',13:'#e5a247',14:'#87b77f',15:'#a0a7af',16:'#f1d36b',17:'#d4e2e4',18:'#d4b8e4',19:'#9aaaba'}[a.character];
    if(a.character===1){
      fill('M78 78q-4-49 43-52 45 4 43 52l-4 24q-17 20-40 20-24-1-38-21z','#a82e3b',line);
      fill('M92 41l14 8h29l14-8 8 22-8 31-16 13h-26L90 93l-8-30z','#d8b469',line,2);
      fill('M89 70l23 4-3 7-18-4m38-3l23-4-2 7-19 4','#e8fcff','#659eab',1);
      fill('M106 98h29m-27-3h25',null,'#544448',2);
      fill('M111 31h18l-2 16h-14z','#b33c46',line,1);
      fill('M92 47l4 11',null,'#f2d696',3);
    }else if(a.character===2){
      oval(120,78,46,44,'#343b4b',line);
      fill('M79 68l2-49 23 25m32 0l23-25 1 49','#343b4b',line);
      fill('M88 78l23 3-7 6-13-3m38-3l23-3-3 6-14 3','#f5faf6',line,1);
      fill('M98 98q21 8 43 0l-6 14q-15 13-31-1z','#e8bfa6',line,1.5);
      fill('M113 109h15',null,line,1.5);
      fill('M120 86l-5 9h11',null,'#1d2434',2);
    }else{
      if([4,7,8,11,13,15].includes(a.character)){
        const ear=a.character===8?'#3b3840':fur;
        oval(86,40,15,17,ear,line);oval(154,40,15,17,ear,line);
        if(a.character!==8){oval(86,42,8,10,'#efc3bd');oval(154,42,8,10,'#efc3bd');}
      }
      if(a.character===6){oval(99,26,12,29,fur,line);oval(142,26,12,29,fur,line);oval(99,26,5,19,'#dca7b2');oval(142,26,5,19,'#dca7b2');}
      if(a.character===7||a.character===9)fill('M80 66l-4-40 30 20m28 0l30-20-4 40',fur,line);
      if(a.character===12){oval(78,70,13,30,'#8e6a52',line);oval(162,70,13,30,'#8e6a52',line);}
      if(a.character===14){oval(94,42,16,19,fur,line);oval(146,42,16,19,fur,line);}
      if(a.character===18){fill('M80 62l3-31 24 21m27 0l22-21 4 31',fur,line);fill('M111 45l9-31 10 31z','#ebd69e',line);fill('M115 34l11 2m-9-9l7 1',null,'#b89f64',1);}
      if(a.character===19){
        fill('M78 48q42-17 84 0v57q-42 19-84 0z',fur,line);oval(120,28,5,5,'#e6a6ab',line);fill('M120 33v9',null,line,2);
        fill('M88 61h65v29H88z','#31485c',line);oval(105,75,5,5,'#a6dbe1');oval(138,75,5,5,'#a6dbe1');fill('M104 102h32',null,line,3);
      }else oval(120,77,46,43,fur,line);
      if(a.character===3){oval(120,85,38,33,'#fff9ed',line);oval(109,55,10,15,'#fffdf6',line);oval(130,55,10,15,'#fffdf6',line);oval(113,58,2,4,line);oval(126,58,2,4,line);oval(120,73,8,7,'#d54b55',line);fill('M120 80v24m-28-23l16 3m-20 6h19m-14 10l15-4m24-12l16-3m-15 9h18m-19 6l15 4',null,line,1.2);fill('M100 101q20 22 40 0',null,line,2);}
      else if(a.character!==19){
        if(a.character===8){oval(104,77,12,15,'#49414a');oval(137,77,12,15,'#49414a');}
        if(a.character===10){oval(104,78,18,29,'#fff8e9');oval(136,78,18,29,'#fff8e9');}
        if(a.character===9){fill('M78 81q9 24 42 33 33-10 42-33l-24 10-18-5-18 5z','#fff0d5');}
        if(a.character===4){oval(94,95,16,14,'#f5d5ac');oval(146,95,16,14,'#f5d5ac');}
        if([2,12,13,15].includes(a.face))fill('M99 76q5-6 10 0m23 0q5-6 10 0',null,line,2.4);
        else{oval(104,76,3.5,5,a.character===8?'#fff7e4':line);if(a.face===3)fill('M134 77l8-3',null,line,2.5);else oval(137,76,3.5,5,a.character===8?'#fff7e4':line);}
        if(a.character===5||a.character===10||a.character===16){oval(120,93,18,8,'#e6a34d',line);fill('M105 93q15 4 30 0',null,'#a66c35',1);}
        else{
          if(a.character===15)oval(120,90,9,13,'#51515c');
          else oval(120,88,a.character===12?7:4,a.character===12?5:3,'#72505a');
          if(a.character===13){fill('M83 64l14 4-13 3m72-7l-14 4 13 3m-20-36l-2 12-5-2-5-10',null,'#754831',3);}
          if(a.character===16)fill('M112 37l8-8 8 9',null,'#c29d46',3);
          if(a.character===17)fill('M83 89l18 4m-18 8l18-3m38-5l18-4m-18 9l18 3',null,'#769096',1.5);fill('M120 91v6m-9 1q6 7 9-1 5 8 10 1',null,line,1.8);
          if(a.character===4)fill('M116 102h9v7h-9z','#fff9ea',line,1);
          if(a.character===7)fill('M87 91l15 2m-14 6l15-2m33-4l17-2m-17 6l16 3',null,line,1);
        }
        if(a.makeup!==1){oval(91,89,6,3,'#e8a6a0');oval(150,89,6,3,'#e8a6a0');}
      }
    }
  }
  ctx.restore();
  if(a.extra===16){
    fill('M83 47q10-38 39-36 34 0 42 31l-15 7-7-17q-25-3-48 19z','#bf3548',line);
    fill('M80 51q40-11 83 0',null,'#fff8e7',11);oval(160,30,9,9,'#fff9ed',line);
    fill('M105 24l-7 8',null,'#e56c72',2);
  }
  if(a.extra===17){
    fill('M85 44q35-18 71 0',null,'#b53b4c',5);
    fill('M90 40L81 15m5 14l-11-7m8 0l6-13m64 31l8-25m-5 14l11-7m-8 0l-5-13',null,'#996e44',5);
  }
  if(a.extra===18){oval(122,26,22,18,'#fff8ef',line);oval(115,23,2,3,line);oval(130,23,2,3,line);fill('M120 27l17 4-17 2z','#db9958');fill('M99 40h44',null,'#52756f',5);}
  if(a.extra===19){ctx.save();ctx.strokeStyle='#d7ad56';ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(120,18,30,6,0,0,Math.PI*2);ctx.stroke();ctx.restore();}
  if(a.extra===1||a.extra===2){
    const glass=a.extra===2?'#403547':'#fff7dc44';
    oval(102,82,13,9,glass,line);oval(138,82,13,9,glass,line);fill('M115 81q5-4 10 0',null,line,2);
  }
  if(a.extra===3)fill('M145 47l-12-9v19l12-6 15 10V37z','#d08999',line,1.5);
  if(a.extra===4)fill('M148 62l10 8m-13-4l10 8',null,'#f0ba67',3);
  if(a.extra===5)fill('M76 56q2-42 46-38 39 2 45 38l19 10q-27 9-53-4z','#9c6577',line);
  if(a.extra===6)fill('M92 41l-4-21 19 9 13-17 13 17 19-9-5 21z','#e9bd63',line);
  if(a.extra===7){fill('M72 83q-2-56 46-57 48 0 51 57',null,'#bc7294',7);oval(73,85,7,13,'#ecd3a8',line);oval(169,85,7,13,'#ecd3a8',line)}
  if(a.extra===8)fill('M77 87 l5 12 m81-12 l-5 12',null,'#fff8e8',4);
  if(a.extra===9){fill('M77 43l43-20 45 20-45 19z','#283654',line);fill('M163 44v25l-4 8h9l-5-8',null,'#e5b864',2)}
  if(a.extra===12)fill('M121 92q-8-7-14 0-3 6 8 4h10q12 3 9-4-6-7-13 0z',a.hairColor);
  if(a.extra===13){glyph('★',102,91,24,'#b78658');glyph('★',137,91,24,'#b78658');fill('M112 81h14',null,line,2);}
  if(a.extra===14){fill('M84 48l-4-26 26 15m28 0l27-15-3 26',a.hairColor,line);fill('M86 39l-1-10 13 8m46 0l13-8-1 10','#e7aeb0');}
  if(a.extra===15)fill('M138 92l13-7 4 7-13 7z','#f7e6b8',line,1.4);
  const shape=[
    'M-8 0l1-6 3-2 1-8q1-4 4-1l2 8 6 1q4 1 3 5l-2 8q0 3-4 3H-6z',
    'M-8 5l-2-8q0-4 4-4h2l1-13q0-4 4-3 2 1 2 4v12l5 1q5 2 3 8l-2 5H-5z',
    'M-7-4l-7-4q-3-2-1-5 1-2 4-1l7 4 19-4q4 0 4 3-1 2-4 3L4-5l15-2q4 0 4 3 0 2-4 3L8 2l-1 6H-6z',
    'M-9 4q-6-3-4-7l3-7 4-3 4 5-3 4 5 1 4-9q2-5 6-3l-3 9 5-7q4-4 6-1l-4 10q-4 12-15 12z',
    'M-8 7l-4-10-1-11q0-4 4-4l3 11 5-2 3 2 3-13q1-4 4-3 3 1 2 5l-1 15-3 9z'
  ];
  hands.forEach(([x,y],i)=>{
    if((i===1&&a.pose>=10&&a.pose<=14)||a.pose===17){
      ctx.save();ctx.translate(x,y);if(i===0)ctx.scale(-1,1);
      fill(shape[a.pose===17?0:a.pose-10],a.skin,line,1.8);
      if(a.pose<=11||a.pose===17)fill('M3-5l5 2m-6 1l6 2',null,line,1);
      ctx.restore();
      return;
    }
    if([18,20].includes(a.pose)||[19,21].includes(a.pose)&&i===1){
      ctx.save();ctx.translate(x,y);ctx.rotate(a.pose===19?.8:i===0?-.32:.32);
      fill('M-6 6q-5-3-4-10l1-6q1-2 3 0l1 4 1-9q1-2 3-1l1 8 2-8q1-2 3 0v9l3-5q3-2 3 2L9 3q-4 7-11 7z',a.skin,line,1.5);ctx.restore();return;
    }
    oval(x,y,5.5,6.5,a.skin,line);
    if(a.pose===16||a.pose===23&&i===1)
      fill('M'+x+' '+(y-2)+'l'+(a.pose===16?(i===0?4:-4):1)+' -11',null,a.skin,4.6);
  });
  if(a.pose===22)glyph('♥',154,117,14,'#bb5874');
  if(a.pose===1||a.pose===2)hands.slice(0,a.pose===1?1:2).forEach(([x,y])=>fill('M'+(x-2)+' '+(y-4)+'l-5-10m7 10l4-10',null,a.skin,4));
  if(a.pose===3||a.pose===4)glyph('♥',122,a.pose===4?24:160,a.pose===4?26:15,'#c87583');
  if(a.extra===10||a.pose===8){
    fill('M111 160l12 33 15-28z','#e2bb89',line,1.5);
    for(const [x,y,col] of [[114,154,'#e49aaa'],[126,148,'#e3b564'],[137,155,'#aebd8f']])glyph('✿',x,y,23,col);
  }
  if(a.extra===11){fill('M147 171l23-15 6 9-25 16z',paper,line,1.2);fill('M160 161l5 10',null,'#b75c5a',2)}
  ctx.restore();
}
