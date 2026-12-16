// ===== 图标：32×32 的 SVG 图形，描边 + 明暗光泽，主色用 currentColor =====
const GLYPHS = (() => {
const OL = '#1b110c';
const sh = d => `<path d="${d}" fill="url(#gS)"/>`;
// 有体积的部件：主色 + 描边 + 光泽
const C = (d, f = 'currentColor') => `<path d="${d}" fill="${f}" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/>${sh(d)}`;
// 平涂部件（无光泽）
const F = (d, f) => `<path d="${d}" fill="${f}" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/>`;
// 线条（高光、纹理）
const L = (d, c = '#fff', w = 1, o = 0.55) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-opacity="${o}" stroke-linecap="round" stroke-linejoin="round"/>`;
// 粗线条带描边（弓臂、链子）
const T = (d, c, w) => `<path d="${d}" fill="none" stroke="${OL}" stroke-width="${w + 2}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
const O = (cx, cy, r, f = 'currentColor') => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${f}" stroke="${OL}" stroke-width="1.1"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#gS)"/>`;
const R = (a, s) => `<g transform="rotate(${a} 16 16)">${s}</g>`;
const WD = 'url(#gW)', GD = 'url(#gG)', WRAP = '#5b3822';
const spark = (x, y, s = 1) => `<path d="M${x} ${y - 2.6 * s}L${x + 0.7 * s} ${y - 0.7 * s}L${x + 2.6 * s} ${y}L${x + 0.7 * s} ${y + 0.7 * s}L${x} ${y + 2.6 * s}L${x - 0.7 * s} ${y + 0.7 * s}L${x - 2.6 * s} ${y}L${x - 0.7 * s} ${y - 0.7 * s}Z" fill="#fff" opacity=".85"/>`;
const grip = (x, y1, y2, w = 2.8) => F(`M${x - w / 2} ${y1}H${x + w / 2}V${y2}H${x - w / 2}Z`, WRAP) + L(`M${x - w / 2} ${y1 + 1.5}L${x + w / 2} ${y1 + 2.5}M${x - w / 2} ${y1 + 3.5}L${x + w / 2} ${y1 + 4.5}`, '#000', 0.8, 0.45);

return {
  sword: R(45, C('M16 1.2L18.7 4.8V21H13.3V4.8Z') + L('M16 3.5V20', '#000', 0.9, 0.35) + L('M17.6 5.5V19.5', '#fff', 0.8, 0.7) + C('M9 21.2H23C23.8 21.2 24.2 21.8 24.2 22.4S23.8 23.8 23 23.8H9C8.2 23.8 7.8 23.2 7.8 22.4S8.2 21.2 9 21.2Z', GD) + grip(16, 23.8, 28.6) + O(16, 30, 1.9, GD)),
  dagger: R(45, C('M16 5L19 9.5L18.4 20.5H13.6L13 9.5Z') + L('M17.4 10V19.5', '#fff', 0.8, 0.7) + C('M10.5 20.5H21.5C22.3 20.5 22.6 21.3 22.2 22L21.6 23H10.4L9.8 22C9.4 21.3 9.7 20.5 10.5 20.5Z', GD) + grip(16, 23, 27.4, 3) + O(16, 28.8, 1.8, GD)),
  axe: R(32, C('M14.8 4H17.4V30.5H14.8Z', WD) + L('M15.6 6V29', '#fff', 0.6, 0.35) + C('M15 6C10 4.5 4.5 6.5 3.5 12.5C3.2 16 5 19 7.5 20.5C8.5 16.5 11.5 14 15 14Z') + L('M5 13C5.5 9.5 8.5 7.2 12 7', '#fff', 1, 0.7) + C('M17.4 7.5L22.5 9L17.4 12.5Z') + F('M14.4 6.5H17.8V13.5H14.4Z', '#3d2a1e')),
  bow: R(40, T('M11 2.5C21.5 7.5 21.5 24.5 11 29.5', 'currentColor', 2.8) + L('M12 3.6C20 8 20 24 12 28.4', '#fff', 0.8, 0.45) + L('M11 2.5V29.5', '#efe6d0', 0.8, 0.95) + F('M17.3 13.2H21.2V18.8H17.3Z', WRAP) + L('M17.3 14.6H21.2M17.3 16H21.2M17.3 17.4H21.2', '#000', 0.6, 0.4) + O(11, 2.6, 1.2, GD) + O(11, 29.4, 1.2, GD)),
  xbow: C('M14.6 7H17.4V27L16 30L14.6 27Z', WD) + T('M3.5 14C8 7.5 24 7.5 28.5 14', 'currentColor', 2.4) + L('M3.5 14L16 18L28.5 14', '#efe6d0', 0.8, 0.95) + F('M15.3 2H16.7V18H15.3Z', '#d9d2c4') + F('M16 0.8L17.8 4H14.2Z', '#a7b0ba') + F('M14.2 16.5L16 14.5L17.8 16.5Z', '#c33') + F('M16.8 21H19V23.5H16.8Z', '#3d2a1e'),
  wand: R(45, C('M15 10H17V30H15Z', WD) + C('M14.4 9.6H17.6V12H14.4Z', GD) + C('M16 1L19.8 5.3L16 10L12.2 5.3Z') + L('M12.2 5.3H19.8M16 1L14.4 5.3L16 10L17.6 5.3Z', '#fff', 0.6, 0.45)) + spark(6, 8, 0.9) + spark(26.5, 22, 0.6),
  staff: R(28, C('M15 10H17.2V31H15Z', WD) + L('M15.8 12V30', '#fff', 0.6, 0.35) + T('M11.5 4.5C11 10 13.5 11.5 16.1 11.5C18.7 11.5 21.2 10 20.7 4.5', '#d9a441', 1.4) + O(16.1, 5.8, 4.2) + `<circle cx="14.6" cy="4.4" r="1.3" fill="#fff" opacity=".8"/>`) + spark(26, 6, 0.8),
  bigstaff: R(22, C('M14.8 13H17.4V31.5H14.8Z', WD) + C('M14.2 23H18V25H14.2Z', GD) + C('M8.5 9C8.5 3 12 0.8 16.1 0.8S23.7 3 23.7 9C23.7 12 21.5 14.5 16.1 14.5S8.5 12 8.5 9ZM11 8.5C11 11 13 12.3 16.1 12.3S21.2 11 21.2 8.5C21.2 5 19 3 16.1 3S11 5 11 8.5Z', GD) + O(16.1, 7.8, 4.3) + `<circle cx="14.5" cy="6.2" r="1.4" fill="#fff" opacity=".8"/>`) + spark(4.5, 6, 0.8) + spark(27, 15, 0.7) + spark(24, 3, 0.5),
  shield: C('M16 2.5L27 6.2V15.2C27 22.4 22.2 27 16 29.6C9.8 27 5 22.4 5 15.2V6.2Z') + L('M16 5.2L24.6 8V15.2C24.6 21 20.8 24.8 16 27', '#000', 0.9, 0.35) + T('M16 6.5V25.5M9 13.5H23', GD, 2.2) + O(16, 13.5, 2.2, GD) + L('M7.5 8L15 5.5', '#fff', 1, 0.7),
  quiver: R(18, C('M10.5 11H21.5L20.3 30H11.7Z') + C('M10.3 13H21.7V15.5H10.3Z', '#3d2a1e') + C('M11.2 25H20.8V27.3H11.2Z', '#3d2a1e') + L('M13 16.5L12.6 24', '#fff', 0.8, 0.4) + L('M13 11V2.8M16 11V1.6M19 11V3.2', '#d8c9a8', 1.2, 1) + F('M11.6 2.5L13 5.6L14.4 2.5L13 1Z', '#e8e2d8') + F('M14.6 1.3L16 4.4L17.4 1.3L16 -.2Z', '#d0463a') + F('M17.6 2.9L19 6L20.4 2.9L19 1.4Z', '#e8e2d8')),
  tome: C('M6 4.5H24.5C25.6 4.5 26.5 5.4 26.5 6.5V25.5H8.2C7 25.5 6 24.6 6 23.4Z') + F('M8.2 25.5H26.5V29H8.2C7 29 6 28.2 6 27.2S7 25.5 8.2 25.5Z', '#ece3cf') + L('M8.5 27.2H25.5', '#a8987a', 0.6, 1) + F('M6 4.5H9V25.5H6Z', '#00000055') + C('M17.5 9L21.5 13.5L17.5 18L13.5 13.5Z', GD) + O(17.5, 13.5, 1.6, '#ff5a6a') + F('M22.5 4.5H26.5V8.5Z', '#d9a441') + F('M22.5 25.5H26.5V21.5Z', '#d9a441'),
  helm: C('M6 26V15C6 8.3 10.5 3.6 16 3.6S26 8.3 26 15V26C22 28.4 10 28.4 6 26Z') + F('M9 13.6H23V16.4H17.4V23.5H14.6V16.4H9Z', OL) + L('M16 4.2V12.6', '#fff', 1.2, 0.5) + L('M8.5 10C9.5 7.2 12 5.2 14.5 4.8', '#fff', 1, 0.7) + `<circle cx="9" cy="21" r=".9" fill="#d9a441"/><circle cx="23" cy="21" r=".9" fill="#d9a441"/>`,
  cap: C('M5 19C5 10.5 10 5 16 5S27 10.5 27 19C23 17.5 9 17.5 5 19Z') + C('M3.8 19C9 16.8 23 16.8 28.2 19L27.5 22C22 20 10 20 4.5 22Z', '#00000044') + L('M16 5.5V17', '#000', 0.8, 0.35) + L('M9.5 9.5C11 7.5 13 6.4 15 6.2', '#fff', 1, 0.6) + F('M20 6L25 2.5L24 8Z', '#d0463a'),
  hood: C('M16 2.8C9 2.8 4.8 10 4.8 18.5C4.8 23.5 6 27 8 29.5H24C26 27 27.2 23.5 27.2 18.5C27.2 10 23 2.8 16 2.8Z') + F('M16 10.5C12 10.5 10 14.5 10 19.5C10 23 11 25.4 12.5 26.8H19.5C21 25.4 22 23 22 19.5C22 14.5 20 10.5 16 10.5Z', '#120b08') + L('M16 10.5C12 10.5 10 14.5 10 19.5', '#d9a441', 0.9, 0.9) + L('M16 10.5C20 10.5 22 14.5 22 19.5', '#d9a441', 0.9, 0.9) + L('M8 9C9.5 6 12 4 14.5 3.6', '#fff', 1, 0.6),
  chest: C('M9 4L13 6H19L23 4L28.5 8.5L26.5 14.5L24 13.5V27.2C20 29.2 12 29.2 8 27.2V13.5L5.5 14.5L3.5 8.5Z') + L('M9 19H23M9 23.2H23', '#000', 1, 0.4) + L('M16 7V18', '#000', 0.8, 0.3) + C('M12.5 5.6H19.5L18.5 8H13.5Z', GD) + L('M5 9L8.5 5.6M23.5 5.6L27 9', '#fff', 1, 0.6),
  vest: C('M9 4L12.5 5.5L16 13L19.5 5.5L23 4L27.5 8L25 14V27.5H7V14L4.5 8Z') + L('M14.5 15L17.5 17M17.5 15L14.5 17M14.5 19L17.5 21M17.5 19L14.5 21M14.5 23L17.5 25M17.5 23L14.5 25', '#e8d8b8', 0.8, 0.9) + F('M7 20.5H25V22.5H7Z', '#3d2a1e') + C('M15 20.2H17V22.8H15Z', GD) + L('M8 9L10.5 6', '#fff', 1, 0.6),
  robe: C('M11 3L16 6.5L21 3L25.5 6L29 29H3L6.5 6Z') + F('M14.8 6.5H17.2V29H14.8Z', '#d9a441') + C('M7.5 15H24.5V17.8H7.5Z', '#00000055') + C('M14.5 14.6H17.5V18.2H14.5Z', GD) + L('M5 26.5H27', '#d9a441', 0.9, 0.8) + L('M8 8L10 5', '#fff', 1, 0.6),
  legs: C('M7 4H25L26.4 28.5H19L16 13.5L13 28.5H5.6Z') + C('M7 4H25V7.8H7Z', '#00000055') + C('M14.6 4.4H17.4V7.4H14.6Z', GD) + L('M8.5 20H12.8M19.2 20H23.5', '#000', 1, 0.4) + L('M8.6 9L7.8 18', '#fff', 1, 0.5),
  gloves: C('M9 29.5V20.5L5.8 14.5C5.2 12.8 7.4 11.6 8.6 13L10.6 15.6V6.8C10.6 5.2 13.1 5.2 13.1 6.8V4.6C13.1 3 15.6 3 15.6 4.6V5C15.6 3.4 18.1 3.4 18.1 5V7.2C18.1 5.6 20.6 5.6 20.6 7.2V20.5L19.2 29.5Z') + C('M8.6 24H19.6V29.5H8.6Z', '#00000055') + L('M13.1 7V13M15.6 5V13M18.1 7.2V13.5', '#000', 0.7, 0.4) + L('M11.6 8V14', '#fff', 0.9, 0.5),
  boots: C('M8 3H17.2V17L25.6 20C27.3 20.6 28.2 22 28.2 23.8V27H6.6L8 19Z') + F('M6.6 27H28.2V29.8H6.6Z', '#2e1d14') + C('M7.6 3H17.6V6.5H7.6Z', '#00000055') + L('M10 8V18', '#fff', 1, 0.5) + L('M17.5 20.5L22 22', '#000', 0.8, 0.35),
  shoes: C('M5 21C5 17.5 8 16.5 11 17C15 17.8 18 16.5 21 16.5C25 16.5 28 18.5 28 22V25H5Z') + F('M5 25H28V27.8H5Z', '#2e1d14') + F('M10 17.4C12 19.5 16 19.5 18 17.4', 'none') + L('M10.5 17.4C12.5 19.4 15.5 19.4 17.5 17.4', '#d9a441', 1, 0.9) + L('M7 20.5C9 19 11 18.8 12.5 19', '#fff', 1, 0.5),
  neck: `<path d="M5.5 3.5C5.5 13 9.5 18 16 19.6C22.5 18 26.5 13 26.5 3.5" fill="none" stroke="${OL}" stroke-width="3"/><path d="M5.5 3.5C5.5 13 9.5 18 16 19.6C22.5 18 26.5 13 26.5 3.5" fill="none" stroke="#e0b04a" stroke-width="1.6" stroke-dasharray="1.8 1.1"/>` + O(16, 23.6, 5.6, GD) + C('M16 19.8L19.4 23.6L16 27.6L12.6 23.6Z') + spark(19.5, 21.2, 0.55),
  ring: `<circle cx="16" cy="20.5" r="7.6" fill="none" stroke="${OL}" stroke-width="4.6"/><circle cx="16" cy="20.5" r="7.6" fill="none" stroke="url(#gG)" stroke-width="2.6"/>` + L('M10.5 16.5C12 14.5 14 13.4 16 13.2', '#fff', 1, 0.7) + C('M12.6 11.6H19.4L18 13.8H14Z', GD) + C('M16 2.5L20.6 7.3L16 12.4L11.4 7.3Z') + L('M11.4 7.3H20.6M16 2.5L14.2 7.3L16 12.4L17.8 7.3Z', '#fff', 0.6, 0.45) + spark(21.8, 4.5, 0.6),
  pick: R(45, C('M14.9 8H17.3V31H14.9Z', WD) + L('M15.7 10V30', '#fff', 0.6, 0.35) + C('M2.5 9.5C7.5 4.5 24.5 4.5 29.5 9.5C25 7.8 20.5 7.8 17.6 8.8V11H14.6V8.8C11.5 7.8 7 7.8 2.5 9.5Z') + L('M5 7.2C10 5 22 5 27 7.2', '#fff', 0.9, 0.7) + C('M14.2 7.6H18V11.8H14.2Z', '#3d2a1e')),
  knife: F('M5 30.5L12 22.5', 'none') + T('M5.5 29.8L11.8 22.6', '#7a5232', 3) + C('M11.2 23.8C5.5 15 9.5 4 20 3C27 2.5 30.5 7.5 29.5 12C27.5 7.5 22.5 6.2 18.5 7.6C12.5 10 12.2 17 15 21.5Z') + L('M13.5 9C15.5 6 18.5 4.5 22 4.3', '#fff', 1, 0.75) + C('M10.4 21.6L14.4 24.2L13 26L9.2 23.4Z', GD),
  hoe: R(45, C('M14.9 9H17.3V31H14.9Z', WD) + L('M15.7 11V30', '#fff', 0.6, 0.35) + C('M6.5 3H18V6.5C18 9 16.5 10 14.5 10H6.5C5.5 10 5 9.3 5.3 8.4Z') + L('M7 5H16', '#fff', 0.9, 0.6) + C('M14.4 8.5H17.8V11.5H14.4Z', '#3d2a1e')),
  furnace: C('M5 12H27V29.5H5Z', '#6f6258') + L('M5 17H27M5 22.5H27M11 12V17M21 12V17M8 17V22.5M16 17V22.5M24 17V22.5', '#000', 0.7, 0.35) + C('M8 4H24L26.5 12H5.5Z', '#5a4e46') + C('M10.5 1.5H14.5V5H10.5Z', '#5a4e46') + C('M4 11H28V13.4H4Z') + C('M4 27.5H28V30H4Z') + F('M10.5 29.5V23C10.5 20 13 18.5 16 18.5S21.5 20 21.5 23V29.5Z', '#1a0d08') + `<path d="M12 29.5C11.5 26 13.5 24.5 14 22.5C15 24 15.5 24.6 16 23C17 24.5 19.5 26 20 29.5Z" fill="url(#gF)"/>`,
  hammer: R(45, C('M14.9 10H17.3V31H14.9Z', WD) + grip(16.1, 24, 30.5, 2.6) + C('M7 3.5H25V11H7Z') + C('M5 4.5H7V10H5ZM25 4.5H27V10H25Z', '#00000066') + L('M8 5.2H24', '#fff', 1, 0.7) + L('M8 10H24', '#000', 0.8, 0.4)),
  needle: T('M5 28L25.5 5.5', 'currentColor', 1.8) + `<ellipse cx="24.3" cy="6.8" rx=".5" ry="1.3" transform="rotate(42 24.3 6.8)" fill="${OL}"/>` + L('M6 26L24 6.2', '#fff', 0.6, 0.7) + `<path d="M24.3 6.8C30 9 29 15 22 15.5C14 16 16 23 22 24.5S27 29 20 29.5" fill="none" stroke="${OL}" stroke-width="2.4" stroke-linecap="round"/><path d="M24.3 6.8C30 9 29 15 22 15.5C14 16 16 23 22 24.5S27 29 20 29.5" fill="none" stroke="#d0463a" stroke-width="1.2" stroke-linecap="round"/>`,
  chisel: R(45, C('M13 19C13 17.6 14 17 16 17S19 17.6 19 19V29.5C19 30.6 17.8 31.2 16 31.2S13 30.6 13 29.5Z', WD) + L('M14.4 19.5V29.5', '#fff', 0.8, 0.4) + C('M12.6 16H19.4V18.6H12.6Z', GD) + C('M14.6 3.5H17.4V16H14.6Z') + C('M14.6 3.5L16 1L17.4 3.5Z') + L('M15.4 4.5V15', '#fff', 0.7, 0.7)),
  pot: C('M4 12.5H28V15.5C28 23 23 28 16 28S4 23 4 15.5Z') + C('M2.5 11H29.5V13.8H2.5Z') + C('M1 14.5C-.2 14.5 -.2 18 1.8 18H4.6V15ZM31 14.5C32.2 14.5 32.2 18 30.2 18H27.4V15Z', '#00000066') + F('M8 26.5L6.5 30.5H9.5L10.5 27.5ZM24 26.5L25.5 30.5H22.5L21.5 27.5Z', '#2e1d14') + L('M7 16C7 20 9 23.5 12 25', '#fff', 1, 0.5) + L('M11 8C9.5 6 12.5 5 11 2.5M16 8C14.5 6 17.5 5 16 2.5M21 8C19.5 6 22.5 5 21 2.5', '#e8e2d8', 1.1, 0.75),
  ore: C('M2.5 20.5L6.5 9.5L14 5L23 6.5L29.5 14L28 24L18.5 28.5L7.5 27Z', '#7d7068') + F('M6.5 9.5L14 5L15 13L7.5 16Z', '#ffffff1f') + F('M15 13L23 6.5L29.5 14L21 17.5Z', '#ffffff10') + F('M7.5 27L12 20L18.5 28.5Z', '#00000033') + C('M9 13L11.5 11.5L13 13.6L10.5 15.2Z') + C('M19 11L22.4 10.5L23 13.8L19.8 14.4Z') + C('M14.5 19L18 17.5L19.5 20.8L16 22.5Z') + C('M23 20L25.5 19.6L25.8 22.2L23.3 22.6Z') + C('M7 21L9 20.4L9.5 22.6L7.5 23.2Z') + spark(21.5, 11.2, 0.5),
  coal: C('M2.5 20.5L6.5 9.5L14 5L23 6.5L29.5 14L28 24L18.5 28.5L7.5 27Z', '#2b2624') + F('M6.5 9.5L14 5L15 13L7.5 16Z', '#ffffff14') + L('M15 13L21 17.5M15 13L7.5 16M21 17.5L18.5 28.5M21 17.5L29.5 14', '#000', 0.8, 0.6) + spark(11, 10, 0.5) + spark(23, 19, 0.4),
  rune: C('M5 25L6.5 7L16 3L26.5 7.5L27.5 24L17 29.5Z', '#59606b') + F('M6.5 7L16 3L26.5 7.5L16 11.5Z', '#ffffff18') + `<path d="M12 11L16 15.5L12 21M19.5 11V22M19.5 16L23 13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 11L16 15.5L12 21M19.5 11V22M19.5 16L23 13" fill="none" stroke="currentColor" stroke-width="4.5" stroke-opacity=".25" stroke-linecap="round" stroke-linejoin="round"/>`,
  rawgem: C('M2.5 22L6 13L13 10.5L20 12L28.5 17L27 26L16 29.5L5.5 28Z', '#7d7068') + C('M8.5 19L10 8L13 5.5L15 9L14 20Z') + C('M14 20L15.5 4L19 1.5L21.5 5L20 20.5Z') + C('M20 20.5L22.5 10L25.5 8.5L26.5 12L24.5 21Z') + L('M17.2 4.5L16.5 18', '#fff', 0.8, 0.6) + spark(18.5, 3.5, 0.55),
  gem: C('M8.5 5.5H23.5L30 13L16 29.5L2 13Z') + F('M8.5 5.5H23.5L21 13H11Z', '#ffffff40') + F('M2 13H11L16 29.5Z', '#ffffff22') + F('M21 13H30L16 29.5Z', '#00000044') + L('M2 13H30M8.5 5.5L11 13L16 29.5L21 13L23.5 5.5M16 5.5L11 13M16 5.5L21 13', '#fff', 0.6, 0.5) + spark(10, 8.5, 0.6) + spark(25, 4, 0.5),
  ingot: C('M4 19.5L8.5 12H23.5L28 19.5Z') + F('M4 19.5L8.5 12H23.5L28 19.5Z', '#ffffff33') + C('M4 19.5H28L26.5 25.5H5.5Z') + F('M4 19.5H28L26.5 25.5H5.5Z', '#00000022') + L('M9.5 13.5H22.5', '#fff', 1, 0.8) + L('M13 16L19 16', '#000', 0.9, 0.3) + spark(23, 14, 0.5),
  log: C('M5.5 10H24V24.5H5.5C3.6 24.5 2.2 21.3 2.2 17.2S3.6 10 5.5 10Z') + F('M5.5 10H24V24.5H5.5C3.6 24.5 2.2 21.3 2.2 17.2S3.6 10 5.5 10Z', '#00000044') + L('M6 13.5H14M9 17.5H19M5 21H12M16 14H21', '#000', 0.8, 0.45) + `<ellipse cx="24" cy="17.25" rx="4.2" ry="7.25" fill="#e8cf9c" stroke="${OL}" stroke-width="1.1"/><ellipse cx="24" cy="17.25" rx="2.6" ry="4.6" fill="none" stroke="#b5844a" stroke-width=".8"/><ellipse cx="24" cy="17.25" rx="1.1" ry="2" fill="none" stroke="#b5844a" stroke-width=".8"/>` + C('M11 10L12.5 6.5L15 7L14 10Z') + L('M7 11.5H20', '#fff', 0.8, 0.35),
  plank: C('M3 13.5L7 9H29L25 13.5Z') + C('M3 13.5H25V18H3Z') + C('M25 13.5L29 9V13.5L25 18Z', '#00000044') + C('M3 21L7 16.5H29L25 21Z') + C('M3 21H25V25.5H3Z') + C('M25 21L29 16.5V21L25 25.5Z', '#00000044') + L('M5 15.5H12M15 16.5H22M6 23H14M17 23.5H23', '#000', 0.6, 0.4) + L('M8 10.5H26', '#fff', 0.7, 0.5),
  fiber: T('M9 29C9.5 21 7 13 3.5 6M13 29C13 20 12.5 12 13.5 3.5M17 29C17.5 21 19 13 22 5.5M21 29C21.5 22 24.5 16 28.5 10', 'currentColor', 1.6) + C('M7 17.5H24V21H7Z', '#b8925a') + L('M7.5 19.2H23.5', '#000', 0.6, 0.4) + F('M3.5 6L2 3.5L5 4.5Z', 'currentColor') + F('M13.5 3.5L13 1L15 2.5Z', 'currentColor') + F('M22 5.5L22.5 2.8L24 4.8Z', 'currentColor'),
  cloth: C('M4 8H21C25 8 27.5 11.5 27.5 16S25 24 21 24H4Z') + F('M4 8H21C25 8 27.5 11.5 27.5 16S25 24 21 24H4Z', '#00000022') + `<ellipse cx="21" cy="16" rx="5" ry="8" fill="currentColor" stroke="${OL}" stroke-width="1.1"/><ellipse cx="21" cy="16" rx="5" ry="8" fill="url(#gS)"/><path d="M21 12C23 12 23.6 14.5 23.4 16.4C23.2 18.6 21.6 19.6 20.2 19.2" fill="none" stroke="#000" stroke-opacity=".35" stroke-width=".8"/>` + C('M4 24H16L13 29.5H4Z') + L('M5 11H17M5 20.5H17', '#fff', 0.8, 0.45) + L('M9 8V24', '#000', 0.6, 0.25),
  leather: C('M6 4L10.5 6.5L16 4.5L21.5 6.5L26 4L25 10.5L28 16L25 21.5L26 28L21.5 26L16 28L10.5 26L6 28L7 21.5L4 16L7 10.5Z') + `<path d="M8.6 7.5L12 9L16 7.6L20 9L23.4 7.5L22.6 11.5L25 16L22.6 20.5L23.4 25L20 23.4L16 25L12 23.4L8.6 25L9.4 20.5L7 16L9.4 11.5Z" fill="none" stroke="#f0dcb4" stroke-width=".8" stroke-dasharray="1.4 1.1" opacity=".85"/>`,
  hide: C('M6 4.5L10.5 7L16 4L21.5 7L26 4.5L25 11L28.5 16L25.5 21.5L27 28L21.5 25.5L16 28.5L10.5 25.5L5 28L6.5 21.5L3.5 16L7 11Z') + L('M9 11L10.5 12.5M13 9L14 11M19 9.5L18 11.5M22 12L23 10.5M10 19L11.5 20M20 19.5L21.5 18.5M15 22L16.5 23M17 14L18.5 15', '#000', 1.1, 0.4) + L('M8 8.5L12 9.5', '#fff', 0.9, 0.35),
  herb: L('M16 30V14', '#3d6b2c', 1.6, 1) + C('M16 20C10 20.5 5.5 17 5 11.5C10.5 11 15 14.5 16 20Z', '#5b9a42') + C('M16 17C22 17.5 26.5 14 27 8.5C21.5 8 17 11.5 16 17Z', '#5b9a42') + L('M15.5 19.5L8 13M16.5 16.5L24 10.5', '#1f3d15', 0.7, 0.6) + O(16, 9.5, 3.4) + O(12, 6, 2) + O(20, 5, 2.2) + `<circle cx="15" cy="8.4" r="1" fill="#fff" opacity=".7"/>`,
  seed: C('M7.5 12C7.5 8 10.5 7 16 7S24.5 8 24.5 12L26 25C26 28 21.5 29.5 16 29.5S6 28 6 25Z', '#b8925a') + L('M9 13C9 18 9 22 8.5 26', '#fff', 0.9, 0.35) + C('M9.5 7.5L16 9.5L22.5 7.5L21 10.5H11Z', '#7a5232') + T('M10 10.5C13 12 19 12 22 10.5', '#5b3822', 1) + `<ellipse cx="16" cy="19" rx="3.3" ry="4.6" fill="currentColor" stroke="${OL}" stroke-width="1.1"/><ellipse cx="16" cy="19" rx="3.3" ry="4.6" fill="url(#gS)"/>` + L('M16 15.5V22.5', '#000', 0.6, 0.3) + L('M16 4C14 3 12 4 11.5 6', '#5b9a42', 1.4, 1),
  crop: O(16, 17.5, 10) + `<ellipse cx="11.5" cy="13" rx="2.6" ry="1.8" transform="rotate(-35 11.5 13)" fill="#fff" opacity=".55"/>` + C('M16 8.5L13.5 5.5L16 6.5L17.5 3.5L18.5 6.8L21.5 6L19 8.8Z', '#4f8f3a'),
  potato: C('M6 13C7.5 7.5 14 5.5 20 7S28.5 13 27.5 19C26.5 25 20 28 13.5 27S4.5 18.5 6 13Z') + `<circle cx="12" cy="13" r=".9" fill="#6b4a2a"/><circle cx="19" cy="11.5" r=".9" fill="#6b4a2a"/><circle cx="21" cy="20" r=".9" fill="#6b4a2a"/><circle cx="13" cy="21" r=".9" fill="#6b4a2a"/>` + L('M9 11C10.5 9 12.5 8 15 7.8', '#fff', 1, 0.5),
  wheat: T('M16 30V8M11 30C12 24 13 20 16 16M21 30C20 24 19 20 16 16', '#b8913a', 1.1) + [5, 9, 13, 17].map(y => C(`M16 ${y}C13 ${y - 1} 12 ${y + 2} 13 ${y + 4}C14.5 ${y + 3.5} 16 ${y + 2} 16 ${y}Z`) + C(`M16 ${y}C19 ${y - 1} 20 ${y + 2} 19 ${y + 4}C17.5 ${y + 3.5} 16 ${y + 2} 16 ${y}Z`)).join('') + C('M16 1.5C14.5 2.5 14.5 5 16 6C17.5 5 17.5 2.5 16 1.5Z'),
  cabbage: O(16, 17, 11) + C('M8 13C10 8 14 7 16 9C18 7 22 8 24 13C21 11.5 18 12 16 14.5C14 12 11 11.5 8 13Z', '#00000022') + L('M16 14V27M16 18C13 18 10 20 8 23M16 18C19 18 22 20 24 23M16 22.5C14 22.5 12 24 11 26M16 22.5C18 22.5 20 24 21 26', '#e8f5d0', 0.9, 0.6) + L('M9 10C11 8 13 7 15 7', '#fff', 1, 0.6),
  pumpkin: `<g>${C('M9 11C3 11 2.5 25 9 26C11.5 26.5 12.5 25 13 24C12 20 12 15 13 12C12.2 11.3 11 11 9 11Z')}${C('M23 11C29 11 29.5 25 23 26C20.5 26.5 19.5 25 19 24C20 20 20 15 19 12C19.8 11.3 21 11 23 11Z')}${C('M16 10.5C11 10.5 10.5 26.5 16 26.5S21 10.5 16 10.5Z')}</g>` + C('M15 10.5L14.5 5.5L17.5 4.5L17 10.5Z', '#4f6b2a') + L('M8 14C7 17 7 20 8 22', '#fff', 1, 0.45),
  chili: C('M10 8C14 7.5 15.5 10 15.5 13C15.5 19 19 25 27 28.5C18 30 9.5 24.5 8.5 16C8 12 8 9 10 8Z') + L('M10.5 11C10.5 16 12.5 21 17 25', '#fff', 1, 0.5) + C('M8.5 8.5C9 6 11 5.5 13 6L15.5 8.5C13 9.5 10.5 9.5 8.5 8.5Z', '#4f8f3a') + T('M12 6C12 4 13 2.5 15 2', '#4f8f3a', 1.2),
  apple: C('M16 9C12 6.5 5.5 7 5 14C4.5 21 9 28.5 13 28.5C14.5 28.5 15 27.5 16 27.5S17.5 28.5 19 28.5C23 28.5 27.5 21 27 14C26.5 7 20 6.5 16 9Z') + `<ellipse cx="10.5" cy="13" rx="2.2" ry="3.2" transform="rotate(25 10.5 13)" fill="#fff" opacity=".55"/>` + T('M16 9C16 6.5 16.5 4.5 18 3', '#5b3822', 1.2) + C('M18 5.5C20 3 23.5 3 25 4.5C23 6.5 20 7 18 5.5Z', '#4f8f3a') + spark(23, 11, 0.6),
  dragonfruit: C('M16 4C22.5 4 27 10.5 27 17.5S22 29 16 29S5 24.5 5 17.5S9.5 4 16 4Z') + C('M16 4L13 1.5L15.5 6.5ZM9 8L5 6.5L9.5 11ZM23 8L27 6.5L22.5 11ZM6 17L2 17.5L6.2 20ZM26 17L30 17.5L25.8 20ZM10 25L7 28.5L12 26.5ZM22 25L25 28.5L20 26.5Z', '#7fbf4a') + L('M10 11C9 13 8.5 15 8.5 17', '#fff', 1, 0.5),
  meat: C('M4 15C4 8.5 10.5 4.5 17 5.5C23.5 6.5 27 11.5 24.5 17C22 22.5 14 24.5 9 22.5C6 21.3 4 18.5 4 15Z') + `<ellipse cx="13" cy="13.5" rx="4.5" ry="3" transform="rotate(-15 13 13.5)" fill="#f3c9b8" stroke="#00000033" stroke-width=".8"/>` + L('M8 9C10 7 13 6.3 16 6.4', '#fff', 1, 0.5) + T('M21 19L27 25.5', '#efe6d6', 2.6) + O(27.4, 24.3, 1.7, '#efe6d6') + O(26, 27.2, 1.7, '#efe6d6'),
  feather: C('M5 27C5.5 17 11 8 25.5 2.5C24.5 13 18 22 7.5 26.5Z') + L('M4 28.5L20.5 8', OL, 1.6, 1) + L('M4.5 28L20.5 8', '#f5efe5', 0.8, 1) + L('M10 21L7.5 20M12.5 18L9.5 16.5M15 15L12.5 13M17.5 12L15.5 10M12 20.5L15 21.5M14.5 17.5L18 18M17 14.5L20.5 14.5M19.5 11L22.5 10.5', '#000', 0.6, 0.35),
  string: C('M8 5H24V8.5H8ZM8 23.5H24V27H8Z', WD) + C('M10.5 8.5H21.5V23.5H10.5Z') + L('M10.5 10.5H21.5M10.5 12.5H21.5M10.5 14.5H21.5M10.5 16.5H21.5M10.5 18.5H21.5M10.5 20.5H21.5', '#000', 0.5, 0.3) + L('M12 9.5V22.5', '#fff', 0.9, 0.5) + `<path d="M21.5 18C26 19 28 23 26.5 29" fill="none" stroke="currentColor" stroke-width="1.2"/>`,
  bottle: `<path d="M12.5 4.5H19.5V10.5C24 12.5 26 16 26 20C26 25.5 21.5 29.5 16 29.5S6 25.5 6 20C6 16 8 12.5 12.5 10.5Z" fill="#cfe8f033" stroke="${OL}" stroke-width="1.1"/><path d="M12.5 4.5H19.5V10.5C24 12.5 26 16 26 20C26 25.5 21.5 29.5 16 29.5S6 25.5 6 20C6 16 8 12.5 12.5 10.5Z" fill="none" stroke="#dff4ff" stroke-width=".7" stroke-opacity=".7"/>` + L('M9.5 17C9 19 9 22 10.5 24.5', '#fff', 1.2, 0.7) + C('M12 1.5H20V5H12Z', '#a8743f'),
  potion: `<path d="M12.5 4.5H19.5V10.5C24 12.5 26 16 26 20C26 25.5 21.5 29.5 16 29.5S6 25.5 6 20C6 16 8 12.5 12.5 10.5Z" fill="#cfe8f02a" stroke="${OL}" stroke-width="1.1"/>` + `<path d="M6.4 18H25.6C25.9 18.6 26 19.3 26 20C26 25.5 21.5 29.5 16 29.5S6 25.5 6 20C6 19.3 6.1 18.6 6.4 18Z" fill="currentColor"/><path d="M6.4 18H25.6C25.9 18.6 26 19.3 26 20C26 25.5 21.5 29.5 16 29.5S6 25.5 6 20C6 19.3 6.1 18.6 6.4 18Z" fill="url(#gS)"/>` + L('M6.6 18H25.4', '#fff', 0.8, 0.6) + `<circle cx="13" cy="23" r="1.2" fill="#fff" opacity=".55"/><circle cx="18.5" cy="21" r=".8" fill="#fff" opacity=".55"/><circle cx="17" cy="25.5" r=".6" fill="#fff" opacity=".5"/>` + L('M9.5 15C9 17 9 21 10.5 24.5', '#fff', 1.2, 0.6) + C('M12 1.5H20V5H12Z', '#a8743f') + spark(23, 9, 0.6),
  rod: T('M4 30L26 3', '#8a5a32', 1.6) + L('M5 28.5L25 4', '#fff', 0.5, 0.4) + F('M3.2 27.6L7.6 22.4L9.2 23.8L4.8 29Z', WRAP) + O(9.8, 21.5, 2.4) + L('M26 3C28.5 9 28.5 16 27 22', '#e8e2d8', 0.7, 0.9) + L('M27 22V25', '#e8e2d8', 0.7, 0.9) + C('M25.8 25H28.2L27 28Z', '#d0463a'),
  fish: C('M3 16C7 9.5 13 7.5 18.5 8.5C22.5 9.2 25 12 26.5 14L30 10.5V21.5L26.5 18C25 20 22.5 22.8 18.5 23.5C13 24.5 7 22.5 3 16Z') + F('M3 16C7 22.5 13 24.5 18.5 23.5C22.5 22.8 25 20 26.5 18', 'none') + `<path d="M5 16.8C9 21 14 22.6 18.5 22C22 21.5 24.5 19.5 26 17.6" fill="#ffffff22"/>` + C('M13 9C14.5 6 17.5 5 20 5.5L18.5 8.8Z') + `<circle cx="8.6" cy="14.4" r="1.5" fill="#fff"/><circle cx="8.9" cy="14.4" r=".8" fill="${OL}"/>` + L('M12.5 12.5C11.5 14.5 11.5 17.5 12.5 19.5', '#000', 0.8, 0.35) + L('M15.5 14L17.5 15.5M15.5 17L17.5 18.5M19 13.5L21 15M19 16.5L21 18', '#fff', 0.6, 0.4),
  pearl: `<path d="M3 21C3 14 9 11 16 11S29 14 29 21C26 26 6 26 3 21Z" fill="#8a7a6a" stroke="${OL}" stroke-width="1.1"/><path d="M5 20C8 15 24 15 27 20" fill="none" stroke="#c9b8a6" stroke-width="1"/>` + O(16, 18.5, 5.2) + `<circle cx="14" cy="16.6" r="1.6" fill="#fff" opacity=".85"/>` + spark(23.5, 9.5, 0.7),
  resin: C('M16 3C12 9 8 13.5 8 19C8 24 11.5 28 16 28S24 24 24 19C24 13.5 20 9 16 3Z') + `<path d="M12 18C12 21.5 13.5 24 16 25" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.4" stroke-linecap="round"/>` + O(20, 21, 1.2, '#00000033'),
  salt: C('M3 27L9 15L13 19L17 9L22 17L25 13L29 27Z', '#f2eee8') + `<path d="M9 15L11 27M17 9L15.5 27M22 17L21 27" stroke="#c9c0b4" stroke-width=".8"/>` + spark(17.5, 12.5, 0.6) + spark(10, 19, 0.4),
  mushroom: C('M12.5 18H19.5L20.5 28.5H11.5Z', '#efe6d6') + C('M3 18C3 9.5 9 4.5 16 4.5S29 9.5 29 18C24 19.5 8 19.5 3 18Z') + `<circle cx="10" cy="11" r="1.8" fill="#fff" opacity=".85"/><circle cx="18" cy="8.5" r="1.4" fill="#fff" opacity=".85"/><circle cx="22.5" cy="13" r="1.6" fill="#fff" opacity=".85"/><circle cx="14.5" cy="14" r="1.1" fill="#fff" opacity=".85"/>`,
  honey: C('M7 12H25V24C25 27 22 29 16 29S7 27 7 24Z', '#e9e4da55') + `<path d="M7.4 15H24.6V24C24.6 26.8 21.6 28.6 16 28.6S7.4 26.8 7.4 24Z" fill="currentColor"/><path d="M7.4 15H24.6V24C24.6 26.8 21.6 28.6 16 28.6S7.4 26.8 7.4 24Z" fill="url(#gS)"/>` + C('M6 8H26V12.5H6Z', '#c98d5a') + L('M8 10.2H24', '#000', 0.6, 0.3) + `<path d="M12 15V18.5C12 19.5 13.5 19.5 13.5 18.5V15M18 15V20C18 21 19.5 21 19.5 20V15" fill="currentColor" stroke="${OL}" stroke-width=".6"/>` + L('M10 18V25', '#fff', 1, 0.5),
  nest: C('M2.5 17C3 25 9 28.5 16 28.5S29 25 29.5 17C24 19.5 8 19.5 2.5 17Z', '#8a6a3a') + L('M4 19L12 24M9 18.5L18 26M15 19L24 25.5M21 18.5L28 22M4 22L10 18.5M12 26L22 18.5M20 27L28 19', '#3d2a14', 0.8, 0.6) + `<ellipse cx="11.5" cy="15.5" rx="3.2" ry="3.8" fill="#eef0f2" stroke="${OL}" stroke-width="1"/><ellipse cx="17.5" cy="14.5" rx="3.2" ry="3.8" fill="#d8e8f0" stroke="${OL}" stroke-width="1"/><ellipse cx="22" cy="16.2" rx="2.8" ry="3.3" fill="#eef0f2" stroke="${OL}" stroke-width="1"/>` + `<circle cx="16.4" cy="13" r=".9" fill="#fff"/>`,
  fang: C('M9 4C14 4 20 6 22.5 11C25 16 24.5 23 20 29C20 22 17.5 16 13 12.5C10.5 10.5 8.5 7.5 9 4Z') + L('M12 6.5C16 7.5 19.5 10 21 13.5', '#fff', 1, 0.6) + C('M7 3H12V7H7Z', '#8a6a4a'),
  crystal: C('M9 26L7 13L12 5L16 12L15 26Z') + C('M15 26L16 9L20.5 2.5L24 9L21 26Z') + C('M21 26L22.5 15L26 12L28 17L25.5 26Z') + F('M5 26H28V29H5Z', '#c9d6e0') + L('M18.5 5L18 23M10.5 9L10.5 23', '#fff', 0.8, 0.6) + spark(25.5, 5.5, 0.6),
  core: `<circle cx="16" cy="16" r="12.5" fill="currentColor" opacity=".25"/>` + O(16, 16, 9.5, '#2a1410') + `<path d="M10 14C12 10 15 12 16 9C18 13 21 11 22.5 15C21 19 18 18 16 22.5C14 18.5 11.5 19.5 10 14Z" fill="url(#gF)"/>` + L('M8.5 12C9.5 9.5 11.5 8 13.5 7.4', '#fff', 1, 0.5) + spark(25, 7, 0.6),
  fishplate: `<ellipse cx="16" cy="22" rx="14.5" ry="6" fill="#e9e1d4" stroke="${OL}" stroke-width="1.1"/><ellipse cx="16" cy="21" rx="10.5" ry="4" fill="#d4c8b5"/>` + C('M4 18C7 13.5 11 12 16 12.6C19.5 13 21.5 15 23 16.4L27.5 13V23L23 20C21.5 21.5 19.5 23 16 23.4C11 24 7 22.5 4 18Z') + L('M10 16L12 20M14 15L16 20.5M18 15.5L19.5 20', '#000', 0.9, 0.35) + `<circle cx="7.6" cy="17" r="1" fill="#fff"/>` + L('M12 8C11 6.5 13 5.5 12 4M18 8C17 6.5 19 5.5 18 4', '#e8e2d8', 1, 0.6),
  // 食物
  steak: `<ellipse cx="16" cy="22" rx="14" ry="6" fill="#e9e1d4" stroke="${OL}" stroke-width="1.1"/><ellipse cx="16" cy="21" rx="10" ry="4" fill="#d4c8b5"/>` + C('M7 18.5C6 13.5 11 10 17 10.5S26.5 14.5 25.5 18.5C24.5 22 9 23 7 18.5Z') + L('M11 14.5L13 17M15 13L17 16M19 13L21 16', '#000', 0.9, 0.35) + `<ellipse cx="11" cy="13.6" rx="2" ry="1" fill="#f5e0c8" opacity=".85"/>` + L('M12 7C11 5.5 13 4.5 12 3M17 7C16 5.5 18 4.5 17 3', '#e8e2d8', 1, 0.6),
  bread: C('M3.5 20C3.5 12.5 9 8 16 8S28.5 12.5 28.5 20C28.5 23 26 25 23 25H9C6 25 3.5 23 3.5 20Z') + F('M3.5 20C3.5 12.5 9 8 16 8S28.5 12.5 28.5 20C28.5 23 26 25 23 25H9C6 25 3.5 23 3.5 20Z', '#ffffff10') + L('M9 13L11 16.5M14.5 11L16 15M20 11.5L21 15.5', '#f8e6b8', 1.4, 0.9) + L('M6 16C7 13 9 11 11.5 10', '#fff', 1, 0.45),
  bowl: C('M3 15H29C29 22.5 23.5 28 16 28S3 22.5 3 15Z', '#c98d5a') + `<ellipse cx="16" cy="15" rx="13" ry="3.6" fill="currentColor" stroke="${OL}" stroke-width="1.1"/><ellipse cx="16" cy="15" rx="13" ry="3.6" fill="url(#gS)"/>` + `<circle cx="11.5" cy="14.5" r="1.5" fill="#f3c25a"/><circle cx="18" cy="15.5" r="1.4" fill="#7fbf4a"/><circle cx="21.5" cy="14" r="1.2" fill="#b5553a"/>` + L('M6 19C7 22.5 10 25 13 26', '#fff', 1, 0.4) + L('M11 10C9.5 8 12.5 7 11 4.5M16 10C14.5 8 17.5 7 16 4.5M21 10C19.5 8 22.5 7 21 4.5', '#e8e2d8', 1.1, 0.7),
  pie: C('M3 18L6 26H26L29 18Z', '#c98d5a') + `<ellipse cx="16" cy="18" rx="13" ry="4.5" fill="#e3b26a" stroke="${OL}" stroke-width="1.1"/><ellipse cx="16" cy="18" rx="9.5" ry="3" fill="currentColor"/>` + L('M8.5 17L23.5 19M10.5 20L22 16M16 15V21', '#f3d79a', 1.3, 1) + L('M5 22L7 25.5', '#fff', 0.9, 0.4),
  skewer: T('M3 29L29 3', '#c9a46a', 1.2) + [9, 15, 21].map((c, i) => `<g transform="rotate(-45 ${c} ${32 - c})">${C(`M${c - 3.5} ${32 - c - 3}H${c + 3.5}V${32 - c + 3}H${c - 3.5}Z`, i === 1 ? '#7fbf4a' : 'currentColor')}</g>`).join('') + L('M5 27L3 29', '#c9a46a', 1, 1),
  feast: `<ellipse cx="16" cy="25" rx="14.5" ry="4.5" fill="#d9a441" stroke="${OL}" stroke-width="1.1"/>` + C('M4 24C4 15 9 9 16 9S28 15 28 24Z', '#c9ccd2') + L('M7 20C8 15 11 12 15 11', '#fff', 1.2, 0.7) + C('M14 9C14 6.5 18 6.5 18 9Z', GD) + C('M24 24C27 19 30 20 30 23', 'currentColor'),
  // 技能
  heart: C('M16 28C8 21.5 3 16.5 3 10.8C3 6.8 6 3.8 9.8 3.8C12.4 3.8 14.6 5.2 16 7.4C17.4 5.2 19.6 3.8 22.2 3.8C26 3.8 29 6.8 29 10.8C29 16.5 24 21.5 16 28Z') + `<ellipse cx="9.5" cy="9.5" rx="2.6" ry="1.8" transform="rotate(-35 9.5 9.5)" fill="#fff" opacity=".6"/>`,
  drop: C('M16 2.5C12.5 8.5 6.5 13.5 6.5 19.5A9.5 9.5 0 0025.5 19.5C25.5 13.5 19.5 8.5 16 2.5Z') + L('M11 19.5A5 5 0 0016 24.5', '#fff', 1.4, 0.65),
  wing: C('M3 26C5 14 13 6 29 3.5C26.5 7.5 23 9 20 10C23 10.5 25.5 10 27.5 9C25 13 21.5 15.5 17.5 16C20 17 22 17 24 16.5C20 21.5 13 25 3 26Z') + L('M5 24C10 17 15 13 22 9', '#fff', 0.9, 0.5),
  target: O(16, 16, 13, '#e9e1d4') + O(16, 16, 9.5) + O(16, 16, 6, '#e9e1d4') + O(16, 16, 2.8) + T('M16 16L28 4', '#7a5232', 1.2) + F('M28 4L26.5 1.5L30.5 1.5L30.5 5.5Z', '#d0463a'),
  sprout: C('M3 26H29V30H3Z', '#7a5232') + L('M16 26V13', '#3d6b2c', 2, 1) + C('M16 16C9.5 16.5 5 12.5 4.5 6.5C11 6 15.5 10 16 16Z') + C('M16 13C16 7 20 3 27 2.5C27.5 8.5 23 13 16 13Z') + L('M15.5 15.5L8 9M16.5 12.5L24.5 5', '#1f3d15', 0.7, 0.6),
  star: C('M16 2L19.8 10.6L29 11.4L22 17.6L24.2 26.8L16 22L7.8 26.8L10 17.6L3 11.4L12.2 10.6Z') + L('M12.5 11.5L16 4', '#fff', 1, 0.6) + spark(26, 4, 0.6),
};
})();

