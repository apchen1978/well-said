// City voices for the scripted buyer in the four Negotiation Studio scenes.
// Before this file every buyer answered rounds 2 to 5 with the same line; only the opening differed.
// Now each buyer answers in their own voice, and sounds a little warmer when the learner's reply
// earned an "open" face. The question each round asks is unchanged, so the coaching still fits.
// Shape: VOICES[scene][buyer][round - 1] = [neutral EN, neutral ZH, open EN, open ZH], or null when the
// scene keeps a hand-written line for that buyer. Round 1..4 is the learner's reply number minus one
// (the buyer's answer after the learner's 2nd to 5th reply). All people and companies are fictional,
// and no buyer ever states a price, a date or an approval of their own.
export const VOICES = {
  // Scene 1 · The 10% Discount. Rounds ask: what do you need to reconsider the price / can you hold the
  // original shipping date / what exactly will you check and when / waiting for written confirmation.
  1: [
    [ // 0 · New York · David Miller, cost-driven and blunt
      ["I’ve got two other quotes on my desk. So tell me plainly: what would you need from us to reconsider the unit price?","我桌上還有另外兩份報價。直接告訴我：你們需要我們提供什麼，才願意重新考慮單價？","Okay, that’s a fair comparison. So what would you need from us to reconsider the unit price?","好，這個比較方式合理。那你們需要我們提供什麼，才願意重新考慮單價？"],
      ["Say we adjust the terms. I’m not taking a delay in exchange for a discount, so can you still guarantee the original shipping date?","假設我們調整條件。我不會拿延遲交期去換折扣，原出貨日你還能保證嗎？","That’s a trade I can work with. If we adjust the terms, does the original shipping date still hold?","這種交換我能接受。如果我們調整條件，原本的出貨日還守得住嗎？"],
      ["That’s still vague. What exactly will you check, and how fast do I hear back?","這還是太籠統。你到底要確認什麼？我多快會收到回覆？","Good, now get specific. What exactly will you check, and when do I get an answer?","很好，現在說具體一點。你會確認哪些項目？我什麼時候會有答覆？"],
      ["Understood. Send written confirmation, and I’ll decide once I’ve run the numbers.","了解。請寄書面確認，我算過數字再決定。","That works for me. Send written confirmation and I’ll take it to my team this week.","這樣我可以接受。請寫成書面，我這週會帶回團隊討論。"]
    ],
    [ // 1 · London · Charlotte Bennett, range and shelf value, polite
      ["It’s rather a premium over the others. What would you need from us to reconsider the unit price within our range?","跟其他報價比起來，價格偏高不少。你們需要我們提供什麼，才能在我們的價格帶內重新考慮單價？","Thank you, that helps me explain the positioning. What would you need from us to reconsider the unit price?","謝謝，這有助於我說明產品定位。你們需要我們提供什麼，才能重新考慮單價？"],
      ["Suppose we adjust the terms. I still have a shelf reset to meet, so can you guarantee the original shipping date?","假設我們調整條件。我還有上架換檔的日期要顧，原出貨日你能保證嗎？","That seems sensible. If we adjust the terms, would the original shipping date still hold for our shelf reset?","聽起來合理。如果調整條件，原出貨日還能趕上我們的換檔上架嗎？"],
      ["I’m afraid that’s a little vague. What exactly will you check, and how will you come back to me?","恐怕這有點模糊。你具體會確認什麼？打算怎麼回覆我？","That’s helpful. Could you be specific: what will you check, and how will you come back to me?","這很有幫助。能否說得更具體：你會確認什麼，又怎麼回覆我？"],
      ["Thank you. Do send written confirmation, and I’ll decide once my team has seen it.","謝謝。請寄書面確認，我的團隊看過後我再決定。","Lovely, thank you. Send written confirmation and I’ll share it with the range team for a decision.","太好了，謝謝。請寫成書面，我會轉給品類團隊決定。"]
    ],
    [ // 2 · Frankfurt · Markus Weber, documents and exact wording
      ["I must document every price change internally. Which documents would you need from us to reconsider the unit price?","每一次價格變動，我都必須在內部留下文件。你們需要我們提供哪些資料，才能重新考慮單價？","Good, that can be documented. What would you need from us to reconsider the unit price?","很好，這樣我可以留存紀錄。你們需要我們提供什麼，才能重新考慮單價？"],
      ["If the terms change, the delivery schedule in our file must still be valid. Can you guarantee the original shipping date?","如果條件有變，我們檔案裡的交貨時程仍須有效。原出貨日你能保證嗎？","Understood. If we adjust the terms, will the original shipping date remain valid in the contract?","明白了。如果調整條件，原出貨日在合約上還成立嗎？"],
      ["That is not precise enough for our file. What exactly will you check, and by when will I receive your answer?","這對我們的檔案來說不夠精確。你具體要確認什麼？我何時會收到答覆？","Thank you. For the record, what exactly will you check, and by when will I receive your answer?","謝謝。為了留存紀錄，請說明你會確認哪些項目，以及我何時會收到答覆？"],
      ["Thank you. Please send written confirmation of everything; I cannot decide on a verbal basis.","謝謝。請把所有內容寄成書面，我無法憑口頭說明做決定。","Good, that is clear. Please send written confirmation so I can file it and decide.","很好，這樣很清楚。請寄書面資料，我歸檔後再決定。"]
    ],
    [ // 3 · Tokyo · Yuki Tanaka, trial order and consistency, courteous and indirect
      ["Consistency between batches matters most to us. For a trial order, what would you need from us to reconsider the unit price?","對我們來說，批次之間的一致性最重要。試單的話，你們需要我們提供什麼，才能重新考慮單價？","Thank you, that reassures me. For a trial order, what would you need from us to reconsider the unit price?","謝謝，這讓我比較放心。試單的話，你們需要我們提供什麼，才能重新考慮單價？"],
      ["If we adjust the terms for the trial, may I confirm that the original shipping date is still kept?","如果為了試單調整條件，我可以確認原出貨日仍然維持嗎？","I see. If we adjust the terms for the trial order, will the original shipping date still be kept?","我明白了。如果為了試單調整條件，原出貨日還會維持嗎？"],
      ["Excuse me, but I am not sure I understand yet. What exactly will you check, and how will you get back to me?","不好意思，我還不太確定自己理解了。你具體會確認什麼？又會怎麼回覆我？","That is very helpful. Could you tell me exactly what you will check, and how you will get back to me?","這很有幫助。能請你說明具體會確認什麼，以及怎麼回覆我嗎？"],
      ["Thank you very much. I will wait for your written confirmation before we decide.","非常謝謝。我會等你的書面確認，再做決定。","Thank you, this is reassuring. Please send written confirmation, and I will bring it to our director.","謝謝，這讓我安心許多。請寄書面確認，我會帶給我們的主管。"]
    ],
    [ // 4 · Dubai · Omar Hassan, relationship and volume, warm bargainer
      ["My friend, let us talk about the future too. What would you need from us to reconsider the unit price?","朋友，我們也談談之後的合作。你們需要我們提供什麼，才能重新考慮單價？","Now we are talking, my friend. What would you need from us to reconsider the unit price?","這樣才對，朋友。你們需要我們提供什麼，才能重新考慮單價？"],
      ["If we adjust the terms for the first order, I still expect the original shipping date. Can you guarantee it?","如果首單調整了條件，我仍然期待原出貨日。你能保證嗎？","A good arrangement for both sides. If we adjust the terms, will the original shipping date still hold?","對雙方都是不錯的安排。如果調整條件，原出貨日還守得住嗎？"],
      ["You are being careful, I see. But what exactly will you check, and how will you come back to me?","你很謹慎，我看得出來。但你具體要確認什麼？打算怎麼回覆我？","I like your approach. Tell me exactly what you will check, and when I will hear from you.","我喜歡你的做法。請告訴我你要確認什麼，以及我什麼時候會收到回覆。"],
      ["Very well. Send written confirmation, and I will decide with my partners.","好吧。請寄書面確認，我會和合夥人一起決定。","Good. Send written confirmation and, if the numbers are clear, we can talk about the bigger plan.","好。請寄書面確認，數字清楚的話，我們可以談更大的計畫。"]
    ],
    [ // 5 · Sydney · Sophie Clarke, launch deadline, practical and friendly
      ["I’m up against a launch date here. What would you need from us to reconsider the unit price?","我正在趕上市檔期。你們需要我們提供什麼，才能重新考慮單價？","Great, that actually helps my launch plan. What would you need from us to reconsider the unit price?","太好了，這對我的上市計畫很有幫助。你們需要我們提供什麼，才能重新考慮單價？"],
      ["If we adjust the terms, the launch date can’t move. Can you guarantee the original shipping date?","如果調整條件，上市日是不能動的。原出貨日你能保證嗎？","Sounds doable. If we adjust the terms, will the original shipping date still get us there for launch?","聽起來可行。如果調整條件，原出貨日還趕得上上市嗎？"],
      ["I need something I can plan around. What exactly will you check, and when will I hear back?","我需要能據以安排的資訊。你具體要確認什麼？我什麼時候會收到回覆？","Nice. So what exactly will you check, and when will I hear back? I need to lock in my launch plan.","不錯。那你具體要確認什麼？我什麼時候會收到回覆？我得敲定上市計畫。"],
      ["Thanks. Send written confirmation and I’ll check it against our launch plan before deciding.","謝謝。請寄書面確認，我會對照上市計畫後再決定。","Brilliant. Send written confirmation and I’ll push it through our review as fast as I can.","太好了。請寄書面確認，我會盡快送進我們的審核流程。"]
    ]
  ],
  // Scene 2 · Late and Off-Color. Rounds ask: what caused the color difference / how soon could the
  // replacement reach us / what if the replacement is late too / waiting for the written plan.
  2: [
    [ // 0 · Singapore · Priya Raman, process, owners and written timelines
      ["Noted. I’ll send the photos and the batch labels today. What caused the color difference, and who owns the fix on your side?","收到。我今天會寄照片和批次標籤。色差是怎麼造成的？你們這邊誰負責處理？","Thank you, that’s a clear start. I’ll send photos and batch labels today. What caused the color difference?","謝謝，這個開頭很清楚。我今天會寄照片和批次標籤。色差是怎麼造成的？"],
      ["I need a date I can put in my timeline. How soon could the replacement panels reach us?","我需要一個能寫進時程表的日期。換貨的窗簾最快多久能到？","Good, that fits our process. How soon could the replacement panels reach us?","很好，這符合我們的流程。換貨的窗簾最快多久能到？"],
      ["My timeline needs a fallback. If the replacement is late too, what happens then?","我的時程表需要備案。如果換貨也延誤，會怎麼處理？","Thank you. For the timeline: if the replacement is late too, what happens then?","謝謝。為了時程表：如果換貨也延誤，會怎麼處理？"],
      ["All right. Send the written plan with names and dates, and I’ll decide after the inspection results.","好。請寄出附上負責人和日期的書面計畫，等檢驗結果出來我再決定。","That’s much clearer. I’ll wait for the written plan and decide after the inspection results.","清楚多了。我會等書面計畫，看完檢驗結果再決定。"]
    ],
    [ // 1 · São Paulo · Lucas Ferreira, young, fast, wants numbers
      ["Okay. I’m sending photos today. But numbers, please: what caused the color difference?","好。我今天寄照片。但請給我具體資料：色差是怎麼造成的？","Good, you’re moving fast. I’ll send photos today. What caused the color difference?","不錯，你們動作很快。我今天寄照片。色差是怎麼造成的？"],
      ["Every day counts for our store launch. How soon could the replacement panels reach us?","開店的每一天都很重要。換貨的窗簾最快多久能到？","That could work for the launch. How soon could the replacement panels reach us?","這樣或許趕得上開店。換貨的窗簾最快多久能到？"],
      ["My father trusted you, so I have to ask: if the replacement is late too, what happens then?","我父親信任你們，所以我必須問：如果換貨也延誤，會怎麼辦？","I appreciate the straight answer. And if the replacement is late too, what happens then?","謝謝你直接回答。那如果換貨也延誤，會怎麼辦？"],
      ["Fine. Give me the plan in writing, and I’ll decide after the inspection results.","好。把計畫寫成書面給我，檢驗結果出來後我再決定。","Okay, that’s the kind of answer I needed. Send the written plan and I’ll decide after the inspection results.","好，這正是我要的答覆。請寄書面計畫，檢驗結果出來後我再決定。"]
    ],
    [ // 2 · Seoul · Park Jae-ho, senior founder, formal, trust
      ["I will send the photos today. After so many years, I would like to understand: what caused the color difference?","我今天會寄照片。合作這麼多年，我想了解：色差是怎麼造成的？","I appreciate the sincerity. I will send the photos today. What caused the color difference?","我感謝你的誠意。我今天會寄照片。色差是怎麼造成的？"],
      ["Trust is built by dates that are kept. How soon could the replacement panels reach us?","信用是靠守住日期累積的。換貨的窗簾最快多久能到？","That is a respectable plan. How soon could the replacement panels reach us?","這是個像樣的做法。換貨的窗簾最快多久能到？"],
      ["I must ask plainly. If the replacement is late too, what will you do?","我必須直接問。如果換貨也延誤，你們打算怎麼做？","I am glad to hear that. If the replacement should be late as well, what will happen then?","聽到這些我很欣慰。萬一換貨也延誤，會怎麼處理？"],
      ["Very well. I will wait for your written plan, and decide after the inspection results.","好。我會等你們的書面計畫，看完檢驗結果再決定。","Thank you. I will read your written plan carefully and decide after the inspection results.","謝謝。我會仔細閱讀你們的書面計畫，檢驗結果出來後再決定。"]
    ],
    [ // 3 · Paris · Amélie Laurent, brand image and showroom
      ["I’ll send photos of the showroom today; our clients will see this difference. What caused the color difference?","我今天會寄展示間的照片，我們的客人看得出這個差異。色差是怎麼造成的？","Thank you for taking our brand seriously. I’ll send photos today. What caused the color difference?","謝謝你們重視我們的品牌。我今天會寄照片。色差是怎麼造成的？"],
      ["The showroom can’t stay like this for long. How soon could the replacement panels reach us?","展示間不能長期維持這個樣子。換貨的窗簾最快多久能到？","That would protect the look of the showroom. How soon could the replacement panels reach us?","這樣能保住展示間的整體質感。換貨的窗簾最快多久能到？"],
      ["We have a private client event coming up. If the replacement is late too, what happens then?","我們即將有一場貴賓活動。如果換貨也延誤，會怎麼辦？","That reassures me. And if the replacement is late too, what happens then?","這讓我放心一些。那如果換貨也延誤，會怎麼辦？"],
      ["I’ll wait for your written plan, then decide after we’ve seen the inspection results.","我等你們的書面計畫，看過檢驗結果後再決定。","Thank you, that’s reassuring. Send the written plan and I’ll decide after the inspection results.","謝謝，這讓我安心。請寄書面計畫，檢驗結果出來後我再決定。"]
    ],
    [ // 4 · Mumbai · Rahul Mehta, long memory, compensation (round 2 keeps its own line)
      ["Hmm. I’ll send the photos, but I keep last year’s file as well. What caused the color difference this time?","嗯。我會寄照片，不過我手上也留著去年的檔案。這次色差是怎麼造成的？","Fair enough. I’ll send the photos today. What caused the color difference?","還算說得過去。我今天寄照片。色差是怎麼造成的？"],
      null,
      ["You will understand why I ask: if the replacement is late too, what happens then? Last year, nothing happened.","你應該能理解我為什麼問：如果換貨也延誤，會怎麼辦？去年可是什麼都沒發生。","You’re handling this better than last year. But if the replacement is late too, what happens then?","你們這次處理得比去年好。但如果換貨也延誤，會怎麼辦？"],
      ["We’ll see. Put the plan in writing, and I’ll decide after the inspection results.","再看看吧。請把計畫寫成書面，檢驗結果出來後我再決定。","Better. Send the written plan, and I’ll decide after the inspection results.","好多了。請寄書面計畫，檢驗結果出來後我再決定。"]
    ],
    [ // 5 · Mexico City · Elena García, flagship opening, accepts split lots
      ["Thanks. Photos today. Our flagship opens soon, so please be quick: what caused the color difference?","謝謝。我今天寄照片。旗艦店快開幕了，請盡快說明：色差是怎麼造成的？","Great, that helps. I’ll send photos today. What caused the color difference?","太好了，這有幫助。我今天寄照片。色差是怎麼造成的？"],
      ["If you can send in two lots, that could work. How soon could the replacement panels reach us?","如果可以分兩批寄，也許行得通。換貨的窗簾最快多久能到？","A split shipment works for me. How soon could the replacement panels reach us?","分批出貨對我可行。換貨的窗簾最快多久能到？"],
      ["I need to give my team a date. If the replacement is late too, what happens then?","我得給團隊一個日期。如果換貨也延誤，會怎麼辦？","Good, I can plan around that. If the replacement is late too, what happens then?","好，我可以據此安排。如果換貨也延誤，會怎麼辦？"],
      ["Okay. I’ll wait for your written plan with dates, then decide after the inspection results.","好。我會等你們附日期的書面計畫，檢驗結果出來後再決定。","Perfect. Send the written plan with dates and I’ll decide after the inspection results.","太好了。請寄附日期的書面計畫，檢驗結果出來後我再決定。"]
    ]
  ],
  // Scene 3 · Samples and Bulk Quality. Rounds ask: which inspection standard / can you guarantee the bulk
  // will match the samples / what happens next and when do the samples arrive / send samples and the plan.
  // Stockholm and Istanbul keep their own hand-written lines in rounds 1 and 2 (null).
  3: [
    [ // 0 · Ho Chi Minh City · Linh Nguyen, checks swatch against color card
      ["We compare against our color cards line by line. Which inspection standard do you usually work with?","我們會拿色卡一格一格比對。你們通常用什麼驗貨標準？","Good, that matches how we check. Which inspection standard do you usually work with?","很好，這和我們的檢查方式一致。你們通常用什麼驗貨標準？"],
      ["The sample color must match the card. Can you guarantee the bulk will match the samples?","樣品顏色一定要和色卡一致。你能保證大貨和樣品一致嗎？","Thank you for the detail. Can you guarantee the bulk will match the samples, color included?","謝謝你說得這麼細。你能保證大貨和樣品一致，包含顏色嗎？"],
      ["All right. What happens next, and when will I get the samples to compare with my cards?","好。接下來怎麼做？我什麼時候會收到樣品，拿去和色卡比對？","That sounds organized. What happens next, and when will the samples reach me for my color cards?","聽起來很有條理。接下來怎麼做？樣品什麼時候能寄到，讓我對色卡？"],
      ["Good. Send the samples and the inspection plan, and I’ll check each swatch against the card.","好。請把樣品和驗貨計畫寄來，我會把每一塊對照色卡檢查。","That’s clear. Send the samples and the inspection plan, and we’ll review them together.","很清楚。請把樣品和驗貨計畫寄來，我們一起看。"]
    ],
    [ // 1 · Osaka · Kenji Mori, senior quality advisor, courteous and firm
      ["Forgive me, but I must hear a specific standard. Which inspection standard do you usually work with?","請見諒，我必須聽到具體的標準。你們通常用什麼驗貨標準？","Thank you. That is a respectable start. Which inspection standard do you usually work with?","謝謝，這是個不錯的開始。你們通常用什麼驗貨標準？"],
      ["Words alone are not enough for me. Can you guarantee the bulk will match the samples?","光說我是不夠的。你能保證大貨和樣品一致嗎？","I see you have thought about it. Can you guarantee the bulk will match the samples?","我看得出你有仔細想過。你能保證大貨和樣品一致嗎？"],
      ["Perhaps. What happens next, and when will I receive the samples?","也許吧。接下來怎麼做？我什麼時候會收到樣品？","That is acceptable. What happens next, and when will I receive the samples?","這樣可以接受。接下來怎麼做？我什麼時候會收到樣品？"],
      ["Very well. Send the samples and the inspection plan, and I will examine them carefully.","好。請寄來樣品和驗貨計畫，我會仔細檢視。","Thank you. Send the samples and the inspection plan, and we will review them together, carefully.","謝謝。請寄來樣品和驗貨計畫，我們一起仔細檢視。"]
    ],
    [ // 2 · Johannesburg · Thandiwe Dlamini, practical, who pays for samples and freight
      ["Let me be practical. Who pays for the samples and the freight? And which inspection standard do you usually work with?","我實際一點問。樣品費和運費誰付？還有，你們通常用什麼驗貨標準？","That’s useful. Which inspection standard do you usually work with, and does it add to the cost?","這很實用。你們通常用什麼驗貨標準？會增加成本嗎？"],
      ["If the bulk doesn’t match, I pay freight twice. Can you guarantee the bulk will match the samples?","如果大貨不一致，我的運費就付兩次。你能保證大貨和樣品一致嗎？","That would save me money. Can you guarantee the bulk will match the samples?","這能幫我省錢。你能保證大貨和樣品一致嗎？"],
      ["OK. What happens next, and when will I get the samples? Please tell me the courier cost too.","好。接下來怎麼做？我什麼時候會收到樣品？也請告訴我快遞費。","Fair enough. What happens next, and when will the samples arrive here in Johannesburg?","還算公平。接下來怎麼做？樣品什麼時候會寄到約翰尼斯堡？"],
      ["All right. Send the samples and the inspection plan with the costs on it, and I’ll review them.","好。請把樣品和驗貨計畫連同費用寄來，我再審查。","Good. Send the samples, the inspection plan and the cost breakdown, and we’ll go through them together.","好。請把樣品、驗貨計畫和費用明細一併寄來，我們一起看。"]
    ],
    [ // 3 · Stockholm · Oscar Lindqvist, first factory abroad, wants many samples (rounds 1-2 keep their own lines)
      null,
      null,
      ["Cool. This is my first factory abroad, so: what happens next, and when will I get the samples?","好。這是我第一次找海外工廠，所以：接下來怎麼做？我什麼時候會收到樣品？","That’s really helpful. What happens next, and when will I get the samples?","這真的很有幫助。接下來怎麼做？我什麼時候會收到樣品？"],
      ["Okay. Send the samples and the inspection plan, and I’ll go through everything with my co-founder.","好。請把樣品和驗貨計畫寄來，我會和共同創辦人一起看。","Awesome. Send the samples and the inspection plan, and let’s go through them together.","太棒了。請把樣品和驗貨計畫寄來，我們一起看。"]
    ],
    [ // 4 · Istanbul · Fatma Yılmaz, veteran trader who compares suppliers (round 1 keeps its own line)
      null,
      ["Many suppliers promise me that. Can you guarantee the bulk will match the samples?","很多供應商都這樣向我保證。你能保證大貨和樣品一致嗎？","You speak more carefully than most. Can you guarantee the bulk will match the samples?","你說話比多數供應商謹慎。你能保證大貨和樣品一致嗎？"],
      ["Mm. What happens next, and when will I get the samples? Another supplier can send theirs tomorrow.","嗯。接下來怎麼做？我什麼時候會收到樣品？另一家供應商明天就能寄樣。","Good, now we are talking. What happens next, and when will I get the samples?","好，這樣才像話。接下來怎麼做？我什麼時候會收到樣品？"],
      ["All right. Send the samples and the inspection plan, and I will compare them with the others.","好。請把樣品和驗貨計畫寄來，我會拿去和其他家比較。","Good. Send the samples and the inspection plan. You have earned a proper comparison.","好。請把樣品和驗貨計畫寄來，你們值得一次正式比較。"]
    ],
    [ // 5 · Toronto · Grace Thompson, QC manager, written standards and report formats
      ["Our QC team works from written standards. Which inspection standard do you usually work with?","我們的品管團隊依書面標準作業。你們通常用什麼驗貨標準？","That fits our process. Which inspection standard do you usually work with?","這符合我們的流程。你們通常用什麼驗貨標準？"],
      ["I’ll need that on paper. Can you guarantee the bulk will match the samples, and under which standard?","這部分我需要書面資料。你能保證大貨和樣品一致嗎？依據哪個標準？","Thank you, that’s the level of detail we use. Can you guarantee the bulk will match the samples?","謝謝，這正是我們需要的細節程度。你能保證大貨和樣品一致嗎？"],
      ["Understood. What happens next, and when will the samples and the report format reach me?","了解。接下來怎麼做？樣品和報告格式什麼時候會寄到？","That’s workable. What happens next, and when do the samples and the inspection report format reach me?","這樣可行。接下來怎麼做？樣品和驗貨報告格式什麼時候會寄到？"],
      ["All right. Send the samples and the inspection plan, and my QC team will review them.","好。請把樣品和驗貨計畫寄來，我們的品管團隊會審查。","Good. Send the samples and the inspection plan, and I’ll walk my QC team through them.","很好。請把樣品和驗貨計畫寄來，我會帶品管團隊一起看。"]
    ]
  ],
  // Scene 4 · When Is It Due? Rounds ask: what would you need in return for site receipt / can you approve
  // the terms yourself today / when will you send a written update / put terms and pending approvals in writing.
  4: [
    [ // 0 · New York · hotel group, turnover and cash flow
      ["Cash flow matters to us, so we prefer site receipt. What would you need in return?","資金週轉對我們很重要，所以我們希望從簽收日起算。你們需要什麼交換條件？","Good, you’re listening. We prefer site receipt. What would you need in return?","不錯，你有在聽。我們希望從簽收日起算。你們需要什麼交換條件？"],
      ["I don’t have time for a maybe. Can you approve the terms yourself today?","我沒時間聽「也許」。你今天有權自己核准條款嗎？","That’s honest. Can you approve the terms yourself today, or who has to?","這樣很坦白。你今天有權自己核准條款嗎？如果沒有，是誰要核准？"],
      ["Then give me a date. When will you send me a written update?","那就給我一個日期。你何時會書面回覆進度？","Fine by me. When will you send me a written update?","我可以接受。你何時會書面回覆進度？"],
      ["Put the proposed terms and any pending approvals in writing, and I’ll take it to our controller.","請把提案條件和待核准的項目寫成書面，我會交給我們的財務長。","That works. Put the terms and any pending approvals in writing, and I’ll move it forward on our side.","這樣可行。請把條件和待核准項目寫成書面，我會在我們這邊往下推進。"]
    ],
    [ // 1 · London · finance team wants site sign-off and documents
      ["Finance prefers the clock to start at site receipt. What would you need in return?","財務希望從工地簽收日起算。你們需要什麼交換條件？","Thank you, that helps me brief finance. We prefer site receipt. What would you need in return?","謝謝，這有助於我向財務說明。我們希望從簽收日起算。你們需要什麼交換條件？"],
      ["Finance will ask this first. Can you approve the terms yourself today?","財務一定會先問這個。你今天有權自己核准條款嗎？","Understood. Can you approve the terms yourself today? If not, I’ll tell finance who will.","了解。你今天有權自己核准條款嗎？如果沒有，我好告訴財務是誰要核准。"],
      ["I’ll need a date for finance. When will you send me a written update?","我需要給財務一個日期。你何時會書面回覆進度？","Very good. When will you send me a written update, so I can pass it to finance?","很好。你何時會書面回覆進度，讓我轉給財務？"],
      ["Please put the proposed terms and any pending approvals in writing; finance cannot work from a call.","請把提案條件和待核准的項目寫成書面；財務不能憑一通電話作業。","Thank you. Put the proposed terms and any pending approvals in writing, and I’ll pass them to finance.","謝謝。請把提案條件和待核准的項目寫成書面，我會轉給財務。"]
    ],
    [ // 2 · Frankfurt · purchase order wording must match the quote
      ["Our purchase order says the clock starts at site receipt, and the quote must match it. What would you need in return?","我們的採購單寫明從工地簽收日起算，報價單必須與之相符。你們需要什麼交換條件？","Good, that keeps the documents consistent. We prefer site receipt. What would you need in return?","很好，這樣文件才會一致。我們希望從簽收日起算。你們需要什麼交換條件？"],
      ["The wording must be exact. Can you approve the terms yourself today?","文字必須精確。你今天有權自己核准條款嗎？","Thank you for being clear. Can you approve the terms yourself today?","謝謝你說得清楚。你今天有權自己核准條款嗎？"],
      ["I need it in the file. When will you send me a written update?","我需要把它放進檔案。你何時會書面回覆進度？","Good. When will you send me a written update, so the order and the quote can be aligned?","很好。你何時會書面回覆進度，好讓採購單與報價單對齊？"],
      ["Please put the proposed terms and any pending approvals in writing. The wording on both documents must match.","請把提案條件和待核准的項目寫成書面。兩份文件的文字必須一致。","Good. Put the proposed terms and any pending approvals in writing, and I’ll align our purchase order with them.","好。請把提案條件和待核准的項目寫成書面，我會讓採購單與之對齊。"]
    ],
    [ // 3 · Tokyo · first order, wants to see the goods before the clock starts
      ["As this is our first order, we would like the clock to start when we see the goods. What would you need in return?","這是我們第一次下單，希望看到貨之後才開始算帳期。你們需要什麼交換條件？","Thank you for understanding our first order. We prefer site receipt. What would you need in return?","謝謝你理解我們這是第一次下單。我們希望從簽收日起算。你們需要什麼交換條件？"],
      ["Excuse me, may I ask whether you can approve the terms yourself today?","不好意思，請問你今天有權自己核准條款嗎？","I understand. Can you approve the terms yourself today, or is another person involved?","我明白。你今天有權自己核准條款嗎？還是還有其他人要參與？"],
      ["Thank you. When will you be able to send me a written update?","謝謝。你何時能書面回覆進度？","That is helpful. When will you be able to send me a written update?","這很有幫助。你何時能書面回覆進度？"],
      ["Thank you. Please put the proposed terms and any pending approvals in writing, so I can show our team.","謝謝。請把提案條件和待核准的項目寫成書面，我好給團隊看。","Thank you very much. Please put the proposed terms and any pending approvals in writing, and I will present them to our team.","非常謝謝。請把提案條件和待核准的項目寫成書面，我會向團隊報告。"]
    ],
    [ // 4 · Dubai · more hotels in planning, relationship first
      ["We have more hotels in mind, my friend, but for this one we prefer site receipt. What would you need in return?","朋友，我們還有幾間飯店在規劃，但這一單我們希望從簽收日起算。你們需要什麼交換條件？","Good, that is the spirit. For this hotel we prefer site receipt. What would you need in return?","很好，這就是合作的精神。這間飯店我們希望從簽收日起算。你們需要什麼交換條件？"],
      ["Between partners, speed matters. Can you approve the terms yourself today?","夥伴之間，速度很重要。你今天有權自己核准條款嗎？","I respect that. Can you approve the terms yourself today? If not, who decides?","我尊重這一點。你今天有權自己核准條款嗎？如果沒有，是誰決定？"],
      ["I do not like waiting without a date. When will you send me a written update?","沒有日期的等待我不喜歡。你何時會書面回覆進度？","Good. When will you send me a written update? Then we can speak about the next hotels.","很好。你何時會書面回覆進度？之後我們再談下一間飯店。"],
      ["Please put the proposed terms and any pending approvals in writing. Then I will talk with my partners.","請把提案條件和待核准的項目寫成書面，然後我再和合夥人討論。","Good. Put the proposed terms and any pending approvals in writing, and we can see about the next hotels.","很好。請把提案條件和待核准的項目寫成書面，我們再看看下一間飯店的事。"]
    ],
    [ // 5 · Sydney · tight opening schedule, wants an answer today
      ["We’re on a tight opening schedule. We prefer site receipt. What would you need in return?","我們的開幕時程很緊。我們希望從簽收日起算。你們需要什麼交換條件？","Great, that helps our opening schedule. We prefer site receipt. What would you need in return?","太好了，這對我們的開幕時程有幫助。我們希望從簽收日起算。你們需要什麼交換條件？"],
      ["I need an answer today. Can you approve the terms yourself today?","我今天就要答覆。你今天有權自己核准條款嗎？","Thanks for being upfront. Can you approve the terms yourself today?","謝謝你坦白。你今天有權自己核准條款嗎？"],
      ["If it isn’t today, give me a day. When will you send me a written update?","如果不是今天，至少給我一個日期。你何時會書面回覆進度？","Okay, that I can work with. When will you send me a written update?","好，這樣我可以配合。你何時會書面回覆進度？"],
      ["Please put the proposed terms and any pending approvals in writing, and do it quickly. We open soon.","請把提案條件和待核准的項目寫成書面，而且要快。我們快開幕了。","Thanks. Put the proposed terms and any pending approvals in writing and I’ll push it through on our side.","謝謝。請把提案條件和待核准的項目寫成書面，我會在我們這邊推進。"]
    ]
  ]
};

