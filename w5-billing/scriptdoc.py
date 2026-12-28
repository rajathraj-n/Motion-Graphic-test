"""Writes the script as Word and Markdown, with the real times from work/plan.json."""
import json,re,subprocess
from docx import Document
from docx.shared import Pt,Cm,RGBColor
from docx.enum.section import WD_ORIENT
from docx.oxml.ns import qn
from docx.oxml import OxmlElement
P=json.load(open('work/plan.json'));C=json.loads(subprocess.check_output(['node','-e','console.log(JSON.stringify(require("./script.js").map(c=>({ch:c.ch,line:c.line,beats:c.beats.map(b=>({say:b.say,cap:b.cap}))}))))']))
ACT=["Dashboard. The pointer moves to the page title.","Open Billing, then Orders. The view zooms in on the list. Highlight Commercial status, then Fulfillment.","Highlight one order for each status: pending, processing, provisioned, failed.","Click the Failed tab. One order remains. Click All to go back.",
"Open Proforma invoices. Highlight the list.","Open Lakeshore Realty's proforma. Highlight the plan line, then Valid until.","Click Open linked order. Highlight Pending, then the order items with 8% sales tax.","Click Approve order. Highlight the amount and Generate invoice: Yes. Confirm. The order shows Approved and Processing.","Open Invoices. Highlight INV-2026-424: $648.00, due 12/17/2026, Unpaid.",
"Open the invoice. Highlight the invoice details, then Bill to.","Zoom to the invoice items. Highlight $600.00, then sales tax $48.00, then total $648.00.","Back to the list. Open INV-2026-404, Cascade Cloud Services. Highlight the totals with 0% tax.","Reports, Billing, Profitability Analysis. The table scrolls to net sales, cost and gross profit.",
"Back to INV-2026-424. Scroll to the end and highlight Print / save PDF.","The print window opens with the clean invoice. Zoom to the items and total. Click Save.","In the invoice list, tick the invoice, click Generate reference number, confirm. The compliance page shows REF-01, Generated.","Click the Unpaid tab, then Export. The export window shows four matching records.",
"Switch to the customer panel, Andrew Taylor. Highlight Amount due: $648.00.","Open Invoices: only his two. Highlight the unpaid one and open it.","Scroll to the end. Highlight Print / save PDF.","Click Pay now. Check $648.00 and the saved card. Click Pay $648.00. The invoice shows Paid, with the paid date.",
"Back to the admin side. The invoice shows Paid. Open Receipts and highlight RC-INV-2026-424.","Invoices. Highlight Hudson Trading Co., $312.50, Overdue. Open the row menu, Review payment, check, Record payment.","The row now shows Paid. Open Receipts and highlight its new receipt.","Accounts, Customer list, Lakeshore Realty, Ledger. Highlight debit, credit and a balance of $0.00.","Back to the dashboard. Closing card, then the logo."]
f=lambda s:'%d:%02d'%(s//60,int(s)%60);clean=lambda s:re.sub(r'\s+',' ',re.sub(r'\{\d\}','',s)).strip()
caps=iter(P['caps']);acts=iter(ACT);rows=[]
assert len(ACT)==len(P['caps'])
for ci,c in enumerate(C):rows.append((c,[(next(caps),clean(b['say']),next(acts),b['cap']) for b in c['beats']]))
md=['# W5 Order to invoice to payment','',f'Billing walkthrough · {f(P["total"])} · six chapters · voice-over · with text and no text','','The with-text and no-text versions share the same voice, timing and screens. The on-screen text below appears only in the with-text version.','']
for ci,(c,bs) in enumerate(rows):
    md+=[f'## {ci+1}. {c["ch"]}: {c["line"]} ({f(P["chapters"][ci][0])})','','| Time | On screen | Voice-over | On-screen text |','|---|---|---|---|']
    md+=[f'| {f(k[0])} | {a} | {s} | **{q[1]}**<br>{q[2]} |' for k,s,a,q in bs]+['']
open('final/W5 Order to invoice to payment script.md','w').write('\n'.join(md))
d=Document();s=d.sections[0];s.orientation=WD_ORIENT.LANDSCAPE;s.page_width,s.page_height=Cm(27.94),Cm(21.59);s.left_margin=s.right_margin=Cm(1.8);s.top_margin=s.bottom_margin=Cm(1.6)
st=d.styles['Normal'];st.font.name='Arial';st.font.size=Pt(10)
for n,z in(('Title',22),('Heading 1',14)):
    x=d.styles[n];x.font.name='Arial';x.font.size=Pt(z);x.font.color.rgb=RGBColor(0x21,0x1e,0x1e);x.element.rPr.rFonts.set(qn('w:asciiTheme'),'');[x.element.rPr.rFonts.attrib.pop(k) for k in list(x.element.rPr.rFonts.attrib) if 'Theme' in k]
d.add_paragraph('W5 Order to invoice to payment',style='Title');d.add_paragraph(md[2]);d.add_paragraph(md[4])
W=[Cm(1.6),Cm(7.4),Cm(10.2),Cm(5.1)]
def shade(c,h):e=OxmlElement('w:shd');e.set(qn('w:val'),'clear');e.set(qn('w:fill'),h);c._tc.get_or_add_tcPr().append(e)
for ci,(c,bs) in enumerate(rows):
    d.add_heading(f'{ci+1}. {c["ch"]}: {c["line"]} ({f(P["chapters"][ci][0])})',1);t=d.add_table(rows=1,cols=4);t.style='Table Grid';t.autofit=False
    for cell,x in zip(t.rows[0].cells,('Time','On screen','Voice-over','On-screen text')):cell.paragraphs[0].add_run(x).bold=True;shade(cell,'FBE3D8')
    h=OxmlElement('w:tblHeader');t.rows[0]._tr.get_or_add_trPr().append(h)
    for k,s_,a,q in bs:
        r=t.add_row();r._tr.get_or_add_trPr().append(OxmlElement('w:cantSplit'));v=r.cells;v[0].text=f(k[0]);v[1].text=a;v[2].text=s_;v[3].paragraphs[0].add_run(q[1]).bold=True;v[3].add_paragraph(q[2])
    for col,w in zip(t.columns,W):col.width=w
    for r in t.rows:
        for cell,w in zip(r.cells,W):cell.width=w
d.save('final/W5 Order to invoice to payment script.docx')
