import { useState, useEffect, useMemo } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LabelList, Cell } from "recharts";
import {
  LayoutDashboard, UserPlus, Archive, Target, Sparkles, Copy, Check, ExternalLink,
  Trash2, ChevronLeft, Loader2, Globe, Building2, TrendingUp, Image as ImageIcon,
  RefreshCw, Send, AlertCircle, Search, Award, Users, Star, Wrench, Map, Package, PieChart, Bell, CalendarPlus
} from "lucide-react";

/* ============================================================
   CPC1HN — CHẠM 5 ĐIỂM v3 (hợp nhất)
   5 điểm chạm = 5 lượt chào 5 nhóm sản phẩm khác nhau / 8 tuần
   - Chấm điểm chọn khách (100đ) + AI phân tích tiềm năng
   - Ràng buộc thị trường (Thuốc/TPCN/Mỹ phẩm/TBYT) + né exclusive
   - Kế hoạch AI: sản phẩm + pitch EN + image prompt customize
   - Kho tool (flyer slot logo, key trọng tâm) khớp từng lượt chào
   - Deadline 8 tuần + trạng thái phản hồi + shooting 3 slot/tháng
   - Báo cáo phễu quy đổi
   Lưu trữ: window.storage key 'c5d-v3'
============================================================ */

const C = {
  ink: "#132A43", blue: "#1C5FA8", blueDeep: "#14406F", blueBg: "#EAF2FB",
  paper: "#F4F7FA", card: "#FFFFFF", line: "#D8E2EC",
  amber: "#DE9B2D", amberBg: "#FBF3E2", amberInk: "#8A5E12",
  teal: "#177E63", tealBg: "#E3F2EC",
  red: "#BE4438", redBg: "#FAE8E6",
  grey: "#5B7186", greyBg: "#EDF1F5", faint: "#93A5B5",
};

const CATS = [
  { id: "thuoc", name: "Thuốc" },
  { id: "tpcn", name: "TPCN" },
  { id: "mypham", name: "Mỹ phẩm" },
  { id: "tbyt", name: "Trang thiết bị y tế" },
];

const CLASSIFY = {
  new: { label: "Khách mới tạo nhóm", color: C.blue },
  active_group: { label: "Nhóm đang active", color: C.teal },
  factory: { label: "Vừa gặp nhà máy", color: C.amber },
};

const TOUCH_STATUS = {
  pending: { label: "Chưa chào", color: C.faint },
  sent: { label: "Đã chào", color: C.blue },
  replied: { label: "Đã phản hồi", color: C.amber },
  interested: { label: "Quan tâm", color: C.teal },
  no_reply: { label: "Không phản hồi", color: C.red },
};

const TOOL_TYPES = [
  { id: "flyer_logo", name: "Flyer 1 trang (slot logo khách)", icon: "🪪" },
  { id: "flyer_key", name: "Flyer key sản phẩm", icon: "📄" },
  { id: "anh_goc", name: "Ảnh sản phẩm gốc nội địa", icon: "📷" },
  { id: "khac", name: "Khác (video, bảng giá, dossier…)", icon: "📎" },
];

const TOUCH_OFFSETS = [7, 21, 35, 42, 56];
const WEEK_LABELS = ["Tuần 1", "Tuần 2-3", "Tuần 4-5", "Tuần 6", "Tuần 8"];

/* ---------- Danh mục sản phẩm hợp nhất (cpc1hn.com/products + key export) ---------- */
const RAW_PRODUCTS = [
  // Probiotics & Tiêu hóa
  ["Probiotics & Tiêu hóa", "Progermila / Progermila Forte", "Bacillus clausii 2-4 tỷ CFU, ống BFS 5ml, bền nhiệt, hợp trẻ em", ["tpcn", "thuoc"]],
  ["Probiotics & Tiêu hóa", "Baciforte", "Bacillus clausii 4x10^9 cfu/5ml", ["tpcn", "thuoc"]],
  ["Probiotics & Tiêu hóa", "Bacizin", "Bacillus clausii + Kẽm gluconate — miễn dịch & tiêu hóa trẻ em", ["tpcn"]],
  ["Probiotics & Tiêu hóa", "Beejuvit Subtilis", "Bacillus subtilis — tiêu hóa, miễn dịch", ["tpcn"]],
  ["Probiotics & Tiêu hóa", "Neutracid Gel", "Antacid gel Mg(OH)2 4% + Al(OH)3 3.5% + Simethicone, 3D matrix, vị sữa — top 3 OTC VN & Cambodia", ["thuoc"]],
  ["Probiotics & Tiêu hóa", "Kapluz Resol", "Glucose + KCl + NaCl — bù nước điện giải, túi softbag", ["thuoc"]],
  // Sắt & Mẹ bầu
  ["Sắt & Phụ nữ", "Safoli", "Iron (III) polymaltose + Acid folic — thiếu máu thai kỳ", ["thuoc", "tpcn"]],
  ["Sắt & Phụ nữ", "Fogyma", "Iron (III) hydroxide polymaltose — phụ nữ & trẻ em", ["thuoc"]],
  ["Sắt & Phụ nữ", "Femalto", "Ferric (III) hydroxide polymaltose", ["thuoc"]],
  // Phụ khoa & Chăm sóc cá nhân
  ["Phụ khoa & Chăm sóc cá nhân", "Vagiodin", "Povidone-iodine 200mg viên đặt phụ khoa", ["thuoc"]],
  ["Phụ khoa & Chăm sóc cá nhân", "pH Balance / Bio Intimate Gel / Protect Intimate Gel", "Gel/bọt vệ sinh lactic acid + prebiotic — giảm ngứa, khử mùi, cân bằng pH", ["mypham"]],
  ["Phụ khoa & Chăm sóc cá nhân", "pH Balance Baby", "Bọt vệ sinh cho bé trai & bé gái — dịu nhẹ, ngừa hăm tã", ["mypham"]],
  ["Phụ khoa & Chăm sóc cá nhân", "Newbornz Cord", "Chlorhexidine gluconate — chăm sóc rốn sơ sinh", ["thuoc", "tbyt"]],
  ["Phụ khoa & Chăm sóc cá nhân", "Conadin roll-on (Fresh & Clean / Strong)", "Lăn khử mùi kháng khuẩn, ngăn mùi 48h", ["mypham"]],
  // Nhãn khoa OTC
  ["Nhãn khoa OTC", "Hexami B12", "Vitamin B12 + Na hyaluronate — mỏi mắt văn phòng, kính áp tròng", ["thuoc", "tbyt"]],
  ["Nhãn khoa OTC", "Hexami Cataract", "L-Carnosine + antioxidants — người cao tuổi", ["thuoc", "tbyt"]],
  ["Nhãn khoa OTC", "Hexami Refresh / Trazolin", "Tetrahydrozoline — giảm đỏ, làm dịu mắt", ["thuoc"]],
  ["Nhãn khoa OTC", "Hyalube", "Na hyaluronate 0.18% — khô mắt, ống đơn liều không chất bảo quản", ["tbyt"]],
  ["Nhãn khoa OTC", "Aritear / GelB5 Eye", "Carbomer 0.2% & Dexpanthenol 5% — nước mắt nhân tạo", ["tbyt", "thuoc"]],
  ["Nhãn khoa OTC", "Hexami Cap", "Viên uống bổ mắt — tăng cường thị lực, giảm mờ nhức mỏi", ["tpcn"]],
  ["Nhãn khoa OTC", "Hantra 0.9%", "NaCl 0.9% rửa mắt hằng ngày", ["tbyt"]],
  // Nhãn khoa kê đơn
  ["Nhãn khoa kê đơn (ACTD)", "Tobrameson", "Tobramycin 3mg/ml + Dexamethasone 1mg/ml — hậu phẫu cataract", ["thuoc"]],
  ["Nhãn khoa kê đơn (ACTD)", "Dexamoxi", "Moxifloxacin 5mg/ml + Dexamethasone 1mg/ml", ["thuoc"]],
  ["Nhãn khoa kê đơn (ACTD)", "Dexalevo-drop", "Levofloxacin 5mg/ml + Dexamethasone 1mg/ml", ["thuoc"]],
  ["Nhãn khoa kê đơn (ACTD)", "Moxieye", "Moxifloxacin 5mg/ml — chai 10/5/2ml + ống 0.4ml", ["thuoc"]],
  ["Nhãn khoa kê đơn (ACTD)", "Cifluron", "Ciprofloxacin 3mg/ml — loét giác mạc", ["thuoc"]],
  ["Nhãn khoa kê đơn (ACTD)", "Rifado", "Rifamycin sodium 26mg/ml", ["thuoc"]],
  ["Nhãn khoa kê đơn (ACTD)", "Copatal 0.2%", "Olopatadine — viêm kết mạc dị ứng", ["thuoc"]],
  ["Nhãn khoa kê đơn (ACTD)", "Ketofen-drop", "Ketotifen 0.5mg/ml — dị ứng cấp & mạn", ["thuoc"]],
  ["Nhãn khoa kê đơn (ACTD)", "Brinmotin", "Brimonidine 0.2% + Timolol 0.5% — glaucoma", ["thuoc"]],
  ["Nhãn khoa kê đơn (ACTD)", "Timo Drop", "Timolol 5mg/ml — tăng nhãn áp", ["thuoc"]],
  ["Nhãn khoa kê đơn (ACTD)", "Pilo Drop", "Pilocarpine 1.25/2/4% — glaucoma", ["thuoc"]],
  ["Nhãn khoa kê đơn (ACTD)", "Myodrops 0.025%", "Atropine 0.025% — kiểm soát cận thị trẻ em", ["thuoc"]],
  ["Nhãn khoa kê đơn (ACTD)", "Lotepred / Premifla", "Loteprednol & Fluorometholone — corticoid an toàn hậu phẫu", ["thuoc"]],
  ["Nhãn khoa kê đơn (ACTD)", "Ducain", "Proparacaine 0.5% — gây tê bề mặt", ["thuoc"]],
  ["Nhãn khoa kê đơn (ACTD)", "Uni-Porimun / DTP-Relaxx", "Cyclosporine 0.05-0.1% — khô mắt nặng", ["thuoc"]],
  ["Nhãn khoa kê đơn (ACTD)", "Hexieye", "Chlorhexidine 0.02% sát khuẩn mắt", ["thuoc"]],
  // Khí dung & Hen
  ["Khí dung & Hen (thế mạnh)", "Zensonid Forte / Zensonid 200", "Budesonide 1mg/2ml nebulizer & 200mcg inhaler — hen, COPD", ["thuoc"]],
  ["Khí dung & Hen (thế mạnh)", "Zensalbu 2.5 / 5.0 / Inhaler / Salbutop", "Salbutamol nebulizer & inhaler 100mcg", ["thuoc"]],
  ["Khí dung & Hen (thế mạnh)", "Zenferol / Prafeno Inhaler", "Ipratropium + Fenoterol — giãn phế quản", ["thuoc"]],
  ["Khí dung & Hen (thế mạnh)", "Topi Nebuliser", "Tobramycin 300mg/5ml khí dung — nhiễm khuẩn hô hấp", ["thuoc"]],
  ["Khí dung & Hen (thế mạnh)", "Zenace", "Acetylcysteine khí dung — long đờm", ["thuoc"]],
  ["Khí dung & Hen (thế mạnh)", "Nebusal / Nebusal 3", "NaCl đẳng trương & ưu trương 3% khí dung — trẻ em", ["thuoc", "tbyt"]],
  // Xịt mũi
  ["Xịt mũi", "NasalMist Baby", "Saline + khuynh diệp, bag-on-valve — bé & người lớn", ["tbyt", "mypham"]],
  ["Xịt mũi", "NasalMist Allergic Rhinitis", "Hypertonic saline + Thyme + L-theanine — viêm mũi dị ứng", ["tbyt"]],
  ["Xịt mũi", "NasalMist Cold&Flu", "Hypertonic saline + Copper + Iota carrageenan", ["tbyt"]],
  ["Xịt mũi", "Baci Nebusal", "Xịt bào tử lợi khuẩn — viêm xoang, viêm mũi dị ứng (bản người lớn & trẻ em)", ["tpcn", "tbyt"]],
  ["Xịt mũi", "Nebusal Húng Chanh 1.3%", "Nước muối ưu trương + húng chanh — giảm nghẹt mũi, sổ mũi cho bé", ["tbyt"]],
  ["Xịt mũi", "Zentason", "Mometasone 50mcg/liều — viêm mũi dị ứng, polyp", ["thuoc"]],
  ["Xịt mũi", "Flixone / Cleson / Benasal / Beclo Spray", "Fluticasone / Ciclesonide / Budesonide / Beclometasone", ["thuoc"]],
  ["Xịt mũi", "Mucome Spray / Mucome Baby", "Xylometazoline 0.1% & 0.05% — thông mũi nhanh", ["thuoc"]],
  // Ho & hô hấp
  ["Ho & Hô hấp", "Zentokid Ivy", "Siro ho: cao thường xuân + elderberry + Immunepath-IP — an toàn trẻ em", ["tpcn", "thuoc"]],
  // Kháng dị ứng lỏng
  ["Kháng dị ứng dạng lỏng", "Pediarius / Desone", "Desloratadine 0.5mg/ml — chai + ống đơn liều", ["thuoc"]],
  ["Kháng dị ứng dạng lỏng", "Pediallergy", "Levocetirizine 0.5mg/ml oral", ["thuoc"]],
  // Tiêm BFS & Gây mê
  ["Tiêm BFS & Gây mê (bệnh viện)", "Propofol-BFS 10 & 20mg/ml", "Khởi mê & duy trì — nano emulsion, ống BFS chống vỡ", ["thuoc"]],
  ["Tiêm BFS & Gây mê (bệnh viện)", "Lidocain-BFS / Ropicain-BFS", "Lidocaine 2% & Ropivacaine — gây tê vùng, hậu phẫu", ["thuoc"]],
  ["Tiêm BFS & Gây mê (bệnh viện)", "BFS-Atracu / Sugam-BFS", "Atracurium giãn cơ & Sugammadex hóa giải", ["thuoc"]],
  ["Tiêm BFS & Gây mê (bệnh viện)", "Ketorolac-BFS 30mg", "Giảm đau hậu phẫu trung bình-nặng", ["thuoc"]],
  ["Tiêm BFS & Gây mê (bệnh viện)", "Ondansetron-BFS / BFS-Grani", "Chống nôn hậu phẫu", ["thuoc"]],
  // Thần kinh
  ["Thần kinh & Nootropic", "Dokitam / Depaki", "Levetiracetam 100mg/ml uống + tiêm — động kinh", ["thuoc"]],
  ["Thần kinh & Nootropic", "Valpi 200", "Valproate 200mg/ml oral BFS", ["thuoc"]],
  ["Thần kinh & Nootropic", "Neugasol", "Pregabalin 20mg/ml — đau thần kinh", ["thuoc"]],
  ["Thần kinh & Nootropic", "Nupigin / Nupigin Forte", "Piracetam oral solution", ["thuoc"]],
  ["Thần kinh & Nootropic", "Memoback 4mg", "Galantamine 4mg/5ml — Alzheimer", ["thuoc"]],
  ["Thần kinh & Nootropic", "Six AM", "Rotundin + saffron + thảo dược — hỗ trợ ngủ, ống 5ml", ["tpcn"]],
];
const DEFAULT_PRODUCTS = RAW_PRODUCTS.map((p, i) => ({ id: "p" + i, group: p[0], name: p[1], desc: p[2], cls: p[3], selected: true, custom: false }));

