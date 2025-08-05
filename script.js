const canvas = document.getElementById("wheel");
const ctx = canvas.getContext("2d");
const spinBtn = document.getElementById("spinBtn");
const tick = document.getElementById("tick");
const win = document.getElementById("win");
const resultsList = document.getElementById("resultsList");

const center = canvas.width / 2;
let items = [];
let spinning = false;
let startAngle = 0;
let highlightIndex = null;

// Lấy mục tiêu mong muốn từ input hidden
function getTarget() {
  return document.getElementById("target").value.trim();
}

function drawWheel() {
  const arc = 2 * Math.PI / items.length;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  items.forEach((item, i) => {
    const angle = startAngle + i * arc;
    ctx.beginPath();
    ctx.moveTo(center, center);
    ctx.arc(center, center, center - 10, angle, angle + arc);
    ctx.fillStyle = `hsl(${i * 360 / items.length}, 80%, 60%)`;
    ctx.fill();

    ctx.save();
    ctx.translate(center, center);
    ctx.rotate(angle + arc / 2);
    ctx.textAlign = "right";
    ctx.fillStyle = "black";
    ctx.font = "16px Arial";
    ctx.fillText(item, center - 20, 10);
    ctx.restore();
  });

 const arcAngle = 2 * Math.PI / items.length;
const normalizedAngle = (2 * Math.PI - (startAngle % (2 * Math.PI))) % (2 * Math.PI);
const indexAtRight = Math.floor(normalizedAngle / arcAngle) % items.length;

ctx.save(); // bắt đầu vùng vẽ riêng

// === Tăng kích thước mũi tên ===
const arrowLength = 180;        // chiều dài
const arrowBaseWidth = 140;     // đáy tam giác
const arrowTipX = canvas.width - 20; // x gần mép phải
const arrowTipY = canvas.height / 2; // giữa trục Y


// Tính toán góc để hướng vào tâm
const angleToCenter = Math.atan2(center - arrowTipY, center - arrowTipX);

// Góc lệch hai bên đáy mũi tên
const sideAngle = Math.PI / 7;

ctx.beginPath();
ctx.moveTo(arrowTipX, arrowTipY); // đỉnh

// Hai điểm đáy
ctx.lineTo(
  arrowTipX - arrowLength * Math.cos(angleToCenter - sideAngle),
  arrowTipY - arrowLength * Math.sin(angleToCenter - sideAngle)
);
ctx.lineTo(
  arrowTipX - arrowLength * Math.cos(angleToCenter + sideAngle),
  arrowTipY - arrowLength * Math.sin(angleToCenter + sideAngle)
);
ctx.closePath();

// Vẽ màu
ctx.fillStyle = "#000";
ctx.fill();

// Viền mũi tên
ctx.strokeStyle = "black";
ctx.lineWidth = 3;
ctx.stroke();

ctx.restore(); // kết thúc vùng vẽ
  // === Vẽ trục trung tâm ===
  ctx.beginPath();
  ctx.arc(center, center, 18, 0, 2 * Math.PI);
  ctx.fillStyle = "#444";
  ctx.fill();
  ctx.strokeStyle = "#222";
  ctx.lineWidth = 3;
  ctx.stroke();
}



