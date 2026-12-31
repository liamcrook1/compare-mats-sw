/**
 * Typical prices from published guides and price lists. Never presented as a supplier's own live price.
 * Each one names its sources and the month they were checked. Refresh them every few months.
 * Where a source printed a price without VAT, 20% has been added and `vat` is "inc".
 */
export type Source = { name: string; url: string; checked: string };
export type PictureKind = "bricks" | "blocks" | "plasterboard" | "insulation" | "paving" | "concrete" | "sand" | "subbase" | "gravel" | "paint" | "timber" | "roof" | "pipe" | "cable" | "tile" | "fence" | "fixing" | "lawn" | "skip";
export type Guide = { id: string; trade: Trade; name: string; kind: PictureKind; unit: string; low: number; high: number; vat: "inc" | "unstated"; sources: Source[]; note?: string; words: string[][]; not?: string[] };
export const trades = ["Bricks and blocks", "Cement, sand and ground", "Timber and boards", "Roofing", "Plaster and plasterboard", "Insulation", "Drainage and plumbing", "Electrical", "Tiling and flooring", "Garden and paving", "Paint and fixings", "Skips"] as const;
export type Trade = (typeof trades)[number];

const s = (name: string, url: string, checked: string): Source => ({ name, url: `https://${url}`, checked });
const S = {
  estimedes: s("Estimedes", "estimedes.co.uk/building-material-estimate", "October 2026"),
  bricks: s("BuildingCosts", "buildingcosts.co.uk/brick-cost-calculator/", "2026"), costs: s("BuildingCosts", "buildingcosts.co.uk/", "2026"),
  blocks: s("BuildersCount", "builderscount.com/uk/breeze-block-cost/", "October 2026"), blocksNov: s("BuildersCount", "builderscount.com/uk/breeze-block-cost/", "November 2026"),
  boards: s("BuildersCount", "builderscount.com/uk/plasterboard-cost/", "October 2026"), cement: s("BuildersCount", "builderscount.com/uk/cement-cost/", "October 2026"), sand: s("BuildersCount", "builderscount.com/uk/sand-cost/", "October 2026"), soil: s("BuildersCount", "builderscount.com/uk/topsoil-cost/", "October 2026"),
  agg: s("Brick Calculator", "www.brickcalculator.co.uk/calculators/aggregate-calculator/", "October 2026"),
  expert: s("BuilderExpert", "builderexpert.uk/cost-estimation-software-for-construction", "December 2026"),
  walls: s("Walls and Floors", "www.wallsandfloors.co.uk/blog/paving-slabs-guide/", "2026"),
  mitcham: s("Mitcham BM", "www.mitchambm.co.uk/blog/plasterboard-types-what-are-the-different-options-and-their-uses", "December 2026"),
  pinks: s("Pinks Insulation", "pinksinsulation.co.uk/product/celotex-insulation-boards-all-sizes/50mm/", "December 2026"), mm50: s("Materials Market", "materialsmarket.com/products/50mm-celotex-ga4050-pir-insulation-board-2400mm-x-1200mm", "December 2026"), mm: s("Materials Market", "materialsmarket.com/building-materials", "December 2026"),
  pir: s("Renovation Notes", "renovationnotes.com/articles/kingspan-celotex-pir-boards-sizes-cost/", "2026"), rigid: s("Insulation Warehouse Direct", "www.insulationwarehousedirect.co.uk/blogs/news/rigid-insulation-board-guide", "December 2026"), loft: s("Insulation Warehouse Direct", "www.insulationwarehousedirect.co.uk/collections/glass-wool-insulation", "December 2026"),
  tg: s("TG Builders Merchants", "www.tgbuildersmerchants.co.uk/building/concrete-products/concrete-lintels.html", "December 2026"), tinhay: s("Tinhay Building Supplies", "www.tinhaybuildingsupplies.co.uk/ProductList/?category=Concrete-Lintels%7E338", "December 2026"), depot: s("Builder Depot", "www.builderdepot.co.uk/building-roofing/lintels-concrete-products/concrete-lintels", "December 2026"), cable: s("Builder Depot", "www.builderdepot.co.uk/electrical-lighting/electric-cable/twin-and-earth-cable/el_cable_length--100m", "December 2026"),
  lbc: s("London Builders Centre", "www.londonbuilderscentre.co.uk/", "December 2026"), thax: s("Thaxters Timber", "www.thaxterstimber.co.uk/downloads/price-list-full.pdf", "August 2026"), thaxS: s("Thaxters Timber", "www.thaxterstimber.co.uk/downloads/price-list-full.pdf", "September 2026"),
  homi: s("Homiworks", "homiworks.com/en/directory/gb/material-prices", "May 2026"), pbc: s("Page Building Consultants", "www.pagebuildingconsultants.co.uk/uk-building-costs-data", "2026"),
  roof: s("Quote Guru", "quote-guru.co.uk/blog/en/roofing-job-pricing-guide", "2026"), membrane: s("InvoiceAdept", "invoiceadept.com/tools/roofing-materials-calculator/", "2026"),
  plaster: s("Material Calculator", "materialcalculator.co.uk/plaster-calculator", "September 2026"), plasterR: s("Renovation Notes", "renovationnotes.com/articles/cost-to-plaster-a-room/", "September 2026"),
  drain: s("Drainage Shop", "www.drainageshop.co.uk/110mm-underground-drainage.html", "December 2026"), plastic: s("Plastic Centre", "plasticcentre.co.uk/collections/110mm-underground-drainage", "December 2026"), online: s("Drainage Online", "www.drainageonline.co.uk/underground-drainage/drainage-pipe-and-fittings/110mm-drainage-pipe-and-fittings", "December 2026"), gas: s("Gas and Water Pipelines", "www.gasandwaterpipelines.co.uk/110mm-underground-drainage.html", "December 2026"),
  copper: s("Materials Price Watch", "materialspricewatch.co.uk/material/copper-pipe-15mm-3m", "September 2026"),
  tile: s("Tiling Advice", "www.tilingadvice.co.uk/blog/post/cost-of-tiles/", "2026"), adhesive: s("Trade Calculator", "tradecalculator.co.uk/kitchen-bathroom/bathroom-tiling-cost-calculator/", "November 2026"), grout: s("HomeCalc", "www.homecalc.uk/tile-calculator", "2026"), laminate: s("Checkatrade", "www.checkatrade.com/blog/cost-guides/laminate-flooring-fitting-cost/", "2026"),
  paving: s("ConstructionMath", "constructionmath.co.uk/block-paving-calculator/", "2026"), penguin: s("Pricing Penguin", "www.pricingpenguin.co.uk/trade-advice/landscaping-pricing-guide", "2026"), skirting: s("Pricing Penguin", "www.pricingpenguin.co.uk/cost-guides/skirting", "2026"),
  lewis: s("Lewis Turf and Fencing", "www.lewisturfandfencing.co.uk/price-list.html", "October 2026"), camb: s("Cambridge fencing price list", "cambridgemarketing-development.co.uk/fencing-prices/", "2026"), hcf: s("Home Country Fencing", "homecountryfencing.com/guides/fence-costs-uk/", "2026"),
  dpmA: s("Roofing Outlet", "www.roofingoutlet.co.uk/products/dpm-damp-proof-membrane-1200g-25m-x-4m-roll", "December 2026"), dpmB: s("Frank Key", "www.frank-key.co.uk/damp-proof-membrane-roll-1200-gauge-25m-x-4m", "December 2026"),
  skipL: s("Less", "less.co.uk/blog/research/skip-hire-prices-2026", "October 2026"), skipT: s("Trade Calculator", "tradecalculator.co.uk/estimating-business/skip-hire-cost-calculator/", "November 2026"),
  joint: s("HomeCalc", "www.homecalc.uk/patio-calculator", "2026"), scrimA: s("Builders Hardware Direct", "buildershardwaredirect.co.uk/blogs/news/is-skimming-cheaper-than-plastering", "November 2026"), scrimB: s("LSD", "www.build.lsd.co.uk/building/plastering-scrim", "December 2026"),
  loftboard: s("UK Handyman Directory", "ukhandyman.directory/guides/loft-boarding-cost-uk/", "2026"), loftleg: s("BuildWiz", "www.buildwiz.uk/knowledge/materials/insulation/loft-leg", "2026"),
  ridge: s("QuoteCraft", "www.quotecraft.co/blog/new-roof-cost-2026-complete-uk-pricing-guide", "2026"), dryA: s("Shire Building Supplies", "www.shirebs.co.uk/collections/roofing-materials", "December 2026"), dryB: s("FoamFix", "foamfixuk.co.uk/dry-ridge-system/", "October 2026"), verge: s("Squote", "squote.app/knowledge/costs/dry-verge-installation-pricing-guide", "2026"),
  hangA: s("Bridport Building Supplies", "bridportbuildingsupplies.co.uk/ProductCategory/Joist-Hangers~348", "December 2026"), hangB: s("Robert Price", "www.robert-price.co.uk/shop/product-category/building-materials/fixings-building-materials/joist-hangers-frame-ties/", "December 2026"),
  gateA: s("Fencing Essentials", "www.fencingessentials.co.uk/wooden-garden-gates", "December 2026"), gateB: s("Wickes", "www.wickes.co.uk/Products/Garden+Outdoor-Landscaping/Gates+Metal-Railings/Wooden-Gates/c/1000737", "December 2026"), nff: s("New Forest Fencing", "www.newforestfencing.co.uk/wp-content/uploads/2026/02/NFF002%E2%80%93-Catalogue-2026-A5_LR_Single_pages.pdf", "2026"),
  mix: s("GardenCalc", "www.gardencalc.uk/concrete-mix-ratios", "October 2026"), fls: s("Fencing and Landscape Supplies", "www.fencingandlandscapesupplies.co.uk/blog/how-much-does-a-new-fence-cost-uk/", "October 2026"),
};