/* ---------- helpers ---------- */
const uid = () => Math.random().toString(36).slice(2, 10);
const today = () => new Date().toISOString().slice(0, 10);
const addDays = (iso, d) => { const dt = new Date(iso + "T00:00:00"); dt.setDate(dt.getDate() + d); return dt.toISOString().slice(0, 10); };
const daysLeft = (iso) => Math.round((new Date(iso + "T00:00:00") - new Date(today() + "T00:00:00")) / 86400000);
const fmt = (iso) => { if (!iso) return "—"; const [y, m, d] = iso.split("-"); return `${d}/${m}`; };
const norm = (s) => (s || "").trim().toLowerCase();

const progressOf = (plan) => (plan || []).filter((t) => t.status && t.status !== "pending").length;
const nextPending = (plan) => (plan || []).findIndex((t) => !t.status || t.status === "pending");

// Gom mọi lượt chào chưa gửi của khách active, kèm số ngày còn lại — nguồn cho nhắc lịch
const upcomingTouches = (customers) => {
  const out = [];
  customers.filter((c) => c.status === "active" && c.plan).forEach((c) => {
    c.plan.forEach((t, i) => {
      if (!t.status || t.status === "pending") out.push({ c, t, i, left: daysLeft(t.deadline), isNext: i === nextPending(c.plan) });
    });
  });
  return out.sort((a, b) => a.left - b.left);
};

// Xuất lịch .ics (Google Calendar / Outlook / Apple) — mỗi lượt chào 1 sự kiện cả ngày + báo trước
const buildICS = (items, remindDays) => {
  const dt = (iso) => iso.replace(/-/g, "");
  const esc = (s) => String(s || "").replace(/[\\;,]/g, " ").replace(/\n/g, " ");
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//CPC1HN//Cham5Diem//VN", "CALSCALE:GREGORIAN"];
  items.forEach(({ c, t, i }) => {
    lines.push(
      "BEGIN:VEVENT",
      `UID:${c.id}-t${i}@cpc1hn-c5d`,
      `DTSTART;VALUE=DATE:${dt(t.deadline)}`,
      `DTEND;VALUE=DATE:${dt(addDays(t.deadline, 1))}`,
      `SUMMARY:${esc(`[Chạm ${i + 1}/5] ${c.company || c.name} — ${t.product || "chào hàng"}`)}`,
      `DESCRIPTION:${esc(`${t.objective || ""} | SP: ${t.product || "?"} (${t.area || ""}) | ${t.week}`)}`,
      "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:Chào ${esc(c.company || c.name)}`, `TRIGGER:-P${Math.max(0, remindDays - 1)}DT9H0M0S`, "END:VALARM",
      "END:VEVENT"
    );
  });
  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
};

const getMarket = (markets, country) => {
  const key = Object.keys(markets || {}).find((k) => norm(k) === norm(country));
  return key ? { key, ...markets[key] } : null;
};
const marketBrief = (mk) => {
  if (!mk) return null;
  return {
    allowed: CATS.filter((c) => mk.cats?.[c.id]).map((c) => c.name),
    exclNames: (mk.exclusives || []).map((e) => e.product),
    excl: (mk.exclusives || []).map((e) => `${e.product}${e.partner ? ` (đã ký ${e.partner})` : ""}`),
  };
};
const matchTools = (tools, touch) => {
  const targets = [norm(touch.product), norm(touch.area)].filter(Boolean);
  return (tools || []).filter((t) => {
    const tp = norm(t.product);
    return targets.some((x) => x.includes(tp) || tp.includes(x) || tp.split(/[\/,]/).some((part) => part.trim().length > 2 && x.includes(part.trim())));
  });
};
const clsName = (id) => CATS.find((c) => c.id === id)?.name || id;
function buildCatalogText(products) {
  const on = (products || []).filter((p) => p.selected);
  const groups = {};
  on.forEach((p) => { (groups[p.group] = groups[p.group] || []).push(p); });
  let out = "";
  Object.entries(groups).forEach(([g, items]) => {
    out += `\n${g.toUpperCase()}:\n`;
    items.forEach((p) => { out += `- ${p.name} [${p.cls.map(clsName).join("/")}]: ${p.desc}\n`; });
  });
  return out;
}

/* ---------- Claude API ---------- */
async function callClaude(prompt, maxTokens = 1000) {
  const res = await fetch("/api/anthropic", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model: "claude-sonnet-4-6", max_tokens: maxTokens, messages: [{ role: "user", content: prompt }] }),
  });
  const data = await res.json();
  if (data.error) throw new Error(data.error.message || "API error");
  return (data.content || []).map((b) => (b.type === "text" ? b.text : "")).join("").trim();
}
function extractJSON(text) {
  let t = text.replace(/```json/gi, "").replace(/```/g, "").trim();
  const s = t.search(/[[{]/);
  if (s > 0) t = t.slice(s);
  const e = Math.max(t.lastIndexOf("]"), t.lastIndexOf("}"));
  if (e >= 0) t = t.slice(0, e + 1);
  return JSON.parse(t);
}

// Gọi Claude kèm ảnh (vision) — dùng để đọc key trên flyer
async function callClaudeVision(prompt, base64, mediaType, maxTokens = 800) {
  const res = await fetch("/api/anthropic", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-6", max_tokens: maxTokens,
      messages: [{ role: "user", content: [
        { type: "image", source: { type: "base64", media_type: mediaType, data: base64 } },
        { type: "text", text: prompt },
      ]}],
    }),
  });
  const data = await res.json();
  if (data.error) throw new Error(data.error.message || "API error");
  return (data.content || []).map((b) => (b.type === "text" ? b.text : "")).join("").trim();
}

async function extractKeysFromImage(base64, mediaType) {
  const prompt = `Đây là ảnh flyer/bao bì sản phẩm dược của CPC1HN. Đọc kỹ chữ trên ảnh và trả về DUY NHẤT một JSON object (không markdown):
{"product":"tên sản phẩm chính trên ảnh","keys":"các key selling points/thông điệp chính trên flyer, ngăn cách bằng ' · ' (giữ nguyên ngôn ngữ gốc, 4-8 key quan trọng nhất: hoạt chất, hàm lượng, công nghệ, đối tượng dùng, lợi ích nổi bật, chứng nhận)"}`;
  return extractJSON(await callClaudeVision(prompt, base64, mediaType, 800));
}

async function genStylePrompt(product, cust, styleNote, tools) {
  const keyBlock = (tools || []).filter((x) => norm(x.product).includes(norm(product)) || norm(product).includes(norm(x.product))).filter((x) => x.keys).map((x) => x.keys).join(" · ");
  const prompt = `You are a pharma marketing art director. Write ONE image-generation prompt (English, for ChatGPT/DALL-E/Midjourney) to create a customized product visual of CPC1HN's "${product}" tailored to the customer's brand style, ready to send as a personalized sales flyer image.

Customer: ${cust ? `${cust.company || cust.name} (${cust.country || cust.analysis?.country || "?"})` : "generic importer"}
Customer style hints (from their profile/website): ${cust?.portfolio || "unknown"} ${cust?.website ? `| website: ${cust.website}` : ""}
Extra style notes from sales team: ${styleNote || "none"}
${keyBlock ? `Product key points that MUST appear as text/badges in the visual: ${keyBlock}` : ""}

The prompt must describe: composition & camera angle, product placement (BFS ampoules/bottle/box as appropriate), background & mood matching the customer's brand colors and market, a clear reserved spot for "${cust?.company || cust?.name || "customer"}" logo, lighting, and text badge placement. 90-140 words. Output the prompt only, no preamble.`;
  return callClaude(prompt, 600);
}

async function analyzeCustomer(cust) {
  const prompt = `Bạn là chuyên gia phân tích khách hàng xuất khẩu dược cho CPC1HN (Việt Nam — mạnh probiotics BFS, khí dung, nhỏ mắt, xịt mũi, sắt, tiêm BFS, OEM).
Phân tích khách dưới đây, trả về DUY NHẤT một JSON object (không markdown):
{"businessModel":"mô hình KD, tiếng Việt ngắn","market":"thị trường mục tiêu","country":"quốc gia (suy đoán; 'Chưa rõ' nếu không thể)","portfolio":["3-6 nhóm SP khách quan tâm, tiếng Việt"],"regulatory":"1-2 câu lưu ý đăng ký dược tại nước khách","potential":số 0-100,"potentialReason":"1 câu giải thích"}

Khách: ${cust.name || "?"} | Công ty: ${cust.company || "?"} | Quốc gia khai báo: ${cust.country || "?"} | Website: ${cust.website || "?"} | Phân loại: ${CLASSIFY[cust.classification]?.label || "?"} | Kênh: ${cust.channel || "?"}
Mô tả/portfolio: ${cust.portfolio || "?"}`;
  return extractJSON(await callClaude(prompt, 1200));
}

