# Reference transcripts (7 reels)

How these were made: Whisper large-v3 run on the downloaded reels in 8–10 s chunks, rendered in Roman Hinglish. A few words at chunk edges were lost under the music; those gaps were filled from the post caption, which follows the VO almost word for word. Gap fills are in `[brackets]`. Times are approximate starts in seconds.

Use these as **few-shot examples of rhythm and sentence shape**, not as text to copy.

| # | Creator | Topic | Length | Likes | Comments | Series tag |
|---|---|---|---|---|---|---|
| r1 | DevMonk (@devmonk.preetam) | RAC berth at 2 AM | 122 s | 197.6k | **16,249** | SYSTEM DESIGN · RAILWAYS RAC |
| r2 | Few Shot Studio | Train stuck at outer signal | 138 s | 146.1k | 314 | ISSE KEHTE HAIN · 009 |
| r3 | Few Shot Studio | Lift skipped your floor | 114 s | 34.8k | 86 | ISSE KEHTE HAIN · 008 |
| r4 | Few Shot Studio | RAC ticket | 92 s | 152.6k | 733 | SYSTEM DESIGN · 026 |
| r5 | Few Shot Studio | "Close all" and Android RAM | 149 s | 11.9k | 81 | ISSE KEHTE HAIN · 006 |
| r6 | Few Shot Studio | Amazon next-day delivery | 161 s | 10.0k | 55 | SYSTEM DESIGN · 036 |
| r7 | Few Shot Studio | BGMI headshot and server | 158 s | 26.7k | 48 | SYSTEM DESIGN · 025 |

---

## r4 · Few Shot · RAC (92 s, the tightest one)

- **[0]** Poora paisa diya, ticket pe RAC, aur side lower pe ek anjaan aadmi ke saath poori raat. Kyun?
- **[6]** Kyunki railways ke saamne ek mushkil sawaal hai. Log aakhri pal tak ticket cancel karte hain, to train ki ek bhi berth khaali kaise na jaaye? Chaliye iska system design karte hain.
- **[16]** Tumhe kal Delhi se Patna jaana hai, aur train full hai. Agar railways sirf poori berth bechti, to aakhri din cancel hui berth khaali chali jaati. Aur agar airline ki tarah zyada ticket bech deti, to log khade-khade jaate.
- **[27]** Isliye beech ka raasta nikaala gaya. Ek side lower berth, do log. Har kisi ko baithne ki jagah pakki, aur jaise hi koi berth khaali hoti hai, use lene wala pehle se train mein baitha hai. Ise kehte hain RAC, Reservation Against Cancellation.
- **[40]** Ab system ke andar chalte hain. Har quota ki apni ek line hai. Sabse aage confirmed, phir RAC, phir waiting. Ek confirmed passenger cancel karta hai, to uski berth RAC 1 ko milti hai, RAC 1 ki aadhi seat waiting 1 ko, aur poori line ek kadam aage badh jaati hai.
- **[55]** Har ticket waiting se RAC, aur RAC se confirmed ki taraf chalta hai. Ise state machine kehte hain.
- **[61]** Phir aata hai chart, ek bada batch job. Train chalne se das ghante pehle, ya subah aur dopahar ki train ke liye pichhli raat aath baje. Bache hue quota ki berth bhi isi line ko mil jaati hai. Aakhri chart train chalne se aadha ghanta pehle banta hai.
- **[74]** Aur train chalne ke baad koi confirmed passenger aaya hi nahi, to TTE apne handheld device pe wo berth agle RAC passenger ko de deta hai.
- **[83]** Kabhi RAC pe poori raat baith ke gaye ho, ya beech raat mein poori berth mil gayi? Comment mein batao.
- **[88]** This is Few Shot Studio. Big ideas, one example at a time.

## r1 · DevMonk · RAC (122 s, the comment magnet)

