import classifyBusinessModel from "./business-model";
import type { ProductInput } from "./types";

const piano: ProductInput = {
  productName: "動漫流行鋼琴樂譜包",
  description:
    "精選熱門動漫與流行歌曲鋼琴樂譜，提供初學者也能跟著練習的版本。",
  audience: "想學鋼琴、喜歡動漫與流行音樂的初學者與學生",
  price: "NT$990",
  category: "數位產品",
  businessModel: "product_sales",
  conversionGoal: "purchase",
};

const interiorDesign: ProductInput = {
  productName: "住宅室內設計服務",
  description:
    "提供住宅空間規劃、室內設計與裝修整合服務。",
  audience: "想重新規劃住宅空間的屋主",
  
  businessModel: "service_lead",
  conversionGoal: "booking",
};

const clinic: ProductInput = {
  productName: "中醫診所",
  description:
    "提供中醫診療、體質調理與健康諮詢服務。",
  audience: "需要中醫診療與健康調理的患者",
  
  businessModel: "brand_promotion",
  conversionGoal: "booking",
};

console.log(
  "Piano:",
  classifyBusinessModel(piano)
);

console.log(
  "Interior:",
  classifyBusinessModel(interiorDesign)
);

console.log(
  "Clinic:",
  classifyBusinessModel(clinic)
);
