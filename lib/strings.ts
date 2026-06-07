// ============================================================
// Vasthavam UI Strings
// Edit the `ml` values here to fix/improve Malayalam text.
// Change LANG to "en" to render the entire site in English.
// ============================================================

export const LANG: "ml" | "en" = "ml";
export const t = (s: { ml: string; en: string }): string => s[LANG];

// Template helper for strings with a dynamic value
export const tf =
  (fn: (v: string) => { ml: string; en: string }) =>
  (v: string): string =>
    fn(v)[LANG];

export const strings = {
  // ----------------------------------------------------------
  // Site metadata
  // ----------------------------------------------------------
  meta: {
    siteTitle: {
      ml: "വാസ്തവം — വസ്തുതകൾ അറിയാം",
      en: "Vasthavam — Kerala Fact Check",
    },
    siteDescription: {
      ml: "മലയാളം വാർത്താ ചാനലുകളും രാഷ്ട്രീയ നേതാക്കളും ഉന്നയിക്കുന്ന അവകാശവാദങ്ങൾ പരിശോധിക്കുന്ന ഒരു സ്വതന്ത്ര ഇടം.",
      en: "An independent platform fact-checking claims made by Malayalam news channels and politicians in Kerala.",
    },
  },

  // ----------------------------------------------------------
  // Navbar
  // ----------------------------------------------------------
  nav: {
    logoSubtitle: { ml: "വാസ്തവം", en: "Truth" },
    claims: { ml: "അവകാശവാദങ്ങൾ", en: "Claims" },
    headlines: { ml: "തലക്കെട്ടുകൾ", en: "Headlines" },
    outlets: { ml: "മാദ്ധ്യമങ്ങൾ", en: "Outlets" },
    submitHeadline: { ml: "വാർത്തകൾ സമർപ്പിക്കുക", en: "Submit a Headline" },
    search: { ml: "തിരയുക", en: "Search" },
  },

  // ----------------------------------------------------------
  // Search page
  // ----------------------------------------------------------
  searchPage: {
    pageTitle: { ml: "തിരയൽ", en: "Search" },
    placeholder: { ml: "അവകാശവാദങ്ങൾ, തലക്കെട്ടുകൾ തിരയുക…", en: "Search claims and headlines…" },
    noResults: { ml: "ഒന്നും കണ്ടെത്തിയില്ല", en: "No results found" },
    claimsSection: { ml: "അവകാശവാദങ്ങൾ", en: "Claims" },
    headlinesSection: { ml: "തലക്കെട്ടുകൾ", en: "Headlines" },
    tryAnother: { ml: "മറ്റൊരു വാക്ക് ശ്രമിക്കൂ", en: "Try a different search term" },
  },

  // ----------------------------------------------------------
  // Footer
  // ----------------------------------------------------------
  footer: {
    brandDescription: {
      ml: "മലയാള മാധ്യമപ്രവർത്തനം സുതാര്യമായി വിലയിരുത്തുന്ന വേദി",
      en: "Kerala's media accountability platform.",
    },
    methodology: { ml: "രീതിശാസ്ത്രം", en: "Methodology" },
    submitHeadline: { ml: "തലക്കെട്ട് സമർപ്പിക്കുക", en: "Submit a Headline" },
    outletProfiles: { ml: "മാദ്ധ്യമ പ്രൊഫൈലുകൾ", en: "Outlet Profiles" },
    claims: { ml: "അവകാശവാദങ്ങൾ", en: "Claims" },
    independenceNotice: {
      ml: "ഈ പ്ലാറ്റ്ഫോം സ്വതന്ത്രവും നിഷ്പക്ഷവുമാണ്. പരസ്യങ്ങളോ, രാഷ്ട്രീയ ഫണ്ടിങ്ങോ ഞങ്ങൾ സ്വീകരിക്കുന്നില്ല.",
      en: "This platform is independent and non-partisan. No advertising. No political funding.",
    },
    copyright: {
      ml: "© 2026 Vasthavam. എല്ലാ വസ്തുത-പരിശോധനകളും സ്രോതസ്സോടെ രേഖപ്പെടുത്തിയിരിക്കുന്നു.",
      en: "© 2026 Vasthavam. All fact-checks are documented with sources.",
    },
  },

  // ----------------------------------------------------------
  // Verdict labels (used in badge + filters + methodology)
  // ----------------------------------------------------------
  verdict: {
    true: { ml: "സത്യം", en: "True" },
    mostly_true: { ml: "മിക്കവാറും സത്യം", en: "Mostly True" },
    half_true: { ml: "അർദ്ധ സത്യം", en: "Half True" },
    misleading: { ml: "തെറ്റിദ്ധരിപ്പിക്കൽ", en: "Misleading" },
    false: { ml: "തെറ്റ്", en: "False" },
    unverifiable: { ml: "സ്ഥിരീകരിക്കാനാകില്ല", en: "Unverifiable" },
    outdated: { ml: "കാലഹരണപ്പെട്ടത്", en: "Outdated" },
    pending: { ml: "പരിശോധനയിൽ", en: "Pending" },
  },

  // ----------------------------------------------------------
  // Outlet type labels
  // ----------------------------------------------------------
  outletType: {
    tv: { ml: "ടിവി", en: "TV" },
    print: { ml: "പ്രിൻറ്", en: "Print" },
    online: { ml: "ഓൺലൈൻ", en: "Online" },
    youtube: { ml: "യൂട്യൂബ്", en: "YouTube" },
    social: { ml: "സോഷ്യൽ", en: "Social" },
  },

  // ----------------------------------------------------------
  // Evidence level labels
  // ----------------------------------------------------------
  evidenceLevel: {
    1: { ml: "ഔദ്യോഗിക രേഖ", en: "Official Record" },
    2: { ml: "ഗവേഷണം", en: "Research" },
    3: { ml: "മാദ്ധ്യമ റിപ്പോർട്ട്", en: "Journalism" },
    4: { ml: "വിദഗ്ദ്ധ അഭിപ്രായം", en: "Expert Opinion" },
    5: { ml: "മറ്റുള്ളവ", en: "Other" },
  },

  // ----------------------------------------------------------
  // Community note type labels
  // ----------------------------------------------------------
  noteType: {
    missing_context: { ml: "സന്ദർഭം വ്യക്തമല്ല", en: "Missing Context" },
    correction: { ml: "തിരുത്ത്", en: "Correction" },
    supporting_source: { ml: "പിന്തുണക്കുന്ന സ്രോതസ്", en: "Supporting Source" },
    outdated: { ml: "കാലഹരണപ്പെട്ട വിവരം", en: "Outdated Information" },
  },

  // ----------------------------------------------------------
  // Claim type labels
  // ----------------------------------------------------------
  claimType: {
    statistic: { ml: "സ്ഥിതിവിവരക്കണക്ക്", en: "Statistic" },
    policy: { ml: "നയം", en: "Policy" },
    event: { ml: "സംഭവം", en: "Event" },
    allegation: { ml: "ആരോപണം", en: "Allegation" },
    promise: { ml: "വാഗ്ദാനം", en: "Promise" },
  },

  // ----------------------------------------------------------
  // URL status labels (headline page + card)
  // ----------------------------------------------------------
  urlStatus: {
    live: { ml: "നീക്കം ചെയ്തിട്ടില്ല", en: "Source still live" },
    deleted: { ml: "ഉറവിടം നീക്കം ചെയ്തു", en: "Source deleted" },
    edited: { ml: "ഉറവിടം മാറ്റി", en: "Source edited" },
    unknown: { ml: "പരിശോധിക്കാത്തത്", en: "Not yet verified" },
  },

  // ----------------------------------------------------------
  // Shared / common UI
  // ----------------------------------------------------------
  common: {
    home: { ml: "ഹോം", en: "Home" },
    all: { ml: "എല്ലാം", en: "All" },
    loadMore: { ml: "കൂടുതൽ കാണുക →", en: "Load more →" },
    submitFirst: { ml: "ആദ്യത്തേത് സമർപ്പിക്കുക →", en: "Submit the first one →" },
    viewProfile: { ml: "പ്രൊഫൈൽ കാണുക →", en: "View profile →" },
    sourceLink: { ml: "[സ്രോതസ് ↗]", en: "[Source ↗]" },
    viewSource: { ml: "സ്രോതസ് കാണുക", en: "View source" },
    anonymous: { ml: "അജ്ഞാതൻ", en: "Anonymous" },
    foundedYear: { ml: "സ്ഥാപിതം", en: "Founded" },
    archiveCount: { ml: "ആർക്കൈവ്", en: "Archived" },
    headlinesWord: { ml: "തലക്കെട്ടുകൾ", en: "headlines" },
    noteSingular: { ml: "കുറിപ്പ്", en: "note" },
    notePlural: { ml: "കുറിപ്പുകൾ", en: "notes" },
  },

  // ----------------------------------------------------------
  // Share buttons
  // ----------------------------------------------------------
  share: {
    copyLink: { ml: "ലിങ്ക് പകർത്തുക", en: "Copy link" },
    copied: { ml: "പകർത്തി!", en: "Copied!" },
    whatsapp: { ml: "WhatsApp-ൽ പങ്കിടുക", en: "Share on WhatsApp" },
    shareThisClaim: { ml: "ഈ അവകാശവാദം പങ്കിടുക", en: "Share this claim" },
    shareThisArchive: { ml: "ഈ ആർക്കൈവ് പങ്കിടുക", en: "Share this archive" },
  },

  // ----------------------------------------------------------
  // Homepage
  // ----------------------------------------------------------
  home: {
    heroHeading: {
      ml: "കേരളത്തിന്റെ വസ്തുത-പരിശോധന രേഖ",
      en: "Kerala's fact-checking record.",
    },
    heroSubtext: {
      ml: "കേരളത്തിലെ വാർത്താ മാദ്ധ്യമങ്ങൾ പ്രസിദ്ധീകരിച്ചത് — പ്രസിദ്ധീകരിച്ചതുപോലെ ആർക്കൈവ് ചെയ്തു. എല്ലാ അവകാശവാദവും ഉറവിടത്തോടെ. ഒരു തിരുത്തലും ഒഴിവാക്കില്ല.",
      en: "An independent, citable archive of what Kerala's news outlets published — and whether it held up. Every claim traced to source. Every correction logged.",
    },
    liveRecord: { ml: "ലൈവ് റെക്കോർഡ്", en: "Live record" },
    browseCta: { ml: "രേഖ ബ്രൗസ് ചെയ്യൂ", en: "Browse the record" },
    howWeVerifyCta: { ml: "ഞങ്ങൾ എങ്ങനെ പരിശോധിക്കുന്നു", en: "How we verify" },
    theRecord: { ml: "രേഖ", en: "The record" },
    headlineArchiveEyebrow: { ml: "തലക്കെട്ട് ആർക്കൈവ്", en: "Headline archive" },
    capturedAsPublished: { ml: "പ്രസിദ്ധീകരിച്ചതുപോലെ", en: "Captured as published" },
    submitCta: { ml: "വാർത്ത/വാദം സമർപ്പിക്കുക →", en: "Submit a headline →" },
    statHeadlines: { ml: "വാർത്തകൾ ആർക്കൈവ് ചെയ്തത്", en: "Headlines archived" },
    statClaims: { ml: "അവകാശവാദങ്ങൾ പരിശോധിച്ചത്", en: "Claims fact-checked" },
    statOutlets: { ml: "മാദ്ധ്യമങ്ങൾ ട്രാക്ക് ചെയ്തത്", en: "Outlets tracked" },
    recentClaimsHeading: { ml: "അടുത്തിടെ പരിശോധിച്ച അവകാശവാദങ്ങൾ", en: "Recently checked claims" },
    viewAllClaims: { ml: "എല്ലാ അവകാശവാദങ്ങളും →", en: "View all claims →" },
    noClaimsYet: { ml: "ഇതുവരെ അവകാശവാദങ്ങൾ ഇല്ല.", en: "No claims yet." },
    recentHeadlinesHeading: { ml: "പ്രസിദ്ധീകരിച്ചതുപോലെ", en: "Captured as published" },
    viewAllHeadlines: { ml: "ആർക്കൈവ് തുറക്കുക →", en: "Open archive →" },
    noHeadlinesYet: { ml: "ഇതുവരെ തലക്കെട്ടുകൾ ഇല്ല.", en: "No headlines yet." },
    howItWorksHeading: { ml: "എങ്ങനെ പ്രവർത്തിക്കുന്നു", en: "How it works" },
    step1Title: { ml: "കാണുന്നു", en: "See" },
    step1Desc: {
      ml: "ഒരു സംശയാസ്പദമായ തലക്കെട്ട് ടിവിയിലോ, സോഷ്യൽ മീഡിയയിലോ, WhatsApp-ലോ കാണുന്നു.",
      en: "You see a suspicious headline on TV, social media, or WhatsApp.",
    },
    step2Title: { ml: "ശേഖരിക്കുന്നു", en: "Archive" },
    step2Desc: {
      ml: "ഇവിടെ സമർപ്പിക്കൂ, ഞങ്ങൾ ഇത് സൂക്ഷിച്ചു വെക്കുന്നു. ചോദ്യം ചെയ്യാം, ഉത്തരവാദിത്തം ഉറപ്പാക്കാം.",
      en: "Submit it here — we archive it permanently. It can never disappear.",
    },
    step3Title: { ml: "വിശകലനം ചെയ്യുന്നു", en: "Accountability" },
    step3Desc: {
      ml: "മാധ്യമങ്ങളെയും, നേതാക്കളെയും കുറച്ചു കൂടി ഉത്തരവാദിത്തത്തോടെ സംസാരിക്കാൻ പ്രേരിപ്പിക്കുന്നു",
      en: "The community adds context and we fact-check the claims. Share the link.",
    },
    ctaQuestion: {
      ml: "സംശയാസ്പദമായ എന്തെങ്കിലും കണ്ടോ?",
      en: "Spotted something suspicious?",
    },
    ctaStatement: {
      ml: "അതിവിടെ പങ്കിടൂ, നമ്മൾക്ക് അത് പരിശോധിക്കാം",
      en: "Archive it before it disappears.",
    },
  },

  // ----------------------------------------------------------
  // Claims listing page
  // ----------------------------------------------------------
  claimsPage: {
    pageTitle: { ml: "അവകാശവാദങ്ങൾ", en: "Claims" },
    filtersHeading: { ml: "ഫിൽട്ടറുകൾ", en: "Filters" },
    verdictFilter: { ml: "വിധി", en: "Verdict" },
    outletFilter: { ml: "മാദ്ധ്യമം", en: "Outlet" },
    sortFilter: { ml: "ക്രമം", en: "Sort" },
    sortNewest: { ml: "പുതിയത് ആദ്യം", en: "Newest first" },
    sortOldest: { ml: "പഴയത് ആദ്യം", en: "Oldest first" },
    sortUpdated: { ml: "അടുത്തിടെ അപ്ഡേറ്റ്", en: "Recently updated" },
    pendingNotice: {
      ml: "ഈ അവകാശവാദങ്ങൾ അവലോകനത്തിലാണ്, ഇതുവരെ ഔദ്യോഗിക വിധി ഇല്ല.",
      en: "These claims are under review and have not yet received a formal verdict.",
    },
    noResults: { ml: "ഈ ഫിൽട്ടറുകൾക്ക് ഫലങ്ങൾ ഇല്ല.", en: "No results for these filters." },
    resultSingular: { ml: "അവകാശവാദം", en: "claim" },
    resultPlural: { ml: "അവകാശവാദങ്ങൾ", en: "claims" },
    hasMore: { ml: "(കൂടുതൽ ഉണ്ട്)", en: "(more available)" },
  },

  // ----------------------------------------------------------
  // Claim detail page
  // ----------------------------------------------------------
  claimDetail: {
    breadcrumb: { ml: "അവകാശവാദങ്ങൾ", en: "Claims" },
    verdictHeading: { ml: "വിധി", en: "Verdict" },
    readInMalayalam: { ml: "മലയാളത്തിൽ വായിക്കുക", en: "Read in Malayalam" },
    readInEnglish: { ml: "ഇംഗ്ലീഷിൽ വായിക്കുക", en: "Read in English" },
    pendingNotice: {
      ml: "ഈ അവകാശവാദം അവലോകനത്തിലാണ്. ഇതുവരെ ഔദ്യോഗിക വിധി ഇല്ല.",
      en: "This claim is under review. No formal verdict has been issued yet.",
    },
    evidenceHeading: { ml: "തെളിവ്", en: "Evidence" },
    linkedHeadlinesHeading: {
      ml: "ഈ അവകാശവാദം പ്രചരിപ്പിക്കുന്ന ആർക്കൈവ് ചെയ്ത തലക്കെട്ടുകൾ",
      en: "Archived headlines spreading this claim",
    },
    noLinkedHeadlines: {
      ml: "ഈ അവകാശവാദവുമായി ബന്ധിപ്പിച്ച തലക്കെട്ടുകൾ ഇതുവരെ ഇല്ല.",
      en: "No headlines have been linked to this claim yet.",
    },
    communityHeading: { ml: "സമൂഹ സന്ദർഭം", en: "Community context" },
    noNotes: { ml: "ഇതുവരെ സമൂഹ കുറിപ്പുകൾ ഇല്ല.", en: "No community notes yet." },
  },

  // ----------------------------------------------------------
  // Headlines listing page
  // ----------------------------------------------------------
  headlinesPage: {
    pageTitle: { ml: "ആർക്കൈവ് ചെയ്ത തലക്കെട്ടുകൾ", en: "Archived Headlines" },
    addButton: { ml: "+ തലക്കെട്ട് ചേർക്കുക", en: "+ Add headline" },
    noHeadlines: { ml: "ഇതുവരെ തലക്കെട്ടുകൾ ഇല്ല.", en: "No headlines yet." },
  },

  // ----------------------------------------------------------
  // Headline detail page
  // ----------------------------------------------------------
  headlineDetail: {
    breadcrumb: { ml: "തലക്കെട്ടുകൾ", en: "Headlines" },
    archivedBannerTitle: { ml: "തലക്കെട്ട് ആർക്കൈവ് ചെയ്തു", en: "Headline archived." },
    archivedBannerDesc: {
      ml: "ഈ ലിങ്ക് പങ്കിടൂ — ഇത് ഇനി അദൃശ്യമാകില്ല.",
      en: "Share this link so it isn't forgotten.",
    },
    clickToEnlarge: { ml: "ചിത്രം ക്ലിക്ക് ചെയ്ത് വലുതാക്കുക", en: "Click image to enlarge" },
    submittedDate: { ml: "സമർപ്പിത തീയതി:", en: "Submitted:" },
    approximateDate: { ml: "ഏകദേശ തീയതി:", en: "Approx. date:" },
    submittedBy: { ml: "സമർപ്പിച്ചത്:", en: "Submitted by:" },
    archivePhLink: { ml: "Archive.ph കോപ്പി", en: "Archive.ph copy" },
    waybackLink: { ml: "Wayback Machine കോപ്പി", en: "Wayback Machine copy" },
    linkedClaimsHeading: {
      ml: "ഈ തലക്കെട്ടിൽ നിന്നുള്ള അവകാശവാദങ്ങൾ",
      en: "Claims from this headline",
    },
    noLinkedClaims: {
      ml: "ഈ തലക്കെട്ടിൽ നിന്ന് ഇതുവരെ അവകാശവാദങ്ങൾ ഇല്ല.",
      en: "No claims have been fact-checked from this headline yet.",
    },
  },

  // ----------------------------------------------------------
  // Submit page
  // ----------------------------------------------------------
  submitPage: {
    pageTitle: { ml: "ഒരു തലക്കെട്ട് ആർക്കൈവ് ചെയ്യുക", en: "Archive a Headline" },
    pageDesc: {
      ml: "തെറ്റിദ്ധരിപ്പിക്കുന്ന ഒരു വാർത്ത കണ്ടോ? ഇവിടെ സമർപ്പിക്കൂ. ഞങ്ങൾ ഇത് സൂക്ഷിച്ചു വെക്കാം, ഉറവിടം നീക്കം ചെയ്‌താലും മാറ്റി എഴുതിയാലും.",
      en: "Seen a misleading news story? Submit it here. We archive it permanently — even if the source is deleted or rewritten.",
    },
    privacyLabel: { ml: "സ്വകാര്യത:", en: "Privacy:" },
    privacyNotice: {
      ml: "അക്കൗണ്ട് ആവശ്യമില്ല. സ്പാം നിയന്ത്രണത്തിനായി മാത്രം IP വിലാസം ലോഗ് ചെയ്യുന്നു.",
      en: "No account required. We only log your IP address for spam control.",
    },
  },

  // ----------------------------------------------------------
  // Submit form fields
  // ----------------------------------------------------------
  submitForm: {
    headlineLabel: { ml: "തലക്കെട്ട് എന്ത് പറയുന്നു?", en: "What does the headline say?" },
    headlinePlaceholder: {
      ml: "കൃത്യമായി ദൃശ്യമായ തലക്കെട്ട് ടൈപ്പ് ചെയ്യുക.",
      en: "Type the headline exactly as it appeared.",
    },
    outletLabel: { ml: "മാദ്ധ്യമം", en: "Outlet" },
    outletPlaceholder: { ml: "മാദ്ധ്യമം തിരഞ്ഞെടുക്കുക...", en: "Select outlet..." },
    outletOther: { ml: "മറ്റുള്ളവ / ലിസ്റ്റിൽ ഇല്ല", en: "Other / Not listed" },
    screenshotLabel: { ml: "സ്ക്രീൻഷോട്ട്", en: "Screenshot" },
    screenshotDrop: {
      ml: "സ്ക്രീൻഷോട്ട് ഇവിടെ ഡ്രോപ്പ് ചെയ്യുക, അല്ലെങ്കിൽ ക്ലിക്ക് ചെയ്യുക",
      en: "Drop a screenshot here, or click to browse",
    },
    screenshotHint: { ml: "PNG, JPG, WebP · പരമാവധി 10MB", en: "PNG, JPG, WebP · Max 10MB" },
    sourceLinkLabel: {
      ml: "യഥാർഥ പോസ്റ്റിന്റെ ലിങ്ക് (ഉണ്ടെങ്കിൽ)",
      en: "Link to the original post (if still live)",
    },
    dateLabel: { ml: "ഏകദേശ തീയതി", en: "Approximate date" },
    notesLabel: { ml: "അറിയേണ്ടത് (ഐച്ഛികം)", en: "Anything else we should know? (optional)" },
    notesPlaceholder: { ml: "കൂടുതൽ സന്ദർഭം...", en: "Additional context..." },
    submitButton: { ml: "തലക്കെട്ട് ആർക്കൈവ് ചെയ്യുക →", en: "Archive headline →" },
    uploadingLabel: { ml: "ചിത്രം അപ്‌ലോഡ് ചെയ്യുന്നു...", en: "Uploading image..." },
    submittingLabel: { ml: "സമർപ്പിക്കുന്നു...", en: "Submitting..." },
    errImageOnly: { ml: "ചിത്രം മാത്രം അനുവദനീയം.", en: "Image files only." },
    errFileSize: { ml: "ഫയൽ 10MB-ൽ കൂടരുത്.", en: "File must be under 10MB." },
    errHeadlineRequired: { ml: "തലക്കെട്ട് ആവശ്യമാണ്.", en: "Headline is required." },
    errOutletRequired: { ml: "മാദ്ധ്യമം തിരഞ്ഞെടുക്കുക.", en: "Please select an outlet." },
    errScreenshotRequired: { ml: "സ്ക്രീൻഷോട്ട് ആവശ്യമാണ്.", en: "Screenshot is required." },
    errInvalidUrl: { ml: "URL സാധുവല്ല.", en: "Invalid URL." },
    errUploadFailed: {
      ml: "ചിത്രം അപ്‌ലോഡ് ചെയ്യാൻ കഴിഞ്ഞില്ല. വീണ്ടും ശ്രമിക്കുക.",
      en: "Image upload failed. Please try again.",
    },
    errSubmitFailed: {
      ml: "സമർപ്പണം പരാജയപ്പെട്ടു. വീണ്ടും ശ്രമിക്കുക.",
      en: "Submission failed. Please try again.",
    },
    errGeneric: { ml: "ഒരു പ്രശ്നം ഉണ്ടായി. വീണ്ടും ശ്രമിക്കുക.", en: "Something went wrong. Please try again." },
  },

  // ----------------------------------------------------------
  // Community note form
  // ----------------------------------------------------------
  noteForm: {
    expandButton: { ml: "സന്ദർഭം ചേർക്കുക", en: "Add context" },
    success: {
      ml: "കുറിപ്പ് സമർപ്പിച്ചു. അവലോകനത്തിന് ശേഷം പ്രദർശിക്കും.",
      en: "Note submitted. It will appear after review.",
    },
    typeLabel: { ml: "കുറിപ്പിന്റെ തരം", en: "Type of note" },
    typePlaceholder: { ml: "തരം തിരഞ്ഞെടുക്കുക", en: "Select a type" },
    noteLabel: { ml: "നിങ്ങളുടെ കുറിപ്പ്", en: "Your note" },
    notePlaceholder: { ml: "കൃത്യമായ സന്ദർഭം ചേർക്കുക...", en: "Add accurate context..." },
    sourceUrlLabel: { ml: "സ്രോതസ് URL", en: "Source URL" },
    sourceDescLabel: { ml: "ഈ സ്രോതസ് എന്ത് പറയുന്നു?", en: "What does this source say?" },
    sourceDescPlaceholder: { ml: "സ്രോതസ്സിന്റെ സംഗ്രഹം...", en: "Summary of the source..." },
    submitButton: { ml: "അവലോകനത്തിനായി കുറിപ്പ് സമർപ്പിക്കുക", en: "Submit note for review" },
    submittingLabel: { ml: "സമർപ്പിക്കുന്നു...", en: "Submitting..." },
    disclaimer: {
      ml: "സ്രോതസ് ഇല്ലാത്ത കുറിപ്പുകൾ നിരസിക്കപ്പെടും.",
      en: "Notes without valid sources are rejected.",
    },
    errAllRequired: { ml: "എല്ലാ ഫീൽഡുകളും പൂരിപ്പിക്കുക.", en: "All fields are required." },
    errInvalidUrl: { ml: "സ്രോതസ് URL സാധുവല്ല.", en: "Invalid source URL." },
    errGeneric: { ml: "ഒരു പ്രശ്നം ഉണ്ടായി. വീണ്ടും ശ്രമിക്കുക.", en: "Something went wrong. Please try again." },
  },

  // ----------------------------------------------------------
  // Outlets listing page
  // ----------------------------------------------------------
  outletsPage: {
    pageTitle: { ml: "മാദ്ധ്യമ പ്രൊഫൈലുകൾ", en: "Outlet Profiles" },
    pageDesc: {
      ml: "ഉടമസ്ഥാവകാശം, രാഷ്ട്രീയ ബന്ധം, ആർക്കൈവ് ചെയ്ത തലക്കെട്ടുകൾ.",
      en: "Ownership, political connections, and archived headlines.",
    },
    founded: { ml: "സ്ഥാപിതം:", en: "Founded:" },
    archived: { ml: "ആർക്കൈവ്:", en: "Archived:" },
  },

  // ----------------------------------------------------------
  // Outlet profile page
  // ----------------------------------------------------------
  outletProfile: {
    breadcrumb: { ml: "മാദ്ധ്യമങ്ങൾ", en: "Outlets" },
    editorNotice: {
      ml: "ഈ പ്രൊഫൈൽ ഡേറ്റ Vasthavam എഡിറ്റർമാർ ഗവേഷണം ചെയ്ത് നിലനിർത്തുന്നു. സ്രോതസ്സുകൾ ഇൻലൈൻ ലിങ്ക് ചെയ്തിരിക്കുന്നു. തെറ്റ് റിപ്പോർട്ട് ചെയ്യാൻ: edit@vasthavam.in",
      en: "Outlet profile data is researched and maintained by Vasthavam editors. Sources are linked inline. To report an error, email edit@vasthavam.in",
    },
    ownershipHeading: { ml: "ഉടമസ്ഥാവകാശം", en: "Ownership" },
    politicalHeading: { ml: "രാഷ്ട്രീയ ബന്ധം", en: "Political connections" },
    editorialHeading: { ml: "എഡിറ്റോറിയൽ നയം", en: "Editorial policy" },
    editorialLink: { ml: "എഡിറ്റോറിയൽ നയം കാണുക", en: "View editorial policy" },
    noEditorialPolicy: {
      ml: "പൊതുവായ എഡിറ്റോറിയൽ നയം ലഭ്യമല്ല.",
      en: "No public editorial policy found.",
    },
    phase2Label: { ml: "Phase 2-ൽ വരുന്നത്:", en: "Coming in Phase 2:" },
    phase2Desc: {
      ml: "വിശ്വാസ്യത സ്കോർ (വസ്തുതാ കൃത്യത, തിരുത്ത് സ്വഭാവം, തലക്കെട്ട് സമഗ്രത) അടുത്ത അപ്‌ഡേറ്റിൽ.",
      en: "Credibility scores (factual accuracy, correction transparency, headline integrity) are coming in the next update.",
    },
    headlinesSectionTitle: (name: string) => ({
      ml: `${name}-ൽ നിന്നുള്ള ആർക്കൈവ് ചെയ്ത തലക്കെട്ടുകൾ`,
      en: `Archived headlines from ${name}`,
    }),
    claimsSectionTitle: (name: string) => ({
      ml: `${name} പ്രചരിപ്പിച്ച അവകാശവാദങ്ങൾ`,
      en: `Claims attributed to ${name}`,
    }),
    noHeadlines: { ml: "ഇതുവരെ തലക്കെട്ടുകൾ ഇല്ല.", en: "No headlines yet." },
    noClaims: { ml: "ഇതുവരെ അവകാശവാദങ്ങൾ ഇല്ല.", en: "No claims yet." },
    founded: { ml: "സ്ഥാപിതം", en: "Founded" },
    scorecardTotal: { ml: "അവകാശവാദങ്ങൾ", en: "Claims checked" },
    scorecardTrue: { ml: "സത്യം", en: "Rated true" },
    scorecardFalse: { ml: "തെറ്റ്", en: "Rated false" },
    scorecardMisleading: { ml: "തെറ്റിദ്ധരിപ്പിക്കൽ", en: "Misleading" },
    scorecardUnproven: { ml: "അനിശ്ചിതം", en: "Unproven" },
    verdictDistribution: { ml: "വിധി വിതരണം", en: "Verdict distribution" },
    checks: { ml: "പരിശോധനകൾ", en: "checks" },
    fromThisOutlet: { ml: "ഈ മാദ്ധ്യമത്തിൽ നിന്ന്", en: "From this outlet" },
    archivedHeadlinesTitle: { ml: "ആർക്കൈവ് ചെയ്ത തലക്കെട്ടുകൾ", en: "Archived headlines" },
    connectionsTitle: { ml: "രാഷ്ട്രീയ ബന്ധം", en: "Political connections" },
    connectionsSubtitle: { ml: "വെളിപ്പെടുത്തിയ ഘടിപ്പിക്കൽ & ഫണ്ടിംഗ്", en: "Disclosed affiliations & funding links" },
    ownershipSubtitle: { ml: "പൊതു രേഖകൾ ഉറപ്പ്", en: "Verified against public records" },
    disclaimerText: {
      ml: "ഇവിടെ കാണിക്കുന്ന ബന്ധങ്ങൾ പൊതു ഫൈലിംഗുകളിൽ നിന്നുള്ളതാണ്, എഡിറ്റോറിയൽ നിർണ്ണയമല്ല. ഒരു ഫണ്ടിംഗ് അല്ലെങ്കിൽ രാഷ്ട്രീയ ലിങ്ക് ബയസ് സൂചിപ്പിക്കുന്നില്ല — ഇത് വായനക്കാർക്ക് സന്ദർഭം നൽകുകയാണ്. മാദ്ധ്യമങ്ങൾക്ക് വസ്തുതാ തെറ്റുകൾ contact@vasthavam.in-ൽ അറിയിക്കാം.",
      en: "Connections shown are drawn from public filings and official disclosures, not editorial judgement. A funding or political link does not by itself indicate bias — it is context for readers. Outlets may request corrections to factual errors via the contact page.",
    },
  },

  // ----------------------------------------------------------
  // Methodology page
  // ----------------------------------------------------------
  methodology: {
    pageTitle: { ml: "ഞങ്ങളുടെ രീതിശാസ്ത്രം", en: "Our Methodology" },
    howHeading: { ml: "ഞങ്ങൾ എങ്ങനെ വസ്തുത-പരിശോധന ചെയ്യുന്നു", en: "How we fact-check" },
    howIntro: {
      ml: "Vasthavam-ലെ വിധികൾ തെളിവോടുകൂടി മാത്രം ഇറക്കുന്നു. ഞങ്ങൾ അഞ്ച്-നില തെളിവ് ഘടന ഉപയോഗിക്കുന്നു:",
      en: "Verdicts on Vasthavam are issued only with supporting evidence. We use a five-level evidence hierarchy:",
    },
    level1Title: {
      ml: "ഔദ്യോഗിക സർക്കാർ രേഖകൾ, കോടതി ഉത്തരവുകൾ, നിയമസഭ രേഖകൾ",
      en: "Official government records, court orders, and legislative documents",
    },
    level1Desc: { ml: "ഏറ്റവും ഭാരമുള്ള തെളിവ്.", en: "Carry the most weight." },
    level2Title: { ml: "Peer-reviewed ഗവേഷണം, അക്കാദമിക് പഠനങ്ങൾ", en: "Peer-reviewed research and academic studies" },
    level3Title: {
      ml: "പേരുള്ള ലേഖകരോടുകൂടിയ വിശ്വസനീയ ജേർണലിസം",
      en: "Established journalism from credible outlets with named reporters",
    },
    level4Title: { ml: "പേരുള്ള വിദഗ്ദ്ധ അഭിപ്രായം, വക്താക്കൾ", en: "Named expert opinion and spokesperson statements" },
    level5Title: { ml: "സോഷ്യൽ മീഡിയ, പരിശോധിക്കാത്ത അവകാശവാദങ്ങൾ", en: "Social media and unverified claims" },
    level5Desc: {
      ml: "ഇവ ഒരിക്കലും വിധിക്ക് ആധാരമായി ഉപയോഗിക്കില്ല.",
      en: "Which are never used as the basis for a verdict.",
    },
    verdictDefsHeading: { ml: "വിധിയുടെ നിർവ്വചനങ്ങൾ", en: "Verdict definitions" },
    verdictDefs: {
      true: {
        ml: "L1–L3 തെളിവുകൾ കൊണ്ട് പിന്തുണക്കപ്പെടുന്ന, പ്രസ്‌താവിച്ചതുപോലെ കൃത്യമായ അവകാശവാദം.",
        en: "The claim is accurate as stated, supported by Level 1-3 evidence.",
      },
      mostly_true: {
        ml: "അടിസ്ഥാനപരമായി കൃത്യം, എന്നാൽ ചെറിയ അകൃത്യതകൾ അല്ലെങ്കിൽ ഒഴിവാക്കലുകൾ ഉണ്ട്.",
        en: "The claim is accurate in substance but contains minor inaccuracies or important omissions.",
      },
      half_true: {
        ml: "കൃത്യമായ ഭാഗങ്ങൾ ഉണ്ടെങ്കിലും, അർഥം മാറ്റുന്ന സന്ദർഭം ഒഴിവാക്കുന്നു.",
        en: "The claim contains accurate elements but omits context that would significantly change its interpretation.",
      },
      misleading: {
        ml: "തെറ്റായ ധാരണ ഉണ്ടാക്കാൻ ഉദ്ദേശിച്ച്, സാങ്കേതികമായി ശരിയായ വിവരം ഉപയോഗിക്കുന്നു.",
        en: "The claim uses technically true information in a way designed to create a false impression.",
      },
      false: {
        ml: "L1–L3 തെളിവുകൾ കൊണ്ട് നിഷേധിക്കപ്പെടുന്ന, വസ്തുതാ-വിരുദ്ധ അവകാശവാദം.",
        en: "The claim is factually incorrect, refuted by Level 1-3 evidence.",
      },
      unverifiable: {
        ml: "ലഭ്യമായ തെളിവുകൾ കൊണ്ട് സ്ഥിരീകരിക്കാനോ നിഷേധിക്കാനോ ആവില്ല.",
        en: "We cannot confirm or deny the claim with available evidence.",
      },
      outdated: {
        ml: "ഒരു കാലത്ത് കൃത്യമായിരുന്ന, ഇപ്പോൾ കാലഹരണപ്പെട്ട അവകാശവാദം.",
        en: "The claim was once accurate but is no longer current.",
      },
      pending: {
        ml: "അവലോകനത്തിലാണ്. ഇതുവരെ വിധി ഇറക്കിയിട്ടില്ല.",
        en: "Under review. No verdict has been issued yet.",
      },
    },
    communityHeading: { ml: "സമൂഹ കുറിപ്പുകൾ", en: "Community notes" },
    communityBody: {
      ml: 'സമൂഹ കുറിപ്പുകൾ Vasthavam എഡിറ്റർമാർ അല്ല, വായനക്കാർ എഴുതുന്നതാണ്. കുറിപ്പുകൾ "വായനക്കാർ ചേർത്ത സന്ദർഭം" എന്ന ലേബലോടെ പ്രദർശിക്കും. എല്ലാ കുറിപ്പുകൾക്കും ഒരു ലിങ്ക് ചെയ്ത സ്രോതസ്സ് ആവശ്യമാണ്. Vasthavam സമൂഹ കുറിപ്പുകളുടെ ഉള്ളടക്കം ഉത്തരവാദിത്തം ഏൽക്കുന്നില്ല.',
      en: 'Community notes are written by readers, not by Vasthavam editors. Notes appear with the label "Reader added context." All notes require a linked source. Vasthavam does not endorse the content of community notes.',
    },
    outletsHeading: { ml: "മാദ്ധ്യമ പ്രൊഫൈലുകൾ", en: "Outlet profiles" },
    outletsBody: {
      ml: "ഉടമസ്ഥാവകാശ, രാഷ്ട്രീയ ബന്ധ വിവരങ്ങൾ പൊതു രേഖകൾ, കമ്പനി ഫൈലിംഗുകൾ, വിശ്വസനീയ ജേർണലിസം എന്നിവ ആധാരമാക്കിയതാണ്. എല്ലാ അവകാശവാദങ്ങളും സ്രോതസ്സോടെ ലിങ്ക് ചെയ്തിരിക്കുന്നു. തെറ്റ് റിപ്പോർട്ട് ചെയ്യാൻ: edit@vasthavam.in",
      en: "Ownership and political connection information is sourced from public records, company filings, and credible journalism. All claims are linked to their source. To dispute information, email edit@vasthavam.in",
    },
    independenceHeading: { ml: "സ്വാതന്ത്ര്യം", en: "Independence" },
    independenceBody: {
      ml: "Vasthavam പരസ്യം സ്വീകരിക്കുന്നില്ല. രാഷ്ട്രീയ സംഭാവനകൾ സ്വീകരിക്കുന്നില്ല. എല്ലാ ധനസഹായകരും പൊതുവെ വെളിപ്പെടുത്തുന്നതാണ്. Vasthavam ഏതെങ്കിലും രാഷ്ട്രീയ പാർട്ടി, മാദ്ധ്യമം, അല്ലെങ്കിൽ സർക്കാർ ഘടകവുമായി ബന്ധമില്ലാത്ത ഒരു സ്വതന്ത്ര വേദിയാണ്.",
      en: "Vasthavam accepts no advertising and no political donations. All financial supporters are disclosed publicly. Vasthavam is not affiliated with any political party, news outlet, or government body.",
    },
  },
};
