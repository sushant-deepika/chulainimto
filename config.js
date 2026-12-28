/**
 * ============================================================================
 * HINDU & NEWARI DIGITAL WEDDING INVITATION — CONFIGURATION FILE
 * ============================================================================
 */

window.WEDDING_CONFIG = {
  // 1. Couple & Monogram
  couple: {
    groomFirstName: "सुशान्त",
    groomFirstNameEn: "Sushant",
    groomFullName: "सुशान्त श्रेष्ठ",
    brideFirstName: "दीपिका",
    brideFirstNameEn: "Deepika",
    brideFullName: "दीपिका शिख्राकार",
    monogram: "सु र दी",
    monogramEn: "S & D",
    auspiciousHeader: "|| श्री गणेशाय नमः ||",
    ceremonyTitleDevanagari: "शुभ विवाह प्रीति भोज • चुलैनिम्तो",
    invitationVerse:
      "आदरणीय बुवाआमा, मान्यजन तथा पितृहरूको आशीर्वादले सुशान्त र दीपिकाको शुभ विवाहको पावन उपलक्ष्यमा आयोजित प्रीति भोज समारोहमा यहाँलाई परिवारका सम्पूर्ण सदस्यसहित (चुलैनिम्तो) हार्दिक स्वागत गर्दछौं।",
    portraitImage: "assets/couple-photo.jpg",
    blessingImage: "assets/couple-photo-closing.jpg",
  },

  // 2. Family Blessings (Two-Column Layout in Hero)
  families: {
    groom: {
      heading: "वर पक्ष",
      familyName: "श्रेष्ठ परिवार",
      grandparents: "",
      parents: "श्री पुष्पराज र श्रीमती शान्ति श्रेष्ठका सुपुत्र",
      residence: "चन्द्रागिरि-१२, बलम्बु, कालापानी",
    },
    bride: {
      heading: "वधू पक्ष",
      familyName: "शिख्राकार परिवार",
      grandparents: "",
      parents: "श्री द्रव्यरत्न र श्रीमती लक्ष्मीकमल शिख्राकारकी सुपुत्री",
      residence: "न्यूरोड, काठमाडौँ",
    },
  },

  // 3. Party / Wedding Feast Date (6 Magh 2083)
  //    (Janti is 4 Magh 2083 / Jan 18, 2027 — not shown on this party invitation.)
  feastDay: {
    badge: "शुभ विवाह प्रीति भोज",
    title: "भव्य नेवारी तथा प्रीति भोज",
    bikramSambat: "६ माघ २०८३",
    bikramSambatEn: "6 Magh 2083 BS",
    gregorianDate: "२० जनवरी २०२७",
    dayOfWeek: "बुधबार",
    time: "साँझ ५:०० बजेदेखि",
    timeEn: "5:00 PM onwards",
    timeLabel: "भोज समय",
    isoStart: "2027-01-20T17:00:00+05:45",
    isoEnd: "2027-01-20T22:00:00+05:45", // calendar entry end; the card says "5 PM onwards"
    leaveReminderMinutes: 60, // calendar "time to leave" reminder: minutes before the start
  },

  // 4. Party Venue & Map Coordinates
  //    Coordinates come from the venue's Spodia listing (spodia.com/events/majestic-grand).
  //    To adjust: right-click the venue in Google Maps → copy the lat, lng.
  feastVenue: {
    name: "म्याजेस्टिक ग्र्याण्ड",
    nameEn: "Majestic Grand",
    subVenue: "विवाह भोज तथा प्रीति भोज स्थल",
    address: "एकान्तकुना, ललितपुर",
    coordinates: {
      lat: 27.66566,
      lng: 85.31165,
    },
    googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Majestic+Grand+Ekantakuna+Lalitpur",
    landmarks: "",
  },

  // 5. Countdown Quote
  countdown: {
    sanskritQuote: "सप्तपदी — सखा सप्तपदा भव",
    translation:
      "सात पावन कदमसँगै जीवनभरको मित्रता, शक्ति र समर्पण।",
  },

  // 6. Unforgettable Memory Upload Section (Google Drive + Sheet Sync)
  memoryWall: {
    heading: "अविस्मरणीय सम्झना",
    subtitle:
      "दुलाहा वा दुलहीसँगका रमाइला पुराना तस्बिर वा शुभकामना सन्देश अहिले नै साझा गर्नुहोस्!",
    uploadWebhookUrl:
      "https://script.google.com/macros/s/AKfycbxOZj4Kv3rDnb_bTbMPi2iHCA4QyZDualhohBcSLh_viYhf-X1Dw-SyjFVVVICdRL-j/exec",
  },

  // 7. Personalized JPEG Invitation Card Download Settings
  //    चुलैनिम्तो: the whole household is invited. recipientSuffix is added
  //    after the name typed on the card, except for couples or if it already says परिवार.
  downloadCard: {
    coupleTitle: "शुभ विवाह प्रीति भोज निमन्त्रणा", // card heading when Couple is chosen
    coupleVerse: // message on the card when Couple is chosen
      "आदरणीय बुवाआमा, मान्यजन तथा पितृहरूको आशीर्वादले सुशान्त र दीपिकाको शुभ विवाहको पावन उपलक्ष्यमा आयोजित प्रीति भोज समारोहमा यहाँलाई हार्दिक स्वागत गर्दछौं।",
    headerLabel: "चुलैनिम्तो • सादर निमन्त्रणा",
    recipientSuffix: "सपरिवार",
    defaultRecipient: "आदरणीय अतिथि सपरिवार",
    attendanceLine: "तपाईंको सपरिवार गरिमामय उपस्थितिको हार्दिक अपेक्षा गर्दछौं",
    footerNote: "प्रार्थी: बलराम श्रेष्ठ तथा चन्द्रमाया श्रेष्ठ",
    filePrefix: "Sushant-Deepika-Chulainimto",
  },

  // 8. Audio Settings
  audio: {
    src: "audio.mp3",
  },

  // 9. English wording for the नेपाली / English switch. When you change a name,
  //    date, time or place above, change it here too. Anything left out here
  //    shows the Nepali text. Button and label wording is in lang.js.
  en: {
    pageTitle: "Sushant & Deepika — Wedding Feast • Family Invitation",
    couple: {
      groomFirstName: "Sushant",
      groomFullName: "Sushant Shrestha",
      brideFirstName: "Deepika",
      brideFullName: "Deepika Shikhrakar",
      monogram: "S & D",
      auspiciousHeader: "|| Shree Ganeshaya Namah ||",
      ceremonyTitleDevanagari: "Wedding Feast • Family Invitation",
      invitationVerse:
        "Blessed by our parents, elders, and ancestors, we warmly welcome you and your entire family to the wedding feast on the auspicious marriage of Sushant and Deepika.",
    },
    families: {
      groom: {
        heading: "Groom's Family",
        familyName: "Shrestha Family",
        parents: "Son of Mr. Pushparaj and Mrs. Shanti Shrestha",
        residence: "Chandragiri-12, Balambu, Kalapani",
      },
      bride: {
        heading: "Bride's Family",
        familyName: "Shikhrakar Family",
        parents: "Daughter of Mr. Drabya Ratna and Mrs. Laxmi Kamal Shikhrakar",
        residence: "New Road, Kathmandu",
      },
    },
    feastDay: {
      badge: "Wedding Feast",
      bikramSambat: "6 Magh 2083",
      gregorianDate: "20 January 2027",
      dayOfWeek: "Wednesday",
      time: "5:00 PM onwards",
    },
    feastVenue: {
      name: "Majestic Grand",
      subVenue: "Wedding feast venue",
      address: "Ekantakuna, Lalitpur",
    },
    countdown: {
      sanskritQuote: "Saptapadi — Sakha Saptapada Bhava",
      translation: "With seven sacred steps, a lifetime of friendship, strength and devotion.",
    },
    memoryWall: {
      heading: "Unforgettable Memories",
      subtitle: "Share a fun old photo with the bride or groom, or send your wishes now!",
    },
    downloadCard: {
      coupleTitle: "Wedding Feast Invitation",
      coupleVerse:
        "Blessed by our parents, elders, and ancestors, we warmly welcome you to the wedding feast on the auspicious marriage of Sushant and Deepika.",
      headerLabel: "Cordially Invited with Family",
      recipientSuffix: "with Family",
      defaultRecipient: "Our Respected Guest with Family",
      attendanceLine: "We look forward to the honour of your family's presence",
      footerNote: "With regards: Balram Shrestha and Chandra Maya Shrestha",
    },
  },
};