const COL = {
  铜: '#d0843f', 铁: '#a7b0ba', 秘银: '#7fd6ee', 精金: '#c58cff', 银: '#dfe6ee', 金: '#f2c14e',
  橡木: '#a8743f', 枫木: '#c8553a', 紫杉木: '#8a4b3a', 白蜡木: '#e0cfa8',
  石英: '#ece6f7', 紫水晶: '#a46be0', 蓝宝石: '#3f7fe0', 红宝石: '#e03f52',
  粗: '#a06e42', 厚: '#7a4a2a', 雪狼: '#e4ebf2', 火蜥: '#e0562a',
  亚麻: '#d9cba0', 棉: '#f2efe6', 棉花: '#f2efe6', 月光: '#b9c9ff', 月光棉: '#b9c9ff', 火绒: '#ff8a3d', 火绒草: '#ff8a3d',
  宁神草: '#7fbf6a', 银叶草: '#c8d4cc', 血棘草: '#c0392b', 霜叶草: '#8fd0e6', 火焰花: '#ff7a2e', 墓地苔: '#6b8a5a', 风暴草: '#6aa8ff',
  土豆: '#c9a26b', 小麦: '#e8c35a', 卷心菜: '#9ccf6a', 番茄: '#e0503a', 南瓜: '#e88a2a', 辣椒: '#d6302a', 金苹果: '#f2c14e', 龙果: '#e04a9a',
};
const SKILLICON = { hp: ['heart', '#e0524a'], mp: ['drop', '#4f8fd9'], def: ['shield', '#a7b0ba'], spd: ['wing', '#e8d27a'], acc: ['target', '#e8873a'],
  mel: ['sword', '#c8ccd2'], rng: ['bow', '#b07a44'], mag: ['staff', '#b58cff'], mine: ['pick', '#a7b0ba'], gath: ['knife', '#9cc46a'], wood: ['axe', '#b0773f'], fish: ['rod', '#5aa0d8'], farm: ['sprout', '#7fbf6a'],
  ref: ['furnace', '#9a7a6a'], smith: ['hammer', '#a7b0ba'], sew: ['needle', '#dfe6ee'], craft: ['chisel', '#c9a24a'], cook: ['pot', '#8a8f96'], enh: ['star', '#f2c14e'] };
