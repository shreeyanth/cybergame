/* ==========================================================================
   CYBERPUNK SCI-FI INTERACTIVE TERMINAL - APPLICATION CONTROLLER (5-PHASE)
   ========================================================================== */

// --- SYNTHESIZER AND AUDIO CONTROLLER ---
class AudioSynth {
  constructor() {
    this.ctx = null;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  // UI focus click sound
  playTick() {
    this.init();
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1000, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(500, this.ctx.currentTime + 0.04);

    gain.gain.setValueAtTime(0.03, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.04);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.start();
    osc.stop(this.ctx.currentTime + 0.04);
  }

  playGlitch(duration = 0.15) {
    this.init();
    const bufferSize = this.ctx.sampleRate * duration;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(800, this.ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(120, this.ctx.currentTime + duration);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.06, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    noise.start();
    noise.stop(this.ctx.currentTime + duration);
  }

  // Scanning biometric low hum
  playHum(start = true) {
    this.init();
    if (start) {
      if (this.humOsc) return;
      this.humOsc = this.ctx.createOscillator();
      this.humGain = this.ctx.createGain();
      
      this.humOsc.type = 'sawtooth';
      this.humOsc.frequency.setValueAtTime(60, this.ctx.currentTime);
      
      const lowpass = this.ctx.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.setValueAtTime(90, this.ctx.currentTime);

      this.humGain.gain.setValueAtTime(0.0, this.ctx.currentTime);
      this.humGain.gain.linearRampToValueAtTime(0.1, this.ctx.currentTime + 0.1);

      this.humOsc.connect(lowpass);
      lowpass.connect(this.humGain);
      this.humGain.connect(this.ctx.destination);

      this.humOsc.start();
    } else {
      if (!this.humOsc) return;
      const currentGain = this.humGain;
      const currentOsc = this.humOsc;
      
      currentGain.gain.setValueAtTime(currentGain.gain.value, this.ctx.currentTime);
      currentGain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.1);
      
      setTimeout(() => {
        try { currentOsc.stop(); } catch(e) {}
      }, 150);

      this.humOsc = null;
      this.humGain = null;
    }
  }

  playLock() {
    this.init();
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'square';
    osc.frequency.setValueAtTime(523.25, this.ctx.currentTime); // C5
    osc.frequency.setValueAtTime(783.99, this.ctx.currentTime + 0.08); // G5

    gain.gain.setValueAtTime(0.04, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.22);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.22);
  }

  playSuccess() {
    this.init();
    const now = this.ctx.currentTime;
    const notes = [261.63, 329.63, 392.00, 523.25, 659.25, 783.99, 1046.50];
    notes.forEach((freq, index) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + (index * 0.05));

      gain.gain.setValueAtTime(0.05, now + (index * 0.05));
      gain.gain.exponentialRampToValueAtTime(0.001, now + (index * 0.05) + 0.25);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now + (index * 0.05));
      osc.stop(now + (index * 0.05) + 0.25);
    });
  }

  playFailure() {
    this.init();
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(120, this.ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(60, this.ctx.currentTime + 0.35);

    gain.gain.setValueAtTime(0.12, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.35);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.35);
  }

  // Short beep for neural node click
  playNodeBeep(index) {
    this.init();
    const freqs = [330, 440, 523, 659, 784, 880, 988, 1047, 1175, 1319, 1397, 1568, 1661, 1760, 1976, 2093];
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freqs[index % freqs.length], this.ctx.currentTime);

    gain.gain.setValueAtTime(0.06, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.2);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.2);
  }
}

const synth = new AudioSynth();

