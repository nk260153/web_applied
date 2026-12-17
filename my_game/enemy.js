// 敵：作る・入れる・動かす・描く（足すものの形）

// ① 作る：敵を1体作って返す関数（呼ぶたびに、新しい敵が1体できる）
function createEnemy(x, vx, y = floor.y - 32) {
  return { x: x, y: y, w: 32, h: 32, vx: vx, alive: true };
}

const MAX_ENEMIES = 10;   // 敵は、同時にこの数まで
 
// ② 入れる：敵をまとめて入れる配列（７-６で入れ直すので let）
let enemies = [];
let spawnTimer = 0;   // 敵を出すタイマー
let nextSpawn = 2;    // 次の敵を出すまでの時間（秒） 

// 最初の敵を入れ直す（★ main.js の resetGame から呼ばれる）
function resetEnemies() {
  enemies = [];
  enemies.push(createEnemy(200, 80));
  enemies.push(createEnemy(380, -120));
  enemies.push(createEnemy(540, 60));
  // ↑ 授業でくじの敵を足した人は、その行（const special = … から enemies.push(special); まで）もここへ
  // 見張りの敵を作る
  const guard = createEnemy(300, 80);
  guard.type = "guard";
  guard.startX = guard.x;
  enemies.push(guard);

  // 波のように動くの敵
  const waveEnemy = createEnemy(100, 100, 180);
  waveEnemy.type = "wave";
  waveEnemy.baseY = waveEnemy.y;
  waveEnemy.time = 0;
  waveEnemy.amplitude = 45;
  waveEnemy.frequency = 3;
  enemies.push(waveEnemy);

  spawnTimer = 0;
  nextSpawn = 2;
}

// 敵を時間で出す（タイマーの形・くり返す）
function spawnEnemies(dt) {
  spawnTimer = spawnTimer + dt;
  if (spawnTimer >= nextSpawn) {
    if (enemies.length < MAX_ENEMIES) {
      const spawnY = floor.y - 32 - Math.random() * 100;

      // 左の端か右の端か、くじで決める
      if (Math.random() < 0.5) {
        enemies.push(createEnemy(camera.x, 100));                      // 画面の左の端から、右へ（１１-５）
      } else {
        enemies.push(createEnemy(camera.x + canvas.width - 32, -100)); // 画面の右の端から、左へ（１１-５）
      }
    }
    spawnTimer = 0;
    nextSpawn = Math.random() * 2;   // 次は 1〜3 秒のどれか
  }
}

// ③ 動かす：配列の敵を1体ずつ取り出して、同じ処理をする
function updateEnemies(dt) {
  for (const enemy of enemies) {
    enemy.x = enemy.x + enemy.vx * dt;
    // 波のように上下に動く敵
    if (enemy.type === "wave") {
      enemy.time += dt;

      enemy.y = enemy.baseY +
        Math.sin(enemy.time * enemy.frequency) *
        enemy.amplitude;
    }
    // 見張りの敵は生まれた場所から80pxだけ動く
    if (enemy.type === "guard") {

      if (enemy.x < enemy.startX - 80) {
        enemy.x = enemy.startX - 80;
        enemy.vx = Math.abs(enemy.vx);
      }

      if (enemy.x > enemy.startX + 80) {
        enemy.x = enemy.startX + 80;
        enemy.vx = -Math.abs(enemy.vx);
      }
    } else {
      // 端を越えたら、位置を戻して、向きを反対に（５-４の跳ね返り）
      if (enemy.x < 0) {
        enemy.x = 0;
        enemy.vx = -enemy.vx;
      }
      if (enemy.x + enemy.w > STAGE_W) {      // ステージの右の端（１１-５）
      enemy.x = STAGE_W - enemy.w;
        enemy.vx = -enemy.vx;
      }
    }
  }
}

// プレイヤーとぶつかったとき：上から落ちてきたときだけ、敵を倒す
function collideWithEnemies(prevBottom) {
  for (const enemy of enemies) {
    if (aabb(player, enemy) && prevBottom <= enemy.y && player.vy > 0) {
      enemy.alive = false;            // 倒した（状態を書き換える）
      // player.vy = -JUMP_SPEED / 2;    // 踏んだら、少し跳ねる
      // score = score + 1;              // 点数を足す（★ main.js の score を書き換える）
      // 連続で踏んだ場合は2点
      if (player.steppedEnemy) {
        score += 3;
      } else {
        score += 1;
      }

      // 敵を踏んだ記録
      player.steppedEnemy = true;

      // ジャンプ回数を1回増やす（最大2回）
      player.jumpsLeft = Math.min(
        MAX_JUMPS,
        player.jumpsLeft + 1
      );

      // 踏んだときに跳ねる
      player.vy = -JUMP_SPEED;

      // 複数の敵に同時に反応しない
      break;
    } else if (aabb(player, enemy) && player.hitTimer <= 0) {
      player.hp = player.hp - 1;      // 横から当たった：HP を減らす（★ player.js の値を書き換える）
      player.hitTimer = HIT_TIME;     // しばらく当たらない  
    }
  }
  enemies = enemies.filter((enemy) => enemy.alive);   // 生きている敵だけを残す
}


// ④ 描く：配列の敵を1体ずつ取り出して描く
function drawEnemies() {
  for (const enemy of enemies) {
    if (enemy.type === "guard") {
      ctx.fillStyle = "#ffd166";
    } else if (enemy.type === "wave") {
  ctx.fillStyle = "#38bdf8";
    } else {
      ctx.fillStyle = "#ff6b6b";
    }
    ctx.fillRect(enemy.x, enemy.y, enemy.w, enemy.h);
  }
  ctx.fillStyle = "#e8eeff";
  ctx.fillText("敵 = " + enemies.length, 10, 40);
}