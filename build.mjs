// Dựng index.html (tiếng Việt) và en/index.html (tiếng Anh) từ một khuôn.
// Sửa nội dung ngay trong tệp này rồi chạy: node build.mjs
import { writeFileSync, mkdirSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import ICONS from "./icons.mjs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const EMAIL = "tuanvinh05062005@gmail.com";
const GH = "https://github.com/Vinh-205";
// Hai dòng dễ đổi: điểm trung bình và vị trí ứng tuyển.
// Dấu V kiêm dấu tích, dùng cho favicon và thẻ
const MARK = `<svg class="mark" viewBox="4 10 57 50"><path d="M7 24H21L31 47L27.500 57H21Z" fill="#72a5c2"/><path d="M21 57H34L58 13H44.500Z" fill="#fff"/></svg>`;
const QR = `<svg class="qr" viewBox="0 0 25 25" shape-rendering="crispEdges"><path d="M0 0h1v1h-1zM1 0h1v1h-1zM2 0h1v1h-1zM3 0h1v1h-1zM4 0h1v1h-1zM5 0h1v1h-1zM6 0h1v1h-1zM10 0h1v1h-1zM13 0h1v1h-1zM16 0h1v1h-1zM18 0h1v1h-1zM19 0h1v1h-1zM20 0h1v1h-1zM21 0h1v1h-1zM22 0h1v1h-1zM23 0h1v1h-1zM24 0h1v1h-1zM0 1h1v1h-1zM6 1h1v1h-1zM9 1h1v1h-1zM11 1h1v1h-1zM12 1h1v1h-1zM13 1h1v1h-1zM14 1h1v1h-1zM15 1h1v1h-1zM16 1h1v1h-1zM18 1h1v1h-1zM24 1h1v1h-1zM0 2h1v1h-1zM2 2h1v1h-1zM3 2h1v1h-1zM4 2h1v1h-1zM6 2h1v1h-1zM8 2h1v1h-1zM11 2h1v1h-1zM15 2h1v1h-1zM18 2h1v1h-1zM20 2h1v1h-1zM21 2h1v1h-1zM22 2h1v1h-1zM24 2h1v1h-1zM0 3h1v1h-1zM2 3h1v1h-1zM3 3h1v1h-1zM4 3h1v1h-1zM6 3h1v1h-1zM8 3h1v1h-1zM9 3h1v1h-1zM10 3h1v1h-1zM12 3h1v1h-1zM13 3h1v1h-1zM14 3h1v1h-1zM18 3h1v1h-1zM20 3h1v1h-1zM21 3h1v1h-1zM22 3h1v1h-1zM24 3h1v1h-1zM0 4h1v1h-1zM2 4h1v1h-1zM3 4h1v1h-1zM4 4h1v1h-1zM6 4h1v1h-1zM8 4h1v1h-1zM10 4h1v1h-1zM11 4h1v1h-1zM16 4h1v1h-1zM18 4h1v1h-1zM20 4h1v1h-1zM21 4h1v1h-1zM22 4h1v1h-1zM24 4h1v1h-1zM0 5h1v1h-1zM6 5h1v1h-1zM8 5h1v1h-1zM10 5h1v1h-1zM11 5h1v1h-1zM14 5h1v1h-1zM15 5h1v1h-1zM18 5h1v1h-1zM24 5h1v1h-1zM0 6h1v1h-1zM1 6h1v1h-1zM2 6h1v1h-1zM3 6h1v1h-1zM4 6h1v1h-1zM5 6h1v1h-1zM6 6h1v1h-1zM8 6h1v1h-1zM10 6h1v1h-1zM12 6h1v1h-1zM14 6h1v1h-1zM16 6h1v1h-1zM18 6h1v1h-1zM19 6h1v1h-1zM20 6h1v1h-1zM21 6h1v1h-1zM22 6h1v1h-1zM23 6h1v1h-1zM24 6h1v1h-1zM8 7h1v1h-1zM9 7h1v1h-1zM11 7h1v1h-1zM14 7h1v1h-1zM15 7h1v1h-1zM16 7h1v1h-1zM0 8h1v1h-1zM2 8h1v1h-1zM3 8h1v1h-1zM4 8h1v1h-1zM5 8h1v1h-1zM6 8h1v1h-1zM9 8h1v1h-1zM12 8h1v1h-1zM18 8h1v1h-1zM19 8h1v1h-1zM20 8h1v1h-1zM21 8h1v1h-1zM22 8h1v1h-1zM0 9h1v1h-1zM2 9h1v1h-1zM4 9h1v1h-1zM5 9h1v1h-1zM7 9h1v1h-1zM8 9h1v1h-1zM9 9h1v1h-1zM13 9h1v1h-1zM16 9h1v1h-1zM19 9h1v1h-1zM23 9h1v1h-1zM1 10h1v1h-1zM2 10h1v1h-1zM3 10h1v1h-1zM6 10h1v1h-1zM8 10h1v1h-1zM9 10h1v1h-1zM13 10h1v1h-1zM14 10h1v1h-1zM15 10h1v1h-1zM20 10h1v1h-1zM21 10h1v1h-1zM23 10h1v1h-1zM24 10h1v1h-1zM0 11h1v1h-1zM1 11h1v1h-1zM2 11h1v1h-1zM4 11h1v1h-1zM5 11h1v1h-1zM7 11h1v1h-1zM8 11h1v1h-1zM11 11h1v1h-1zM12 11h1v1h-1zM13 11h1v1h-1zM16 11h1v1h-1zM17 11h1v1h-1zM18 11h1v1h-1zM19 11h1v1h-1zM24 11h1v1h-1zM1 12h1v1h-1zM2 12h1v1h-1zM5 12h1v1h-1zM6 12h1v1h-1zM8 12h1v1h-1zM9 12h1v1h-1zM11 12h1v1h-1zM12 12h1v1h-1zM14 12h1v1h-1zM17 12h1v1h-1zM18 12h1v1h-1zM19 12h1v1h-1zM20 12h1v1h-1zM22 12h1v1h-1zM23 12h1v1h-1zM24 12h1v1h-1zM0 13h1v1h-1zM1 13h1v1h-1zM3 13h1v1h-1zM8 13h1v1h-1zM9 13h1v1h-1zM10 13h1v1h-1zM16 13h1v1h-1zM19 13h1v1h-1zM21 13h1v1h-1zM23 13h1v1h-1zM0 14h1v1h-1zM4 14h1v1h-1zM5 14h1v1h-1zM6 14h1v1h-1zM7 14h1v1h-1zM9 14h1v1h-1zM10 14h1v1h-1zM11 14h1v1h-1zM12 14h1v1h-1zM15 14h1v1h-1zM16 14h1v1h-1zM19 14h1v1h-1zM20 14h1v1h-1zM21 14h1v1h-1zM23 14h1v1h-1zM24 14h1v1h-1zM0 15h1v1h-1zM2 15h1v1h-1zM3 15h1v1h-1zM4 15h1v1h-1zM7 15h1v1h-1zM10 15h1v1h-1zM11 15h1v1h-1zM14 15h1v1h-1zM16 15h1v1h-1zM18 15h1v1h-1zM19 15h1v1h-1zM20 15h1v1h-1zM24 15h1v1h-1zM0 16h1v1h-1zM4 16h1v1h-1zM5 16h1v1h-1zM6 16h1v1h-1zM7 16h1v1h-1zM8 16h1v1h-1zM10 16h1v1h-1zM11 16h1v1h-1zM16 16h1v1h-1zM17 16h1v1h-1zM18 16h1v1h-1zM19 16h1v1h-1zM20 16h1v1h-1zM22 16h1v1h-1zM8 17h1v1h-1zM12 17h1v1h-1zM13 17h1v1h-1zM14 17h1v1h-1zM15 17h1v1h-1zM16 17h1v1h-1zM20 17h1v1h-1zM21 17h1v1h-1zM0 18h1v1h-1zM1 18h1v1h-1zM2 18h1v1h-1zM3 18h1v1h-1zM4 18h1v1h-1zM5 18h1v1h-1zM6 18h1v1h-1zM13 18h1v1h-1zM14 18h1v1h-1zM16 18h1v1h-1zM18 18h1v1h-1zM20 18h1v1h-1zM22 18h1v1h-1zM23 18h1v1h-1zM24 18h1v1h-1zM0 19h1v1h-1zM6 19h1v1h-1zM8 19h1v1h-1zM10 19h1v1h-1zM12 19h1v1h-1zM13 19h1v1h-1zM16 19h1v1h-1zM20 19h1v1h-1zM21 19h1v1h-1zM23 19h1v1h-1zM0 20h1v1h-1zM2 20h1v1h-1zM3 20h1v1h-1zM4 20h1v1h-1zM6 20h1v1h-1zM8 20h1v1h-1zM10 20h1v1h-1zM12 20h1v1h-1zM14 20h1v1h-1zM15 20h1v1h-1zM16 20h1v1h-1zM17 20h1v1h-1zM18 20h1v1h-1zM19 20h1v1h-1zM20 20h1v1h-1zM22 20h1v1h-1zM24 20h1v1h-1zM0 21h1v1h-1zM2 21h1v1h-1zM3 21h1v1h-1zM4 21h1v1h-1zM6 21h1v1h-1zM8 21h1v1h-1zM9 21h1v1h-1zM15 21h1v1h-1zM16 21h1v1h-1zM17 21h1v1h-1zM18 21h1v1h-1zM20 21h1v1h-1zM21 21h1v1h-1zM22 21h1v1h-1zM23 21h1v1h-1zM24 21h1v1h-1zM0 22h1v1h-1zM2 22h1v1h-1zM3 22h1v1h-1zM4 22h1v1h-1zM6 22h1v1h-1zM8 22h1v1h-1zM11 22h1v1h-1zM12 22h1v1h-1zM16 22h1v1h-1zM17 22h1v1h-1zM21 22h1v1h-1zM22 22h1v1h-1zM24 22h1v1h-1zM0 23h1v1h-1zM6 23h1v1h-1zM9 23h1v1h-1zM10 23h1v1h-1zM11 23h1v1h-1zM14 23h1v1h-1zM15 23h1v1h-1zM16 23h1v1h-1zM19 23h1v1h-1zM20 23h1v1h-1zM21 23h1v1h-1zM24 23h1v1h-1zM0 24h1v1h-1zM1 24h1v1h-1zM2 24h1v1h-1zM3 24h1v1h-1zM4 24h1v1h-1zM5 24h1v1h-1zM6 24h1v1h-1zM8 24h1v1h-1zM9 24h1v1h-1zM10 24h1v1h-1zM11 24h1v1h-1zM15 24h1v1h-1zM18 24h1v1h-1zM19 24h1v1h-1zM20 24h1v1h-1zM21 24h1v1h-1zM22 24h1v1h-1zM23 24h1v1h-1zM24 24h1v1h-1z"/></svg>`;
// Mã phiên bản theo nội dung, để trình duyệt không giữ bản cũ
const ver = (f) => createHash("sha1").update(readFileSync(new URL(f, import.meta.url))).digest("hex").slice(0, 8);
// Chỉ ghi ngôn ngữ và công nghệ có trong repo của Vĩnh hoặc do Vĩnh xác nhận
const LANGS = "C#, Java, JavaScript, TypeScript, Python, Dart, Go, Kotlin, SQL, HTML, CSS";
const TOOLS = "ASP.NET Core, Flutter, React, Node.js, Three.js, SQL Server, PostgreSQL";
const techs = `${LANGS}, ${TOOLS}`.split(", ").map((n, k) => `<li style="--n:${k}"><svg viewBox="-37 -38 74 76" aria-hidden="true">${ICONS[n]}</svg>${n}</li>`).join("");
const SITE = "https://vihx.online/";
const GPA = "3.0/4.0";
const ROLE = "System Analyst / Business Analyst";
const SKILLS = "Requirements Analysis, Database Design, Full-stack Development, UI/UX Design, Software Testing";
const PR = "https://github.com/MinhVu309/veilnet-vpn/pull/";

// Cỡ ảnh chi tiết của bốn bước
const PEEK = [[692, 142], [420, 196], [784, 384], [569, 301]];
// Số dòng tiền công ghi vào từng phiếu, ca kiểm thử CP-16.
const BEFORE = [1, 6, 6, 6, 6, 6, 5, 6, 6, 6];

function page(lang) {
  const t = (vi, en) => (lang === "vi" ? vi : en);
  const base = lang === "vi" ? "" : "../";
  const SUBJECT = encodeURIComponent(t("Liên hệ từ vihx.online", "Hello from vihx.online"));
  const img = (name, w, h, alt, extra = 'loading="lazy"') =>
    `<img src="${base}assets/${name}.webp" width="${w}" height="${h}" alt="${alt}" ${extra}>`;

  // Giữ nguyên tên hai tệp này khi cập nhật CV, vì GitHub cũng dẫn link tới
  // Các cụm chữ trên trang CV, tính theo phần trăm trang, xếp từ trên xuống dưới
  const CV_BLOCKS = [[45, 4, 52, 25.5], [45, 30, 52, 4], [4, 35.3, 92, 5], [4, 43, 92, 5.6], [4, 51.2, 42, 13.2], [45, 51.2, 52, 4], [45, 55.6, 52, 19], [3, 64.8, 43.5, 21.8], [45, 76.8, 52, 15.4], [3, 87.2, 43.5, 11.6], [60, 95, 37, 4]];
  const CV = `${base}cv/Truong-Tuan-Vinh-CV${t("", "-EN")}`;
  const cv = `<a class="btn ghost" href="${CV}.pdf" data-cv>${t("Xem CV", "View CV")}</a>`;

  const steps = [
    ["buoc-1-lap-phieu", 1400, 1530,
      t("Tiếp nhận thiết bị", "Device intake"),
      t("Kỹ thuật viên ghi thông tin khách, thiết bị và mô tả sự cố. Hệ thống gợi ý nhóm yêu cầu và mức ưu tiên, kỹ thuật viên quyết định.",
        "The technician records the customer, device and problem. The system suggests a category and priority; the technician decides."),
      t("Màn hình lập phiếu tiếp nhận với thông tin khách, thiết bị và mô tả sự cố", "Intake form with customer, device and problem description")],
    ["buoc-2-trieu-chung", 1600, 1041,
      t("Ghi nhận triệu chứng", "Symptom selection"),
      t("Mô tả tiếng Việt hoặc tiếng Anh được dùng để lọc triệu chứng và thu hẹp 48 mã lỗi xuống các mã liên quan.",
        "A description in Vietnamese or English filters the symptoms, then narrows 48 fault codes down to the relevant ones."),
      t("Màn hình chọn triệu chứng, còn 3 mã lỗi liên quan", "Symptom picker with 3 related fault codes left")],
    ["buoc-3-goi-y", 1600, 1536,
      t("Gợi ý mã lỗi", "Fault code suggestions"),
      t("Mỗi gợi ý kèm lý do: số triệu chứng khớp, độ tương đồng và độ tin cậy. Kỹ thuật viên là người xác nhận mã lỗi.",
        "Every suggestion shows its reasons: matching symptoms, similarity and confidence. The technician confirms the fault code."),
      t("Màn hình so sánh các mã lỗi được gợi ý kèm lý do", "Suggested fault codes with the reasons behind each one")],
    ["buoc-4-chot-phi", 1600, 1000,
      t("Chốt phí và bàn giao", "Billing and handover"),
      t("Tổng tiền được hiển thị lại để xác nhận. Sau khi chốt, phiếu được khóa và không thể sửa chi phí.",
        "The total is shown again for confirmation. Once closed, the ticket is locked and its costs cannot be changed."),
      t("Hộp xác nhận chốt phí 850.000 đồng", "Confirmation dialog for a total of 850,000 VND")],
  ];

  const rules = [
    [t("Phải có bằng chứng mới được xác minh nguyên nhân hỏng", "A root cause can only be verified with evidence"), "R27, XM-12",
      t("Xác minh nguyên nhân, sau đó hoàn kho linh kiện dùng làm bằng chứng", "Verify the cause, then return the part used as evidence"),
      t("Phiếu vẫn ghi “Đã xác minh”", "Ticket still says “Verified”"),
      t("Tự về “Chưa xác minh”", "Reverts to “Not verified”")],
    [t("Đánh giá dịch vụ từ 1 đến 5 sao", "Service ratings range from 1 to 5 stars"), "R3, DG-06",
      t("Gửi request 0 sao, bỏ qua giao diện", "Send a 0-star request, bypassing the UI"),
      t("Lưu thành 5 sao", "Saved as 5 stars"),
      t("Từ chối, không lưu", "Rejected, nothing saved")],
    [t("Phiếu chỉ có bốn trạng thái", "A ticket has only four states"), "R2, TN-22",
      t("Gửi trạng thái không hợp lệ", "Send an invalid state"),
      t("Hệ thống chấp nhận", "Accepted"),
      t("Từ chối, giữ “Chờ khám”", "Rejected, stays “Waiting”")],
  ];

  const groups = [
    [t("Truy cập khi chưa đăng nhập", "Unauthenticated access"), 17, 25, 25],
    [t("Phân quyền", "Authorization"), 21, 27, 27],
    [t("Tiếp nhận phiếu", "Ticket intake"), 20, 27, 27],
    [t("Đánh giá của khách", "Customer reviews"), 8, 12, 12],
    [t("Đăng nhập", "Sign-in"), 12, 15, 15],
    [t("11 nhóm còn lại", "11 other groups"), 184, 196, 197],
  ];

  // Mỗi điểm nhìn: tên, rồi khung cần phóng tới (trái, trên, phải, dưới) tính theo tỉ lệ ảnh
  const uml = [
    ["uml-use-case", 1800, 1798, "Use Case", t("Sơ đồ Use Case: ba actor và phạm vi chức năng", "Use case diagram: three actors and their functions"), [
      [t("Ba actor và phạm vi chức năng", "Three actors and their functions"), 0, 0, 1, 1],
      [t("«extend»: chốt lỗi sau khi chẩn đoán", "«extend»: confirming a fault after diagnosis"), 0, .38, .52, .67],
      [t("Quản trị viên: kho tri thức, mô hình AI", "Admin: knowledge base and AI models"), .49, .07, 1, .75]]],
    ["uml-hoat-dong", 1800, 1992, "Activity", t("Sơ đồ Activity: vòng đời phiếu sửa chữa", "Activity diagram: repair ticket life cycle"), [
      [t("Vòng đời phiếu qua ba swimlane", "Ticket life cycle across three swimlanes"), 0, 0, 1, 1],
      [t("Đối chiếu rule, xếp hạng mã lỗi", "Rule matching and fault ranking"), .1, .15, .74, .33],
      [t("Chưa đạt: quay lại bước sửa chữa", "Failed check: back to repair"), 0, .43, .75, 0.698],
      [t("Chốt phí và bàn giao", "Billing and handover"), .1, .85, 1, 1]]],
    ["uml-tuan-tu", 1800, 1720, "Sequence", t("Sơ đồ Sequence: từ triệu chứng đến xác nhận lỗi", "Sequence diagram: from symptoms to a confirmed fault"), [
      [t("Từ triệu chứng đến xác nhận lỗi", "From symptoms to a confirmed fault"), 0, 0, 1, 1],
      [t("Mô hình AI chỉ chạy khi đủ điều kiện", "The AI model runs only when eligible"), .39, .15, 1, .43],
      [t("Kiểm tra quyền và ghi trong transaction", "Permission check and writes in one transaction"), .47, .6, 1, .86]]],
  ];

  const prs = [
    [58, t("Giao diện web quản trị: đăng nhập, người dùng, thiết bị, phiên", "Admin web app: sign-in, users, devices, sessions")],
    [39, t("Tích hợp client với đường hầm mã hóa", "Client integration with the encrypted tunnel")],
    [57, t("Client tự đổi khóa phiên mỗi 120 giây", "Client renews its session key every 120 seconds")],
    [83, t("Client Windows và đóng gói bản x64", "Windows client and x64 packaging")],
  ];

  const title = `${t("Trương Tuấn Vĩnh", "Truong Tuan Vinh")}, ${ROLE}`;
  const desc = t(
    `Portfolio của Trương Tuấn Vĩnh, sinh viên năm 4 HUTECH, ${ROLE}. ${SKILLS}. Đồ án IT Helpdesk: 30 ràng buộc toàn vẹn, 454 test case.`,
    `Portfolio of Truong Tuan Vinh, final-year student at HUTECH, ${ROLE}. ${SKILLS}. IT Helpdesk project: 30 integrity constraints, 454 test cases.`);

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
<link rel="icon" href="${base}favicon.ico" sizes="32x32">
<link rel="icon" href="${base}assets/bieu-tuong.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${base}assets/bieu-tuong-180.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<script>
(function (r, n) {
  r.classList.add("js");
  // Màn hình tải: bỏ qua khi máy yêu cầu giảm chuyển động hoặc khi đổi ngôn ngữ trong trang
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (n && n.type === "back_forward") return;
  if (n && n.type !== "reload" && document.referrer.indexOf(location.origin + "/") === 0) return;
  r.classList.add("loading");
  // Có màn hình tải thì luôn bắt đầu từ đầu trang, không nhảy về chỗ đang xem dở hay mục trong link
  history.scrollRestoration = "manual";
  addEventListener("pagehide", function () { history.scrollRestoration = "auto"; });
  if (location.hash) history.replaceState(null, "", location.pathname + location.search);
  setTimeout(function () { r.classList.remove("loading"); }, 7000);
})(document.documentElement, performance.getEntriesByType("navigation")[0]);
</script>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..800&display=swap">
<link rel="stylesheet" href="${base}style.css?v=${ver("style.css")}">
</head>
<body>
<div class="loader" aria-hidden="true">
  <div class="ld-bg"></div>
  <svg class="ld-v" viewBox="0 0 64 64"><path class="ld-line" pathLength="1" d="M21 57L7 24H21L28.910 42.190L44.500 13H58L34 57Z"/><path class="ld-a" d="M7 24H21L31 47L27.500 57H21Z"/><path class="ld-b" d="M21 57H34L58 13H44.500Z"/></svg>
  <div class="ld-text">
    <p class="ld-name">${t("Trương Tuấn Vĩnh", "Truong Tuan Vinh").split(" ").map((w, k, a) => `<span class="w">${[...w].map((c, m) => `<i style="--n:${a.slice(0, k).join("").length + m}">${c}</i>`).join("")}</span>`).join(" ")}</p>
    <p class="ld-steps"><span>${t("Phân tích", "Analyse")}</span><span>${t("Thiết kế", "Design")}</span><span>${t("Kiểm thử", "Test")}</span></p>
  </div>
</div>
<a class="skip" href="#main">${t("Đến nội dung chính", "Skip to content")}</a>

<header class="hero" id="top">
  <div class="light" aria-hidden="true"></div>
  <div class="shot">
    ${img("vinh-nguoc-sang", 1290, 2229, t("Trương Tuấn Vĩnh mặc vest, chụp ngược sáng", "Truong Tuan Vinh in a suit, backlit portrait"), 'fetchpriority="high"')}
    <h1><span>${t("Trương <br>Tuấn Vĩnh", "Truong <br>Tuan Vinh")}</span></h1>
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
    <p class="role"><span>System Analyst /</span> <span>Business Analyst</span></p>
    <p class="lead">${SKILLS.split(", ").map((s, k, a) => `<span>${s}${k < a.length - 1 ? " ·" : ""}</span>`).join(" ")}</p>
    <p class="who">${t("Sinh viên năm 4 Hệ thống thông tin, HUTECH. Ứng tuyển Intern&nbsp;/&nbsp;Fresher.", "Final-year Information Systems student at HUTECH. Open to Intern&nbsp;/&nbsp;Fresher roles.")}</p>
    <p class="acts"><a class="btn" href="mailto:${EMAIL}" data-pick="mail">${t("Gửi email cho Vĩnh", "Email Vinh")}</a>${cv}<a class="btn ghost" href="${GH}">${t("Xem GitHub", "View GitHub")}</a></p>
    <dl class="proof">
      <div class="stack"><dt>Full-stack</dt><dd><ul class="techs">${techs}</ul></dd></div>
      <div><dt>UI/UX Design</dt><dd><a href="#do-an">IT Helpdesk</a>, <a href="#roll-call">Roll-Call</a>, <a href="#motion">Motion</a></dd></div>
      <div><dt>Software Testing</dt><dd><a href="#kiem-thu">${t("454 test case, 453 pass", "454 test cases, 453 pass")}</a></dd></div>
    </dl>
  </div>
  <div class="badge" data-badge>
    <svg class="strap" aria-hidden="true"><defs><path id="day"/></defs><path class="s-back"/><path class="s-front"/><text dy=".34em"><textPath href="#day">${(t("Trương Tuấn Vĩnh", "Truong Tuan Vinh") + "   /   ").repeat(8).replace(/ /g, "\u00a0")}</textPath></text></svg>
    <button class="tag" type="button" aria-label="${t("Thẻ nhân viên của Trương Tuấn Vĩnh. Kéo để đung đưa, bấm để lật.", "Staff badge of Truong Tuan Vinh. Drag to swing it, click to flip it.")}">
      <span class="clip" aria-hidden="true"></span>
      <span class="spin" aria-hidden="true">
        <span class="face front">
          <span class="slot"></span>
          <span class="tag-top">${MARK}</span>
          <img src="${base}assets/anh-the.webp" width="620" height="573" alt="" draggable="false">
          <span class="tag-name">${t("Trương<br>Tuấn Vĩnh", "Truong<br>Tuan Vinh")}</span>
          <span class="tag-role">System Analyst<br>Business Analyst</span>
        </span>
        <span class="face back">
          <span class="slot"></span>
          ${QR}
          <span class="tag-scan">${t("Quét để mở trang này trên điện thoại", "Scan to open this page on your phone")}</span>
          <span class="tag-role">${t("Hệ thống thông tin<br>HUTECH, 2023 đến 2027", "Information Systems<br>HUTECH, 2023 to 2027")}</span>
        </span>
      </span>
      <span class="hint" aria-hidden="true">${t("Kéo thử, bấm để lật", "Drag it, click to flip")}</span>
    </button>
  </div>
</header>

<main id="main">
<section class="trace" aria-labelledby="h-trace"><div class="pin"><div class="wrap trace-in">
  <div class="trace-text">
    <h2 id="h-trace">${t("Race condition khi chốt phí đồng thời", "Race condition in concurrent billing")}</h2>
    <p>${t("Ràng buộc R29 trong đồ án chuyên ngành: phiếu sửa chữa đã chốt phí thì không được chốt lại. Test case gửi sáu request chốt phí đồng thời cho mỗi phiếu, trên mười phiếu, tiền công 100.000đ một phiếu.",
      "Constraint R29 from my specialised project: a closed repair ticket cannot be charged again. The test case sends six concurrent closing requests for each of ten tickets, with a labour fee of 100,000 VND each.")}</p>
    <div class="switch" role="group" aria-label="${t("Chọn lần chạy", "Choose a run")}">
      <button type="button" data-run="before" aria-pressed="true">${t("Lần chạy đầu", "First run")}</button>
      <button type="button" data-run="after" aria-pressed="false">${t("Sau khi sửa", "After the fix")}</button>
    </div>
    <div class="say" aria-live="polite">
      <p data-say="before">${t("Chín trên mười phiếu bị ghi lặp. Hệ thống đọc trạng thái rồi mới ghi, nên các request đồng thời đều thấy phiếu còn mở.",
        "Nine of ten tickets were charged repeatedly. The system read the state first and wrote later, so concurrent requests all saw the ticket as open.")}</p>
      <p data-say="after" hidden>${t("Không phiếu nào bị ghi lặp. Phiếu được khóa ngay trong transaction: request đầu tiên thành công, năm request sau bị từ chối.",
        "No ticket was charged twice. The ticket is now locked inside the transaction: the first request goes through, the other five are refused.")}</p>
    </div>
  </div>
  <figure class="chart" data-state="before" >
    <p class="total"><span class="num" data-total>${t("5.400.000đ", "5,400,000₫")}</span> <span>${t("tiền công được ghi, đúng ra là 1.000.000đ", "labour charges recorded, expected 1,000,000₫")}</span></p>
    <div class="cols" role="img" aria-label="${t("Lần đầu, số dòng tiền công của mười phiếu lần lượt là 1, 6, 6, 6, 6, 6, 5, 6, 6, 6. Sau khi sửa, cả mười phiếu đều có đúng 1 dòng.", "First run: labour lines per ticket were 1, 6, 6, 6, 6, 6, 5, 6, 6, 6. After the fix all ten have exactly 1.")}">
      ${BEFORE.map((n, c) => `<div class="col">${Array.from({ length: 6 }, (_, i) => `<i class="${i === 0 ? "ok" : i < n ? "dup" : "none"}" style="--d:${c * 28 + (5 - i) * 34}ms"></i>`).join("")}</div>`).join("\n      ")}
    </div>
    <figcaption>${t("Mỗi cột là một phiếu, mỗi ô là một lần tiền công được ghi. Test case CP-16, ngày 22/12/2026.", "Each column is a ticket, each block one labour charge. Test case CP-16, 22 December 2026.")}</figcaption>
  </figure>
</div></div></section>

<section class="rules wrap" aria-labelledby="h-rules">
  <h2 id="h-rules">${t("Ba lỗi ràng buộc toàn vẹn khác đã khắc phục", "Three more integrity constraint defects, fixed")}</h2>
  <table class="rt">
    <thead><tr><th scope="col">${t("Ràng buộc", "Constraint")}</th><th scope="col">Test scenario</th><th scope="col">${t("Lần chạy đầu", "First run")}</th><th scope="col">${t("Sau khi sửa", "After the fix")}</th></tr></thead>
    <tbody>
    ${rules.map(([r, id, how, a, b]) => `<tr><th scope="row">${r}<small>${id}</small></th><td data-l="Test scenario">${how}</td><td class="bad" data-l="${t("Lần chạy đầu", "First run")}">${a}</td><td class="good" data-l="${t("Sau khi sửa", "After")}">${b}</td></tr>`).join("\n    ")}
    </tbody>
  </table>
</section>

<section class="case" id="do-an" aria-labelledby="h-case">
  <div class="wrap">
    <div class="case-head"><div class="case-text">
      <h2 id="h-case">${t("IT Helpdesk: quản&nbsp;lý chẩn&nbsp;đoán và giải&nbsp;pháp sự&nbsp;cố máy&nbsp;tính", "IT Helpdesk: diagnosing and resolving computer faults")}</h2>
      <div>
        <p>${t("Đồ án chuyên ngành, làm cá nhân từ tháng 8/2026. Hệ thống quản lý quy trình sửa chữa cho cửa hàng máy tính, từ tiếp nhận đến bàn giao.",
          "Specialised project, built individually since August 2026. A repair management system for computer shops, from intake to handover.")}</p>
        <p>${t("Phạm vi: phân tích nghiệp vụ, mô hình hóa UML, thiết kế database 20 bảng với 30 ràng buộc toàn vẹn và phát triển full-stack bằng ASP.NET Core 8 MVC, SQL Server, ONNX Runtime và ML.NET.",
          "Scope: business analysis, UML modelling, database design with 20 tables and 30 integrity constraints, and full-stack development with ASP.NET Core 8 MVC, SQL Server, ONNX Runtime and ML.NET.")}</p>
        <p><a href="${GH}/Specialized-Project-DACN">${t("Source code trên GitHub", "Source code on GitHub")}</a></p>
      </div></div>
      <div class="robot"><canvas data-robot role="img" aria-label="${t("DeskAI, robot trợ lý của IT Helpdesk theo phong cách pixel, đeo tai nghe và cầm cờ lê", "DeskAI, the IT Helpdesk assistant robot in pixel art, wearing a headset and holding a wrench")}"></canvas></div>
    </div>

  </div>
  <div class="walk"><div class="pin"><div class="wrap walk-in">
    <div class="walk-side">
      <h3>${t("Quy trình xử lý phiếu sửa chữa", "Repair ticket workflow")}</h3>
      <ol>
        ${steps.map((s, i) => `<li${i ? "" : ' class="on"'}><button type="button" data-step="${i}">${s[3]}</button><p>${s[4]}</p></li>`).join("\n        ")}
      </ol>
    </div>
    <div class="deck">
      ${steps.map((s, i) => `<div class="card c${i + 1}"><button type="button" class="win zoom" data-zoom><span class="win-bar"><b>IT Helpdesk</b> ${s[3]}</span><span class="scr">${img(s[0], s[1], s[2], s[5])}</span></button><span class="peek" aria-hidden="true">${img("chi-tiet-" + (i + 1), ...PEEK[i], "")}</span></div>`).join("\n      ")}
    </div>
  </div></div></div>

  <div class="sheets" role="group" aria-labelledby="h-uml">
    <div class="wrap">
      <div class="sh-head">
        <h3 id="h-uml">${t("Thiết kế hệ thống với UML", "System design in UML")}</h3>
        <div class="tabs" role="group" aria-label="${t("Chọn sơ đồ", "Choose a diagram")}">${uml.map((u, i) => `<button type="button" data-tab="${i}" aria-pressed="${!i}">${u[3]}</button>`).join("")}</div>
      </div>
      <div class="plan">
        ${uml.map(([n, w, h, , c, pts], i) => `<div class="sheet${i ? "" : " on"}">
          <div class="board"><button type="button" class="paper zoom" data-zoom="${base}assets/${n}.webp" style="--w:${w};--h:${h}">${img(n, w, h, c)}${img(n, w, h, "", 'class="net" loading="lazy"')}</button></div>
          <ol>${pts.map(([p, ...at], k) => `<li><button type="button" data-at="${at}"${k ? "" : ' aria-current="true"'}>${p}</button></li>`).join("")}</ol>
        </div>`).join("\n        ")}
      </div>
      <button type="button" class="pause" data-stop="${t("Tạm dừng", "Pause")}" data-go="${t("Tự chạy", "Play")}" hidden>${t("Tạm dừng", "Pause")}</button>
    </div>
  </div>

  <div class="wrap">
    <div class="tests" id="kiem-thu">
      <div>
        <h3>${t("Kết quả kiểm thử", "Test results")}</h3>
        <p>${t("Cùng bộ 303 test case: lần đầu pass 262, sau khi sửa pass 302. Bộ test hiện có 454 test case, pass 453, gồm Functional, Authorization và Negative Testing.",
          "Same 303 test cases: 262 passed on the first run, 302 after fixes. The suite now has 454 test cases, 453 passing, covering functional, authorization and negative testing.")}</p>
      </div>
      <div>
        <table class="gt">
          <thead><tr><th scope="col">${t("Nhóm test case", "Test group")}</th><th scope="col">${t("Lần đầu", "First")}</th><th scope="col">${t("Đã sửa", "Fixed")}</th><th scope="col">${t("Tổng", "Total")}</th></tr></thead>
          <tbody>${groups.map(([g, a, b, n]) => `<tr><th scope="row">${g}<span class="bar" style="--a:${a / n};--b:${b / n}"></span></th><td>${a}</td><td>${b}</td><td>${n}</td></tr>`).join("")}</tbody>
          <tfoot><tr><th scope="row">${t("Cộng", "All")}</th><td>262</td><td>302</td><td>303</td></tr></tfoot>
        </table>
      </div>
    </div>

    <div class="limits">
      <h3>${t("Giới hạn hiện tại", "Known limitations")}</h3>
      <ul>
        <li>${t("Một test case còn fail vì thiếu tệp mô hình ML.NET. Khi đó hệ thống dùng rule và mô hình ONNX, dự đoán của ML.NET để trống.", "One test case still fails because an ML.NET model file is missing. The system falls back to rules and the ONNX model, and leaves the ML.NET prediction empty.")}</li>
        <li>${t("AI gợi ý đúng mức ưu tiên cho 30 trên 40 mô tả, so với 17 khi chỉ dùng rule. Tập dữ liệu này từng dùng khi phát triển nên chưa phải đánh giá độc lập.", "AI-assisted priority suggestions were right for 30 of 40 descriptions, against 17 with rules alone. That set was also used during development, so it is not an independent evaluation.")}</li>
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
      <p>${t("Đồ án nhóm năm người, môn Lập trình mạng: VPN xây dựng bằng Go với đường hầm mã hóa qua UDP. Vai trò: phát triển client Linux, Windows và web admin.",
        "A five-person networking project: a VPN written in Go with an encrypted tunnel over UDP. Role: Linux and Windows client, admin web app.")}</p>
      <p><a href="https://github.com/MinhVu309/veilnet-vpn">${t("Repository của nhóm", "Team repository")}</a></p>
    </div>
    <div>
      <p>${t("Mười pull request đã được nhóm review và merge. Tiêu biểu:", "Ten pull requests reviewed and merged by the team. Highlights:")}</p>
      <ul class="prs">
        ${prs.map(([n, d]) => `<li><a href="${PR}${n}">${d}</a></li>`).join("\n        ")}
      </ul>
    </div>
  </article>

  <div class="phones">
    <article id="roll-call">
      <a class="ph" data-drift href="${GH}/Roll-Call" aria-label="${t("Mở Roll-Call trên GitHub", "Open Roll-Call on GitHub")}"><span class="ph-in"><span class="dev sau">${img("roll-call-toi", 720, 1600, t("Màn hình chính Roll-Call, giao diện tối", "Roll-Call home screen, dark theme"))}</span><span class="dev">${img("roll-call", 720, 1600, t("Màn hình chính ứng dụng Roll-Call", "Roll-Call home screen"))}</span></span></a>
      <h3>Roll-Call</h3>
      <p>${t("App điểm danh sinh viên, mình xây dựng. QR Code có hiệu lực 90 giây, kết hợp xác thực vị trí GPS để hạn chế điểm danh hộ. Ba vai trò: quản trị, giảng viên, sinh viên.",
        "Student attendance app, built by me. QR codes expire after 90 seconds and are checked against GPS location to limit proxy attendance. Three roles: admin, lecturer, student.")}</p>
      <p class="tech">Flutter, REST API</p>
      <p class="go"><a href="${GH}/Roll-Call">${t("Xem Roll-Call trên GitHub", "Roll-Call on GitHub")}</a><a href="${GH}/Roll-Call/releases">${t("Tải bản Android", "Get the Android build")}</a></p>
    </article>
    <article id="motion">
      <a class="ph" data-drift href="${GH}/Motion" aria-label="${t("Mở Motion trên GitHub", "Open Motion on GitHub")}"><span class="ph-in"><span class="dev">${img("motion", 720, 1600, t("Màn hình đăng nhập ứng dụng Motion", "Motion sign-in screen"))}</span></span></a>
      <h3>Motion</h3>
      <p>${t("App Android phát hiện dấu hiệu té ngã, mình xây dựng. App yêu cầu người dùng xác nhận trước; nếu không có phản hồi, app gửi SOS cho người thân qua SIM.",
        "Android app that detects signs of a fall, built by me. It asks the user to confirm first and sends an SOS to relatives via SIM if there is no response.")}</p>
      <p class="tech">Flutter, Node.js, PostgreSQL</p>
      <p class="go"><a href="${GH}/Motion">${t("Xem Motion trên GitHub", "Motion on GitHub")}</a><a href="${GH}/Motion/releases">${t("Tải bản Android", "Get the Android build")}</a></p>
    </article>
  </div>
</section>

<section class="about wrap" id="ve-minh" aria-labelledby="h-about">
  <h2 id="h-about">${t("Về mình", "About me")}</h2>
  <div class="about-text">
    <p>${t("Mình luôn làm rõ yêu cầu trước khi thiết kế. Trải nghiệm Software Testing đầu tiên là hỗ trợ một người anh đi trước kiểm thử hệ thống, từ đó mình đánh giá phần mềm theo góc nhìn của người dùng.",
      "I clarify requirements before designing. My first software testing experience was helping a more experienced colleague test a system, and I have assessed software from the user's perspective ever since.")}</p>
    <p>${t("Ngoài giờ học, mình sản xuất video lịch sử bằng tranh minh họa và giọng dẫn: trận Bạch Đằng năm 938, Hai Bà Trưng, Joan of Arc.",
      "Outside class I produce illustrated, narrated history videos: the 938 battle of Bach Dang, the Trung Sisters, Joan of Arc.")}</p>
  </div>
  <dl>
    <div><dt>${t("Học vấn", "Education")}</dt><dd>${t(`Đại học Công nghệ TP.HCM (HUTECH), 2023 đến 2027 (dự kiến). Công nghệ thông tin, chuyên ngành Hệ thống thông tin. GPA ${GPA}.`, `HUTECH University, 2023 to 2027 (expected). Information Technology, majoring in Information Systems. GPA ${GPA}.`)}</dd></div>
    <div><dt>System Analysis &amp; Design</dt><dd>${t("UML (Use Case, Activity, Sequence), ERD, business rule. StarUML, PowerDesigner.", "UML (Use Case, Activity, Sequence), ERD, business rules. StarUML, PowerDesigner.")}</dd></div>
    <div><dt>Full-stack Development</dt><dd>${LANGS}, ${TOOLS}. Code review.</dd></div>
    <div><dt>AI-assisted Development</dt><dd>${t("Ứng dụng AI trong phân tích, lập trình và kiểm thử; tự review và quyết định kết quả đưa vào sản phẩm.", "AI applied across analysis, coding and testing; I review the output and decide what goes into the product.")}</dd></div>
    <div><dt>English</dt><dd>B1</dd></div>
  </dl>
</section>
</main>

<footer class="end" id="lien-he">
  <div class="wrap">
    <div class="end-main">
      <div>
        <h2>${t("Mình đang tìm vị trí System Analyst hoặc Business Analyst", "I am looking for a System Analyst or Business Analyst role")}</h2>
        <p class="end-lead">${t("Sẵn sàng cho vị trí Intern&nbsp;/&nbsp;Fresher. Nếu phù hợp, vui lòng gửi JD qua email.",
          "Open to Intern&nbsp;/&nbsp;Fresher roles. If this looks like a fit, please email me the job description.")}</p>
        <p class="acts"><a class="btn" href="mailto:${EMAIL}" data-pick="mail">${t("Gửi email cho Vĩnh", "Email Vinh")}</a> ${cv} <button class="btn ghost" type="button" data-copy="${EMAIL}" data-done="${t("Đã sao chép", "Copied")}" hidden><span aria-live="polite">${t("Sao chép email", "Copy email")}</span></button></p>
      </div>
      <svg class="end-v" viewBox="4 10 57 50" aria-hidden="true"><path class="ev-a" d="M7 24H21L31 47L27.500 57H21Z"/><path class="ev-b" d="M21 57H34L58 13H44.500Z"/><path class="ev-line" pathLength="1" d="M21 57L7 24H21L28.910 42.190L44.500 13H58L34 57Z"/></svg>
    </div>
    <dl class="end-ways">
      <div><dt>Email</dt><dd><a href="mailto:${EMAIL}" data-pick="mail">${EMAIL}</a></dd></div>
      <div><dt>${t("Điện thoại", "Phone")}</dt><dd><a href="tel:+84979190927" data-pick="tel">0979 190 927</a></dd></div>
      <div><dt>${t("Nhắn tin", "Message")}</dt><dd><a href="https://zalo.me/0979190927">Zalo</a>, <a href="https://wa.me/84979190927">WhatsApp</a></dd></div>
      <div><dt>GitHub</dt><dd><a href="${GH}">github.com/Vinh-205</a></dd></div>
    </dl>
    <div class="end-bar">
      <p>© 2026 ${t("Trương Tuấn Vĩnh", "Truong Tuan Vinh")}</p>
      <nav aria-label="${t("Điều hướng cuối trang", "Footer")}"><ul>
        <li><a href="#do-an">${t("Đồ án", "Project")}</a></li>
        <li><a href="#du-an-khac">${t("Dự án khác", "Other work")}</a></li>
        <li><a href="#ve-minh">${t("Về mình", "About")}</a></li>
        <li><a href="#">${t("Lên đầu trang", "Back to top")}</a></li>
      </ul></nav>
    </div>
  </div>
</footer>

<dialog class="view" aria-label="${t("Xem ảnh lớn", "Full image")}"><button type="button" data-close>${t("Đóng", "Close")}</button><div><img alt=""></div></dialog>
<dialog class="cv" aria-labelledby="h-cv">
  <div class="cv-bar"><strong id="h-cv">${t("CV Trương Tuấn Vĩnh", "Truong Tuan Vinh")}</strong><a class="btn" href="${CV}.pdf" download>${t("Tải PDF", "Download PDF")}</a><button class="btn ghost" type="button">${t("Đóng", "Close")}</button></div>
  <div class="cv-page"><div class="cv-sheet"><img data-src="${CV}.webp?v=${ver(`cv/Truong-Tuan-Vinh-CV${t("", "-EN")}.webp`)}" width="1600" height="2263" alt="${t("Nội dung CV của Trương Tuấn Vĩnh, có thể tải bản PDF ở nút phía trên", "CV of Truong Tuan Vinh, also available as a PDF from the button above")}">${["quang", "chu"].map((n) => `<i class="cv-ink ${n}" data-mask="${base}cv/${n}${t("", "-en")}.webp?v=${ver(`cv/${n}${t("", "-en")}.webp`)}">${CV_BLOCKS.map(([x, y, w, h]) => `<b style="left:${x}%;top:${y}%;width:${w}%;height:${h}%"></b>`).join("")}</i>`).join("")}</div></div>
</dialog>
<dialog class="pick" aria-labelledby="h-pick">
  <strong id="h-pick"></strong>
  <p></p>
  <ul data-for="mail" data-title="${t("Gửi email cho Vĩnh", "Email Vinh")}" data-value="${EMAIL}">
    <li><a href="https://mail.google.com/mail/?view=cm&amp;fs=1&amp;to=${EMAIL}&amp;su=${SUBJECT}">Gmail</a></li>
    <li><a href="https://outlook.office.com/mail/deeplink/compose?to=${EMAIL}&amp;subject=${SUBJECT}">Outlook</a></li>
    <li><a href="mailto:${EMAIL}?subject=${SUBJECT}">${t("Ứng dụng email trên máy", "Email app on this device")}</a></li>
    <li><button type="button" data-done="${t("Đã sao chép", "Copied")}">${t("Sao chép địa chỉ", "Copy address")}</button></li>
  </ul>
  <ul data-for="tel" data-title="${t("Liên hệ qua điện thoại", "Call or message")}" data-value="0979 190 927">
    <li><a href="https://zalo.me/0979190927">Zalo</a></li>
    <li><a href="https://wa.me/84979190927">WhatsApp</a></li>
    <li><a href="tel:+84979190927">${t("Gọi bằng ứng dụng trên máy", "Call with an app on this device")}</a></li>
    <li><button type="button" data-done="${t("Đã sao chép", "Copied")}">${t("Sao chép số", "Copy number")}</button></li>
  </ul>
  <button type="button" class="pick-x">${t("Đóng", "Close")}</button>
</dialog>
<script src="${base}main.js?v=${ver("main.js")}"></script>
</body>
</html>
`;
}

mkdirSync(join(root, "en"), { recursive: true });
// Trang ngoài mở ở tab mới để người xem không rời portfolio
const newTab = (html) => html.replace(/<a (?=[^>]*href="https:)/g, '<a target="_blank" rel="noopener" ');
writeFileSync(join(root, "index.html"), newTab(page("vi")));
writeFileSync(join(root, "en", "index.html"), newTab(page("en")));
console.log("Đã dựng index.html và en/index.html");
