/* modules.js — one registry entry per module: fields, table columns, rules.
   Adding a module here automatically gives it list/form/detail/CRUD screens. */
const REGISTRY = [
  { key:"cars", title:"Cars", group:"Fleet", deletable:true,
    fields:[
      {k:"plate",l:"Plate number",t:"text",req:1},
      {k:"make",l:"Make",t:"text",req:1},
      {k:"model",l:"Model",t:"text",req:1},
      {k:"year",l:"Year",t:"number",req:1},
      {k:"categoryId",l:"Category",t:"ref",ref:"categories"},
      {k:"ratePlanId",l:"Rate plan",t:"ref",ref:"ratePlans"},
      {k:"branchId",l:"Branch",t:"ref",ref:"branches"},
      {k:"status",l:"Status",t:"select",opts:["available","rented","maintenance"]},
      {k:"odometer",l:"Odometer (km)",t:"number"}],
    cols:["plate","make","model","categoryId","status","odometer"] },

  { key:"categories", title:"Car Categories", group:"Fleet", deletable:true,
    fields:[
      {k:"name",l:"Name",t:"text",req:1},
      {k:"dailyRate",l:"Daily rate (PKR)",t:"number",req:1},
      {k:"description",l:"Description",t:"textarea"}],
    cols:["name","dailyRate","description"] },

  { key:"ratePlans", title:"Rate Plans", group:"Fleet", deletable:true,
    fields:[
      {k:"name",l:"Plan name",t:"text",req:1},
      {k:"dailyRate",l:"Daily rate (PKR)",t:"number",req:1},
      {k:"weeklyRate",l:"Weekly rate (PKR)",t:"number"},
      {k:"depositAmount",l:"Security deposit (PKR)",t:"number"},
      {k:"active",l:"Active",t:"select",opts:["true","false"]}],
    cols:["name","dailyRate","weeklyRate","depositAmount","active"] },

  { key:"maintenance", title:"Maintenance", group:"Fleet", deletable:true,
    fields:[
      {k:"carId",l:"Car",t:"ref",ref:"cars",req:1},
      {k:"date",l:"Date",t:"date",req:1},
      {k:"type",l:"Work done",t:"text",req:1},
      {k:"cost",l:"Cost (PKR)",t:"number",req:1},
      {k:"nextDue",l:"Next due",t:"date"},
      {k:"status",l:"Status",t:"select",opts:["scheduled","done"]}],
    cols:["carId","date","type","cost","status"] },

  { key:"insurance", title:"Insurance Renewals", group:"Fleet", deletable:true,
    fields:[
      {k:"carId",l:"Car",t:"ref",ref:"cars",req:1},
      {k:"policyNo",l:"Policy number",t:"text",req:1},
      {k:"provider",l:"Provider",t:"text",req:1},
      {k:"expiry",l:"Expiry date",t:"date",req:1},
      {k:"premium",l:"Premium (PKR)",t:"number"},
      {k:"status",l:"Status",t:"select",opts:["active","expired"]}],
    cols:["carId","policyNo","provider","expiry","status"] },

  { key:"bookings", title:"Bookings", group:"Rentals", deletable:true, bookingRule:true,
    fields:[
      {k:"customerId",l:"Customer",t:"ref",ref:"customers",req:1},
      {k:"carId",l:"Car",t:"ref",ref:"cars",req:1},
      {k:"ratePlanId",l:"Rate plan",t:"ref",ref:"ratePlans",req:1},
      {k:"startDate",l:"Start date",t:"date",req:1},
      {k:"endDate",l:"End date",t:"date",req:1},
      {k:"status",l:"Status",t:"select",opts:["booked","confirmed","completed","cancelled"]},
      {k:"notes",l:"Notes",t:"textarea"}],
    cols:["customerId","carId","startDate","endDate","status"] },

  { key:"agreements", title:"Rental Agreements", group:"Rentals", deletable:true,
    fields:[
      {k:"bookingId",l:"Booking",t:"ref",ref:"bookings",req:1},
      {k:"startDate",l:"Start date",t:"date",req:1},
      {k:"endDate",l:"End date",t:"date",req:1},
      {k:"terms",l:"Terms",t:"textarea"},
      {k:"status",l:"Status",t:"select",opts:["active","closed","cancelled"]}],
    cols:["bookingId","startDate","endDate","status"] },

  { key:"checklists", title:"Handover Checklists", group:"Rentals", deletable:true,
    fields:[
      {k:"agreementId",l:"Agreement",t:"ref",ref:"agreements",req:1},
      {k:"date",l:"Handover date",t:"date",req:1},
      {k:"fuelLevel",l:"Fuel level",t:"select",opts:["Full","Three quarter","Half","Quarter","Empty"]},
      {k:"odometer",l:"Odometer (km)",t:"number"},
      {k:"damages",l:"Existing damage",t:"textarea"},
      {k:"condition",l:"Overall condition",t:"textarea"}],
    cols:["agreementId","date","fuelLevel","odometer"] },

  { key:"returns", title:"Returns", group:"Rentals", deletable:true,
    fields:[
      {k:"agreementId",l:"Agreement",t:"ref",ref:"agreements",req:1},
      {k:"returnDate",l:"Return date",t:"date",req:1},
      {k:"odometer",l:"Odometer (km)",t:"number"},
      {k:"fuelLevel",l:"Fuel level",t:"select",opts:["Full","Three quarter","Half","Quarter","Empty"]},
      {k:"lateFee",l:"Late fee (PKR)",t:"number"},
      {k:"notes",l:"Notes",t:"textarea"}],
    cols:["agreementId","returnDate","odometer","lateFee"] },

  { key:"damageReports", title:"Damage Reports", group:"Rentals", deletable:true,
    fields:[
      {k:"carId",l:"Car",t:"ref",ref:"cars",req:1},
      {k:"agreementId",l:"Agreement",t:"ref",ref:"agreements"},
      {k:"date",l:"Date",t:"date",req:1},
      {k:"description",l:"Description",t:"textarea",req:1},
      {k:"cost",l:"Repair cost (PKR)",t:"number"},
      {k:"status",l:"Status",t:"select",opts:["open","repaired","charged"]}],
    cols:["carId","date","description","cost","status"] },

  { key:"deposits", title:"Security Deposits", group:"Rentals", deletable:false, verb:"Cancel", closedStatus:"refunded",
    fields:[
      {k:"agreementId",l:"Agreement",t:"ref",ref:"agreements",req:1},
      {k:"amount",l:"Amount (PKR)",t:"number",req:1},
      {k:"status",l:"Status",t:"select",opts:["held","refunded","forfeited","cancelled"]},
      {k:"reason",l:"Reason (auto)",t:"textarea",auto:1}],
    cols:["agreementId","amount","status","reason"] },

  { key:"fuelLogs", title:"Fuel Logs", group:"Rentals", deletable:true,
    fields:[
      {k:"carId",l:"Car",t:"ref",ref:"cars",req:1},
      {k:"date",l:"Date",t:"date",req:1},
      {k:"litres",l:"Litres",t:"number",req:1},
      {k:"cost",l:"Cost (PKR)",t:"number",req:1},
      {k:"odometer",l:"Odometer (km)",t:"number"}],
    cols:["carId","date","litres","cost","odometer"] },

  { key:"customers", title:"Customers", group:"People", deletable:true,
    fields:[
      {k:"name",l:"Full name",t:"text",req:1},
      {k:"phone",l:"Phone",t:"tel",req:1},
      {k:"email",l:"Email",t:"email"},
      {k:"cnic",l:"CNIC",t:"text",req:1},
      {k:"address",l:"Address",t:"textarea"}],
    cols:["name","phone","email","cnic"] },

  { key:"licences", title:"Licences", group:"People", deletable:true,
    fields:[
      {k:"customerId",l:"Customer",t:"ref",ref:"customers",req:1},
      {k:"licenseNo",l:"Licence number",t:"text",req:1},
      {k:"expiry",l:"Expiry date",t:"date",req:1},
      {k:"status",l:"Status",t:"select",opts:["valid","expired"]}],
    cols:["customerId","licenseNo","expiry","status"] },

  { key:"drivers", title:"Drivers", group:"People", deletable:true,
    fields:[
      {k:"name",l:"Name",t:"text",req:1},
      {k:"phone",l:"Phone",t:"tel",req:1},
      {k:"licenceNo",l:"Licence number",t:"text",req:1},
      {k:"status",l:"Status",t:"select",opts:["available","on trip","off duty"]}],
    cols:["name","phone","licenceNo","status"] },

  { key:"users", title:"Users & Roles", group:"People", deletable:true,
    fields:[
      {k:"name",l:"Name",t:"text",req:1},
      {k:"email",l:"Email",t:"email",req:1},
      {k:"role",l:"Role",t:"select",opts:["Owner","Booking Agent","Driver","Customer"]},
      {k:"branchId",l:"Branch",t:"ref",ref:"branches"},
      {k:"status",l:"Status",t:"select",opts:["active","disabled"]}],
    cols:["name","email","role","branchId","status"] },

  { key:"invoices", title:"Invoices", group:"Finance", deletable:false, verb:"Cancel", closedStatus:"cancelled",
    fields:[
      {k:"number",l:"Invoice number",t:"text",req:1},
      {k:"bookingId",l:"Booking",t:"ref",ref:"bookings",req:1},
      {k:"amount",l:"Amount (PKR)",t:"number",req:1},
      {k:"tax",l:"Tax (PKR)",t:"number"},
      {k:"total",l:"Total (PKR)",t:"number"},
      {k:"status",l:"Status",t:"select",opts:["unpaid","paid","cancelled"]},
      {k:"reason",l:"Reason (auto)",t:"textarea",auto:1}],
    cols:["number","bookingId","amount","total","status"] },

  { key:"payments", title:"Payments", group:"Finance", deletable:false, verb:"Reverse", closedStatus:"reversed",
    fields:[
      {k:"invoiceId",l:"Invoice",t:"ref",ref:"invoices",req:1},
      {k:"date",l:"Date",t:"date",req:1},
      {k:"amount",l:"Amount (PKR)",t:"number",req:1},
      {k:"method",l:"Method",t:"select",opts:["Cash","Bank transfer","Card (demo)"]},
      {k:"status",l:"Status",t:"select",opts:["captured","reversed"]},
      {k:"reason",l:"Reason (auto)",t:"textarea",auto:1}],
    cols:["invoiceId","date","amount","method","status"] },

  { key:"expenses", title:"Expenses", group:"Finance", deletable:false, verb:"Reverse", closedStatus:"reversed",
    fields:[
      {k:"branchId",l:"Branch",t:"ref",ref:"branches",req:1},
      {k:"date",l:"Date",t:"date",req:1},
      {k:"category",l:"Category",t:"text",req:1},
      {k:"amount",l:"Amount (PKR)",t:"number",req:1},
      {k:"notes",l:"Notes",t:"textarea"},
      {k:"status",l:"Status",t:"select",opts:["posted","reversed"]},
      {k:"reason",l:"Reason (auto)",t:"textarea",auto:1}],
    cols:["branchId","date","category","amount","status"] },

  { key:"tenants", title:"Tenants", group:"Platform", deletable:true,
    fields:[
      {k:"name",l:"Company name",t:"text",req:1},
      {k:"ownerEmail",l:"Owner email",t:"email",req:1},
      {k:"planId",l:"Plan",t:"ref",ref:"plans"},
      {k:"status",l:"Status",t:"select",opts:["active","suspended"]}],
    cols:["name","ownerEmail","planId","status"] },

  { key:"plans", title:"Plans", group:"Platform", deletable:true,
    fields:[
      {k:"name",l:"Plan name",t:"text",req:1},
      {k:"pricePkr",l:"Price (PKR / month)",t:"number",req:1},
      {k:"carsLimit",l:"Car limit",t:"number"},
      {k:"features",l:"Features",t:"textarea"}],
    cols:["name","pricePkr","carsLimit"] },

  { key:"subscriptions", title:"Subscriptions", group:"Platform", deletable:false, verb:"Cancel", closedStatus:"cancelled",
    fields:[
      {k:"tenantId",l:"Tenant",t:"ref",ref:"tenants",req:1},
      {k:"planId",l:"Plan",t:"ref",ref:"plans",req:1},
      {k:"startDate",l:"Start date",t:"date",req:1},
      {k:"endDate",l:"End date",t:"date",req:1},
      {k:"status",l:"Status",t:"select",opts:["active","cancelled"]},
      {k:"reason",l:"Reason (auto)",t:"textarea",auto:1}],
    cols:["tenantId","planId","startDate","endDate","status"] },

  { key:"subscriptionPayments", title:"Subscription Payments", group:"Platform", deletable:false, verb:"Reverse", closedStatus:"reversed",
    fields:[
      {k:"subscriptionId",l:"Subscription",t:"ref",ref:"subscriptions",req:1},
      {k:"date",l:"Date",t:"date",req:1},
      {k:"amount",l:"Amount (PKR)",t:"number",req:1},
      {k:"method",l:"Method",t:"select",opts:["Card (demo)","Bank transfer"]},
      {k:"status",l:"Status",t:"select",opts:["captured","reversed"]},
      {k:"reason",l:"Reason (auto)",t:"textarea",auto:1}],
    cols:["subscriptionId","date","amount","status"] },

  { key:"branches", title:"Branches", group:"Platform", deletable:true,
    fields:[
      {k:"name",l:"Branch name",t:"text",req:1},
      {k:"city",l:"City",t:"text",req:1},
      {k:"phone",l:"Phone",t:"tel"},
      {k:"address",l:"Address",t:"textarea"}],
    cols:["name","city","phone"] },

  { key:"settings", title:"Settings", group:"Platform", deletable:true,
    fields:[
      {k:"key",l:"Setting",t:"text",req:1},
      {k:"value",l:"Value",t:"text",req:1}],
    cols:["key","value"] },

  { key:"notifications", title:"Notifications", group:"System", deletable:true,
    fields:[
      {k:"title",l:"Title",t:"text",req:1},
      {k:"message",l:"Message",t:"textarea",req:1},
      {k:"date",l:"Date",t:"date",req:1},
      {k:"read",l:"Read",t:"select",opts:["true","false"]}],
    cols:["title","date","read"] },

  { key:"contactMessages", title:"Contact Messages", group:"System", deletable:true,
    fields:[
      {k:"name",l:"From",t:"text",req:1},
      {k:"email",l:"Email",t:"email",req:1},
      {k:"subject",l:"Subject",t:"text",req:1},
      {k:"message",l:"Message",t:"textarea",req:1},
      {k:"status",l:"Status",t:"select",opts:["new","replied"]}],
    cols:["name","email","subject","status"] },

  { key:"auditLog", title:"Audit Log", group:"System", deletable:false, readOnly:true,
    fields:[
      {k:"at",l:"When",t:"text"},
      {k:"user",l:"User",t:"text"},
      {k:"module",l:"Module",t:"text"},
      {k:"action",l:"Action",t:"text"},
      {k:"detail",l:"Detail",t:"text"}],
    cols:["at","user","module","action","detail"] }
];

const MOD = Object.fromEntries(REGISTRY.map(m => [m.key, m]));
const GROUPS = ["Fleet","Rentals","People","Finance","Platform","System"];