// The buyer's line for this scene, buyer and round (1 to 4), or null when the scene keeps its own line.
export function voice(scene, buyer, round, open = false) {
  const line = VOICES[scene]?.[buyer]?.[round - 1];
  if (!line) return null;
  return open ? [line[2], line[3]] : [line[0], line[1]];
}

// Scene 1 only: the buyer's first reaction (after the learner's very first reply) when the reply is about
// the specifications, a quality claim, payment or volume. REACTIONS[topic][buyer] = [EN, ZH].
export const REACTIONS = {
  spec: [
    ["I don’t have the full breakdown on my desk. Tell me which details you need to compare, and keep it short.","我手上沒有完整明細。告訴我你需要哪些資料來比較，簡短就好。"],
    ["I haven’t the full breakdown to hand, I’m afraid. Which details would you need to compare the two offers?","恐怕我手邊沒有完整明細。你需要哪些資料，才能比較這兩份報價？"],
    ["I do not have the complete breakdown yet. Which details exactly would you need in order to compare, so that I can request them?","我還沒有完整明細。你具體需要哪些資料來比較，我好去索取？"],
    ["I am sorry, I do not have the full breakdown with me. Which details would be useful for you to compare?","不好意思，我手上沒有完整明細。哪些資料對你比較有幫助？"],
    ["My friend, I do not carry the full breakdown. Tell me which details you need and I will ask my people.","朋友，我手邊沒有完整明細。告訴我你需要哪些資料，我請我的人去查。"],
    ["I haven’t got the full breakdown on me. Which details would you need to compare? I can chase them today.","我手邊沒有完整明細。你需要哪些資料來比較？我今天就可以去催。"]
  ],
  quality: [
    ["Every supplier says that. What exactly would I be paying more for? Be specific.","每家供應商都這麼說。我多付的錢究竟買到什麼？說具體一點。"],
    ["I’m sure it is lovely, but every supplier says that. What exactly would we be paying more for?","我相信品質很好，但每家供應商都這麼說。我們多付的錢究竟買到什麼？"],
    ["Quality is a claim, not a document. What exactly would I be paying more for, and where can I verify it?","品質只是一個說法，不是文件。我多付的錢究竟買到什麼？我能在哪裡驗證？"],
    ["I understand that you value your quality. What exactly would we be paying more for, and how can we confirm it?","我理解你很重視自家品質。我們多付的錢究竟買到什麼？我們要怎麼確認？"],
    ["Everyone tells me they are the best, my friend. What exactly would I be paying more for?","朋友，每個人都說自己最好。我多付的錢究竟買到什麼？"],
    ["Every supplier says that. What exactly would I be paying more for? My customers will ask.","每家供應商都這麼說。我多付的錢究竟買到什麼？我的客人一定會問。"]
  ],
  payment: [
    ["Are you asking us to pay sooner? How would that affect the price review? Straight answer.","你是要我們提早付款嗎？那會怎麼影響價格審核？請直接回答。"],
    ["Are you suggesting we pay sooner? I’d like to understand how that would affect the price review.","你是建議我們提早付款嗎？我想了解這會怎麼影響價格審核。"],
    ["Are you asking us to pay sooner? Our payment terms are fixed by contract, so how would that affect the price review?","你是要我們提早付款嗎？我們的付款條件由合約規定，這會怎麼影響價格審核？"],
    ["Excuse me, are you asking us to pay sooner? How would that affect the price review?","不好意思，你是希望我們提早付款嗎？這會怎麼影響價格審核？"],
    ["Pay sooner, my friend? That is a big ask. How would it affect the price review?","要提早付款嗎，朋友？這要求不小。這會怎麼影響價格審核？"],
    ["Are you asking us to pay sooner? Cash is tight before launch. How would that affect the price review?","你是要我們提早付款嗎？上市前現金很緊。這會怎麼影響價格審核？"]
  ],
  volume: [
    ["Would you base the review on our first order or our annual forecast? Numbers, please.","你會依首單數量還是全年預估量評估？請給我數字。"],
    ["Would you base the review on our first order, or on the annual forecast for the range?","你會依首單數量，還是整個系列的全年預估量來評估？"],
    ["Would you base the review on our first order or on the annual forecast? I need to know which figure to document.","你會依首單數量還是全年預估量評估？我需要知道要記錄哪一個數字。"],
    ["May I ask whether you would base the review on our trial order or on a yearly forecast?","請問你會依試單數量，還是依全年預估量評估？"],
    ["Would you base the review on our first order or our annual forecast? The bigger picture is where I like to talk.","你會依首單數量還是全年預估量評估？我比較喜歡談大局。"],
    ["Would you base the review on our first order or our annual forecast? I can split it by season.","你會依首單數量還是全年預估量評估？我可以依季節拆開。"]
  ]
};
export function reaction(topic, buyer) { return REACTIONS[topic]?.[buyer] ?? null; }
