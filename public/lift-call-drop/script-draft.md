# Lift / basement call drop · HOW IT WORKS · EP 4 · DRAFT

## Concept sheet

- **Story world:** an office lift at 6:40 PM, then the basement parking. You're on a call with your mum.
- **Protagonist:** tum + "tumhari call" (a glowing signal ring travelling between the phone and the tower)
- **Frustration:** the doors close, the voice breaks, and by the 3rd floor the call is cut, even though there were full bars outside
- **Wrong belief:** "Lift mein network chala jaata hai"
- **Hard question:** your voice stopped arriving. Are you silent, or gone? How long should the network wait before cutting the call?
- **Naive designs:** cut the call the moment the signal drops (it would drop behind every pillar), or never cut it (people say hello into a dead line and the radio slot stays blocked)
- **Real design:** an out-of-sync counter + a timer (N310/T310), then RLF, then a re-establishment attempt
- **Term chain:** Faraday cage → attenuation → uplink → radio link failure → re-establishment → in-building solution → heartbeat
- **CS bridge:** heartbeat + timeout failure detection (e.g. chat-app "online" status)
- **Interview anchor:** generic only (no sourced company interview)
- **Re-hook:** the phone doesn't give up after RLF; it asks for a new connection, which is why the voice sometimes vanishes and comes back
- **Callback:** "Phone ko mat kosna, wo aakhri second tak tower ko awaaz de raha tha"
- **Dilemma:** you set the timer. Short = drops behind every pillar; long = dead lines block other people's calls

### Facts and sources

| Fact used | Source |
|---|---|
| Faraday's 1836 foil-lined room; no charge inside | https://www.wikipedia.org/wiki/Faraday_cage · https://aps.org/publications/apsnews/201603/physicshistory.cfm |
| Brick + concrete building entry loss measured at ~27.5–29.9 dB (1.75 GHz), i.e. roughly 500–1000× weaker | https://its.ntia.gov/publications/download/Anderson_InBuilding_URSI2024.pdf |
| 800 MHz reaches lower basement levels through concrete; 2000 MHz needs openings | https://vbn.aau.dk/ws/files/254248471/Undergroundparking.pdf |
| Low band = better indoor penetration (Jio 700/850 MHz; Airtel 900 MHz) | https://telecomtalk.info/jio-to-have-an-advantage-in-5g-over/585422/ |
| Phone max output 23 dBm ≈ 0.2 W (3GPP power class 3) | https://itecspec.com/spec/3gpp-36-521-1-6-2-2-ue-maximum-output-power |
| N310 out-of-sync count → T310 timer → radio link failure → re-establishment | https://itecspec.com/spec/3gpp-36-331-5-3-11-radio-link-failure-related-actions |
| T310 is set by the operator, commonly 1–2 s (forum, so the script says "aksar ek-do second") | https://www.telecomhall.net/t/t310-parameter-in-poor-radio-conditions/13906 |
| TRAI rates buildings 1–5 stars for digital connectivity (regulations of 25 Oct 2024, voluntary) | https://trai.gov.in/sites/default/files/PR_No.79of2024.pdf |
| In-building solutions in Delhi Metro underground stations | https://www.constructionworld.in/transport-infrastructure/metro-rail-and-railways-infrastructure/delhi-metro-boosts-5g-connectivity/43551 |
| Wi-Fi calling (Jio on any Wi-Fi since Jan 2020) | https://www.gsmarena.com/jio_is_launching_free_wifi_calling_for_its_subscribers_across_india-news-40939.php |
| Unlicensed boosters are illegal; DoT removed 140 in Delhi (Feb 2021) | https://dot.gov.in/sites/default/files/Advisory%20on%20use%20of%20jammer%20and%20booster.pdf · https://www.businesstoday.in/industry/telecom/story/beware-illegal-mobile-boosters-can-attract-heavy-fines-289228-2021-02-24 |
| Bars are defined by each manufacturer; RSRP −85 good / −115 poor | https://www.t-mobile.com/dialed-in/wireless/what-do-cell-phone-bars-mean · https://powerfulsignal.com/cell-signal-strength/ |

## Version A: calm investigator

[B1] Lift ka darwaza band hua, aur mummy ki awaaz tootne lagi. Hello? Hello? Teesre floor tak call kat gayi. Bahar poore bars the. Kyun?

[B2] Sabko lagta hai lift mein network chala jaata hai. Par tower wahin hai, signal bas andar nahi aa pa raha. Aur network ke saamne ek mushkil sawaal hai. Tumhari awaaz aani band hui. Tum chup ho, ya gaayab?

[B3] Lift steel ka ek band dabba hai. Radio waves metal pe hi atak jaati hain. Michael Faraday ne ye 1836 mein dikhaaya tha. Ise kehte hain Faraday cage.

[B4] Basement mein upar concrete hai, aur aas paas mitti. Pakki building mein ghuste hi signal lagbhag hazaar guna kamzor ho jaata hai. Ise kehte hain attenuation. Aur 700, 900 MHz jaisi low band neeche tak pahunch jaati hai, par 5G ki 3500 MHz deewar pe hi ruk jaati hai.

[B5] Par asli kamzori tumhari taraf hai. Tower oonchi awaaz mein bolta hai, aur tumhara phone sirf 0.2 watt mein. Mummy ki awaaz tum tak aa jaati hai, tumhari tower tak nahi. Ise kehte hain uplink.

