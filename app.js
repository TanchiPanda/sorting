(function(){
  var N=10;
  var barsEl=document.getElementById('bars');
  var elCmp=document.getElementById('statCmp');
  var elSwap=document.getElementById('statSwap');
  var elStatus=document.getElementById('status');
  var btnPlay=document.getElementById('btnPlay');
  var btnStep=document.getElementById('btnStep');
  var btnReset=document.getElementById('btnReset');
  var btnShuffle=document.getElementById('btnShuffle');
  var speedEl=document.getElementById('speed');
  var backEl=document.getElementById('btnBack');
  var layoutEl=document.getElementById('layout');
  var codeEl=document.getElementById('code');
  var btnToggle=document.getElementById('btnToggle');

  // FROM 参数：site-23058 表示从站内嵌入，隐藏“返回目录”按钮，避免被当成站外
  var from=new URLSearchParams(location.search).get('FROM')||'';
  if(backEl && from==='site-23058'){ backEl.style.display='none'; }

  var arr=[], steps=[], frame=0, timer=null, playing=false;
  var cmpCount=0, swapCount=0;
  var sorted=new Set();
  var activeCmp=[-1,-1], activeSwap=[-1,-1];
  var curLine=-1;

  function renderCode(){
    codeEl.innerHTML='';
    TEMPLATE.forEach(function(text,idx){
      var row=document.createElement('div');
      row.className='cl'+(idx===curLine?' on':'');
      row.textContent=text;
      codeEl.appendChild(row);
    });
  }
  function setLine(n){
    curLine=n;
    var rows=codeEl.children;
    for(var k=0;k<rows.length;k++){ rows[k].classList.toggle('on', k===curLine); }
  }

  function randomArr(){
    return Array.from({length:N},function(){return 10+Math.floor(Math.random()*80);});
  }

  function render(){
    barsEl.innerHTML='';
    var max=Math.max.apply(null,arr);
    arr.forEach(function(v,idx){
      var col=document.createElement('div');
      col.className='bar';
      var cls='';
      if(sorted.has(idx)) cls='ok';
      else if(activeSwap[0]===idx||activeSwap[1]===idx) cls='swap';
      else if(activeCmp[0]===idx||activeCmp[1]===idx) cls='cmp';
      if(cls) col.classList.add(cls);
      var num=document.createElement('div');
      num.className='num'; num.textContent=v;
      var bar=document.createElement('div');
      bar.className='col';
      bar.style.height=Math.round(v/max*240)+'px';
      col.appendChild(num); col.appendChild(bar);
      barsEl.appendChild(col);
    });
  }

  function finish(){
    stop();
    elStatus.textContent='排序完成！数组已经从小到大排好。';
    btnPlay.textContent='播放';
  }

  function applyFrame(){
    if(frame>=steps.length){finish();return;}
    var st=steps[frame];
    activeCmp=[-1,-1]; activeSwap=[-1,-1];
    if(st.line!=null) setLine(st.line);
    var msg='';
    if(st.k==='cmp'){
      cmpCount++; activeCmp=[st.i,st.j];
      msg='比较 '+arr[st.i]+' 与 '+arr[st.j]+'。';
    }else if(st.k==='swap'){
      swapCount++;
      var t=arr[st.i]; arr[st.i]=arr[st.j]; arr[st.j]=t;
      activeSwap=[st.i,st.j];
      msg='交换位置 '+(st.i+1)+' 和 '+(st.j+1)+'。';
    }else if(st.k==='place'){
      arr[st.i]=st.v;
      msg='把 '+st.v+' 放到位置 '+(st.i+1)+'。';
    }else if(st.k==='mark'){
      sorted.add(st.i);
      msg='位置 '+(st.i+1)+' 已经就位。';
    }
    if(st.note) msg=st.note;
    render();
    elCmp.textContent=cmpCount; elSwap.textContent=swapCount;
    elStatus.textContent=msg;
    frame++;
  }

  function reset(source){
    stop();
    arr=source?source.slice():randomArr();
    steps=record(arr.slice());
    frame=0; cmpCount=0; swapCount=0;
    sorted=new Set(); activeCmp=[-1,-1]; activeSwap=[-1,-1];
    curLine=-1; renderCode();
    render();
    elCmp.textContent='0'; elSwap.textContent='0';
    elStatus.textContent=INTRO_TEXT;
    btnPlay.textContent='播放';
  }

  function tick(){
    if(frame>=steps.length){finish();return;}
    applyFrame();
    if(frame>=steps.length) finish();
  }
  function start(){
    if(frame>=steps.length) return;
    playing=true; btnPlay.textContent='暂停';
    timer=setInterval(tick, Number(speedEl.value));
  }
  function stop(){
    playing=false;
    if(timer){clearInterval(timer);timer=null;}
    btnPlay.textContent='播放';
  }

  btnPlay.addEventListener('click',function(){ if(playing){stop();}else{start();} });
  btnStep.addEventListener('click',function(){ stop(); if(frame<steps.length) applyFrame(); });
  btnReset.addEventListener('click',function(){ reset(arr); });
  btnShuffle.addEventListener('click',function(){ reset(); });
  speedEl.addEventListener('input',function(){ if(playing){stop();start();} });
  btnToggle.addEventListener('click',function(){
    layoutEl.classList.toggle('folded');
    btnToggle.textContent=layoutEl.classList.contains('folded')?'展开':'折叠';
  });

  reset();
})();
