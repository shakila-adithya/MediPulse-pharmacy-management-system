// Demo catalogue, moved here from the former client-side mock data.
export const pharmacies = [
  {
    id: "phm-001",
    name: "HealthPlus Pharmacy",
    city: "Colombo",
    address: "142 Galle Road, Colombo 03",
    phone: "+94 11 234 5678",
    email: "contact@healthplus.medipulse.demo",
    rating: 4.6,
    reviewCount: 218,
    openTime: "08:00",
    closeTime: "22:00",
    lat: 6.9147,
    lng: 79.8489,
  },
  {
    id: "phm-002",
    name: "CarePoint Pharmacy",
    city: "Colombo",
    address: "56 Duplication Road, Colombo 04",
    phone: "+94 11 234 9981",
    email: "hello@carepoint.medipulse.demo",
    rating: 4.4,
    reviewCount: 156,
    openTime: "07:30",
    closeTime: "21:00",
    lat: 6.8905,
    lng: 79.8567,
  },
  {
    id: "phm-003",
    name: "MedTrust Pharmacy",
    city: "Negombo",
    address: "23 Lewis Place, Negombo",
    phone: "+94 31 222 4455",
    email: "info@medtrust.medipulse.demo",
    rating: 4.2,
    reviewCount: 94,
    openTime: "08:00",
    closeTime: "20:00",
    lat: 7.2083,
    lng: 79.8358,
  },
  {
    id: "phm-004",
    name: "Wellness Corner Pharmacy",
    city: "Kandy",
    address: "78 Peradeniya Road, Kandy",
    phone: "+94 81 222 3344",
    email: "support@wellnesscorner.medipulse.demo",
    rating: 4.7,
    reviewCount: 302,
    openTime: "00:00",
    closeTime: "23:59",
    lat: 7.2906,
    lng: 80.6337,
  },
  {
    id: "phm-005",
    name: "City Care Pharmacy",
    city: "Colombo",
    address: "10 Union Place, Colombo 02",
    phone: "+94 11 244 7712",
    email: "care@citycare.medipulse.demo",
    rating: 4.0,
    reviewCount: 61,
    openTime: "08:30",
    closeTime: "19:30",
    lat: 6.9214,
    lng: 79.8523,
  },
  {
    id: "phm-006",
    name: "PrimeCare Pharmacy",
    city: "Negombo",
    address: "5 Custom House Road, Negombo",
    phone: "+94 31 223 9012",
    email: "primecare@medipulse.demo",
    rating: 4.5,
    reviewCount: 178,
    openTime: "07:00",
    closeTime: "22:30",
    lat: 7.2091,
    lng: 79.8384,
  },
];

