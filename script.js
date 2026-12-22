const $ = id => document.getElementById(id);
let players = [], innings = 1, batterIndex = 0, bowlerIndex = 1;
let scores = [0,0], wickets = 0, balls = 0, target = null;
let batterPick = null, bowlerPick = null;

function show(id){['screen','game','result'].forEach(x=>$(x).classList.toggle('hidden',x!==id));}
function startMatch(){
  const a=$('player1').value.trim(), b=$('player2').value.trim();
  if(!a||!b){alert('Please enter both player names.');return;}
  if(a.toLowerCase()===b.toLowerCase()){alert('Please enter two different names.');return;}
  players=[a,b]; scores=[0,0]; innings=1; wickets=0; balls=0; target=null;
  const toss=Math.floor(Math.random()*2);
  const pick=confirm(players[toss]+' won the toss!\n\nPress OK to BAT first.\nPress Cancel to BOWL first.');
  batterIndex=pick?toss:1-toss; bowlerIndex=1-batterIndex;
  show('game'); renderTurn();
}
function renderTurn(){
  $('inningsLabel').textContent=innings+' / 2';
  $('score').textContent=scores[innings-1]+'/'+wickets;
  $('overs').textContent=Math.floor(balls/6)+'.'+(balls%6);
  $('target').textContent=target===null?'—':target;
  $('batterName').textContent=players[batterIndex];
  $('bowlerName').textContent=players[bowlerIndex];
  $('phase').textContent=innings===1?'FIRST INNINGS':'SECOND INNINGS';
  $('turnTitle').textContent=players[batterIndex]+' is batting';
  $('turnText').textContent='Batter: choose your runs. Then pass the device to the bowler.';
  $('status').textContent='Waiting for the batter to lock a choice.';
  $('scorelineText').textContent=target===null?'First innings':'Target: '+target+' runs';
  const area=$('choiceArea'); area.innerHTML='';
  [0,1,2,3,4,6].forEach(n=>{const btn=document.createElement('button');btn.className='run-btn';btn.textContent=n;btn.onclick=()=>lockBatter(n);area.appendChild(btn);});
}
function lockBatter(n){
  batterPick=n;
  $('turnTitle').textContent='Choice locked!';
  $('turnText').textContent='Pass the device to '+players[bowlerIndex]+'.';
  $('choiceArea').innerHTML='<button class="primary" id="readyBowler">BOWLER READY →</button>';
  $('readyBowler').onclick=showBowler;
  $('status').textContent='Batter choice is hidden.';
}
function showBowler(){
  $('turnTitle').textContent=players[bowlerIndex]+', your turn';
  $('turnText').textContent='Choose your delivery. The batter’s choice remains hidden.';
  $('choiceArea').innerHTML='';
  [0,1,2,3,4,6].forEach(n=>{const btn=document.createElement('button');btn.className='run-btn';btn.textContent=n;btn.onclick=()=>lockBowler(n);$('choiceArea').appendChild(btn);});
  $('status').textContent='Waiting for the bowler to lock a choice.';
}
function lockBowler(n){
  bowlerPick=n;
  $('turnTitle').textContent='Both choices locked!';
  $('turnText').textContent='Ready to reveal the ball?';
  $('choiceArea').innerHTML='<button class="primary" id="revealBtn">REVEAL THE BALL</button>';
  $('revealBtn').onclick=revealBall;
  $('status').textContent='Neither choice has been revealed yet.';
}
function revealBall(){
  balls++;
  let message=players[batterIndex]+' chose '+batterPick+' · '+players[bowlerIndex]+' chose '+bowlerPick+'. ';
  if(batterPick===bowlerPick){wickets++;message+='WICKET! The batter is out.';}
  else{scores[innings-1]+=batterPick;message+=batterPick+' run'+(batterPick===1?'':'s')+' scored!';}
  $('score').textContent=scores[innings-1]+'/'+wickets;
  $('overs').textContent=Math.floor(balls/6)+'.'+(balls%6);
  $('turnTitle').textContent=batterPick===bowlerPick?'WICKET!':'+'+batterPick+' RUNS';
  $('turnText').textContent=message;
  $('choiceArea').innerHTML='<button class="primary" id="nextBall">CONTINUE →</button>';
  $('status').textContent='Ball '+balls+' completed.';
  $('nextBall').onclick=nextBall;
}
function nextBall(){
  if(innings===2&&scores[1]>scores[0]){finish();return;}
  if(wickets>=2||balls>=12){
    if(innings===1){target=scores[0]+1;innings=2;batterIndex=1-batterIndex;bowlerIndex=1-bowlerIndex;wickets=0;balls=0;
      $('turnTitle').textContent='Innings break';
      $('turnText').textContent=players[batterIndex]+' need '+target+' runs to win.';
      $('choiceArea').innerHTML='<button class="primary" id="beginSecond">START SECOND INNINGS →</button>';
      $('beginSecond').onclick=renderTurn; $('phase').textContent='INNINGS BREAK';$('inningsLabel').textContent='2 / 2';$('target').textContent=target;$('scorelineText').textContent='Target: '+target+' runs';
      return;
    } else {finish();return;}
  }
  renderTurn();
}
function finish(){
  show('result');
  let winner=scores[0]===scores[1]?'MATCH TIED!':(scores[0]>scores[1]?players[0]+' WON!':players[1]+' WON!');
  $('winner').textContent=winner;
  $('resultDetail').textContent=scores[0]===scores[1]?'Both players finished with the same score.':(scores[0]>scores[1]?players[0]+' scored more runs.':players[1]+' chased the target successfully.');
  $('finalScores').innerHTML='<div>'+players[0]+'<strong>'+scores[0]+'</strong></div><div>'+players[1]+'<strong>'+scores[1]+'</strong></div>';
}
$('startBtn').onclick=startMatch;
$('restartBtn').onclick=()=>{if(confirm('Restart this match?'))show('screen');};
$('playAgain').onclick=()=>{show('screen');$('player1').value=players[0];$('player2').value=players[1];};