- **[0]** Full ticket ka paisa diya, aur mili aadhi berth. Ticket pe RAC 7, aur bagal mein ek ajnabi uncle. **Par ruko.** Raat 2 baje yahi ticket tumhe poori berth dila sakta hai. Bas pata hona chahiye ki andar kya chal raha hai.
- **[12]** RAC kyun? Kyunki har train mein raat tak kuch log cancel karte hain, aur kuch aate hi nahi. To tumhe berth ki jagah aadhi seat milti hai. Ek side lower ki do seats, do RAC tickets. Jo bhi berth khaali hogi, tumhe bas uth ke wahan jaana hai. Isliye naam hai Reservation Against Cancellation.
- **[29]** Ab tumhara RAC 7 rehta kahan hai? Railways ke booking server, PRS mein. PRS ke andar har train, har class ki ek list hai, order mein. Sabse aage RAC 1, aur sabse peeche waiting list.
- **[40]** Jab bhi koi confirmed ticket cancel hota hai, PRS list ka pehla naam uthata hai, usko berth deta hai, aur baaki sabka number ek ghat jaata hai. Tum RAC 7 se RAC 6. Aur ticket kabhi peeche nahi jaata. Teen hi stages hain: waiting list, RAC aur confirmed, aur aage badhne ke fixed rules.
- **[57]** Par ek-ek cancel se tum 2 baje tak nahi pahunchoge. Ek waqt aata hai jab poori list ek saath hilti hai. Wo waqt hai chart. Chart matlab PRS is list ko lock kar deta hai. Lock se pehle ek batch job chalta hai: raat ki train ke liye around 10 ghante pehle, aur subah 5 se dopahar 2 baje tak ki train ke liye pichhle din raat 8 baje. Is hisaab mein Tatkal aur senior citizen ke jo quota khaali reh gaye, wo isi list mein mil jaate hain. Tum seedha RAC 2.
- **[84]** Departure se 30 minute pehle PRS list ek baar aur kholta hai: aakhri cancellations. Tum RAC 1. Par berth? Abhi bhi nahi.
- **[92]** Train chal padi. Ab list PRS ke paas nahi, TTE ke haath mein hai: uska handheld device, jismein poora chart load hai. Coach B4, seat 20: koi nahi aaya. TTE absent mark karta hai, device ye update PRS ko bhejta hai, aur screen pe aata hai: is berth ka agla haqdaar, RAC 1. Tum. [Raat 2 baje, uncle poori side lower pe, aur tum apni berth pe.]
- **[112]** Poora flow ek page mein chahiye? Follow karo aur comment karo "RAC". DM mein bhejta hoon. Aur us dost ko bhejo jo regularly train mein jaata hai.

## r2 · Few Shot · Outer signal (138 s, the most-liked Few Shot reel here)

- **[0]** Train outer pe ruk gayi. Tum bag leke gate pe khade ho. Station saamne hai, platform khaali hai. Par 40 minute se signal laal hai. Kyun?
- **[8]** Sabko lagta hai platform khaali hai to train aa sakti hai. Par train ko sirf platform nahi, wahan tak ka poora raasta khaali chahiye. [Aur us raaste pe abhi ek taala laga hai.]
- **[16]** Ye taala isliye hai kyunki train car ki tarah brake nahi maar sakti. Poori speed pe use rukne mein lagbhag 1 km lag jaata hai. Aage ki train dikhne tak der ho chuki hoti hai.
- **[26]** Isliye railway ne poori patri ko tukdon mein baanta hai. Har tukda ek block hai, aur ek block mein ek waqt pe ek hi train rehti hai. Tumhari train ko apna block mil chuka hai, isliye wo outer tak aa gayi.
- **[40]** Par aage station hai, aur station ka taala alag hai. Platform tak ke raaste mein kaante hain, jahan se train ek patri se doosri patri pe jaati hai. Abhi un kaanton se koi aur train nikal rahi hai, isliye wo raasta us train ke naam pe lock hai.
- **[52]** Jab tak wo lock khulta nahi, station master chahe bhi, to tumhe signal nahi de sakta. Machine use rok deti hai. Ise interlocking kehte hain. Bade station pe aisi trainein ek ke baad ek nikalti hain, isliye tumhari baari mein 40 minute lag jaate hain.
- **[64]** **Ab aata hai sabse mazedaar hissa.** Pehle is taale ki chaabi driver ke haath mein hoti thi. Station ki machine se steel ki ek gend nikalti thi, aur driver use lekar hi block mein ja sakta tha. Agle station pe bhi waisi machine thi, aur dono taar se judi thi. Jab tak wo gend kisi ek machine mein wapas nahi jaati thi, dono mein se koi bhi agli gend nahi deti thi. Is gend ko token kehte the.
- **[86]** Computer mein bhi yahi taala lagta hai. Blinkit ke ek interview mein pucha gaya tha: BookMyShow jaisa ticket booking system design karo. [Wahan ek hi seat do log ek saath chunein, to computer us seat pe taala laga deta hai,] aur ek waqt pe wo seat ek hi insaan ke paas rehti hai. Ise kehte hain mutex, yaani mutual exclusion.
- **[104]** Agli baar train outer pe ruke, to yaad rakhna, wahi laal signal tumhe takkar se bacha raha hai. Taala machine lagaati hai, par pehle kaun jaayega, ye insaan tay karta hai. Kabhi wo khaali platform kisi aur train ke liye rakha hota hai.
- **[117]** Ab station tumhara hai, aur platform ek hi khaali hai. Outer pe ek passenger train 40 minute se khadi hai. Doosri line se Rajdhani aa rahi hai, bilkul time pe. Passenger ko pehle loge, to Rajdhani late hogi. Rajdhani ko pehle loge, to passenger aur rukegi. Pehle kise loge? Comment pe batao.
- **[133]** This is Few Shot Studio. Big ideas, one example at a time.

