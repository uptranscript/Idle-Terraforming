const TUTORIAL_KEY = 'planet_autobiography_tutorial_seen';

const TUTORIAL_STEPS = [
  {
    title: '惑星の自伝',
    body: `あなたは惑星の地質意識として目覚めました。

あなたの仕事は、この荒涼とした岩の塊を
生命が住める世界へと導くことです。`,
    hint: null,
  },
  {
    title: '大気を操る',
    body: `Core Energyを消費して3つのアクションを使えます。

💨 Gas Vent — 安い。少量のCO₂を放出
🌋 Eruption — CO₂とN₂を大量に放出
🧲 Magnetic Pulse — 磁場を強化して大気散逸を防ぐ

大気は通貨であり、惑星の状態そのものです。`,
    hint: '左下のボタンを連打してみてください！',
  },
  {
    title: 'バランスを保つ',
    body: `CO₂が増えると温室効果で気温が上昇します。
磁場が弱まると大気が宇宙に散逸します。

Core Energyは自動回復するので、
どんどんアクションを使いましょう！`,
    hint: '右側のパラメータバーで各数値を監視できます',
  },
  {
    title: 'ティッピングポイント',
    body: `気温が上がりすぎると暴走温室効果、
下がりすぎると全球凍結が起きます。

破滅的な閾値を超えると
「地質プレステージ」が発動し、
地質記憶を得て惑星が生まれ変わります。`,
    hint: 'パラメータバーが赤く光ったら警告です',
  },
];

export function shouldShowTutorial() {
  return !localStorage.getItem(TUTORIAL_KEY);
}

export function markTutorialSeen() {
  localStorage.setItem(TUTORIAL_KEY, 'true');
}

export function showTutorial(container, onComplete) {
  let step = 0;

  const overlay = document.createElement('div');
  overlay.className = 'overlay-panel';
  overlay.style.cssText += 'z-index:200;cursor:pointer;';

  function renderStep() {
    const s = TUTORIAL_STEPS[step];
    const isLast = step === TUTORIAL_STEPS.length - 1;

    overlay.innerHTML = `
      <div style="max-width:360px;text-align:center;line-height:1.8">
        <div style="color:#5a5a7a;font-size:10px;margin-bottom:8px">
          ${step + 1} / ${TUTORIAL_STEPS.length}
        </div>
        <h2 style="font-size:20px;color:#e8e8f0;margin-bottom:16px">${s.title}</h2>
        <div style="white-space:pre-line;font-size:13px;color:#aaaacc;margin-bottom:16px">
          ${s.body}
        </div>
        ${s.hint ? `<div style="font-size:11px;color:#88aacc;margin-bottom:16px;padding:8px;background:#1a1a2a;border:1px solid #2a2a3a">💡 ${s.hint}</div>` : ''}
        <button class="btn-pixel" style="min-width:120px">
          ${isLast ? 'はじめる' : '次へ →'}
        </button>
        ${!isLast ? '<div style="font-size:10px;color:#444;margin-top:8px">クリックでスキップ</div>' : ''}
      </div>
    `;

    overlay.querySelector('.btn-pixel').addEventListener('click', (e) => {
      e.stopPropagation();
      advance();
    });
  }

  function advance() {
    step++;
    if (step >= TUTORIAL_STEPS.length) {
      markTutorialSeen();
      overlay.remove();
      if (onComplete) onComplete();
    } else {
      renderStep();
    }
  }

  overlay.addEventListener('click', advance);
  renderStep();
  container.appendChild(overlay);
}
