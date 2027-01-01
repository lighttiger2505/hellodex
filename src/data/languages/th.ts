import type { LanguagePhrases } from "../languages.ts"

const phrases: LanguagePhrases = {
  note: "ครับ（クラップ）は男性、ค่ะ/คะ（カー/カ）は女性",
  phrases: {
    hello: { local: "สวัสดีครับ/ค่ะ", kana: "サワッディー クラップ/カー" },
    thanks: { local: "ขอบคุณครับ/ค่ะ", kana: "コープクン クラップ/カー" },
    excuse: { local: "ขอโทษครับ/ค่ะ", kana: "コートート クラップ/カー" },
    sorry: null,
    please: null,
    yes: { local: "ใช่ครับ/ค่ะ", kana: "チャイ クラップ/カー" },
    no: { local: "ไม่ใช่ครับ/ค่ะ", kana: "マイチャイ クラップ/カー" },
    bye: { local: "สวัสดีครับ/ค่ะ", kana: "サワッディー クラップ/カー" },
    howmuch: { local: "เท่าไหร่ครับ/คะ", kana: "タオライ クラップ/カ" },
    toilet: { local: "ห้องน้ำอยู่ที่ไหนครับ/คะ", kana: "ホンナーム ユー ティーナイ クラップ/カ" },
    check: { local: "เช็คบิลครับ/ค่ะ", kana: "チェックビン クラップ/カー" },
    delicious: { local: "อร่อย!", kana: "アロイ" },
    english: {
      local: "พูดภาษาอังกฤษได้ไหมครับ/คะ",
      kana: "プート パーサー アンクリット ダイマイ クラップ/カ",
    },
    cheers: { local: "ชนแก้ว!", kana: "チョンケーオ" },
    nounder: { local: "ไม่เข้าใจครับ/ค่ะ", kana: "マイ カオジャイ クラップ/カー" },
  },
}

export default phrases
