// W7 Customer account management: narration, on-screen captions and what happens in the app.
// {1}, {2}... in the narration mark the word on which step 1, 2... lands.
// Steps: c click · t type [sel,text] · v set a value [sel,value] · h highlight · m move cursor · s scroll to · x run JS · z zoom (selector, 0 = full screen)
const R='.left-rail ',nav=a=>R+`[data-action="nav:${a}"]`,mod=n=>R+`[data-module-toggle="${n}"]`,A=a=>`[data-action="${a}"]`;
const row=(t,a='')=>`#tableArea tr:has-text("${t}") ${a}`,L='[data-action^="detail:"]';
const F=n=>`#customerForm [name=${n}]`,NEXT='#customerForm button[type=submit]',FORM='#customerForm';
const TAB=n=>`.sheet-nav [data-action="x-section:${n}"]`,PANEL='.sheet-layout .sheet-panel',tr=t=>`.sheet-panel tbody tr:has-text("${t}")`;
module.exports=[
{ch:'Add customer',line:'From first contact to a live account',beats:[
 {say:"This is customer account management in Racknap Easy. We'll add a new customer, then open their profile, and read their products, invoices, orders, and ledger. {1} Everything starts under accounts, {2} in the customer list.",cap:['Add customer','Start in the customer list','Every account, in one place'],do:[{c:mod('Accounts')},{c:nav('customers')}]},
 {say:"{1} Select add customer. The form has six short sections. {2} Start with the main contact. Nina Patel, at Harborline Dental.",cap:['Add customer','Personal details','Who is your main contact?'],do:[{c:'#main [data-action="new:customer"]'},[{t:[F('email'),'nina.patel@harborlinedental.example.com'],z:FORM},{t:[F('first'),'Nina']},{t:[F('last'),'Patel']}]]},
 {say:"{1} Set a password for the account, {2} and add a phone number. If something's missing, or a number isn't complete, the form tells you before you save.",cap:['Add customer','Password and phone','Fields with a star are required'],do:[[{t:[F('password'),'Harbor-2026!']},{t:[F('confirmPassword'),'Harbor-2026!']}],{t:[F('mobile'),'(617) 555-0142']}]},
 {say:"{1} Next, {2} the company name, {3} and then the address. It's worth getting this right the first time, because Harborline's invoices will use the same company name and address.",cap:['Add customer','Company and address','These details appear on every invoice'],do:[{c:NEXT},{t:[F('company'),'Harborline Dental']},[{c:NEXT},{t:[F('address'),'48 Harbor Street']},{t:[F('city'),'Boston']},{t:[F('region'),'MA']},{t:[F('postal'),'02110']}]]},
 {say:"{1} In billing details, {2} add the address that should receive invoices. {3} Payment terms are set to net thirty, and you can change them for each customer.",cap:['Add customer','Billing details','Billing email and payment terms'],do:[{c:NEXT},{t:[F('billingEmail'),'billing@harborlinedental.example.com']},{h:F('terms')}]},
 {say:"{1} Then choose an account manager, {2} so everyone knows who looks after this customer. {3} Save.",cap:['Add customer','Assign an account manager','One clear owner for every account'],do:[{c:NEXT},{v:[F('manager'),'Alex Morgan']},{c:'[data-cust-save]'}]},
 {say:"{1} Harborline Dental is now at the top of your customer list. The account is active, and ready for its first order.",cap:['Add customer','The account is live','Active, and ready to order'],do:[{z:0,h:'#tableArea tbody tr:has-text("Harborline")'}]},
]},
{ch:'Profile',line:'The whole relationship on one page',beats:[
 {say:"Now let's move ahead two months, once Harborline has been buying from you. {1} Here's the same customer, now with two subscriptions. {2} Select the name to open the profile.",cap:['Profile','Two months later','Same customer, now with history'],do:[{x:'LATER()',h:'#tableArea tbody tr:has-text("Harborline")'},{c:row('Harborline',L)}]},
 {say:"{1} At the top, the current balance: two hundred and sixteen dollars, on one unpaid invoice. {2} Beside it, the account manager. {3} And below, the contact details you entered. Need to correct something? Select edit.",cap:['Profile','The overview','Balance, account manager and contact details'],do:[{h:'.sheet-grid > :nth-child(1)',z:'.sheet-grid > :nth-child(1)'},{z:0,h:'.sheet-panel:has(h2:text-is("Account manager"))'},{h:'.sheet-panel:has(h2:text-is("Customer details"))'}]},
]},
{ch:'Products',line:'What they have, and what they pay',beats:[
 {say:"First, what does Harborline have? {1} Open subscriptions to see their products. {2} Microsoft 365 Business Premium, and Acronis Cyber Protect. Both are active, and both renew in November.",cap:['Products','Active subscriptions','Plans, status and renewal dates'],do:[{c:TAB('Subscriptions')},{h:PANEL,z:PANEL}]},
 {say:"{1} The pricing tab adds the detail behind each one: {2} eighteen licenses of each product, the price per license, and the billing cycle.",cap:['Products','Licenses and pricing','18 licenses each, billed monthly'],do:[{z:0,c:TAB('Pricing')},{h:PANEL,z:PANEL}]},
]},
{ch:'Invoices',line:'What was billed, and what is due',beats:[
 {say:"Next, let's see what they've been billed. {1} Open invoices. {2} There are four so far. Three are paid, {3} and one is still open.",cap:['Invoices','Every invoice, with its status','Three paid, one still open'],do:[{c:TAB('Invoices')},{h:PANEL,z:PANEL},{h:tr('Unpaid')}]},
 {say:"{1} Open it for the full invoice. {2} It shows the issue date and the due date, {3} then the product, the quantity, and the total. {4} When you're done, go back to the profile.",cap:['Invoices','Inside the invoice','Dates, items and total'],do:[{c:tr('Unpaid')+' '+L,z:0},{h:'.sheet-stack > :nth-child(1) .sheet-grid'},{h:'.sheet-panel:has(.sheet-total)',s:'.sheet-panel:has(.sheet-total)'},{s:0,c:A('x-back')}]},
]},
{ch:'Orders',line:'What they bought, and where it stands',beats:[
 {say:"Now, what have they bought, and has it been delivered? {1} Orders has the answer. {2} The first two are provisioned. {3} The newest, for five Copilot licenses, is still processing.",cap:['Orders','Track every order','Provisioned, or still processing'],do:[{c:TAB('Orders')},{h:PANEL,z:PANEL},{h:tr('Processing')}]},
 {say:"{1} Open the order, {2} and you'll see the status, {3} the items, and the total. So if Nina calls to ask, you already have the answer.",cap:['Orders','Inside the order','Status, items and total'],do:[{c:tr('Processing')+' '+L,z:0},{h:'.sheet-panel:has(h2:text-is("Order details"))'},{h:'.sheet-panel:has(h2:text-is("Order items"))',s:'.sheet-panel:has(h2:text-is("Order items"))'}]},
]},
{ch:'Ledger',line:'Every charge and every payment',beats:[
 {say:"The last stop is the ledger, where everything adds up. {1} Go back to the profile, {2} and open it. {3} Each invoice has its own line. Debit is what you billed. Credit is what they paid. Balance is what's left.",cap:['Ledger','Read the customer ledger','Billed, paid and still to pay'],do:[{s:0,c:A('x-back')},{c:TAB('Ledger')},{h:PANEL,z:PANEL}]},
 {say:"{1} Three lines are settled, at zero. {2} One still has two hundred and sixteen dollars to pay. {3} And that's the same balance you saw on the overview. The numbers always agree.",cap:['Ledger','One balance, everywhere','The ledger matches the overview'],do:[{m:'.sheet-panel tbody tr:nth-child(3) td:nth-child(4)'},{h:'.sheet-panel tbody tr:nth-child(1)'},{z:0,c:TAB('Overview')}]},
 {say:"{1} So that's customer account management. You added a customer, and read their products, invoices, orders, and ledger, all from one profile. Thanks for watching.",cap:['Racknap Easy','One profile, the full picture','Products, invoices, orders and ledger'],do:[{h:'.sheet-grid > :nth-child(1)'}]},
]},
];