[B6] To call kab kaatein? Signal girte hi kaat do, to har pillar ke peeche call kategi. Kabhi mat kaato, to tum khaali line pe hello bologe, aur wo line kisi aur ko nahi milegi.

[B7] Isliye phone har pal tower ko sunta hai. Samajh nahi aaya, to ek ginti badhti hai. Ginti poori hui, to ek timer chalta hai, aksar ek do second ka. Timer tak signal nahi lauta, to link toot gaya. Ise kehte hain radio link failure.

[B8] Ab aata hai sabse mazedaar hissa. Iske baad bhi phone haar nahi maanta, naya connection maangta hai. Darwaza waqt pe khula, to call bach jaati hai. Isliye kabhi awaaz gaayab hoke wapas aa jaati hai. Ise re-establishment kehte hain.

[B9] Metro aur malls andar hi chhote antenna lagaate hain. Ise kehte hain in-building solution. TRAI ab buildings ko network ke liye ek se paanch star tak deta hai. Aur ghar mein Wi-Fi hai, to Wi-Fi calling on karo.

[B10] Software mein bhi yahi sawaal hai. WhatsApp jaisa app design karo, to pucha jaata hai: user online hai ya nahi? Phone thodi thodi der mein server ko chhota message bhejta hai. Message ruke, to timeout ke baad offline. Ise kehte hain heartbeat.

[B11] Agli baar lift mein call kate, to phone ko mat kosna. Wo aakhri second tak tower ko awaaz de raha tha.

[B12] Ab tower tumhara hai. Timer chhota rakhoge, to tunnel ke har pillar pe call kategi. Lamba rakhoge, to log khaali line pe hello bolte rahenge, aur doosron ko line nahi milegi. Kitna rakhoge? Comment mein batao.

[SIGN] <sign-off line, TBD>

## Version B: promise + keyword DM (only the changed beats)

[B1] Lift ka darwaza band hua, aur mummy ki awaaz tootne lagi. Hello? Hello? Teesre floor tak call kat gayi. Par ruko. Ye call bach sakti thi. Bas pata hona chahiye ki us do second mein phone ke andar kya chal raha tha.

(B2–B11 as in A, plus a live signal meter on screen that falls through the reel: −85 dBm outside → −100 doors close → −112 3rd floor → −120 timer starts → LINK FAILED → back to −95 when the doors open)

[B12] Lift aur basement mein call na kate, uski poori checklist ek page mein chahiye? Follow karo aur comment karo SIGNAL. DM mein bhejta hoon. Aur us dost ko bhejo jiski call har baar parking mein katti hai.

[SIGN] <sign-off line, TBD>

## Version B v2 (CHOSEN, revised after review: ~100 s, 3 spoken terms)

Changes: the hook now teases the hidden 2-second fight instead of promising a fix; B4 and B9 cut (their facts go in the caption and the DM checklist); the heartbeat is set up in B2 and paid off in B10; "Ise kehte hain" kept for 3 terms only (Faraday cage, radio link failure, heartbeat), with uplink and re-establishment shown as on-screen labels; the signal meter runs through the reel; the English sign-off is chosen.

[B1] Lift ka darwaza band hua, aur mummy ki awaaz tootne lagi. Hello? Hello? Teesre floor tak call kat gayi. Par call turant nahi katti. Us do second mein phone ke andar ek poori jung chalti hai.

[B2] Sabko lagta hai lift mein network chala jaata hai. Par tower wahin hai. Tumhari awaaz aani band hui, aur ab network aur WhatsApp, dono ke saamne ek hi mushkil sawaal hai: tum chup ho, ya gaayab?

[B3] Pehle, signal ruka kyun. Lift steel ka band dabba hai, aur radio waves metal pe hi atak jaati hain. Ise kehte hain Faraday cage.

[B5] Aur asli kamzori tumhari taraf hai. Tower oonchi awaaz mein bolta hai, tumhara phone sirf 0.2 watt mein. Mummy ki awaaz tum tak aa jaati hai, tumhari tower tak nahi.

[B6] To network call kab kaate? Signal girte hi kaat de, to har pillar ke peeche call kategi. Kabhi na kaate, to tum lift se nikal ke bhi khaali line pe hello bologe.

[B7] Isliye phone wahi karta hai jo tum karte ho: do teen baar hello, thoda intezaar, phir phone rakhna. Kuch baar lagaataar signal samajh nahi aaya, to ek timer shuru. Signal laut aaya, to timer ruk jaata hai. Timer khatam, to link toot gaya. Ise kehte hain radio link failure.

[B8] Par phone tab bhi haar nahi maanta, naya connection maangta hai. Darwaza waqt pe khula, to call bach jaati hai.

[B10] Aur WhatsApp jaise apps? Tumhara phone thodi thodi der mein server ko ek chhota sa message bhejta hai. Message ruke, to timeout ke baad tum offline. Ise kehte hain heartbeat.

[B11] Agli baar lift mein call kate, to phone ko mat kosna. Wo aakhri second tak tower ko awaaz de raha tha.

[B12] Aur haan, lift aur parking mein call kam kate, uske 5 practical tips chahiye? Follow karo aur comment karo SIGNAL. DM mein bhejta hoon. Aur us dost ko bhejo jiski call har baar parking mein katti hai.

[SIGN] This is 60SecStack. The tech behind everyday things.
