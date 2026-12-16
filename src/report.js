import { translate } from "./i18n.js";
import { RULES } from "./calc.js";
export const sources = [
  [
    "VID: solidarity tax and employer refund",
    "https://www.vid.gov.lv/lv/solidaritates-nodoklis",
  ],
  [
    "VID: tax-free allowance",
    "https://www.vid.gov.lv/lv/neapliekamais-minimums",
  ],
  [
    "VID: income tax and royalty regime",
    "https://www.vid.gov.lv/lv/iedzivotaju-ienakuma-nodokla-likmes",
  ],
  [
    "VID: social contributions",
    "https://www.vid.gov.lv/lv/valsts-socialas-apdrosinasanas-obligatas-iemaksas",
  ],
  [
    "VID: 2027 employer risk duty",
    "https://www.vid.gov.lv/lv/media/35634/download",
  ],
  [
    "VID: insurance tax exemption",
    "https://www.vid.gov.lv/lv/media/1912/download",
  ],
  [
    "Latvian public holidays law",
    "https://likumi.lv/ta/id/72608-par-svetku-atceres-un-atzimejamam-dienam",
  ],
  [
    "Labour Law, section 135: shorter days",
    "https://likumi.lv/ta/id/26019-darba-likums",
  ],
  [
    "VSAA: contribution ceiling through 2027",
    "https://www.vsaa.gov.lv/en/article/changes-services-ssia-2025",
  ],
];
export const money = (n, language = "en") =>
  new Intl.NumberFormat(language === "lv" ? "lv-LV" : "en-IE", {
    style: "currency",
    currency: "EUR",
  }).format(n);
const n = (v) => v.toFixed(2);
export function report(r, language = "en") {
  if (language === "lv") return latvianReport(r);
  return `SALARY / SHIFT | ${r.year} | EUR
Convert total employment cost into royalty payments

INPUTS
Monthly ${r.mode === "net" ? "NET" : "GROSS"}: ${n(r.salary)}
Vacation: ${r.vacation} workdays/year
Employer health insurance: ${n(r.insurance)}/year
Schedule: 5 days/week, 8 hours/day

EMPLOYEE PAY (monthly average)
GROSS salary: ${n(r.gross)}
Taxable insurance benefit: ${n(r.taxableInsurance)} per year / 12 = ${n(r.taxableInsurance / 12)}
Employee social contributions: (${n(r.gross)} + ${n(r.taxableInsurance / 12)}) x 10.50% = ${n(r.employeeSocial)}
Tax-free allowance: ${n(RULES[r.year].allowance)}
Income tax: max(0, ${n(r.gross)} + ${n(r.taxableInsurance / 12)} - ${n(r.employeeSocial)} - ${n(RULES[r.year].allowance)}) x 25.50% = ${n(r.incomeTax)}
NET cash salary: ${n(r.gross)} - ${n(r.employeeSocial)} - ${n(r.incomeTax)} = ${n(r.net)}

EMPLOYER COST
Employer social contributions: (${n(r.gross)} + ${n(r.taxableInsurance / 12)}) x 23.59% = ${n(r.employerSocial)}
Employer risk duty: 0.36/month
Insurance: ${n(r.insurance)} / 12 = ${n(r.insurance / 12)}/month
Annual employer solidarity-tax refund: ${n(r.solidarityRefund)} = max(0, annual taxable pay - 105300) x 9.09%
Total/month: ${n(r.gross)} + ${n(r.employerSocial)} + 0.36 + ${n(r.insurance / 12)} - ${n(r.solidarityRefund / 12)} = ${n(r.companyMonthly)}
Total/year: ${n(r.companyMonthly)} x 12 = ${n(r.companyAnnual)}

WORKING TIME
Weekdays in ${r.year}: ${r.calendar.weekdays}
Public holidays on weekdays: ${r.calendar.holidays.length} (${n(r.calendar.holidays.length / 12)} days/month on average)
Shortened pre-holiday days: ${r.calendar.shortened.length} hours/year
Vacation: ${r.vacation} x 8 = ${r.vacation * 8} hours/year
Hours/year: (${r.calendar.weekdays} - ${r.calendar.holidays.length} - ${r.vacation}) x 8 - ${r.calendar.shortened.length} = ${r.hours}
Hours/month on average: ${r.hours} / 12 = ${n(r.averageHours)}
Scheduled hours before time off: ${r.calendar.weekdays} x 8 = ${r.scheduledHours}
Normal monthly salary includes paid vacation, weekday public holidays and shortened hours. These costs are included once in the 12 monthly salary payments. Royalty invoices cover worked hours only; the hourly rate recovers the full annual company cost.

ROYALTY CONVERSION OF TOTAL EMPLOYMENT COST
Before tax/working hour: ${n(r.companyAnnual)} / ${r.hours} = ${n(r.hourlyGross)}
After tax/working hour: ${n(r.hourlyGross)} x 75% = ${n(r.hourlyNet)}
Average invoice before tax/month: (${n(r.companyAnnual)} / ${r.hours}) x ${r.hours} / 12 = ${n(r.royaltyGross)}
Tax/month: ${n(r.royaltyGross)} x 25% = ${n(r.royaltyTax)}
After tax/month: ${n(r.royaltyGross)} - ${n(r.royaltyTax)} = ${n(r.royaltyNet)}
Calculations use the unrounded hourly rate; displayed amounts are rounded to cents.
Monthly take-home difference: ${n(r.royaltyNet)} - ${n(r.net)} = ${n(r.difference)}
No personal health insurance purchase is deducted.

HOLIDAYS COUNTED
${r.calendar.holidays.map((h) => `${h.date}: ${h.name}`).join("\n")}
Shortened workdays: ${r.calendar.shortened.join(", ")}

ASSUMPTIONS
Latvian non-pensioner employee; submitted tax book; no dependants or additional allowances; steady salary for 12 months; no bonuses, sick leave or other income. Vacation pay is approximated by the same monthly salary. Vacation dates and optional transferred workdays are not modelled. Vacation days are deducted at eight hours each.
Insurance exemption is the smaller of EUR 750/year and 10% of annual gross salary, assuming a qualifying policy. Excess premiums are taxable benefits averaged over 12 months. Actual payroll timing and rounding can differ.
The 25% royalty regime applies to eligible authors not registered for economic activity through 31 December 2027. The work must qualify for a royalty contract. This is a budget comparison, not a determination of contract eligibility. Payroll NET uses monthly 25.5% withholding, before personal annual tax settlement. Annual personal adjustments (33% above EUR 105,300 and an additional 3% above EUR 200,000, where applicable, plus solidarity-tax credits) are not included. Company costs include the annual employer solidarity-tax refund spread over 12 months. Royalty results deduct only the requested 25% withholding.

SOURCES (checked 12 December 2026)
${sources.map(([label, url]) => `${label}: ${url}`).join("\n")}`;
}