// --- STATE MANAGER ---
const AppState = {
  activeScreen: 'boot', // boot, game, player, briefing
  passcode: '4209',
  enteredCode: '',
  biometricReady: false,
  totalPhases: 10,

  // Multi-game Phase Parameters
  activePhase: 1,
  gameActive: false,
  gameLoopId: null,

  // Phase 1: Humanity Verification (CAPTCHA) Data
  captchaTargetSymbol: '',
  captchaGridCells: [],
  captchaAttempts: 3,

  // Phase 2: Breach Protocol Data
  breachMatrix: [],
  breachTargetSeq: [],
  breachBuffer: [],
  breachBufferSize: 16,
  breachActiveConstraint: { type: 'row', index: 0 },
  breachShuffleInterval: null,

  // Phase 3: Blaster Data
  packetList: [],
  packetsToDestroy: 5,
  packetsDestroyedCount: 0,
  blasterZoneRect: null,

  // Phase 4: Neural Link Data
  neuralNodes: [],
  neuralSequence: [],
  neuralPlayerInput: [],
  neuralUserTurn: false,
  neuralRoundsCompleted: 0,
  neuralRoundsRequired: 2,
  neuralSequenceLength: 4,

  // Phase 5: Frequency Sync Data
  syncTargetFreq: 0,
  syncTargetAmp: 0,
  syncLocked: false,
  syncAnimId: null,

  // Phase 6: Data Stream Interceptor Data
  streamPackets: [],
  streamTargetCode: '',
  streamIntercepted: 0,
  streamRequired: 5,
  streamLives: 3,
  streamSpawnInterval: null,
  streamZoneRect: null,

  // Phase 8: Vector Key Sync QTE Data
  qte8TargetKey: '',
  qte8SuccessCount: 0,
  qte8RequiredCount: 3,
  qte8TimeLimit: 1300,
  qte8TimerStart: 0,
  qte8AnimId: null,
  qte8Active: false,
  qte8Result: '',

  // Phase 9: Cyber Wire Connect Data
  wiresColors: ['cyan', 'magenta', 'green', 'yellow'],
  wiresLeft: [],        // { color, label, element }
  wiresRight: [],       // { color, label, element }
  wiresConnections: [], // { color, leftIdx, rightIdx }
  wiresActiveLeft: null, // Index of currently selected left terminal (or null)
  wiresLockedColors: [], // Array of colors that have been successfully matched/locked
  wiresMousePos: { x: 0, y: 0 },

  // Phase 10: Multi-Layer Core Lock Data
  rotorAngles10: [0, 0, 0],
  rotorLocked10: [false, false, false],
  rotorSpeeds10: [2.0, 2.7, 3.5],
  rotorTargetStart10: [0, 0, 0],
  rotorTargetEnd10: [0, 0, 0],
  activeLayer10: 0,
  rotorAnimId10: null,
  rotorLastTime10: 0,

  // Phase 7: Circuit Tracer Data
  circuitGrid: [],
  circuitPath: [],
  circuitStartIdx: -1,
  circuitEndIdx: -1,
  circuitCols: 6,
  circuitRows: 6,

  getProgressPercent(phaseNum) {
    return (phaseNum / this.totalPhases) * 100;
  },

  transitionTo(screenId) {
    const glitchOverlay = document.getElementById('screen-glitch-layer');
    glitchOverlay.classList.add('active');
    synth.playGlitch(0.4);

    setTimeout(() => {
      document.querySelectorAll('.screen').forEach(scr => {
        scr.classList.remove('active');
      });

      const nextScreen = document.getElementById(`screen-${screenId}`);
      if (nextScreen) {
        nextScreen.classList.add('active');
      }
      this.activeScreen = screenId;

      const headerTitle = document.getElementById('terminal-title-text');
      const headerStatus = document.getElementById('terminal-status-text');

      if (screenId === 'boot') {
        headerTitle.textContent = 'SYSTEM SECURE // ACCESS RESTRICTED';
        headerStatus.textContent = 'SEC_LEVEL: ALPHA-9';
        headerStatus.style.color = 'var(--color-magenta)';
        headerStatus.style.textShadow = 'var(--glow-magenta)';
        this.resetBootState();
      } else if (screenId === 'game') {
        headerTitle.textContent = 'DECRYPTION TERMINAL // SECURE BREACH';
        headerStatus.textContent = 'OVERRIDE: STAGES INITIALIZED';
        headerStatus.style.color = 'var(--color-yellow)';
        headerStatus.style.textShadow = 'var(--glow-yellow)';
        this.initMultiGame();
      } else if (screenId === 'player') {
        headerTitle.textContent = 'DECRYPTED STREAM // STORAGE CONTAINER X';
        headerStatus.textContent = 'PLAYBACK: RUNNING';
        headerStatus.style.color = 'var(--color-green)';
        headerStatus.style.textShadow = 'var(--glow-green)';
        this.initPlayer();
      } else if (screenId === 'briefing') {
        headerTitle.textContent = 'RESTORED BRIEFING // HAMPI EXPEDITION';
        headerStatus.textContent = 'DECRYPTED: SUCCESS';
        headerStatus.style.color = 'var(--color-cyan)';
        headerStatus.style.textShadow = 'var(--glow-cyan)';
      }

      glitchOverlay.classList.remove('active');
    }, 200);
  },

  resetBootState() {
    this.enteredCode = '';
    this.biometricReady = false;
    document.getElementById('passcode-input-display').textContent = '----';
    const authBtn = document.getElementById('btn-main-authenticate');
    authBtn.textContent = 'Awaiting Biometric Data';
    authBtn.classList.remove('ready');
    authBtn.disabled = true;

    // Reset scanner display
    document.getElementById('scan-status-text').textContent = 'Hold thumb on sensor';
    document.getElementById('fingerprint-scanner').classList.remove('scanning');

    // Make sure menu switches back to biometric view
    document.querySelectorAll('.opt-btn').forEach(btn => btn.classList.remove('active'));
    document.getElementById('btn-opt-biometric').click();
  },

  // --- MULTI-GAME ENGINE ---
  initMultiGame() {
    this.gameActive = true;
    this.activePhase = 1;

    document.getElementById('game-phase-score').textContent = `0 / ${this.totalPhases}`;
    document.getElementById('game-override-progress').style.width = '0%';

    // Toggle container views
    this.switchPhaseView(1);
    this.startPhase1();

    // Initialize animation loops
    this.lastTime = performance.now();
    if (this.gameLoopId) cancelAnimationFrame(this.gameLoopId);
    this.gameLoopId = requestAnimationFrame((t) => this.globalGameLoop(t));
  },

  switchPhaseView(phaseNum) {
    document.querySelectorAll('.game-phase').forEach(container => {
      container.classList.remove('active');
    });
    document.getElementById(`game-phase-${phaseNum}`).classList.add('active');

    const alertStatus = document.getElementById('game-alert-status');
    document.getElementById('game-phase-score').textContent = `${phaseNum - 1} / ${this.totalPhases}`;

    const phaseConfig = {
      1: { text: 'PHASE 1: CIPHER BYPASS', color: 'green' },
      2: { text: 'PHASE 2: BREACH PROTOCOL', color: 'yellow' },
      3: { text: 'PHASE 3: CORE BUSTER', color: 'magenta' },
      4: { text: 'PHASE 4: NEURAL LINK', color: 'cyan' },
      5: { text: 'PHASE 5: FREQUENCY SYNC', color: 'yellow' },
      6: { text: 'PHASE 6: DATA STREAM', color: 'magenta' },
      7: { text: 'PHASE 7: CIRCUIT TRACE', color: 'cyan' },
      8: { text: 'PHASE 8: VECTOR SYNC', color: 'green' },
      9: { text: 'PHASE 9: WIRE HARNESS', color: 'yellow' },
      10: { text: 'PHASE 10: QUANTUM OVERRIDE', color: 'cyan' }
    };
    const cfg = phaseConfig[phaseNum];
    if (cfg) {
      alertStatus.textContent = cfg.text;
      alertStatus.style.color = `var(--color-${cfg.color})`;
      alertStatus.style.textShadow = `var(--glow-${cfg.color})`;
    }
  },

  // Game tick handler for animation states
  globalGameLoop(time) {
    if (!this.gameActive) return;
    const delta = (time - this.lastTime) / 1000;
    this.lastTime = time;

    // Phase 3 Physics
    if (this.activePhase === 3) {
      this.packetList.forEach(packet => {
        packet.x += packet.vx * delta;
        packet.y += packet.vy * delta;

        // Collision bounds checking
        const padding = 18;
        if (packet.x <= padding) {
          packet.x = padding;
          packet.vx *= -1;
        } else if (packet.x >= this.blasterZoneRect.width - padding) {
          packet.x = this.blasterZoneRect.width - padding;
          packet.vx *= -1;
        }

        if (packet.y <= padding) {
          packet.y = padding;
          packet.vy *= -1;
        } else if (packet.y >= this.blasterZoneRect.height - padding) {
          packet.y = this.blasterZoneRect.height - padding;
          packet.vy *= -1;
        }

        packet.element.style.left = `${packet.x}px`;
        packet.element.style.top = `${packet.y}px`;
      });
    }

    // Phase 6 Physics (falling stream packets)
    if (this.activePhase === 6) {
      this.streamPackets.forEach(pkt => {
        if (pkt.caught || pkt.missed) return;
        pkt.y += pkt.speed * delta;
        pkt.element.style.top = `${pkt.y}px`;

        // Check if packet fell past the bottom
        if (pkt.y >= (this.streamZoneRect ? this.streamZoneRect.height : 260) - 10) {
          if (pkt.isTarget) {
            // Missed a target — lose a life
            pkt.missed = true;
            pkt.element.classList.add('missed');
            this.streamLives--;
            synth.playFailure();
            this.updateStreamHUD();

            if (this.streamLives <= 0) {
              this.resetStreamPhase();
            }
          }
          // Remove element after a beat
          setTimeout(() => { if (pkt.element.parentNode) pkt.element.remove(); }, 300);
        }
      });
      // Clean up off-screen packets
      this.streamPackets = this.streamPackets.filter(p => p.y < 300 || (!p.caught && !p.missed));
    }

    this.gameLoopId = requestAnimationFrame((t) => this.globalGameLoop(t));
  },

  // ========================================================================
  // PHASE 1: HUMANITY VERIFICATION (CAPTCHA)
  // ========================================================================
  startPhase1() {
    this.captchaAttempts = 3;
    const symbolsPool = ['⎔', '✦', '⧉', '▲', '◆', '▼', '■', '⧓'];
    
    // Pick target symbol
    this.captchaTargetSymbol = symbolsPool[Math.floor(Math.random() * symbolsPool.length)];
    document.getElementById('captcha-target-val').textContent = this.captchaTargetSymbol;

    // Reset status message
    const statusMsg = document.getElementById('captcha-status-msg');
    statusMsg.textContent = 'SELECT THE NODES AND INITIATE DECRYPTION...';
    statusMsg.style.color = 'var(--color-green)';

    // Reset attempts text
    const attText = document.getElementById('captcha-attempts-text');
    attText.textContent = `ATTEMPTS REMAINING: ${this.captchaAttempts}`;
    attText.classList.remove('danger');

    // Generate grid content: 9 cells, 3 or 4 should contain target symbol
    const targetCount = 3 + Math.floor(Math.random() * 2); // 3 or 4
    const gridIndices = [0, 1, 2, 3, 4, 5, 6, 7, 8];
    const targetIndices = [];
    
    // Pick unique target indices
    for (let i = 0; i < targetCount; i++) {
      const idx = gridIndices.splice(Math.floor(Math.random() * gridIndices.length), 1)[0];
      targetIndices.push(idx);
    }

    this.captchaGridCells = [];
    for (let i = 0; i < 9; i++) {
      let cellSymbol = '';
      const isTarget = targetIndices.includes(i);
      if (isTarget) {
        cellSymbol = this.captchaTargetSymbol;
      } else {
        // Pick any OTHER symbol
        const otherPool = symbolsPool.filter(s => s !== this.captchaTargetSymbol);
        cellSymbol = otherPool[Math.floor(Math.random() * otherPool.length)];
      }

      this.captchaGridCells.push({
        index: i,
        symbol: cellSymbol,
        isTarget: isTarget,
        selected: false,
        element: null
      });
    }

    // Build DOM Grid
    const gridContainer = document.getElementById('captcha-grid');
    gridContainer.innerHTML = '';
    
    this.captchaGridCells.forEach(cell => {
      const cellBtn = document.createElement('button');
      cellBtn.className = 'captcha-cell';
      cellBtn.textContent = cell.symbol;
      
      cellBtn.addEventListener('click', () => {
        if (!this.gameActive || this.activePhase !== 1) return;
        cell.selected = !cell.selected;
        cellBtn.classList.toggle('selected', cell.selected);
        synth.playTick();
      });

      gridContainer.appendChild(cellBtn);
      cell.element = cellBtn;
    });
  },

  handleCaptchaVerify() {
    if (!this.gameActive || this.activePhase !== 1) return;
    
    // Verify selection
    let isCorrect = true;
    this.captchaGridCells.forEach(cell => {
      // Must be selected if target, and must NOT be selected if not target
      if (cell.isTarget && !cell.selected) isCorrect = false;
      if (!cell.isTarget && cell.selected) isCorrect = false;
    });

    const statusMsg = document.getElementById('captcha-status-msg');

    if (isCorrect) {
      // Success!
      synth.playSuccess();
      statusMsg.textContent = 'HUMANITY VERIFIED. BYPASS SUCCESSFUL!';
      statusMsg.style.color = 'var(--color-green)';

      // Flash cells in victory state
      this.captchaGridCells.forEach(cell => {
        if (cell.element) {
          cell.element.classList.remove('selected');
          cell.element.classList.add('victory');
        }
      });

      document.getElementById('game-override-progress').style.width = `${this.getProgressPercent(1)}%`;
      document.getElementById('game-phase-score').textContent = `1 / ${this.totalPhases}`;

      setTimeout(() => {
        this.activePhase = 2;
        this.switchPhaseView(2);
        this.startPhase2();
      }, 1500);
    } else {
      // Incorrect guess
      synth.playFailure();
      this.captchaAttempts--;

      // Shake Terminal
      const container = document.getElementById('terminal-container');
      container.classList.add('shake-element');
      setTimeout(() => container.classList.remove('shake-element'), 300);

      // Flash cells in error state
      this.captchaGridCells.forEach(cell => {
        if (cell.element) {
          cell.element.classList.add('error');
          setTimeout(() => cell.element.classList.remove('error'), 800);
        }
      });

      // Update attempts UI
      const attText = document.getElementById('captcha-attempts-text');
      attText.textContent = `ATTEMPTS REMAINING: ${this.captchaAttempts}`;
      if (this.captchaAttempts <= 1) {
        attText.classList.add('danger');
      }

      if (this.captchaAttempts <= 0) {
        statusMsg.textContent = 'ACCESS DENIED: RE-INITIALIZING ANTI-BOT CHECK...';
        statusMsg.style.color = 'var(--color-magenta)';
        
        // Re-initialize grid after delay
        setTimeout(() => {
          this.startPhase1();
        }, 1500);
      } else {
        statusMsg.textContent = 'SIGNATURE INVALID. BOT DETECTED!';
        statusMsg.style.color = 'var(--color-magenta)';
      }
    }
  },

  // ========================================================================
  // PHASE 2: CYBERPUNK BREACH PROTOCOL (Unchanged logic)
  // ========================================================================
  startPhase2() {
    this.breachBuffer = [];
    this.breachActiveConstraint = { type: 'row', index: 0 };

    const statusMsg = document.getElementById('tuner-status-msg');
    statusMsg.textContent = 'ESTABLISHING DECRYPTION VECTOR...';
    statusMsg.style.color = 'var(--color-cyan)';

    // Generate puzzle
    const puzzle = this.generateSolvableBreach();
    this.breachMatrix = puzzle.matrix;
    this.breachTargetSeq = puzzle.targetSeq;

    // Create the DOM elements once and attach to cell objects
    const gridContainer = document.getElementById('breach-matrix-grid');
    if (gridContainer) {
      gridContainer.innerHTML = '';
      this.breachMatrix.forEach(cell => {
        const cellBtn = document.createElement('button');
        cellBtn.className = 'matrix-cell';
        cellBtn.textContent = cell.value;
        
        cellBtn.addEventListener('click', () => {
          this.handleBreachCellClick(cell);
        });
        
        gridContainer.appendChild(cellBtn);
        cell.element = cellBtn; // Store reference
      });
    }

    this.renderBreachHUD();
    this.updateBreachGrid(); // Set initial positions and classes

    // Start shuffling timer
    if (this.breachShuffleInterval) clearInterval(this.breachShuffleInterval);
    this.breachShuffleInterval = setInterval(() => {
      this.shuffleBreachGridPositions();
    }, 1500);
  },

  generateSolvableBreach() {
    const size = 4;
    const pool = ['1C', '55', '7A', 'BD', 'E9', '7F', 'FF', 'AA', '00', 'B2', '8C', '3D'];
    
    // Choose 4 unique values from pool for target sequence
    const targetSeq = [];
    const tempPool = [...pool];
    for (let i = 0; i < 4; i++) {
      const idx = Math.floor(Math.random() * tempPool.length);
      targetSeq.push(tempPool.splice(idx, 1)[0]);
    }
    
    // Generate a valid path of coordinates of length 4: Row -> Col -> Row -> Col
    let path = [];
    let success = false;
    let pathAttempts = 0;
    while (!success && pathAttempts < 100) {
      pathAttempts++;
      path = [];
      const visited = new Set();
      let r = 0;
      let c = -1;
      let possible = true;
      
      for (let i = 0; i < 4; i++) {
        if (i % 2 === 0) {
          const options = [];
          for (let tc = 0; tc < size; tc++) {
            if (tc !== c && !visited.has(`${r},${tc}`)) options.push(tc);
          }
          if (options.length === 0) { possible = false; break; }
          c = options[Math.floor(Math.random() * options.length)];
        } else {
          const options = [];
          for (let tr = 0; tr < size; tr++) {
            if (tr !== r && !visited.has(`${tr},${c}`)) options.push(tr);
          }
          if (options.length === 0) { possible = false; break; }
          r = options[Math.floor(Math.random() * options.length)];
        }
        visited.add(`${r},${c}`);
        path.push({ r, c });
      }
      if (possible) success = true;
    }
    
    if (!success) {
      path = [{ r: 0, c: 0 }, { r: 1, c: 0 }, { r: 1, c: 1 }, { r: 2, c: 1 }];
    }
    
    // Populate matrix
    const matrix = [];
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const pathIdx = path.findIndex(p => p.r === r && p.c === c);
        let val = '';
        if (pathIdx !== -1) {
          val = targetSeq[pathIdx];
        } else {
          const nonTargetPool = pool.filter(pVal => !targetSeq.includes(pVal));
          val = nonTargetPool[Math.floor(Math.random() * nonTargetPool.length)];
        }
        matrix.push({
          row: r,
          col: c,
          value: val,
          used: false
        });
      }
    }
    
    return { matrix, targetSeq };
  },

  getMatchedPrefixLength() {
    const buffer = this.breachBuffer;
    const target = this.breachTargetSeq;
    
    for (let len = Math.min(buffer.length, target.length); len > 0; len--) {
      let match = true;
      for (let i = 0; i < len; i++) {
        if (buffer[buffer.length - len + i] !== target[i]) {
          match = false;
          break;
        }
      }
      if (match) return len;
    }
    return 0;
  },

  renderBreachHUD() {
    const targetContainer = document.getElementById('breach-target-seq');
    const bufferContainer = document.getElementById('breach-buffer-slots');
    
    if (!targetContainer) return;
    
    // Render target sequence
    targetContainer.innerHTML = '';
    const matchedLen = this.getMatchedPrefixLength();
    
    this.breachTargetSeq.forEach((val, idx) => {
      const codeSpan = document.createElement('span');
      codeSpan.className = 'seq-code';
      if (idx < matchedLen) {
        codeSpan.classList.add('completed');
      }
      codeSpan.textContent = val;
      targetContainer.appendChild(codeSpan);
    });
    
    // Render buffer slots
    if (bufferContainer) {
      bufferContainer.innerHTML = '';
      for (let i = 0; i < this.breachBufferSize; i++) {
        const slotSpan = document.createElement('span');
        slotSpan.className = 'buffer-slot';
        if (i < this.breachBuffer.length) {
          slotSpan.classList.add('filled');
          slotSpan.textContent = this.breachBuffer[i];
        } else {
          slotSpan.textContent = '';
        }
        bufferContainer.appendChild(slotSpan);
      }
    }
  },

  updateBreachGrid() {
    this.breachMatrix.forEach(cell => {
      const cellBtn = cell.element;
      if (!cellBtn) return;
      
      // Update absolute position
      cellBtn.style.left = `${cell.col * 80}px`;
      cellBtn.style.top = `${cell.row * 80}px`;
      
      // Reset classes
      cellBtn.className = 'matrix-cell';
      
      if (cell.used) {
        cellBtn.classList.add('used');
      }
    });
  },

  shuffleBreachGridPositions() {
    if (!this.gameActive || this.activePhase !== 2) return;
    
    // Create an array of all 16 position coordinates
    const positions = [];
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        positions.push({ row: r, col: c });
      }
    }
    
    // Shuffle the positions array
    for (let i = positions.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [positions[i], positions[j]] = [positions[j], positions[i]];
    }
    
    // Assign new positions to matrix cells
    this.breachMatrix.forEach((cell, idx) => {
      cell.row = positions[idx].row;
      cell.col = positions[idx].col;
    });
    
    // Update visual coordinates smoothly
    this.updateBreachGrid();
  },

  handleBreachCellClick(cell) {
    if (!this.gameActive || this.activePhase !== 2 || cell.used) return;
    
    // Process valid move
    cell.used = true;
    this.breachBuffer.push(cell.value);
    synth.playLock();
    
    this.renderBreachHUD();
    this.updateBreachGrid();
    
    const matchedLen = this.getMatchedPrefixLength();
    const statusMsg = document.getElementById('tuner-status-msg');
    
    if (matchedLen === this.breachTargetSeq.length) {
      // SUCCESS!
      this.activePhase = 3; // Block further clicks immediately
      if (this.breachShuffleInterval) {
        clearInterval(this.breachShuffleInterval);
        this.breachShuffleInterval = null;
      }
      synth.playSuccess();
      statusMsg.textContent = 'SEQUENCE UPLOAD COMPLETED. DECRYPTING PHASE 3...';
      statusMsg.style.color = 'var(--color-green)';
      
      // Highlight matching elements
      document.querySelectorAll('.matrix-cell').forEach(el => {
        el.classList.add('disabled');
      });
      
      document.getElementById('game-override-progress').style.width = `${this.getProgressPercent(2)}%`;
      document.getElementById('game-phase-score').textContent = `2 / ${this.totalPhases}`;
      
      setTimeout(() => {
        this.switchPhaseView(3);
        this.startPhase3();
      }, 1500);
      
    } else if (this.breachBuffer.length >= this.breachBufferSize) {
      // FAILURE / BUFFER OVERFLOW
      this.activePhase = 3; // Block clicks during reset
      if (this.breachShuffleInterval) {
        clearInterval(this.breachShuffleInterval);
        this.breachShuffleInterval = null;
      }
      synth.playFailure();
      
      statusMsg.textContent = 'BUFFER OVERFLOW. RE-INITIALIZING...';
      statusMsg.style.color = 'var(--color-magenta)';
      
      // Shake Terminal container
      const container = document.getElementById('terminal-container');
      container.classList.add('shake-element');
      setTimeout(() => container.classList.remove('shake-element'), 300);
      
      setTimeout(() => {
        this.activePhase = 2; // Restore state and restart phase 2
        this.startPhase2();
      }, 1500);
    }
  },

  // ========================================================================
  // PHASE 3: ARCADE PACKET CLICKER (Unchanged logic)
  // ========================================================================
  startPhase3() {
    this.packetsDestroyedCount = 0;
    this.packetList = [];

    const zone = document.getElementById('blaster-container-zone');
    zone.innerHTML = '';
    
    // Get zone rectangle size
    this.blasterZoneRect = zone.getBoundingClientRect();
    if (this.blasterZoneRect.width === 0) {
      // Fallback size if dimensions not populated yet
      this.blasterZoneRect = { width: 520, height: 250 };
    }

    // Spawn 5 packets
    for (let i = 0; i < this.packetsToDestroy; i++) {
      const packetEl = document.createElement('div');
      packetEl.className = 'cyber-packet';
      packetEl.dataset.id = i;
      
      zone.appendChild(packetEl);

      const packetObj = {
        id: i,
        element: packetEl,
        x: 40 + Math.random() * (this.blasterZoneRect.width - 80),
        y: 40 + Math.random() * (this.blasterZoneRect.height - 80),
        vx: (Math.random() > 0.5 ? 1 : -1) * (40 + Math.random() * 45),
        vy: (Math.random() > 0.5 ? 1 : -1) * (40 + Math.random() * 45),
        destroyed: false
      };

      this.packetList.push(packetObj);

      packetEl.addEventListener('click', (e) => {
        e.stopPropagation();
        this.destroyPacket(packetObj);
      });
    }

    const statusMsg = document.getElementById('blaster-status-msg');
    statusMsg.textContent = 'Packets Neutralized: 0 / 5';
    statusMsg.style.color = 'var(--color-magenta)';
  },

  destroyPacket(packet) {
    if (packet.destroyed || !this.gameActive || this.activePhase !== 3) return;

    packet.destroyed = true;
    packet.element.remove();
    this.packetsDestroyedCount++;

    synth.playLock();

    const statusMsg = document.getElementById('blaster-status-msg');
    statusMsg.textContent = `Packets Neutralized: ${this.packetsDestroyedCount} / ${this.packetsToDestroy}`;

    if (this.packetsDestroyedCount === this.packetsToDestroy) {
      // Phase 3 complete — move to Phase 4
      synth.playSuccess();
      statusMsg.textContent = 'ALL PACKETS NEUTRALIZED. INITIALIZING PHASE 4...';
      statusMsg.style.color = 'var(--color-green)';

      document.getElementById('game-override-progress').style.width = `${this.getProgressPercent(3)}%`;
      document.getElementById('game-phase-score').textContent = `3 / ${this.totalPhases}`;

      setTimeout(() => {
        this.activePhase = 4;
        this.switchPhaseView(4);
        this.startPhase4();
      }, 1500);
    }
  },

  // ========================================================================
  // PHASE 4: NEURAL LINK (Grid Memory Pattern Match)
  // ========================================================================
  startPhase4() {
    this.neuralRoundsCompleted = 0;
    this.neuralPlayerInput = [];
    this.neuralUserTurn = false;

    // Build 4x4 grid
    const gridContainer = document.getElementById('neural-matrix-grid');
    gridContainer.innerHTML = '';
    this.neuralNodes = [];

    for (let i = 0; i < 16; i++) {
      const nodeEl = document.createElement('div');
      nodeEl.className = 'neural-node';
      nodeEl.dataset.index = i;

      nodeEl.addEventListener('click', () => {
        this.handleNeuralNodeClick(i);
      });

      gridContainer.appendChild(nodeEl);
      this.neuralNodes.push(nodeEl);
    }

    const statusMsg = document.getElementById('neural-status-msg');
    statusMsg.textContent = `ROUND ${this.neuralRoundsCompleted + 1} OF ${this.neuralRoundsRequired}: WATCH THE PATTERN...`;
    statusMsg.style.color = 'var(--color-yellow)';

    // Generate first round pattern
    this.startNeuralRound();
  },

  startNeuralRound() {
    this.neuralPlayerInput = [];
    this.neuralUserTurn = false;

    // Generate random sequence of neuralSequenceLength unique indices
    const indices = [];
    while (indices.length < this.neuralSequenceLength) {
      const idx = Math.floor(Math.random() * 16);
      if (!indices.includes(idx)) indices.push(idx);
    }
    this.neuralSequence = indices;

    const statusMsg = document.getElementById('neural-status-msg');
    statusMsg.textContent = `ROUND ${this.neuralRoundsCompleted + 1}: MEMORIZE SYNAPSE PATTERN...`;
    statusMsg.style.color = 'var(--color-yellow)';

    // Reset all nodes
    this.neuralNodes.forEach(n => {
      n.classList.remove('flash', 'player-flash', 'locked', 'error');
    });

    // Flash sequence after a short delay
    setTimeout(() => {
      this.playNeuralSequence(0);
    }, 800);
  },

  playNeuralSequence(index) {
    if (!this.gameActive || this.activePhase !== 4) return;

    if (index >= this.neuralSequence.length) {
      // Done showing — player's turn
      this.neuralUserTurn = true;
      const statusMsg = document.getElementById('neural-status-msg');
      statusMsg.textContent = 'REPLICATE THE PATTERN NOW';
      statusMsg.style.color = 'var(--color-cyan)';
      return;
    }

    const nodeIdx = this.neuralSequence[index];
    const nodeEl = this.neuralNodes[nodeIdx];
    synth.playNodeBeep(nodeIdx);
    nodeEl.classList.add('flash');

    setTimeout(() => {
      nodeEl.classList.remove('flash');
      setTimeout(() => {
        this.playNeuralSequence(index + 1);
      }, 200);
    }, 500);
  },

  handleNeuralNodeClick(index) {
    if (!this.gameActive || !this.neuralUserTurn || this.activePhase !== 4) return;

    const nodeEl = this.neuralNodes[index];
    synth.playNodeBeep(index);
    nodeEl.classList.add('player-flash');
    setTimeout(() => nodeEl.classList.remove('player-flash'), 300);

    this.neuralPlayerInput.push(index);

    const step = this.neuralPlayerInput.length - 1;

    if (this.neuralPlayerInput[step] !== this.neuralSequence[step]) {
      // WRONG — error flash and retry round
      this.neuralUserTurn = false;
      synth.playFailure();

      const statusMsg = document.getElementById('neural-status-msg');
      statusMsg.textContent = 'SYNAPSE MISMATCH. RECALIBRATING...';
      statusMsg.style.color = 'var(--color-magenta)';

      // Flash all nodes red briefly
      this.neuralNodes.forEach(n => n.classList.add('error'));
      const container = document.getElementById('terminal-container');
      container.classList.add('shake-element');
      setTimeout(() => {
        container.classList.remove('shake-element');
        this.neuralNodes.forEach(n => n.classList.remove('error'));
      }, 400);

      setTimeout(() => {
        this.startNeuralRound(); // Retry same round with new pattern
      }, 1500);
      return;
    }

    // Check if full sequence matched
    if (this.neuralPlayerInput.length === this.neuralSequence.length) {
      this.neuralUserTurn = false;
      this.neuralRoundsCompleted++;
      synth.playLock();

      // Lock matched nodes green
      this.neuralSequence.forEach(idx => {
        this.neuralNodes[idx].classList.add('locked');
      });

      if (this.neuralRoundsCompleted >= this.neuralRoundsRequired) {
        // Phase 4 complete!
        synth.playSuccess();
        const statusMsg = document.getElementById('neural-status-msg');
        statusMsg.textContent = 'NEURAL LINK STABILIZED. INITIALIZING PHASE 5...';
        statusMsg.style.color = 'var(--color-green)';

        document.getElementById('game-override-progress').style.width = `${this.getProgressPercent(4)}%`;
        document.getElementById('game-phase-score').textContent = `4 / ${this.totalPhases}`;

        setTimeout(() => {
          this.activePhase = 5;
          this.switchPhaseView(5);
          this.startPhase5();
        }, 1500);
      } else {
        // More rounds to go
        const statusMsg = document.getElementById('neural-status-msg');
        statusMsg.textContent = `ROUND ${this.neuralRoundsCompleted} COMPLETE. NEXT INJECTION...`;
        statusMsg.style.color = 'var(--color-green)';

        setTimeout(() => {
          this.startNeuralRound();
        }, 1200);
      }
    }
  },

  // ========================================================================
  // PHASE 5: FREQUENCY SYNC (Oscilloscope Wave Alignment)
  // ========================================================================
  startPhase5() {
    this.syncLocked = false;

    // Generate random target values within slider ranges
    this.syncTargetFreq = 2 + Math.random() * 9;    // 2..11 (slider range 1..12)
    this.syncTargetAmp = 20 + Math.random() * 65;    // 20..85 (slider range 10..95)

    // Reset sliders to default offset positions
    document.getElementById('slider-freq').value = 4;
    document.getElementById('slider-amp').value = 30;

    const statusMsg = document.getElementById('sync-status-msg');
    statusMsg.textContent = 'SYNC STATUS: 0%';
    statusMsg.style.color = 'var(--color-magenta)';

    // Start oscilloscope render loop
    if (this.syncAnimId) cancelAnimationFrame(this.syncAnimId);
    this.renderOscilloscope();
  },

  renderOscilloscope() {
    if (!this.gameActive || this.activePhase !== 5 || this.syncLocked) return;

    const canvas = document.getElementById('oscilloscope-canvas');
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    const midY = H / 2;

    // Read slider values
    const userFreq = parseFloat(document.getElementById('slider-freq').value);
    const userAmp = parseFloat(document.getElementById('slider-amp').value);
    const targetFreq = this.syncTargetFreq;
    const targetAmp = this.syncTargetAmp;

    // Clear canvas
    ctx.fillStyle = 'rgba(0, 0, 0, 0.15)';
    ctx.fillRect(0, 0, W, H);

    // Draw center line
    ctx.strokeStyle = 'rgba(0, 240, 255, 0.1)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, midY);
    ctx.lineTo(W, midY);
    ctx.stroke();

    const time = performance.now() / 1000;

    // Draw target wave (cyan)
    ctx.strokeStyle = 'rgba(0, 240, 255, 0.6)';
    ctx.lineWidth = 2;
    ctx.shadowColor = 'rgba(0, 240, 255, 0.4)';
    ctx.shadowBlur = 6;
    ctx.beginPath();
    for (let x = 0; x < W; x++) {
      const t = (x / W) * Math.PI * 2 * 3;
      const y = midY + Math.sin(t * (targetFreq / 5) + time * 2) * targetAmp;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Draw user wave (magenta)
    ctx.strokeStyle = 'rgba(255, 0, 127, 0.8)';
    ctx.lineWidth = 2;
    ctx.shadowColor = 'rgba(255, 0, 127, 0.5)';
    ctx.shadowBlur = 8;
    ctx.beginPath();
    for (let x = 0; x < W; x++) {
      const t = (x / W) * Math.PI * 2 * 3;
      const y = midY + Math.sin(t * (userFreq / 5) + time * 2) * userAmp;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Calculate sync percentage
    const freqDiff = Math.abs(userFreq - targetFreq);
    const ampDiff = Math.abs(userAmp - targetAmp);
    const maxFreqDiff = 11; // max possible diff in freq range
    const maxAmpDiff = 85;  // max possible diff in amp range
    const freqSync = Math.max(0, 1 - freqDiff / maxFreqDiff);
    const ampSync = Math.max(0, 1 - ampDiff / maxAmpDiff);
    const syncPercent = Math.round((freqSync * ampSync) * 100);

    const statusMsg = document.getElementById('sync-status-msg');
    statusMsg.textContent = `SYNC STATUS: ${syncPercent}%`;

    if (syncPercent >= 95) {
      statusMsg.style.color = 'var(--color-green)';
    } else if (syncPercent >= 60) {
      statusMsg.style.color = 'var(--color-yellow)';
    } else {
      statusMsg.style.color = 'var(--color-magenta)';
    }

    // Check for lock
    if (freqDiff < 0.4 && ampDiff < 3) {
      this.syncLocked = true;
      synth.playSuccess();

      statusMsg.textContent = 'FREQUENCY LOCKED. INITIALIZING PHASE 6...';
      statusMsg.style.color = 'var(--color-green)';

      document.getElementById('game-override-progress').style.width = `${this.getProgressPercent(5)}%`;
      document.getElementById('game-phase-score').textContent = `5 / ${this.totalPhases}`;

      setTimeout(() => {
        this.activePhase = 6;
        this.switchPhaseView(6);
        this.startPhase6();
      }, 1500);
      return;
    }

    this.syncAnimId = requestAnimationFrame(() => this.renderOscilloscope());
  },

  // ========================================================================
  // PHASE 6: DATA STREAM INTERCEPTOR
  // ========================================================================
  startPhase6() {
    this.streamIntercepted = 0;
    this.streamLives = 3;
    this.streamPackets = [];

    const codePool = ['A7', 'B3', 'C9', 'D1', 'E5', 'F2', '0F', '3C', '7E', '9A', 'FF', '42'];
    this.streamTargetCode = codePool[Math.floor(Math.random() * codePool.length)];

    document.getElementById('stream-target-code').textContent = this.streamTargetCode;

    const zone = document.getElementById('stream-zone');
    zone.innerHTML = '';
    this.streamZoneRect = zone.getBoundingClientRect();
    if (this.streamZoneRect.width === 0) {
      this.streamZoneRect = { width: 480, height: 260 };
    }

    this.updateStreamHUD();

    const statusMsg = document.getElementById('stream-status-msg');
    statusMsg.textContent = `INTERCEPTED: 0 / ${this.streamRequired}`;
    statusMsg.style.color = 'var(--color-cyan)';

    // Spawn packets on interval
    if (this.streamSpawnInterval) clearInterval(this.streamSpawnInterval);
    this.streamSpawnInterval = setInterval(() => {
      if (!this.gameActive || this.activePhase !== 6) {
        clearInterval(this.streamSpawnInterval);
        return;
      }
      this.spawnStreamPacket();
    }, 800);

    // Spawn first immediately
    this.spawnStreamPacket();
  },

  spawnStreamPacket() {
    const zone = document.getElementById('stream-zone');
    if (!zone) return;

    const codePool = ['A7', 'B3', 'C9', 'D1', 'E5', 'F2', '0F', '3C', '7E', '9A', 'FF', '42'];
    const isTarget = Math.random() < 0.35; // ~35% chance to be target
    const value = isTarget ? this.streamTargetCode : codePool.filter(c => c !== this.streamTargetCode)[Math.floor(Math.random() * (codePool.length - 1))];

    const el = document.createElement('div');
    el.className = `stream-packet ${isTarget ? 'target' : 'decoy'}`;
    el.textContent = value;

    const xPos = 10 + Math.random() * (this.streamZoneRect.width - 80);
    el.style.left = `${xPos}px`;
    el.style.top = '-30px';

    zone.appendChild(el);

    const pkt = {
      element: el,
      isTarget: isTarget,
      value: value,
      y: -30,
      speed: 60 + Math.random() * 40, // px/sec
      caught: false,
      missed: false
    };

    this.streamPackets.push(pkt);

    el.addEventListener('click', (e) => {
      e.stopPropagation();
      this.handleStreamPacketClick(pkt);
    });
  },

  handleStreamPacketClick(pkt) {
    if (!this.gameActive || this.activePhase !== 6 || pkt.caught || pkt.missed) return;

    if (pkt.isTarget) {
      // Correct!
      pkt.caught = true;
      pkt.element.classList.add('caught');
      this.streamIntercepted++;
      synth.playLock();

      const statusMsg = document.getElementById('stream-status-msg');
      statusMsg.textContent = `INTERCEPTED: ${this.streamIntercepted} / ${this.streamRequired}`;

      setTimeout(() => { if (pkt.element.parentNode) pkt.element.remove(); }, 300);

      if (this.streamIntercepted >= this.streamRequired) {
        // Phase 6 complete!
        if (this.streamSpawnInterval) clearInterval(this.streamSpawnInterval);
        synth.playSuccess();
        statusMsg.textContent = 'STREAM SECURED. INITIALIZING PHASE 7...';
        statusMsg.style.color = 'var(--color-green)';

        document.getElementById('game-override-progress').style.width = `${this.getProgressPercent(6)}%`;
        document.getElementById('game-phase-score').textContent = `6 / ${this.totalPhases}`;

        setTimeout(() => {
          this.activePhase = 7;
          this.switchPhaseView(7);
          this.startPhase7();
        }, 1500);
      }
    } else {
      // Wrong packet! Lose a life
      pkt.missed = true;
      pkt.element.classList.add('missed');
      this.streamLives--;
      synth.playFailure();
      this.updateStreamHUD();

      const container = document.getElementById('terminal-container');
      container.classList.add('shake-element');
      setTimeout(() => container.classList.remove('shake-element'), 300);

      setTimeout(() => { if (pkt.element.parentNode) pkt.element.remove(); }, 300);

      if (this.streamLives <= 0) {
        this.resetStreamPhase();
      }
    }
  },

  updateStreamHUD() {
    const livesEl = document.getElementById('stream-lives');
    livesEl.textContent = '\u2666'.repeat(Math.max(0, this.streamLives)) + '\u2022'.repeat(Math.max(0, 3 - this.streamLives));
    if (this.streamLives <= 1) {
      livesEl.style.color = 'var(--color-magenta)';
    } else {
      livesEl.style.color = '';
    }
  },

  resetStreamPhase() {
    if (this.streamSpawnInterval) clearInterval(this.streamSpawnInterval);

    const statusMsg = document.getElementById('stream-status-msg');
    statusMsg.textContent = 'INTEGRITY LOST. RE-INITIALIZING...';
    statusMsg.style.color = 'var(--color-magenta)';

    const container = document.getElementById('terminal-container');
    container.classList.add('shake-element');
    setTimeout(() => container.classList.remove('shake-element'), 300);

    setTimeout(() => {
      this.startPhase6();
    }, 1800);
  },

  // ========================================================================
  // PHASE 7: CIRCUIT TRACER (Pathfinding Grid)
  // ========================================================================
  startPhase7() {
    this.circuitPath = [];
    const cols = this.circuitCols;
    const rows = this.circuitRows;
    const total = cols * rows;

    // Generate grid
    this.circuitGrid = [];
    for (let i = 0; i < total; i++) {
      this.circuitGrid.push({
        index: i,
        row: Math.floor(i / cols),
        col: i % cols,
        blocked: false,
        element: null
      });
    }

    // Place start (top-left area) and end (bottom-right area)
    this.circuitStartIdx = Math.floor(Math.random() * 2) * cols + Math.floor(Math.random() * 2);
    this.circuitEndIdx = (rows - 1 - Math.floor(Math.random() * 2)) * cols + (cols - 1 - Math.floor(Math.random() * 2));

    // Block ~30% of cells randomly (not start/end)
    const blockCount = Math.floor(total * 0.30);
    let blocked = 0;
    const attempts = new Set();
    while (blocked < blockCount && attempts.size < total * 3) {
      const idx = Math.floor(Math.random() * total);
      attempts.add(idx);
      if (idx === this.circuitStartIdx || idx === this.circuitEndIdx) continue;
      if (this.circuitGrid[idx].blocked) continue;
      this.circuitGrid[idx].blocked = true;
      blocked++;
    }

    // Verify a path exists with BFS; if not, unblock cells along a path
    if (!this.circuitBFS(this.circuitStartIdx, this.circuitEndIdx)) {
      this.circuitForceValidPath();
    }

    // Build DOM
    const gridContainer = document.getElementById('circuit-grid');
    gridContainer.innerHTML = '';

    this.circuitGrid.forEach((cell, i) => {
      const nodeEl = document.createElement('div');
      nodeEl.className = 'circuit-node';

      if (i === this.circuitStartIdx) {
        nodeEl.classList.add('start-node');
        nodeEl.textContent = 'START';
      } else if (i === this.circuitEndIdx) {
        nodeEl.classList.add('end-node');
        nodeEl.textContent = 'EXIT';
      } else if (cell.blocked) {
        nodeEl.classList.add('blocked');
      }

      nodeEl.addEventListener('click', () => this.handleCircuitClick(i));
      gridContainer.appendChild(nodeEl);
      cell.element = nodeEl;
    });

    // Highlight start as first step hint
    this.circuitGrid[this.circuitStartIdx].element.classList.add('adjacent-hint');

    const statusMsg = document.getElementById('circuit-status-msg');
    statusMsg.textContent = 'CLICK THE START NODE TO BEGIN TRACING';
    statusMsg.style.color = 'var(--color-cyan)';
  },

  circuitBFS(startIdx, endIdx) {
    const cols = this.circuitCols;
    const total = this.circuitGrid.length;
    const visited = new Set();
    const queue = [startIdx];
    visited.add(startIdx);

    while (queue.length > 0) {
      const curr = queue.shift();
      if (curr === endIdx) return true;

      const neighbors = this.getCircuitNeighbors(curr);
      for (const n of neighbors) {
        if (!visited.has(n) && !this.circuitGrid[n].blocked) {
          visited.add(n);
          queue.push(n);
        }
      }
    }
    return false;
  },

  circuitForceValidPath() {
    // Simple: carve a manhattan-ish path from start to end
    const cols = this.circuitCols;
    let curr = this.circuitStartIdx;
    const endRow = this.circuitGrid[this.circuitEndIdx].row;
    const endCol = this.circuitGrid[this.circuitEndIdx].col;

    while (curr !== this.circuitEndIdx) {
      this.circuitGrid[curr].blocked = false;
      const cRow = this.circuitGrid[curr].row;
      const cCol = this.circuitGrid[curr].col;

      if (cRow < endRow) {
        curr = (cRow + 1) * cols + cCol;
      } else if (cRow > endRow) {
        curr = (cRow - 1) * cols + cCol;
      } else if (cCol < endCol) {
        curr = cRow * cols + (cCol + 1);
      } else if (cCol > endCol) {
        curr = cRow * cols + (cCol - 1);
      }
    }
    this.circuitGrid[curr].blocked = false;
  },

  getCircuitNeighbors(idx) {
    const cols = this.circuitCols;
    const row = Math.floor(idx / cols);
    const col = idx % cols;
    const neighbors = [];

    if (row > 0) neighbors.push(idx - cols);                  // up
    if (row < this.circuitRows - 1) neighbors.push(idx + cols); // down
    if (col > 0) neighbors.push(idx - 1);                     // left
    if (col < cols - 1) neighbors.push(idx + 1);              // right

    return neighbors;
  },

  handleCircuitClick(idx) {
    if (!this.gameActive || this.activePhase !== 7) return;
    const cell = this.circuitGrid[idx];
    if (cell.blocked) return;

    const statusMsg = document.getElementById('circuit-status-msg');

    // First click must be start node
    if (this.circuitPath.length === 0) {
      if (idx !== this.circuitStartIdx) {
        statusMsg.textContent = 'CLICK THE START NODE FIRST';
        statusMsg.style.color = 'var(--color-magenta)';
        return;
      }
      this.circuitPath.push(idx);
      cell.element.classList.add('traced', 'head');
      synth.playTick();
      this.highlightCircuitAdjacent();
      statusMsg.textContent = 'TRACE PATH TO EXIT NODE';
      statusMsg.style.color = 'var(--color-cyan)';
      return;
    }

    // Allow clicking the last node to undo
    if (this.circuitPath.length > 1 && idx === this.circuitPath[this.circuitPath.length - 2]) {
      // Undo last step
      const removed = this.circuitPath.pop();
      const removedCell = this.circuitGrid[removed];
      removedCell.element.classList.remove('traced', 'head');
      synth.playTick();

      // Update head
      const newHead = this.circuitPath[this.circuitPath.length - 1];
      this.circuitGrid.forEach(c => c.element.classList.remove('head'));
      this.circuitGrid[newHead].element.classList.add('head');
      this.highlightCircuitAdjacent();
      return;
    }

    // Must be adjacent to current head
    const head = this.circuitPath[this.circuitPath.length - 1];
    const neighbors = this.getCircuitNeighbors(head);
    if (!neighbors.includes(idx)) return;

    // Can't revisit
    if (this.circuitPath.includes(idx)) return;

    // Valid move
    this.circuitPath.push(idx);
    synth.playNodeBeep(idx % 16);

    // Update visuals
    this.circuitGrid.forEach(c => c.element.classList.remove('head'));
    cell.element.classList.add('traced', 'head');
    this.highlightCircuitAdjacent();

    // Check if reached end
    if (idx === this.circuitEndIdx) {
      // Phase 7 complete!
      synth.playSuccess();
      statusMsg.textContent = 'CIRCUIT COMPLETE. INITIALIZING PHASE 8...';
      statusMsg.style.color = 'var(--color-green)';

      // Flash victory path
      this.circuitPath.forEach(pIdx => {
        this.circuitGrid[pIdx].element.classList.add('victory-path');
      });

      document.getElementById('game-override-progress').style.width = `${this.getProgressPercent(7)}%`;
      document.getElementById('game-phase-score').textContent = `7 / ${this.totalPhases}`;

      setTimeout(() => {
        this.activePhase = 8;
        this.switchPhaseView(8);
        this.startPhase8();
      }, 1500);
    }
  },

  highlightCircuitAdjacent() {
    // Clear previous hints
    this.circuitGrid.forEach(c => c.element.classList.remove('adjacent-hint'));

    if (this.circuitPath.length === 0) return;
    const head = this.circuitPath[this.circuitPath.length - 1];
    const neighbors = this.getCircuitNeighbors(head);

    neighbors.forEach(nIdx => {
      if (!this.circuitGrid[nIdx].blocked && !this.circuitPath.includes(nIdx)) {
        this.circuitGrid[nIdx].element.classList.add('adjacent-hint');
      }
    });
  },

  // ========================================================================
  // PHASE 8: VECTOR KEY SYNC (Single-Key QTE)
  // ========================================================================
  startPhase8() {
    this.qte8SuccessCount = 0;
    this.qte8RequiredCount = 3;
    this.qte8TimeLimit = 1300;
    this.qte8Result = '';
    this.qte8Active = false;

    const statusMsg = document.getElementById('qte-status-msg-8');
    statusMsg.textContent = 'VECTOR LOCKS BYPASSED: 0 / 3';
    statusMsg.style.color = 'var(--color-cyan)';

    this.spawnQTE8Prompt();
  },

  spawnQTE8Prompt() {
    const keys = ['W', 'A', 'S', 'D'];
    this.qte8TargetKey = keys[Math.floor(Math.random() * keys.length)];
    this.qte8TimerStart = performance.now();
    this.qte8Active = true;
    this.qte8Result = '';

    if (this.qte8AnimId) cancelAnimationFrame(this.qte8AnimId);
    this.qte8AnimId = requestAnimationFrame(() => this.drawQTE8());
  },

  drawQTE8() {
    if (!this.gameActive || this.activePhase !== 8) return;

    const canvas = document.getElementById('qte-canvas-8');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    const cx = W / 2;
    const cy = H / 2;
    ctx.clearRect(0, 0, W, H);

    const elapsed = performance.now() - this.qte8TimerStart;
    const progress = Math.min(elapsed / this.qte8TimeLimit, 1.0);
    const remaining = 1.0 - progress;

    // Check timeout
    if (this.qte8Active && progress >= 1.0) {
      this.qte8Active = false;
      this.qte8Result = 'timeout';
      synth.playFailure();
      this.qte8SuccessCount = 0;

      const statusMsg = document.getElementById('qte-status-msg-8');
      statusMsg.textContent = 'TIMEOUT! VECTOR LOCKS RESET!';
      statusMsg.style.color = 'var(--color-magenta)';

      const container = document.getElementById('terminal-container');
      container.classList.add('shake-element');
      setTimeout(() => container.classList.remove('shake-element'), 300);

      setTimeout(() => {
        statusMsg.textContent = 'VECTOR LOCKS BYPASSED: 0 / 3';
        statusMsg.style.color = 'var(--color-cyan)';
        this.spawnQTE8Prompt();
      }, 1200);
      // Draw final frame with red
      this.drawQTE8Frame(ctx, cx, cy, 0, 'timeout');
      return;
    }

    if (this.qte8Result === 'success') {
      this.drawQTE8Frame(ctx, cx, cy, 0, 'success');
      return;
    }
    if (this.qte8Result === 'wrong') {
      this.drawQTE8Frame(ctx, cx, cy, 0, 'wrong');
      return;
    }

    this.drawQTE8Frame(ctx, cx, cy, remaining, 'active');
    this.qte8AnimId = requestAnimationFrame(() => this.drawQTE8());
  },

  drawQTE8Frame(ctx, cx, cy, remaining, state) {
    const radius = 90;

    // Outer ring background
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, 2 * Math.PI);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.lineWidth = 10;
    ctx.stroke();

    // Timer ring (shrinks clockwise)
    if (state === 'active') {
      const endAngle = -Math.PI / 2 + remaining * 2 * Math.PI;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, -Math.PI / 2, endAngle);
      const timerColor = remaining > 0.4 ? '#00ffff' : (remaining > 0.2 ? '#ffb700' : '#ff007f');
      ctx.strokeStyle = timerColor;
      ctx.lineWidth = 10;
      ctx.shadowBlur = 12;
      ctx.shadowColor = timerColor;
      ctx.stroke();
      ctx.shadowBlur = 0;
    } else if (state === 'success') {
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, 2 * Math.PI);
      ctx.strokeStyle = '#39ff14';
      ctx.lineWidth = 10;
      ctx.shadowBlur = 15;
      ctx.shadowColor = '#39ff14';
      ctx.stroke();
      ctx.shadowBlur = 0;
    } else {
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, 2 * Math.PI);
      ctx.strokeStyle = '#ff007f';
      ctx.lineWidth = 10;
      ctx.shadowBlur = 15;
      ctx.shadowColor = '#ff007f';
      ctx.stroke();
      ctx.shadowBlur = 0;
    }

    // Key character in center
    const keyColor = state === 'success' ? '#39ff14' : (state === 'active' ? '#00ffff' : '#ff007f');
    ctx.font = 'bold 72px Orbitron, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = keyColor;
    ctx.shadowBlur = 20;
    ctx.shadowColor = keyColor;
    ctx.fillText(this.qte8TargetKey, cx, cy);
    ctx.shadowBlur = 0;

    // Success dots at bottom
    for (let i = 0; i < this.qte8RequiredCount; i++) {
      const dotX = cx - 30 + i * 30;
      const dotY = cy + radius + 25;
      ctx.beginPath();
      ctx.arc(dotX, dotY, 5, 0, 2 * Math.PI);
      ctx.fillStyle = i < this.qte8SuccessCount ? '#39ff14' : 'rgba(255, 255, 255, 0.15)';
      if (i < this.qte8SuccessCount) {
        ctx.shadowBlur = 6;
        ctx.shadowColor = '#39ff14';
      }
      ctx.fill();
      ctx.shadowBlur = 0;
    }
  },

  handleQTE8KeyPress(key) {
    if (!this.gameActive || this.activePhase !== 8 || !this.qte8Active) return;

    this.qte8Active = false;
    if (this.qte8AnimId) cancelAnimationFrame(this.qte8AnimId);

    if (key.toUpperCase() === this.qte8TargetKey) {
      // Correct!
      synth.playLock();
      this.qte8SuccessCount++;
      this.qte8Result = 'success';

      const statusMsg = document.getElementById('qte-status-msg-8');
      statusMsg.textContent = `VECTOR LOCKS BYPASSED: ${this.qte8SuccessCount} / 3`;
      statusMsg.style.color = 'var(--color-green)';

      // Draw success frame
      const canvas = document.getElementById('qte-canvas-8');
      if (canvas) {
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        this.drawQTE8Frame(ctx, canvas.width / 2, canvas.height / 2, 0, 'success');
      }

      if (this.qte8SuccessCount >= this.qte8RequiredCount) {
        statusMsg.textContent = 'VECTOR SYNC COMPLETE. BYPASS GRANTED!';
        statusMsg.style.color = 'var(--color-green)';

        document.getElementById('game-override-progress').style.width = `${this.getProgressPercent(8)}%`;
        document.getElementById('game-phase-score').textContent = `8 / ${this.totalPhases}`;

        setTimeout(() => {
          this.activePhase = 9;
          this.switchPhaseView(9);
          this.startPhase9();
        }, 1500);
      } else {
        // Decrease time limit for difficulty
        this.qte8TimeLimit = Math.max(600, this.qte8TimeLimit - 200);
        setTimeout(() => {
          this.spawnQTE8Prompt();
        }, 800);
      }
    } else {
      // Wrong key!
      synth.playFailure();
      this.qte8SuccessCount = 0;
      this.qte8TimeLimit = 1300;
      this.qte8Result = 'wrong';

      const statusMsg = document.getElementById('qte-status-msg-8');
      statusMsg.textContent = 'WRONG KEY! VECTOR LOCKS RESET!';
      statusMsg.style.color = 'var(--color-magenta)';

      // Draw error frame
      const canvas = document.getElementById('qte-canvas-8');
      if (canvas) {
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        this.drawQTE8Frame(ctx, canvas.width / 2, canvas.height / 2, 0, 'wrong');
      }

      const container = document.getElementById('terminal-container');
      container.classList.add('shake-element');
      setTimeout(() => container.classList.remove('shake-element'), 300);

      setTimeout(() => {
        statusMsg.textContent = 'VECTOR LOCKS BYPASSED: 0 / 3';
        statusMsg.style.color = 'var(--color-cyan)';
        this.spawnQTE8Prompt();
      }, 1200);
    }
  },

  // ========================================================================
  // PHASE 9: CYBER WIRE CONNECT
  // ========================================================================
  startPhase9() {
    this.wiresConnections = [];
    this.wiresActiveLeft = null;
    this.wiresLockedColors = [];

    const statusMsg = document.getElementById('wires-status-msg-9');
    if (statusMsg) {
      statusMsg.textContent = 'CONNECT THE NEON TERMINALS...';
      statusMsg.style.color = 'var(--color-cyan)';
    }

    // Randomize colors for left and right columns
    const colorsLeft = [...this.wiresColors];
    const colorsRight = [...this.wiresColors];
    
    // Shuffle helper
    const shuffleArray = (arr) => {
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
    };
    shuffleArray(colorsLeft);
    shuffleArray(colorsRight);

    // Dynamic high-tech labels
    const labelsLeft = ['NODE-A7', 'NODE-F2', 'NODE-BD', 'NODE-3D'];
    const labelsRight = ['PORT-01', 'PORT-02', 'PORT-03', 'PORT-04'];
    shuffleArray(labelsLeft);
    shuffleArray(labelsRight);

    this.wiresLeft = colorsLeft.map((color, i) => ({
      color: color,
      label: labelsLeft[i],
      element: null
    }));

    this.wiresRight = colorsRight.map((color, i) => ({
      color: color,
      label: labelsRight[i],
      element: null
    }));

    this.buildWiresUI9();
    this.startWiresLoop9();
  },

  buildWiresUI9() {
    const leftCol = document.getElementById('wires-left-cols-9');
    const rightCol = document.getElementById('wires-right-cols-9');

    if (!leftCol || !rightCol) return;

    leftCol.innerHTML = '';
    rightCol.innerHTML = '';

    // Build left column terminals
    this.wiresLeft.forEach((term, i) => {
      const termEl = document.createElement('button');
      termEl.className = `wire-terminal left-term ${term.color}`;
      
      const labelEl = document.createElement('span');
      labelEl.className = 'terminal-label';
      labelEl.textContent = term.label;
      
      const portEl = document.createElement('span');
      portEl.className = 'terminal-port';

      termEl.appendChild(labelEl);
      termEl.appendChild(portEl);

      termEl.addEventListener('click', () => this.handleLeftTerminalClick(i));

      leftCol.appendChild(termEl);
      term.element = termEl;
    });

    // Build right column terminals
    this.wiresRight.forEach((term, i) => {
      const termEl = document.createElement('button');
      termEl.className = `wire-terminal right-term ${term.color}`;
      
      const labelEl = document.createElement('span');
      labelEl.className = 'terminal-label';
      labelEl.textContent = term.label;
      
      const portEl = document.createElement('span');
      portEl.className = 'terminal-port';

      termEl.appendChild(labelEl);
      termEl.appendChild(portEl);

      termEl.addEventListener('click', () => this.handleRightTerminalClick(i));

      rightCol.appendChild(termEl);
      term.element = termEl;
    });
  },

  handleLeftTerminalClick(idx) {
    if (!this.gameActive || this.activePhase !== 9) return;
    const term = this.wiresLeft[idx];

    // If already locked, ignore
    if (this.wiresLockedColors.includes(term.color)) return;

    synth.playTick();

    // Toggle active state
    if (this.wiresActiveLeft === idx) {
      // De-select
      term.element.classList.remove('active-term');
      this.wiresActiveLeft = null;
    } else {
      // De-select previously active
      if (this.wiresActiveLeft !== null) {
        this.wiresLeft[this.wiresActiveLeft].element.classList.remove('active-term');
      }
      this.wiresActiveLeft = idx;
      term.element.classList.add('active-term');
    }
  },

  handleRightTerminalClick(idx) {
    if (!this.gameActive || this.activePhase !== 9) return;
    if (this.wiresActiveLeft === null) return; // Must select a left terminal first

    const leftTerm = this.wiresLeft[this.wiresActiveLeft];
    const rightTerm = this.wiresRight[idx];

    // If right terminal is already connected/locked, ignore
    if (this.wiresLockedColors.includes(rightTerm.color)) return;

    leftTerm.element.classList.remove('active-term');
    const selectedLeftIdx = this.wiresActiveLeft;
    this.wiresActiveLeft = null;

    if (leftTerm.color === rightTerm.color) {
      // CORRECT MATCH!
      synth.playLock();
      this.wiresLockedColors.push(leftTerm.color);

      // Lock terminals in green success styling (class locked)
      leftTerm.element.classList.add('locked');
      rightTerm.element.classList.add('locked');

      // Record connection
      this.wiresConnections.push({
        color: leftTerm.color,
        leftIdx: selectedLeftIdx,
        rightIdx: idx
      });

      const statusMsg = document.getElementById('wires-status-msg-9');

      if (this.wiresLockedColors.length === this.wiresColors.length) {
        // ALL CONNECTED AND MATCHED!
        synth.playSuccess();
        if (statusMsg) {
          statusMsg.textContent = 'WIRE HARNESS SYNCED. BYPASS GRANTED!';
          statusMsg.style.color = 'var(--color-green)';
        }

        document.getElementById('game-override-progress').style.width = `${this.getProgressPercent(9)}%`;
        document.getElementById('game-phase-score').textContent = `9 / ${this.totalPhases}`;

        setTimeout(() => {
          this.activePhase = 10;
          this.switchPhaseView(10);
          this.startPhase10();
        }, 1500);
      } else {
        if (statusMsg) {
          statusMsg.textContent = `TERMINAL MATCHED. SECURING REMAINING LINK...`;
          statusMsg.style.color = 'var(--color-green)';
        }
        setTimeout(() => {
          if (this.activePhase === 9 && statusMsg) {
            statusMsg.textContent = 'CONNECT THE NEON TERMINALS...';
            statusMsg.style.color = 'var(--color-cyan)';
          }
        }, 1000);
      }
    } else {
      // MISMATCH! Short circuit fail
      synth.playFailure();

      // Shock/Shake container
      const container = document.getElementById('terminal-container');
      if (container) {
        container.classList.add('shake-element');
        setTimeout(() => container.classList.remove('shake-element'), 300);
      }

      // Flash terminals red
      leftTerm.element.classList.add('error');
      rightTerm.element.classList.add('error');

      const statusMsg = document.getElementById('wires-status-msg-9');
      if (statusMsg) {
        statusMsg.textContent = 'SHORT CIRCUIT! MISMATCH DETECTED!';
        statusMsg.style.color = 'var(--color-magenta)';
      }

      // Reset all connections
      setTimeout(() => {
        leftTerm.element.classList.remove('error');
        rightTerm.element.classList.remove('error');
        this.resetWiresPhase();
      }, 1000);
    }
  },

  resetWiresPhase() {
    // Remove locked and error classes
    this.wiresLeft.forEach(t => {
      if (t.element) t.element.className = `wire-terminal left-term ${t.color}`;
    });
    this.wiresRight.forEach(t => {
      if (t.element) t.element.className = `wire-terminal right-term ${t.color}`;
    });

    this.wiresConnections = [];
    this.wiresLockedColors = [];
    this.wiresActiveLeft = null;

    const statusMsg = document.getElementById('wires-status-msg-9');
    if (statusMsg) {
      statusMsg.textContent = 'CONNECT THE NEON TERMINALS...';
      statusMsg.style.color = 'var(--color-cyan)';
    }
  },

  startWiresLoop9() {
    const render = () => {
      if (!this.gameActive || this.activePhase !== 9) return;
      this.drawWiresCanvas();
      requestAnimationFrame(render);
    };
    requestAnimationFrame(render);
  },

  drawWiresCanvas() {
    const canvas = document.getElementById('wires-canvas-9');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    // Get position helpers relative to canvas parent
    const canvasRect = canvas.getBoundingClientRect();

    const getPortCoords = (termEl) => {
      if (!termEl) return { x: 0, y: 0 };
      const portEl = termEl.querySelector('.terminal-port');
      if (!portEl) return { x: 0, y: 0 };
      const r = portEl.getBoundingClientRect();
      
      // Calculate coordinates relative to canvas wrapper top-left
      const x = (r.left + r.width / 2) - canvasRect.left;
      const y = (r.top + r.height / 2) - canvasRect.top;
      return { x, y };
    };

    // Draw completed connections
    this.wiresConnections.forEach(conn => {
      const leftTerm = this.wiresLeft[conn.leftIdx];
      const rightTerm = this.wiresRight[conn.rightIdx];

      const start = getPortCoords(leftTerm.element);
      const end = getPortCoords(rightTerm.element);

      this.drawWireLine(ctx, start, end, conn.color);
    });

    // Draw active drawing preview line
    if (this.wiresActiveLeft !== null) {
      const leftTerm = this.wiresLeft[this.wiresActiveLeft];
      const start = getPortCoords(leftTerm.element);
      const end = this.wiresMousePos;

      this.drawWireLine(ctx, start, end, leftTerm.color);
    }
  },

  drawWireLine(ctx, start, end, color) {
    const colorsMap = {
      cyan: 'rgba(0, 255, 255, 0.95)',
      magenta: 'rgba(255, 0, 127, 0.95)',
      green: 'rgba(57, 255, 20, 0.95)',
      yellow: 'rgba(255, 183, 0, 0.95)'
    };
    const glowColorsMap = {
      cyan: 'rgba(0, 255, 255, 0.65)',
      magenta: 'rgba(255, 0, 127, 0.65)',
      green: 'rgba(57, 255, 20, 0.65)',
      yellow: 'rgba(255, 183, 0, 0.65)'
    };

    const lineCol = colorsMap[color] || 'white';
    const glowCol = glowColorsMap[color] || 'white';

    ctx.beginPath();
    ctx.moveTo(start.x, start.y);

    // Draw bezier curve: control points at x + W/3 and x - W/3
    const midX = (start.x + end.x) / 2;
    const cp1x = start.x + Math.abs(midX - start.x) * 0.8;
    const cp1y = start.y;
    const cp2x = end.x - Math.abs(end.x - midX) * 0.8;
    const cp2y = end.y;

    ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, end.x, end.y);

    // Neon Glow styling
    ctx.lineWidth = 4;
    ctx.strokeStyle = lineCol;
    ctx.lineCap = 'round';
    ctx.shadowBlur = 8;
    ctx.shadowColor = glowCol;
    ctx.stroke();

    // Inner core wire line (adds premium brightness look)
    ctx.shadowBlur = 0;
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = 'white';
    ctx.stroke();
  },

  // ========================================================================
  // PHASE 10: MULTI-LAYER QUANTUM LOCK (3-Layer Concentric Lock)
  // ========================================================================
  startPhase10() {
    this.activeLayer10 = 0;
    this.rotorLocked10 = [false, false, false];
    this.rotorAngles10 = [0, 0, 0];
    this.rotorSpeeds10 = [2.0, 2.7, 3.5];

    this.setupRotorTargetZone10();

    const statusMsg = document.getElementById('rotor-status-msg-10');
    statusMsg.textContent = 'CORE SECURED LAYERS: 0 / 3';
    statusMsg.style.color = 'var(--color-cyan)';

    if (this.rotorAnimId10) cancelAnimationFrame(this.rotorAnimId10);
    this.rotorLastTime10 = performance.now();
    this.rotorAnimId10 = requestAnimationFrame((t) => this.globalRotorLoop10(t));
  },

  setupRotorTargetZone10() {
    const widths = [1.0, 0.8, 0.6];
    for (let i = 0; i < 3; i++) {
      this.rotorTargetStart10[i] = Math.random() * (2 * Math.PI - widths[i]);
      this.rotorTargetEnd10[i] = this.rotorTargetStart10[i] + widths[i];
    }
  },

  globalRotorLoop10(time) {
    if (!this.gameActive || this.activePhase !== 10) return;
    const delta = (time - this.rotorLastTime10) / 1000;
    this.rotorLastTime10 = time;

    for (let i = 0; i < 3; i++) {
      if (!this.rotorLocked10[i]) {
        const dir = (i % 2 === 0) ? 1 : -1;
        this.rotorAngles10[i] = (this.rotorAngles10[i] + dir * this.rotorSpeeds10[i] * delta + 2 * Math.PI) % (2 * Math.PI);
      }
    }

    this.drawRotor10();

    this.rotorAnimId10 = requestAnimationFrame((t) => this.globalRotorLoop10(t));
  },

  drawRotor10() {
    const canvas = document.getElementById('rotor-canvas-10');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    const radii = [115, 85, 55];
    const colors = ['#00ffff', '#ffb700', '#ff007f'];

    for (let i = 0; i < 3; i++) {
      const radius = radii[i];
      const isLocked = this.rotorLocked10[i];
      const isActive = (this.activeLayer10 === i);

      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, 2 * Math.PI);
      ctx.strokeStyle = isLocked ? 'rgba(57, 255, 20, 0.08)' : 'rgba(255, 255, 255, 0.03)';
      ctx.lineWidth = 12;
      ctx.stroke();

      if (!isLocked) {
        ctx.beginPath();
        ctx.arc(cx, cy, radius, this.rotorTargetStart10[i], this.rotorTargetEnd10[i]);
        ctx.strokeStyle = isActive ? colors[i] : 'rgba(255, 255, 255, 0.1)';
        ctx.lineWidth = 12;
        if (isActive) {
          ctx.shadowBlur = 8;
          ctx.shadowColor = colors[i];
        }
        ctx.stroke();
        ctx.shadowBlur = 0;
      }

      const angle = this.rotorAngles10[i];
      const ptrX = cx + Math.cos(angle) * radius;
      const ptrY = cy + Math.sin(angle) * radius;

      ctx.beginPath();
      ctx.arc(ptrX, ptrY, 7, 0, 2 * Math.PI);
      
      if (isLocked) {
        ctx.fillStyle = '#39ff14';
        ctx.shadowBlur = 12;
        ctx.shadowColor = '#39ff14';
      } else {
        ctx.fillStyle = isActive ? colors[i] : 'rgba(255, 255, 255, 0.4)';
        if (isActive) {
          ctx.shadowBlur = 10;
          ctx.shadowColor = colors[i];
        }
      }
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    ctx.beginPath();
    ctx.arc(cx, cy, 24, 0, 2 * Math.PI);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.9)';
    ctx.strokeStyle = 'rgba(0, 240, 255, 0.2)';
    ctx.lineWidth = 2;
    ctx.fill();
    ctx.stroke();

    for (let i = 0; i < 3; i++) {
      const angle = (i * 2 * Math.PI) / 3 - Math.PI / 2;
      const nodeX = cx + Math.cos(angle) * 10;
      const nodeY = cy + Math.sin(angle) * 10;

      ctx.beginPath();
      ctx.arc(nodeX, nodeY, 3.5, 0, 2 * Math.PI);
      ctx.fillStyle = this.rotorLocked10[i] ? '#39ff14' : 'rgba(255, 255, 255, 0.15)';
      if (this.rotorLocked10[i]) {
        ctx.shadowBlur = 6;
        ctx.shadowColor = '#39ff14';
      }
      ctx.fill();
      ctx.shadowBlur = 0;
    }
  },

  handleRotorTrigger10() {
    if (!this.gameActive || this.activePhase !== 10) return;

    const layer = this.activeLayer10;
    const s = this.rotorTargetStart10[layer];
    const e = this.rotorTargetEnd10[layer];
    const angle = this.rotorAngles10[layer];

    if (angle >= s && angle <= e) {
      synth.playLock();
      this.rotorLocked10[layer] = true;
      this.activeLayer10++;

      const statusMsg = document.getElementById('rotor-status-msg-10');
      statusMsg.textContent = `CORE SECURED LAYERS: ${this.activeLayer10} / 3`;
      statusMsg.style.color = 'var(--color-green)';

      if (this.activeLayer10 >= 3) {
        cancelAnimationFrame(this.rotorAnimId10);
        this.rotorAnimId10 = null;

        statusMsg.textContent = 'ALL FIREWALL CORE LAYERS OVERRIDDEN!';
        statusMsg.style.color = 'var(--color-green)';

        document.getElementById('game-override-progress').style.width = '100%';
        document.getElementById('game-phase-score').textContent = `10 / ${this.totalPhases}`;

        setTimeout(() => {
          this.endGame(true);
        }, 1500);
      }
    } else {
      synth.playFailure();
      this.rotorLocked10 = [false, false, false];
      this.activeLayer10 = 0;
      this.setupRotorTargetZone10();

      const statusMsg = document.getElementById('rotor-status-msg-10');
      statusMsg.textContent = 'QUANTUM CORE BREAKDOWN! CONCENTRIC LOCKS RESET!';
      statusMsg.style.color = 'var(--color-magenta)';

      const container = document.getElementById('terminal-container');
      container.classList.add('shake-element');
      setTimeout(() => container.classList.remove('shake-element'), 300);
    }
  },

  // ========================================================================
  // END GAME
  // ========================================================================
  endGame(success) {
    this.gameActive = false;
    cancelAnimationFrame(this.gameLoopId);
    if (this.syncAnimId) {
      cancelAnimationFrame(this.syncAnimId);
      this.syncAnimId = null;
    }
    if (this.breachShuffleInterval) {
      clearInterval(this.breachShuffleInterval);
      this.breachShuffleInterval = null;
    }
    if (this.streamSpawnInterval) {
      clearInterval(this.streamSpawnInterval);
      this.streamSpawnInterval = null;
    }
    if (this.qte8AnimId) {
      cancelAnimationFrame(this.qte8AnimId);
      this.qte8AnimId = null;
    }
    this.qte8Active = false;
    this.wiresActiveLeft = null;
    this.wiresConnections = [];
    this.wiresLockedColors = [];
    if (this.rotorAnimId10) {
      cancelAnimationFrame(this.rotorAnimId10);
      this.rotorAnimId10 = null;
    }

    if (success) {
      synth.playSuccess();
      
      // Update override display
      document.getElementById('game-override-progress').style.width = '100%';
      document.getElementById('game-phase-score').textContent = `${this.totalPhases} / ${this.totalPhases}`;

      const alertStatus = document.getElementById('game-alert-status');
      alertStatus.textContent = 'OVERRIDE COMPLETED';
      alertStatus.style.color = 'var(--color-green)';
      alertStatus.style.textShadow = 'var(--glow-green)';

      // Glitch transition to recovered briefing message
      setTimeout(() => {
        this.transitionTo('briefing');
      }, 1200);
    } else {
      synth.playFailure();
      
      const alertStatus = document.getElementById('game-alert-status');
      alertStatus.textContent = 'OVERRIDE FAILED';
      alertStatus.style.color = 'var(--color-magenta)';
      alertStatus.style.textShadow = 'var(--glow-magenta)';

      // Trigger massive red screen scanline glitch
      const scanlines = document.getElementById('screen-scanlines');
      scanlines.classList.add('glitched');

      setTimeout(() => {
        scanlines.classList.remove('glitched');
        this.transitionTo('boot');
      }, 1500);
    }
  },

  // --- CUSTOM MEDIA PLAYER ---
  initPlayer() {
    const video = document.getElementById('local-video');
    video.currentTime = 0;
    
    // Play video stream
    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise.then(() => {
        this.updatePlayButtonIcon(true);
      }).catch(error => {
        this.updatePlayButtonIcon(false);
      });
    }
  },

  updatePlayButtonIcon(isPlaying) {
    const svgPlay = document.getElementById('svg-play');
    const svgPause = document.getElementById('svg-pause');
    if (isPlaying) {
      svgPlay.style.display = 'none';
      svgPause.style.display = 'block';
    } else {
      svgPlay.style.display = 'block';
      svgPause.style.display = 'none';
    }
  }
};

