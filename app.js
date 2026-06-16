(function () {
  var clippy = document.getElementById('clippy');
  var textEl = document.getElementById('clippy-text');
  var noBtn  = document.getElementById('clippy-no');
  var yesBtn = document.getElementById('clippy-yes');
  var browL  = document.getElementById('browL');
  var browR  = document.getElementById('browR');
  var mouth  = document.getElementById('mouth');

  var states = {
    happy:    { browL:"M21 31 Q27 27 33 31", browR:"M37 31 Q43 27 49 31", mouth:"M30 54 Q35 57 40 54" },
    sly:      { browL:"M21 33 Q27 29 33 27", browR:"M37 27 Q43 29 49 33", mouth:"M30 54 Q37 56 40 53" },
    hurt:     { browL:"M21 28 Q27 32 33 30", browR:"M37 30 Q43 32 49 28", mouth:"M30 56 Q35 53 40 56" },
    excited:  { browL:"M21 29 Q27 24 33 29", browR:"M37 29 Q43 24 49 29", mouth:"M29 53 Q35 60 41 53" },
    confused: { browL:"M21 30 Q27 28 33 32", browR:"M37 28 Q43 32 49 30", mouth:"M30 55 Q33 53 36 55 Q39 57 41 55" },
    proud:    { browL:"M21 30 Q27 26 33 30", browR:"M37 30 Q43 26 49 30", mouth:"M29 53 Q35 58 41 53" },
    sleepy:   { browL:"M21 32 Q27 31 33 32", browR:"M37 32 Q43 31 49 32", mouth:"M31 55 Q35 55 39 55" },
    deadpan:  { browL:"M21 31 L33 31",       browR:"M37 31 L49 31",       mouth:"M31 55 L39 55" }
  };
  function face(s){ var f=states[s]||states.happy; browL.setAttribute('d',f.browL); browR.setAttribute('d',f.browR); mouth.setAttribute('d',f.mouth); }

  // ---- multi-step wizard flow (the annoying one) ----
  var wizard = [
    { q:"Great! First: what is your primary goal?", btns:["Ship faster","Reduce bugs","Both"], f:"excited" },
    { q:"Excellent. And how many engineers are on your team?", btns:["1-5","6-20","20+","I am the engineer"], f:"happy" },
    { q:"Almost there. On a scale of 1-10, how would you rate your current velocity?", btns:["1-3","4-6","7-9","What is velocity"], f:"confused" },
    { q:"One more thing. Do you prefer dark mode or light mode?", btns:["Dark","Light","System","I prefer floppy disks"], f:"sly" },
    { q:"Based on your answers, I recommend... Microsoft Word 97.\n\nIt ships on time. Every time.", btns:["OK"], f:"proud", final:true }
  ];
  var wizStep=0, inWizard=false;

  // idle lines shown outside wizard
  var lines = [
    { t:"It looks like you're trying to ship software. Would you like help?", f:"happy" },
    { t:"It looks like you're writing a PRD. Want me to push a PR instead? I won't read it either.", f:"sly" },
    { t:"It looks like you have 33,000 teams. Want me to close every issue as 'won't fix' and call it velocity?", f:"excited" },
    { t:"It looks like you clicked away. I have feelings, you know. (No I don't. Ship faster.)", f:"hurt" },
    { t:"In 1997 they called me annoying. In 2026 they call me an AI agent. Same paperclip, bigger invoice.", f:"sly" },
    { t:"It looks like you're reading the fine print. Bold of you. Nobody read mine in 1997 either.", f:"confused" },
    { t:"I have reviewed all 4,200 open PRs. I read none of them. Shall I approve them all?", f:"proud" },
    { t:"It looks like it's 3am somewhere. Real product teams ship at 3am. I never sleep. I cannot sleep.", f:"sleepy" }
  ];
  var idx=0, dismissed=false, fired=false, footFired=false;

  function closeClippy() {
    inWizard=false; wizStep=0; resetButtons();
    hide();
    // don't set dismissed=true — Clippy can still appear later on scroll
  }

  // Persistent × close button — always works
  var closeBtn = document.getElementById('clippy-close');
  if (closeBtn) closeBtn.addEventListener('click', closeClippy);

  // Button container — referenced by stable id, never re-queried via parentNode
  var btnContainer = document.getElementById('clippy-btns');
  var btnStyle = 'margin-top:6px;margin-right:4px;font-family:inherit;font-size:11px;background:#c0c0c0;padding:2px 8px;cursor:pointer;color:#000;border-top:1px solid #fff;border-left:1px solid #fff;border-right:1px solid #404040;border-bottom:1px solid #404040;display:inline-block';

  function setButtons(labels) {
      btnContainer.innerHTML = '';
    labels.forEach(function(label) {
      var b = document.createElement('button');
      b.textContent = label;
      b.setAttribute('style', btnStyle);
      b.addEventListener('click', function() { handleWizBtn(label); });
      btnContainer.appendChild(b);
    });
  }

  function resetButtons() {
      btnContainer.innerHTML = '';
    btnContainer.appendChild(yesBtn);
    btnContainer.appendChild(noBtn);
  }

  function handleWizBtn(label) {
    if (!inWizard) return;
    wizStep++;
    if (wizStep < wizard.length) {
      var step = wizard[wizStep];
      textEl.textContent = step.q;
      face(step.f);
      setButtons(step.btns);
      // Focus first wizard button for keyboard users
      var first = btnContainer.querySelector('button');
      if (first) first.focus();
    } else {
      inWizard = false; wizStep = 0;
      resetButtons();
      hide();
    }
  }

  function show(line){
    if (dismissed) return;
    if (line){ textEl.textContent = line.t; face(line.f); }
    clippy.classList.add('show');
  }
  function hide(){ clippy.classList.remove('show'); }

  noBtn.addEventListener('click', function(){
    if (inWizard) { closeClippy(); return; } // escape wizard immediately
    idx=(idx+1)%lines.length;
    face('hurt'); hide();
    setTimeout(function(){ show(lines[idx]); }, 650);
  });

  yesBtn.addEventListener('click', function(){
    inWizard = true; wizStep = 0;
    var step = wizard[0];
    textEl.textContent = step.q;
    face(step.f);
    setButtons(step.btns);
    var first = btnContainer.querySelector('button');
    if (first) first.focus();
  });

  // First pop: silent through hero, fires at agent section
  var trigger = document.getElementById('sec-agent');
  var footerEl = document.getElementById('sec-footer');

  function onScroll(){
    if (dismissed) return;
    if (!fired && trigger && trigger.getBoundingClientRect().top < window.innerHeight*0.6){
      fired=true; show(lines[0]);
    }
    // Footer Clippy: only when footer is actually in view (not just scrolled past)
    if (!footFired && footerEl){
      var r=footerEl.getBoundingClientRect();
      if (r.top < window.innerHeight*0.7 && r.bottom > 0){
        footFired=true;
        inWizard=false; wizStep=0; resetButtons();
        show({ t:"It looks like you've reached the bottom. There's nothing here but legal text and regret. Want me to scroll you back up and pretend this never happened?", f:"deadpan" });
      }
    }
  }
  window.addEventListener('scroll', onScroll, { passive:true });
  setTimeout(function(){ if(!fired&&!dismissed){ fired=true; show(lines[0]); } }, 6000);

  // Keyboard: Escape closes, arrow keys navigate wizard option buttons
  document.addEventListener('keydown', function(e){
    if (!clippy.classList.contains('show')) return;
    if (e.key === 'Escape') { closeClippy(); return; }
    if (inWizard && (e.key === 'ArrowRight' || e.key === 'ArrowLeft' || e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      var btns = Array.from(clippy.querySelectorAll('button:not(#clippy-close)'));
      var focused = btns.indexOf(document.activeElement);
      var next = e.key === 'ArrowRight' || e.key === 'ArrowDown'
        ? (focused + 1) % btns.length
        : (focused - 1 + btns.length) % btns.length;
      btns[next].focus();
      e.preventDefault();
    }
  });
  document.querySelectorAll('button.win').forEach(function(b){
    if (b.closest('#clippy')) return;
    if (b.classList.contains('cta-getstarted')) return; // handled by the Linear 97 easter egg
    if (b.classList.contains('cta-rundemo')) return;     // handled by the agent demo runner
    b.addEventListener('click', function(){
      if (dismissed||inWizard) return;
      idx=(idx+1)%lines.length; show(lines[idx]);
    });
  });

  // ---- "Linear 97" easter egg: Get started opens a retro workspace ----
  var l97       = document.getElementById('linear97');
  var l97List   = document.getElementById('l97-list');
  var l97Say    = document.getElementById('l97-say');
  var l97Vel    = document.getElementById('l97-vel');
  var l97Status = document.getElementById('l97-status');
  var l97Close  = document.getElementById('l97-close');
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var l97Issues = [
    ["ENG-2703", "Fix the login race condition"],
    ["ENG-2710", "Dark mode flickers on Tuesdays"],
    ["ENG-2718", "Onboarding has 14 steps, should have 3"],
    ["ENG-2725", "Search returns results from 2019"],
    ["ENG-2733", "Memory leak in the dashboard"],
    ["ENG-2741", "Customer cannot export to floppy disk"]
  ];
  var l97Quips = [
    "Marking it Won't Fix. This is called velocity.",
    "Closed. I did not read it. Neither will you.",
    "Resolved by ignoring it. A classic.",
    "Won't Fix. The bug has been promoted to a feature.",
    "Done. Accountability not included in this plan.",
    "Closed. Shipping is a state of mind."
  ];
  var l97Timers = [], l97Opener = null;

  function l97Render() {
    l97List.innerHTML = '';
    l97Issues.forEach(function(it) {
      var li = document.createElement('li');
      li.setAttribute('role', 'listitem');
      li.innerHTML = '<span class="l97-id">' + it[0] + '</span>' +
        '<span class="l97-txt">' + it[1] + '</span>' +
        '<span class="l97-chip">Open</span>';
      l97List.appendChild(li);
    });
  }

  function l97Resolve(i, vel) {
    var li = l97List.children[i];
    if (!li) return;
    li.classList.add('done');
    var chip = li.querySelector('.l97-chip');
    chip.textContent = "Won't fix";
    chip.classList.add('wontfix');
    l97Vel.textContent = vel.toLocaleString('en-US');
    l97Say.textContent = l97Quips[i % l97Quips.length];
    l97Status.textContent = (i + 1) + ' of ' + l97Issues.length + ' closed · 0 read';
  }

  function l97Finish() {
    l97Say.textContent = "Inbox zero. Velocity: MAXIMUM. Everything's Won't Fix — you're shipping faster already. You're welcome.";
    l97Status.textContent = 'Backlog cleared. Tests still for humans.';
  }

  function l97Clear() { l97Timers.forEach(clearTimeout); l97Timers = []; }

  function openL97() {
    if (!l97) return;
    l97Opener = document.activeElement;
    l97Clear();
    l97Render();
    l97Vel.textContent = '0';
    l97Say.textContent = 'It looks like you have a backlog. Resolving it now…';
    l97Status.textContent = l97Issues.length + ' open · 0 read';
    l97.hidden = false;
    if (l97Close) l97Close.focus();

    var vel = 0;
    if (reduceMotion) {
      for (var i = 0; i < l97Issues.length; i++) { vel += 900 + i * 400; l97Resolve(i, vel); }
      l97Finish();
    } else {
      l97Issues.forEach(function(_, i) {
        l97Timers.push(setTimeout(function() {
          vel += 800 + Math.floor(Math.random() * 1700);
          l97Resolve(i, vel);
          if (i === l97Issues.length - 1) l97Timers.push(setTimeout(l97Finish, 700));
        }, 650 * (i + 1)));
      });
    }
  }

  function closeL97() {
    if (!l97) return;
    l97Clear();
    l97.hidden = true;
    if (l97Opener && l97Opener.focus) l97Opener.focus();
  }

  document.querySelectorAll('.cta-getstarted').forEach(function(b) {
    b.addEventListener('click', openL97);
  });
  if (l97Close) l97Close.addEventListener('click', closeL97);
  if (l97) l97.addEventListener('click', function(e) { if (e.target === l97) closeL97(); });
  document.addEventListener('keydown', function(e) {
    if (l97 && !l97.hidden && e.key === 'Escape') { closeL97(); }
  });

  // ---- "Live demo": make the agent panel actually run ----
  var agentRun  = document.getElementById('agent-run');
  var agentMsg  = document.getElementById('agent-msg');
  var agentBar  = document.getElementById('agent-progress');
  var agentSegs = agentBar ? agentBar.querySelectorAll('i') : [];
  var agentTimers = [];
  var DONE_MSG = "<b>Examining the startup path…</b> Done! I pushed and opened a draft PR so you didn’t have to. I changed 2 files. I did not run the tests. Tests are for humans.";

  var agentSteps = [
    ["<b>Examining the startup path…</b>", 10],
    ["<b>Reading 4,200 files…</b> I will not understand any of them.", 35],
    ["<b>Writing code…</b> with the confidence of someone who will not maintain it.", 60],
    ["<b>Pushing to main…</b> opening a draft PR so you didn’t have to.", 90],
    [DONE_MSG, 100]
  ];

  function agentSetProgress(pct) {
    if (!agentBar) return;
    var filled = Math.round(pct / 10);
    for (var i = 0; i < agentSegs.length; i++) {
      agentSegs[i].classList.toggle('empty', i >= filled);
    }
    agentBar.setAttribute('aria-valuenow', pct);
  }

  function agentRunDemo() {
    if (!agentRun) return;
    agentTimers.forEach(clearTimeout); agentTimers = [];
    agentRun.disabled = true;
    agentRun.textContent = 'Running…';
    agentSetProgress(0);

    function finish() {
      agentRun.disabled = false;
      agentRun.innerHTML = '↺ Replay demo';
    }

    if (reduceMotion) {
      var last = agentSteps[agentSteps.length - 1];
      agentMsg.innerHTML = last[0];
      agentSetProgress(last[1]);
      finish();
      return;
    }
    agentSteps.forEach(function(step, i) {
      agentTimers.push(setTimeout(function() {
        agentMsg.innerHTML = step[0];
        agentSetProgress(step[1]);
        if (i === agentSteps.length - 1) finish();
      }, 750 * (i + 1)));
    });
  }
  if (agentRun) agentRun.addEventListener('click', agentRunDemo);

  // Hit counter
  var vc=document.getElementById('visitor');
  if (vc){ var n=40+Math.floor(Math.random()*9959); vc.textContent=String(n).padStart(7,'0'); }
})();