async function generatePlan(cust, data) {
  const a = cust.analysis || {};
  const mk = getMarket(data.markets, cust.country || a.country);
  const brief = marketBrief(mk);
  const marketBlock = brief
    ? `RÀNG BUỘC THỊ TRƯỜNG ${mk.key.toUpperCase()}:
- CHỈ được chọn sản phẩm có phân loại: ${brief.allowed.length ? brief.allowed.join(", ") : "chưa rõ — ưu tiên TPCN/TBYT/Mỹ phẩm"}. Tuyệt đối không chọn sản phẩm chỉ có phân loại không được phép.
- CẤM chọn các sản phẩm đã ký EXCLUSIVE tại thị trường này: ${brief.exclNames.length ? brief.exclNames.join(", ") : "(không có)"}`
    : `RÀNG BUỘC THỊ TRƯỜNG: chưa khai báo — ưu tiên sản phẩm phân loại linh hoạt (TPCN/TBYT/Mỹ phẩm) ở các lượt đầu.`;

  const prompt = `Bạn là trưởng nhóm sale xuất khẩu CPC1HN. Lập kế hoạch "5 ĐIỂM CHẠM" = 5 LƯỢT CHÀO HÀNG, mỗi lượt MỘT nhóm sản phẩm KHÁC NHAU (không lặp), chào lần lượt trong 8 tuần để chốt agreement. Chọn theo gap analysis với portfolio khách: lượt 1 = nhóm fit nhất/dễ chốt nhất (hero), các lượt sau fit giảm dần hoặc giá trị tăng dần (Rx/bệnh viện xếp cuối nếu được phép loại Thuốc).

${marketBlock}

DANH MỤC CPC1HN (tên [phân loại]: mô tả):${buildCatalogText(data.productList)}

HỒ SƠ KHÁCH: ${cust.name} | Công ty: ${cust.company} | Nước: ${cust.country || a.country || "?"} | Kênh: ${cust.channel || "?"}
Business model: ${a.businessModel || "?"} | Thị trường: ${a.market || "?"} | Portfolio: ${(a.portfolio || []).join(", ") || cust.portfolio || "?"}
Đăng ký: ${a.regulatory || "?"}

Trả về DUY NHẤT một JSON array ĐÚNG 5 object theo thứ tự lượt 1→5:
{"product":"tên SP/series đúng như danh mục","area":"nhóm điều trị + phân loại, tiếng Việt ngắn","objective":"mục tiêu lượt chào, 1 câu tiếng Việt","reason":"vì sao fit khách này, 1 câu tiếng Việt","subject":"tiêu đề TIẾNG ANH","body":"nội dung chào WhatsApp/email TIẾNG ANH 100-150 từ, nhắc tên '${cust.company || cust.name}', lợi ích cụ thể + call to action","imagePrompt":"lệnh TIẾNG ANH tạo ảnh sản phẩm customize kèm logo/tên '${cust.company || cust.name}' (dùng ChatGPT/DALL-E)"}`;
  const arr = extractJSON(await callClaude(prompt, 4000));
  const exclNames = brief?.exclNames || [];
  const start = cust.startDate || today();
  return arr.slice(0, 5).map((t, i) => ({
    n: i + 1, week: WEEK_LABELS[i], deadline: addDays(start, TOUCH_OFFSETS[i]),
    product: t.product || "", area: t.area || "", objective: t.objective || "", reason: t.reason || "",
    subject: t.subject || "", body: t.body || "", imagePrompt: t.imagePrompt || "",
    driveLink: "", status: "pending", date: "", note: "",
    blocked: exclNames.some((x) => norm(t.product).includes(norm(x)) || norm(x).includes(norm(t.product))),
  }));
}

async function rewritePitch(cust, touch, tools) {
  const keyBlock = tools.filter((x) => x.keys).map((x) => `- ${x.product}: ${x.keys}`).join("\n");
  const prompt = `You are an export BD writer for CPC1HN (Vietnam, BFS technology, exported to 60+ countries). Rewrite the sales pitch for "${cust.company || cust.name}" (${cust.country || "?"}). It will be sent WITH our designed one-page flyer (customer logo placed), so it MUST match the flyer's key messages.

Product: ${touch.product} (${touch.area}). Objective: ${touch.objective}. Why it fits: ${touch.reason}
${keyBlock ? `KEY SELLING POINTS FROM FLYER — build the pitch around these exact points:\n${keyBlock}` : ""}
Return ONLY a JSON object: {"subject":"...","body":"English, 100-150 words, mention ${cust.company || cust.name}, concrete benefits + clear call to action"}`;
  return extractJSON(await callClaude(prompt, 1000));
}

/* ---------- Signature: 5-ampoule tracker ---------- */
function Ampoules({ plan, size = 16 }) {
  const done = progressOf(plan);
  const cur = nextPending(plan);
  return (
    <div className="flex items-end gap-1" title={`${done}/5 lượt đã chào`}>
      {[0, 1, 2, 3, 4].map((i) => {
        const t = plan?.[i];
        const st = t?.status && t.status !== "pending" ? TOUCH_STATUS[t.status] : null;
        const isCur = i === cur;
        return (
          <svg key={i} width={size * 0.55} height={size} viewBox="0 0 11 20">
            <path d="M4 1 h3 v3 l1.5 2 v11 a1.5 1.5 0 0 1 -1.5 1.5 h-3 a1.5 1.5 0 0 1 -1.5 -1.5 v-11 l1.5 -2 z"
              fill={st ? st.color : isCur ? "#fff" : C.greyBg}
              stroke={st ? st.color : isCur ? C.amber : C.line} strokeWidth={isCur ? 1.6 : 1} />
          </svg>
        );
      })}
      <span className="ml-1 text-xs font-semibold" style={{ color: C.grey, fontFamily: "'IBM Plex Mono', monospace" }}>{done}/5</span>
    </div>
  );
}

function Badge({ text, color, solid }) {
  return <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold" style={solid ? { background: color, color: "#fff" } : { background: color + "1F", color }}>{text}</span>;
}
function Btn({ children, onClick, kind = "primary", small, disabled }) {
  const base = {
    primary: { background: C.blue, color: "#fff" },
    ghost: { background: "#fff", color: C.blueDeep, border: `1px solid ${C.line}` },
    danger: { background: C.redBg, color: C.red },
    teal: { background: C.teal, color: "#fff" },
    amber: { background: C.amberBg, color: C.amberInk },
  }[kind];
  return (
    <button onClick={onClick} disabled={disabled}
      className={`inline-flex items-center gap-1.5 rounded-lg font-semibold ${small ? "px-3 py-1.5 text-xs" : "px-4 py-2 text-sm"} ${disabled ? "opacity-40 cursor-not-allowed" : "hover:opacity-85 cursor-pointer"}`}
      style={base}>{children}</button>
  );
}
function CopyBtn({ text, k, ck, sck }) {
  const on = ck === k;
  return (
    <button onClick={async () => { try { await navigator.clipboard.writeText(text); } catch {} sck(k); setTimeout(() => sck(null), 1400); }}
      className="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold"
      style={{ background: on ? C.tealBg : C.blueBg, color: on ? C.teal : C.blue }}>
      {on ? <Check size={12} /> : <Copy size={12} />}{on ? "Đã copy" : "Copy"}
    </button>
  );
}

