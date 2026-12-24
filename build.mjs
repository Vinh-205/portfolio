// Dựng index.html (tiếng Việt) và en/index.html (tiếng Anh) từ một khuôn.
// Sửa nội dung ngay trong tệp này rồi chạy: node build.mjs
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const EMAIL = "tuanvinh05062005@gmail.com";
const GH = "https://github.com/Vinh-205";
// Hai dòng dễ đổi: điểm trung bình và vị trí ứng tuyển.
const SITE = "https://vihx.online/";
const GPA = "3.0/4.0";
const ROLE = "System Analyst / Business Analyst";
const PR = "https://github.com/MinhVu309/veilnet-vpn/pull/";

// Số dòng tiền công ghi vào từng phiếu, ca kiểm thử CP-16.
const BEFORE = [1, 6, 6, 6, 6, 6, 5, 6, 6, 6];

function page(lang) {
  const t = (vi, en) => (lang === "vi" ? vi : en);
  const base = lang === "vi" ? "" : "../";
  const img = (name, w, h, alt, extra = 'loading="lazy"') =>
    `<img src="${base}assets/${name}.webp" width="${w}" height="${h}" alt="${alt}" ${extra}>`;

  const steps = [
    ["buoc-1-lap-phieu", 1400, 1530,
      t("Tiếp nhận máy", "Take the machine in"),
      t("Kỹ thuật viên ghi thông tin khách, thiết bị và mô tả sự cố. Hệ thống gợi ý nhóm yêu cầu và mức ưu tiên, người dùng vẫn là người chọn.",
        "The technician records the customer, device and problem. The system suggests a category and priority; the person still decides."),
      t("Màn hình lập phiếu tiếp nhận với thông tin khách, thiết bị và mô tả sự cố", "Intake form with customer, device and problem description")],
    ["buoc-2-trieu-chung", 1600, 1041,
      t("Chọn triệu chứng", "Pick the symptoms"),
      t("Mô tả tiếng Việt hoặc tiếng Anh được dùng để lọc triệu chứng, rồi thu hẹp danh sách mã lỗi liên quan từ 48 xuống còn vài mã.",
        "A description in Vietnamese or English filters the symptoms, then narrows 48 fault codes down to the few that matter."),
      t("Màn hình chọn triệu chứng, còn 3 mã lỗi liên quan", "Symptom picker with 3 related fault codes left")],
    ["buoc-3-goi-y", 1600, 1536,
      t("So sánh gợi ý", "Compare suggestions"),
      t("Mỗi gợi ý kèm lý do: số triệu chứng khớp, độ tương đồng và độ tin cậy. Kỹ thuật viên chốt mã lỗi, AI không tự chốt.",
        "Every suggestion shows its reasons: matching symptoms, similarity and confidence. The technician confirms the fault, never the AI."),
      t("Màn hình so sánh các mã lỗi được gợi ý kèm lý do", "Suggested fault codes with the reasons behind each one")],
    ["buoc-4-chot-phi", 1600, 1000,
      t("Chốt phí, bàn giao", "Close and hand over"),
      t("Tổng tiền được đọc lại trước khi xác nhận. Sau khi chốt, phiếu bị khóa và chi phí không sửa được nữa.",
        "The total is read back before confirming. Once closed, the ticket locks and its costs cannot change."),
      t("Hộp xác nhận chốt phí 850.000 đồng", "Confirmation dialog for a total of 850,000 VND")],
  ];

  const rules = [
    [t("Phải có bằng chứng mới được xác minh nguyên nhân hỏng", "A root cause can only be verified with evidence"), "R27, XM-12",
      t("Xác minh xong, rồi hoàn kho đúng linh kiện dùng làm bằng chứng", "Verify it, then return the very part used as evidence"),
      t("Phiếu vẫn ghi “Đã xác minh”", "Ticket still says “Verified”"),
      t("Tự về “Chưa xác minh”", "Reverts to “Not verified”")],
    [t("Khách chấm từ 1 đến 5 sao", "Customers rate from 1 to 5 stars"), "R3, DG-06",
      t("Gửi thẳng 0 sao, bỏ qua giao diện", "Send 0 stars directly, bypassing the page"),
      t("Lưu thành 5 sao", "Saved as 5 stars"),
      t("Từ chối, không lưu", "Rejected, nothing saved")],
    [t("Phiếu chỉ có bốn trạng thái", "A ticket has only four states"), "R2, TN-22",
      t("Gửi trạng thái “Trạng thái lạ”", "Send a made-up state"),
      t("Hệ thống nhận", "Accepted"),
      t("Từ chối, giữ “Chờ khám”", "Rejected, stays “Waiting”")],
  ];

  const groups = [
    [t("Chặn khi chưa đăng nhập", "Blocked when signed out"), 17, 25, 25],
    [t("Phân quyền", "Permissions"), 21, 27, 27],
    [t("Tiếp nhận phiếu", "Ticket intake"), 20, 27, 27],
    [t("Đánh giá của khách", "Customer reviews"), 8, 12, 12],
    [t("Đăng nhập", "Sign-in"), 12, 15, 15],
    [t("11 nhóm còn lại", "11 other groups"), 184, 196, 197],
  ];

  const uml = [
    ["uml-use-case", 1800, 1798, t("Use case: ba tác nhân và việc mỗi người được làm", "Use cases: three actors and what each may do")],
    ["uml-hoat-dong", 1800, 1992, t("Hoạt động: đường đi của một phiếu sửa chữa", "Activity: the path of one repair ticket")],
    ["uml-tuan-tu", 1800, 1720, t("Tuần tự: từ triệu chứng đến lúc chốt lỗi", "Sequence: from symptoms to a confirmed fault")],
  ];

  const prs = [
    [58, t("Giao diện web quản trị: đăng nhập, người dùng, thiết bị, phiên", "Admin web app: sign-in, users, devices, sessions")],
    [39, t("Tích hợp client với đường hầm mã hóa", "Client integration with the encrypted tunnel")],
    [57, t("Client tự đổi khóa phiên mỗi 120 giây", "Client renews its session key every 120 seconds")],
    [83, t("Client Windows và đóng gói bản x64", "Windows client and x64 packaging")],
  ];

  const title = `${t("Trương Tuấn Vĩnh", "Truong Tuan Vinh")}, ${ROLE}`;
  const desc = t(
    `Portfolio của Trương Tuấn Vĩnh, sinh viên năm 4 HUTECH, định hướng ${ROLE}, làm được full stack, thiết kế giao diện và kiểm thử. Đồ án IT Helpdesk với 30 ràng buộc nghiệp vụ và 454 ca kiểm thử.`,
    `Portfolio of Truong Tuan Vinh, final-year student at HUTECH, ${ROLE}, also working in full-stack development, interface design and testing. IT Helpdesk project with 30 business rules and 454 test cases.`);

  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:type" content="website">
<meta property="og:url" content="${SITE}${t("", "en/")}">
<meta property="og:image" content="${SITE}assets/${t("chia-se", "chia-se-en")}.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="${SITE}${t("", "en/")}">
<link rel="alternate" hreflang="vi" href="${SITE}">
<link rel="alternate" hreflang="en" href="${SITE}en/">
<meta name="theme-color" content="#72a5c2">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' fill='%2372a5c2'/%3E%3Cpath d='M7 8h5l4 11 4-11h5l-7 17h-4z' fill='%230d2232'/%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..800&display=swap">
<link rel="stylesheet" href="${base}style.css">
<script>document.documentElement.classList.add("js")</script>
</head>
<body>
<a class="skip" href="#main">${t("Đến nội dung chính", "Skip to content")}</a>

<header class="hero" id="top">
  <div class="shot">
    ${img("vinh-nguoc-sang", 1290, 2229, t("Trương Tuấn Vĩnh mặc vest, chụp ngược sáng", "Truong Tuan Vinh in a suit, backlit portrait"), 'fetchpriority="high"')}
    <h1><span>${t("Trương Tuấn Vĩnh", "Truong Tuan Vinh")}</span></h1>
  </div>
  <nav class="nav" aria-label="${t("Điều hướng chính", "Main")}">
    <ul>
      <li><a href="#do-an">${t("Đồ án", "Project")}</a></li>
      <li><a href="#du-an-khac">${t("Dự án khác", "Other work")}</a></li>
      <li><a href="#ve-minh">${t("Về mình", "About")}</a></li>
      <li><a href="#lien-he">${t("Liên hệ", "Contact")}</a></li>
    </ul>
    <a class="lang" href="${t("en/index.html", "../index.html")}" lang="${t("en", "vi")}" hreflang="${t("en", "vi")}">${t("English", "Tiếng Việt")}</a>
  </nav>
  <div class="hero-text">
    <svg class="flow" viewBox="0 0 640 190" aria-hidden="true">
      <g class="wire"><path pathLength="1" d="M112 60H172"/><path pathLength="1" d="M300 60H360"/><path pathLength="1" d="M488 60H528"/><path pathLength="1" d="M424 88V150H236V88"/></g>
      ${[[0, t("Chờ khám", "Waiting"), 112], [172, t("Đang kiểm tra", "Checking"), 128], [360, t("Đang sửa chữa", "Repairing"), 128], [528, t("Hoàn thành", "Done"), 112]].map(([x, s, w], i) => `<g class="node" style="--i:${i}"><rect x="${x + 1}" y="32" width="${w - 2}" height="56" rx="10"/><text x="${x + w / 2}" y="65">${s}</text></g>`).join("")}
      <text class="loop" x="330" y="174">${t("Chưa đạt thì làm lại", "Not fixed yet, go again")}</text>
      <rect class="ticket" x="-13" y="-8" width="26" height="16" rx="3"><animateMotion dur="9s" repeatCount="indefinite" calcMode="linear" path="M56 24H424V24V88V150H236V88V24H584"/></rect>
    </svg>
    <p class="role">${ROLE}</p>
    <p class="lead">${t("Mình viết quy tắc cho phần mềm, rồi tìm cách phá nó trước khi người dùng làm vậy.", "I write the rules software must follow, then try to break them before users do.")}</p>
    <dl class="proof">
      <div><dt>${t("Full stack", "Full stack")}</dt><dd><a href="#do-an">ASP.NET Core</a>, <a href="#du-an-khac">Flutter, Go</a></dd></div>
      <div><dt>${t("Thiết kế giao diện", "Interface design")}</dt><dd><a href="#do-an">IT Helpdesk</a>, <a href="#du-an-khac">Roll-Call</a></dd></div>
      <div><dt>${t("Kiểm thử", "Testing")}</dt><dd><a href="#kiem-thu">${t("454 ca, đạt 453", "454 cases, 453 pass")}</a></dd></div>
    </dl>
    <p class="who">${t("Sinh viên năm 4 HUTECH, đang tìm thực tập hoặc việc làm.", "Final-year student at HUTECH, open to internships and junior roles.")}</p>
    <p class="acts"><a class="btn" href="mailto:${EMAIL}">${t("Gửi email cho Vĩnh", "Email Vinh")}</a><a class="btn ghost" href="${GH}">${t("Xem GitHub", "View GitHub")}</a></p>
  </div>
</header>

<main id="main">
<section class="trace" aria-labelledby="h-trace"><div class="pin"><div class="wrap trace-in">
  <div class="trace-text">
    <h2 id="h-trace">${t("Bấm sáu lần, khách chỉ được trả tiền một lần", "Six clicks, but the customer pays once")}</h2>
    <p>${t("Đây là một quy tắc trong đồ án của mình: phiếu sửa chữa đã chốt phí thì không được chốt lại. Để thử, bài kiểm thử gửi sáu yêu cầu chốt phí cùng lúc cho mỗi phiếu, trên mười phiếu, tiền công 100.000đ một phiếu.",
      "This is one rule from my specialised project: a repair ticket that has been closed cannot be charged again. The test sends six closing requests at the same moment for each of ten tickets, with a labour fee of 100,000 VND each.")}</p>
    <div class="switch" role="group" aria-label="${t("Chọn lần chạy", "Choose a run")}">
      <button type="button" data-run="before" aria-pressed="true">${t("Lần chạy đầu", "First run")}</button>
      <button type="button" data-run="after" aria-pressed="false">${t("Sau khi sửa", "After the fix")}</button>
    </div>
    <div class="say" aria-live="polite">
      <p data-say="before">${t("Chín trên mười phiếu bị ghi lặp. Hệ thống đọc trạng thái rồi mới ghi, nên các yêu cầu đến cùng lúc đều tưởng phiếu còn mở.",
        "Nine of ten tickets were charged repeatedly. The system read the state first and wrote later, so simultaneous requests all believed the ticket was open.")}</p>
      <p data-say="after" hidden>${t("Không phiếu nào bị ghi lặp. Phiếu được khóa ngay trong giao dịch: yêu cầu đầu tiên đi qua, năm yêu cầu sau bị từ chối.",
        "No ticket was charged twice. The ticket is now locked inside the transaction: the first request goes through, the other five are refused.")}</p>
    </div>
  </div>
  <figure class="chart" data-state="before" >
    <p class="total"><span class="num" data-total>5.400.000đ</span> <span>${t("tiền công được ghi, đúng ra là 1.000.000đ", "labour recorded in VND, should be 1.000.000đ")}</span></p>
    <div class="cols" role="img" aria-label="${t("Lần đầu, số dòng tiền công của mười phiếu lần lượt là 1, 6, 6, 6, 6, 6, 5, 6, 6, 6. Sau khi sửa, cả mười phiếu đều có đúng 1 dòng.", "First run: labour lines per ticket were 1, 6, 6, 6, 6, 6, 5, 6, 6, 6. After the fix all ten have exactly 1.")}">
      ${BEFORE.map((n, c) => `<div class="col">${Array.from({ length: 6 }, (_, i) => `<i class="${i === 0 ? "ok" : i < n ? "dup" : "none"}" style="--d:${c * 28 + (5 - i) * 34}ms"></i>`).join("")}</div>`).join("\n      ")}
    </div>
    <figcaption>${t("Mỗi cột là một phiếu, mỗi ô là một lần tiền công được ghi. Quy tắc R29, ca kiểm thử CP-16, ngày 22/12/2026.", "Each column is a ticket, each block one labour charge. Rule R29, test case CP-16, 22 December 2026.")}</figcaption>
  </figure>
</div></div></section>

<section class="rules wrap" aria-labelledby="h-rules">
  <h2 id="h-rules">${t("Ba quy tắc khác cũng từng bị phá", "Three more rules that broke")}</h2>
  <table class="rt">
    <thead><tr><th scope="col">${t("Quy tắc", "Rule")}</th><th scope="col">${t("Cách thử", "How it was tested")}</th><th scope="col">${t("Lần chạy đầu", "First run")}</th><th scope="col">${t("Sau khi sửa", "After the fix")}</th></tr></thead>
    <tbody>
    ${rules.map(([r, id, how, a, b]) => `<tr><th scope="row">${r}<small>${id}</small></th><td data-l="${t("Cách thử", "How")}">${how}</td><td class="bad" data-l="${t("Lần chạy đầu", "First run")}">${a}</td><td class="good" data-l="${t("Sau khi sửa", "After")}">${b}</td></tr>`).join("\n    ")}
    </tbody>
  </table>
</section>

<section class="case" id="do-an" aria-labelledby="h-case">
  <div class="wrap">
    <div class="case-head"><div class="case-text">
      <h2 id="h-case">${t("IT Helpdesk: quản lý chẩn đoán và giải pháp sự cố máy tính", "IT Helpdesk: diagnosing and resolving computer faults")}</h2>
      <div>
        <p>${t("Đồ án chuyên ngành, làm cá nhân từ tháng 8/2026. Website giúp cửa hàng sửa máy tính theo dõi một chiếc máy từ lúc nhận đến lúc trả khách.",
          "Specialised project, built individually since August 2026. The website lets a computer repair shop follow a machine from intake to handover.")}</p>
        <p>${t("Mình phân tích nghiệp vụ, vẽ UML, thiết kế cơ sở dữ liệu 20 bảng với 30 ràng buộc, rồi xây ứng dụng bằng ASP.NET Core 8 MVC, SQL Server, ONNX Runtime và ML.NET.",
          "I analysed the process, drew the UML, designed a 20-table database with 30 integrity rules, then built it with ASP.NET Core 8 MVC, SQL Server, ONNX Runtime and ML.NET.")}</p>
        <p><a href="${GH}/Specialized-Project-DACN">${t("Xem mã nguồn trên GitHub", "Source code on GitHub")}</a></p>
      </div></div>
      <div class="robot"><canvas data-robot="${base}assets/" role="img" aria-label="${t("DeskAI, robot trợ lý của IT Helpdesk, nhìn theo con trỏ chuột", "DeskAI, the IT Helpdesk assistant robot, looking at your cursor")}"></canvas></div>
    </div>

  </div>
  <div class="walk"><div class="pin"><div class="wrap walk-in">
    <div class="walk-side">
      <h3>${t("Một chiếc máy đi qua hệ thống", "One machine through the system")}</h3>
      <ol>
        ${steps.map((s, i) => `<li${i ? "" : ' class="on"'}><button type="button" data-step="${i}">${s[3]}</button><p>${s[4]}</p></li>`).join("\n        ")}
      </ol>
    </div>
    <div class="deck">
      ${steps.map((s, i) => `<button type="button" class="card zoom" data-zoom data-t="${s[3]}" style="--k:${i}">${img(s[0], s[1], s[2], s[5])}</button>`).join("\n      ")}
    </div>
  </div></div></div>

  <div class="sheets" aria-labelledby="h-uml">
    <div class="wrap">
      <h3 id="h-uml">${t("Bản vẽ trước khi viết mã", "Drawings before code")}</h3>
      <ul>
        ${uml.map(([n, w, h, c]) => `<li><button type="button" class="zoom" data-zoom>${img(n, w, h, c)}</button><span>${c}</span></li>`).join("\n        ")}
      </ul>
    </div>
  </div>

  <div class="wrap">
    <div class="tests" id="kiem-thu">
      <div>
        <h3>${t("Kiểm thử, sửa, chạy lại", "Test, fix, run again")}</h3>
        <p>${t("Cùng một bộ 303 ca: lần đầu đạt 262, sau khi sửa đạt 302. Bộ ca hiện đã mở rộng lên 454, đạt 453.",
          "The same 303 cases: 262 passed at first, 302 after fixes. The suite has since grown to 454 cases, with 453 passing.")}</p>
      </div>
      <div>
        <table class="gt">
          <thead><tr><th scope="col">${t("Nhóm ca", "Group")}</th><th scope="col">${t("Lần đầu", "First")}</th><th scope="col">${t("Đã sửa", "Fixed")}</th><th scope="col">${t("Tổng", "Total")}</th></tr></thead>
          <tbody>${groups.map(([g, a, b, n]) => `<tr><th scope="row">${g}<span class="bar" style="--a:${a / n};--b:${b / n}"></span></th><td>${a}</td><td>${b}</td><td>${n}</td></tr>`).join("")}</tbody>
          <tfoot><tr><th scope="row">${t("Cộng", "All")}</th><td>262</td><td>302</td><td>303</td></tr></tfoot>
        </table>
      </div>
    </div>

    <div class="limits">
      <h3>${t("Những gì chưa xong", "What is not done yet")}</h3>
      <ul>
        <li>${t("Một ca vẫn trượt vì thiếu tệp mô hình ML.NET. Khi đó hệ thống dùng luật và mô hình ONNX, cột dự đoán của ML.NET để trống.", "One case still fails because an ML.NET model file is missing. The system falls back to rules and the ONNX model, and leaves the ML.NET prediction empty.")}</li>
        <li>${t("AI gợi ý đúng mức ưu tiên cho 30 trên 40 mô tả, dùng luật thuần được 17. Tập này từng dùng khi phát triển nên chưa phải đánh giá độc lập.", "AI-assisted priority suggestions were right for 30 of 40 descriptions, against 17 with rules alone. That set was also used during development, so it is not an independent evaluation.")}</li>
      </ul>
    </div>
  </div>
</section>

<section class="others wrap" id="du-an-khac" aria-labelledby="h-others">
  <h2 id="h-others">${t("Dự án khác", "Other projects")}</h2>

  <div class="tunnel" aria-hidden="true" data-text="${t("tin nhắn đi qua đường hầm VeilNet, ra ngoài mới đọc được ", "messages cross the VeilNet tunnel and are only readable outside ")}"></div>
  <article class="veil">
    <div>
      <h3>VeilNet VPN</h3>
      <p>${t("Đồ án nhóm năm người, môn Lập trình mạng: một VPN tự viết bằng Go với đường hầm mã hóa qua UDP. Mình phụ trách ứng dụng client trên Linux, Windows và trang web quản trị.",
        "A five-person networking project: a VPN written in Go with an encrypted tunnel over UDP. I own the client for Linux and Windows and the admin web app.")}</p>
      <p><a href="https://github.com/MinhVu309/veilnet-vpn">${t("Xem kho mã của nhóm", "Team repository")}</a></p>
    </div>
    <div>
      <p>${t("Mười pull request phần việc của mình đã được nhóm duyệt và gộp. Bốn cái đáng xem:", "Ten pull requests for my tasks have been merged by the team. Four worth opening:")}</p>
      <ul class="prs">
        ${prs.map(([n, d]) => `<li><a href="${PR}${n}">${d}</a></li>`).join("\n        ")}
      </ul>
    </div>
  </article>

  <div class="phones">
    <article>
      <div class="ph" data-drift>${img("roll-call", 720, 1600, t("Màn hình chính ứng dụng Roll-Call", "Roll-Call home screen"))}</div>
      <h3>Roll-Call</h3>
      <p>${t("App điểm danh sinh viên, mình tự xây dựng. Mã QR chỉ sống 90 giây và phải khớp vị trí GPS, để không ai điểm danh hộ qua ảnh chụp màn hình. Ba vai trò: quản trị, giảng viên, sinh viên.",
        "Student attendance app, built on my own. The QR code lives for 90 seconds and must match the GPS position, so a forwarded screenshot does not count. Three roles: admin, lecturer, student.")}</p>
      <p class="tech">Flutter, REST API</p>
      <p><a href="${GH}/Roll-Call">${t("Xem Roll-Call trên GitHub", "Roll-Call on GitHub")}</a></p>
    </article>
    <article>
      <div class="ph" data-drift>${img("motion", 720, 1600, t("Màn hình đăng nhập ứng dụng Motion", "Motion sign-in screen"))}</div>
      <h3>Motion</h3>
      <p>${t("App Android theo dõi dấu hiệu té ngã, mình tự xây dựng. Khi nghi có té, app hỏi lại trước, không thấy trả lời mới gửi SOS cho người thân qua SIM.",
        "Android app that watches for signs of a fall, built on my own. It asks the wearer first, and only sends an SOS through the SIM when nobody answers.")}</p>
      <p class="tech">Flutter, Node.js, PostgreSQL</p>
      <p><a href="${GH}/Motion">${t("Xem Motion trên GitHub", "Motion on GitHub")}</a></p>
    </article>
  </div>
</section>

<section class="about wrap" id="ve-minh" aria-labelledby="h-about">
  <h2 id="h-about">${t("Về mình", "About me")}</h2>
  <div class="about-text">
    <p>${t("Mình thích lắng nghe, hỏi cho rõ rồi mới vẽ. Lần đầu làm quen với kiểm thử là khi hỗ trợ một người anh đi trước kiểm thử hệ thống, từ đó mình hay nhìn phần mềm từ phía người dùng nó.",
      "I like to listen and ask until things are clear before I draw anything. I first met testing while helping a more experienced colleague test a system, and have looked at software from the user's side ever since.")}</p>
    <p>${t("Ngoài giờ học, mình dựng video kể chuyện lịch sử bằng tranh và giọng dẫn: trận Bạch Đằng năm 938, Hai Bà Trưng, Joan of Arc.",
      "Outside class I make illustrated, narrated history videos: the 938 battle of Bach Dang, the Trung Sisters, Joan of Arc.")}</p>
  </div>
  <dl>
    <div><dt>${t("Học vấn", "Education")}</dt><dd>${t(`Đại học Công nghệ TP.HCM (HUTECH), 2023 đến 2027 (dự kiến). Công nghệ thông tin, chuyên ngành Hệ thống thông tin. GPA ${GPA}.`, `HUTECH University, 2023 to 2027 (expected). Information Technology, majoring in Information Systems. GPA ${GPA}.`)}</dd></div>
    <div><dt>${t("Phân tích, thiết kế", "Analysis and design")}</dt><dd>${t("Use case, sơ đồ hoạt động và tuần tự, ERD, ràng buộc nghiệp vụ. StarUML, PowerDesigner.", "Use cases, activity and sequence diagrams, ERD, business rules. StarUML, PowerDesigner.")}</dd></div>
    <div><dt>${t("Kỹ thuật", "Technical")}</dt><dd>${t("C# và ASP.NET Core, SQL, Flutter, Go, TypeScript. Đọc và review mã để hiểu logic xử lý.", "C# and ASP.NET Core, SQL, Flutter, Go, TypeScript. Reading and reviewing code to understand its logic.")}</dd></div>
    <div><dt>${t("Làm việc cùng AI", "Working with AI")}</dt><dd>${t("Dùng trợ lý AI trong mọi phần việc, từ phân tích, viết mã đến kiểm thử, và tự quyết định kết quả nào được đưa vào sản phẩm.", "I use AI assistants in every part of the work, from analysis to code to testing, and decide myself what goes into the product.")}</dd></div>
    <div><dt>${t("Tiếng Anh", "English")}</dt><dd>B1</dd></div>
  </dl>
</section>
</main>

<footer class="end" id="lien-he">
  <div class="wrap">
    <h2>${t("Bạn có một quy trình cần làm rõ?", "Have a process that needs untangling?")}</h2>
    <p>${t("Viết cho mình qua", "Write to me at")} <a href="mailto:${EMAIL}">${EMAIL}</a> ${t("hoặc xem thêm tại", "or see more at")} <a href="${GH}">github.com/Vinh-205</a>.</p>
    <p>${t("Điện thoại", "Phone")} <a href="tel:+84979190927">0979 190 927</a>, <a href="https://zalo.me/0979190927">Zalo</a>, <a href="https://wa.me/84979190927">WhatsApp</a></p>
  </div>
</footer>

<dialog class="view" aria-label="${t("Xem ảnh lớn", "Full image")}"><button type="button" data-close>${t("Đóng", "Close")}</button><div><img alt=""></div></dialog>
<script src="${base}main.js"></script>
</body>
</html>
`;
}

mkdirSync(join(root, "en"), { recursive: true });
writeFileSync(join(root, "index.html"), page("vi"));
writeFileSync(join(root, "en", "index.html"), page("en"));
console.log("Đã dựng index.html và en/index.html");
