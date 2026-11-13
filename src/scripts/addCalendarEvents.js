// Adds the international events (and the cities / sectors they need) from the client's "calendar of Events - International"
// document that were not in the database yet (Nov 2026 - Apr 2027 + TBC ones; "Automatica 2026" TBC was dropped on request). Safe to re-run: existing events are skipped.
const { connectDb } = require("../config/db");
const { Event, City, EventSector } = require("../models");
const C={ // city slug -> [name, country]
 "las-vegas":["Las Vegas","USA"],germany:["Germany","Germany"],dubai:["Dubai","UAE"],lucerne:["Lucerne","Switzerland"],uae:["UAE","UAE"],
 kansas:["Kansas","USA"],london:["London","United Kingdom"],california:["California","USA"],cologne:["Cologne","Germany"]};
const S={ // sector slug -> English name
 "smart-manufacturing-industrial-automation":"Smart Manufacturing / Industrial Automation","electronics-r-d-manufacturing":"Electronics R&D & Manufacturing",
 "electronics-and-electrical":"Electronics and Electrical","textile-and-fabrics":"Textile and Fabrics",electronics:"Electronics",
 "furniture-production":"Furniture Production"};
const d=(y,m,day)=>new Date(Date.UTC(y,m-1,day));
const E=[ // [title, city, sector, start, end] | tba year
 ["Smart Production Solutions (SPS) 2026","nuremberg","smart-manufacturing-industrial-automation",d(2026,11,24),d(2026,11,26)],
 ["NEPCON Nagoya 2026","nagoya","electronics-r-d-manufacturing",d(2026,11,25),d(2026,11,27)],
 ["CES 2027","las-vegas","electronics-and-electrical",d(2027,1,6),d(2027,1,9)],
 ["Biofach","germany","food-food-processing",d(2027,2,16),d(2027,2,19)],
 ["WHX (formerly Arab Health)","dubai","pharmaceuticals",d(2027,1,25),d(2027,1,28)],
 ["World of Concrete 2027","las-vegas","engineering-and-machinery",d(2027,1,19),d(2027,1,21)],
 ["Baumag Construction Machine Exhibition 2027","lucerne","engineering-and-machinery",d(2027,1,21),d(2027,1,24)],
 ["Natural Product Expo West","usa","food-food-processing",d(2027,3,2),d(2027,3,5)],
 ["TV TecStyle Visions 2027","stuttgart","textile-and-fabrics",d(2027,3,3),d(2027,3,5)],
 ["Gulfood","uae","food-food-processing",d(2027,3,15),d(2027,3,19)],
 ["IDEA 2027","kansas","textile-and-fabrics",d(2027,3,23),d(2027,3,25)],
 ["International Food & Drink Event","london","food-food-processing",d(2027,3,30),d(2027,4,1)],
 ["IPC Apex Expo","california","electronics",null,null,2027],
 ["Interzum Cologne","cologne","furniture-production",null,null,2027],
];
(async()=>{await connectDb();
 for(const [slug,[name,country]] of Object.entries(C)){if(!await City.findOne({slug})){await City.create({slug,name,country,state:""});console.log("city +",slug)}}
 for(const [slug,en] of Object.entries(S)){if(!await EventSector.findOne({slug})){await EventSector.create({slug,name:{en,kn:""}});console.log("sector +",slug)}}
 for(const [en,city,sector] of E){if(!await City.findOne({slug:city}))throw new Error("city "+city);if(!await EventSector.findOne({slug:sector}))throw new Error("sector "+sector)}
 let added=0;
 for(const [en,city,sector,start,end,tbaYear] of E){
  const exists=await Event.findOne({"title.en":en,type:"international"});if(exists){console.log("skip (exists)",en);continue}
  const doc={title:{en,kn:""},type:"international",city,sector,description:{en:"",kn:""},registrationLink:""};
  if(tbaYear){doc.isDateTBA=true;doc.tbaYear=tbaYear}else{doc.isDateTBA=false;doc.startDate=start;doc.endDate=end}
  await Event.create(doc);added++}
 console.log("events added",added,"total",await Event.countDocuments());process.exit(0)})().catch(e=>{console.error(e);process.exit(1)});