/* ============================ APP ============================ */
export default function App() {
  const [data, setData] = useState(null);
  const [view, setView] = useState({ name: "dashboard" });
  const [ck, sck] = useState(null); // copied key
  const [saveState, setSaveState] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem("c5d-v3");
      const parsed = raw ? JSON.parse(raw) : null;
      const base = { customers: [], markets: {}, tools: [], productList: DEFAULT_PRODUCTS, settings: { remindDays: 3 }, ...(parsed || {}) };
      if (!base.productList?.length) base.productList = DEFAULT_PRODUCTS;
      if (!base.settings) base.settings = { remindDays: 3 };
      setData(base);
    } catch { setData({ customers: [], markets: {}, tools: [], productList: DEFAULT_PRODUCTS, settings: { remindDays: 3 } }); }
  }, []);

  const save = async (next) => {
    setData(next); setSaveState("Đang lưu…");
    try { localStorage.setItem("c5d-v3", JSON.stringify(next)); setSaveState("Đã lưu"); setTimeout(() => setSaveState(""), 1200); }
    catch { setSaveState("Lỗi lưu — dung lượng đầy"); }
  };
  const upsert = (c) => {
    const i = data.customers.findIndex((x) => x.id === c.id);
    save({ ...data, customers: i === -1 ? [c, ...data.customers] : data.customers.map((x) => (x.id === c.id ? c : x)) });
  };
  const remove = (id) => save({ ...data, customers: data.customers.filter((x) => x.id !== id) });

  if (!data) return <div className="min-h-screen flex items-center justify-center" style={{ background: C.paper }}><Loader2 className="animate-spin" size={22} style={{ color: C.grey }} /></div>;

  const shared = { data, save, upsert, remove, setView, ck, sck };
  const remindDays = data.settings?.remindDays ?? 3;
  const dueCount = upcomingTouches(data.customers).filter((x) => x.isNext && x.left <= remindDays).length;
  const tabs = [
    { k: "dashboard", label: "Tổng quan", icon: LayoutDashboard },
    { k: "reminders", label: "Nhắc lịch", icon: Bell, badge: dueCount },
    { k: "add", label: "Thêm khách", icon: UserPlus },
    { k: "tools", label: "Kho tool", icon: Wrench },
    { k: "markets", label: "Thị trường", icon: Map },
    { k: "catalog", label: "Danh mục SP", icon: Package },
    { k: "report", label: "Báo cáo", icon: PieChart },
    { k: "merge", label: "Merge list", icon: Archive },
  ];

  return (
    <div className="min-h-screen" style={{ background: C.paper, color: C.ink, fontFamily: "'IBM Plex Sans', system-ui, sans-serif" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;600&display=swap');`}</style>
      <header style={{ background: C.blueDeep, borderBottom: `3px solid ${C.amber}` }}>
        <div className="mx-auto max-w-6xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <button onClick={() => setView({ name: "dashboard" })} className="flex items-center gap-2.5 text-left">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg" style={{ background: C.amber }}><Target size={19} color="#fff" /></div>
            <div className="leading-tight">
              <div className="text-base font-bold text-white">Chạm 5 Điểm</div>
              <div className="text-[11px]" style={{ color: "#9DC3E8", fontFamily: "'IBM Plex Mono', monospace" }}>CPC1HN · EXPORT SALES · 8 tuần chốt agreement</div>
            </div>
          </button>
          <div className="flex items-center gap-2">
            <span className="text-xs" style={{ color: "#9DC3E8" }}>{saveState}</span>
            <button onClick={() => {
              const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
              const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
              a.download = `cpc1hn-backup-${today()}.json`; a.click(); URL.revokeObjectURL(a.href);
            }} title="Tải file backup toàn bộ dữ liệu về máy" className="rounded-lg px-2 py-1.5 text-xs font-semibold" style={{ background: "rgba(255,255,255,0.15)", color: "#fff" }}>💾 Backup</button>
            <label title="Nhập file backup .json" className="cursor-pointer rounded-lg px-2 py-1.5 text-xs font-semibold" style={{ background: "rgba(255,255,255,0.15)", color: "#fff" }}>
              📂 Khôi phục
              <input type="file" accept="application/json" className="hidden" onChange={(e) => {
                const file = e.target.files?.[0]; if (!file) return;
                const reader = new FileReader();
                reader.onload = () => { try { const parsed = JSON.parse(reader.result); if (confirm("Ghi đè dữ liệu hiện tại bằng file backup này?")) save(parsed); } catch { alert("File không hợp lệ."); } };
                reader.readAsText(file); e.target.value = "";
              }} />
            </label>
            <div className="flex flex-wrap items-center gap-1 rounded-xl p-1" style={{ background: "rgba(255,255,255,0.10)" }}>
              {tabs.map((t) => {
                const on = view.name === t.k || (t.k === "add" && view.name === "detail");
                const Icon = t.icon;
                return (
                  <button key={t.k} onClick={() => setView({ name: t.k })}
                    className="relative flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold"
                    style={{ background: on ? "#fff" : "transparent", color: on ? C.blueDeep : "#fff" }}>
                    <Icon size={14} /><span className="hidden md:inline">{t.label}</span>
                    {t.badge > 0 && <span className="flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-bold text-white" style={{ background: C.red }}>{t.badge}</span>}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-5">
        {view.name === "dashboard" && <Dashboard {...shared} />}
        {view.name === "reminders" && <RemindersTab {...shared} />}
        {view.name === "add" && <AddCustomer {...shared} />}
        {view.name === "detail" && <Detail {...shared} id={view.id} />}
        {view.name === "tools" && <ToolsTab {...shared} />}
        {view.name === "markets" && <MarketsTab {...shared} />}
        {view.name === "catalog" && <CatalogTab {...shared} />}
        {view.name === "report" && <ReportTab {...shared} />}
        {view.name === "merge" && <MergeList {...shared} />}
      </main>
    </div>
  );
}

/* ============================ NHẮC LỊCH ============================ */
function RemindersTab({ data, save, setView }) {
  const remindDays = data.settings?.remindDays ?? 3;
  const all = upcomingTouches(data.customers);
  const next = all.filter((x) => x.isNext); // lượt kế tiếp của mỗi khách = việc cần làm
  const later = all.filter((x) => !x.isNext); // các lượt sau đó = lịch dự kiến

  const groups = [
    { key: "overdue", title: "🔴 Quá hạn — chào ngay hôm nay", test: (l) => l < 0, color: C.red, bg: C.redBg },
    { key: "today", title: "🟠 Hạn hôm nay", test: (l) => l === 0, color: C.amberInk, bg: C.amberBg },
    { key: "soon", title: `🟡 Trong ${remindDays} ngày tới`, test: (l) => l > 0 && l <= remindDays, color: C.amberInk, bg: C.amberBg },
    { key: "week", title: "🔵 Trong 7 ngày tới", test: (l) => l > remindDays && l <= 7, color: C.blueDeep, bg: C.blueBg },
    { key: "future", title: "⚪ Xa hơn", test: (l) => l > 7, color: C.grey, bg: C.greyBg },
  ];

  const setRemind = (v) => save({ ...data, settings: { ...(data.settings || {}), remindDays: Math.max(1, Math.min(14, parseInt(v) || 3)) } });

  const exportICS = (items, name) => {
    if (!items.length) return;
    const blob = new Blob([buildICS(items, remindDays)], { type: "text/calendar;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const Item = ({ x }) => (
    <button onClick={() => setView({ name: "detail", id: x.c.id })}
      className="mb-1.5 flex w-full flex-wrap items-center justify-between gap-2 rounded-lg bg-white px-3 py-2 text-left hover:opacity-85"
      style={{ border: `1px solid ${x.left < 0 ? C.red : x.left <= remindDays ? C.amber : C.line}` }}>
      <span className="text-sm">
        <b>{x.c.company || x.c.name}</b> · Lượt {x.i + 1}/5{x.t.product ? <> — <span style={{ color: C.blueDeep }}>{x.t.product}</span></> : <span style={{ color: C.amberInk }}> — chưa có kế hoạch (tạo ở trang khách)</span>}
        {!x.isNext && <span className="ml-1 text-xs" style={{ color: C.faint }}>(dự kiến, sau lượt hiện tại)</span>}
      </span>
      <Badge solid color={x.left < 0 ? C.red : x.left === 0 ? C.amber : x.left <= remindDays ? C.amber : C.grey}
        text={`${x.left < 0 ? `Quá hạn ${-x.left} ngày` : x.left === 0 ? "Hôm nay" : `Còn ${x.left} ngày`} · ${fmt(x.t.deadline)}`} />
    </button>
  );

  return (
    <div className="space-y-4">
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl p-5" style={{ background: C.card, border: `1px solid ${C.line}` }}>
        <div>
          <h1 className="flex items-center gap-2 text-lg font-bold"><Bell size={18} style={{ color: C.amber }} /> Nhắc lịch chào khách</h1>
          <p className="text-sm" style={{ color: C.grey }}>Toàn bộ lượt chào chưa gửi của khách active, xếp theo hạn. Chuông đỏ trên menu = số việc đến hạn.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm" style={{ border: `1px solid ${C.line}` }}>
            Nhắc trước
            <input type="number" min={1} max={14} value={remindDays} onChange={(e) => setRemind(e.target.value)} className="w-12 rounded border-0 bg-transparent text-center font-bold outline-none" style={{ color: C.blue, fontFamily: "'IBM Plex Mono', monospace" }} />
            ngày
          </label>
          <Btn small kind="ghost" onClick={() => exportICS(next, `lich-cham-5-diem-${today()}.ics`)} disabled={next.length === 0}><CalendarPlus size={13} /> Lịch việc cần làm (.ics)</Btn>
          <Btn small onClick={() => exportICS(all, `lich-day-du-cham-5-diem-${today()}.ics`)} disabled={all.length === 0}><CalendarPlus size={13} /> Toàn bộ lịch (.ics)</Btn>
        </div>
      </section>
      <p className="text-xs" style={{ color: C.grey }}>💡 Mẹo không trượt deadline: bấm <b>"Toàn bộ lịch (.ics)"</b> rồi mở file — deadline 5 lượt của mọi khách sẽ vào thẳng Google Calendar/Outlook/iPhone kèm chuông báo lúc 9h sáng trước hạn {Math.max(0, remindDays - 1)} ngày. Khi tạo lại kế hoạch hoặc thêm khách mới, xuất lại file để cập nhật (sự kiện trùng sẽ tự ghi đè).</p>

      {all.length === 0 ? (
        <div className="rounded-xl border border-dashed p-10 text-center text-sm" style={{ borderColor: C.line, color: C.faint }}>
          Không có lượt chào nào đang chờ. Thêm khách và tạo kế hoạch AI để lịch xuất hiện ở đây.
        </div>
      ) : (
        groups.map((g) => {
          const nextItems = next.filter((x) => g.test(x.left));
          const laterItems = later.filter((x) => g.test(x.left));
          if (nextItems.length + laterItems.length === 0) return null;
          return (
            <section key={g.key} className="rounded-xl p-4" style={{ background: g.bg, border: `1px solid ${g.color}44` }}>
              <h2 className="mb-2 text-sm font-bold" style={{ color: g.color }}>{g.title} ({nextItems.length + laterItems.length})</h2>
              {nextItems.map((x) => <Item key={x.c.id + "-" + x.i} x={x} />)}
              {laterItems.map((x) => <Item key={x.c.id + "-" + x.i} x={x} />)}
            </section>
          );
        })
      )}
    </div>
  );
}

/* ============================ DASHBOARD ============================ */
function Dashboard({ data, upsert, setView }) {
  const [q, setQ] = useState("");
  const [fc, setFc] = useState("all");
  const customers = data.customers;
  const active = customers.filter((c) => c.status === "active");
  const shooting = active.filter((c) => c.shooting);
  const signed = customers.filter((c) => c.status === "signed");
  const merged = customers.filter((c) => c.status === "merged");
  const conv = signed.length + merged.length ? Math.round((signed.length / (signed.length + merged.length)) * 100) : 0;

  // Cần làm ngay: lượt kế tiếp đến hạn theo cài đặt nhắc trước
  const remindDays = data.settings?.remindDays ?? 3;
  const due = active.map((c) => {
    const i = nextPending(c.plan);
    if (i === -1 || !c.plan) return null;
    return { c, i, t: c.plan[i], left: daysLeft(c.plan[i].deadline) };
  }).filter((x) => x && x.left <= remindDays).sort((a, b) => a.left - b.left);

  const rows = customers.filter((c) => {
    if (fc !== "all" && c.status !== fc) return false;
    if (!q) return true;
    return norm(c.company + " " + c.name + " " + (c.country || "") + " " + (c.analysis?.country || "")).includes(norm(q));
  });

  const toggleShoot = (c) => {
    if (!c.shooting && shooting.length >= 3) { alert("Đã đủ 3 slot shooting tháng này. Bỏ 1 khách trước khi thêm."); return; }
    upsert({ ...c, shooting: !c.shooting });
  };

  const kpis = [
    { label: "Khách active", val: active.length, icon: Users, color: C.blue },
    { label: "Shooting tháng này", val: `${shooting.length}/3`, icon: Target, color: C.amber },
    { label: "Đã ký agreement", val: signed.length, icon: Award, color: C.teal },
    { label: "Merge list", val: merged.length, icon: Archive, color: C.grey },
    { label: "Tỷ lệ chốt", val: conv + "%", icon: TrendingUp, color: C.blueDeep },
  ];

  if (customers.length === 0) return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed py-16 text-center" style={{ borderColor: C.line, background: C.card }}>
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl" style={{ background: C.blueBg }}><Target size={26} style={{ color: C.blue }} /></div>
      <h2 className="mt-4 text-xl font-bold">Bắt đầu quy trình 5 điểm chạm</h2>
      <p className="mt-1 max-w-md text-sm" style={{ color: C.grey }}>Chấm điểm khách đầu tiên, để AI phân tích hồ sơ và dựng kế hoạch chào 5 nhóm sản phẩm trong 8 tuần.</p>
      <div className="mt-5"><Btn onClick={() => setView({ name: "add" })}><UserPlus size={16} /> Thêm khách hàng</Btn></div>
    </div>
  );

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {kpis.map((k) => { const Icon = k.icon; return (
          <div key={k.label} className="rounded-xl p-4" style={{ background: C.card, border: `1px solid ${C.line}` }}>
            <Icon size={17} style={{ color: k.color }} />
            <div className="mt-1.5 text-2xl font-bold" style={{ fontFamily: "'IBM Plex Mono', monospace", color: k.color }}>{k.val}</div>
            <div className="text-xs" style={{ color: C.grey }}>{k.label}</div>
          </div>
        ); })}
      </div>

      {/* Cần làm ngay */}
      <section className="rounded-xl p-4" style={{ background: C.amberBg, border: `1px solid ${C.amber}` }}>
        <h2 className="mb-2 flex items-center gap-1.5 text-sm font-bold" style={{ color: C.amberInk }}><AlertCircle size={15} /> Cần chào ngay ({due.length})</h2>
        {due.length === 0 ? <p className="text-sm" style={{ color: C.amberInk }}>Không có lượt chào nào đến hạn trong 3 ngày tới.</p> : due.map(({ c, i, t, left }) => (
          <button key={c.id} onClick={() => setView({ name: "detail", id: c.id })}
            className="mb-1 flex w-full flex-wrap items-center justify-between gap-2 rounded-lg bg-white px-3 py-2 text-left hover:opacity-85"
            style={{ border: `1px solid ${left < 0 ? C.red : C.amber}` }}>
            <span className="text-sm font-semibold">{c.company || c.name} — Lượt {i + 1}: {t.product || "chưa có kế hoạch"}</span>
            <Badge solid color={left < 0 ? C.red : C.amber} text={`${left < 0 ? `Quá hạn ${-left}d` : left === 0 ? "Hạn hôm nay" : `Còn ${left}d`} · ${fmt(t.deadline)}`} />
          </button>
        ))}
      </section>

      {/* Shooting slots */}
      <section>
        <h2 className="mb-1 flex items-center gap-1.5 text-lg font-bold"><Target size={17} style={{ color: C.amber }} /> Shooting tháng này</h2>
        <p className="mb-3 text-sm" style={{ color: C.grey }}>Tối đa 3 khách tiềm năng nhất đang được chào sát 5 điểm chạm.</p>
        <div className="grid gap-3 sm:grid-cols-3">
          {[0, 1, 2].map((i) => {
            const c = shooting[i];
            if (!c) return <div key={i} className="flex min-h-[100px] items-center justify-center rounded-xl border border-dashed text-sm" style={{ borderColor: C.line, color: C.faint }}>Slot trống</div>;
            return (
              <div key={c.id} className="rounded-xl p-4" style={{ background: C.card, border: `1.5px solid ${C.amber}66` }}>
                <div className="flex items-start justify-between gap-2">
                  <button onClick={() => setView({ name: "detail", id: c.id })} className="text-left">
                    <div className="font-bold">{c.company || c.name}</div>
                    <div className="text-xs" style={{ color: C.faint }}>{c.country || c.analysis?.country || "—"}{c.analysis ? ` · AI ${c.analysis.potential}` : ""}</div>
                  </button>
                  <button onClick={() => toggleShoot(c)} title="Bỏ khỏi shooting" style={{ color: C.amber }}>✕</button>
                </div>
                <div className="mt-2"><Ampoules plan={c.plan} /></div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Table */}
      <section>
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <h2 className="mr-2 flex items-center gap-1.5 text-lg font-bold"><Users size={17} style={{ color: C.blue }} /> Tất cả khách hàng</h2>
          <div className="flex items-center gap-2 rounded-lg px-3 py-1.5" style={{ background: C.card, border: `1px solid ${C.line}` }}>
            <Search size={14} style={{ color: C.faint }} />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm tên, công ty, nước…" className="w-40 bg-transparent text-sm outline-none" />
          </div>
          {[["all", "Tất cả"], ["active", "Active"], ["signed", "Đã ký"], ["merged", "Merge"]].map(([k, l]) => (
            <button key={k} onClick={() => setFc(k)} className="rounded-lg px-3 py-1.5 text-xs font-semibold"
              style={{ background: fc === k ? C.blue : C.blueBg, color: fc === k ? "#fff" : C.blue }}>{l}</button>
          ))}
        </div>
        <div className="overflow-x-auto rounded-xl" style={{ border: `1px solid ${C.line}` }}>
          <table className="w-full text-sm" style={{ background: C.card }}>
            <thead><tr style={{ background: C.blueBg, color: C.blueDeep }}>
              {["Khách hàng", "Nước", "Phân loại", "AI tiềm năng", "5 lượt chào", "Hạn kế tiếp", "Trạng thái"].map((h) => <th key={h} className="whitespace-nowrap px-3 py-2.5 text-left text-xs font-bold">{h}</th>)}
            </tr></thead>
            <tbody>
              {rows.map((c) => {
                const np = nextPending(c.plan);
                const dl = c.status === "active" && np !== -1 && c.plan ? c.plan[np].deadline : null;
                const left = dl ? daysLeft(dl) : null;
                return (
                  <tr key={c.id} onClick={() => setView({ name: "detail", id: c.id })} className="cursor-pointer border-t hover:bg-black/[0.02]" style={{ borderColor: C.line }}>
                    <td className="px-3 py-2.5"><div className="font-semibold">{c.company || c.name}</div><div className="text-xs" style={{ color: C.faint }}>{c.name}</div></td>
                    <td className="px-3 py-2.5" style={{ color: C.grey }}>{c.country || c.analysis?.country || "—"}</td>
                    <td className="px-3 py-2.5">{CLASSIFY[c.classification] && <Badge text={CLASSIFY[c.classification].label} color={CLASSIFY[c.classification].color} />}</td>
                    <td className="px-3 py-2.5">{c.analysis ? <span className="inline-flex items-center gap-1 font-semibold" style={{ color: c.analysis.potential >= 70 ? C.teal : c.analysis.potential >= 40 ? C.amberInk : C.grey, fontFamily: "'IBM Plex Mono', monospace" }}><Star size={11} />{c.analysis.potential}</span> : <span style={{ color: C.faint }}>—</span>}</td>
                    <td className="px-3 py-2.5"><Ampoules plan={c.plan} size={14} /></td>
                    <td className="px-3 py-2.5">{left === null ? <span style={{ color: C.faint }}>—</span> : <span className="text-xs font-bold" style={{ color: left < 0 ? C.red : left <= 3 ? C.amberInk : C.grey, fontFamily: "'IBM Plex Mono', monospace" }}>{left < 0 ? `trễ ${-left}d` : `còn ${left}d`}</span>}</td>
                    <td className="px-3 py-2.5">
                      {c.status === "active" && <Badge text={c.shooting ? "Shooting" : "Active"} color={c.shooting ? C.amber : C.blue} solid={c.shooting} />}
                      {c.status === "signed" && <Badge text="Đã ký" color={C.teal} solid />}
                      {c.status === "merged" && <Badge text="Merge" color={C.grey} />}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

/* ============================ ADD CUSTOMER ============================ */
function AddCustomer({ data, upsert, setView }) {
  const [f, setF] = useState({ name: "", company: "", country: "", channel: "", website: "", portfolio: "", classification: "new" });
  const [analysis, setAnalysis] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const set = (k, v) => setF((s) => ({ ...s, [k]: v }));

  const mk = getMarket(data.markets, f.country);
  const brief = marketBrief(mk);
  const activeCount = data.customers.filter((c) => c.status === "active").length;
  const canSave = f.company.trim() || f.name.trim();

  const runAnalyze = async () => {
    setErr(""); setBusy(true);
    try { setAnalysis(await analyzeCustomer(f)); } catch { setErr("Không phân tích được — thử lại."); }
    setBusy(false);
  };
  const saveCust = () => {
    if (!canSave) { setErr("Nhập tên công ty hoặc người liên hệ."); return; }
    const c = { id: "c_" + Date.now(), ...f, analysis, status: "active", shooting: false, startDate: today(), plan: null, createdAt: Date.now() };
    upsert(c);
    setView({ name: "detail", id: c.id });
  };

  const inp = (k, ph) => <input value={f[k]} onChange={(e) => set(k, e.target.value)} placeholder={ph} className="w-full rounded-lg px-3 py-2 text-sm outline-none" style={{ border: `1px solid ${C.line}`, background: C.card }} />;

  return (
    <div className="mx-auto max-w-3xl">
      <section className="space-y-3 rounded-2xl p-5" style={{ background: C.card, border: `1px solid ${C.line}` }}>
        <h1 className="text-lg font-bold">Thêm khách vào quy trình 5 điểm chạm</h1>
        <p className="text-sm" style={{ color: C.grey }}>Khách đủ điều kiện: vừa tạo nhóm & trao đổi tích cực, nhóm đang active, hoặc vừa gặp tại nhà máy. AI sẽ phân tích hồ sơ và chấm tiềm năng.</p>
        {activeCount >= 3 && <div className="rounded-lg p-2 text-xs" style={{ background: C.amberBg, color: C.amberInk }}>⚠️ Đang có {activeCount} khách active. Quy tắc: mỗi tháng chỉ đưa thêm tối đa 3 khách vào quy trình.</div>}
        <div className="grid gap-2 sm:grid-cols-2">{inp("company", "Công ty khách (VD: Grace Win)")}{inp("name", "Người liên hệ (VD: Mr. Ahmed)")}</div>
        <div className="grid gap-2 sm:grid-cols-2">{inp("country", "Quốc gia")}{inp("channel", "Kênh (OTC / ETC / tender)")}</div>
        {inp("website", "Website khách (https://...)")}
        <div>
          <div className="mb-1 text-xs font-bold" style={{ color: C.grey }}>Phân loại khách</div>
          <div className="flex gap-2">
            {Object.entries(CLASSIFY).map(([k, v]) => (
              <button key={k} onClick={() => set("classification", k)} className="flex-1 rounded-lg px-2 py-2 text-xs font-semibold"
                style={{ border: `1px solid ${f.classification === k ? v.color : C.line}`, background: f.classification === k ? v.color + "1F" : C.card, color: f.classification === k ? v.color : C.grey }}>{v.label}</button>
            ))}
          </div>
        </div>
        {f.country.trim() && (brief ? (
          <div className="rounded-lg p-2 text-xs" style={{ background: C.greyBg, border: `1px solid ${C.line}` }}>
            <b>Thị trường {mk.key}:</b> làm được {brief.allowed.join(", ") || "— chưa tick —"}.{brief.excl.length > 0 && <span style={{ color: C.red }}> Né {brief.excl.length} SP exclusive.</span>}
          </div>
        ) : (
          <div className="rounded-lg p-2 text-xs" style={{ background: C.amberBg, color: C.amberInk }}>
            Chưa có hồ sơ thị trường "{f.country}". <button onClick={() => setView({ name: "markets" })} className="font-semibold underline">Khai báo ngay</button> để AI né đúng SP exclusive.
          </div>
        ))}
        <textarea value={f.portfolio} onChange={(e) => set("portfolio", e.target.value)} rows={5} placeholder="Mô tả khách: business model, portfolio đang bán, thị trường, phong cách thương hiệu, cảm nhận sau khi gặp/chat… (càng chi tiết AI càng trúng)" className="w-full rounded-lg px-3 py-2 text-sm outline-none" style={{ border: `1px solid ${C.line}` }} />
        <div className="flex flex-wrap items-center gap-2">
          <Btn kind="amber" onClick={runAnalyze} disabled={busy || !canSave}>{busy ? <Loader2 size={15} className="animate-spin" /> : <Sparkles size={15} />} Phân tích AI</Btn>
          <Btn onClick={saveCust} disabled={!canSave}>Lưu & mở kế hoạch →</Btn>
          {err && <span className="text-sm" style={{ color: C.red }}>{err}</span>}
        </div>
        {analysis && <AnalysisCard a={analysis} />}
      </section>
    </div>
  );
}

function AnalysisCard({ a }) {
  return (
    <div className="rounded-xl p-4" style={{ background: C.blueBg, border: `1px solid ${C.line}` }}>
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-sm font-bold" style={{ color: C.blueDeep }}><Sparkles size={14} /> Phân tích AI</div>
        <div className="flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold text-white" style={{ background: a.potential >= 70 ? C.teal : a.potential >= 40 ? C.amber : C.grey, fontFamily: "'IBM Plex Mono', monospace" }}>{a.potential}</div>
      </div>
      <div className="grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
        <div><b>Business model:</b> <span style={{ color: C.grey }}>{a.businessModel || "—"}</span></div>
        <div><b>Quốc gia:</b> <span style={{ color: C.grey }}>{a.country || "—"}</span></div>
        <div><b>Thị trường:</b> <span style={{ color: C.grey }}>{a.market || "—"}</span></div>
        <div><b>Đăng ký:</b> <span style={{ color: C.grey }}>{a.regulatory || "—"}</span></div>
      </div>
      {a.portfolio?.length > 0 && <div className="mt-2 flex flex-wrap gap-1.5">{a.portfolio.map((p, i) => <Badge key={i} text={p} color={C.blue} />)}</div>}
      {a.potentialReason && <p className="mt-2 text-sm italic" style={{ color: C.grey }}>“{a.potentialReason}”</p>}
    </div>
  );
}

/* ============================ DETAIL ============================ */
function Detail({ data, upsert, remove, setView, id, ck, sck }) {
  const c = data.customers.find((x) => x.id === id);
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState("");
  if (!c) return <button onClick={() => setView({ name: "dashboard" })} className="text-sm font-semibold" style={{ color: C.blue }}>← Về tổng quan</button>;

  const mk = getMarket(data.markets, c.country || c.analysis?.country);
  const brief = marketBrief(mk);
  const shootingCount = data.customers.filter((x) => x.status === "active" && x.shooting).length;

  const runAnalyze = async () => {
    setErr(""); setBusy("analyze");
    try { upsert({ ...c, analysis: await analyzeCustomer(c) }); } catch { setErr("Không phân tích được — thử lại."); }
    setBusy("");
  };
  const runPlan = async () => {
    setErr(""); setBusy("plan");
    try {
      let cust = c;
      if (!cust.analysis) { cust = { ...cust, analysis: await analyzeCustomer(cust) }; upsert(cust); }
      const plan = await generatePlan(cust, data);
      upsert({ ...cust, plan });
    } catch (e) { setErr(`Không tạo được kế hoạch (${e.message}) — bấm thử lại.`); }
    setBusy("");
  };
  const setTouch = (i, patch) => upsert({ ...c, plan: c.plan.map((t, k) => (k === i ? { ...t, ...patch } : t)) });
  const rewriteTouch = async (i) => {
    setErr(""); setBusy("pitch" + i);
    try {
      const tools = matchTools(data.tools, c.plan[i]);
      const out = await rewritePitch(c, c.plan[i], tools);
      setTouch(i, { subject: out.subject || c.plan[i].subject, body: out.body || c.plan[i].body });
    } catch { setErr("Không soạn lại được pitch — thử lại."); }
    setBusy("");
  };

  const done = progressOf(c.plan);

  return (
    <div className="space-y-4">
      <button onClick={() => setView({ name: "dashboard" })} className="flex items-center gap-1 text-sm font-semibold" style={{ color: C.blue }}><ChevronLeft size={15} /> Tổng quan</button>

      {/* Header */}
      <div className="rounded-2xl p-5" style={{ background: C.card, border: `1px solid ${C.line}` }}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold">{c.company || c.name}</h1>
              {CLASSIFY[c.classification] && <Badge text={CLASSIFY[c.classification].label} color={CLASSIFY[c.classification].color} />}
              {c.status === "signed" && <Badge text="Đã ký agreement" color={C.teal} solid />}
              {c.status === "merged" && <Badge text="Merge list" color={C.grey} solid />}
              {c.shooting && c.status === "active" && <Badge text="Shooting" color={C.amber} solid />}
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-3 text-sm" style={{ color: C.grey }}>
              <span>{c.name}</span>
              <span className="inline-flex items-center gap-1"><Building2 size={13} />{c.country || c.analysis?.country || "—"}</span>
              {c.channel && <span>{c.channel}</span>}
              {c.website && <a href={c.website} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1" style={{ color: C.blue }}><Globe size={13} />Website<ExternalLink size={11} /></a>}
              <span>Bắt đầu {fmt(c.startDate)}</span>
            </div>
          </div>
          <div className="flex flex-col items-end gap-2">
            <Ampoules plan={c.plan} size={20} />
            <div className="flex flex-wrap justify-end gap-2">
              {c.status === "active" && <Btn small kind={c.shooting ? "amber" : "ghost"} onClick={() => { if (!c.shooting && shootingCount >= 3) { alert("Đủ 3 slot shooting."); return; } upsert({ ...c, shooting: !c.shooting }); }}>{c.shooting ? "Bỏ shooting" : "Vào shooting"}</Btn>}
              {c.status !== "signed" && <Btn small kind="teal" onClick={() => upsert({ ...c, status: "signed", shooting: false })}><Award size={13} /> Đã ký ✓</Btn>}
              {c.status !== "merged" && <Btn small kind="ghost" onClick={() => upsert({ ...c, status: "merged", shooting: false })}>Vào merge</Btn>}
              {c.status !== "active" && <Btn small kind="ghost" onClick={() => upsert({ ...c, status: "active", startDate: today(), plan: c.plan ? c.plan.map((t, i) => ({ ...t, deadline: addDays(today(), TOUCH_OFFSETS[i]), status: "pending", date: "" })) : null })}>Kích hoạt lại</Btn>}
              <Btn small kind="danger" onClick={() => { if (confirm("Xóa khách này?")) { remove(c.id); setView({ name: "dashboard" }); } }}><Trash2 size={13} /></Btn>
            </div>
          </div>
        </div>
        {brief && (
          <div className="mt-3 rounded-lg p-2.5 text-xs" style={{ background: C.greyBg, border: `1px solid ${C.line}` }}>
            <b>Ràng buộc thị trường {mk.key}:</b> chỉ chào {brief.allowed.join(", ") || "(chưa tick loại)"}
            {brief.excl.length > 0 && <span style={{ color: C.red }}> · Né exclusive: {brief.excl.join("; ")}</span>}
          </div>
        )}
        {done === 5 && c.status === "active" && (
          <div className="mt-3 flex items-center gap-2 rounded-lg p-3 text-sm" style={{ background: C.amberBg, color: C.amberInk }}>
            <AlertCircle size={15} /> Đã đủ 5 lượt chào. Nếu chưa chốt, đưa vào <b>Merge list</b> và theo dõi nhẹ hàng tháng.
          </div>
        )}
        {err && <div className="mt-2 text-sm" style={{ color: C.red }}>{err}</div>}
      </div>

      {/* Analysis */}
      <div className="rounded-2xl p-5" style={{ background: C.card, border: `1px solid ${C.line}` }}>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="font-bold">Phân tích khách hàng (AI)</h2>
          <Btn small kind="ghost" onClick={runAnalyze} disabled={busy === "analyze"}>{busy === "analyze" ? <Loader2 size={13} className="animate-spin" /> : <RefreshCw size={13} />} {c.analysis ? "Phân tích lại" : "Phân tích"}</Btn>
        </div>
        {c.analysis ? <AnalysisCard a={c.analysis} /> : <p className="text-sm" style={{ color: C.grey }}>Chưa có phân tích — bấm để AI đọc hồ sơ, đoán quốc gia/quy định và chấm tiềm năng.</p>}
      </div>

      {/* Plan */}
      <div className="rounded-2xl p-5" style={{ background: C.card, border: `1px solid ${C.line}` }}>
        <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-bold">Kế hoạch 5 lượt chào hàng</h2>
          <Btn onClick={runPlan} disabled={busy === "plan"}>{busy === "plan" ? <Loader2 size={15} className="animate-spin" /> : <Sparkles size={15} />} {c.plan ? "Tạo lại kế hoạch" : "Tạo kế hoạch AI"}</Btn>
        </div>
        <p className="mb-3 text-sm" style={{ color: C.grey }}>5 nhóm sản phẩm khác nhau trong 8 tuần — pitch tiếng Anh gửi thẳng, kèm image prompt và tool từ kho (chỉ thay logo khách).</p>
        {busy === "plan" && !c.plan && <div className="flex items-center gap-2 py-6 text-sm" style={{ color: C.grey }}><Loader2 size={15} className="animate-spin" /> AI đang gap analysis, né exclusive & viết nội dung…</div>}
        {!c.plan && busy !== "plan" && <div className="rounded-xl border border-dashed p-6 text-center text-sm" style={{ borderColor: C.line, color: C.faint }}>Chưa có kế hoạch — bấm "Tạo kế hoạch AI".</div>}
        {c.plan && <div className="space-y-4">{c.plan.map((t, i) => (
          <TouchCard key={i} t={t} i={i} c={c} tools={matchTools(data.tools, t)} setTouch={setTouch} rewriteTouch={rewriteTouch} busy={busy} ck={ck} sck={sck} />
        ))}</div>}
      </div>
    </div>
  );
}

function TouchCard({ t, i, c, tools, setTouch, rewriteTouch, busy, ck, sck }) {
  const st = TOUCH_STATUS[t.status] || TOUCH_STATUS.pending;
  const left = t.deadline ? daysLeft(t.deadline) : null;
  const isDone = t.status && t.status !== "pending";
  return (
    <div className="overflow-hidden rounded-xl" style={{ border: `1px solid ${isDone ? st.color + "66" : C.line}`, background: C.card }}>
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3" style={{ background: isDone ? st.color + "12" : "#FAFBFC", borderBottom: `1px solid ${C.line}` }}>
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg text-sm font-bold text-white" style={{ background: isDone ? st.color : C.faint }}>{t.n}</div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-bold">{t.product}</span>
              {t.area && <Badge text={t.area} color={C.blue} />}
              {t.blocked && <Badge text="⚠ trùng exclusive — đổi SP" color={C.red} solid />}
            </div>
            <div className="text-xs" style={{ color: C.grey }}>{t.week} · hạn <b>{fmt(t.deadline)}</b>{left !== null && !isDone && <span style={{ color: left < 0 ? C.red : left <= 3 ? C.amberInk : C.grey }}> ({left < 0 ? `trễ ${-left}d` : `còn ${left}d`})</span>} · {t.objective}</div>
            {t.reason && <div className="text-xs italic" style={{ color: C.faint }}>{t.reason}</div>}
          </div>
        </div>
        <select value={t.status} onChange={(e) => setTouch(i, { status: e.target.value, date: e.target.value !== "pending" && !t.date ? today() : t.date })}
          className="rounded-lg px-2 py-1.5 text-xs font-semibold outline-none" style={{ border: `1px solid ${st.color}`, color: st.color, background: st.color + "14" }}>
          {Object.entries(TOUCH_STATUS).map(([k, v]) => <option key={k} value={k} style={{ color: C.ink }}>{v.label}</option>)}
        </select>
      </div>

      <div className="space-y-3 p-4">
        {/* Pitch EN */}
        <div className="rounded-lg p-3" style={{ background: "#FAFBFC", border: `1px solid ${C.line}` }}>
          <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide" style={{ color: C.blueDeep }}><Send size={12} /> Nội dung chào (EN)</div>
            <div className="flex gap-2">
              <button onClick={() => rewriteTouch(i)} disabled={busy === "pitch" + i} className="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold" style={{ background: C.amberBg, color: C.amberInk }}>
                {busy === "pitch" + i ? <Loader2 size={12} className="animate-spin" /> : <RefreshCw size={12} />} Soạn lại theo flyer key
              </button>
              <CopyBtn text={`Subject: ${t.subject}\n\n${t.body}`} k={`p${i}`} ck={ck} sck={sck} />
            </div>
          </div>
          <div className="text-sm font-semibold">{t.subject}</div>
          <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed" style={{ color: C.grey }}>{t.body}</p>
        </div>

        {/* Tools */}
        <div className="rounded-lg p-3" style={{ background: tools.length ? C.blueBg : C.amberBg, border: `1px solid ${tools.length ? C.blue : C.amber}` }}>
          <div className="mb-1 text-xs font-bold" style={{ color: tools.length ? C.blueDeep : C.amberInk }}>🧰 Tool gửi kèm {tools.length ? `(${tools.length})` : "— chưa có trong kho"}</div>
          {tools.length === 0 ? <div className="text-xs" style={{ color: C.amberInk }}>Chưa có flyer/ảnh khớp "{t.product}" — thêm ở tab Kho tool.</div> : (
            <div className="space-y-1">{tools.map((x) => { const tt = TOOL_TYPES.find((y) => y.id === x.type); return (
              <div key={x.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white px-2 py-1.5 text-xs" style={{ border: `1px solid ${C.line}` }}>
                <span>{tt?.icon} <b>{x.product}</b> — {tt?.name}{x.type === "flyer_logo" && <span style={{ color: C.red }}> · thay logo {c.company || c.name}</span>}</span>
                <span className="flex gap-2 font-semibold">
                  {x.link && <a href={x.link} target="_blank" rel="noreferrer" className="underline" style={{ color: C.blue }}>Mở file</a>}
                  {x.link && <button onClick={() => navigator.clipboard?.writeText(x.link)} style={{ color: C.grey }}>📋</button>}
                </span>
              </div>
            ); })}</div>
          )}
        </div>

        {/* Image prompt + drive */}
        <div className="rounded-lg p-3" style={{ background: C.amberBg + "90", border: `1px solid ${C.amber}55` }}>
          <div className="mb-1.5 flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide" style={{ color: C.amberInk }}><ImageIcon size={12} /> Image prompt (ảnh customize logo khách)</div>
            <CopyBtn text={t.imagePrompt} k={`i${i}`} ck={ck} sck={sck} />
          </div>
          <p className="text-sm leading-relaxed" style={{ color: C.amberInk }}>{t.imagePrompt}</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <input value={t.driveLink} onChange={(e) => setTouch(i, { driveLink: e.target.value })} placeholder="Dán link ảnh/flyer đã customize (Drive)…"
              className="flex-1 rounded-lg px-3 py-1.5 text-sm outline-none" style={{ border: `1px solid ${C.line}`, minWidth: 200 }} />
            {t.driveLink && <a href={t.driveLink} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold text-white" style={{ background: C.amber }}><ImageIcon size={12} />Xem</a>}
          </div>
        </div>

        <input value={t.note} onChange={(e) => setTouch(i, { note: e.target.value })} placeholder="Ghi chú phản hồi của khách…"
          className="w-full rounded-lg px-3 py-1.5 text-sm outline-none" style={{ border: `1px solid ${C.line}` }} />
      </div>
    </div>
  );
}

/* ============================ KHO TOOL ============================ */
function ToolsTab({ data, save, ck, sck }) {
  const [f, setF] = useState({ product: "", type: "flyer_logo", link: "", keys: "" });
  const [search, setSearch] = useState("");
  const [editId, setEditId] = useState(null);
  const [reading, setReading] = useState(false);
  const [err, setErr] = useState("");
  // Prompt studio
  const [psCust, setPsCust] = useState("");
  const [psProduct, setPsProduct] = useState("");
  const [psStyle, setPsStyle] = useState("");
  const [psOut, setPsOut] = useState("");
  const [psBusy, setPsBusy] = useState(false);

  const tools = data.tools || [];
  const set = (k, v) => setF((s) => ({ ...s, [k]: v }));
  const reset = () => { setF({ product: "", type: "flyer_logo", link: "", keys: "" }); setEditId(null); };
  const submit = () => {
    if (!f.product.trim()) return;
    const item = { id: editId || uid(), product: f.product.trim(), type: f.type, link: f.link.trim(), keys: f.keys.trim() };
    save({ ...data, tools: editId ? tools.map((t) => (t.id === editId ? item : t)) : [...tools, item] });
    reset();
  };

  // Đọc key từ ảnh flyer (AI vision)
  const readImage = (file) => {
    if (!file) return;
    setErr(""); setReading(true);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const base64 = String(reader.result).split(",")[1];
        const out = await extractKeysFromImage(base64, file.type || "image/jpeg");
        setF((s) => ({ ...s, product: s.product.trim() || out.product || "", keys: out.keys || s.keys }));
      } catch (e) { setErr("Không đọc được ảnh (" + (e.message || "lỗi") + ") — thử ảnh rõ nét hơn."); }
      setReading(false);
    };
    reader.onerror = () => { setErr("Không đọc được file."); setReading(false); };
    reader.readAsDataURL(file);
  };

  // Xuất CSV kho tool
  const exportCSV = () => {
    const esc = (s) => `"${String(s || "").replace(/"/g, '""')}"`;
    const rows = [["Sản phẩm", "Loại tool", "Link file", "Key trọng tâm"].join(",")];
    tools.forEach((t) => rows.push([esc(t.product), esc(TOOL_TYPES.find((y) => y.id === t.type)?.name || t.type), esc(t.link), esc(t.keys)].join(",")));
    const blob = new Blob(["\uFEFF" + rows.join("\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `kho-tool-cpc1hn-${today()}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const runStylePrompt = async () => {
    if (!psProduct.trim()) return;
    setPsBusy(true); setPsOut("");
    try {
      const cust = data.customers.find((x) => x.id === psCust);
      setPsOut(await genStylePrompt(psProduct.trim(), cust, psStyle, tools));
    } catch { setPsOut(""); setErr("Không tạo được prompt — thử lại."); }
    setPsBusy(false);
  };

  const filtered = tools.filter((t) => !search.trim() || norm(t.product + " " + t.keys).includes(norm(search)));
  const groups = {};
  filtered.forEach((t) => { (groups[t.product] = groups[t.product] || []).push(t); });

  return (
    <div className="space-y-4">
      <section className="space-y-3 rounded-2xl p-5" style={{ background: C.card, border: `1px solid ${C.line}` }}>
        <h2 className="font-bold">{editId ? "Sửa tool" : "Thêm tool vào kho"}</h2>
        <p className="text-sm" style={{ color: C.grey }}>Upload ảnh flyer để AI <b>tự đọc tên sản phẩm + key trọng tâm</b> trên ảnh, kèm link file gốc (Drive/OneDrive). AI soạn pitch bám đúng key này; mỗi lượt chào tự gom tool khớp — chỉ thay logo khách rồi gửi.</p>

        {/* Upload ảnh đọc key */}
        <label className="flex cursor-pointer flex-wrap items-center gap-2 rounded-xl border border-dashed p-3 text-sm" style={{ borderColor: C.blue, background: C.blueBg }}>
          <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={(e) => { readImage(e.target.files?.[0]); e.target.value = ""; }} />
          {reading ? <Loader2 size={16} className="animate-spin" style={{ color: C.blue }} /> : <ImageIcon size={16} style={{ color: C.blue }} />}
          <span className="font-semibold" style={{ color: C.blueDeep }}>{reading ? "AI đang đọc key trên ảnh…" : "📤 Upload ảnh flyer — AI tự điền tên SP & key"}</span>
          <span className="text-xs" style={{ color: C.grey }}>(PNG/JPG, ảnh chụp bao bì hoặc flyer đều được)</span>
        </label>

        <div className="grid gap-2 md:grid-cols-2">
          <input value={f.product} onChange={(e) => set("product", e.target.value)} placeholder="Tên SP/nhóm (VD: Progermila, NasalMist)" className="rounded-lg px-3 py-2 text-sm outline-none" style={{ border: `1px solid ${C.line}` }} />
          <select value={f.type} onChange={(e) => set("type", e.target.value)} className="rounded-lg px-3 py-2 text-sm outline-none" style={{ border: `1px solid ${C.line}` }}>
            {TOOL_TYPES.map((t) => <option key={t.id} value={t.id}>{t.icon} {t.name}</option>)}
          </select>
        </div>
        <input value={f.link} onChange={(e) => set("link", e.target.value)} placeholder="Link file gốc (để chế độ 'anyone with link')" className="w-full rounded-lg px-3 py-2 text-sm outline-none" style={{ border: `1px solid ${C.line}` }} />
        <textarea value={f.keys} onChange={(e) => set("keys", e.target.value)} rows={2} placeholder="Key trọng tâm (AI tự điền từ ảnh, có thể sửa tay)" className="w-full rounded-lg px-3 py-2 text-sm outline-none" style={{ border: `1px solid ${C.line}` }} />
        <div className="flex flex-wrap gap-2">
          <Btn onClick={submit}>{editId ? "Lưu thay đổi" : "+ Thêm vào kho"}</Btn>
          {editId && <Btn kind="ghost" onClick={reset}>Hủy</Btn>}
          {err && <span className="self-center text-sm" style={{ color: C.red }}>{err}</span>}
        </div>
      </section>

      {/* Prompt studio theo phong cách khách */}
      <section className="space-y-3 rounded-2xl p-5" style={{ background: C.card, border: `1px solid ${C.amber}66` }}>
        <h2 className="flex items-center gap-1.5 font-bold"><Sparkles size={16} style={{ color: C.amber }} /> Prompt Studio — tạo ảnh theo phong cách khách</h2>
        <p className="text-sm" style={{ color: C.grey }}>Chọn khách + sản phẩm → AI sinh prompt tạo ảnh (ChatGPT/DALL·E/Midjourney) đúng brand style của khách, tự chèn key trọng tâm từ kho tool và chừa chỗ đặt logo khách.</p>
        <div className="grid gap-2 md:grid-cols-3">
          <select value={psCust} onChange={(e) => setPsCust(e.target.value)} className="rounded-lg px-3 py-2 text-sm outline-none" style={{ border: `1px solid ${C.line}` }}>
            <option value="">— Chọn khách —</option>
            {data.customers.map((x) => <option key={x.id} value={x.id}>{x.company || x.name} ({x.country || x.analysis?.country || "?"})</option>)}
          </select>
          <input value={psProduct} onChange={(e) => setPsProduct(e.target.value)} placeholder="Sản phẩm (VD: Progermila)" list="tool-products" className="rounded-lg px-3 py-2 text-sm outline-none" style={{ border: `1px solid ${C.line}` }} />
          <datalist id="tool-products">{[...new Set(tools.map((t) => t.product))].map((p) => <option key={p} value={p} />)}</datalist>
          <input value={psStyle} onChange={(e) => setPsStyle(e.target.value)} placeholder="Ghi chú style (VD: tông xanh lá, tối giản)" className="rounded-lg px-3 py-2 text-sm outline-none" style={{ border: `1px solid ${C.line}` }} />
        </div>
        <Btn kind="amber" onClick={runStylePrompt} disabled={psBusy || !psProduct.trim()}>{psBusy ? <Loader2 size={15} className="animate-spin" /> : <ImageIcon size={15} />} Tạo prompt ảnh</Btn>
        {psOut && (
          <div className="rounded-lg p-3 text-sm" style={{ background: C.amberBg, border: `1px solid ${C.amber}55`, color: C.amberInk }}>
            {psOut}
            <div className="mt-2"><CopyBtn text={psOut} k="ps" ck={ck} sck={sck} /></div>
          </div>
        )}
      </section>

      <section className="rounded-2xl p-5" style={{ background: C.card, border: `1px solid ${C.line}` }}>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-bold">Kho tool ({tools.length})</h2>
          <div className="flex flex-wrap gap-2">
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="🔍 Tìm theo SP hoặc key…" className="rounded-lg px-3 py-2 text-sm outline-none" style={{ border: `1px solid ${C.line}`, minWidth: 180 }} />
            <Btn small kind="ghost" onClick={exportCSV} disabled={tools.length === 0}>⬇ Xuất CSV</Btn>
          </div>
        </div>
        {Object.keys(groups).length === 0 ? (
          <p className="py-4 text-center text-sm" style={{ color: C.grey }}>{tools.length === 0 ? "Kho trống — bắt đầu với hero: Progermila, Neutracid Gel, NasalMist, Zensalbu." : "Không tìm thấy."}</p>
        ) : Object.entries(groups).map(([prod, items]) => (
          <div key={prod} className="mb-3 rounded-lg p-3" style={{ background: C.greyBg }}>
            <div className="mb-2 text-sm font-bold" style={{ color: C.blueDeep }}>{prod} <span className="text-xs font-normal" style={{ color: C.grey }}>· {items.length} tool</span></div>
            {items.map((t) => { const tt = TOOL_TYPES.find((y) => y.id === t.type); return (
              <div key={t.id} className="mb-1 rounded-lg bg-white px-3 py-2" style={{ border: `1px solid ${C.line}` }}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm">{tt?.icon} {tt?.name}{t.type === "flyer_logo" && <Badge text="slot logo" color={C.red} />}</span>
                  <span className="flex gap-3 text-xs font-semibold">
                    {t.link ? <a href={t.link} target="_blank" rel="noreferrer" className="underline" style={{ color: C.blue }}>Mở file</a> : <span style={{ color: C.amberInk }}>chưa có link</span>}
                    <button onClick={() => { setEditId(t.id); setF({ product: t.product, type: t.type, link: t.link, keys: t.keys || "" }); window.scrollTo({ top: 0, behavior: "smooth" }); }} style={{ color: C.blueDeep }}>✎ sửa</button>
                    <button onClick={() => { if (confirm("Xóa tool?")) save({ ...data, tools: tools.filter((x) => x.id !== t.id) }); }} style={{ color: C.red }}>✕</button>
                  </span>
                </div>
                {t.keys && <div className="mt-1 text-xs" style={{ color: C.grey }}><b>Key:</b> {t.keys}</div>}
              </div>
            ); })}
          </div>
        ))}
      </section>
    </div>
  );
}

/* ============================ MARKETS ============================ */
function MarketsTab({ data, save }) {
  const [newCountry, setNewCountry] = useState("");
  const [exP, setExP] = useState({});
  const [exW, setExW] = useState({});
  const markets = data.markets || {};
  const addCountry = () => {
    const name = newCountry.trim();
    if (!name || getMarket(markets, name)) { setNewCountry(""); return; }
    save({ ...data, markets: { ...markets, [name]: { cats: { thuoc: false, tpcn: true, mypham: true, tbyt: true }, exclusives: [] } } });
    setNewCountry("");
  };
  const patch = (key, p) => save({ ...data, markets: { ...markets, [key]: { ...markets[key], ...p } } });

  return (
    <div className="space-y-4">
      <section className="rounded-2xl p-5" style={{ background: C.card, border: `1px solid ${C.line}` }}>
        <h2 className="font-bold">Hồ sơ thị trường & sản phẩm exclusive</h2>
        <p className="mb-3 text-sm" style={{ color: C.grey }}>Mỗi quốc gia: tick loại sản phẩm <b>làm được</b> (Thuốc/TPCN/Mỹ phẩm/TBYT) và liệt kê SP <b>đã ký exclusive</b> với khách khác — AI sẽ tự né khi lập kế hoạch cho khách mới cùng thị trường.</p>
        <div className="flex gap-2">
          <input value={newCountry} onChange={(e) => setNewCountry(e.target.value)} onKeyDown={(e) => e.key === "Enter" && addCountry()} placeholder="Thêm quốc gia (Myanmar, Mongolia, Philippines…)" className="flex-1 rounded-lg px-3 py-2 text-sm outline-none" style={{ border: `1px solid ${C.line}` }} />
          <Btn onClick={addCountry}>Thêm</Btn>
        </div>
      </section>
      {Object.keys(markets).length === 0 && <p className="py-4 text-center text-sm" style={{ color: C.grey }}>Chưa có thị trường nào.</p>}
      {Object.keys(markets).map((key) => {
        const mk = markets[key];
        const n = data.customers.filter((x) => norm(x.country) === norm(key)).length;
        return (
          <section key={key} className="rounded-2xl p-5" style={{ background: C.card, border: `1px solid ${C.line}` }}>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-bold" style={{ color: C.blueDeep }}>🌍 {key} <span className="text-xs font-normal" style={{ color: C.grey }}>· {n} khách</span></h3>
              <Btn small kind="danger" onClick={() => { if (confirm(`Xóa thị trường ${key}?`)) { const m = { ...markets }; delete m[key]; save({ ...data, markets: m }); } }}>Xóa</Btn>
            </div>
            <div className="mb-1 text-xs font-bold" style={{ color: C.blueDeep }}>Loại sản phẩm làm được:</div>
            <div className="mb-3 flex flex-wrap gap-2">
              {CATS.map((cat) => (
                <label key={cat.id} className="flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold"
                  style={{ background: mk.cats?.[cat.id] ? C.tealBg : C.greyBg, border: `1px solid ${mk.cats?.[cat.id] ? C.teal : C.line}`, color: mk.cats?.[cat.id] ? C.teal : C.grey }}>
                  <input type="checkbox" checked={!!mk.cats?.[cat.id]} onChange={() => patch(key, { cats: { ...mk.cats, [cat.id]: !mk.cats?.[cat.id] } })} />{cat.name}
                </label>
              ))}
            </div>
            <div className="mb-1 text-xs font-bold" style={{ color: C.red }}>SP đã ký exclusive (AI sẽ né):</div>
            {(mk.exclusives || []).map((e, i) => (
              <div key={i} className="mb-1 flex items-center justify-between gap-2 rounded-lg px-3 py-1.5 text-sm" style={{ background: C.redBg }}>
                <span><b>{e.product}</b>{e.partner ? ` — ký với ${e.partner}` : ""}</span>
                <button onClick={() => patch(key, { exclusives: mk.exclusives.filter((_, j) => j !== i) })} className="text-xs font-bold" style={{ color: C.red }}>✕</button>
              </div>
            ))}
            <div className="mt-2 flex flex-wrap gap-2">
              <input value={exP[key] || ""} onChange={(e) => setExP({ ...exP, [key]: e.target.value })} placeholder="Tên sản phẩm" className="flex-1 rounded-lg px-3 py-2 text-sm outline-none" style={{ border: `1px solid ${C.line}`, minWidth: 150 }} />
              <input value={exW[key] || ""} onChange={(e) => setExW({ ...exW, [key]: e.target.value })} placeholder="Khách đã ký" className="flex-1 rounded-lg px-3 py-2 text-sm outline-none" style={{ border: `1px solid ${C.line}`, minWidth: 150 }} />
              <Btn small kind="ghost" onClick={() => { const p = (exP[key] || "").trim(); if (!p) return; patch(key, { exclusives: [...(mk.exclusives || []), { product: p, partner: (exW[key] || "").trim() }] }); setExP({ ...exP, [key]: "" }); setExW({ ...exW, [key]: "" }); }}>+ Thêm</Btn>
            </div>
          </section>
        );
      })}
    </div>
  );
}

/* ============================ CATALOG (option chọn) ============================ */
function CatalogTab({ data, save }) {
  const [search, setSearch] = useState("");
  const [nf, setNf] = useState({ group: "", name: "", desc: "", cls: { thuoc: true } });
  const [bulk, setBulk] = useState("");
  const [bulkMsg, setBulkMsg] = useState("");
  const list = data.productList || [];
  const onCount = list.filter((p) => p.selected).length;

  const importBulk = () => {
    const validCls = CATS.map((c) => c.id);
    const items = bulk.split("\n").map((l) => l.trim()).filter(Boolean).map((line) => {
      const parts = line.split(/\||\t/).map((s) => s.trim());
      const cls = (parts[3] || "").split(",").map((s) => norm(s)).filter((s) => validCls.includes(s));
      return { id: uid(), name: parts[0] || "", desc: parts[1] || "", group: parts[2] || "Khác", cls: cls.length ? cls : ["thuoc"], selected: true, custom: true };
    }).filter((p) => p.name && !list.some((x) => norm(x.name) === norm(p.name)));
    if (items.length) save({ ...data, productList: [...list, ...items] });
    setBulkMsg(`Đã nhập ${items.length} sản phẩm mới (bỏ qua trùng tên).`);
    setBulk("");
    setTimeout(() => setBulkMsg(""), 3000);
  };

  const togglePro = (id) => save({ ...data, productList: list.map((p) => (p.id === id ? { ...p, selected: !p.selected } : p)) });
  const toggleGroup = (g, on) => save({ ...data, productList: list.map((p) => (p.group === g ? { ...p, selected: on } : p)) });
  const delPro = (id) => save({ ...data, productList: list.filter((p) => p.id !== id) });
  const addPro = () => {
    if (!nf.name.trim()) return;
    const cls = Object.keys(nf.cls).filter((k) => nf.cls[k]);
    save({ ...data, productList: [...list, { id: uid(), group: nf.group.trim() || "Khác", name: nf.name.trim(), desc: nf.desc.trim(), cls: cls.length ? cls : ["thuoc"], selected: true, custom: true }] });
    setNf({ group: nf.group, name: "", desc: "", cls: { thuoc: true } });
  };

  const filtered = list.filter((p) => !search.trim() || norm(p.name + " " + p.desc + " " + p.group).includes(norm(search)));
  const groups = {};
  filtered.forEach((p) => { (groups[p.group] = groups[p.group] || []).push(p); });

  return (
    <div className="space-y-4">
      <section className="rounded-2xl p-5" style={{ background: C.card, border: `1px solid ${C.line}` }}>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-bold">Danh mục sản phẩm CPC1HN <span className="text-sm font-normal" style={{ color: C.grey }}>— {onCount}/{list.length} đang bật cho AI</span></h2>
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="🔍 Tìm sản phẩm…" className="rounded-lg px-3 py-2 text-sm outline-none" style={{ border: `1px solid ${C.line}`, minWidth: 200 }} />
        </div>
        <p className="mb-3 text-sm" style={{ color: C.grey }}>Tick chọn sản phẩm đưa vào nguồn cho AI gợi ý & soạn pitch. Bỏ tick các SP tạm dừng xuất khẩu. Nhãn phân loại: {CATS.map((c) => c.name).join(" / ")}.</p>
        {Object.entries(groups).map(([g, items]) => {
          const allOn = items.every((p) => p.selected);
          return (
            <div key={g} className="mb-3 rounded-xl p-3" style={{ background: C.greyBg }}>
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <div className="text-sm font-bold" style={{ color: C.blueDeep }}>{g} <span className="text-xs font-normal" style={{ color: C.grey }}>· {items.filter((p) => p.selected).length}/{items.length}</span></div>
                <button onClick={() => toggleGroup(g, !allOn)} className="text-xs font-semibold underline" style={{ color: C.blue }}>{allOn ? "Bỏ chọn nhóm" : "Chọn cả nhóm"}</button>
              </div>
              <div className="grid gap-1.5 md:grid-cols-2">
                {items.map((p) => (
                  <label key={p.id} className="flex cursor-pointer items-start gap-2 rounded-lg bg-white px-3 py-2" style={{ border: `1px solid ${p.selected ? C.blue + "55" : C.line}`, opacity: p.selected ? 1 : 0.55 }}>
                    <input type="checkbox" checked={p.selected} onChange={() => togglePro(p.id)} className="mt-0.5" />
                    <span className="flex-1 text-sm">
                      <b>{p.name}</b> <span className="text-xs" style={{ color: C.blue }}>[{p.cls.map(clsName).join("/")}]</span>
                      <div className="text-xs" style={{ color: C.grey }}>{p.desc}</div>
                    </span>
                    {p.custom && <button onClick={(e) => { e.preventDefault(); delPro(p.id); }} className="text-xs font-bold" style={{ color: C.red }}>✕</button>}
                  </label>
                ))}
              </div>
            </div>
          );
        })}
      </section>

      <section className="rounded-2xl p-5" style={{ background: C.card, border: `1px solid ${C.line}` }}>
        <h2 className="mb-2 font-bold">Thêm sản phẩm mới</h2>
        <div className="grid gap-2 md:grid-cols-2">
          <input value={nf.name} onChange={(e) => setNf({ ...nf, name: e.target.value })} placeholder="Tên sản phẩm" className="rounded-lg px-3 py-2 text-sm outline-none" style={{ border: `1px solid ${C.line}` }} />
          <input value={nf.group} onChange={(e) => setNf({ ...nf, group: e.target.value })} placeholder="Nhóm (VD: Xịt mũi)" list="group-list" className="rounded-lg px-3 py-2 text-sm outline-none" style={{ border: `1px solid ${C.line}` }} />
          <datalist id="group-list">{[...new Set(list.map((p) => p.group))].map((g) => <option key={g} value={g} />)}</datalist>
        </div>
        <input value={nf.desc} onChange={(e) => setNf({ ...nf, desc: e.target.value })} placeholder="Mô tả ngắn (hoạt chất, điểm mạnh)" className="mt-2 w-full rounded-lg px-3 py-2 text-sm outline-none" style={{ border: `1px solid ${C.line}` }} />
        <div className="mt-2 flex flex-wrap items-center gap-2">
          {CATS.map((cat) => (
            <label key={cat.id} className="flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold" style={{ background: nf.cls[cat.id] ? C.blueBg : C.greyBg, color: nf.cls[cat.id] ? C.blue : C.grey }}>
              <input type="checkbox" checked={!!nf.cls[cat.id]} onChange={() => setNf({ ...nf, cls: { ...nf.cls, [cat.id]: !nf.cls[cat.id] } })} />{cat.name}
            </label>
          ))}
          <Btn small onClick={addPro}>+ Thêm sản phẩm</Btn>
        </div>
      </section>

      <section className="rounded-2xl p-5" style={{ background: C.card, border: `1px solid ${C.line}` }}>
        <h2 className="mb-1 font-bold">Nhập hàng loạt từ danh mục nội bộ</h2>
        <p className="mb-2 text-sm" style={{ color: C.grey }}>
          Danh mục mặc định là các SP key; để đầy đủ toàn bộ SP CPC1HN, copy từ file Excel/website nội bộ và dán vào đây — mỗi dòng 1 sản phẩm theo định dạng:<br />
          <code className="text-xs" style={{ fontFamily: "'IBM Plex Mono', monospace", color: C.blueDeep }}>Tên sản phẩm | Mô tả/hoạt chất | Nhóm | thuoc,tpcn,mypham,tbyt</code><br />
          <span className="text-xs">(2 cột cuối có thể bỏ trống — mặc định nhóm "Khác", phân loại "Thuốc". Có thể dán thẳng 2 cột từ Excel, dấu tab sẽ được hiểu như dấu |.)</span>
        </p>
        <textarea value={bulk} onChange={(e) => setBulk(e.target.value)} rows={6} placeholder={"Zentomux | Ambroxol siro long đờm | Ho & Hô hấp | thuoc\nSản phẩm B | Mô tả B"} className="w-full rounded-lg px-3 py-2 text-sm outline-none" style={{ border: `1px solid ${C.line}`, fontFamily: "'IBM Plex Mono', monospace" }} />
        <div className="mt-2 flex items-center gap-2">
          <Btn small onClick={importBulk}>⬆ Nhập {bulk.split("\n").filter((l) => l.trim()).length || ""} dòng</Btn>
          {bulkMsg && <span className="text-sm" style={{ color: C.teal }}>{bulkMsg}</span>}
        </div>
      </section>
    </div>
  );
}

/* ============================ REPORT ============================ */
function ReportTab({ data }) {
  const customers = data.customers;
  const entered = customers.filter((c) => c.status === "active" || c.status === "signed" || progressOf(c.plan) > 0);
  const signed = entered.filter((c) => c.status === "signed");
  const mergedAfter = entered.filter((c) => c.status === "merged");
  const activeNow = entered.filter((c) => c.status === "active");
  const rate = entered.length ? Math.round((signed.length / entered.length) * 100) : 0;
  const positive = (t) => t && ["sent", "replied", "interested"].includes(t.status);
  const passed = (i) => entered.filter((c) => c.status === "signed" || positive(c.plan?.[i])).length;

  const funnel = [
    { name: "Vào pipeline", value: entered.length, color: C.blueDeep },
    ...[0, 1, 2, 3, 4].map((i) => ({ name: `Lượt ${i + 1}`, value: passed(i), color: C.blue })),
    { name: "Ký agreement", value: signed.length, color: C.teal },
  ];
  const dropAt = [0, 1, 2, 3, 4].map((i) => {
    const reached = i === 0 ? entered.length : passed(i - 1);
    return { name: `L${i + 1}`, "Tỉ lệ đi tiếp (%)": reached ? Math.round((passed(i) / reached) * 100) : 0 };
  });
  const avgToSign = signed.length ? (signed.reduce((s, c) => s + progressOf(c.plan), 0) / signed.length).toFixed(1) : "—";

  const stat = (label, value, fg, sub) => (
    <div className="flex-1 rounded-xl p-4" style={{ background: C.card, border: `1px solid ${C.line}`, minWidth: 150 }}>
      <div className="text-3xl font-bold" style={{ color: fg, fontFamily: "'IBM Plex Mono', monospace" }}>{value}</div>
      <div className="text-sm font-semibold">{label}</div>
      {sub && <div className="text-xs" style={{ color: C.grey }}>{sub}</div>}
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        {stat("Tỉ lệ quy đổi", `${rate}%`, C.teal, `${signed.length}/${entered.length} khách ký agreement`)}
        {stat("Đang active", activeNow.length, C.blue, "khách trong 5 điểm chạm")}
        {stat("Merge sau chu kỳ", mergedAfter.length, C.grey, "hết 5 lượt chưa chốt")}
        {stat("Số lượt TB để ký", avgToSign, C.amberInk, "càng thấp càng tốt")}
      </div>
      <section className="rounded-2xl p-5" style={{ background: C.card, border: `1px solid ${C.line}` }}>
        <h2 className="font-bold">Phễu quy đổi 5 điểm chạm</h2>
        <p className="mb-3 text-xs" style={{ color: C.grey }}>Mỗi cột = số khách đã được chào & có tương tác tại lượt đó (khách ký sớm tính vượt mọi lượt). Cột sụt mạnh nhất = lượt cần cải thiện nội dung/sản phẩm chào.</p>
        {entered.length === 0 ? <p className="py-6 text-center text-sm" style={{ color: C.grey }}>Chưa có dữ liệu.</p> : (
          <div style={{ width: "100%", height: 280 }}>
            <ResponsiveContainer>
              <BarChart data={funnel} margin={{ top: 20, right: 10, left: -20 }}>
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: C.grey }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: C.grey }} />
                <Tooltip />
                <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                  <LabelList dataKey="value" position="top" style={{ fontSize: 13, fontWeight: 700, fill: C.ink }} />
                  {funnel.map((f, i) => <Cell key={i} fill={f.color} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>
      <section className="rounded-2xl p-5" style={{ background: C.card, border: `1px solid ${C.line}` }}>
        <h2 className="font-bold">Tỉ lệ đi tiếp qua từng lượt (%)</h2>
        {entered.length === 0 ? <p className="py-6 text-center text-sm" style={{ color: C.grey }}>Chưa có dữ liệu.</p> : (
          <div style={{ width: "100%", height: 220 }}>
            <ResponsiveContainer>
              <BarChart data={dropAt} margin={{ top: 20, right: 10, left: -20 }}>
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: C.grey }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: C.grey }} />
                <Tooltip />
                <Bar dataKey="Tỉ lệ đi tiếp (%)" fill={C.amber} radius={[6, 6, 0, 0]}>
                  <LabelList dataKey="Tỉ lệ đi tiếp (%)" position="top" style={{ fontSize: 13, fontWeight: 700, fill: C.ink }} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>
    </div>
  );
}

/* ============================ MERGE LIST ============================ */
function MergeList({ data, upsert, setView }) {
  const merged = data.customers.filter((c) => c.status === "merged");
  return (
    <div>
      <h1 className="mb-1 text-xl font-bold">Merge list ({merged.length})</h1>
      <p className="mb-4 text-sm" style={{ color: C.grey }}>Khách hết 5 lượt chưa chốt hoặc điểm chọn thấp — gửi bản tin chung hàng tháng, không follow-up sâu. Khách active lại → kích hoạt chu kỳ mới (deadline tính lại từ hôm nay).</p>
      {merged.length === 0 ? (
        <div className="rounded-xl border border-dashed p-10 text-center text-sm" style={{ borderColor: C.line, color: C.faint }}>Danh sách trống.</div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {merged.map((c) => (
            <div key={c.id} className="rounded-xl p-4" style={{ background: C.card, border: `1px solid ${C.line}` }}>
              <div className="flex items-start justify-between gap-2">
                <button onClick={() => setView({ name: "detail", id: c.id })} className="text-left">
                  <div className="font-bold">{c.company || c.name}</div>
                  <div className="text-xs" style={{ color: C.faint }}>{c.country || c.analysis?.country || "—"}{c.analysis ? ` · AI ${c.analysis.potential}` : ""}</div>
                </button>
                <Btn small kind="ghost" onClick={() => upsert({ ...c, status: "active", startDate: today(), plan: c.plan ? c.plan.map((t, i) => ({ ...t, deadline: addDays(today(), TOUCH_OFFSETS[i]), status: "pending", date: "" })) : null })}>Kích hoạt lại</Btn>
              </div>
              <div className="mt-2"><Ampoules plan={c.plan} /></div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
