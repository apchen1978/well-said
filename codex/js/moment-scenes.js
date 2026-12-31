// Public role-play scripts. Each row is an independent practice situation.
export const scenes={
travel:[
["機場報到","Are you checking any bags today?","今天有行李要託運嗎？","Just one suitcase. Can I take this bag on board?","我只託運一個行李箱。這個包可以帶上機嗎？","確認託運件數和隨身行李。"],
["入境詢問","What brings you here?","這趟來訪的目的是什麼？","I’m here on vacation for a week.","我來度假一週。","依自己的實際目的和停留時間回答。"],
["找到司機","I’m outside the terminal. Where should I meet you?","我在航廈外。去哪裡接你？","I’m by exit three. Could you meet me there?","我在三號出口，可以來這裡接我嗎？","說出明確地標，確認碰面位置。","ride"],
["前往飯店","Would you like to take the express train?","想搭快車嗎？","Does it stop near my hotel? How much is a ticket?","有停在飯店附近嗎？車票多少錢？","確認站名與費用。","train"],
["入住與寄物","Your room won’t be ready until three.","房間三點才能入住。","Could I leave my luggage here until then?","那之前我能先把行李寄在這裡嗎？","提早到達，先處理行李。","luggage"],
["餐廳點餐","Are you ready to order?","準備好點餐了嗎？","What would you recommend without dairy?","不含乳製品的餐點，你推薦哪一道？","說出實際飲食需求，再確認食材。","table"],
["轉車問路","Where are you trying to go?","你想去哪裡？","Could you show me where to change trains on the map?","可以在地圖上指給我看在哪裡轉車嗎？","問清轉乘地點。","directions"],
["預約展覽","Do you have a timed ticket?","有分時入場的票嗎？","Not yet. Is there a slot this afternoon?","還沒有，今天下午還有時段嗎？","確認還能預約的時段。","orsay"],
["請當地人推薦","Have you tried any local food yet?","吃過什麼當地美食了嗎？","Not yet. Where do you usually go for breakfast?","還沒，你平常去哪裡吃早餐？","把問題交給對方，聽完再追問。","taipei"],
["購物與退換","How does that fit?","這件合身嗎？","Could I try the next size up?","我可以試試大一號的嗎？","說出想換的尺寸。","size"],
["房間有狀況","What seems to be the problem?","遇到什麼問題了？","The air conditioner isn’t working. Could someone take a look?","冷氣壞了，可以請人來看看嗎？","描述故障並提出具體請求。"],
["錯過轉機","Your flight has been delayed.","你的航班延誤了。","I might miss my connection. What are my options?","我可能趕不上轉機，有哪些選擇？","先確認替代方案，不假設已經改票。","connection"],
["行李沒到","Can you describe your suitcase?","可以描述一下你的行李箱嗎？","It’s a blue suitcase with a red tag. Here’s my baggage receipt.","是藍色行李箱，上面掛著紅色吊牌。這是行李收據。","換成自己行李的顏色與特徵。"],
["找不到集合點","Can you see the meeting point?","看得到集合點嗎？","I’m a little lost. Could you send me a picture of the entrance?","我有點迷路，可以傳入口的照片給我嗎？","聽不懂時改用另一種方式確認。"]],
interview:[
["介紹自己","Could you tell me a little about yourself?","可以簡單介紹一下自己嗎？","I enjoy solving practical problems. One example is a scheduling project I worked on.","我喜歡解決實際問題，例如我參與過的排程專案。","從自己的經歷選一件和職缺有關的事。"],
["具體的挑戰","Tell me about a challenge you faced.","說說你遇過的挑戰。","Our team had two deadlines on the same day. I helped us agree on priorities.","團隊有兩件事同一天到期。我協助大家排出先後。","依序說明情境、責任、行動、實際結果。","priority"],
["個人貢獻","What did you personally contribute?","你個人做了什麼？","I mapped out the work and asked each person to confirm their deadline.","我整理工作內容，請每個人確認期限。","分清團隊成果與自己實際負責的部分。"],
["回看選擇","What would you do differently next time?","下次你會怎麼調整？","I’d check for conflicting deadlines before we commit to a date.","承諾日期前，我會先確認有沒有其他期限衝突。","說出一個具體改變及理由。"],
["換你提問","What would you like to ask us?","你想問我們什麼？","What would success look like in the first six months?","前六個月做到什麼算是表現好？","問一件能幫你判斷職缺是否適合的事。"],
["應徵動機","Why are you interested in this role?","為什麼對這份工作有興趣？","I’d like to work more closely with customers and use my planning skills.","我想與客戶密切合作，運用我的規劃能力。","連結實際職務和自身經驗。"],
["薪資討論","What are your salary expectations?","你的期望薪資是多少？","Could you share the budgeted range for this role?","方便分享這個職缺的預算範圍嗎？","想清楚範圍與條件，不必填入真實薪資。"]],
business:[
["確認議程","Can we meet at two tomorrow?","明天兩點可以碰面嗎？","Do you mean two in the afternoon, Berlin time?","你指的是柏林時間下午兩點嗎？","先確認日期、時區及與會者。","meeting"],
["初次見面","How was your trip?","一路還順利嗎？","It went smoothly, thank you. It’s good to finally meet in person.","一路很順利，謝謝。終於見到本人了，很高興。","簡短寒暄，再把話題帶到來訪目的。","introduce"],
["會議縮短","We only have twenty minutes. Can we focus on delivery and pricing?","只剩二十分鐘，能先談交期和價格嗎？","Of course. Could we confirm quantities and specifications first?","當然。可以先確認數量與規格嗎？","接受議程調整，不代表接受價格和交期。"],
["產品示範","Can we try this in one room first?","能先在一間房試用嗎？","What would you like to test before considering a wider rollout?","考慮擴大採用前，想先測試什麼？","問清試用範圍與驗收方式。","mockroom"],
["釐清期限","Can you get this to me by Friday?","最晚星期五能給我嗎？","What time on Friday do you need it, and in which time zone?","星期五幾點需要？是哪個時區？","區分需求與已承諾期限。","clarify"],
["商務午餐","Is this your first time here?","第一次來這裡嗎？","Yes. Is there a local dish you’d recommend?","對，有推薦的當地菜嗎？","依實際情況回答，再延續話題。","greensauce"],
["會議結尾","So, is the delivery date confirmed?","交期確認了嗎？","Not yet. I’ll check with production and send you an update.","還沒有，我會和生產部門確認後再回覆。","區分已討論、待確認與已核准。"],
["會後跟進","What should we send you after the meeting?","會後需要我們提供什麼？","Please send the final specifications so we can review the timeline.","請寄最終規格，讓我們評估時程。","寫下雙方下一步，未決事項另列。"]],
show:[
["攤位開場","I’m just looking around.","我只是隨便看看。","Of course. Feel free to take a look. What caught your eye?","當然，請慢慢看。什麼吸引了你的目光？","先給空間，再用一個問題了解興趣。"],
["探索專案","We’re furnishing a hotel with a hundred and twenty rooms.","我們正在籌備一間一百二十間客房的飯店。","Which areas are you sourcing for, and who will review the samples?","要採購哪些區域的產品？誰會看樣品？","房間數不等於訂單數量。確認用途和決策角色。"],
["介紹材質","What makes this finish different?","這個表面處理有什麼不同？","Feel the edge here. Is that the texture you’re looking for?","摸摸這裡的邊緣，這是你想要的質感嗎？","介紹看得到、摸得到的特色。","salone"],
["技術條件","Is this suitable for hotel projects?","這款適合飯店專案嗎？","Which test requirements apply? I’ll check the reports for this fabric.","需要符合哪些測試要求？我會核對這款布料的報告。","未核對產品型號、用途和報告前，不保證合規。"],
["釐清詢價","Can you give me a price today?","今天能給價格嗎？","Could we confirm the quantity, specifications, currency and delivery terms first?","能先確認數量、規格、幣別與交貨條件嗎？","報價前補齊條件，包含指定地點。"],
["樣品與運費","Could you send us a sample this week?","這星期能寄樣品嗎？","Let me check availability, sample charges and freight before confirming dispatch.","確認寄件前，我先查庫存、樣品費與運費。","樣品不一定免費，寄出日也不等於到達日。","kowloon"],
["價格施壓","Your competitor is offering twelve percent less. Can you match that?","競爭對手低百分之十二，你能跟價嗎？","Are we comparing the same specifications, quantities and payment terms?","比較的規格、數量與付款條件都相同嗎？","先確認同基準。任何讓價都需符合核准權限。","ginza"],
["展後跟進","What can we expect from you after the show?","展後你們會提供什麼？","I’ll review your requirements and follow up with the outstanding questions.","我會檢視需求，再跟進待釐清的問題。","取得聯絡同意，列出已談事項與待確認條件。","heimtextil"]],
buy:[
["說明採購目的","What brings you to the show?","這次來展會的目的是什麼？","We’re exploring fabrics for a hotel renovation.","我們正在尋找飯店翻新的布料。","說明用途，不先承諾採購。"],
["確認規格","Would you like to see our best seller?","想看看我們最暢銷的款式嗎？","Could I see the test reports for this specific fabric?","能看這款布料的測試報告嗎？","核對測試樣品與實際型號。","rugorder"],
["樣品申請","How many samples do you need?","需要多少樣品？","Could you quote for two samples, including shipping?","可以提供兩份樣品含運的報價嗎？","詢價與下單分開。"],
["避免提前排產","Should I reserve a production slot?","需要先預留產能嗎？","Not yet. Please send a written quote without booking a slot.","先不用。請先提供書面報價，不要排產。","試單也要取得授權。","pilotorder"],
["展後回覆","Can we count on an order this month?","這個月可以確定下單嗎？","We’re still evaluating suppliers. No order has been approved.","我們還在評估供應商，目前尚未核准訂單。","說明評估狀態，不預告未核准的採購。"]]
};
export const clip=(key,i,side=0)=>"audio/moment-"+key+"-"+i+"-"+side+".mp3";
// Bytes per prompt and reply in scene order, for the offline size estimate.
export const clipSizes={"travel":[17712,31824,13680,18432,28512,29088,18576,30816,19584,19728,13968,19728,15264,22032,15840,28224,19008,30672,13680,16416,16272,34560,15840,29808,17424,35712,16128,33552],"interview":[19008,46224,18576,40176,18000,28512,19152,27792,16704,23904,18720,29520,19584,21600],"business":[15696,23184,12960,36288,37152,36576,19296,27216,17856,25344,15984,29232,21744,32976,18432,29088],"show":[15552,39024,25056,28512,17568,33120,21024,37008,16416,37296,18720,35568,37152,31968,20592,30096],"buy":[15408,24624,18144,24336,16560,24192,19152,33840,18144,36432]};
