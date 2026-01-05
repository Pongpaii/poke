const cardTypes = [
    { name: "Avatar", type: "avatar", power: 3 },
    { name: "Draw 2", type: "magic", effect: "draw" },
    { name: "Power +1", type: "mod", effect: "buff" }
];

// เกมสเตท
let gameState = {
    player: { hp: 6, hand: [], field: [], deck: [] },
    ai: { hp: 6, hand: [], field: [], deck: [] },
    hasDrawn: false,
    canAttack: false
};

// สร้างเด็ค
gameState.player.deck = Array(50).fill(null).map(() => ({...cardTypes[Math.floor(Math.random() * 3)]}));
gameState.ai.deck = Array(50).fill(null).map(() => ({...cardTypes[Math.floor(Math.random() * 3)]}));

function log(msg) { document.getElementById('battle-log').innerText = msg; }

function drawPhase() {
    if (gameState.hasDrawn) return alert("คุณจั่วไปแล้วในเทิร์นนี้");
    drawCard(gameState.player);
    gameState.hasDrawn = true;
    document.getElementById('btn-battle').disabled = false;
    updateUI();
}

function drawCard(target) {
    if (target.deck.length > 0) {
        target.hand.push(target.deck.pop());
    }
}

function playCard(index) {
    let card = gameState.player.hand[index];
    if (card.type === "avatar") {
        gameState.player.field.push(card);
        gameState.player.hand.splice(index, 1);
    } else if (card.type === "magic") {
        gameState.player.hand.splice(index, 1);
        drawCard(gameState.player); drawCard(gameState.player);
    } else if (card.type === "mod") {
        if (gameState.player.field.length > 0) {
            gameState.player.field[0].power += 1;
            gameState.player.hand.splice(index, 1);
        }
    }
    updateUI();
}

function battlePhase() {
    if (gameState.player.field.length > 0) {
        // Simple Battle: ถ้าเรามีตัวบนสนาม ตี AI ทันที
        log("คุณสั่ง Avatar โจมตี!");
        gameState.ai.hp -= 1;
        // กฎ: ฝ่ายโดนตีได้จั่ว 1 ใบ (ในรอบถัดไป)
        drawCard(gameState.ai);
        log("AI เสีย 1 Life และได้จั่วการ์ด 1 ใบ!");
    } else {
        log("ไม่มี Avatar บนสนามเพื่อโจมตี!");
    }
    checkWin();
    updateUI();
}

function aiTurn() {
    log("ตาของ AI...");
    gameState.hasDrawn = false;
    document.getElementById('btn-battle').disabled = true;

    // AI Logic
    setTimeout(() => {
        drawCard(gameState.ai);
        // AI ลองลงการ์ด (หา Avatar ในมือมาลงสนาม)
        let avatarIndex = gameState.ai.hand.findIndex(c => c.type === "avatar");
        if (avatarIndex !== -1 && gameState.ai.field.length < 3) {
            gameState.ai.field.push(gameState.ai.hand[avatarIndex]);
            gameState.ai.hand.splice(avatarIndex, 1);
            log("AI ลงสนาม Avatar!");
        }

        // AI โจมตี
        setTimeout(() => {
            if (gameState.ai.field.length > 0) {
                gameState.player.hp -= 1;
                drawCard(gameState.player); // เราโดนตี เราได้จั่ว
                log("AI โจมตีคุณ! คุณเสีย 1 Life และได้จั่ว 1 ใบ");
            }
            checkWin();
            updateUI();
        }, 1000);
    }, 1000);
}

function checkWin() {
    if (gameState.ai.hp <= 0) { alert("คุณชนะ!"); location.reload(); }
    if (gameState.player.hp <= 0) { alert("คุณแพ้!"); location.reload(); }
}

function updateUI() {
    const pHand = document.getElementById('player-hand');
    pHand.innerHTML = "";
    gameState.player.hand.forEach((card, i) => {
        let div = document.createElement('div');
        div.className = `card ${card.type}`;
        div.innerHTML = `<b>${card.name}</b><br>${card.power ? 'ATK: '+card.power : 'Effect'}`;
        div.onclick = () => playCard(i);
        pHand.appendChild(div);
    });

    const pField = document.getElementById('player-field');
    pField.innerHTML = "";
    gameState.player.field.forEach(card => {
        let div = document.createElement('div');
        div.className = `card avatar`;
        div.innerHTML = `<b>${card.name}</b><br>ATK: ${card.power}`;
        pField.appendChild(div);
    });

    const aiField = document.getElementById('ai-field');
    aiField.innerHTML = "";
    gameState.ai.field.forEach(card => {
        let div = document.createElement('div');
        div.className = `card avatar`;
        div.innerHTML = `<b>AI Unit</b><br>ATK: ${card.power}`;
        aiField.appendChild(div);
    });

    document.getElementById('player-life').innerText = gameState.player.hp;
    document.getElementById('ai-life').innerText = gameState.ai.hp;
    document.getElementById('deck-count').innerText = gameState.player.deck.length;
}

// เริ่มต้นจั่ว 5 ใบ
for(let i=0; i<5; i++) { drawCard(gameState.player); drawCard(gameState.ai); }
updateUI();