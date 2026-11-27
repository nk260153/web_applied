// 回復アイテム

let pickups = [];
let pickupTimer = 0;
let nextPickup = 5;

// 回復アイテムを作る
function createPickup() {
  return {
    x: 40 + Math.random() * (canvas.width - 80),
    y: 80 + Math.random() * 130,
    w: 24,
    h: 24
  };
}

// 最初の状態に戻す
function resetPickups() {
  pickups = [];
  pickupTimer = 0;
  nextPickup = 5;
}

// アイテムを時間で出す
function updatePickups(dt) {
  pickupTimer += dt;

  if (pickupTimer >= nextPickup) {
    if (pickups.length < 2) {
      pickups.push(createPickup());
    }

    pickupTimer = 0;
    nextPickup = 4 + Math.random() * 4;
  }

  // プレイヤーがアイテムを取ったか調べる
  for (const pickup of pickups) {
    if (aabb(player, pickup) && player.hp < MAX_HP) {
      player.hp += 1;
      pickup.collected = true;
    }
  }

  pickups = pickups.filter(p => !p.collected);
}

// 回復アイテムを描く
function drawPickups() {
  for (const pickup of pickups) {
    // 緑色の回復アイテム
    ctx.fillStyle = "#7ef5a5";
    ctx.fillRect(
      pickup.x,
      pickup.y,
      pickup.w,
      pickup.h
    );

    // 十字マーク
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(
      pickup.x + 9,
      pickup.y + 4,
      6,
      16
    );
    ctx.fillRect(
      pickup.x + 4,
      pickup.y + 9,
      16,
      6
    );
  }
}