// Xoay vòng quay
spinBtn.onclick = function () {
  if (spinning || items.length === 0) return;
  spinning = true;
  idle = false;

  const target = getTarget();
  const targetIndex = items.indexOf(target);
  if (targetIndex === -1) {
    Swal.fire({
      icon: 'error',
      title: 'Không tìm thấy mục muốn trúng!',
    });
    spinning = false;
    return;
  }

  highlightIndex = targetIndex;

  const arc = 2 * Math.PI / items.length;
  const rotateTo = 0 - (targetIndex * arc + arc / 2);
  const rotations = 5;
  const totalRotation = rotations * 2 * Math.PI + rotateTo;

  let currentRotation = 0;
  let lastTickIndex = -1;
  const duration = 4000;
  const startTime = performance.now();

  function easeOut(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function animate(time) {
    const elapsed = time - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const easedProgress = easeOut(progress);

    currentRotation = totalRotation * easedProgress;
    startAngle = currentRotation % (2 * Math.PI);
    drawWheel();

    const currentIndex = Math.floor(((2 * Math.PI - startAngle) % (2 * Math.PI)) / arc);
    if (currentIndex !== lastTickIndex) {
      tick.currentTime = 0;
      tick.play();
      lastTickIndex = currentIndex;
    }

    if (progress < 1) {
      requestAnimationFrame(animate);
    } else {
      spinning = false;
      drawWheel();
      win.play();
        fireConfetti(4000); 
Swal.fire({
  title: '🎉 Chúng ta có một người chiến thắng!',
  text: items[targetIndex],
  icon: 'success',
  showCancelButton: true,
  confirmButtonText: 'OK',
  cancelButtonText: 'Xóa tên',
  reverseButtons: true
}).then((result) => {
  if (result.isDismissed) {
    // Người dùng bấm nút "Xóa tên"

    // 1. Lấy tên trúng trước khi xóa (để tìm trong resultsList)
    const removedName = items[targetIndex];

    // 2. Xóa tên khỏi mảng items
    items.splice(targetIndex, 1);

    // 3. Cập nhật lại danh sách vòng quay và textarea
    updateWheel();

    // 4. Tìm và xóa phần tử trong resultsList có text trùng tên vừa xóa
    // Nếu trong resultsList có nhiều phần tử trùng tên, sẽ xóa phần tử đầu tiên tìm thấy
    for (let li of resultsList.children) {
      if (li.textContent === removedName) {
        resultsList.removeChild(li);
        break;
      }
    }

    // 5. Cập nhật lại số lượng kết quả trên tab
    const resultTab = document.querySelector(".header .tab:nth-child(2) .count");
    if (resultTab) {
      resultTab.textContent = resultsList.children.length;
    }

    // 6. Hiện thông báo nhỏ đã xóa tên
    Swal.fire({
      icon: 'info',
      title: 'Đã xóa tên khỏi danh sách và kết quả!',
      timer: 1500,
      showConfirmButton: false
    });
  }
  // Bấm OK thì không làm gì thêm (popup tự đóng)
});

      const li = document.createElement("li");
      li.textContent = items[targetIndex];
      resultsList.appendChild(li);

      const resultTab = document.querySelector(".header .tab:nth-child(2) .count");
      if (resultTab) {
        resultTab.textContent = resultsList.children.length;
      }
    }
  }

  requestAnimationFrame(animate);
};

// Cập nhật textarea theo danh sách
function updateTextarea() {
  const textarea = document.getElementById("nameList");
  textarea.value = items.join("\n");

  const countSpan = document.querySelector(".header .tab.active .count");
  if (countSpan) {
    countSpan.textContent = items.length;
  }
}

// Cập nhật danh sách từ textarea vào vòng quay
function updateWheel() {
  if (spinning) return;

  const textarea = document.getElementById("nameList");
  const lines = textarea.value.split("\n")
    .map(name => name.trim())
    .filter(name => name !== "");

  if (lines.length === 0) {
    Swal.fire({
      icon: 'warning',
      title: 'Danh sách rỗng!',
    });
    return;
  }

  items = lines;
  drawWheel();
  updateTextarea();
}

// Tráo thứ tự danh sách
document.getElementById("shuffleBtn").onclick = function () {
  if (spinning) return;

  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }

  drawWheel();
  updateTextarea();
};

// Sắp xếp A-Z
document.getElementById("sortBtn").onclick = function () {
  if (spinning) return;

  items.sort((a, b) => a.localeCompare(b, 'vi', { sensitivity: 'base' }));
  drawWheel();
  updateTextarea();
};

// Khởi động ban đầu
window.onload = () => {
  updateWheel(); // lấy dữ liệu từ textarea
};
let idle = true; // cờ hiệu ứng nhẹ

function idleSpin() {
  if (!idle || spinning || items.length === 0) return;

 startAngle += 0.01; // tốc độ quay nhẹ
  drawWheel();
  requestAnimationFrame(idleSpin);
}
window.onload = () => {
  updateWheel(); // lấy dữ liệu từ textarea
  idleSpin();    // bắt đầu hiệu ứng quay nhẹ
};
 spinning = false;
      idle = true;
      idleSpin();
      function fireConfetti(duration = 3000) {
  const end = Date.now() + duration;

  const interval = setInterval(() => {
    // Gọi confetti từ hai bên màn hình
    confetti({
      particleCount: 50,
      angle: 60,
      spread: 55,
      origin: { x: 0 },
    });
    confetti({
      particleCount: 50,
      angle: 120,
      spread: 55,
      origin: { x: 1 },
    });

    // Dừng sau khi hết thời gian
    if (Date.now() > end) {
      clearInterval(interval);
    }
  }, 250);
}
const funnyQuotes = [
  "🎯 Quay một phát trúng crush... nhưng là crush người khác!",
  "🌀 Cứ quay là trúng... trúng gió!",
  "💫 Số tôi đỏ lắm, nhưng đỏ như... nợ ngân hàng!",
  "🍀 Hên xui thôi chứ tôi quay toàn xui!",
  "🤣 Vòng quay tình yêu, quay phát ra bạn thân!",
  "📌 Quay để thấy đời không như là mơ.",
  "🎰 Quay xong mất niềm tin vào xác suất!",
  "😂 Quay trúng người không ai ngờ tới... kể cả họ!",
  "🎡 Chơi vui thôi chứ đừng kỳ vọng, vòng quay nó biết bạn nghèo!",
  "📉 Tỉ lệ thắng 100%, trừ lần này!"
];

// Hiển thị quote ngẫu nhiên
function showRandomQuote() {
  const quoteBox = document.getElementById("quote-container");
  const randomIndex = Math.floor(Math.random() * funnyQuotes.length);
  quoteBox.textContent = funnyQuotes[randomIndex];
}

window.onload = () => {
  updateWheel();     // load danh sách ban đầu
  idleSpin();        // bắt đầu quay nhẹ
  showRandomQuote(); // hiển thị quote khi tải trang
};

setInterval(showRandomQuote, 5000); // đổi quote mỗi 5s