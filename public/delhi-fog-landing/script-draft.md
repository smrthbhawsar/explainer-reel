# Delhi fog landing · HOW IT WORKS · DRAFT

## Concept sheet

- **Story world:** a December morning, a flight into Delhi IGI. You're in the window seat; outside there is only white fog.
- **Protagonist:** tum (the same cartoon character as the lift reel, for series continuity) + "tumhari flight"
- **Frustration:** your flight lands; the one behind yours is sent to Jaipur. Same fog, same runway.
- **Wrong belief:** "Pilot fog mein runway dhoondh ke utarta hai"
- **Hard question:** at 50 m visibility the runway isn't visible, so how does the plane know where it is?
- **Real design:** the runway itself transmits two radio beams (ILS); CAT IIIB lets the plane land itself (autoland); redundant autopilots make it safe (fail-operational)
- **Spoken terms (3):** ILS → fail-operational → ILS critical area. On-screen labels only: CAT IIIB, autoland, majority voting, DGCA
- **CS bridge:** majority voting / redundancy ("teen machine, jo do bolein wahi sach")
- **Interview anchor:** none (no sourced interview); the DGCA fine is the authority beat
- **Re-hook:** the three keys (runway + plane + pilot), plus the ₹30 lakh DGCA fines
- **Callback:** "Agli baar flight divert ho, to pilot ko mat kosna…"
- **Dilemma (A):** you run Delhi airport: 20 flights in the air, fuel running low. Keep everyone in the queue, or send the non-CAT-III flights to Jaipur now?

### Facts and sources

| Fact used | Source |
|---|---|
| Delhi's three main runways have CAT-III ILS at both ends; landing minimum RVR 50 m (Dec 2025) | https://www.businesstoday.in/technology/news/story/delhi-airport-to-use-next-gen-ai-and-enhanced-runways-to-tackle-winter-chaos-506254-2025-12-11 · https://www.business-standard.com/article/news-ians/igi-gears-up-to-battle-fog-during-winter-116120601381_1.html |
| Only CAT III-compliant aircraft operate normally; others may be disrupted | https://www.businesstoday.in/amp/india/story/delhi-fog-over-100-flights-delayed-cat-iii-implemented-airport-airlines-issue-advisory-for-passengers-460240-2025-01-10 |
| ILS: localizer (left/right) + glide slope (~3°), 90 Hz / 150 Hz tones, equal on the centreline | https://en.wikipedia.org/wiki/Instrument_landing_system_localizer · https://en.wikipedia.org/wiki/Glide_path |
| CAT I: DH 200 ft, RVR 550 m · CAT IIIB: DH < 50 ft or none, RVR down to 50 m | https://skybrary.aero/index.php/Precision_Approach |
| Autoland uses 2–3 independent autopilots; fail-operational = still lands after one failure; CAT III needs fail-operational | https://en.wikipedia.org/wiki/Autoland · https://www.easa.europa.eu/en/document-library/easy-access-rules/online-publications/easy-access-rules-all-weather-operations-cs?page=42 |
| DGCA fined Air India and SpiceJet ₹30 lakh each (Jan 2024) for not rostering CAT II/III-qualified pilots, Dec 2023 fog | https://www.tribuneindia.com/news/india/aviation-regulator-dgca-slaps-rs-30-lakh-fine-each-on-air-india-spicejet-for-lapses-in-rostering-of-pilots-582151 |
| ILS critical area must be kept clear (a nearby aircraft disturbs the beam); this reduces capacity in low visibility | https://en.wikipedia.org/wiki/Critical_area_(aeronautics) · https://repository.tudelft.nl/file/File_10467c62-afbc-4b44-8b52-277100df18c6 |
| CAT III pilot training: simulator session with at least six CAT III approaches incl. autolands (DGCA CAR, older copy) | https://www.scribd.com/document/385393323/DGCA-CAR |
| First automatic landing with passengers: BEA Trident, Heathrow, 10 June 1965 (caption only; "full autoland" is disputed) | https://airwaysmag.com/worlds-first-automatic-landing |

## Version A: calm investigator

[B1] December ki subah, Delhi. Khidki ke bahar sirf safed dhuaan, visibility pachaas meter. Tumhari flight utar gayi. Peeche wali Jaipur bhej di gayi. Same fog, same runway. Kyun?

[B2] Sabko lagta hai pilot fog mein runway dhoondh ke utarta hai. Par pachaas meter pe runway dikhta hi nahi. To plane ko kaise pata, runway kahan hai?

[B3] Runway khud batata hai. Uske end se do invisible radio beam nikalte hain. Ek batata hai left ya right, doosra teen degree ki dhalaan. Beech mein dono signal barabar, matlab tum seedhe raaste pe ho. Ise kehte hain ILS.

[B4] Aam ILS pe pilot ko do sau feet pe runway dikhna chahiye. Par Delhi ke CAT IIIB runway pe, pachaas meter visibility mein bhi plane khud utarta hai. Naak uthata hai, aur centre line pe khud rukta hai.

[B5] Par ek computer galat ho gaya to? Isliye do-teen alag autopilot ek saath chalte hain. Ek fail ho, to baaki landing poori karte hain. Ise kehte hain fail-operational. Computer mein bhi yahi hota hai: teen machine, aur jo do bolein, wahi sach.

[B6] Ab aata hai sabse mazedaar hissa. Fog mein utarne ke liye teen chaabi chahiye: CAT III runway, CAT III plane, aur CAT III trained pilot. Ek bhi kam, to divert. 2023 ki fog mein DGCA ne Air India aur SpiceJet pe tees-tees lakh ka jurmana lagaya, bina training wale pilot bhejne ke liye.

[B7] Aur utarne wali flights bhi late kyun? Kyunki runway ke paas khada ek plane bhi beam bigaad deta hai. Wo hissa khaali rakhna padta hai. Ise kehte hain ILS critical area. Isliye fog mein planes ke beech gap badh jaata hai.

[B8] Agli baar flight divert ho, to pilot ko mat kosna. Runway, plane ya pilot, teen mein se kisi ek ke paas fog ki chaabi nahi thi.

[B9] Ab Delhi airport tumhara hai. Fog ki subah, bees flights hawa mein, aur fuel kam ho raha hai. Sabko line mein rakhoge, ya bina CAT III walon ko abhi Jaipur bhejoge? Comment mein batao.

[SIGN] This is 60SecStack. The tech behind everyday things.

## Version B: promise + keyword DM (only the changed beats)

[B1] December ki subah, Delhi. Khidki ke bahar sirf safed dhuaan, visibility pachaas meter. Tumhari flight utar gayi, peeche wali Jaipur bhej di gayi. Par ruko. Ye faisla fog mein nahi hua. Flight udne se pehle hi tay ho chuka tha.

(B2–B8 as in A, plus a live visibility meter on screen: 1000 m → 550 m (CAT I) → 200 m → 50 m (CAT IIIB), with the category ladder lighting up)

[B9] Fog season mein flight book karne se pehle 5 baatein jaan lo? Follow karo aur comment karo FOG. DM mein bhejta hoon. Aur us dost ko bhejo jiski subah ki flight har December late hoti hai.

[SIGN] This is 60SecStack. The tech behind everyday things.