## r3 · Few Shot · Lift (114 s)

- **[0]** Button pehle tumne dabaya. Lift ruki nahi. Tumhare saamne se upar nikal gayi, 9th floor waale ke liye, jisne baad mein dabaya tha. Kyun?
- **[7]** Kyunki lift ke saamne ek mushkil sawaal hai. Sabko jaldi hai, aur lift ko decide karna hai ki pehle kise le. Amazon ke ek SDE 2 interview mein yahi pucha gaya tha.
- **[16]** [Agar lift pehle aao, pehle pao pe chalti,] to wo tumhe neeche chhodti, phir khaali upar jaati 9th floor tak. Bheed mein ye khaali chakkar judte jaate, aur sabka safar lagbhag dedh guna lamba ho jaata. Aur agar wo sabse paas waale ko pehle leti, to door waale ki baari khisakti rehti.
- **[32]** Isliye lift baari se nahi, raaste se chalti hai. Wo ek taraf jaati hai, usi taraf waalon ko leti hai, aur tab tak nahi mudti jab tak us taraf koi bacha hai. Lift aaj tumhe thoda rukwaati hai, taaki poori building kam ruke.
- **[45]** Ab lift ke andar chalte hain. Bahar ke do button batate hain ki tum kis taraf jaoge. Upar jaate hue lift sirf unke liye rukti hai jinhone upar ka button dabaya, [ya jinhe andar se utarna hai]. Tumhara neeche ka button wo yaad rakhti hai. Aur jahan bahar ek hi button hota hai, wahan lift maan leti hai ki sab neeche jaayenge. Lift banane waale ise collective control kehte hain.
- **[66]** Phir aati hai office ki lift. Kuch offices mein lift ke andar floor ka button hi nahi hota. Bahar screen pe tum dabaate ho 20, aur screen kehti hai: Lift C. 20th floor waale sab ek hi lift mein jaate hain, taaki lift kam ruke. Kabhi tum thoda zyada rukte ho, par sab jaldi pahunchte hain. Ise destination dispatch kehte hain.
- **[83]** Aur baar-baar button dabaane se? Baar-baar dabaane se kuch nahi hota. Light jal gayi, matlab lift ne tumhe pehli baar mein hi sun liya.
- **[90]** Computer mein, hard disk pe data padhne aur likhne ke liye bhi yahi rule bana, aur uska naam lift pe pada. Ise kehte hain elevator algorithm.
- **[98]** Agli baar lift tumhare saamne se nikal jaaye, to wo tumhe bhooli nahi hai. Wo laut ke tumhe legi.
- **[104]** Ab lift tumhari hai. Pehle aao pehle pao rakhoge, ya raaste se chaloge? Comment mein batao.
- **[109]** This is Few Shot Studio. Big ideas, one example at a time.

## r5 · Few Shot · Android RAM (149 s)

