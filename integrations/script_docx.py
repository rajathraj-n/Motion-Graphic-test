"""Scene-by-scene script as Word: python3 script_docx.py. Wording from script.js, times from work/plan.json, screen actions from SCREEN below."""
import json,re,subprocess
from docx import Document
from docx.shared import Pt,Inches,RGBColor
from docx.enum.section import WD_ORIENT
from docx.oxml.ns import qn
from docx.oxml import OxmlElement
SCREEN=[
"Business overview dashboard. Scroll down and zoom in on the Vendor connections panel. Highlight Amazon: Sync error.",
"Back to the full screen. Open PIM, then Integration hub. Highlight the list of eight vendors.",
"Open Vendor management and click Add vendor. Zoom in on the form. Type Adobe. Highlight Relationship, then Configuration owner.",
"Click Continue, then Create vendor. Highlight the details: Not connected, last sync Never.",
"Click Run synchronization. In the list, highlight Adobe: Connected, 10:00 AM.",
"Click the Sync error tab. Only Amazon remains. Open it, zoom in on the details, and click Run synchronization.",
"Clear the filter. Highlight all nine vendors, each one Connected.",
"Open Products & listings, then the NCE group, then Microsoft 365 Business Premium.",
"Open the SKU integration settings tab and zoom in. Highlight Vendor plan ID, then Integration SKU. Change Provisioning mode from Manual to Automatic. Click Update.",
"Open Billing, then Orders. Click the Failed tab. Open order ORD-2026-032, Lakeshore Realty, $660.00.",
"Click Review provisioning retry. Highlight the details: same request, no new order. Click Retry provisioning. Highlight Fulfillment: Provisioned.",
"Open Reports, then Reconciliation report. Choose Microsoft as the vendor.",
"Click Upload Distributor/Vendor Subscriptions. Set the source to TD SYNNEX, choose the CSV file and click Upload. Click Run Reconciliation.",
"Zoom in on the totals: 8 in scope, 6 in sync, 1 field mismatch, 1 missing in RackNap. Scroll down. Highlight Atlas Consulting (55 and 50 licenses), then Summit Technologies.",
"Open Imports & Migration, then Import CSV. Zoom in and choose the file crm-customers.csv.",
"Highlight the column mapping, then the rows: three Ready, one Error. Click Import valid rows. In the customer list, highlight the three new customers.",
"Open Billing, then Invoices. Click Export. Zoom in and highlight Download CSV.",
"Open Imports & Migration, then Operations overview. Click Activity & audit. Zoom in and highlight the history.",
"Open PIM, then Integration hub. Highlight the list. Every vendor is connected.",
]
P=json.load(open('work/plan.json'));C=json.loads(subprocess.check_output(['node','-e','console.log(JSON.stringify(require("./script.js").map(c=>({ch:c.ch,line:c.line,b:c.beats.map(b=>[b.say,b.cap])}))))']))
f=lambda t:'%d:%02d'%(int(t)//60,int(t)%60)
say=lambda t:re.sub(r'\s+',' ',re.sub(r'\{\d\}','',t)).strip().replace('P I M','PIM').replace('N C E','NCE').replace('T D Synnex','TD SYNNEX')
assert len(SCREEN)==len(P['caps'])==sum(len(c['b']) for c in C)
d=Document();s=d.sections[0];s.orientation=WD_ORIENT.LANDSCAPE;s.page_width,s.page_height=Inches(11),Inches(8.5)
s.left_margin=s.right_margin=s.top_margin=s.bottom_margin=Inches(.75)
def font(st,size,bold=False,color=None,before=0,after=0):
    st.font.name='Arial';st.font.size=Pt(size);st.font.bold=bold;st.element.get_or_add_rPr().get_or_add_rFonts().set(qn('w:eastAsia'),'Arial')
    for a in ('asciiTheme','hAnsiTheme','eastAsiaTheme','cstheme'):st.element.rPr.rFonts.attrib.pop(qn('w:'+a),None)
    if color:st.font.color.rgb=RGBColor.from_string(color)
    st.paragraph_format.space_before=Pt(before);st.paragraph_format.space_after=Pt(after)
font(d.styles['Normal'],10.5,after=4);font(d.styles['Title'],24,True,'211E1E',after=4);font(d.styles['Heading 1'],14,True,'C2491A',16,6);d.styles['Heading 1'].paragraph_format.keep_with_next=True
b=d.styles['Title'].element.pPr.find(qn('w:pBdr'))
if b is not None:d.styles['Title'].element.pPr.remove(b)
WID=[.6,.95,2.75,3.35,1.85]
def shade(c,h):e=OxmlElement('w:shd');e.set(qn('w:val'),'clear');e.set(qn('w:color'),'auto');e.set(qn('w:fill'),h);c._tc.get_or_add_tcPr().append(e)
def put(c,parts):
    for i,(t,bold,it) in enumerate(parts):
        p=c.paragraphs[0] if i==0 else c.add_paragraph();p.paragraph_format.space_after=Pt(2);r=p.add_run(t);r.bold=bold;r.italic=it
n=0
def table(rows):
    global n
    t=d.add_table(1,5);t.style='Table Grid';t.autofit=False
    m=OxmlElement('w:tblCellMar')
    for k,v in(('top',50),('left',90),('bottom',50),('right',90)):e=OxmlElement('w:'+k);e.set(qn('w:w'),str(v));e.set(qn('w:type'),'dxa');m.append(e)
    t._tbl.tblPr.append(m)
    for c,h in zip(t.rows[0].cells,('Scene','Time','What we see','Voice-over','Text on screen')):put(c,[(h,True,False)]);shade(c,'FDE3D7')
    e=OxmlElement('w:tblHeader');t.rows[0]._tr.get_or_add_trPr().append(e)
    for a,z,scr,vo,txt,card in rows:
        n+=1;r=t.add_row();r._tr.get_or_add_trPr().append(OxmlElement('w:cantSplit'))
        for c,x in zip(r.cells,([(str(n),True,False)],[(f(a)+' – '+f(z),False,False)],[(scr,False,False)],vo,txt)):
            put(c,x)
            if card:shade(c,'F6F3F1')
    for i,w in enumerate(WID):
        t.columns[i].width=Inches(w)
        for c in t.columns[i].cells:c.width=Inches(w)
NONE=[('None',False,True)];NEXT=[('The next scene’s voice-over begins over this card.',False,True)]
LAB={0:'WALKTHROUGH'}
d.add_paragraph('W11 Integrations & vendor connections',style='Title')
d.add_paragraph(f'Scene-by-scene script · {f(P["total"])} · six chapters · voice-over')
d.add_paragraph('The with-text and no-text versions share the same voice, timing and screens. “Text on screen” appears only in the with-text version. That version also shows a progress bar with the six chapter names. Times are from the 720p preview. Shaded rows are logo and title cards.')
k=0
for ci,c in enumerate(C):
    a,l,_=P['cards'][ci];d.add_paragraph(f'Chapter {ci+1}. {c["ch"]}: {c["line"]}',style='Heading 1');rows=[]
    nxt=P['caps'][k][0]
    if ci==0:
        rows.append((0,a,'RackNap Easy logo animation.',NONE,NONE,1))
        rows.append((a,nxt,'Opening title card on the dark background.',NEXT,[('WALKTHROUGH',False,False),('Integrations & vendor connections',True,False),('  ·  '.join(x['ch'] for x in C),False,False)],1))
    else:rows.append((a,nxt,'Chapter card. The app screen tilts back and dims.',NEXT,[(f'CHAPTER {ci+1} OF 6',False,False),(c['ch'],True,False),(c['line'],False,False)],1))
    for sy,cap in c['b']:
        x=P['caps'][k];assert x[3]==cap;rows.append((x[0],x[1],SCREEN[k],[(say(sy),False,False)],[(cap[0].upper(),False,False),(cap[1],True,False),(cap[2],False,False)],0));k+=1
    if ci==len(C)-1:
        E=P['end']+P['endc'];rows.append((P['end'],E,'Closing card. The app screen tilts back and dims.',NONE,[('THANK YOU FOR WATCHING',False,False),('Every vendor, connected.',True,False),('Orders and records in step',False,False)],1));rows.append((E,P['total'],'RackNap Easy logo animation.',NONE,NONE,1))
    table(rows)
d.core_properties.title='W11 Integrations & vendor connections: script';d.core_properties.author='';d.save('final/W11 Integrations & vendor connections script.docx');print(n,'scenes')