const TOOLG = { 镐: 'pick', 采集刀: 'knife', 斧头: 'axe', 鱼竿: 'rod', 锄头: 'hoe', 熔炉: 'furnace', 锻锤: 'hammer', 针: 'needle', 刻刀: 'chisel', 厨锅: 'pot' };
const SLOTG = { head: 'helm', body: 'chest', legs: 'legs', hands: 'gloves', feet: 'boots', neck: 'neck', ring: 'ring' };
const POTC = { 生命: '#e0403a', 魔力: '#3f7fe0', 力量: '#e8873a', 精准: '#7fbf6a', 工匠: '#a8743f', 坚韧: '#9aa3ad', 迅捷: '#f2d24e', 学者: '#b58cff' };

function prefixCol(n) {
  for (const k of ['紫杉木', '白蜡木', '紫水晶', '蓝宝石', '红宝石', '月光', '火绒', '雪狼', '火蜥', '秘银', '精金', '橡木', '枫木', '石英', '亚麻', '铜', '铁', '粗', '厚', '棉', '银', '金'])
    if (n.startsWith(k)) return COL[k];
  return '#c9a24a';
}
const ICONCACHE = {};
function iconOf(id) {
  if (ICONCACHE[id]) return ICONCACHE[id];
  const it = ITEMS[id] || {};
  let g = 'ore', c = '#c9a24a';
  if (it.k === 'eq') {
    c = prefixCol(id);
    if (it.uniq) { g = SLOTG[it.slot]; c = { 狼王獠牙: '#e8e2d0', 腐根之戒: '#6b8a3a', 霜心项链: '#8fd0e6', 炎魔之心: '#ff5a2a' }[id]; }
    else if (it.slot === 'weapon') {
      g = id.endsWith('大法杖') ? 'bigstaff' : id.endsWith('法杖') ? 'staff' : id.endsWith('魔杖') ? 'wand' : id.endsWith('匕首') ? 'dagger' : id.endsWith('长剑') ? 'sword' : id.endsWith('战斧') ? 'axe' : id.endsWith('弩') ? 'xbow' : 'bow';
    } else if (it.slot === 'off') { g = id.endsWith('盾') ? 'shield' : id.endsWith('箭袋') ? 'quiver' : 'tome'; }
    else g = SLOTG[it.slot];
    const byCls = { head: { hun: 'cap', mag: 'hood' }, body: { hun: 'vest', mag: 'robe' }, feet: { mag: 'shoes' } };
    if (!it.uniq && byCls[it.slot] && byCls[it.slot][it.cls]) g = byCls[it.slot][it.cls];
    if (['neck', 'ring'].includes(it.slot) && !it.uniq) c = { 狼牙护符: '#efe6d6', 蛛丝戒指: '#e4e8ee', 珍珠项链: '#f4eef8', 冰晶项链: '#8fd0e6', 黑珍珠戒指: '#3a3450', 熔核戒指: '#ff6a2e' }[id] || prefixCol(id);
    if (id === '狼牙护符') g = 'neck';
  } else if (it.k === 'tool') { g = TOOLG[it.tool]; c = prefixCol(id); }
  else if (it.k === 'seed') { g = 'seed'; c = COL[it.crop] || '#7fbf6a'; }
  else if (it.k === 'food') {
    if (/鱼|鳗|鲑|鳕|鲈|鳟/.test(id)) { g = /汤/.test(id) ? 'bowl' : /宴/.test(id) ? 'feast' : 'fishplate'; c = /汤/.test(id) ? '#d9c9a8' : /宴/.test(id) ? '#c8553a' : /熔岩/.test(id) ? '#a8402a' : /刺身/.test(id) ? '#f08a6a' : '#c9884a'; }
    else     if (/盛宴/.test(id)) { g = 'feast'; c = COL.龙果; }
    else if (/串/.test(id)) { g = 'skewer'; c = '#a8452a'; }
    else if (/派/.test(id)) { g = 'pie'; c = /苹果/.test(id) ? COL.金苹果 : COL.南瓜; }
    else if (/面包/.test(id)) { g = 'bread'; c = '#d9a450'; }
    else if (/汤|炖|面/.test(id)) { g = 'bowl'; c = /面/.test(id) ? '#d0503a' : '#a8643a'; }
    else if (/土豆/.test(id)) { g = 'potato'; c = '#b8803f'; }
    else { g = 'steak'; c = /炭烤/.test(id) ? '#7a3a22' : /上等/.test(id) ? '#c0452e' : '#a8502e'; }
  }
  else if (it.k === 'pot') { g = 'potion'; for (const k in POTC) if (id.includes(k)) c = POTC[k]; }
  else {
    if (id.endsWith('矿石')) { g = 'ore'; c = COL[id.replace('矿石', '')] || '#ccc'; }
    else if (id === '煤') g = 'coal';
    else if (id === '符文石') { g = 'rune'; c = '#7fd6ee'; }
    else if (id.endsWith('原石')) { g = 'rawgem'; c = COL[id.replace('原石', '')]; }
    else if (COL[id] && ['石英', '紫水晶', '蓝宝石', '红宝石'].includes(id)) { g = 'gem'; c = COL[id]; }
    else if (id.endsWith('锭')) { g = 'ingot'; c = COL[id.replace('锭', '')]; }
    else if (id.endsWith('板')) { g = 'plank'; c = COL[id.replace('板', '')]; }
    else if (['橡木', '枫木', '紫杉木', '白蜡木'].includes(id)) { g = 'log'; c = COL[id]; }
    else if (['亚麻', '棉花', '月光棉', '火绒草'].includes(id)) { g = 'fiber'; c = COL[id]; }
    else if (id.endsWith('布')) { g = 'cloth'; c = COL[id.replace('布', '')]; }
    else if (id.endsWith('皮革')) { g = 'leather'; c = prefixCol(id); }
    else if (id.endsWith('皮')) { g = 'hide'; c = prefixCol(id); }
    else if (id.includes('肉')) { g = 'meat'; c = id.startsWith('上等') ? '#d0463a' : '#b5553a'; }
    else if (id === '羽毛') { g = 'feather'; c = '#e9e4da'; }
    else if (it.fish) { g = 'fish'; c = { 小河鲫: '#9aa38a', 鳟鱼: '#b08a6a', 鲈鱼: '#6a8a6a', 银鳞鲑: '#c8d0da', 冰鳕: '#a8d8ee', 灯笼鱼: '#6a7aa8', 熔岩鳗: '#d0502a', 龙鳞鱼: '#3fbf9a' }[id]; }
    else if (id === '珍珠' || id === '黑珍珠') { g = 'pearl'; c = id === '珍珠' ? '#f4eef8' : '#3a3450'; }
    else if (id === '树脂') { g = 'resin'; c = '#e8a030'; }
    else if (id === '木炭') { g = 'coal'; }
    else if (id === '岩盐') { g = 'salt'; }
    else if (id === '蘑菇') { g = 'mushroom'; c = '#c8402a'; }
    else if (id === '野蜂蜜') { g = 'honey'; c = '#f2b02e'; }
    else if (id === '鸟巢') { g = 'nest'; c = '#8a6a3a'; }
    else if (id === '鱼油') { g = 'bottle'; }
    else if (id === '狼牙') { g = 'fang'; c = '#efe6d6'; }
    else if (id === '蛛丝') { g = 'string'; c = '#eef0f4'; }
    else if (id === '冰晶') { g = 'crystal'; c = '#9fdcf0'; }
    else if (id === '熔岩核心') { g = 'core'; c = '#ff6a2e'; }
    else if (id === '弓弦') { g = 'string'; c = '#e4d6b0'; }
    else if (id === '药瓶') g = 'bottle';
    else if ({ 小麦: 1, 土豆: 1, 卷心菜: 1, 南瓜: 1, 辣椒: 1, 金苹果: 1, 龙果: 1 }[id]) { g = { 小麦: 'wheat', 土豆: 'potato', 卷心菜: 'cabbage', 南瓜: 'pumpkin', 辣椒: 'chili', 金苹果: 'apple', 龙果: 'dragonfruit' }[id]; c = COL[id]; }
    else if (COL[id] && HERBS.some(h => h[0] === id)) { g = 'herb'; c = COL[id]; }
    else if (COL[id]) { g = 'crop'; c = COL[id]; }
  }
  return (ICONCACHE[id] = `<svg class="ic" viewBox="0 0 32 32" aria-hidden="true" style="color:${c}"><use href="#g-${g}"/></svg>`);
}
function skIcon(k) { const [g, c] = SKILLICON[k]; return `<svg class="ic" viewBox="0 0 32 32" aria-hidden="true" style="color:${c}"><use href="#g-${g}"/></svg>`; }
function iconDefs() {
  const grad = `<linearGradient id="gS" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".42" stop-color="#fff" stop-opacity="0"/><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".42"/></linearGradient>
  <linearGradient id="gW" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b07a44"/><stop offset=".5" stop-color="#8a5a32"/><stop offset="1" stop-color="#5e3a1e"/></linearGradient>
  <linearGradient id="gG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0b0"/><stop offset=".45" stop-color="#e0aa40"/><stop offset="1" stop-color="#8a5a1a"/></linearGradient>
  <radialGradient id="gF" cx=".5" cy=".9" r=".9"><stop offset="0" stop-color="#fff3a0"/><stop offset=".45" stop-color="#ff9a2e"/><stop offset="1" stop-color="#d0301a"/></radialGradient>`;
  return `<svg width="1" height="1" style="position:absolute;left:-9px;top:-9px;overflow:hidden" aria-hidden="true"><defs>${grad}${Object.entries(GLYPHS).map(([k, v]) => `<symbol id="g-${k}" viewBox="0 0 32 32">${v}</symbol>`).join('')}</defs></svg>`;
}
