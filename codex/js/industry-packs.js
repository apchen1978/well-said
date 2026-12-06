// 行業字彙包：四個主題各 30 筆，格式沿用 phrases.js 的搭配詞。
// 每筆：[片語, 中文, 英文例句, 例句中文, 挖空關鍵字]（關鍵字在例句裡剛好出現一次）。
// 內容為本站原創整理，非 ETS 官方題目或字表；美式拼法為準，英式常見差異附註於中文說明。

export const PACKS = [
  {
    id: "trade",
    title: "貿易與出口",
    blurb: "報價、詢價、交期、付款條件、FOB／CIF、打樣、驗貨、報關、出貨延誤與補件。",
    items: [
      [
        "request a quote",
        "詢價、請求報價",
        "Could you request a quote for both sea and air freight before Friday?",
        "能否在週五前同時詢一下海運與空運的報價？",
        "quote"
      ],
      [
        "issue a pro forma invoice",
        "開立形式發票（PI）",
        "Once you confirm the quantities, we will issue a pro forma invoice for your deposit.",
        "等您確認數量後，我們就會開立形式發票讓您安排訂金。",
        "pro forma"
      ],
      [
        "quote on an FOB basis",
        "以 FOB 條件報價（船上交貨）",
        "We normally quote on an FOB basis from the nearest port unless you need CIF.",
        "除非您需要 CIF，否則我們通常以最近港口 FOB 條件報價。",
        "basis"
      ],
      [
        "cover freight and insurance",
        "涵蓋運費與保險（如 CIF 條件）",
        "Under CIF terms, our price will cover freight and insurance to the destination port.",
        "在 CIF 條件下，我們的報價會包含運至目的港的運費與保險。",
        "insurance"
      ],
      [
        "confirm the lead time",
        "確認交期／備貨天數",
        "Please confirm the lead time for repeat orders so we can plan our seasonal restock.",
        "請確認返單的交期，方便我們安排換季補貨。",
        "lead time"
      ],
      [
        "extend the validity period",
        "延長報價有效期",
        "Could we extend the validity period of this quotation until our board meets next week?",
        "這份報價單的有效期能否延長到我們下週董事會開完？",
        "validity"
      ],
      [
        "negotiate payment terms",
        "洽談付款條件",
        "We are open to negotiating payment terms after completing two smooth shipments together.",
        "雙方順利完成兩批出貨後，我們可以再談更彈性的付款條件。",
        "negotiating"
      ],
      [
        "open a letter of credit",
        "開立信用狀（L/C）",
        "Our bank will open a letter of credit within five business days of contract signing.",
        "簽約後五個工作天內，我們的銀行就會開立信用狀。",
        "credit"
      ],
      [
        "approve the pre-production sample",
        "核准產前樣（PP sample）",
        "Production will begin as soon as your team approves the pre-production sample.",
        "貴司團隊一核准產前樣，我們就會立刻排產。",
        "pre-production"
      ],
      [
        "revise the prototype",
        "修改打樣／原型",
        "We need to revise the prototype handle before locking the final tooling drawing.",
        "在鎖定最終開模圖面之前，我們還得修改打樣的握把。",
        "prototype"
      ],
      [
        "absorb the tooling cost",
        "吸收開模費用",
        "If annual volume reaches our agreed tier, we can absorb the tooling cost.",
        "若年採購量達到約定級距，我們可以吸收開模費。",
        "tooling"
      ],
      [
        "arrange a pre-shipment inspection",
        "安排出貨前驗貨（PSI）",
        "Please let us know when the goods are packed so we can arrange a pre-shipment inspection.",
        "貨物裝箱完成後請通知我們，方便安排出貨前驗貨。",
        "inspection"
      ],
      [
        "pass quality control",
        "通過品管檢驗（QC）",
        "Every batch must pass quality control before we release it to the forwarder.",
        "每一批貨都必須通過品管檢驗，我們才會放貨給貨代。",
        "control"
      ],
      [
        "book container space",
        "訂艙、預訂貨櫃艙位",
        "Because peak season is approaching, we advise booking container space two weeks early.",
        "旺季將近，我們建議提前兩週訂艙。",
        "container"
      ],
      [
        "consolidate the shipment",
        "併櫃／合併出貨",
        "Would you prefer to consolidate the shipment with your second order to save freight?",
        "您是否希望跟第二張訂單併櫃出貨，以節省運費？",
        "consolidate"
      ],
      [
        "split the shipment",
        "分批出貨",
        "If the full quantity is not ready, we can split the shipment and send the urgent items first.",
        "若全數還沒備齊，我們可以分批出貨，先把急件寄出。",
        "split"
      ],
      [
        "clear customs",
        "完成清關／報關放行",
        "The broker needs the signed packing list today so the cargo can clear customs on time.",
        "報關行今天需要簽署好的裝箱單，貨物才能準時清關。",
        "customs"
      ],
      [
        "verify the HS code",
        "核對海關稅則號列（HS Code）",
        "Please verify the HS code on the draft invoice to avoid duty disputes at arrival.",
        "請核對發票草稿上的海關稅則號列，避免到港後產生關稅爭議。",
        "verify"
      ],
      [
        "provide a certificate of origin",
        "提供產地證明（CO）",
        "Can your chamber of commerce provide a certificate of origin before the vessel sails?",
        "貴方商會能否在開船前核發產地證明？",
        "origin"
      ],
      [
        "issue a bill of lading",
        "簽發提單（B/L）",
        "The carrier will issue a bill of lading once the container is loaded on board.",
        "貨櫃裝船後，船公司就會簽發提單。",
        "lading"
      ],
      [
        "request a telex release",
        "申請電放（無正本提單放貨）",
        "Since transit time is short, please request a telex release after we settle the balance.",
        "因為航程較短，我們付清尾款後請協助申請電放。",
        "telex"
      ],
      [
        "flag a shipping delay",
        "主動通報出貨延誤",
        "We are writing to flag a shipping delay caused by port congestion this week.",
        "特此來信通報，本週因港口壅塞導致出貨延誤。",
        "congestion"
      ],
      [
        "push back the ETD",
        "順延預計開船日（ETD）",
        "Unfortunately, the carrier had to push back the ETD by four days due to bad weather.",
        "很抱歉，船公司因天候不佳不得不將預計開船日順延四天。",
        "ETD"
      ],
      [
        "expedite the delivery",
        "加急出貨／趕交期",
        "We will add a weekend shift to expedite the delivery and protect your launch window.",
        "我們會加開週末班次趕工出貨，守住您的上市檔期。",
        "expedite"
      ],
      [
        "supply the missing documents",
        "補齊缺漏文件",
        "Please supply the missing documents by noon so our broker can file the entry today.",
        "請在中午前補齊缺漏文件，讓報關行今天就能申報。",
        "missing"
      ],
      [
        "amend the commercial invoice",
        "修正商業發票",
        "Could you amend the commercial invoice to reflect the updated carton count?",
        "能否修正商業發票，反映更新後的箱數？",
        "amend"
      ],
      [
        "confirm the packing specification",
        "確認包裝規格",
        "Please confirm the packing specification, including pallet height and outer carton marks.",
        "請確認包裝規格，包含棧板高度與外箱嘜頭。",
        "packing"
      ],
      [
        "declare the customs value",
        "申報海關完稅價格",
        "We must declare the exact customs value shown on the commercial invoice.",
        "我們必須依照商業發票上的金額如實申報海關完稅價格。",
        "declare"
      ],
      [
        "trace the lost parcel",
        "追查遺失包裹／樣品件",
        "Our logistics desk is working with the courier to trace the lost parcel right now.",
        "我們的物流窗口目前正與快遞公司追查遺失的樣品包裹。",
        "trace"
      ],
      [
        "release the cargo",
        "放貨／釋放貨物",
        "As soon as the wire receipt arrives, we will instruct the agent to release the cargo.",
        "一收到匯款水單，我們就會指示代理行放貨。",
        "cargo"
      ]
    ]
  },
  {
    id: "finance",
    title: "財會與風控",
    blurb: "毛利、成本、應收應付、帳期、授信額度、預付款、對帳、折讓、稅務、預算與稽核。",
    items: [
      [
        "protect the gross margin",
        "守住毛利率",
        "We cannot match that discount and still protect the gross margin on this product line.",
        "如果跟進這個折扣，我們就無法守住這條產品線的毛利率。",
        "margin"
      ],
      [
        "break down the unit cost",
        "拆解單位成本",
        "Could you break down the unit cost into materials, labor, and packaging for our review?",
        "能否將單位成本拆成原料、人工與包裝供我們檢視？",
        "unit"
      ],
      [
        "offset rising raw material costs",
        "抵銷上漲的原料成本",
        "We adjusted our minimum order volume to offset rising raw material costs this quarter.",
        "我們調整了最低訂購量，以抵銷本季上漲的原料成本。",
        "offset"
      ],
      [
        "track accounts receivable",
        "追蹤應收帳款（AR）",
        "Finance reviews the aging report every Monday to track accounts receivable closely.",
        "財務每週一都會檢視帳齡表，緊盯應收帳款狀況。",
        "receivable"
      ],
      [
        "schedule accounts payable",
        "排定應付帳款（AP）付款",
        "Please submit approved vendor invoices by Wednesday so we can schedule accounts payable.",
        "請在週三前送出已核准的廠商發票，以便我們排定應付帳款。",
        "payable"
      ],
      [
        "extend net-60 payment terms",
        "給予月結／票期 60 天帳期",
        "We can extend net-60 payment terms only after our credit committee approves the account.",
        "必須等授信委員會核准該客戶額度後，我們才能給予 60 天帳期。",
        "net-60"
      ],
      [
        "set a credit limit",
        "設定授信額度",
        "Our risk team will set a credit limit based on the buyer's audited financial statements.",
        "風控團隊會依據買方經查核的財務報表設定授信額度。",
        "limit"
      ],
      [
        "exceed the credit limit",
        "超出授信額度",
        "This new order would exceed the credit limit, so we need a partial payment first.",
        "這張新訂單會超出授信額度，因此我們需要先收一筆部分貨款。",
        "exceed"
      ],
      [
        "require an advance payment",
        "要求預付款／訂金",
        "For first-time accounts, company policy requires an advance payment before production starts.",
        "針對首次往來的客戶，公司規定開工前須先收預付款。",
        "requires"
      ],
      [
        "settle the outstanding balance",
        "結清未付餘額／尾款",
        "Could you let us know when you plan to settle the outstanding balance from last month?",
        "請問貴司預計何時結清上個月的未付餘額？",
        "outstanding"
      ],
      [
        "reconcile the monthly statement",
        "核對月結對帳單",
        "Please send your ledger extract so we can reconcile the monthly statement before closing.",
        "請提供貴司帳冊明細，方便我們在關帳前完成月結對帳。",
        "reconcile"
      ],
      [
        "flag a billing discrepancy",
        "標出帳單／請款差異",
        "Thank you for flagging a billing discrepancy on invoice four; we are checking the quantity.",
        "感謝您指出第四號發票的請款差異，我們正在核對數量。",
        "discrepancy"
      ],
      [
        "issue a credit note",
        "開立貸項通知單／折讓單",
        "We will issue a credit note for the damaged cartons and deduct it from your next invoice.",
        "我們會針對破損箱數開立折讓單，並在下一張發票中扣抵。",
        "deduct"
      ],
      [
        "grant a price allowance",
        "給予價格折讓",
        "Rather than returning the goods, we can grant a price allowance to cover local rework.",
        "與其把貨退回，我們可以給予價格折讓來支應當地重工費用。",
        "allowance"
      ],
      [
        "withhold tax at source",
        "就源扣繳稅款",
        "Please confirm whether your local tax authority requires you to withhold tax at source.",
        "請確認貴國稅務機關是否規定此筆服務費需就源扣繳。",
        "withhold"
      ],
      [
        "provide a tax residency certificate",
        "提供稅務居民證明",
        "We can provide a tax residency certificate so the reduced treaty rate applies.",
        "我們可以提供稅務居民證明，以適用租稅協定的優惠稅率。",
        "residency"
      ],
      [
        "stay within budget",
        "控制在預算內",
        "We trimmed two optional trade shows to stay within budget for the second half.",
        "為了讓下半年控制在預算內，我們刪減了兩場非必要展會。",
        "budget"
      ],
      [
        "justify a budget variance",
        "說明預算差異原因",
        "Each department head needs to justify a budget variance above five percent in the review.",
        "各部門主管在檢討會上都必須說明超過百分之五的預算差異。",
        "variance"
      ],
      [
        "reallocate funds",
        "重新調配預算／資金",
        "Can we reallocate funds from print brochures to digital product catalogs this quarter?",
        "本季能否把紙本型錄的預算重新調配到數位產品型錄？",
        "reallocate"
      ],
      [
        "hedge currency exposure",
        "為匯率風險避險",
        "Finance uses forward contracts to hedge currency exposure on long-term export agreements.",
        "財務部門會透過遠期外匯合約，為長期出口合約的匯率風險避險。",
        "hedge"
      ],
      [
        "absorb bank charges",
        "負擔銀行手續費",
        "Please remind your bank that the sender should absorb bank charges on wire transfers.",
        "請提醒貴司銀行，電匯手續費應由匯款方全額負擔。",
        "charges"
      ],
      [
        "verify wire instructions",
        "核實匯款帳戶資訊（防詐騙）",
        "We always verify wire instructions by phone whenever a vendor reports a bank account change.",
        "只要廠商通知變更銀行帳號，我們一律會致電核實匯款資訊。",
        "wire"
      ],
      [
        "pass an external audit",
        "通過外部稽核／查帳",
        "Keeping signed delivery receipts on file helped us pass an external audit smoothly.",
        "妥善留存簽收單據讓我們順利通過了外部稽核。",
        "audit"
      ],
      [
        "maintain an audit trail",
        "保留稽核軌跡／完整紀錄",
        "Every price override needs written approval so we maintain an audit trail.",
        "每次破價調整都必須留有書面核准，以維持完整的稽核軌跡。",
        "trail"
      ],
      [
        "tighten internal controls",
        "收緊內部控制（內控）",
        "After the duplicate payment error, finance moved to tighten internal controls on invoice matching.",
        "發生重複付款失誤後，財務部著手收緊發票核對的內部控制。",
        "tighten"
      ],
      [
        "assess counterparty risk",
        "評估交易對手風險",
        "Before offering open account terms, we assess counterparty risk through a trade reference check.",
        "在提供放帳條件前，我們會透過商業徵信評估交易對手風險。",
        "counterparty"
      ],
      [
        "write off a bad debt",
        "沖銷呆帳",
        "After exhausting collection notices, the committee approved writing off a bad debt from last year.",
        "催收程序走完後，委員會核准沖銷去年的一筆呆帳。",
        "debt"
      ],
      [
        "improve cash flow",
        "改善現金流",
        "Collecting deposits earlier and shortening billing cycles will noticeably improve cash flow.",
        "提早收訂並縮短請款週期，將能明顯改善現金流。",
        "cash flow"
      ],
      [
        "accrue expenses",
        "估列／應計費用",
        "Please send estimates for unbilled freight by Friday so accounting can accrue expenses properly.",
        "請在週五前提供尚未請款的運費預估，好讓會計正確估列費用。",
        "accrue"
      ],
      [
        "close the books",
        "關帳（月結／年結）",
        "All expense claims must be approved by Tuesday before accounting closes the books.",
        "所有費用報支都必須在週二會計關帳前完成核准。",
        "books"
      ]
    ]
  },
  {
    id: "materials",
    title: "建材與居家裝飾",
    blurb: "規格、色差、缸號／批次、起訂量、防火認證、貨櫃、展間、樣品冊、安裝、保固與客訴退換。",
    items: [
      [
        "confirm the technical specifications",
        "確認技術規格書",
        "Please confirm the technical specifications for roll width, backing weight, and surface finish.",
        "請確認卷寬、底紙克重與表面處理等技術規格。",
        "specifications"
      ],
      [
        "check for color variation",
        "檢查色差（英式拼法為 colour）",
        "Installers should lay out panels under site lighting to check for color variation first.",
        "師傅應先在現場燈光下攤開對色，確認是否有色差。",
        "variation"
      ],
      [
        "match the dye lot",
        "對齊染缸號／同批次色號",
        "For continuous walls, always order enough rolls to match the dye lot.",
        "連續牆面施工時，務必一次訂足數量以確保同一缸號。",
        "dye lot"
      ],
      [
        "verify the batch number",
        "核對生產批號",
        "Please verify the batch number printed on every carton before opening the protective wrap.",
        "拆開保護膜前，請先核對每一箱外箱上印的生產批號。",
        "batch"
      ],
      [
        "meet the minimum order quantity",
        "達到最低訂購量（MOQ）",
        "Custom shades are available as long as each colorway meets the minimum order quantity.",
        "只要每個色號都達到最低訂購量，我們就能接受客製配色。",
        "quantity"
      ],
      [
        "request a swatch book",
        "索取布卡／樣品冊",
        "Could you send our design team a swatch book for the new textured wallcovering collection?",
        "能否寄一本新系列肌理壁紙的樣品冊給我們的設計團隊？",
        "swatch"
      ],
      [
        "approve the lab dip",
        "確認打色樣（色卡小樣）",
        "We cannot start bulk weaving until your buyer approves the lab dip under daylight.",
        "必須等買家在自然光下確認打色樣後，我們才能開始大貨織造。",
        "lab dip"
      ],
      [
        "pass fire-retardant testing",
        "通過阻燃／防火測試",
        "Commercial hospitality projects require all drapery fabrics to pass fire-retardant testing.",
        "飯店與商空專案規定所有窗簾布料都必須通過阻燃測試。",
        "fire-retardant"
      ],
      [
        "supply test certificates",
        "提供檢驗認證文件",
        "Can you supply test certificates showing compliance with regional flame-spread standards?",
        "貴司能否提供符合當地耐燃標準的檢驗認證文件？",
        "certificates"
      ],
      [
        "confirm low-VOC compliance",
        "確認低揮發性有機物（低 VOC）合規",
        "The architect asked us to confirm low-VOC compliance for both the adhesive and primer.",
        "建築師請我們確認膠水與底漆都符合低 VOC 標準。",
        "low-VOC"
      ],
      [
        "check abrasion resistance",
        "確認耐磨度／耐磨係數",
        "For high-traffic lobbies, please check abrasion resistance before finalizing the upholstery fabric.",
        "針對高人流大廳，定案沙發布料前請先確認耐磨度。",
        "abrasion"
      ],
      [
        "calculate container loadability",
        "試算貨櫃裝載量",
        "Once you choose the roll length, we will calculate container loadability for a forty-foot box.",
        "您選定卷長後，我們就會試算四十呎貨櫃的裝載量。",
        "loadability"
      ],
      [
        "palletize fragile tiles",
        "將易碎磁磚／板材打棧板加固",
        "We always palletize fragile tiles with corner protectors to minimize breakage in transit.",
        "我們一律會為易碎磁磚打棧板並加裝護角，以降低運輸破損。",
        "palletize"
      ],
      [
        "refresh the showroom display",
        "更新展間陳列",
        "We are shipping six sample boards early so you can refresh the showroom display before spring.",
        "我們先提早寄出六塊樣板，讓您在春季前更新展間陳列。",
        "showroom"
      ],
      [
        "allow for pattern repeat",
        "預留對花損耗（壁紙／布料循環花距）",
        "Please remind the contractor to allow for pattern repeat when estimating total yardage.",
        "請提醒工班在估算總碼數時，要把對花損耗算進去。",
        "pattern"
      ],
      [
        "acclimate the flooring",
        "讓地板適應現場溫濕度（養板）",
        "Store unopened planks in the room for two days to acclimate the flooring before installation.",
        "施工前請先將未拆封地板靜置於室內兩天，讓材料適應溫濕度。",
        "acclimate"
      ],
      [
        "follow the installation manual",
        "依安裝手冊施工",
        "Warranty coverage requires installers to follow the installation manual and use approved adhesive.",
        "保固條款要求施工人員依安裝手冊作業，並使用指定膠水。",
        "manual"
      ],
      [
        "conduct a site measurement",
        "進行現場丈量",
        "Our technician will conduct a site measurement before we cut the motorized curtain tracks.",
        "在裁切電動窗簾軌道之前，我們的技師會先到現場丈量。",
        "measurement"
      ],
      [
        "schedule an on-site mockup",
        "安排現場施作樣板區（mockup）",
        "The hotel owner wants to schedule an on-site mockup to review seam visibility under warm light.",
        "業主想安排現場施作樣板區，檢視暖光下的接縫明顯程度。",
        "mockup"
      ],
      [
        "inspect the substrate",
        "檢查基層牆面／地面狀況",
        "Always inspect the substrate for moisture and flatness before hanging heavy vinyl wallcoverings.",
        "貼重磅膠面壁紙前，務必先檢查基層牆面的含水率與平整度。",
        "substrate"
      ],
      [
        "honor the product warranty",
        "履行產品保固",
        "We will honor the product warranty if premature peeling occurs under normal indoor use.",
        "若在正常室內使用下出現提早剝落，我們會履行產品保固。",
        "warranty"
      ],
      [
        "void the warranty",
        "導致保固失效",
        "Using harsh chemical cleaners on natural stone surfaces may void the warranty.",
        "在天然石材表面使用強效化學清潔劑可能會導致保固失效。",
        "void"
      ],
      [
        "document transit damage",
        "拍照存證運輸破損",
        "Please document transit damage with photos before signing the carrier receipt.",
        "簽收貨運單前，請先拍照存證運輸造成的破損。",
        "damage"
      ],
      [
        "submit a quality claim",
        "提出品質客訴／索賠",
        "To submit a quality claim, please attach the batch label and three clear defect photos.",
        "提交品質客訴時，請附上批號標籤與三張清晰的瑕疵照片。",
        "claim"
      ],
      [
        "issue a replacement batch",
        "補發替換批次貨物",
        "Once we confirm the edge defect, we will issue a replacement batch from matching stock.",
        "確認收邊瑕疵後，我們會從同色庫存補發替換批次。",
        "replacement"
      ],
      [
        "authorize a return",
        "核准退貨（RMA）",
        "Our warehouse cannot accept unopened cartons unless customer service authorizes a return first.",
        "除非客服先核准退貨，否則我們倉庫無法收受未拆箱的退件。",
        "authorizes"
      ],
      [
        "charge a restocking fee",
        "收取退貨整新費／上架費",
        "Standard stock items returned without defects are subject to a restocking fee.",
        "非瑕疵的常備庫存退貨，須酌收退貨整新費。",
        "restocking"
      ],
      [
        "hold attic stock",
        "保留備品庫存（維修替換用）",
        "We recommend holding attic stock from the same production run for future wall repairs.",
        "我們建議保留同批次的備品庫存，方便日後牆面修補。",
        "attic"
      ],
      [
        "discontinue a SKU",
        "停產某個料號／品項",
        "We plan to discontinue this SKU next quarter, so please place any final replenishment orders soon.",
        "我們預計下季停產此料號，若有最後補貨需求請盡早下單。",
        "discontinue"
      ],
      [
        "source an alternative finish",
        "尋找替代飾面／表面材質",
        "If the brushed brass trim is delayed, we can source an alternative finish within one week.",
        "若拉絲黃銅飾條交期延誤，我們可在一週內找到替代飾面。",
        "finish"
      ]
    ]
  },
  {
    id: "ai",
    title: "AI 與自動化工作",
    blurb: "下指令、給背景、核對產出、核准門檻、權限、交接、留紀錄、異常回退與抽檢。",
    items: [
      [
        "write a clear prompt",
        "寫出明確的指令／提示詞",
        "Please write a clear prompt that defines the audience, format, and length before running the batch.",
        "執行批次前，請先寫出明確的指令，界定受眾、格式與篇幅。",
        "prompt"
      ],
      [
        "provide sufficient context",
        "提供足夠的背景資訊",
        "The draft missed our pricing rule because we did not provide sufficient context upfront.",
        "初稿漏掉我們的定價規則，是因為一開始沒有提供足夠的背景資訊。",
        "context"
      ],
      [
        "specify the output format",
        "指定輸出格式",
        "Always specify the output format so downstream spreadsheets can import the fields cleanly.",
        "務必指定輸出格式，後續試算表才能乾淨地匯入欄位。",
        "format"
      ],
      [
        "set clear boundaries",
        "設定清楚的作業邊界",
        "We need to set clear boundaries on what the script may draft versus what it may send.",
        "我們需要設定清楚的邊界，區分腳本只能草擬什麼、什麼才允許送出。",
        "boundaries"
      ],
      [
        "verify the output",
        "核對／驗證產出內容",
        "Never forward an automated summary to a client before someone verifies the output against source files.",
        "在有人對照原始檔案核對產出之前，絕不要把自動摘要轉寄給客戶。",
        "verifies"
      ],
      [
        "fact-check generated claims",
        "查核 AI 生成的論述與數據",
        "Please fact-check generated claims against the latest price sheet before publishing the brief.",
        "簡報發布前，請先對照最新版價目表查核 AI 生成的數據與說法。",
        "fact-check"
      ],
      [
        "flag missing evidence",
        "標出缺乏證據之處",
        "The assistant should flag missing evidence rather than guessing delivery dates from old emails.",
        "助理應該直接標出缺乏證據的地方，而不是憑舊信猜測交期。",
        "evidence"
      ],
      [
        "require human approval",
        "要求人工核准（把關）",
        "All customer-facing quotes still require human approval before leaving our system.",
        "所有對外報價在送出系統前，仍然必須經過人工核准。",
        "approval"
      ],
      [
        "enforce an approval gate",
        "落實核准門檻／關卡",
        "We enforce an approval gate on any automated change that touches billing or live pages.",
        "凡是涉及帳務或正式上線頁面的自動化變更，我們都設有核准關卡。",
        "gate"
      ],
      [
        "grant read-only access",
        "授予唯讀權限",
        "Start the pilot by granting read-only access to the archive folder until the workflow is proven.",
        "試跑階段先授予歸檔資料夾的唯讀權限，等流程穩定再說。",
        "read-only"
      ],
      [
        "restrict write permissions",
        "限制寫入權限",
        "IT decided to restrict write permissions so automated jobs cannot overwrite approved templates.",
        "資訊部門決定限制寫入權限，避免自動化排程覆寫已核准的範本。",
        "permissions"
      ],
      [
        "redact sensitive data",
        "遮蔽／去識別化敏感資料",
        "Please redact sensitive data such as account numbers before uploading sample logs for testing.",
        "上傳測試用的樣本紀錄前，請先遮蔽帳號等敏感資料。",
        "redact"
      ],
      [
        "prepare a handoff note",
        "撰寫交接說明",
        "Before switching tools, please prepare a handoff note listing what is done and what remains open.",
        "切換工具前，請先寫好交接說明，列出已完成與待處理項目。",
        "handoff"
      ],
      [
        "document the workflow",
        "把工作流程文件化",
        "Once the weekly report runs reliably, we will document the workflow for the rest of the team.",
        "等週報流程穩定運作後，我們就會把步驟文件化給團隊其他人。",
        "workflow"
      ],
      [
        "log every run",
        "記錄每一次執行",
        "The pipeline must log every run with a timestamp and input version for troubleshooting.",
        "這條流程必須記錄每次執行的時間戳與輸入版本，方便排查問題。",
        "timestamp"
      ],
      [
        "keep a change log",
        "維護變更紀錄",
        "Please keep a change log whenever you revise prompt instructions or validation rules.",
        "每當你修改提示詞或驗證規則時，請同步維護變更紀錄。",
        "change log"
      ],
      [
        "catch edge cases",
        "抓出邊界案例／例外情況",
        "Running ten messy real-world invoices helped us catch edge cases the demo data hid.",
        "拿十張真實又雜亂的發票實測，幫我們抓出範例資料藏起來的邊界案例。",
        "edge cases"
      ],
      [
        "handle silent failures",
        "處理無聲失敗（沒報錯卻漏跑）",
        "Add a completion alert so the team can handle silent failures before the Monday deadline.",
        "請加上完成通知，讓團隊能在週一截止前及時處理無聲失敗。",
        "silent"
      ],
      [
        "trigger a fallback",
        "觸發備援／降級方案",
        "If the parser cannot read a scanned table, the workflow triggers a fallback to manual review.",
        "若解析器讀不懂掃描表格，流程會自動觸發備援轉交人工檢視。",
        "fallback"
      ],
      [
        "roll back a change",
        "回退變更（還原上一版）",
        "Because the new template broke two email headers, we decided to roll back the change immediately.",
        "由於新範本弄壞了兩個郵件標頭，我們決定立刻回退變更。",
        "roll back"
      ],
      [
        "run a dry run",
        "先做試跑／模擬執行（不實際寫入）",
        "Let us run a dry run on five sample records before enabling the scheduled sync.",
        "在開啟排程同步之前，先拿五筆樣本資料做一次試跑。",
        "dry run"
      ],
      [
        "spot-check the results",
        "抽檢產出結果",
        "Even after the script passes unit tests, please spot-check the results on ten percent of rows.",
        "就算腳本通過單元測試，還是請抽檢百分之十的列資料。",
        "spot-check"
      ],
      [
        "compare against a baseline",
        "與基準線對照比較",
        "We compare each prompt revision against a baseline set so we know if accuracy truly improved.",
        "每次修改指令都會與基準題組對照，確認準確率是否真的提升。",
        "baseline"
      ],
      [
        "measure error rates",
        "量測錯誤率",
        "Tracking weekly corrections lets us measure error rates instead of relying on rough impressions.",
        "記錄每週的人工修正次數，能讓我們量測錯誤率，而不只是憑感覺。",
        "error rates"
      ],
      [
        "pause the automation",
        "暫停自動化流程",
        "If upstream field names change unexpectedly, pause the automation until the mapping is updated.",
        "若上游欄位名稱突然更動，請先暫停自動化，等對應關係更新完再重啟。",
        "pause"
      ],
      [
        "escalate an exception",
        "將例外狀況升級回報",
        "The intake flow should escalate an exception whenever two source documents show conflicting totals.",
        "只要兩份來源文件的加總不一致，收件流程就應把例外狀況升級回報。",
        "escalate"
      ],
      [
        "reproduce the issue",
        "重現問題",
        "Please save the exact input file so our developer can reproduce the issue locally.",
        "請保留當時的原始輸入檔，方便開發人員在本機重現問題。",
        "reproduce"
      ],
      [
        "confirm version parity",
        "確認版本一致",
        "Before closing the ticket, confirm version parity between the staging script and production.",
        "結單前，請確認測試環境與正式環境的腳本版本一致。",
        "parity"
      ],
      [
        "scope the pilot",
        "界定試點範圍",
        "Let us scope the pilot to one weekly report first rather than automating the whole department.",
        "我們先把試點範圍界定在一份週報，不要一開始就自動化整個部門。",
        "pilot"
      ],
      [
        "define acceptance criteria",
        "定義驗收標準",
        "Before building the tool, we should define acceptance criteria for speed, accuracy, and review effort.",
        "動手開發工具前，我們應先定義速度、準確度與覆核工時的驗收標準。",
        "acceptance"
      ]
    ]
  }
];
