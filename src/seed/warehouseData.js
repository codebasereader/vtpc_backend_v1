// Warehouse Facilities, from the client's "Data for Warehouse Page" workbook (English only, no coordinates/capacity).
// Spelling is kept exactly as given. `district` is a District slug; `taluk` is a taluk name inside that district
// (created by the seed script if missing). District/taluk were worked out from each address.

const KIAL = "Air Cargo Terminal at Kempegowda International Airport, Bengaluru";

const warehouses = [
  // 1. Air Cargo facilities
  { type: "air-cargo", name: "Menzies Aviation Bengaluru (MABB)", address: KIAL, district: "bengaluru-rural", taluk: "Devanahalli" },
  { type: "air-cargo", name: "WFS (Worldwide Flight Services)", address: KIAL, district: "bengaluru-rural", taluk: "Devanahalli" },
  { type: "air-cargo", name: "Blue Dart Cargo Terminal (Domestic Cargo Self Handling)", address: KIAL, district: "bengaluru-rural", taluk: "Devanahalli" },
  { type: "air-cargo", name: "DHL Express Cargo Terminal", address: KIAL, district: "bengaluru-rural", taluk: "Devanahalli" },
  { type: "air-cargo", name: "AISATS BLR Logistics Park", address: KIAL, district: "bengaluru-rural", taluk: "Devanahalli" },
  { type: "air-cargo", name: "Air Cargo Terminal at Hubballi", address: "Hubballi", district: "dharwad", taluk: "Hubballi" },

  // 2. Port Terminals
  { type: "port-terminal", name: "New Mangalore Port Authority (NMPA)", address: "Panambur, Mangaluru", district: "dakshina-kannada", taluk: "Mangaluru" },
  { type: "port-terminal", name: "Old Mangaluru Port", address: "Mangaluru", district: "dakshina-kannada", taluk: "Mangaluru" },
  { type: "port-terminal", name: "Karwar Port", address: "Karwar", district: "uttara-kannada", taluk: "Karwar" },

  // 3. Inland Container Depots (ICDs)
  { type: "icd", name: "Inland Container Depot", address: "Whitefield Road, Bengaluru", district: "bengaluru-urban", taluk: "Bengaluru East" },
  { type: "icd", name: "Sattva CFS and Logistics Private Limited", address: "Vemgal Industrial Area, Kolar", district: "kolar", taluk: "Kolar" },
  { type: "icd", name: "Palrecha Infrastructure and Developers", address: "Attibele, Anekal Taluk, Bengaluru", district: "bengaluru-urban", taluk: "Anekal" },
  { type: "icd", name: "MMLP -Inland Container Depot", address: "Kadakola Industrial Area, Nanjangud, Mysuru", district: "mysuru", taluk: "Nanjangud" },

  // Container Freight Stations (CFS)
  { type: "cfs", name: "Hindustan Aeronautics Ltd., (HAL-CFS)", address: "Hal Cargo Complex, Old Airport Road, Bengaluru", district: "bengaluru-urban", taluk: "Bengaluru East" },
  { type: "cfs", name: "Marigold Logistics Pvt. Ltd.", address: "Kanekallu Village, HoskoteTaluk, Bengaluru Rural", district: "bengaluru-rural", taluk: "Hoskote" },
  { type: "cfs", name: "Central Warehouse Corportaion", address: "EPIP Zone, Whitefield, Bengaluru", district: "bengaluru-urban", taluk: "Bengaluru East" },
  { type: "cfs", name: "CWC", address: "Panambur, Mangaluru", district: "dakshina-kannada", taluk: "Mangaluru" },

  // Air Freight Station (AFS)
  { type: "afs", name: "AAICLAS, Bajpe (AFS)", address: "Old Airport, Bajpe, Mangaluru", district: "dakshina-kannada", taluk: "Mangaluru" },
];

module.exports = { warehouses };