// --- BOOT PANEL ROUTING CONTROLLERS ---
document.querySelectorAll('.opt-btn').forEach(btn => {
  btn.addEventListener('click', (e) => {
    synth.playTick();

    // Reset button states
    document.querySelectorAll('.opt-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    // Switch right pane views
    const viewId = btn.dataset.view;
    document.querySelectorAll('.panel-view').forEach(v => v.classList.remove('active'));
    document.getElementById(`view-${viewId}`).classList.add('active');
  });
});

// Keypad code inputs
let passInput = '';
document.querySelectorAll('.key-btn[data-key]').forEach(btn => {
  btn.addEventListener('click', () => {
    synth.playTick();
    if (passInput.length < 4) {
      passInput += btn.dataset.key;
      document.getElementById('passcode-input-display').textContent = passInput.padEnd(4, '-');
    }
  });
});

document.getElementById('key-clear').addEventListener('click', () => {
  synth.playTick();
  passInput = '';
  document.getElementById('passcode-input-display').textContent = '----';
});

document.getElementById('key-enter').addEventListener('click', () => {
  if (passInput === AppState.passcode) {
    synth.playSuccess();
    AppState.transitionTo('player');
  } else {
    synth.playFailure();
    passInput = '';
    document.getElementById('passcode-input-display').textContent = 'ERR';
    setTimeout(() => {
      if (document.getElementById('passcode-input-display').textContent === 'ERR') {
        document.getElementById('passcode-input-display').textContent = '----';
      }
    }, 1000);
  }
});

// Fingerprint scanner variables
let scanTimer = null;
let scanProgress = 0;
let scanActive = false;
const scannerBox = document.getElementById('fingerprint-scanner');
const scanStatusText = document.getElementById('scan-status-text');

function startScanner(e) {
  if (e) e.preventDefault();
  if (scanActive) return;
  scanActive = true;
  synth.init();
  synth.playHum(true);
  scannerBox.classList.add('scanning');
  
  scanProgress = 0;
  scanStatusText.textContent = `Analyzing: 0%`;

  scanTimer = setInterval(() => {
    scanProgress += 10;
    if (scanProgress >= 100) {
      scanProgress = 100;
      clearInterval(scanTimer);
      scanTimer = null;
      scanActive = false;
      
      synth.playHum(false);
      synth.playSuccess();
      scannerBox.classList.remove('scanning');
      scanStatusText.textContent = `AUTHENTICATION COMPLETE`;
      scanStatusText.style.color = 'var(--color-green)';

      const consoleLogs = document.getElementById('terminal-console-logs');
      consoleLogs.innerHTML += `<br>[SUCCESS] Biometric details matched. Network bypass route active.`;
      consoleLogs.scrollTop = consoleLogs.scrollHeight;

      const authBtn = document.getElementById('btn-main-authenticate');
      authBtn.textContent = 'Initiate Security Hack';
      authBtn.classList.add('ready');
      authBtn.disabled = false;
    } else {
      scanStatusText.textContent = `Analyzing: ${scanProgress}%`;
      if (scanProgress % 20 === 0) {
        synth.playTick();
      }
    }
  }, 100);
}

scannerBox.addEventListener('click', startScanner);

// Final Authentication validation trigger
document.getElementById('btn-main-authenticate').addEventListener('click', () => {
  synth.playTick();
  AppState.transitionTo('game');
});

// Abort mini-game action
document.getElementById('btn-game-abort').addEventListener('click', () => {
  synth.playTick();
  AppState.endGame(false);
});

// Verify Rotor trigger action (Phase 10 only)
const rotorTriggerBtn10 = document.getElementById('btn-rotor-trigger-10');
if (rotorTriggerBtn10) {
  rotorTriggerBtn10.addEventListener('click', () => {
    AppState.handleRotorTrigger10();
  });
}

// Verify CAPTCHA action
const captchaVerifyBtn = document.getElementById('btn-captcha-verify');
if (captchaVerifyBtn) {
  captchaVerifyBtn.addEventListener('click', () => {
    AppState.handleCaptchaVerify();
  });
}


// --- CUSTOM MEDIA PLAYER CONTROLS ---
const video = document.getElementById('local-video');
const videoWrapper = document.getElementById('player-wrapper');
const playBtn = document.getElementById('btn-video-play');
const stopBtn = document.getElementById('btn-video-stop');
const rewindBtn = document.getElementById('btn-video-rewind');
const forwardBtn = document.getElementById('btn-video-forward');
const loopBtn = document.getElementById('btn-video-loop');
const loopBadge = document.getElementById('lbl-video-loop');
const muteBtn = document.getElementById('btn-video-mute');
const volumeSlider = document.getElementById('video-volume-slider');
const fullscreenBtn = document.getElementById('btn-video-fullscreen');
const scanlineToggle = document.getElementById('btn-scanline-toggle');
const timelineProgress = document.getElementById('video-scrub-progress');
const timelineBg = document.getElementById('video-scrub-bar');
const timeCurrent = document.getElementById('video-time-current');
const timeTotal = document.getElementById('video-time-total');
const screenScanlines = document.getElementById('screen-scanlines');

playBtn.addEventListener('click', () => {
  synth.playTick();
  if (video.paused) {
    video.play();
  } else {
    video.pause();
  }
});

video.addEventListener('play', () => {
  AppState.updatePlayButtonIcon(true);
});

video.addEventListener('pause', () => {
  AppState.updatePlayButtonIcon(false);
});

rewindBtn.addEventListener('click', () => {
  synth.playTick();
  video.currentTime = Math.max(0, video.currentTime - 10);
});

forwardBtn.addEventListener('click', () => {
  synth.playTick();
  video.currentTime = Math.min(video.duration, video.currentTime + 10);
});

stopBtn.addEventListener('click', () => {
  synth.playTick();
  video.pause();
  video.currentTime = 0;
  AppState.transitionTo('boot');
});

loopBtn.addEventListener('click', () => {
  synth.playTick();
  video.loop = !video.loop;
  if (video.loop) {
    loopBtn.classList.add('active');
    loopBadge.textContent = 'Loop: ON';
    loopBadge.classList.add('active');
  } else {
    loopBtn.classList.remove('active');
    loopBadge.textContent = 'Loop: OFF';
    loopBadge.classList.remove('active');
  }
});

muteBtn.addEventListener('click', () => {
  synth.playTick();
  video.muted = !video.muted;
  updateVolumeUI();
});

volumeSlider.addEventListener('input', (e) => {
  video.volume = e.target.value;
  video.muted = (video.volume === 0);
  updateVolumeUI();
});

function updateVolumeUI() {
  const volOnSvg = document.getElementById('svg-vol-on');
  const volOffSvg = document.getElementById('svg-vol-off');
  
  if (video.muted || video.volume === 0) {
    volOnSvg.style.display = 'none';
    volOffSvg.style.display = 'block';
    volumeSlider.value = 0;
  } else {
    volOnSvg.style.display = 'block';
    volOffSvg.style.display = 'none';
    volumeSlider.value = video.volume;
  }
}

video.addEventListener('timeupdate', () => {
  if (video.duration) {
    const percentage = (video.currentTime / video.duration) * 100;
    timelineProgress.style.width = `${percentage}%`;
    timeCurrent.textContent = formatTime(video.currentTime);
  }
});

video.addEventListener('loadedmetadata', () => {
  timeTotal.textContent = formatTime(video.duration);
});

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

timelineBg.addEventListener('click', (e) => {
  const rect = timelineBg.getBoundingClientRect();
  const clickX = e.clientX - rect.left;
  const percentage = clickX / rect.width;
  if (video.duration) {
    video.currentTime = percentage * video.duration;
  }
});

fullscreenBtn.addEventListener('click', () => {
  synth.playTick();
  if (!document.fullscreenElement) {
    videoWrapper.requestFullscreen().catch(err => {
      console.error(`Error attempting to enable full-screen mode: ${err.message}`);
    });
  } else {
    document.exitFullscreen();
  }
});

scanlineToggle.addEventListener('click', () => {
  synth.playTick();
  screenScanlines.classList.toggle('glitched');
  if (screenScanlines.classList.contains('glitched')) {
    scanlineToggle.textContent = 'Glitch FX: ON';
    scanlineToggle.classList.add('active');
  } else {
    scanlineToggle.textContent = 'Glitch FX: OFF';
    scanlineToggle.classList.remove('active');
  }
});

let mouseIdleTimer = null;
videoWrapper.addEventListener('mousemove', () => {
  videoWrapper.classList.remove('mouse-idle');
  clearTimeout(mouseIdleTimer);
  
  if (!video.paused) {
    mouseIdleTimer = setTimeout(() => {
      videoWrapper.classList.add('mouse-idle');
    }, 3000);
  }
});

video.addEventListener('play', () => {
  clearTimeout(mouseIdleTimer);
  mouseIdleTimer = setTimeout(() => {
    videoWrapper.classList.add('mouse-idle');
  }, 3000);
});

video.addEventListener('pause', () => {
  videoWrapper.classList.remove('mouse-idle');
  clearTimeout(mouseIdleTimer);
});

// Briefing screen exit button
document.getElementById('btn-briefing-exit').addEventListener('click', () => {
  synth.playTick();
  AppState.transitionTo('boot');
  // Auto-select the keypad view for ease of entering the passcode
  setTimeout(() => {
    document.getElementById('btn-opt-passcode').click();
  }, 300);
});

// Shortcuts
window.addEventListener('keydown', (e) => {
  if (e.ctrlKey) {
    if (e.key === '1') {
      e.preventDefault();
      document.getElementById('btn-opt-biometric').click();
    } else if (e.key === '2') {
      e.preventDefault();
      document.getElementById('btn-opt-passcode').click();
    } else if (e.key === '3') {
      e.preventDefault();
      document.getElementById('btn-opt-logs').click();
    }
  }

  if (AppState.activeScreen === 'player' && e.key === ' ') {
    e.preventDefault();
    playBtn.click();
  }

  // QTE key handling for Phase 8 only (Phase 9 is click-based memory grid)
  if (AppState.activeScreen === 'game' && AppState.activePhase === 8) {
    const qteKeys = ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'];
    if (qteKeys.includes(e.key.toLowerCase())) {
      e.preventDefault();
      // Map arrow keys to WASD
      let mapped = e.key.toUpperCase();
      if (e.key === 'ArrowUp') mapped = 'W';
      if (e.key === 'ArrowDown') mapped = 'S';
      if (e.key === 'ArrowLeft') mapped = 'A';
      if (e.key === 'ArrowRight') mapped = 'D';

      AppState.handleQTE8KeyPress(mapped);
    }
  }

  // Spacebar for Phase 10 rotor trigger
  if (AppState.activeScreen === 'game' && AppState.activePhase === 10 && e.key === ' ') {
    e.preventDefault();
    const btn = document.getElementById('btn-rotor-trigger-10');
    if (btn) btn.click();
  }
});

// Track mouse coordinates for Phase 9 Wire Connect
window.addEventListener('mousemove', (e) => {
  if (AppState.activeScreen === 'game' && AppState.activePhase === 9) {
    const canvas = document.getElementById('wires-canvas-9');
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    AppState.wiresMousePos.x = e.clientX - rect.left;
    AppState.wiresMousePos.y = e.clientY - rect.top;
  }
});

// ==========================================================================
// INTRO CUTSCENE ENGINE
// ==========================================================================
(function() {
  const overlay = document.getElementById('cutscene-overlay');
  const linesContainer = document.getElementById('cutscene-lines');
  const cursor = document.getElementById('cutscene-cursor');
  const terminal = document.getElementById('cutscene-terminal');
  const titleScreen = document.getElementById('cutscene-title-screen');
  const prompt = document.getElementById('cutscene-prompt');

  // If there's no cutscene overlay, bail
  if (!overlay) return;

  // The script: each entry is { text, cls, speed, pause, isProgress, isBlank }
  // cls = CSS class for the line, speed = ms per char, pause = ms delay after line
  const script = [
    // BOOT SEQUENCE
    { text: 'LOADING SECURE OS v.9.4...', cls: 'cs-system', speed: 25, pause: 400 },
    { text: '', cls: 'cs-blank', speed: 0, pause: 200, isBlank: true },
    { text: 'BYPASSING FIREWALLS ', cls: 'cs-system', speed: 20, pause: 100, isProgress: true },
    { text: '', cls: 'cs-blank', speed: 0, pause: 300, isBlank: true },
    { text: 'CONNECTION ESTABLISHED.', cls: 'cs-success', speed: 30, pause: 500 },
    { text: '', cls: 'cs-blank', speed: 0, pause: 200, isBlank: true },
    { text: 'LOCATION: CLASSIFIED UNDERGROUND FACILITY', cls: 'cs-header', speed: 25, pause: 400 },
    { text: '', cls: 'cs-blank', speed: 0, pause: 200, isBlank: true },
    { text: 'OPERATION: PROJECT X', cls: 'cs-header', speed: 30, pause: 800 },
    { text: '', cls: 'cs-blank', speed: 0, pause: 300, isBlank: true },

    // DIRECTIVES
    { text: 'DECRYPTING SYSTEM DIRECTIVES...', cls: 'cs-system', speed: 22, pause: 600 },
    { text: '', cls: 'cs-blank', speed: 0, pause: 300, isBlank: true },
    { text: '> ALERT: PRIMARY VAULT DETECTED. REMOTE SLICE FAILED. MANUAL KEYPAD IS OFF-GRID.', cls: 'cs-warning', speed: 18, pause: 700 },
    { text: '', cls: 'cs-blank', speed: 0, pause: 300, isBlank: true },
    { text: '> DIRECTIVE 01: INITIATE LOCAL HACK ON FACILITY INTRANET.', cls: 'cs-objective', speed: 20, pause: 500 },
    { text: '', cls: 'cs-blank', speed: 0, pause: 200, isBlank: true },
    { text: '> DIRECTIVE 02: INTERCEPT SECURE OUTGOING LETTER FROM \u2588\u2588\u2588\u2588\u2588\u2588\u2588 DIRECTOR TO \u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588.', cls: 'cs-objective', speed: 20, pause: 500 },
    { text: '', cls: 'cs-blank', speed: 0, pause: 200, isBlank: true },
    { text: '> DIRECTIVE 03: EXTRACT STENOGRAPHIC PASSCODE HIDDEN WITHIN THE LETTER\'S DATA.', cls: 'cs-objective', speed: 20, pause: 500 },
    { text: '', cls: 'cs-blank', speed: 0, pause: 200, isBlank: true },
    { text: '> DIRECTIVE 04: INPUT PASSCODE INTO MANUAL VAULT KEYPAD TO RETRIEVE PROJECT X.', cls: 'cs-objective', speed: 20, pause: 800 },
  ];

  let currentLine = 0;
  let skipMode = false;

  // Typing effect for a single line
  function typeLine(entry, callback) {
    const lineEl = document.createElement('span');
    lineEl.className = 'cs-line ' + entry.cls;
    linesContainer.appendChild(lineEl);

    if (entry.isBlank) {
      lineEl.innerHTML = '&nbsp;';
      terminal.scrollTop = terminal.scrollHeight;
      setTimeout(callback, skipMode ? 30 : entry.pause);
      return;
    }

    // For progress bar lines
    if (entry.isProgress) {
      lineEl.textContent = entry.text;
      const barContainer = document.createElement('span');
      barContainer.className = 'cs-progress-bar-container';
      const barFill = document.createElement('span');
      barFill.className = 'cs-progress-bar-fill';
      barContainer.appendChild(barFill);
      lineEl.appendChild(barContainer);

      const pctText = document.createElement('span');
      pctText.textContent = ' 0%';
      lineEl.appendChild(pctText);

      terminal.scrollTop = terminal.scrollHeight;

      let progress = 0;
      const step = skipMode ? 20 : 3;
      const interval = skipMode ? 5 : 25;
      const progressTimer = setInterval(() => {
        progress += step;
        if (progress >= 100) {
          progress = 100;
          clearInterval(progressTimer);
          barFill.style.width = '100%';
          pctText.textContent = ' 100%';
          terminal.scrollTop = terminal.scrollHeight;
          setTimeout(callback, skipMode ? 30 : entry.pause);
          return;
        }
        barFill.style.width = progress + '%';
        pctText.textContent = ' ' + progress + '%';
      }, interval);
      return;
    }

    // Handle letter lines with highlighted numbers
    if (entry.highlightNum) {
      const fullText = entry.text;
      let charIndex = 0;
      const typeInterval = setInterval(() => {
        if (charIndex >= fullText.length) {
          clearInterval(typeInterval);
          // Append highlighted number
          const highlightSpan = document.createElement('span');
          highlightSpan.className = 'cs-letter-highlight';
          highlightSpan.textContent = '  ◄ ' + entry.highlightNum;
          lineEl.appendChild(highlightSpan);
          terminal.scrollTop = terminal.scrollHeight;
          setTimeout(callback, skipMode ? 30 : entry.pause);
          return;
        }
        lineEl.textContent += fullText[charIndex];
        charIndex++;
        terminal.scrollTop = terminal.scrollHeight;
      }, skipMode ? 2 : entry.speed);
      return;
    }

    // Standard character-by-character typing
    const text = entry.text;
    let charIndex = 0;
    const typeInterval = setInterval(() => {
      if (charIndex >= text.length) {
        clearInterval(typeInterval);
        terminal.scrollTop = terminal.scrollHeight;
        setTimeout(callback, skipMode ? 30 : entry.pause);
        return;
      }
      lineEl.textContent += text[charIndex];
      charIndex++;
      terminal.scrollTop = terminal.scrollHeight;
    }, skipMode ? 1 : entry.speed);
  }

  // Play the script line by line
  function playNext() {
    if (currentLine >= script.length) {
      // Script finished — show title slam
      showTitleSlam();
      return;
    }
    typeLine(script[currentLine], () => {
      currentLine++;
      playNext();
    });
  }

  function showTitleSlam() {
    // Hide terminal, show title screen
    terminal.style.display = 'none';
    cursor.style.display = 'none';
    titleScreen.classList.add('active');
    prompt.classList.add('blink');

    // Play bass drop sound
    try {
      synth.init();
      // Deep bass hit
      const osc = synth.ctx.createOscillator();
      const gain = synth.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(50, synth.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(25, synth.ctx.currentTime + 0.8);
      gain.gain.setValueAtTime(0.3, synth.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, synth.ctx.currentTime + 1.2);
      osc.connect(gain);
      gain.connect(synth.ctx.destination);
      osc.start();
      osc.stop(synth.ctx.currentTime + 1.2);

      // Impact noise burst
      synth.playGlitch(0.2);
    } catch(e) {}

    // Listen for any key press to start the game
    waitForStart = true;
  }

  let waitForStart = false;

  function dismissCutscene() {
    if (!waitForStart) return;
    waitForStart = false;

    synth.playTick();

    // Fade out overlay
    overlay.classList.add('fade-out');

    // Show main terminal
    const termContainer = document.getElementById('terminal-container');
    termContainer.style.display = '';

    // Remove overlay from DOM after fade
    setTimeout(() => {
      overlay.remove();
    }, 900);
  }

  // Any key or click dismisses on title screen
  window.addEventListener('keydown', function cutsceneKeyHandler(e) {
    if (waitForStart) {
      e.preventDefault();
      dismissCutscene();
      window.removeEventListener('keydown', cutsceneKeyHandler);
    } else if (!waitForStart && overlay.parentElement) {
      // Skip mode: speed up remaining text
      skipMode = true;
    }
  });

  window.addEventListener('click', function cutsceneClickHandler() {
    if (waitForStart) {
      dismissCutscene();
      window.removeEventListener('click', cutsceneClickHandler);
    } else if (!waitForStart && overlay.parentElement) {
      skipMode = true;
    }
  });

  // Kick off the cutscene
  setTimeout(() => {
    playNext();
  }, 600);
})();
