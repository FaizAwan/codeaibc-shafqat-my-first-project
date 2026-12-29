/* data.js — the ONLY file that touches localStorage.
   Screens never talk to storage directly, so this can later be swapped for an API. */
const DB = (() => {
  const KEY = "crs_data_v1";
  const MODULES = ["cars","categories","ratePlans","customers","licences","bookings",
    "agreements","checklists","returns","damageReports","deposits","drivers","fuelLogs",
    "maintenance","insurance","invoices","payments","expenses","users","branches",
    "settings","notifications","auditLog","contactMessages","tenants","plans",
    "subscriptions","subscriptionPayments"];

  function seed(){
    const d = {};
    MODULES.forEach(m => d[m] = []);
    d.branches = [
      {id:1,name:"Gulberg Branch",city:"Lahore",phone:"042-111-2222",address:"12 Main Blvd, Gulberg"},
      {id:2,name:"Blue Area Branch",city:"Islamabad",phone:"051-111-3333",address:"5 Jinnah Ave, Blue Area"}
    ];
    d.categories = [
      {id:1,name:"Economy",dailyRate:5500,description:"Small city cars, low fuel use"},
      {id:2,name:"Sedan",dailyRate:8500,description:"Comfortable family sedans"},
      {id:3,name:"SUV",dailyRate:14000,description:"7-seat family SUVs"}
    ];
    d.ratePlans = [
      {id:1,name:"Standard Daily",dailyRate:6000,weeklyRate:36000,depositAmount:15000,active:true},
      {id:2,name:"Corporate",dailyRate:7500,weeklyRate:45000,depositAmount:10000,active:true},
      {id:3,name:"Weekend Special",dailyRate:5000,weeklyRate:30000,depositAmount:20000,active:false}
    ];
    d.cars = [
      {id:1,plate:"LEB-4471",make:"Suzuki",model:"Cultus",year:2021,categoryId:1,ratePlanId:1,branchId:1,status:"available",odometer:41200},
      {id:2,plate:"LEB-8823",make:"Toyota",model:"Corolla",year:2022,categoryId:2,ratePlanId:2,branchId:1,status:"available",odometer:26500},
      {id:3,plate:"ISB-1092",make:"Honda",model:"BR-V",year:2023,categoryId:3,ratePlanId:1,branchId:2,status:"available",odometer:9800},
      {id:4,plate:"ISB-5510",make:"Kia",model:"Sportage",year:2023,categoryId:3,ratePlanId:2,branchId:2,status:"maintenance",odometer:15200}
    ];
    d.customers = [
      {id:1,name:"Ahmed Raza",phone:"0300-1234567",email:"ahmed@example.com",cnic:"35201-1234567-1",address:"Model Town, Lahore"},
      {id:2,name:"Sana Malik",phone:"0321-7654321",email:"sana@example.com",cnic:"61101-7654321-2",address:"F-10, Islamabad"}
    ];
    d.licences = [
      {id:1,customerId:1,licenseNo:"LHR-99881",expiry:"2027-04-30",status:"valid"},
      {id:2,customerId:2,licenseNo:"ISB-33210",expiry:"2026-01-15",status:"valid"}
    ];
    d.bookings = [
      {id:1,customerId:1,carId:2,ratePlanId:2,startDate:"2026-02-10",endDate:"2026-02-14",status:"confirmed",notes:"Airport pickup"},
      {id:2,customerId:2,carId:1,ratePlanId:1,startDate:"2026-03-02",endDate:"2026-03-05",status:"booked",notes:""}
    ];
    d.agreements = [
      {id:1,bookingId:1,startDate:"2026-02-10",endDate:"2026-02-14",terms:"Fuel same level, no off-road.",status:"active"}
    ];
    d.checklists = [
      {id:1,agreementId:1,date:"2026-02-10",fuelLevel:"Full",odometer:26500,damages:"None",condition:"Clean interior, minor scratch rear bumper"}
    ];
    d.drivers = [
      {id:1,name:"Bilal Hussain",phone:"0333-2223344",licenceNo:"LHR-55221",status:"available"}
    ];
    d.deposits = [
      {id:1,agreementId:1,amount:10000,status:"held",reason:""}
    ];
    d.fuelLogs = [
      {id:1,carId:2,date:"2026-02-10",litres:35,cost:11200,odometer:26500}
    ];
    d.maintenance = [
      {id:1,carId:4,date:"2026-01-20",type:"Brake pads + oil change",cost:24500,nextDue:"2026-07-20",status:"done"}
    ];
    d.insurance = [
      {id:1,carId:2,policyNo:"PK-AUTO-88123",provider:"Pak National Insurance",expiry:"2026-12-31",premium:38000,status:"active"}
    ];
    d.invoices = [
      {id:1,bookingId:1,number:"INV-0001",amount:30000,tax:5400,total:35400,status:"unpaid",reason:""}
    ];
    d.payments = [
      {id:1,invoiceId:1,date:"2026-02-10",amount:35400,method:"Bank transfer",status:"captured",reason:""}
    ];
    d.expenses = [
      {id:1,branchId:1,date:"2026-02-01",category:"Salaries",amount:185000,notes:"February staff salaries",status:"posted",reason:""}
    ];
    d.users = [
      {id:1,name:"Owner (Demo)",email:"owner@demo.com",role:"Owner",branchId:1,status:"active"},
      {id:2,name:"Agent (Demo)",email:"agent@demo.com",role:"Booking Agent",branchId:1,status:"active"},
      {id:3,name:"Driver (Demo)",email:"driver@demo.com",role:"Driver",branchId:1,status:"active"}
    ];
    d.plans = [
      {id:1,name:"Starter",pricePkr:6000,carsLimit:5,features:"1 branch, basic reports"},
      {id:2,name:"Business",pricePkr:12000,carsLimit:25,features:"3 branches, full reports"},
      {id:3,name:"Enterprise",pricePkr:25000,carsLimit:200,features:"Unlimited branches, API access"}
    ];
    d.tenants = [
      {id:1,name:"Raza Rent-a-Car",ownerEmail:"owner@demo.com",planId:1,status:"active"}
    ];
    d.subscriptions = [
      {id:1,tenantId:1,planId:1,startDate:"2026-01-01",endDate:"2026-12-31",status:"active",reason:""}
    ];
    d.subscriptionPayments = [
      {id:1,subscriptionId:1,date:"2026-01-01",amount:6000,method:"Card (demo)",status:"captured",reason:""}
    ];
    d.settings = [
      {id:1,key:"Business name",value:"Raza Rent-a-Car (Demo)"},
      {id:2,key:"Currency",value:"PKR"},
      {id:3,key:"Tax percent",value:"18"}
    ];
    d.notifications = [
      {id:1,title:"Licence expiring",message:"Sana Malik's licence expires 2026-01-15.",date:"2026-01-05",read:false}
    ];
    d.contactMessages = [
      {id:1,name:"Website visitor",email:"visitor@example.com",subject:"Weekly rate question",message:"Do you offer weekly discounts for sedans?",status:"new"}
    ];
    d.auditLog = [
      {id:1,at:new Date().toISOString(),user:"System",module:"system",action:"seed",detail:"Sample data loaded"}
    ];
    return d;
  }

  let data;
  try { data = JSON.parse(localStorage.getItem(KEY)) || seed(); }
  catch(e){ data = seed(); }
  if(!data.auditLog) data = seed();

  function save(){ localStorage.setItem(KEY, JSON.stringify(data)); }
  function list(m){ return (data[m] || []).slice(); }
  function get(m,id){ return list(m).find(r => String(r.id) === String(id)) || null; }
  function nextId(m){ return list(m).reduce((mx,r) => Math.max(mx, Number(r.id)||0), 0) + 1; }
  function currentUser(){ return localStorage.getItem("crs_role") || "Owner"; }

  function audit(module, action, detail){
    data.auditLog.unshift({ id:nextId("auditLog"), at:new Date().toISOString(),
      user:currentUser(), module:module, action:action, detail:detail });
  }

  function create(m, rec){
    rec.id = nextId(m);
    rec.createdAt = new Date().toISOString();
    data[m].push(rec);
    audit(m, "create", "Record #" + rec.id + " created");
    save();
    return rec;
  }

  function update(m, id, patch){
    const r = get(m, id);
    if(!r) return null;
    Object.assign(r, patch);
    audit(m, "update", "Record #" + id + " updated");
    save();
    return r;
  }

  /* Hard delete — only for modules flagged deletable in modules.js */
  function remove(m, id){
    data[m] = data[m].filter(r => String(r.id) !== String(id));
    audit(m, "delete", "Record #" + id + " deleted");
    save();
  }

  /* Soft cancel/reverse — protected records are never erased */
  function cancel(m, id, status, reason){
    const r = get(m, id);
    if(!r) return null;
    r.status = status;
    r.reason = reason || "";
    r.closedAt = new Date().toISOString();
    audit(m, status, "Record #" + id + " — reason: " + (reason || "not given"));
    save();
    return r;
  }

  function exportJSON(){ return JSON.stringify(data, null, 2); }
  function importJSON(text){
    const parsed = JSON.parse(text);
    MODULES.forEach(m => { if(!Array.isArray(parsed[m])) throw new Error("Missing section: " + m); });
    data = parsed;
    audit("system", "import", "Data imported from JSON file");
    save();
  }
  function reset(){ data = seed(); save(); }

  return { MODULES, list, get, create, update, remove, cancel, exportJSON, importJSON, reset };
})();