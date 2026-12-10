const make = (rows) => rows.trim().split("\n").map((row) => {
  const [phrase, meaning, example, translation, gap] = row.split("~");
  return [phrase, meaning, example, translation, gap];
});
export const ENTRY_PHRASES = {
  beginner: make(`
Hello.~你好。~Hello, Anna!~安娜，你好！~Hello
Good morning.~早安。~Good morning, Dad.~爸爸，早安。~Good morning
How are you?~你好嗎？~How are you today?~你今天好嗎？~How are you
I'm fine.~我很好。~I'm fine, thank you.~我很好，謝謝。~I'm fine
Nice to meet you.~很高興認識你。~Nice to meet you, Sam.~山姆，很高興認識你。~Nice to meet you
See you soon.~待會見。~See you soon at school.~待會在學校見。~See you soon
Thank you.~謝謝你。~Thank you for the meal.~謝謝你的餐點。~Thank you
You're welcome.~不客氣。~You're welcome, Mia.~米亞，不客氣。~You're welcome
Excuse me.~不好意思。~Excuse me, where is the bus stop?~不好意思，公車站在哪裡？~Excuse me
I'm sorry.~對不起。~I'm sorry I'm late.~很抱歉我遲到了。~I'm sorry
No problem.~沒問題。~No problem, I can help.~沒問題，我可以幫忙。~No problem
I don't know.~我不知道。~I don't know his name.~我不知道他的名字。~I don't know
Please sit down.~請坐下。~Please sit down here.~請在這裡坐下。~sit down
Come with me.~跟我來。~Come with me to the shop.~跟我一起去商店。~Come with me
Wait a minute.~等一下。~Wait a minute, please.~請等一下。~Wait a minute
What time is it?~現在幾點？~What time is it now?~現在幾點？~What time is it
It's three o'clock.~現在三點。~It's three o'clock already.~已經三點了。~three o'clock
See you tomorrow.~明天見。~See you tomorrow at work.~明天上班見。~See you tomorrow
Have a nice day.~祝你今天愉快。~Have a nice day, Mr. Lee.~李先生，祝你今天愉快。~Have a nice day
I'm ready.~我準備好了。~I'm ready for class.~我準備好上課了。~I'm ready
I'd like water.~我想要水。~I'd like some water, please.~麻煩給我一些水。~I'd like
Can I have this?~我可以拿這個嗎？~Can I have this, please?~請問我可以拿這個嗎？~Can I have this
How much is it?~這個多少錢？~How much is it today?~今天這個多少錢？~How much is it
Here you are.~給你。~Here you are. Here's your coffee.~給你，這是你的咖啡。~Here you are
I need a bag.~我需要一個袋子。~I need a small bag.~我需要一個小袋子。~bag
Where is the bus?~公車在哪裡？~Where is the bus now?~公車現在在哪裡？~Where is the bus
Turn left here.~在這裡左轉。~Turn left here, please.~請在這裡左轉。~Turn left
Go straight ahead.~直走。~Go straight ahead to the bank.~直走到銀行。~Go straight ahead
It's near here.~就在附近。~The school is near here.~學校就在附近。~near here
Let's go home.~我們回家吧。~Let's go home after lunch.~我們午餐後回家吧。~Let's go home
`),
  intermediate: make(`
Make an appointment.~預約。~I need to make an appointment today.~我今天需要預約。~make an appointment
Make a list.~列清單。~Let's make a list before shopping.~我們購物前先列清單。~make a list
Take a break.~休息一下。~We can take a break after lunch.~我們可以午餐後休息一下。~take a break
Take a seat.~請坐。~Please take a seat by the window.~請在窗邊坐。~take a seat
Have a look.~看一下。~Have a look at this simple chart.~看一下這張簡單的圖表。~Have a look
Have a good time.~玩得愉快。~Have a good time on your trip.~祝你旅途愉快。~Have a good time
Keep in touch.~保持聯絡。~Let's keep in touch after the course.~課程結束後保持聯絡。~keep in touch
Get ready.~準備好。~Please get ready for the morning meeting.~請準備好參加早上的會議。~get ready
Find out.~查明；找出。~We need to find out the delivery date.~我們需要查明交貨日期。~find out
Fill out.~填寫。~Please fill out this short form.~請填寫這份簡短表格。~fill out
Look for.~尋找。~I will look for a larger room.~我會找一間較大的房間。~look for
Look forward to.~期待。~We look forward to your reply.~我們期待您的回覆。~look forward to
Come back.~回來。~Please come back before five.~請在五點前回來。~come back
Go ahead.~請繼續；請先做。~You can go ahead with the next step.~你可以繼續下一步。~go ahead
Work together.~一起合作。~Our teams work together on each project.~我們的團隊在每個專案中合作。~work together
On time.~準時。~The bus arrived on time this morning.~公車今天早上準時抵達。~on time
In a hurry.~匆忙。~She left in a hurry this morning.~她今天早上匆忙離開。~in a hurry
At first.~起初。~At first, the new schedule seemed difficult.~起初，新時程看起來很難。~At first
For example.~例如。~For example, we can meet on Tuesday.~例如，我們可以星期二見面。~For example
Right away.~立刻。~I will send the file right away.~我會立刻寄出檔案。~right away
Make sure.~確認。~Please make sure the door is locked.~請確認門已鎖好。~make sure
Take care of.~照顧；處理。~He takes care of the customer calls.~他負責處理客戶來電。~takes care of
Put away.~收好。~Please put away the tools after work.~請在工作後把工具收好。~put away
Try again.~再試一次。~If the link fails, try again later.~如果連結失效，稍後再試一次。~try again
Write down.~寫下。~Write down the order number for me.~請幫我寫下訂單編號。~Write down
Pick up.~接；拿起。~I can pick up the package tomorrow.~我明天可以去取包裹。~pick up
Drop off.~送到；放下。~Please drop off the keys at reception.~請把鑰匙送到接待處。~drop off
Check in.~報到；確認。~We should check in before the meeting.~我們應該在會議前確認一下。~check in
Set up.~設置；安排。~They will set up a small display area.~他們會設置一個小型展示區。~set up
Run out of.~用完。~We ran out of paper during the workshop.~我們在工作坊中把紙用完了。~ran out of
`)
};