- **[0]** Tumne Close all dabaya, saare apps band kar diye. Phir bhi RAM bhari ki bhari. Tumne socha, ab to ek RAM cleaner app chahiye. Par RAM hai kis liye? [Sabko lagta hai, RAM jitni khaali, phone utna fast.]
- **[8]** Par Android ka rule ulta hai. Free memory is wasted memory. Yaani khaali RAM, bekaar RAM.
- **[16]** Phone ke andar storage ek bada cupboard hai, jismein saare apps rakhe hain, par usse app nikaalne mein time lagta hai. RAM ek table hai, jahan se app jaldi uth jaata hai. Par table chhoti hai, sab kuch wahan nahi rakh sakte.
- **[28]** Close all se pehle tumne Instagram chhod ke WhatsApp khola tha. Android ne use cupboard mein wapas nahi bheja, table pe hi park kar diya, taaki wo jaldi khule. Is parked app ko cached process kehte hain.
- **[40]** Par jagah kam padi, to table se kaunsa app hatega? Ye Android ke code ki ek line decide karti hai, wahi Android jo 300 crore se zyada active devices pe chalta hai. Jo app tum abhi kholte ho, wo line mein sabse aage aata hai. Jise sabse pehle chhoda tha, wo sabse peeche khisakta hai, aur hatne ki baari usi ki aati hai. Is rule ko eviction policy kehte hain.
- **[60]** Har app ko ek score bhi milta hai, jise out of memory score kehte hain. Saamne khule app ka score 0 hota hai, parked apps ka score 900 se shuru hota hai, aur app jitna purana hota hai, score utna badhta hai.
- **[73]** Ab maan lo, camera kholte hi jagah kam pad gayi. To sabse bade score waale, yaani sabse purane parked apps band hote hain. Ye kaam low memory killer karta hai. Line mein aage waala Instagram bach jaata hai.
- **[85]** Par tumhare Close all ne table khaali kar di. Isliye subah Instagram ko cupboard se nikaal ke shuru se banana pada, aur wo logo se khula. Ise cold start kehte hain. Ismein phone ko table se uthaane se kahin zyada kaam karna padta hai.
- **[98]** Aur wo RAM cleaner app? Naye Android pe wo doosre apps band karne ko kehta hai, to Android uski baat maanta hi nahi. [Android kehta hai, bina wajah apps band karna phone ko slow kar sakta hai,] aur battery zyada kha sakta hai.
- **[112]** **Ab ek twist.** Settings mein ek option hota hai, Extended RAM. Lagta hai free mein RAM badh gayi. Par ye cupboard ka hi ek kona hai, jispe table ka naam likha hai. Parked apps wahan chale jaate hain. Android khud aisa kyun nahi karta? Kyunki storage pe baar-baar likhne se wo ghis sakta hai. [Kam RAM waale phone pe thode zyada apps parked rehte hain, par phone fast nahi hota.]
- **[128]** Jo sabse pehle chhoda, wahi sabse pehle jaaye. Interview mein ise LRU cache kehte hain.
- **[138]** Sone se pehle, Close all dabaoge, ya table Android pe chhod doge? Comment mein batao.
- **[144]** This is Few Shot Studio. Big ideas, one example at a time.

## r6 · Few Shot · Amazon next-day delivery (161 s)

- **[0]** Raat 11 baje tumne Amazon pe ek phone ka Buy Now dabaya, aur screen pe likha aaya: Arriving tomorrow. Ek raat mein kaise?
- **[8]** Sabko lagta hai order aate hi Amazon bhaag-daud shuru karta hai. Par tumhara phone tumhare order se pehle hi tumhare sheher ke paas ek godaam mein pahunch chuka tha. Kyunki Amazon pehle se andaaza laga leta hai ki kahan kya bikega. Amazon India ek saal mein 55 crore se zyada products usi din ya agle din pahunchata hai.
- **[27]** Amazon ke ek SDE 2 interview mein yahi pucha gaya tha: Amazon jaisi e-commerce company ke liye package delivery system design karo.
- **[33]** Ye godaam paanch football maidaan jitna bada hai. Usmein tumhara phone kahan rakha hai? Ek pressure cooker aur bachchon ki kitaab ke beech. Kyunki wahan kisi cheez ki fix shelf nahi hoti. Jahan jagah khaali mili, saamaan wahin rakh diya jaata hai. [Ise random stow kehte hain.]
- **[48]** Par bina fix shelf ke tumhara phone milega kaise? Milega, kyunki computer ko har cheez ki jagah pata hoti hai. Buy Now dabate hi ek worker ke scanner pe tumhare phone ki shelf aa jaati hai. Worker phone nikaalta hai, aur wo pack ho jaata hai.
- **[63]** Saare box ek jaise dikhte hain. Kaise pata chalega ki is box mein tumhara phone hi hai? Pata weight se chalta hai. Computer ko pata hai ki is box ka weight kitna hona chahiye. Ek machine use check karke us pe tumhare naam aur address ka label lagaati hai. Weight mein fark nikla, to box line se bahar ho jaata hai. Is station ko SLAM kehte hain.
- **[83]** Label ke pin code se belt box ko alag karti hai, aur usi raat ek truck use tumhare area ke delivery station pahuncha deta hai.
- **[90]** Subah ek rider ke bag mein tumhare phone samet 30 parcel hain. Ab wo kis ghar pe pehle jaaye? Sirf 15 gharon ke liye bhi raaste ke 87 billion se zyada tareeke bante hain. Is sawaal ko travelling salesman problem kehte hain. Isliye Amazon sabse chhota raasta nahi dhoondhta, wo paas-paas ke gharon ko jod ke ek kaafi achha raasta jaldi nikaal leta hai.
- **[112]** **Ab aata hai sabse mazedaar hissa.** Is saal Great Indian Festival ke pehle din Amazon pe har second 7 jodi joote bik rahe the, aam din se 7 guna. Agar ek cheez ka saara stock ek hi shelf pe hota, to worker wahan line mein khade rehte. Par random stow mein wahi cheez kai shelfon pe rakhi hoti hai, isliye line nahi lagti. Aur Amazon sale se pehle hi bada ho jaata hai: is baar usne 20 naye godaam [aur 150 naye delivery station khole. Ise capacity planning kehte hain.]
- **[136]** To tumhare Buy Now dabaane se pehle hi, aadha safar poora ho chuka tha.
- **[143]** Ab sale ki raat, godaam tumhara hai. Parcel zyada hain, aur rider kam. Prime waale ka parcel pehle bhejoge, aur pehle order karne waale ko wait karaoge? Ya pehle order waale ka bhejoge, aur Prime ka vaada todoge? Comment mein batao. This is Few Shot Studio. Big ideas, one example at a time.

