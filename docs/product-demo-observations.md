# Product demo workflow results — 2 December 2026

The user supplied signed-in demo accounts and then explicitly asked for realistic software use. We performed bounded, labelled demo workflows rather than stopping at screen inspection. Only factualtechnologies.tech source was edited. The software applications' source, settings and deployment were not edited. No money was spent, no real payment was collected and no external message was sent.

## Actual records created and left for review

| Product | Record | Verified result | Remaining state |
| --- | --- | --- | --- |
| JewelFlows | QB-12, internal ID 14 | Saved and reopened Draft; labelled FT DEMO 20261202 | Draft retained; no payment or issuance |
| SancharOne | JPR26CN000019, internal ID 23 | New booking saved; Consignment Enquiry readback confirmed Booked and reference FT-DEMO-20261202 | Booked, not billed, not dispatched/delivered |
| RestroOne | Table 1, GF-01/1, kitchen ticket 16 | Guest QR order reached Ready through Accepted and Preparing; guest page also showed Ready | Ticket retained Ready, table unpaid/unsettled; recipe stock consumed |

Existing orders and existing customer/financial records were not edited. SancharOne's new booking uses existing demo party master records; those parties are not identified in public copy or the captured image and are not customer endorsements. Do not delete or financially settle test records automatically as cleanup.

## JewelFlows: bill entry → review → Save Draft → persisted detail

- User-facing route /quick-bills/create; manual customer name and item explicitly labelled FT DEMO 20261202. No phone or address entered.
- Gross 8.500 g minus stone 0.200 g produced net 8.300 g.
- Selected 22K gold; fictional pure-metal rate 14,000 per gram; fixed making 1,000; wastage/other charges zero. Displayed subtotal 107,516.67.
- Review and payment panel: selected 3% tax produced 3,225.50, grand total 110,742.17, paid zero. These are configured demo values, not market rates, a legal tax recommendation or actual funds.
- Save Draft produced QB-12. Reopening /quick-bills/14 showed Draft, 22K item, gross/net/rate/making and matching totals. No payment rows. No Issue Quick Bill action used.
- Inspected stock register and POS catalogue; no tagged item sale, stock deduction or invoice posting tested.
- Important limitation for the owner: reopened edit screen showed a 24K selector while the saved detail and summary retained 22K. No resave was done. Do not describe editing/purity selection across reloads as validated. Product source remains untouched.
- Evidence screenshot is a native region capture of saved detail, excluding the editor and default legal terms. No customer data is present; the name is the fictional test label.

## SancharOne: booking entry → generated LR → enquiry readback

- New consignment dialog was filled with Jaipur to Chennai, existing demo consignor/consignee/billing parties, payment To be billed, fictional freight 500, advance blank.
- Customer reference FT-DEMO-20261202, explicit demo-only remarks/no shipment/payment. Sample item, packing Box, packages 2, quantity 10, weight per piece 5 produced actual and charged weight 50 kg. Fictional source invoice reference/value entered; no e-way bill or vehicle details.
- Save returned Consignment JPR26CN000019 saved. Readback through /ConsignmentEnquiry showed Booked, Not billed yet, Not delivered POD, no subsequent transport documents, demo reference, 50 kg item line and Booked history.
- Did not dispatch, generate freight invoice/receipt, move godown stock, upload POD or deliver this new booking.
- Separately inspected an older demo record with movement and linked-document history; these older events are explicitly described as inspected, not performed.
- Owner note: enquiry summary labelled quantity 10 as Packages, while item row showed 2 BOX / quantity 10. Public copy asserts verified 50 kg, not a reconciled package-count summary. No product fix attempted.
- Screenshot is native region capture of the new Booked summary, excluding parties and tax identifiers. Freight 500 is test data, not software pricing.

## RestroOne: guest menu → kitchen transitions → guest readback → ingredient ledger

- Opened Table 1 from floor plan, inspected QR entry, then opened its guest menu. The guest route token is deliberately omitted from deliverables/public copy.
- Added one Aloo Paratha at demo menu price 140; submitted with name and kitchen note FT DEMO 20261202, explicitly no real food order. No phone, card, payment or waiter/bill request used.
- Send to the kitchen returned GF-01/1. Staff display showed the same dish, table and label. Only this ticket was advanced Accepted → Preparing → Ready; existing FC-02/1 ticket was untouched.
- Reloaded guest order page showed Ready for GF-01/1.
- Recipe detail showed Butter 0.015 KG per portion. Main Store Butter before was 120.000 KG; after Ready it was 119.985 KG.
- Stock ledger explicitly recorded Kitchen Consumption −0.015, balance 119.985, reason GF-01/1 — Aloo Paratha. This ties the observed movement to the demo ticket, beyond a simple before/after coincidence.
- Only this ingredient was reconciled. No claim that every ingredient, every outlet configuration or all accounting is validated.
- Not performed: Served, settlement, payment, day close, printing, export, external notifications, delivery integration or offline test. Order remains Ready and table unpaid; recipe stock changes remain as demo evidence.

## Public screenshots prepared

Original browser captures, with native regional capture where indicated; no redrawing, generated UI or pixel alteration.

| File | Size | Content |
| --- | --- | --- |
| /products/demo-2026-12-02/jewelflows-saved-draft.jpg | 1660 × 380 | Saved labelled draft item and configured totals |
| /products/demo-2026-12-02/sancharone-booked.jpg | 1050 × 340 | Newly saved LR status and separate billing/POD summaries, no parties |
| /products/demo-2026-12-02/restroone-ready.jpg | 1920 × 925 | Demo ticket in Ready, labelled test note; existing ticket unchanged |

An additional guest-side Ready screenshot is in the conversation report assets. Demonstration prices, weights, stock balances, ticket ages and record IDs are not customer success metrics. Demo locations do not replace the company's Kutch operating location.

## Company-site use and measurement

Each existing product page now has a dated three-step walkthrough, real screenshot, explicit test scope and a full-size view link. Software schema points to actual capture, while the older illustrative hero remains labelled. Full text summary includes the same observations and limits. No new thin keyword routes were created.

This supplies original, verifiable product material for buyer evaluation. It does not establish search ranking gains. All website changes remain local/uncommitted; no push or deployment. Follow existing company Search Console product-page measurements after approved publication.