function latvianReport(r) {
  const n = (value) => value.toFixed(2).replace(".", ",");
  return `SALARY / SHIFT | ${r.year} | EUR
Visu darba devēja izmaksu pārvēršana autoratlīdzības maksājumos

IEVADDATI
Mēneša ${r.mode === "net" ? "NETO" : "BRUTO"}: ${n(r.salary)}
Atvaļinājums: ${r.vacation} darba dienas gadā
Darba devēja veselības polise: ${n(r.insurance)} gadā
Darba laiks: 5 dienas nedēļā, 8 stundas dienā

DARBINIEKA ALGA (vidēji mēnesī)
BRUTO alga: ${n(r.gross)}
Ar nodokli apliekamā polises daļa: ${n(r.taxableInsurance)} gadā / 12 = ${n(r.taxableInsurance / 12)}
Darbinieka sociālās iemaksas: (${n(r.gross)} + ${n(r.taxableInsurance / 12)}) × 10,50% = ${n(r.employeeSocial)}
Neapliekamais minimums: ${n(RULES[r.year].allowance)}
IIN: max(0; ${n(r.gross)} + ${n(r.taxableInsurance / 12)} - ${n(r.employeeSocial)} - ${n(RULES[r.year].allowance)}) × 25,50% = ${n(r.incomeTax)}
NETO alga: ${n(r.gross)} - ${n(r.employeeSocial)} - ${n(r.incomeTax)} = ${n(r.net)}

DARBA DEVĒJA IZMAKSAS
Darba devēja sociālās iemaksas: (${n(r.gross)} + ${n(r.taxableInsurance / 12)}) × 23,59% = ${n(r.employerSocial)}
Uzņēmējdarbības riska nodeva: 0,36 mēnesī
Polise: ${n(r.insurance)} / 12 = ${n(r.insurance / 12)} mēnesī
Darba devējam atmaksājamais solidaritātes nodoklis gadā: max(0; gada apliekamā alga - 105300) × 9,09% = ${n(r.solidarityRefund)}
Kopā mēnesī: ${n(r.gross)} + ${n(r.employerSocial)} + 0,36 + ${n(r.insurance / 12)} - ${n(r.solidarityRefund / 12)} = ${n(r.companyMonthly)}
Kopā gadā: ${n(r.companyMonthly)} × 12 = ${n(r.companyAnnual)}

DARBA LAIKS
Darba dienas ${r.year}. gadā pirms svētku atskaitīšanas: ${r.calendar.weekdays}
Svētki darba dienās: ${r.calendar.holidays.length} (vidēji ${n(r.calendar.holidays.length / 12)} dienas mēnesī)
Pirmssvētku dienu saīsinājumi: ${r.calendar.shortened.length} stundas gadā
Atvaļinājums: ${r.vacation} × 8 = ${r.vacation * 8} stundas gadā
Stundas gadā: (${r.calendar.weekdays} - ${r.calendar.holidays.length} - ${r.vacation}) × 8 - ${r.calendar.shortened.length} = ${r.hours}
Vidēji stundas mēnesī: ${r.hours} / 12 = ${n(r.averageHours)}
Plānotās stundas pirms brīvā laika atskaitīšanas: ${r.calendar.weekdays} × 8 = ${r.scheduledHours}
Parastā mēnešalga ietver apmaksātu atvaļinājumu, svētkus darba dienās un saīsinātās stundas. Šīs izmaksas vienreiz iekļautas 12 mēnešalgu maksājumos. Autoratlīdzības rēķini ir tikai par nostrādātajām stundām; stundas likme sedz visas gada uzņēmuma izmaksas.

VISU DARBA DEVĒJA IZMAKSU PĀRVĒRŠANA AUTORATLĪDZĪBĀ
Pirms nodokļa par darba stundu: ${n(r.companyAnnual)} / ${r.hours} = ${n(r.hourlyGross)}
Pēc nodokļa par darba stundu: ${n(r.hourlyGross)} × 75% = ${n(r.hourlyNet)}
Vidējais rēķins mēnesī pirms nodokļa: (${n(r.companyAnnual)} / ${r.hours}) × ${r.hours} / 12 = ${n(r.royaltyGross)}
Nodoklis mēnesī: ${n(r.royaltyGross)} × 25% = ${n(r.royaltyTax)}
Pēc nodokļa mēnesī: ${n(r.royaltyGross)} - ${n(r.royaltyTax)} = ${n(r.royaltyNet)}
Aprēķinā izmanto nenoapaļotu stundas likmi; parādītās summas noapaļo līdz centiem.
Starpība uz rokas mēnesī: ${n(r.royaltyNet)} - ${n(r.net)} = ${n(r.difference)}
Personīgi pirktas polises izmaksas netiek atskaitītas.

IEKĻAUTĀS SVĒTKU DIENAS
${r.calendar.holidays.map((h) => `${h.date}: ${translate(h.name)}`).join("\n")}
Saīsinātās darba dienas: ${r.calendar.shortened.join(", ")}

PIEŅĒMUMI
Darbinieks Latvijā, nav pensionārs; iesniegta algas nodokļa grāmatiņa; nav apgādājamo vai papildu atvieglojumu. Nemainīga alga 12 mēnešus, bez prēmijām, slimības lapām un citiem ienākumiem. Atvaļinājuma samaksa tuvināta parastajai mēnešalgai. Konkrēti atvaļinājuma datumi un pārceltās darba dienas nav modelētas. Viena atvaļinājuma darba diena ir astoņas stundas.
Polises neapliekamais limits ir mazākā no summām: 750 EUR gadā vai 10% no gada BRUTO algas, pieņemot, ka polise atbilst atbrīvojuma nosacījumiem. Pārsniegums aplikts ar nodokļiem un sadalīts uz 12 mēnešiem. Faktiskais algu aprēķina laiks un noapaļošana var atšķirties.
Algas NETO aprēķināts ar mēneša IIN ieturējumu 25,5%, pirms personīgā gada nodokļa pārrēķina. Gada korekcijas (33% virs 105 300 EUR un papildu 3% virs 200 000 EUR, ja piemērojams, kā arī solidaritātes nodokļa ieskaits) nav iekļautas. Uzņēmuma izmaksās iekļauta darba devēja solidaritātes nodokļa atmaksa, sadalīta uz 12 mēnešiem. Autoratlīdzības rezultātā atskaitīts tikai prasītais 25% ieturējums.
25% autoratlīdzības režīms līdz 2027. gada 31. decembrim piemērojams atbilstošiem autoriem, kuri nav reģistrējuši saimniecisko darbību. Darbam jāatbilst autoratlīdzības līgumam. Šis ir izmaksu salīdzinājums, nevis līguma piemērojamības vērtējums.

AVOTI (pārbaudīti 2026. gada 12. decembrī)
${sources.map(([label, url]) => `${translate(label)}: ${url}`).join("\n")}`;
}