## r7 · Few Shot · BGMI headshot (158 s, the densest: 10 named terms)

- **[0]** Tumne aim kiya, trigger dabaya, aur patt se headshot. Aur saamne waala khatam. Ek second bhi nahi laga. Par is ek goli ke peeche tumhara phone, ek server, aur sainkdon kilometre ka safar hai.
- **[11]** Meta ke ek interview mein yahi pucha gaya tha: real-time multiplayer game design karo.
- **[16]** **Samajhne ke liye time ko hazaar guna slow karte hain.** Is goli ka safar shuru hota hai tumhare phone se. Trigger dabate hi phone server ka wait kiye bina flash, recoil aur sound chala deta hai. Ise kehte hain client-side prediction.
- **[28]** Saath hi phone India mein Microsoft ke server ko message bhejta hai: goli chali. Server ye baat baaki players ke phones tak pahunchata hai, taaki unhe bhi goli ki sound aaye. Koi message raaste mein kho jaaye, to baaki messages uska wait nahi karte, kyunki gunfight ruk nahi sakti. Is tareeke ko UDP kehte hain.
- **[44]** Aur screen pe enemy tumhe thoda late dikh raha hai, kyunki uski location server se aane mein time leti hai, aur har pal nahi, beech-beech mein aati hai. Phone do locations ke beech use smoothly chalata hai, isliye wo thoda aur late dikhta hai. Ise kehte hain entity interpolation.
- **[58]** **Aur ek mazedaar baat pata hai?** Goli abhi enemy tak pahunchi bhi nahi, aur tumhari is goli ka signal hazaar kilometre se zyada door server tak jaake wapas bhi aa chuka hai. Isi ko ping kehte hain.
- **[68]** Ab screen pe goli sir pe lagti hai. Phone doosra message bhejta hai: goli kahan lagi, kab chali, aur kaunsi bone pe lagi. Ye raaste mein kho jaaye, to game ise dobara bhejta hai, jab tak server "mil gaya" na bole. Ise kehte hain reliable message.
- **[83]** Aur socho, agar goli miss hui hoti, to ek chhota message jaata, jisse baaki phones pe goli ka trail dikhta. Wo kho jaaye, to koi dobara nahi bhejta. Ise kehte hain unreliable message.
- **[93]** Par server tumhare phone pe aankh band karke bharosa nahi karta. Kyunki ho sakta hai server ke liye enemy already aage nikal chuka ho, aur wahan check karne pe sahi goli bhi miss ho jaayegi. [Isliye server enemy ko rewind karta hai,] wahin jahan wo tumhari screen pe tha. Ise kehte hain lag compensation.
- **[110]** Wahan server gun se hit point tak ek invisible seedhi line kheenchta hai, aur dekhta hai beech mein deewar to nahi. Ise raycast kehte hain.
- **[118]** Phir check karta hai: goli sir ke hitbox mein gayi ya nahi, travel time sahi hai, aur report purani to nahi. Check fail hua, to server tumhari report nahi maanta. Hacked phone ki fake report yahin pakdi ja sakti hai. Ise kehte hain server authority.
- **[132]** Check pass hote hi server enemy ki health zero karta hai, aur ye kill har phone ki kill feed tak pahunchta hai. Ise kehte hain replication. Tumhare phone pe aata hai: Winner Winner Chicken Dinner.
- **[144]** Matlab tumhara headshot tabhi count hua, jab server ne use check kar liya. Kabhi screen pe goli lagi par damage nahi gaya? To galti kiski thi, net ki ya server ke check ki? Comment mein batao. This is Few Shot Studio. Big ideas, one example at a time.