export const medicines = [
  {
    id: "med-001",
    name: "Paracetamol 500mg",
    genericName: "Paracetamol",
    strength: "500mg",
    dosageForm: "Tablet",
    manufacturer: "GlaxoSmithKline",
    category: "Pain Relief",
    description:
      "Paracetamol is used to treat mild to moderate pain and reduce fever. It is commonly used for headaches, muscle aches, backaches, toothaches, colds, and fevers.",
    requiresPrescription: false,
    image: "pill",
  },
  {
    id: "med-002",
    name: "Amoxicillin 500mg",
    genericName: "Amoxicillin",
    strength: "500mg",
    dosageForm: "Capsule",
    manufacturer: "Pfizer",
    category: "Antibiotics",
    description:
      "Amoxicillin is a penicillin antibiotic that fights bacteria. It is used to treat many different types of infections caused by bacteria.",
    requiresPrescription: true,
    image: "capsule",
  },
  {
    id: "med-003",
    name: "Cetirizine 10mg",
    genericName: "Cetirizine Hydrochloride",
    strength: "10mg",
    dosageForm: "Tablet",
    manufacturer: "Johnson & Johnson",
    category: "Antihistamine",
    description:
      "Cetirizine is an antihistamine used to relieve allergy symptoms such as watery eyes, runny nose, itching and sneezing.",
    requiresPrescription: false,
    image: "pill",
  },
  {
    id: "med-004",
    name: "Ibuprofen 400mg",
    genericName: "Ibuprofen",
    strength: "400mg",
    dosageForm: "Tablet",
    manufacturer: "Abbott",
    category: "Pain Relief",
    description:
      "Ibuprofen is a nonsteroidal anti-inflammatory drug (NSAID) used to reduce fever and treat pain or inflammation.",
    requiresPrescription: false,
    image: "pill",
  },
  {
    id: "med-005",
    name: "Vitamin C 1000mg",
    genericName: "Ascorbic Acid",
    strength: "1000mg",
    dosageForm: "Effervescent Tablet",
    manufacturer: "Bayer",
    category: "Vitamins & Supplements",
    description:
      "Vitamin C supports the immune system and acts as an antioxidant, helping protect cells from damage.",
    requiresPrescription: false,
    image: "tablet",
  },
  {
    id: "med-006",
    name: "Omeprazole 20mg",
    genericName: "Omeprazole",
    strength: "20mg",
    dosageForm: "Capsule",
    manufacturer: "AstraZeneca",
    category: "Digestive Health",
    description:
      "Omeprazole reduces the amount of acid produced in the stomach and is used to treat acid reflux and stomach ulcers.",
    requiresPrescription: false,
    image: "capsule",
  },
  {
    id: "med-007",
    name: "Amlodipine 5mg",
    genericName: "Amlodipine Besylate",
    strength: "5mg",
    dosageForm: "Tablet",
    manufacturer: "Pfizer",
    category: "Cardiac Care",
    description:
      "Amlodipine is a calcium channel blocker used to treat high blood pressure and chest pain (angina).",
    requiresPrescription: true,
    image: "pill",
  },
  {
    id: "med-008",
    name: "Metformin 500mg",
    genericName: "Metformin Hydrochloride",
    strength: "500mg",
    dosageForm: "Tablet",
    manufacturer: "Sanofi",
    category: "Diabetes Care",
    description:
      "Metformin helps control blood sugar levels and is commonly prescribed for type 2 diabetes management.",
    requiresPrescription: true,
    image: "pill",
  },
  {
    id: "med-009",
    name: "Salbutamol Inhaler",
    genericName: "Salbutamol Sulfate",
    strength: "100mcg",
    dosageForm: "Inhaler",
    manufacturer: "GlaxoSmithKline",
    category: "Respiratory",
    description:
      "Salbutamol is a bronchodilator used to relieve asthma and other breathing conditions by relaxing airway muscles.",
    requiresPrescription: true,
    image: "inhaler",
  },
  {
    id: "med-010",
    name: "Hydrocortisone Cream 1%",
    genericName: "Hydrocortisone",
    strength: "1%",
    dosageForm: "Cream",
    manufacturer: "Johnson & Johnson",
    category: "Skin Care",
    description:
      "Hydrocortisone cream relieves itching, redness, and swelling caused by skin conditions such as eczema and insect bites.",
    requiresPrescription: false,
    image: "cream",
  },
  {
    id: "med-011",
    name: "Diphenhydramine 25mg",
    genericName: "Diphenhydramine HCl",
    strength: "25mg",
    dosageForm: "Tablet",
    manufacturer: "Bayer",
    category: "Cold & Flu",
    description:
      "Diphenhydramine relieves symptoms of cold and allergy including sneezing, runny nose and watery eyes.",
    requiresPrescription: false,
    image: "pill",
  },
  {
    id: "med-012",
    name: "Azithromycin 250mg",
    genericName: "Azithromycin",
    strength: "250mg",
    dosageForm: "Tablet",
    manufacturer: "Pfizer",
    category: "Antibiotics",
    description:
      "Azithromycin is an antibiotic used to treat a wide variety of bacterial infections including respiratory infections.",
    requiresPrescription: true,
    image: "pill",
  },
  {
    id: "med-013",
    name: "Loratadine 10mg",
    genericName: "Loratadine",
    strength: "10mg",
    dosageForm: "Tablet",
    manufacturer: "Bayer",
    category: "Antihistamine",
    description:
      "Loratadine is a non-drowsy antihistamine used to relieve allergy symptoms.",
    requiresPrescription: false,
    image: "pill",
  },
  {
    id: "med-014",
    name: "Multivitamin Complex",
    genericName: "Multivitamin",
    strength: "Daily Dose",
    dosageForm: "Tablet",
    manufacturer: "Abbott",
    category: "Vitamins & Supplements",
    description:
      "A daily multivitamin supplement supporting general health, energy levels and immune function.",
    requiresPrescription: false,
    image: "tablet",
  },
  {
    id: "med-015",
    name: "Loperamide 2mg",
    genericName: "Loperamide Hydrochloride",
    strength: "2mg",
    dosageForm: "Capsule",
    manufacturer: "Sanofi",
    category: "Digestive Health",
    description:
      "Loperamide is used for the temporary relief of diarrhea, including travelers' diarrhea.",
    requiresPrescription: false,
    image: "capsule",
  },
  {
    id: "med-016",
    name: "Atorvastatin 20mg",
    genericName: "Atorvastatin Calcium",
    strength: "20mg",
    dosageForm: "Tablet",
    manufacturer: "Pfizer",
    category: "Cardiac Care",
    description:
      "Atorvastatin lowers cholesterol and triglycerides in the blood and reduces risk of heart disease.",
    requiresPrescription: true,
    image: "pill",
  },
];

const basePrices = {
  "med-001": 150,
  "med-002": 620,
  "med-003": 210,
  "med-004": 180,
  "med-005": 890,
  "med-006": 540,
  "med-007": 730,
  "med-008": 410,
  "med-009": 1450,
  "med-010": 320,
  "med-011": 195,
  "med-012": 980,
  "med-013": 260,
  "med-014": 1150,
  "med-015": 240,
  "med-016": 860,
};

// Deterministic pseudo-random numbers, so every seed run gives the same stock.
function seededRandom(seed) {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

export function buildInventory(now = new Date()) {
  const items = [];
  pharmacies.forEach((pharmacy, pIdx) => {
    medicines.forEach((medicine, mIdx) => {
      const seed = pIdx * 97 + mIdx * 13 + 7;
      if (seededRandom(seed) < 0.22) return; // about 78% are stocked

      const stockSeed = seededRandom(seed * 2.1);
      let stock = Math.floor(stockSeed * 120);
      if (stockSeed < 0.08) stock = 0;
      else if (stockSeed < 0.2) stock = Math.floor(stockSeed * 20) + 1;

      const price = Math.round(basePrices[medicine.id] * (0.85 + seededRandom(seed * 3.3) * 0.3));
      const daysToExpiry = Math.floor(seededRandom(seed * 4.4) * 400) - 20; // a few are already expired
      const expiryDate = new Date(now.getTime() + daysToExpiry * 86400000);

      items.push({ pharmacyId: pharmacy.id, medicineId: medicine.id, stock, threshold: 10, price, expiryDate });
    });
  });
  return items;
}
