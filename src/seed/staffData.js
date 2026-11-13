// Org chart + Governing Council, from the official VTPC_Organization_Chart document.
// `name` / `role` are English; `nameKn` / `roleKn` are the Kannada equivalents.

const VTPC_EN = "Visvesvaraya Trade Promotion Centre";
const VTPC_KN = "ವಿಶ್ವೇಶ್ವರಯ್ಯ ವ್ಯಾಪಾರ ಉತ್ತೇಜನ ಕೇಂದ್ರ";

const orgChart = [
  {
    name: "Chairman",
    nameKn: "ಅಧ್ಯಕ್ಷರು",
    role: "Commissioner for Industrial Development\nand Director of Industries & Commerce",
    roleKn: "ಆಯುಕ್ತರು, ಕೈಗಾರಿಕಾಭಿವೃದ್ಧಿ ಹಾಗೂ\nನಿರ್ದೇಶಕರು, ಕೈಗಾರಿಕೆ ಮತ್ತು ವಾಣಿಜ್ಯ ಇಲಾಖೆ",
  },
  { name: "Director (Exports)", nameKn: "ನಿರ್ದೇಶಕರು (ರಫ್ತು)" },
  { name: "Joint Director", nameKn: "ಜಂಟಿ ನಿರ್ದೇಶಕರು" },
  { name: "Deputy Director", nameKn: "ಉಪ ನಿರ್ದೇಶಕರು" },
  { name: "Assistant Director", nameKn: "ಸಹಾಯಕ ನಿರ್ದೇಶಕರು" },
].map((row, index) => ({
  role: VTPC_EN,
  roleKn: VTPC_KN,
  ...row,
  group: "org-chart",
  order: index + 1,
}));

const governingCouncil = [
  ["Commissioner for Industrial Development and Director of Industries & Commerce", "ಆಯುಕ್ತರು ಕೈಗಾರಿಕಾಭಿವೃದ್ಧಿ ಹಾಗೂ ನಿರ್ದೇಶಕರು, ಕೈಗಾರಿಕೆ ಮತ್ತು ವಾಣಿಜ್ಯ ಇಲಾಖೆ", "Chairman", "ಅಧ್ಯಕ್ಷರು"],
  ["Commissioner Customs - City Commissionerate, Bengaluru", "ಸೀಮಾ ಸುಂಕ ಆಯುಕ್ತರು - ನಗರ ಆಯುಕ್ತಾಲಯ, ಬೆಂಗಳೂರು"],
  ["Additional Director General of Foreign Trade, Bengaluru", "ಅಪರ ಮಹಾನಿರ್ದೇಶಕರು, ವಿದೇಶಿ ವ್ಯಾಪಾರ ಮಹಾನಿರ್ದೇಶನಾಲಯ (DGFT) ಬೆಂಗಳೂರು"],
  ["Deputy Secretary to Government (Budget & Resource), Finance Department, Bengaluru", "ಸರ್ಕಾರದ ಉಪ ಕಾರ್ಯದರ್ಶಿಗಳು (ಬಜೆಟ್ ಮತ್ತು ಸಂಪನ್ಮೂಲ), ಆರ್ಥಿಕ ಇಲಾಖೆ, ಬೆಂಗಳೂರು"],
  ["Director (Technical Cell), Dept. of Commerce & Industries, Govt. of Karnataka", "ನಿರ್ದೇಶಕರು (ತಾಂತ್ರಿಕ ಕೋಶ), ವಾಣಿಜ್ಯ ಮತ್ತು ಕೈಗಾರಿಕೆ ಇಲಾಖೆ, ಬೆಂಗಳೂರು"],
  ["Additional Commissioner for Commercial Taxes, Bengaluru", "ಅಪರ ಆಯುಕ್ತರು, ವಾಣಿಜ್ಯ ತೆರಿಗೆ ಇಲಾಖೆ, ಬೆಂಗಳೂರು"],
  ["Managing Director, KTPO, Bengaluru", "ವ್ಯವಸ್ಥಾಪಕ ನಿರ್ದೇಶಕರು, ಕರ್ನಾಟಕ ವ್ಯಾಪಾರ ಉತ್ತೇಜನಾ ಸಂಸ್ಥೆ (KTPO), ಬೆಂಗಳೂರು"],
  ["Joint Development Commissioner, Cochin Special Economic Zone (CSEZ), Bengaluru", "ಜಂಟಿ ಅಭಿವೃದ್ಧಿ ಆಯುಕ್ತರು, ಕೊಚ್ಚಿನ್ ವಿಶೇಷ ಆರ್ಥಿಕ ವಲಯ (CSEZ), ಬೆಂಗಳೂರು"],
  ["Regional Head and Deputy General Manager, Exim Bank, Bengaluru", "ಪ್ರಾದೇಶಿಕ ಮುಖ್ಯಸ್ಥರು ಹಾಗೂ ಉಪ ಮಹಾಪ್ರಬಂಧಕರು, ಎಕ್ಸಿಮ್ ಬ್ಯಾಂಕ್, ಬೆಂಗಳೂರು"],
  ["Deputy Director, FIEO, Bengaluru", "ಉಪ ನಿರ್ದೇಶಕರು, ಭಾರತೀಯ ರಫ್ತು ಸಂಸ್ಥೆಗಳ ಒಕ್ಕೂಟ (FIEO), ಬೆಂಗಳೂರು"],
  ["President, Federation of Karnataka Chambers of Commerce & Industry (FKCCI), Bengaluru", "ಅಧ್ಯಕ್ಷರು, ಕರ್ನಾಟಕ ವಾಣಿಜ್ಯ ಮತ್ತು ಕೈಗಾರಿಕಾ ಮಹಾಸಂಸ್ಥೆ (FKCCI), ಬೆಂಗಳೂರು"],
  ["President, Karnataka Small Scale Industries Association (KASSIA), Bengaluru", "ಅಧ್ಯಕ್ಷರು, ಕರ್ನಾಟಕ ಸಣ್ಣ ಕೈಗಾರಿಕೆಗಳ ಸಂಘ (KASSIA), ಬೆಂಗಳೂರು"],
  ["Director (Exports), Visvesvaraya Trade Promotion Centre (VTPC), Bengaluru", "ನಿರ್ದೇಶಕರು (ರಫ್ತು), ವಿಶ್ವೇಶ್ವರಯ್ಯ ವ್ಯಾಪಾರ ಉತ್ತೇಜನ ಕೇಂದ್ರ (VTPC), ಬೆಂಗಳೂರು", "Member Secretary", "ಸದಸ್ಯ ಕಾರ್ಯದರ್ಶಿ"],
].map(([name, nameKn, role = "Member", roleKn = "ಸದಸ್ಯರು"], index) => ({
  name,
  nameKn,
  role,
  roleKn,
  group: "governing-council",
  order: index + 1,
}));

module.exports = { staff: [...orgChart, ...governingCouncil] };