const brick = ["brick", "bricks"], block = ["block", "blocks"], board = ["plasterboard", "plasterboards"], pirW = ["insulation", "pir", "celotex", "kingspan", "recticel", "ecotherm"], tne = ["twin", "t&e", "cable"], panel = ["panel", "panels"];
// words: one word from every inner list must be in the search. The most specific match wins.
export const guides: Guide[] = [
  { id: "facing", trade: "Bricks and blocks", name: "Facing bricks, machine-made", kind: "bricks", unit: "brick", low: 0.48, high: 1.08, vat: "inc", sources: [S.estimedes], note: "Handmade and reclaimed bricks cost more.", words: [brick] },
  { id: "engineering", trade: "Bricks and blocks", name: "Class B engineering bricks", kind: "bricks", unit: "brick", low: 0.6, high: 0.8, vat: "unstated", sources: [S.bricks], words: [["engineering"], brick] },
  { id: "dense100", trade: "Bricks and blocks", name: "Dense concrete block, 100mm", kind: "blocks", unit: "block", low: 1.6, high: 2.7, vat: "inc", sources: [S.blocksNov], words: [block] },
  { id: "dense140", trade: "Bricks and blocks", name: "Dense concrete block, 140mm", kind: "blocks", unit: "block", low: 2.92, high: 4.36, vat: "inc", sources: [S.blocks], words: [block, ["140mm", "140"]] },
  { id: "hollow215", trade: "Bricks and blocks", name: "Hollow concrete block, 215mm", kind: "blocks", unit: "block", low: 4, high: 6.38, vat: "inc", sources: [S.blocks], words: [block, ["hollow"]] },
  { id: "aircrete", trade: "Bricks and blocks", name: "Aircrete block, 100mm", kind: "blocks", unit: "block", low: 2.56, high: 3.13, vat: "inc", sources: [S.blocks], words: [["aircrete", "aerated", "thermalite", "celcon", "thermal"], [...block, "aircrete", "thermalite", "celcon"]] },
  { id: "lintel65", trade: "Bricks and blocks", name: "Concrete lintel, 100 x 65mm, 1.2m", kind: "blocks", unit: "each", low: 10.51, high: 15.97, vat: "inc", sources: [S.tg, S.depot, S.tinhay], words: [["lintel", "lintels"]], not: ["steel", "catnic", "box"] },
  { id: "lintel140", trade: "Bricks and blocks", name: "Concrete lintel, 100 x 140mm, 1.2m", kind: "blocks", unit: "each", low: 22.14, high: 34.27, vat: "inc", sources: [S.tg, S.depot, S.tinhay], words: [["lintel", "lintels"], ["140", "140mm"]], not: ["steel", "catnic", "box"] },

  { id: "cement", trade: "Cement, sand and ground", name: "Cement, 25kg", kind: "concrete", unit: "bag", low: 6.76, high: 9.59, vat: "inc", sources: [S.cement], words: [["cement"]], not: ["render"] },
  { id: "building", trade: "Cement, sand and ground", name: "Building sand, bulk bag", kind: "sand", unit: "bulk bag", low: 50.4, high: 77.26, vat: "inc", sources: [S.sand], words: [["building", "soft"], ["sand"]] },
  { id: "sharp", trade: "Cement, sand and ground", name: "Sharp sand, bulk bag", kind: "sand", unit: "bulk bag", low: 50.4, high: 77.24, vat: "inc", sources: [S.sand], words: [["sand"]], not: ["kiln", "play"] },
  { id: "buildingbag", trade: "Cement, sand and ground", name: "Building sand, small bag", kind: "sand", unit: "bag", low: 3.5, high: 4.03, vat: "inc", sources: [S.sand], words: [["building", "soft"], ["sand"]] },
  { id: "sharpbag", trade: "Cement, sand and ground", name: "Sharp sand, small bag", kind: "sand", unit: "bag", low: 3.5, high: 3.75, vat: "inc", sources: [S.sand], words: [["sand"]], not: ["kiln", "play"] },
  { id: "mot", trade: "Cement, sand and ground", name: "MOT Type 1, bulk bag", kind: "subbase", unit: "bulk bag", low: 44, high: 80, vat: "inc", sources: [S.agg], words: [["mot", "subbase", "hardcore"]] },
  { id: "gravel", trade: "Cement, sand and ground", name: "10mm gravel, bulk bag", kind: "gravel", unit: "bulk bag", low: 70, high: 90, vat: "unstated", sources: [S.agg], note: "Decorative stone costs more.", words: [["gravel", "shingle", "pea"]], not: ["board", "boards"] },
  { id: "postmix", trade: "Cement, sand and ground", name: "Post mix concrete, 20kg", kind: "concrete", unit: "bag", low: 6.3, high: 7.5, vat: "unstated", sources: [S.fls, S.mix], words: [["postcrete", "postmix", "postfix"]] },
  { id: "dpm", trade: "Cement, sand and ground", name: "Damp-proof membrane, 1200 gauge, 4 x 25m", kind: "roof", unit: "roll", low: 46, high: 60.46, vat: "inc", sources: [S.dpmA, S.dpmB], words: [["dpm", "damp"], ["membrane", "dpm", "roll"]], not: ["course", "dpc"] },

  { id: "timber", trade: "Timber and boards", name: "C16 timber, 47 x 100mm", kind: "timber", unit: "metre", low: 3, high: 5, vat: "inc", sources: [S.expert], words: [["timber", "c16", "c24", "joist", "joists", "4x2", "47x100"]], not: ["150", "150mm", "47x150", "6x2", "200", "200mm", "47x200", "8x2", "225", "47x225", "9x2", "50", "47x50", "75", "47x75"] },
  { id: "timber150", trade: "Timber and boards", name: "C24 treated timber, 47 x 150mm", kind: "timber", unit: "metre", low: 3.58, high: 3.96, vat: "inc", sources: [S.mm, S.lbc], words: [["timber", "c16", "c24", "joist", "joists", "6x2", "47x150"], ["150", "150mm", "47x150", "6x2"]] },
  { id: "timber200", trade: "Timber and boards", name: "C24 timber, 47 x 200mm", kind: "timber", unit: "metre", low: 5, high: 8, vat: "unstated", sources: [S.pbc], words: [["timber", "c16", "c24", "joist", "joists", "8x2", "47x200"], ["200", "200mm", "47x200", "8x2"]] },
  { id: "cls", trade: "Timber and boards", name: "CLS stud timber, 38 x 89mm, 2.4m", kind: "timber", unit: "length", low: 3.6, high: 5.4, vat: "inc", sources: [S.homi], words: [["cls", "stud", "studs", "studwork"]] },
  { id: "osb", trade: "Timber and boards", name: "OSB3 board, 18mm, 2440 x 1220mm", kind: "timber", unit: "sheet", low: 28.99, high: 35, vat: "inc", sources: [S.lbc, S.thax], words: [["osb", "osb3", "sterling"]], not: ["11mm", "9mm", "11", "9"] },
  { id: "ply", trade: "Timber and boards", name: "Plywood, 18mm, 2440 x 1220mm", kind: "timber", unit: "sheet", low: 30, high: 43.5, vat: "inc", sources: [S.mm, S.thax], words: [["plywood", "ply"]], not: ["6mm", "9mm", "12mm", "25mm", "birch", "marine"] },
  { id: "mdf", trade: "Timber and boards", name: "MDF, 18mm, 2440 x 1220mm", kind: "timber", unit: "sheet", low: 21.6, high: 29.99, vat: "inc", sources: [S.homi, S.lbc], words: [["mdf"]], not: ["skirting", "architrave", "6mm", "9mm", "12mm"] },
  { id: "chipfloor", trade: "Timber and boards", name: "Chipboard flooring, 22mm, 2400 x 600mm", kind: "timber", unit: "sheet", low: 16.8, high: 21.6, vat: "inc", sources: [S.homi], words: [["chipboard"]] },
  { id: "skirting", trade: "Timber and boards", name: "MDF skirting board", kind: "timber", unit: "metre", low: 3.5, high: 8, vat: "unstated", sources: [S.skirting], words: [["skirting"]] },
  { id: "loftboard", trade: "Timber and boards", name: "Loft boards, 18mm chipboard", kind: "timber", unit: "m²", low: 6, high: 14, vat: "unstated", sources: [S.loftboard], words: [["loft"], ["board", "boards", "boarding"]] },
  { id: "hanger", trade: "Timber and boards", name: "Joist hanger, timber to timber, 47mm", kind: "fixing", unit: "each", low: 0.96, high: 2.82, vat: "inc", sources: [S.hangA, S.hangB], words: [["hanger", "hangers"]], not: ["masonry"] },

  { id: "rooftile", trade: "Roofing", name: "Concrete interlocking roof tiles", kind: "roof", unit: "tile", low: 0.6, high: 1.2, vat: "unstated", sources: [S.roof], words: [["roof", "roofing", "interlocking"], ["tile", "tiles"]] },
  { id: "plaintile", trade: "Roofing", name: "Concrete plain roof tiles", kind: "roof", unit: "tile", low: 0.5, high: 0.9, vat: "unstated", sources: [S.roof], words: [["plain"], ["roof", "concrete"], ["tile", "tiles"]] },
  { id: "slate", trade: "Roofing", name: "Natural roof slates", kind: "roof", unit: "slate", low: 1.5, high: 4, vat: "unstated", sources: [S.roof], note: "Welsh slate sits at the top of the range or above.", words: [["slate", "slates"]], not: ["paving", "chippings", "tile"] },
  { id: "membrane", trade: "Roofing", name: "Breathable roof membrane, 50m roll", kind: "roof", unit: "roll", low: 50, high: 100, vat: "unstated", sources: [S.roof, S.membrane], words: [["membrane", "underlay"], ["breathable", "roof", "roofing"]] },
  { id: "batten", trade: "Roofing", name: "Roof batten, 25 x 38mm, 4.8m", kind: "roof", unit: "length", low: 2, high: 4, vat: "unstated", sources: [S.pbc], words: [["batten", "battens"]] },
  { id: "ridge", trade: "Roofing", name: "Concrete ridge tiles", kind: "roof", unit: "tile", low: 3, high: 6, vat: "unstated", sources: [S.ridge], words: [["ridge"], ["tile", "tiles"]], not: ["clay", "kit"] },
  { id: "dryridge", trade: "Roofing", name: "Dry ridge kit, 6m", kind: "roof", unit: "kit", low: 29.99, high: 66, vat: "unstated", sources: [S.dryA, S.dryB], words: [["ridge"], ["kit", "dry"], ["dry", "kit"]] },
  { id: "verge", trade: "Roofing", name: "Dry verge units", kind: "roof", unit: "each", low: 3, high: 6, vat: "unstated", sources: [S.verge], words: [["verge"]] },

  { id: "board", trade: "Plaster and plasterboard", name: "Plasterboard, 12.5mm, 2400 x 1200mm", kind: "plasterboard", unit: "sheet", low: 10, high: 15, vat: "inc", sources: [S.estimedes], words: [board], not: ["screws", "adhesive"] },
  { id: "smallboard", trade: "Plaster and plasterboard", name: "Plasterboard, 12.5mm, 1800 x 900mm", kind: "plasterboard", unit: "sheet", low: 8.5, high: 10, vat: "unstated", sources: [S.mitcham], words: [board, ["1800", "1800x900", "900"]] },
  { id: "mrboard", trade: "Plaster and plasterboard", name: "Moisture-resistant plasterboard, 12.5mm, 2400 x 1200mm", kind: "plasterboard", unit: "sheet", low: 25.87, high: 32.46, vat: "inc", sources: [S.boards], words: [board, ["moisture", "mr", "green"]] },
  { id: "fireboard", trade: "Plaster and plasterboard", name: "Fire plasterboard, 12.5mm, 2400 x 1200mm", kind: "plasterboard", unit: "sheet", low: 22.37, high: 24.04, vat: "inc", sources: [S.boards], words: [board, ["fire", "fireline", "pink"]] },
  { id: "soundboard", trade: "Plaster and plasterboard", name: "Acoustic plasterboard, 12.5mm, 2400 x 1200mm", kind: "plasterboard", unit: "sheet", low: 23.09, high: 27.41, vat: "inc", sources: [S.boards], words: [board, ["acoustic", "sound", "soundbloc"]] },
  { id: "plaster", trade: "Plaster and plasterboard", name: "Multi-finish plaster, 25kg", kind: "concrete", unit: "bag", low: 8, high: 12, vat: "inc", sources: [S.plaster], words: [["plaster", "multifinish", "multi", "skim"]], not: ["bonding", "hardwall", "bead", "beads"] },
  { id: "bonding", trade: "Plaster and plasterboard", name: "Bonding or hardwall plaster, 25kg", kind: "concrete", unit: "bag", low: 8, high: 16.2, vat: "inc", sources: [S.plaster, S.plasterR], words: [["bonding", "hardwall", "browning"]] },
  { id: "drywall", trade: "Plaster and plasterboard", name: "Plasterboard adhesive, 25kg", kind: "concrete", unit: "bag", low: 9.6, high: 14.4, vat: "inc", sources: [S.homi], words: [["adhesive"], [...board, "drywall", "board"]], not: ["pva"] },
  { id: "bead", trade: "Plaster and plasterboard", name: "Angle bead", kind: "fixing", unit: "length", low: 2, high: 4, vat: "unstated", sources: [S.plasterR], words: [["bead", "beads"]] },
  { id: "scrim", trade: "Plaster and plasterboard", name: "Scrim tape, 50mm x 90m", kind: "fixing", unit: "roll", low: 3.99, high: 6.12, vat: "unstated", sources: [S.scrimA, S.scrimB], words: [["scrim"]] },

  { id: "pir50", trade: "Insulation", name: "PIR insulation, 50mm, 2400 x 1200mm", kind: "insulation", unit: "board", low: 25.22, high: 27.77, vat: "inc", sources: [S.pinks, S.mm50], words: [pirW, ["50mm", "50"]], not: ["loft"] },
  { id: "pir100", trade: "Insulation", name: "PIR insulation, 100mm, 2400 x 1200mm", kind: "insulation", unit: "board", low: 45, high: 70, vat: "inc", sources: [S.rigid, S.pir], words: [pirW], not: ["loft", "roll", "wool", "25mm", "30mm", "40mm", "60mm", "70mm", "75mm", "80mm", "90mm", "120mm", "150mm"] },
  { id: "loft100", trade: "Insulation", name: "Loft insulation roll, 100mm", kind: "insulation", unit: "m²", low: 2.74, high: 3.08, vat: "inc", sources: [S.loft], words: [["loft", "wool", "roll"], ["insulation", "loft"]] },
  { id: "loft200", trade: "Insulation", name: "Loft insulation roll, 200mm", kind: "insulation", unit: "m²", low: 5.54, high: 6.12, vat: "inc", sources: [S.loft], words: [["loft", "wool", "roll"], ["insulation", "loft"], ["200mm", "200"]] },
  { id: "loftleg", trade: "Insulation", name: "Loft legs, pack of 12", kind: "fixing", unit: "pack", low: 16.99, high: 20.99, vat: "unstated", sources: [S.loftleg], words: [["loft"], ["legs", "leg"]] },

  { id: "drain110", trade: "Drainage and plumbing", name: "Underground drain pipe, 110mm, 3m", kind: "pipe", unit: "length", low: 12.6, high: 17.14, vat: "inc", sources: [S.drain, S.online, S.plastic], words: [["pipe", "pipes"], ["110mm", "110", "drain", "drainage", "underground"]], not: ["bend", "bends", "soil", "land"] },
  { id: "bend110", trade: "Drainage and plumbing", name: "Underground drain bend, 110mm, 87.5°", kind: "pipe", unit: "each", low: 3.9, high: 5.23, vat: "inc", sources: [S.gas, S.online], words: [["bend", "bends"], ["110mm", "110", "drain", "drainage", "underground"]] },
  { id: "copper15", trade: "Drainage and plumbing", name: "Copper pipe, 15mm, 3m", kind: "pipe", unit: "length", low: 13.86, high: 18.21, vat: "unstated", sources: [S.copper], words: [["copper"]], not: ["22mm", "22", "28mm", "28", "10mm", "8mm"] },

  { id: "tne25", trade: "Electrical", name: "Twin and earth cable, 2.5mm, 100m", kind: "cable", unit: "drum", low: 88.74, high: 110.28, vat: "inc", sources: [S.cable], words: [tne], not: ["1.5mm", "6mm", "4mm", "10mm", "1mm", "50m"] },
  { id: "tne15", trade: "Electrical", name: "Twin and earth cable, 1.5mm, 100m", kind: "cable", unit: "drum", low: 57.3, high: 72.72, vat: "inc", sources: [S.cable], words: [tne, ["1.5mm", "1.5"]], not: ["50m"] },
  { id: "socket", trade: "Electrical", name: "Double socket, white, 13A", kind: "cable", unit: "each", low: 4.8, high: 9.6, vat: "inc", sources: [S.homi], words: [["socket", "sockets"], ["double", "13a", "twin"]] },
  { id: "consumer", trade: "Electrical", name: "Consumer unit, 10-way, dual RCD", kind: "cable", unit: "each", low: 65, high: 131, vat: "unstated", sources: [S.pbc], words: [["consumer"], ["unit", "units"]] },

  { id: "walltile", trade: "Tiling and flooring", name: "Ceramic wall tiles", kind: "tile", unit: "m²", low: 8, high: 35, vat: "unstated", sources: [S.tile], note: "Designer tiles cost more.", words: [["tile", "tiles"]], not: ["adhesive", "grout", "roof", "ridge", "plain", "slate"] },
  { id: "tileadhesive", trade: "Tiling and flooring", name: "Tile adhesive, 20kg", kind: "concrete", unit: "bag", low: 16, high: 24, vat: "inc", sources: [S.adhesive], words: [["tile", "tiling"], ["adhesive"]] },
  { id: "grout", trade: "Tiling and flooring", name: "Tile grout, 5kg", kind: "concrete", unit: "bag", low: 8, high: 16, vat: "unstated", sources: [S.grout, S.adhesive], words: [["grout"]] },
  { id: "laminate", trade: "Tiling and flooring", name: "Laminate flooring", kind: "tile", unit: "m²", low: 20, high: 60, vat: "unstated", sources: [S.laminate], words: [["laminate"]] },

  { id: "slabs", trade: "Garden and paving", name: "Concrete paving slabs", kind: "paving", unit: "m²", low: 10, high: 25, vat: "unstated", sources: [S.walls], note: "Sandstone starts at about £25 and porcelain at about £30 per m².", words: [["paving", "slab", "slabs"]], not: ["block", "blocks", "sandstone", "porcelain", "granite"] },
  { id: "blockpaving", trade: "Garden and paving", name: "Concrete block paving, 50mm", kind: "paving", unit: "m²", low: 15, high: 22, vat: "unstated", sources: [S.paving], words: [block, ["paving", "drive", "driveway"]] },
  { id: "edging", trade: "Garden and paving", name: "Concrete edging kerb, 915mm", kind: "paving", unit: "each", low: 3, high: 6, vat: "unstated", sources: [S.paving], words: [["edging", "edgings", "kerb", "kerbs"]] },
  { id: "kilnsand", trade: "Garden and paving", name: "Kiln-dried sand, 25kg", kind: "sand", unit: "bag", low: 5, high: 8, vat: "unstated", sources: [S.paving], words: [["kiln"], ["sand"]] },
  { id: "topsoil", trade: "Garden and paving", name: "Topsoil, bulk bag, 500 to 750 litres", kind: "lawn", unit: "bulk bag", low: 93.99, high: 155.99, vat: "inc", sources: [S.soil], words: [["topsoil", "soil"]], not: ["pipe"] },
  { id: "turf", trade: "Garden and paving", name: "Lawn turf", kind: "lawn", unit: "m²", low: 3, high: 10, vat: "unstated", sources: [S.penguin], words: [["turf"]], not: ["artificial"] },
  { id: "sleeper", trade: "Garden and paving", name: "Treated softwood sleeper, 200 x 100mm, 2.4m", kind: "timber", unit: "each", low: 21.58, high: 29.04, vat: "inc", sources: [S.lewis, S.thaxS], words: [["sleeper", "sleepers"]], not: ["oak"] },
  { id: "decking", trade: "Garden and paving", name: "Treated decking board, 32mm, 3.6m", kind: "timber", unit: "length", low: 11.98, high: 13.15, vat: "inc", sources: [S.lewis, S.thax], words: [["decking"]], not: ["composite", "screws", "oil"] },
  { id: "lappanel", trade: "Garden and paving", name: "Lap fence panel, 6 x 6ft", kind: "fence", unit: "each", low: 27.41, high: 45, vat: "inc", sources: [S.camb, S.thaxS], words: [["fence", "fencing", "lap"], panel] },
  { id: "closeboard", trade: "Garden and paving", name: "Closeboard fence panel, 6 x 6ft", kind: "fence", unit: "each", low: 40.33, high: 60, vat: "inc", sources: [S.camb, S.thaxS], words: [["closeboard", "featheredge", "featherboard"], panel, ["closeboard", "featheredge", "featherboard", "fence"]] },
  { id: "concretepost", trade: "Garden and paving", name: "Slotted concrete fence post, 2.4 to 2.75m", kind: "fence", unit: "each", low: 25, high: 45, vat: "unstated", sources: [S.hcf], words: [["concrete", "slotted"], ["post", "posts"]], not: ["mix"] },
  { id: "timberpost", trade: "Garden and paving", name: "Timber fence post, 100 x 100mm, 2.4m", kind: "fence", unit: "each", low: 14.75, high: 35, vat: "unstated", sources: [S.thaxS, S.hcf], words: [["fence", "timber", "wooden"], ["post", "posts"]], not: ["mix", "concrete"] },
  { id: "gravelboard", trade: "Garden and paving", name: "Concrete gravel board, 6ft x 6in", kind: "fence", unit: "each", low: 11.1, high: 17.25, vat: "inc", sources: [S.camb, S.thax], words: [["gravel"], ["board", "boards"]], not: ["timber"] },
  { id: "timberboard", trade: "Garden and paving", name: "Timber gravel board, 22 x 150mm, 1.83m", kind: "timber", unit: "each", low: 3.75, high: 3.98, vat: "inc", sources: [S.thax, S.nff], words: [["timber", "wooden"], ["gravel"], ["board", "boards"]] },
  { id: "gate", trade: "Garden and paving", name: "Wooden garden gate, 6ft", kind: "fence", unit: "each", low: 72, high: 136, vat: "inc", sources: [S.gateA, S.gateB], words: [["gate", "gates"]], not: ["metal", "steel"] },
  { id: "jointing", trade: "Garden and paving", name: "Paving jointing compound, 15kg", kind: "paint", unit: "tub", low: 25, high: 35, vat: "unstated", sources: [S.joint], words: [["jointing"]] },

  { id: "paint", trade: "Paint and fixings", name: "White contract matt emulsion, 10 litres", kind: "paint", unit: "tub", low: 24, high: 32, vat: "unstated", sources: [S.costs], note: "Leading trade brands cost more.", words: [["paint", "emulsion"]], not: ["masonry", "gloss"] },
  { id: "screws", trade: "Paint and fixings", name: "Wood screws, 5 x 80mm, pack of 100", kind: "fixing", unit: "pack", low: 6, high: 9.6, vat: "inc", sources: [S.homi], words: [["wood", "timber", "decking"], ["screw", "screws"]] },
  { id: "foam", trade: "Paint and fixings", name: "Expanding foam, 750ml", kind: "fixing", unit: "can", low: 7.2, high: 12, vat: "inc", sources: [S.homi], words: [["expanding"], ["foam"]] },
  { id: "silicone", trade: "Paint and fixings", name: "Silicone sealant, 310ml", kind: "fixing", unit: "tube", low: 4.2, high: 8.4, vat: "inc", sources: [S.homi], words: [["silicone", "sealant"]] },

  { id: "skip4", trade: "Skips", name: "Skip hire, 4 yard", kind: "skip", unit: "skip", low: 190, high: 258, vat: "inc", sources: [S.skipL], note: "A permit costs more if it goes on the road.", words: [["skip"]] },
  { id: "skip6", trade: "Skips", name: "Skip hire, 6 yard", kind: "skip", unit: "skip", low: 230, high: 320, vat: "inc", sources: [S.skipT], note: "A permit costs more if it goes on the road.", words: [["skip"], ["6"]] },
  { id: "skip8", trade: "Skips", name: "Skip hire, 8 yard", kind: "skip", unit: "skip", low: 281, high: 360, vat: "inc", sources: [S.skipT], note: "A permit costs more if it goes on the road.", words: [["skip"], ["8"]] },
];
export const guide = (id: string) => guides.find((g) => g.id === id)!;
/** Every guide that fits a search, best first. Accessory and tool searches get none. */
export function guidesFor(q: string): Guide[] {
  const text = q.toLowerCase().replace(/type\s*1/g, "mot").replace(/sub[\s-]base/g, "subbase").replace(/post[\s-](?:mix|crete|fix)/g, "postmix").replace(/multi[\s-]finish/g, "multifinish").replace(/feather[\s-]edge/g, "featheredge").replace(/close[\s-]board/g, "closeboard").replace(/(\d)\s*x\s*(\d)/g, "$1x$2");
  const t = new Set(text.split(/[^a-z0-9.&]+/).map((w) => w.replace(/^\.+|\.+$/g, "")).filter(Boolean));
  for (const w of [...t]) if (/^\d+x\d+(mm)?$/.test(w)) { const [a, b] = w.replace("mm", "").split("x"); t.add(`${a}x${b}`); t.add(a); t.add(b); }
  const has = (...w: string[]) => w.some((x) => t.has(x));
  if (has("saw", "ties", "tie", "cutter", "trowel", "slip", "slips", "ready", "readymix", "mixer", "roller", "brush", "reclaimed", "handmade", "nails", "bolts", "primer") || (has("tape") && !has("scrim")) || (has("hire") && !has("skip"))) return [];
  // Screws are never the board or timber they hold.
  const pool = has("screw", "screws") ? guides.filter((g) => g.id === "screws") : guides;
  return pool.filter((g) => !g.not?.some((w) => t.has(w)) && g.words.every((alt) => alt.some((w) => t.has(w)))).map((g, i) => ({ g, i })).sort((a, b) => b.g.words.length - a.g.words.length || a.i - b.i).map((x) => x.g);
}
export const guideFor = (q: string): Guide | null => guidesFor(q)[0] ?? null;
export const sourceText = (g: Guide) => g.sources.map((x) => `${x.name}, ${x.checked}`).join("; ");

/** Ready-mix figures. Published without VAT, except the smallest order, whose VAT basis is not stated. */
export const readyMix = {
  perM3: [105, 130], smallLoad: [3, 4], perM3Short: [15, 30], delivery: [50, 200], fullLoad: 6, minimum: [300, 500],
  onSiteExtra: [0.15, 0.25], ownMix: [150, 200], line: [275, 550], boom: [500, 800], fibre: [30, 35],
  sources: [{ name: "Build Journal", url: "https://buildjournal.co.uk/concrete-cost-guide-uk/" }, { name: "Checkatrade, August 2026", url: "https://www.checkatrade.com/blog/cost-guides/ready-mix-concrete-cost/" }],
} as const;
