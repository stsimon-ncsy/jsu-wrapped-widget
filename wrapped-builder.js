(function () {
  "use strict";

  var DATA_URL = "./sample-wrapped-2026.json?v=jsuw-prod-20260619a";
  var TEEN_DATA_URL = "./sample-teen-wrapped-2026.json?v=jsuw-prod-20260619a";
  var CONFIG_URL = "./wrapped-config-2026.json?v=jsuw-prod-20260619a";
  var MAX_MAILTO_URL_LENGTH = 7000;
  var CARD_IDS = [
    "cover",
    "events",
    "reach",
    "moments",
    "new",
    "repeat",
    "biggest",
    "persona",
    "movement",
    "final"
  ];
  var PROTECTED_CARD_IDS = [
    "cover",
    "final"
  ];
  var CARD_LABELS = {
    cover: "Cover",
    events: "Events hosted",
    reach: "Teen reach",
    moments: "Engagement moments",
    new: "New teens",
    repeat: "Repeat engagement",
    biggest: "Biggest event",
    persona: "Chapter persona",
    movement: "Bigger movement",
    final: "Final share card"
  };
  var TEEN_CARD_LABELS = {
    "teen-cover": "Cover",
    "teen-attendance": "Attendance",
    "teen-ticket": "First event",
    "teen-schools": "Schools in room",
    "teen-vibe": "Top vibe",
    "teen-connector": "Persona",
    "teen-depth": "Depth",
    "teen-chapter": "Chapter context",
    "teen-movement": "Movement",
    "teen-share": "Share card"
  };
  var NATIONAL_CARD_IDS = [
    "cover",
    "national-teens",
    "national-programs",
    "national-moments",
    "national-footprint",
    "national-immersive",
    "national-regions",
    "national-growth",
    "national-why",
    "final"
  ];
  var NATIONAL_CARD_LABELS = {
    cover: "National cover",
    "national-teens": "Teen reach",
    "national-programs": "Programs hosted",
    "national-moments": "Engagement moments",
    "national-footprint": "States, provinces, chapters",
    "national-immersive": "Depth and immersive",
    "national-regions": "States and chapters",
    "national-growth": "Growth",
    "national-why": "Why it matters",
    final: "Share card"
  };
  var METRIC_FIELDS = [
    ["events_hosted", "Events hosted"],
    ["unique_teens", "Unique teens"],
    ["engagement_moments", "Engagement moments"],
    ["new_teens", "New teens"],
    ["repeat_attendee_rate_label", "Repeat rate label"],
    ["largest_event_attendance", "Largest event attendance"],
    ["largest_event_name", "Largest event name"],
    ["schools_represented", "Schools represented"],
    ["learning_sessions", "Learning sessions"],
    ["shabbatons", "Shabbatons"],
    ["region_unique_teens", "Region teens reached"],
    ["region_schools_represented", "Region schools"],
    ["national_engagement_moments", "National engagement moments"],
    ["national_teens_reached", "National teens reached"],
    ["national_programs_hosted", "National programs hosted"],
    ["national_schools_represented", "National schools represented"],
    ["national_states_count", "National states"],
    ["national_provinces_count", "National provinces"],
    ["national_cities_count", "National cities"],
    ["national_regions_count", "National regions"],
    ["national_chapters_count", "National chapters"],
    ["national_learning_sessions", "National learning sessions"],
    ["national_shabbatons", "National Shabbatons"],
    ["national_immersive_teens", "National immersive teens"],
    ["national_depth_chapters", "Depth active chapters"],
    ["first_time_teens", "First-time teens"],
    ["growth_rate_label", "Growth rate label"]
  ];
  var METRIC_FIELD_LABELS = METRIC_FIELDS.reduce(function (map, item) {
    map[item[0]] = item[1];
    return map;
  }, {});
  var CARD_METRIC_FIELDS = {
    events: ["events_hosted"],
    reach: ["unique_teens", "new_teens"],
    moments: ["engagement_moments"],
    new: ["new_teens"],
    repeat: ["repeat_attendee_rate_label", "unique_teens"],
    biggest: ["largest_event_name", "largest_event_attendance", "schools_represented"],
    persona: ["learning_sessions", "shabbatons"],
    movement: ["region_unique_teens", "region_schools_represented", "national_engagement_moments"],
    final: ["events_hosted", "unique_teens", "engagement_moments", "new_teens", "repeat_attendee_rate_label"]
  };
  var TEEN_METRIC_FIELD_LABELS = {
    events_attended: "Events attended",
    events_with_peers: "Events with peers",
    schools_in_room: "Schools in room",
    shabbatons: "Shabbatons",
    learning_sessions: "Learning sessions",
    board_meetings_attended: "Board meetings attended",
    leadership_moments: "Leadership moments",
    chapter_events_hosted: "Chapter events hosted",
    chapter_unique_teens: "Chapter unique teens",
    chapter_engagement_moments: "Chapter engagement moments",
    chapter_new_teens: "Chapter new teens",
    region_unique_teens: "Region unique teens",
    region_schools_represented: "Region schools represented",
    national_teens_reached: "National teens reached",
    national_programs_hosted: "National programs hosted",
    national_engagement_moments: "National engagement moments"
  };
  var TEEN_CARD_METRIC_FIELDS = {
    "teen-attendance": ["events_attended"],
    "teen-schools": ["schools_in_room"],
    "teen-connector": ["events_with_peers", "schools_in_room"],
    "teen-depth": ["learning_sessions", "shabbatons", "board_meetings_attended", "leadership_moments"],
    "teen-chapter": ["chapter_events_hosted", "chapter_unique_teens", "chapter_engagement_moments", "chapter_new_teens"],
    "teen-movement": ["region_unique_teens", "region_schools_represented", "national_teens_reached", "national_engagement_moments"],
    "teen-share": ["events_attended", "events_with_peers", "schools_in_room"]
  };
  var NATIONAL_CARD_METRIC_FIELDS = {
    "national-teens": ["national_teens_reached", "first_time_teens"],
    "national-programs": ["national_programs_hosted"],
    "national-moments": ["national_engagement_moments"],
    "national-footprint": ["national_states_count", "national_provinces_count", "national_cities_count", "national_chapters_count"],
    "national-immersive": ["national_shabbatons", "national_learning_sessions", "national_immersive_teens", "national_depth_chapters", "national_chapters_count"],
    "national-regions": ["national_regions_count", "national_chapters_count", "national_states_count"],
    "national-growth": ["growth_rate_label", "first_time_teens", "national_programs_hosted"],
    final: ["national_teens_reached", "national_programs_hosted", "national_engagement_moments", "national_regions_count"]
  };
  var CARD_TOKEN_FIELDS = {
    cover: ["chapter_name", "year_label", "region_name", "school_name"],
    events: ["events_hosted", "chapter_name"],
    reach: ["unique_teens", "new_teens"],
    moments: ["engagement_moments"],
    new: ["new_teens", "chapter_name"],
    repeat: ["repeat_attendee_rate_label", "unique_teens"],
    biggest: ["largest_event_name", "largest_event_attendance", "schools_represented", "most_active_month"],
    persona: ["chapter_persona", "chapter_line", "top_program_type", "most_active_month", "learning_sessions", "shabbatons"],
    movement: ["region_unique_teens", "region_schools_represented", "national_engagement_moments"],
    final: ["chapter_name", "year_label", "events_hosted", "unique_teens", "engagement_moments", "new_teens", "repeat_attendee_rate_label", "chapter_persona"]
  };
  var NATIONAL_CARD_TOKEN_FIELDS = {
    cover: ["scope_name", "national_name", "organization_name", "year_label"],
    "national-teens": ["national_teens_reached", "first_time_teens"],
    "national-programs": ["national_programs_hosted"],
    "national-moments": ["national_engagement_moments"],
    "national-footprint": ["national_states_count", "national_provinces_count", "national_cities_count", "national_chapters_count", "footprint_label"],
    "national-immersive": ["national_shabbatons", "national_learning_sessions", "national_immersive_teens", "national_depth_chapters", "national_chapters_count"],
    "national-regions": ["national_regions_count", "national_chapters_count", "national_states_count"],
    "national-growth": ["growth_rate_label", "first_time_teens", "national_programs_hosted"],
    "national-why": ["impact_line"],
    final: ["scope_name", "national_teens_reached", "national_programs_hosted", "national_engagement_moments", "national_regions_count"]
  };

  var state = {
    storyRecords: [],
    records: [],
    nationalRecords: [],
    teenRecords: [],
    config: null,
    experienceMode: "chapter",
    regionSlug: "",
    chapterSlug: "",
    teenSlug: "",
    scope: "chapter",
    variantSlug: "",
    previewCardId: "cover",
    previewTimer: null
  };

  function $(selector) {
    return document.querySelector(selector);
  }

  function $all(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  function slugify(value) {
    return String(value || "jsu-wrapped")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80) || "jsu-wrapped";
  }

  function hasValue(value) {
    return value !== null && value !== undefined && String(value).trim() !== "";
  }

  function isSafeStaticUrl(value) {
    var text;
    var parsed;

    if (!hasValue(value)) {
      return true;
    }

    text = String(value).trim();

    if (/[\u0000-\u001F\u007F\s]/.test(text)) {
      return false;
    }

    if (/^https?:\/\//i.test(text)) {
      try {
        parsed = new URL(text);
        return parsed.protocol === "https:" || parsed.protocol === "http:";
      } catch (error) {
        return false;
      }
    }

    if (text.indexOf("//") === 0 || /^[a-z][a-z0-9+.-]*:/i.test(text)) {
      return false;
    }

    return text.indexOf("/") === 0 || text.indexOf("./") === 0 || text.indexOf("../") === 0 || text.indexOf("#") === 0 || text.indexOf("?") === 0;
  }

  function escapeHtml(value) {
    return String(value || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function cloneValue(value) {
    if (Array.isArray(value)) {
      return value.map(cloneValue);
    }

    if (value && typeof value === "object") {
      var output = {};

      Object.keys(value).forEach(function (key) {
        if (key !== "variants") {
          output[key] = cloneValue(value[key]);
        }
      });

      return output;
    }

    return value;
  }

  function isChapterRecord(record) {
    if (!record || typeof record !== "object" || Array.isArray(record)) {
      return false;
    }

    if (!hasValue(record.chapter_slug) || !hasValue(record.chapter_name)) {
      return false;
    }

    return !hasValue(record.scope_type) || String(record.scope_type).trim().toLowerCase() === "chapter";
  }

  function isTeenRecord(record) {
    return !!(record && typeof record === "object" && !Array.isArray(record) && hasValue(teenRecordSlug(record)));
  }

  function isTeenMode() {
    return state.experienceMode === "teen";
  }

  function isNationalMode() {
    return state.experienceMode === "national";
  }

  function storyScopeType(record) {
    var explicit = String(record && (record.scope_type || record.scopeType || record.story_scope || record.entity_type) || "").trim().toLowerCase();

    if (explicit) {
      return explicit;
    }

    if (record && (hasValue(record.national_teens_reached) || hasValue(record.national_programs_hosted) || hasValue(record.national_regions_count))) {
      return "national";
    }

    return "chapter";
  }

  function isNationalRecord(record) {
    return !!(record && typeof record === "object" && !Array.isArray(record) && storyScopeType(record) === "national");
  }

  function teenRecordSlug(record) {
    return String(record && (record.teen_slug || record.student_slug || record.slug) || "").trim();
  }

  function teenRecordLabel(record) {
    var parts = [
      record && (record.teen_name || record.student_name || record.first_name),
      record && record.chapter_name,
      record && record.school_name
    ].filter(hasValue);

    return parts.length ? parts.join(" - ") : teenRecordSlug(record) || "Teen Wrapped";
  }

  function cardPreviewKey(card) {
    return card && (card.id || card.theme) || "";
  }

  async function fetchJson(url) {
    var response = await fetch(url, { credentials: "same-origin" });

    if (!response.ok) {
      throw new Error("Could not load " + url);
    }

    return response.json();
  }

  function ensureConfigShape(config) {
    var next = config && typeof config === "object" && !Array.isArray(config) ? config : {};

    next.version = next.version || 1;
    next.year = next.year || "2026";
    next.defaults = next.defaults && typeof next.defaults === "object" ? next.defaults : {};
    next.regions = next.regions && typeof next.regions === "object" && !Array.isArray(next.regions) ? next.regions : {};
    next.programs = next.programs && typeof next.programs === "object" && !Array.isArray(next.programs) ? next.programs : {};
    next.chapters = next.chapters && typeof next.chapters === "object" && !Array.isArray(next.chapters) ? next.chapters : {};
    next.national = next.national && typeof next.national === "object" && !Array.isArray(next.national) ? next.national : {};

    return next;
  }

  function getRegions() {
    var map = {};

    state.records.forEach(function (record) {
      var name = record.region_name || "Other chapters";
      var slug = slugify(name);

      if (!map[slug]) {
        map[slug] = {
          slug: slug,
          name: name,
          records: []
        };
      }

      map[slug].records.push(record);
    });

    return Object.keys(map).sort(function (a, b) {
      return map[a].name.localeCompare(map[b].name);
    }).map(function (slug) {
      map[slug].records.sort(function (a, b) {
        return String(a.chapter_name || "").localeCompare(String(b.chapter_name || ""));
      });

      return map[slug];
    });
  }

  function getActiveRegion() {
    var regions = getRegions();

    return regions.filter(function (region) {
      return region.slug === state.regionSlug;
    })[0] || regions[0] || null;
  }

  function getActiveRecord() {
    return state.records.filter(function (record) {
      return record.chapter_slug === state.chapterSlug;
    })[0] || state.records[0] || null;
  }

  function getActiveTeenRecord() {
    return state.teenRecords.filter(function (record) {
      return teenRecordSlug(record) === state.teenSlug;
    })[0] || state.teenRecords[0] || null;
  }

  function getActiveNationalRecord() {
    return state.nationalRecords[0] || state.storyRecords.filter(isNationalRecord)[0] || null;
  }

  function getBuilderRecord() {
    if (isTeenMode()) {
      return getActiveTeenRecord();
    }

    if (isNationalMode()) {
      return getActiveNationalRecord();
    }

    return getActiveRecord();
  }

  function getFilteredTeenRecords() {
    var region = getActiveRegion();

    return state.teenRecords.filter(function (record) {
      var regionMatches = !region || !state.regionSlug || slugify(record.region_name || "Other chapters") === region.slug;
      var chapterMatches = !state.chapterSlug || record.chapter_slug === state.chapterSlug;

      return regionMatches && chapterMatches;
    });
  }

  function hasTeenRecordForChapter(record) {
    return state.teenRecords.some(function (teen) {
      return teen.chapter_slug === record.chapter_slug;
    });
  }

  function getChapterOptionsForRegion(region) {
    var records = region ? region.records.slice() : [];
    var teenRecords = records.filter(hasTeenRecordForChapter);

    return isTeenMode() && teenRecords.length ? teenRecords : records;
  }

  function syncFiltersToTeenRecord(record) {
    if (!record) {
      return;
    }

    if (hasValue(record.region_name)) {
      state.regionSlug = slugify(record.region_name);
    }

    if (hasValue(record.chapter_slug)) {
      state.chapterSlug = record.chapter_slug;
    }
  }

  function ensureRegionSection() {
    var region = getActiveRegion();
    var slug = region ? region.slug : state.regionSlug;

    if (!slug) {
      return {};
    }

    state.config.regions[slug] = state.config.regions[slug] || {};
    return state.config.regions[slug];
  }

  function ensureChapterSection() {
    var record = getActiveRecord();
    var slug = record ? record.chapter_slug : state.chapterSlug;

    if (!slug) {
      return {};
    }

    state.config.chapters[slug] = state.config.chapters[slug] || {};
    return state.config.chapters[slug];
  }

  function getActiveProgramSlug() {
    var record = getBuilderRecord() || {};

    return slugify(record.program_slug || record.program_name || record.campaign_slug || record.campaign_name || record.top_program_type || "");
  }

  function ensureProgramSection() {
    var slug = getActiveProgramSlug();

    if (!slug || slug === "jsu-wrapped") {
      return {};
    }

    state.config.programs[slug] = state.config.programs[slug] || {};
    return state.config.programs[slug];
  }

  function ensureNationalSection() {
    state.config.national = state.config.national && typeof state.config.national === "object" && !Array.isArray(state.config.national) ? state.config.national : {};
    return state.config.national;
  }

  function ensureBaseSection() {
    if (isNationalMode() || state.scope === "national") {
      return ensureNationalSection();
    }

    if (state.scope === "region") {
      return ensureRegionSection();
    }

    if (state.scope === "program") {
      return ensureProgramSection();
    }

    return ensureChapterSection();
  }

  function getVariantKeys(section) {
    return section && section.variants && typeof section.variants === "object" && !Array.isArray(section.variants) ? Object.keys(section.variants).sort() : [];
  }

  function ensureVariantSection(section, slug) {
    var normalized = slugify(slug);

    if (!normalized) {
      return section;
    }

    section.variants = section.variants && typeof section.variants === "object" && !Array.isArray(section.variants) ? section.variants : {};
    section.variants[normalized] = section.variants[normalized] && typeof section.variants[normalized] === "object" ? section.variants[normalized] : {};
    return section.variants[normalized];
  }

  function getActiveSection() {
    var base = ensureBaseSection();

    return state.variantSlug ? ensureVariantSection(base, state.variantSlug) : base;
  }

  function setValue(selector, value) {
    var node = $(selector);

    if (node) {
      node.value = value || "";
    }
  }

  function setVersionStatus(message, isError) {
    var status = $("[data-builder-version-status]");

    if (!status) {
      return;
    }

    status.textContent = message || "";
    status.classList.toggle("builder-version-status--error", !!isError);
    status.classList.toggle("builder-version-status--ok", !!message && !isError);
  }

  function setSubmissionStatus(message, isError) {
    var status = $("[data-builder-submission-status]");

    if (!status) {
      setVersionStatus(message, isError);
      return;
    }

    status.textContent = message || "";
    status.classList.toggle("builder-submission-status--error", !!message && !!isError);
    status.classList.toggle("builder-submission-status--ok", !!message && !isError);
  }

  function variantDisplayName(slug, entry) {
    var text = entry && (entry.label || entry.name || entry.title);

    if (hasValue(text)) {
      return text;
    }

    return slugify(slug).replace(/-/g, " ").replace(/\b\w/g, function (letter) {
      return letter.toUpperCase();
    });
  }

  function renderSelectors() {
    var regions = getRegions();
    var region = getActiveRegion() || regions[0];
    var experienceSelect = $("[data-builder-experience]");
    var regionField = $("[data-builder-region-field]");
    var regionSelect = $("[data-builder-region]");
    var chapterField = $("[data-builder-chapter-field]");
    var chapterSelect = $("[data-builder-chapter]");
    var teenField = $("[data-builder-teen-field]");
    var teenSelect = $("[data-builder-teen]");
    var scopeSelect = $("[data-builder-scope]");
    var variantSelect = $("[data-builder-variant]");
    var teenMode = isTeenMode();
    var nationalMode = isNationalMode();
    var chapterOptions;
    var filteredTeenRecords;
    var baseSection;
    var variantKeys;

    if (nationalMode) {
      state.scope = "national";
    } else if (state.scope === "national") {
      state.scope = "chapter";
    }

    if (!state.regionSlug && region) {
      state.regionSlug = region.slug;
    }

    if (!state.chapterSlug && region && region.records[0]) {
      state.chapterSlug = region.records[0].chapter_slug;
    }

    if (experienceSelect) {
      experienceSelect.value = state.experienceMode;
    }

    if (regionSelect) {
      regionSelect.innerHTML = regions.map(function (item) {
        return '<option value="' + escapeHtml(item.slug) + '"' + (item.slug === state.regionSlug ? " selected" : "") + ">" + escapeHtml(item.name) + " (" + item.records.length + ")</option>";
      }).join("");
      regionSelect.disabled = nationalMode;
    }

    if (regionField) {
      regionField.hidden = nationalMode;
    }

    region = getActiveRegion() || regions[0];
    chapterOptions = getChapterOptionsForRegion(region);

    if (chapterOptions.length && !chapterOptions.some(function (record) {
      return record.chapter_slug === state.chapterSlug;
    })) {
      state.chapterSlug = chapterOptions[0].chapter_slug;
    }

    if (chapterSelect) {
      chapterSelect.innerHTML = chapterOptions.map(function (record) {
        return '<option value="' + escapeHtml(record.chapter_slug) + '"' + (record.chapter_slug === state.chapterSlug ? " selected" : "") + ">" + escapeHtml(record.chapter_name || record.chapter_slug) + "</option>";
      }).join("");
      chapterSelect.disabled = nationalMode;
    }

    if (chapterField) {
      chapterField.hidden = nationalMode;
    }

    filteredTeenRecords = getFilteredTeenRecords();

    if (teenMode && filteredTeenRecords.length && (!state.teenSlug || !filteredTeenRecords.some(function (record) {
      return teenRecordSlug(record) === state.teenSlug;
    }))) {
      state.teenSlug = teenRecordSlug(filteredTeenRecords[0]);
    }

    if (teenField) {
      teenField.hidden = !teenMode;
    }

    if (teenSelect) {
      teenSelect.innerHTML = filteredTeenRecords.map(function (record) {
        var slug = teenRecordSlug(record);

        return '<option value="' + escapeHtml(slug) + '"' + (slug === state.teenSlug ? " selected" : "") + ">" + escapeHtml(teenRecordLabel(record)) + "</option>";
      }).join("");
      teenSelect.value = state.teenSlug;
      teenSelect.disabled = !teenMode || !filteredTeenRecords.length;
    }

    if (scopeSelect) {
      scopeSelect.value = state.scope;
      scopeSelect.disabled = teenMode || nationalMode;
    }

    if (variantSelect) {
      baseSection = ensureBaseSection();
      variantKeys = getVariantKeys(baseSection);

      if (state.variantSlug && variantKeys.indexOf(state.variantSlug) === -1) {
        state.variantSlug = "";
      }

      variantSelect.innerHTML = ['<option value="">Default version</option>'].concat(variantKeys.map(function (slug) {
        return '<option value="' + escapeHtml(slug) + '"' + (slug === state.variantSlug ? " selected" : "") + ">" + escapeHtml(variantDisplayName(slug, baseSection.variants[slug])) + "</option>";
      })).join("");
      variantSelect.value = state.variantSlug;
      variantSelect.disabled = teenMode;
    }
  }

  function renderBasicFields() {
    var section = getActiveSection();

    $all("[data-builder-field]").forEach(function (field) {
      field.disabled = isTeenMode();
      field.value = section[field.getAttribute("data-builder-field")] || "";
    });
  }

  function hiddenCards(section) {
    return Array.isArray(section.hidden_cards) ? section.hidden_cards.filter(function (cardId) {
      return !isProtectedCard(cardId);
    }) : [];
  }

  function protectedHiddenCards(section) {
    return Array.isArray(section.hidden_cards) ? section.hidden_cards.filter(isProtectedCard) : [];
  }

  function isProtectedCard(cardId) {
    return PROTECTED_CARD_IDS.indexOf(slugify(cardId)) !== -1;
  }

  function setHiddenCard(section, cardId, isHidden) {
    if (isProtectedCard(cardId)) {
      return;
    }

    var list = hiddenCards(section).filter(function (id) {
      return id !== cardId;
    });

    if (isHidden) {
      list.push(cardId);
    }

    section.hidden_cards = list;
  }

  function cloneConfigForExport(value) {
    if (Array.isArray(value)) {
      return value.map(cloneConfigForExport);
    }

    if (value && typeof value === "object") {
      return Object.keys(value).reduce(function (output, key) {
        output[key] = cloneConfigForExport(value[key]);
        return output;
      }, {});
    }

    return value;
  }

  function sanitizeConfigSectionForExport(section) {
    if (!section || typeof section !== "object" || Array.isArray(section)) {
      return;
    }

    if (Array.isArray(section.hidden_cards)) {
      section.hidden_cards = section.hidden_cards.filter(function (cardId) {
        return !isProtectedCard(cardId);
      });
    }

    if (section.variants && typeof section.variants === "object" && !Array.isArray(section.variants)) {
      Object.keys(section.variants).forEach(function (slug) {
        sanitizeConfigSectionForExport(section.variants[slug]);
      });
    }
  }

  function sanitizedConfigForExport() {
    var config = cloneConfigForExport(state.config || {});

    sanitizeConfigSectionForExport(config.defaults);
    sanitizeConfigSectionForExport(config.national);
    ["regions", "programs", "campaigns", "chapters"].forEach(function (scopeKey) {
      Object.keys(config[scopeKey] || {}).forEach(function (slug) {
        sanitizeConfigSectionForExport(config[scopeKey][slug]);
      });
    });

    return config;
  }

  function activeScopeTarget(record) {
    var activeRecord = record || getBuilderRecord() || {};

    if (isNationalMode() || state.scope === "national") {
      var nationalRecord = getActiveNationalRecord() || {};

      return {
        type: "national",
        collection: "national",
        slug: nationalRecord.scope_slug || nationalRecord.national_slug || "national",
        label: nationalRecord.scope_name || nationalRecord.national_name || nationalRecord.organization_name || "JSU/NCSY",
        mergePath: ["national"],
        previewChapterSlug: "",
        previewChapterName: ""
      };
    }

    if (state.scope === "region") {
      var region = getActiveRegion();

      return {
        type: "region",
        collection: "regions",
        slug: region ? region.slug : state.regionSlug,
        label: region ? region.name : state.regionSlug,
        mergePath: ["regions", region ? region.slug : state.regionSlug],
        previewChapterSlug: activeRecord.chapter_slug || "",
        previewChapterName: activeRecord.chapter_name || ""
      };
    }

    if (state.scope === "program") {
      var programSlug = getActiveProgramSlug();
      var programLabel = activeRecord.program_name || activeRecord.campaign_name || activeRecord.top_program_type || programSlug;

      return {
        type: "program",
        collection: "programs",
        slug: programSlug,
        label: programLabel,
        mergePath: ["programs", programSlug],
        previewChapterSlug: activeRecord.chapter_slug || "",
        previewChapterName: activeRecord.chapter_name || ""
      };
    }

    return {
      type: "chapter",
      collection: "chapters",
      slug: activeRecord.chapter_slug || state.chapterSlug,
      label: activeRecord.chapter_name || activeRecord.chapter_slug || state.chapterSlug,
      mergePath: ["chapters", activeRecord.chapter_slug || state.chapterSlug],
      previewChapterSlug: activeRecord.chapter_slug || "",
      previewChapterName: activeRecord.chapter_name || ""
    };
  }

  function configPatchForSubmission(section) {
    var patch = cloneConfigForExport(section || {});

    sanitizeConfigSectionForExport(patch);

    if (!state.variantSlug && patch && typeof patch === "object" && !Array.isArray(patch)) {
      delete patch.variants;
    }

    return patch;
  }

  function buildChangeSummary(section, record) {
    var source = section || {};
    var activeRecord = record || getBuilderRecord() || {};
    var changes = [];
    var overrides = source.record_overrides && typeof source.record_overrides === "object" ? source.record_overrides : {};
    var hidden = hiddenCards(source);
    var cardOverrides = source.card_overrides && typeof source.card_overrides === "object" ? source.card_overrides : {};
    var customCards = Array.isArray(source.custom_cards) ? source.custom_cards : [];

    ["brand_logo", "palette", "cta_label", "cta_target", "cta_href"].forEach(function (key) {
      if (hasValue(source[key])) {
        changes.push({
          type: "setting",
          field: key,
          label: key.replace(/_/g, " "),
          value: source[key]
        });
      }
    });

    if (hasValue(source.footprint_label)) {
      changes.push({
        type: "setting",
        field: "footprint_label",
        label: "footprint label",
        value: source.footprint_label
      });
    }

    Object.keys(overrides).filter(function (key) {
      return hasValue(overrides[key]);
    }).forEach(function (key) {
      changes.push({
        type: "metric_correction",
        field: key,
        label: METRIC_FIELD_LABELS[key] || key,
        official_value: metricDisplayValue(activeRecord, key) || "",
        corrected_value: metricDisplayValue(overrides, key) || String(overrides[key])
      });
    });

    hidden.forEach(function (cardId) {
      changes.push({
        type: "hidden_screen",
        card_id: cardId,
        label: (isNationalMode() ? NATIONAL_CARD_LABELS[cardId] : CARD_LABELS[cardId]) || cardId
      });
    });

    Object.keys(cardOverrides).forEach(function (cardId) {
      var fields = Object.keys(cardOverrides[cardId] || {}).filter(function (key) {
        return hasValue(cardOverrides[cardId][key]);
      });

      if (fields.length) {
        changes.push({
          type: "screen_rewrite",
          card_id: cardId,
          label: (isNationalMode() ? NATIONAL_CARD_LABELS[cardId] : CARD_LABELS[cardId]) || cardId,
          fields: fields
        });
      }
    });

    if (customCards.length) {
      changes.push({
        type: "custom_screens",
        count: customCards.length,
        headlines: customCards.map(function (card) {
          return card.headline || card.id || "Custom screen";
        }).filter(hasValue)
      });
    }

    if (!changes.length) {
      changes.push({
        type: "no_changes",
        label: "No changes are active in this scope yet."
      });
    }

    return changes;
  }

  function submissionMeta() {
    var nameField = $("[data-builder-submitter-name]");
    var emailField = $("[data-builder-submitter-email]");
    var noteField = $("[data-builder-submitter-note]");

    return {
      submitter_name: nameField ? nameField.value.trim() : "",
      submitter_email: emailField ? emailField.value.trim() : "",
      submitter_note: noteField ? noteField.value.trim() : ""
    };
  }

  function buildSubmissionPayload() {
    var record = getBuilderRecord() || {};
    var section = getActiveSection();
    var target = activeScopeTarget(record);
    var mergePath = target.mergePath.slice();
    var variantLabel = "";
    var meta = submissionMeta();

    if (state.variantSlug) {
      var base = ensureBaseSection();
      var variantEntry = base.variants && base.variants[state.variantSlug];

      mergePath = mergePath.concat(["variants", state.variantSlug]);
      variantLabel = variantDisplayName(state.variantSlug, variantEntry);
    }

    return {
      schema: "jsu-wrapped-builder-submission",
      version: 1,
      created_at: new Date().toISOString(),
      year: state.config && state.config.year || "2026",
      scope_type: target.type,
      scope_slug: target.slug,
      scope_label: target.label,
      variant_slug: state.variantSlug || "",
      variant_label: variantLabel,
      submitter_name: meta.submitter_name,
      submitter_email: meta.submitter_email,
      submitter_note: meta.submitter_note,
      merge_path: mergePath,
      preview_chapter_slug: target.previewChapterSlug,
      preview_chapter_name: target.previewChapterName,
      region_slug: state.regionSlug || "",
      region_name: getActiveRegion() ? getActiveRegion().name : "",
      preview_url: buildPreviewUrl(record),
      change_summary: buildChangeSummary(section, record),
      config_patch: configPatchForSubmission(section),
      reviewer_note: "Merge config_patch into wrapped-config-2026.json at merge_path after review."
    };
  }

  function submissionFileName(payload) {
    var parts = [
      "jsu-wrapped",
      payload && payload.scope_type,
      payload && payload.scope_slug,
      payload && payload.variant_slug || "default",
      "submission"
    ].filter(hasValue);

    return parts.join("-").replace(/[^a-z0-9._-]+/gi, "-").toLowerCase() + ".json";
  }

  function downloadJson(filename, payload) {
    var blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    var url = URL.createObjectURL(blob);
    var link = document.createElement("a");

    link.href = url;
    link.download = filename;
    link.style.display = "none";
    document.body.appendChild(link);
    link.click();
    window.setTimeout(function () {
      URL.revokeObjectURL(url);
      link.remove();
    }, 0);
  }

  function fallbackCopyText(text) {
    return new Promise(function (resolve, reject) {
      var textarea = document.createElement("textarea");

      textarea.value = text;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.left = "-9999px";
      textarea.style.top = "0";
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();

      try {
        if (document.execCommand && document.execCommand("copy")) {
          resolve();
        } else {
          reject(new Error("Clipboard copy was not available."));
        }
      } catch (error) {
        reject(error);
      } finally {
        textarea.remove();
      }
    });
  }

  function copyTextToClipboard(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).catch(function () {
        return fallbackCopyText(text);
      });
    }

    return fallbackCopyText(text);
  }

  function searchParamValue(names) {
    var params;
    var i;
    var value;

    try {
      params = new URL(window.location.href).searchParams;
    } catch (error) {
      return "";
    }

    for (i = 0; i < names.length; i += 1) {
      value = params.get(names[i]);

      if (hasValue(value)) {
        return value.trim();
      }
    }

    return "";
  }

  function inputValue(selector) {
    var field = $(selector);

    return field ? String(field.value || "").trim() : "";
  }

  function reviewEmailAddress() {
    var root = $("#wrapped-builder");
    var inputEmail = inputValue("[data-builder-review-email-input]");
    var urlEmail = searchParamValue(["review_email", "reviewEmail"]);

    if (inputEmail) {
      return inputEmail;
    }

    if (urlEmail) {
      return urlEmail;
    }

    return root ? String(root.getAttribute("data-review-email") || "").trim() : "";
  }

  function reviewFormUrl() {
    var root = $("#wrapped-builder");
    var inputUrl = inputValue("[data-builder-review-url-input]");
    var url = searchParamValue(["review_url", "reviewUrl", "review_form", "reviewForm"]);

    if (inputUrl) {
      return inputUrl;
    }

    if (url) {
      return url;
    }

    return root ? String(root.getAttribute("data-review-url") || "").trim() : "";
  }

  function populateReviewSetupFields() {
    var root = $("#wrapped-builder");
    var emailField = $("[data-builder-review-email-input]");
    var urlField = $("[data-builder-review-url-input]");
    var email = searchParamValue(["review_email", "reviewEmail"]) || (root ? String(root.getAttribute("data-review-email") || "").trim() : "");
    var formUrl = searchParamValue(["review_url", "reviewUrl", "review_form", "reviewForm"]) || (root ? String(root.getAttribute("data-review-url") || "").trim() : "");

    if (emailField && !emailField.value) {
      emailField.value = email;
    }

    if (urlField && !urlField.value) {
      urlField.value = formUrl;
    }
  }

  function recordByChapterSlug(slug) {
    return state.records.filter(function (record) {
      return record.chapter_slug === slug;
    })[0] || null;
  }

  function regionForRecord(record) {
    return getRegions().filter(function (region) {
      return region.records.some(function (item) {
        return item.chapter_slug === record.chapter_slug;
      });
    })[0] || null;
  }

  function applyInitialSelectionFromUrl() {
    var mode = searchParamValue(["mode", "view", "experience"]);
    var teenSlug = searchParamValue(["teen", "student", "teen_slug", "teenSlug"]);
    var regionSlug = searchParamValue(["region", "region_slug", "regionSlug"]);
    var chapterSlug = searchParamValue(["chapter", "chapter_slug", "chapterSlug"]);
    var scope = searchParamValue(["scope", "edit_scope", "editScope"]);
    var variantSlug = searchParamValue(["variant", "version", "variant_slug", "variantSlug"]);
    var record = chapterSlug ? recordByChapterSlug(chapterSlug) : null;
    var region = record ? regionForRecord(record) : null;
    var knownRegion = regionSlug ? getRegions().filter(function (item) {
      return item.slug === regionSlug;
    })[0] : null;

    if (knownRegion) {
      state.regionSlug = knownRegion.slug;
      state.chapterSlug = knownRegion.records[0] ? knownRegion.records[0].chapter_slug : "";
    }

    if (record) {
      state.chapterSlug = record.chapter_slug;
      state.regionSlug = region ? region.slug : state.regionSlug;
    }

    if (["chapter", "region", "program", "national"].indexOf(scope) !== -1) {
      state.scope = scope;
    }

    if (variantSlug) {
      state.variantSlug = variantSlug;
    }

    if (mode === "teen" || mode === "student" || teenSlug) {
      state.experienceMode = "teen";
      state.previewCardId = "teen-cover";
    }

    if (mode === "national" || mode === "org" || mode === "organization" || scope === "national") {
      state.experienceMode = "national";
      state.scope = "national";
      state.previewCardId = "cover";
      state.chapterSlug = "";
      state.regionSlug = "";
    }

    if (teenSlug) {
      state.teenSlug = teenSlug;
      syncFiltersToTeenRecord(getActiveTeenRecord());
    }
  }

  function safeReviewFormUrl() {
    var url = reviewFormUrl();

    if (!url) {
      return "";
    }

    return isSafeStaticUrl(url) ? url : "";
  }

  function reviewFormUrlWithContext(payload) {
    var url = safeReviewFormUrl();
    var scopedUrl;
    var params;

    if (!url) {
      return {
        url: "",
        hasContext: false
      };
    }

    try {
      scopedUrl = new URL(url, window.location.href);
      params = {
        wrapped_scope: payload.scope_type,
        wrapped_slug: payload.scope_slug,
        wrapped_variant: payload.variant_slug,
        wrapped_preview: payload.preview_url
      };

      Object.keys(params).forEach(function (key) {
        if (hasValue(params[key])) {
          scopedUrl.searchParams.set(key, params[key]);
        }
      });

      return {
        url: scopedUrl.toString(),
        hasContext: true
      };
    } catch (error) {
      return {
        url: url,
        hasContext: false
      };
    }
  }

  function buildSubmissionEmail(payload, options) {
    options = options || {};

    var scopeLabel = payload.scope_label || payload.scope_slug || "Wrapped";
    var variantLabel = payload.variant_label || payload.variant_slug || "";
    var subjectParts = ["JSU/NCSY Wrapped submission", scopeLabel, variantLabel].filter(hasValue);
    var includeSubmission = !!(options.includeSubmission && hasValue(options.submissionText));
    var handoffLine;

    if (includeSubmission) {
      handoffLine = options.copied
        ? "The submission JSON is included below. I also copied it to my clipboard as a backup."
        : "The submission JSON is included below.";
    } else {
      handoffLine = options.copied
        ? "The submission JSON has been copied to my clipboard. I will paste it below before sending."
        : "The submission JSON was not copied automatically. I will use Copy submission or Download submission and include it with this email.";
    }

    var lines = [
      "Hi,",
      "",
      "I am sending a JSU/NCSY Wrapped builder submission for review.",
      "",
      "Scope: " + (payload.scope_type || "") + " / " + scopeLabel,
      "Preview chapter: " + (payload.preview_chapter_name || payload.preview_chapter_slug || ""),
      "Version: " + (variantLabel || "Default"),
      "Preview URL: " + (payload.preview_url || ""),
      "",
      handoffLine,
      "",
      "Submission JSON:"
    ];

    if (includeSubmission) {
      lines.push("");
      lines.push(options.submissionText);
    }

    return {
      to: reviewEmailAddress(),
      subject: subjectParts.join(" - "),
      body: lines.join("\n")
    };
  }

  function submissionMailtoUrl(email) {
    return "mailto:" + encodeURIComponent(email.to || "") + "?subject=" + encodeURIComponent(email.subject || "") + "&body=" + encodeURIComponent(email.body || "");
  }

  function openSubmissionEmailDraft(payload, copied, submissionText) {
    var email = buildSubmissionEmail(payload, {
      copied: copied,
      includeSubmission: true,
      submissionText: submissionText
    });
    var url = submissionMailtoUrl(email);
    var included = hasValue(submissionText) && url.length <= MAX_MAILTO_URL_LENGTH;

    if (!included) {
      email = buildSubmissionEmail(payload, {
        copied: copied,
        includeSubmission: false
      });
      url = submissionMailtoUrl(email);
    }

    window.location.href = url;
    return included;
  }

  function openSubmissionReviewForm(payload) {
    var formUrl = reviewFormUrlWithContext(payload);
    var opened;

    if (!formUrl.url) {
      setSubmissionStatus("No review form URL is set. Use email, copy, or download instead.", true);
      return false;
    }

    opened = window.open(formUrl.url, "_blank", "noopener");

    if (!opened) {
      window.location.href = formUrl.url;
    }

    return formUrl.hasContext;
  }

  function submissionHasChanges(payload) {
    var patch = payload && payload.config_patch;

    return !!(patch && typeof patch === "object" && !Array.isArray(patch) && Object.keys(patch).length);
  }

  function submissionHasUnsafeUrls(payload) {
    var patch = payload && payload.config_patch;
    var customCards = patch && Array.isArray(patch.custom_cards) ? patch.custom_cards : [];

    if (patch && !isSafeStaticUrl(patch.cta_href || patch.ctaHref)) {
      return true;
    }

    return customCards.some(function (card) {
      var urls;

      if (!card || card.type !== "media") {
        return false;
      }

      urls = [
        card.image_url,
        card.imageUrl,
        card.src
      ].filter(hasValue);

      return urls.some(function (value) {
        return !isSafeStaticUrl(value);
      });
    });
  }

  function submitterContactError(payload) {
    var name = payload && String(payload.submitter_name || "").trim();
    var email = payload && String(payload.submitter_email || "").trim();

    if (!name && !email) {
      return "Add your name and email before sending this for review.";
    }

    if (!name) {
      return "Add your name before sending this for review.";
    }

    if (!email) {
      return "Add your email before sending this for review.";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return "Use a valid email address before sending this for review.";
    }

    return "";
  }

  function markSubmitterContactFields(payload) {
    var nameField = $("[data-builder-submitter-name]");
    var emailField = $("[data-builder-submitter-email]");
    var nameMissing = !(payload && String(payload.submitter_name || "").trim());
    var email = payload && String(payload.submitter_email || "").trim();
    var emailInvalid = !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    if (nameField) {
      nameField.setAttribute("aria-invalid", nameMissing ? "true" : "false");
    }

    if (emailField) {
      emailField.setAttribute("aria-invalid", emailInvalid ? "true" : "false");
    }
  }

  function focusSubmitterContactField(payload) {
    var nameField = $("[data-builder-submitter-name]");
    var emailField = $("[data-builder-submitter-email]");
    var nameMissing = !(payload && String(payload.submitter_name || "").trim());

    if (nameMissing && nameField) {
      nameField.focus();
      return;
    }

    if (emailField) {
      emailField.focus();
    }
  }

  function ensureSubmissionHasContact(payload) {
    var error = submitterContactError(payload);

    markSubmitterContactFields(payload);

    if (!error) {
      return true;
    }

    setSubmissionStatus(error, true);
    focusSubmitterContactField(payload);
    return false;
  }

  function ensureSubmissionHasChanges(payload) {
    if (submissionHasChanges(payload)) {
      return true;
    }

    setSubmissionStatus("Add at least one change before sending this for review.", true);
    return false;
  }

  function ensureSubmissionIsSafe(payload) {
    if (!submissionHasUnsafeUrls(payload)) {
      return true;
    }

    setSubmissionStatus("Fix unsafe URLs before sending this for review.", true);
    renderWarnings();
    return false;
  }

  function renderReviewEmailStatus() {
    var status = $("[data-builder-review-email-status]");
    var email = reviewEmailAddress();
    var rawFormUrl = reviewFormUrl();
    var formUrl = safeReviewFormUrl();
    var formButton = $("[data-builder-action=\"form-submission\"]");
    var messages = [];

    if (!status) {
      return;
    }

    status.classList.remove("builder-review-email-status--ok", "builder-review-email-status--warning");

    var emailButton = $("[data-builder-action=\"email-submission\"]");

    if (formButton) {
      formButton.disabled = !formUrl;
      formButton.setAttribute("aria-disabled", formUrl ? "false" : "true");
    }

    if (emailButton) {
      emailButton.disabled = !email;
      emailButton.setAttribute("aria-disabled", email ? "false" : "true");
    }

    if (email) {
      messages.push("Email drafts will be addressed to " + email + ".");
    }

    if (formUrl) {
      messages.push("Review form is available.");
    }

    if (rawFormUrl && !formUrl) {
      messages.push("Unsafe review form URL ignored. Use https://, http://, /, ./, or ../ links.");
    }

    if (messages.length) {
      status.textContent = messages.join(" ");
      status.classList.add(formUrl || email ? "builder-review-email-status--ok" : "builder-review-email-status--warning");
    } else {
      status.textContent = "No review email or review form is set yet. Email drafts will open without a recipient.";
      status.classList.add("builder-review-email-status--warning");
    }
  }

  function setPilotLinkStatus(message, isError) {
    var status = $("[data-builder-pilot-link-status]");

    if (!status) {
      return;
    }

    status.textContent = message || "";
    status.classList.toggle("builder-pilot-link-status--ok", !!message && !isError);
    status.classList.toggle("builder-pilot-link-status--error", !!message && !!isError);
  }

  function deleteSearchParams(url, keys) {
    keys.forEach(function (key) {
      url.searchParams.delete(key);
    });
  }

  function setSearchParamIfValue(url, key, value) {
    if (hasValue(value)) {
      url.searchParams.set(key, value);
    } else {
      url.searchParams.delete(key);
    }
  }

  function buildPilotBuilderUrlFromContext(currentHref, context) {
    var url = new URL(currentHref || window.location.href, window.location.href);
    var values = context || {};
    var scope = values.scope || "chapter";

    deleteSearchParams(url, [
      "deploy",
      "retry",
      "qa",
      "review_email",
      "reviewEmail",
      "review_url",
      "reviewUrl",
      "review_form",
      "reviewForm"
    ]);

    if (values.mode && values.mode !== "chapter") {
      url.searchParams.set("mode", values.mode);
    } else {
      url.searchParams.delete("mode");
    }

    if (scope === "national") {
      url.searchParams.delete("region");
      url.searchParams.delete("chapter");
    } else {
      setSearchParamIfValue(url, "region", values.regionSlug);
      setSearchParamIfValue(url, "chapter", values.chapterSlug);
    }

    if (scope && scope !== "chapter") {
      url.searchParams.set("scope", scope);
    } else {
      url.searchParams.delete("scope");
    }

    setSearchParamIfValue(url, "variant", values.variantSlug);
    setSearchParamIfValue(url, "review_email", values.reviewEmail);

    if (hasValue(values.reviewUrl) && isSafeStaticUrl(values.reviewUrl)) {
      url.searchParams.set("review_url", values.reviewUrl);
    }

    return url.href;
  }

  function buildPilotBuilderUrl() {
    return buildPilotBuilderUrlFromContext(window.location.href, {
      chapterSlug: state.chapterSlug,
      regionSlug: state.regionSlug,
      reviewEmail: reviewEmailAddress(),
      reviewUrl: reviewFormUrl(),
      mode: state.experienceMode,
      scope: state.scope,
      variantSlug: state.variantSlug
    });
  }

  function copyPilotBuilderLink() {
    var formUrl = reviewFormUrl();
    var email = reviewEmailAddress();
    var url;

    if (formUrl && !isSafeStaticUrl(formUrl)) {
      setPilotLinkStatus("Fix the review form URL before copying a staff link.", true);
      renderReviewEmailStatus();
      return;
    }

    url = buildPilotBuilderUrl();

    copyTextToClipboard(url)
      .then(function () {
        setPilotLinkStatus(email || formUrl
          ? "Staff builder link copied. Send it with the pilot guide."
          : "Staff builder link copied, but no review email or form is included yet.", !(email || formUrl));
      })
      .catch(function () {
        setPilotLinkStatus("Clipboard copy failed. Copy the current builder URL and add review_email manually.", true);
      });
  }

  function downloadSubmission() {
    var payload = buildSubmissionPayload();

    if (!ensureSubmissionHasContact(payload)) {
      return;
    }

    if (!ensureSubmissionHasChanges(payload)) {
      return;
    }

    if (!ensureSubmissionIsSafe(payload)) {
      return;
    }

    downloadJson(submissionFileName(payload), payload);
    setSubmissionStatus("Submission JSON downloaded. Send that file back for review and merge.", false);
  }

  function copySubmission() {
    var payload = buildSubmissionPayload();

    if (!ensureSubmissionHasContact(payload)) {
      return;
    }

    if (!ensureSubmissionHasChanges(payload)) {
      return;
    }

    if (!ensureSubmissionIsSafe(payload)) {
      return;
    }

    copyTextToClipboard(JSON.stringify(payload, null, 2))
      .then(function () {
        setSubmissionStatus("Submission JSON copied. Paste it into email, Slack, or the review form.", false);
      })
      .catch(function () {
        setSubmissionStatus("Clipboard copy failed. Use Download submission instead.", true);
      });
  }

  function emailSubmission() {
    var payload = buildSubmissionPayload();
    var text = JSON.stringify(payload, null, 2);

    if (!ensureSubmissionHasContact(payload)) {
      return;
    }

    if (!ensureSubmissionHasChanges(payload)) {
      return;
    }

    if (!ensureSubmissionIsSafe(payload)) {
      return;
    }

    copyTextToClipboard(text)
      .then(function () {
        var included = openSubmissionEmailDraft(payload, true, text);
        setSubmissionStatus(included
          ? "Email draft opened with the submission JSON included. It was also copied to your clipboard."
          : "Email draft opened. Paste the copied submission JSON into the message before sending.", false);
      })
      .catch(function () {
        var included = openSubmissionEmailDraft(payload, false, text);
        setSubmissionStatus(included
          ? "Email draft opened with the submission JSON included. Clipboard copy failed, but the draft contains the JSON."
          : "Email draft opened. Clipboard copy failed, so use Copy submission or Download submission before sending.", !included);
      });
  }

  function formSubmission() {
    var payload = buildSubmissionPayload();
    var text = JSON.stringify(payload, null, 2);

    if (!ensureSubmissionHasContact(payload)) {
      return;
    }

    if (!ensureSubmissionHasChanges(payload)) {
      return;
    }

    if (!ensureSubmissionIsSafe(payload)) {
      return;
    }

    if (reviewFormUrl() && !safeReviewFormUrl()) {
      setSubmissionStatus("Unsafe review form URL ignored. Use email, copy, or download instead.", true);
      return;
    }

    if (!safeReviewFormUrl()) {
      setSubmissionStatus("No review form URL is set. Use email, copy, or download instead.", true);
      return;
    }

    copyTextToClipboard(text)
      .then(function () {
        var hasContext = openSubmissionReviewForm(payload);
        setSubmissionStatus(hasContext
          ? "Review form opened with chapter context. Submission JSON copied; paste it into the form before sending."
          : "Review form opened. Submission JSON copied; paste it into the form before sending.", false);
      })
      .catch(function () {
        var hasContext = openSubmissionReviewForm(payload);
        setSubmissionStatus(hasContext
          ? "Review form opened with chapter context. Clipboard copy failed, so use Copy submission or Download submission before sending."
          : "Review form opened. Clipboard copy failed, so use Copy submission or Download submission before sending.", true);
      });
  }

  function ensureCardOverride(section, cardId) {
    section.card_overrides = section.card_overrides || {};
    section.card_overrides[cardId] = section.card_overrides[cardId] || {};
    return section.card_overrides[cardId];
  }

  function ensureRecordOverrides(section) {
    section.record_overrides = section.record_overrides && typeof section.record_overrides === "object" ? section.record_overrides : {};
    return section.record_overrides;
  }

  function coerceMetricValue(value, original) {
    var text = String(value || "").trim();

    if (!text) {
      return "";
    }

    if (/%$/.test(text) || /[A-Za-z]/.test(text)) {
      return text;
    }

    var numeric = Number(text.replace(/,/g, ""));

    if (isFinite(numeric) && typeof original === "number") {
      return numeric;
    }

    if (isFinite(numeric) && /^-?\d+(?:\.\d+)?$/.test(text.replace(/,/g, ""))) {
      return numeric;
    }

    return text;
  }

  function formatMetricValue(value) {
    if (!hasValue(value)) {
      return "";
    }

    var text = String(value).trim();
    var numeric = Number(text.replace(/,/g, ""));

    if (typeof value === "number" || (isFinite(numeric) && /^-?\d+(?:,\d{3})*(?:\.\d+)?$/.test(text))) {
      return new Intl.NumberFormat("en-US").format(numeric);
    }

    return text;
  }

  function metricDisplayValue(record, key) {
    var value = record && record[key];

    if (!hasValue(value)) {
      return "";
    }

    if (key === "largest_event_name" || key === "repeat_attendee_rate_label" || key === "growth_rate_label" || key === "chapter_name" || key === "region_name" || key === "school_name" || key === "year_label" || key === "school_year" || key === "chapter_persona" || key === "chapter_line" || key === "top_program_type" || key === "most_active_month" || key === "scope_name" || key === "national_name" || key === "organization_name" || key === "impact_line") {
      return String(value).trim();
    }

    return formatMetricValue(value);
  }

  function escapeRegExp(value) {
    return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function uniqueList(values) {
    return (values || []).filter(function (value, index, list) {
      return hasValue(value) && list.indexOf(value) === index;
    });
  }

  function getEffectiveRecord(record) {
    if (!window.JSUWrapped || !window.JSUWrapped.createEffectiveRecord || !record) {
      return record || {};
    }

    return window.JSUWrapped.createEffectiveRecord(record, getStoryConfig(record));
  }

  function getCardMetricFields(cardId) {
    if (isNationalMode()) {
      return (NATIONAL_CARD_METRIC_FIELDS[cardId] || []).filter(function (key, index, list) {
        return METRIC_FIELD_LABELS[key] && list.indexOf(key) === index;
      });
    }

    return (CARD_METRIC_FIELDS[cardId] || []).filter(function (key, index, list) {
      return METRIC_FIELD_LABELS[key] && list.indexOf(key) === index;
    });
  }

  function getCardTokenFields(cardId) {
    if (isNationalMode()) {
      return uniqueList((NATIONAL_CARD_TOKEN_FIELDS[cardId] || []).concat(["scope_name", "national_name", "year_label"]));
    }

    return uniqueList((CARD_TOKEN_FIELDS[cardId] || []).concat(["chapter_name", "region_name", "year_label"]));
  }

  function shouldTokenizeValue(value) {
    var text = String(value || "").trim();

    if (text.length < 2) {
      return false;
    }

    if (/^-?\d$/.test(text)) {
      return false;
    }

    return true;
  }

  function replaceTokenCandidate(text, fromValue, token) {
    var escaped = escapeRegExp(fromValue);

    if (/^[\d,.\-%]+$/.test(String(fromValue))) {
      return String(text).replace(new RegExp("(^|[^0-9])(" + escaped + ")(?![0-9])", "g"), function (match, prefix) {
        return prefix + token;
      });
    }

    return String(text).replace(new RegExp(escaped, "g"), token);
  }

  function tokenizeMetricText(value, record, cardId) {
    var output = String(value || "");
    var effectiveRecord = getEffectiveRecord(record);
    var sourceRecords = [effectiveRecord, record || {}];
    var candidates = [];

    getCardTokenFields(cardId).forEach(function (key) {
      var values = [];

      sourceRecords.forEach(function (source) {
        values.push(metricDisplayValue(source, key));

        if (hasValue(source && source[key])) {
          values.push(String(source[key]).trim());
        }
      });

      uniqueList(values).forEach(function (fromValue) {
        if (shouldTokenizeValue(fromValue)) {
          candidates.push({
            from: fromValue,
            token: "{" + key + "}"
          });
        }
      });
    });

    candidates.sort(function (a, b) {
      return b.from.length - a.from.length;
    });

    candidates.forEach(function (candidate) {
      output = replaceTokenCandidate(output, candidate.from, candidate.token);
    });

    return output;
  }

  function getStoryConfig(record) {
    if (!window.JSUWrapped || !window.JSUWrapped.resolveStoryConfig || !record) {
      return {};
    }

    return window.JSUWrapped.resolveStoryConfig(state.config, record, {
      variant: state.variantSlug
    });
  }

  function getCardsForRecord(record, options) {
    if (isTeenMode()) {
      if (!window.JSUWrapped || !window.JSUWrapped.createTeenCards || !record) {
        return [];
      }

      return window.JSUWrapped.createTeenCards(record, {
        assetBase: "./assets/"
      });
    }

    var storyConfig = getStoryConfig(record);
    var cardConfig = Object.assign({}, storyConfig);

    if (options && options.generatedOnly) {
      cardConfig.hidden_cards = [];
      cardConfig.custom_cards = [];
    }

    if (!window.JSUWrapped || !window.JSUWrapped.createEffectiveRecord || !window.JSUWrapped.createCards || !record) {
      return [];
    }

    return window.JSUWrapped.createCards(window.JSUWrapped.createEffectiveRecord(record, storyConfig), {
      storyConfig: cardConfig,
      assetBase: "./assets/",
      ctaLabel: storyConfig.cta_label || storyConfig.ctaLabel || "",
      ctaTarget: storyConfig.cta_target || storyConfig.ctaTarget || "",
      ctaHref: storyConfig.cta_href || storyConfig.ctaHref || ""
    });
  }

  function cardsById(cards) {
    var output = {};

    (cards || []).forEach(function (card) {
      var key = cardPreviewKey(card);

      if (key) {
        output[key] = card;
      }
    });

    return output;
  }

  function cardFieldValue(card, field) {
    if (!card) {
      return "";
    }

    if (field === "headline") {
      return card.headline || card.displayHeadline || "";
    }

    if (field === "eyebrow") {
      return card.eyebrow || card.displayEyebrow || "";
    }

    return card[field] || "";
  }

  function setPreviewCard(cardId) {
    if (!cardId) {
      return;
    }

    state.previewCardId = cardId;
    markPreviewRows();
    schedulePreview();
  }

  function markPreviewRows() {
    $all("[data-builder-preview-card]").forEach(function (row) {
      row.classList.toggle("builder-card-row--active", row.getAttribute("data-builder-preview-card") === state.previewCardId);
    });
  }

  function teenCardSummary(card) {
    var stats = (card && (card.summaryStats || card.stats || card.connectorStats) || []).map(function (item) {
      return [item.value, item.label].filter(hasValue).join(" ");
    }).filter(hasValue);

    if (stats.length) {
      return stats.join(" | ");
    }

    return [
      card && card.stat ? [card.stat, card.statLabel].filter(hasValue).join(" ") : "",
      card && card.eventName,
      card && card.vibe,
      card && card.persona,
      card && card.subtext
    ].filter(hasValue)[0] || "Generated from teen attendance data.";
  }

  function getTeenCardMetricFields(cardId) {
    return (TEEN_CARD_METRIC_FIELDS[cardId] || []).filter(function (key, index, list) {
      return TEEN_METRIC_FIELD_LABELS[key] && list.indexOf(key) === index;
    });
  }

  function renderTeenMetricEditor(cardId, record) {
    var keys = getTeenCardMetricFields(cardId);

    if (!keys.length) {
      return "";
    }

    return [
      '<details class="builder-inline-metrics" open>',
      "<summary>Correct stats used on this screen</summary>",
      '<div class="builder-metric-grid">',
      keys.map(function (key) {
        var value = hasValue(record && record[key]) ? record[key] : "";

        return [
          '<label class="builder-metric-field">',
          "<span>" + escapeHtml(TEEN_METRIC_FIELD_LABELS[key] || key) + "</span>",
          '<input data-builder-teen-metric-field="' + escapeHtml(key) + '" value="' + escapeHtml(value) + '" placeholder="' + escapeHtml(hasValue(value) ? value : "not set") + '">',
          "<em>Current: " + escapeHtml(hasValue(value) ? metricDisplayValue(record, key) || value : "not set") + "</em>",
          "</label>"
        ].join("");
      }).join(""),
      "</div>",
      "</details>"
    ].join("");
  }

  function renderTeenTextEditor(cardId, record) {
    if (cardId !== "teen-cover") {
      return "";
    }

    return [
      '<details class="builder-inline-metrics" open>',
      "<summary>Correct display text</summary>",
      '<div class="builder-metric-grid">',
      '<label class="builder-metric-field">',
      "<span>Teen display name</span>",
      '<input data-builder-teen-text-field="teen_name" value="' + escapeHtml(record && record.teen_name || "") + '" placeholder="First L.">',
      "<em>Edit for privacy if needed.</em>",
      "</label>",
      "</div>",
      "</details>"
    ].join("");
  }

  function renderTeenCardEditor() {
    var record = getActiveTeenRecord();
    var container = $("[data-builder-card-editor]");
    var cards;

    if (!container) {
      return;
    }

    if (!record) {
      container.innerHTML = '<p class="builder-warning">No teen Wrapped records loaded. Check sample-teen-wrapped-2026.json and reload the builder.</p>';
      return;
    }

    cards = getCardsForRecord(record, { generatedOnly: true });

    if (cards.length && !cards.some(function (card) {
      return cardPreviewKey(card) === state.previewCardId;
    })) {
      state.previewCardId = cardPreviewKey(cards[0]);
    }

    container.innerHTML = cards.map(function (card) {
      var key = cardPreviewKey(card);
      var label = TEEN_CARD_LABELS[key] || card.eyebrow || key;

      return [
        '<article class="builder-card-row builder-card-row--teen" data-builder-preview-card="' + escapeHtml(key) + '" data-builder-teen-card="' + escapeHtml(key) + '">',
        "<header>",
        "<strong>" + escapeHtml(label) + "</strong>",
        '<span class="builder-toggle">Preview</span>',
        "</header>",
        '<div class="builder-card-fields builder-card-fields--readonly">',
        "<label>Headline<input readonly value=\"" + escapeHtml(card.headline || card.displayHeadline || "") + "\"></label>",
        "<label>Eyebrow<input readonly value=\"" + escapeHtml(card.eyebrow || "") + "\"></label>",
        "<label>Generated detail<textarea readonly>" + escapeHtml(teenCardSummary(card)) + "</textarea></label>",
        "</div>",
        renderTeenTextEditor(key, record),
        renderTeenMetricEditor(key, record),
        "</article>"
      ].join("");
    }).join("");

    markPreviewRows();
  }

  function renderCardEditor() {
    if (isTeenMode()) {
      renderTeenCardEditor();
      return;
    }

    var section = getActiveSection();
    var overrides = section.card_overrides || {};
    var record = getBuilderRecord() || {};
    var metricOverrides = section.record_overrides && typeof section.record_overrides === "object" ? section.record_overrides : {};
    var hidden = hiddenCards(section);
    var container = $("[data-builder-card-editor]");
    var generatedCards = cardsById(getCardsForRecord(record, { generatedOnly: true }));
    var cardIds = isNationalMode() ? NATIONAL_CARD_IDS : CARD_IDS;
    var cardLabels = isNationalMode() ? NATIONAL_CARD_LABELS : CARD_LABELS;

    container.innerHTML = cardIds.map(function (cardId) {
      var override = overrides[cardId] || {};
      var isHidden = hidden.indexOf(cardId) !== -1;
      var isProtected = isProtectedCard(cardId);
      var card = generatedCards[cardId] || {};
      var copyField = cardId === "cover" && !isNationalMode() ? "markerText" : "subtext";
      var copyLabel = cardId === "cover" && !isNationalMode() ? "Footer line" : "Subtext";
      var headline = hasValue(override.headline) ? tokenizeMetricText(override.headline, record, cardId) : cardFieldValue(card, "headline");
      var eyebrow = hasValue(override.eyebrow) ? tokenizeMetricText(override.eyebrow, record, cardId) : cardFieldValue(card, "eyebrow");
      var subtext = hasValue(override[copyField]) ? tokenizeMetricText(override[copyField], record, cardId) : cardFieldValue(card, copyField);

      return [
        '<article class="builder-card-row" data-builder-preview-card="' + escapeHtml(cardId) + '"' + (isNationalMode() ? ' data-builder-national-card="' + escapeHtml(cardId) + '"' : "") + '>',
        '<header>',
        '<strong>' + escapeHtml(cardLabels[cardId] || cardId) + "</strong>",
        '<label class="builder-toggle' + (isProtected ? " builder-toggle--locked" : "") + '"><input type="checkbox" data-builder-card-hidden="' + escapeHtml(cardId) + '"' + (isHidden ? " checked" : "") + (isProtected ? ' disabled aria-disabled="true" data-builder-card-protected="true"' : "") + "> " + (isProtected ? "Required" : "Hide") + "</label>",
        "</header>",
        '<div class="builder-card-fields">',
        '<label>Headline<input data-builder-card-field="headline" data-builder-card-id="' + escapeHtml(cardId) + '" value="' + escapeHtml(headline) + '"></label>',
        '<label>Eyebrow<input data-builder-card-field="eyebrow" data-builder-card-id="' + escapeHtml(cardId) + '" value="' + escapeHtml(eyebrow) + '"></label>',
        '<label>' + escapeHtml(copyLabel) + '<textarea data-builder-card-field="' + escapeHtml(copyField) + '" data-builder-card-id="' + escapeHtml(cardId) + '">' + escapeHtml(subtext) + "</textarea></label>",
        "</div>",
        renderInlineMetricEditor(cardId, record, metricOverrides),
        renderTokenHint(cardId),
        "</article>"
      ].join("");
    }).join("");

    markPreviewRows();
  }

  function renderInlineMetricEditor(cardId, record, overrides) {
    var keys = getCardMetricFields(cardId);
    var isActive = keys.some(function (key) {
      return hasValue(overrides[key]);
    });

    if (!keys.length) {
      return "";
    }

    return [
      '<details class="builder-inline-metrics"' + (isActive ? " open" : "") + ">",
      "<summary>Correct stats used on this screen</summary>",
      '<div class="builder-metric-grid">',
      keys.map(function (key) {
        var official = hasValue(record[key]) ? record[key] : "";
        var value = hasValue(overrides[key]) ? overrides[key] : "";

        return [
          '<label class="' + (hasValue(value) ? "builder-metric-field builder-metric-field--active" : "builder-metric-field") + '">',
          '<span>' + escapeHtml(METRIC_FIELD_LABELS[key] || key) + "</span>",
          '<input data-builder-metric-field="' + escapeHtml(key) + '" value="' + escapeHtml(value) + '" placeholder="' + escapeHtml(official) + '">',
          '<em>Official: ' + escapeHtml(hasValue(official) ? official : "not set") + "</em>",
          "</label>"
        ].join("");
      }).join(""),
      "</div>",
      "</details>"
    ].join("");
  }

  function renderTokenHint(cardId) {
    var fields = getCardTokenFields(cardId).filter(function (key) {
      return METRIC_FIELD_LABELS[key];
    });

    if (!fields.length) {
      return "";
    }

    return '<p class="builder-token-hint">Copy can use ' + fields.slice(0, 4).map(function (key) {
      return "<code>{" + escapeHtml(key) + "}</code>";
    }).join(" ") + " so edited text stays tied to corrected stats.</p>";
  }

  function ensureCustomCards(section) {
    section.custom_cards = Array.isArray(section.custom_cards) ? section.custom_cards : [];
    return section.custom_cards;
  }

  function customMediaImageValue(card) {
    return card && (card.image_url || card.imageUrl || card.src) || "";
  }

  function renderCustomCards() {
    var container = $("[data-builder-custom-list]");
    var addButtons = $all('[data-builder-action="add-text"], [data-builder-action="add-metric"], [data-builder-action="add-media"]');
    var section;
    var cards;

    addButtons.forEach(function (button) {
      button.disabled = isTeenMode();
      button.setAttribute("aria-disabled", isTeenMode() ? "true" : "false");
    });

    if (isTeenMode()) {
      container.innerHTML = '<p class="builder-warning builder-warning--ok">Teen Wrapped screens use generated card copy. Use the generated screen stat controls for numeric corrections; custom screens still belong to chapter stories.</p>';
      return;
    }

    section = getActiveSection();
    cards = ensureCustomCards(section);

    if (!cards.length) {
      container.innerHTML = '<p class="builder-warning builder-warning--ok">No custom screens yet. Add one when the local story needs a human touch.</p>';
      return;
    }

    container.innerHTML = cards.map(function (card, index) {
      var type = card.type || "text";

      return [
        '<article class="builder-custom-card" data-builder-preview-card="' + escapeHtml(card.id || "") + '">',
        '<header>',
        '<strong>Custom screen ' + (index + 1) + "</strong>",
        '<button type="button" data-builder-action="delete-custom" data-custom-index="' + index + '">Remove</button>',
        "</header>",
        '<div class="builder-custom-fields">',
        '<label>Type<select data-custom-index="' + index + '" data-custom-field="type">',
        '<option value="text"' + (type === "text" ? " selected" : "") + ">Text</option>",
        '<option value="metric"' + (type === "metric" ? " selected" : "") + ">Metric</option>",
        '<option value="media"' + (type === "media" ? " selected" : "") + ">Media</option>",
        "</select></label>",
        '<label>Placement<select data-custom-index="' + index + '" data-custom-field="placement">' + placementOptions(card.placement) + "</select></label>",
        '<label>Eyebrow<input data-custom-index="' + index + '" data-custom-field="eyebrow" value="' + escapeHtml(card.eyebrow || "") + '"></label>',
        '<label>Headline<input data-custom-index="' + index + '" data-custom-field="headline" value="' + escapeHtml(card.headline || "") + '"></label>',
        '<label>Value<input data-custom-index="' + index + '" data-custom-field="value" value="' + escapeHtml(card.value || "") + '"></label>',
        '<label>Label<input data-custom-index="' + index + '" data-custom-field="label" value="' + escapeHtml(card.label || "") + '"></label>',
        '<label>Image URL<input data-custom-index="' + index + '" data-custom-field="image_url" value="' + escapeHtml(customMediaImageValue(card)) + '"></label>',
        '<label>Copy<textarea data-custom-index="' + index + '" data-custom-field="subtext">' + escapeHtml(card.subtext || "") + "</textarea></label>",
        "</div>",
        "</article>"
      ].join("");
    }).join("");

    markPreviewRows();
  }

  function renderChangeSummary() {
    var container = $("[data-builder-change-summary]");

    if (!container) {
      return;
    }

    if (isTeenMode()) {
      container.innerHTML = '<p class="builder-warning builder-warning--ok">Teen stat edits update the selected record in the teen JSON export and the live preview.</p>';
      return;
    }

    var section = getActiveSection();
    var record = getBuilderRecord() || {};
    var overrides = section.record_overrides && typeof section.record_overrides === "object" ? section.record_overrides : {};
    var keys = Object.keys(overrides).filter(function (key) {
      return hasValue(overrides[key]);
    });

    if (!keys.length) {
      container.innerHTML = '<p class="builder-warning builder-warning--ok">No stat corrections at this scope. Open a generated screen and correct only the stats that need a local adjustment.</p>';
      return;
    }

    container.innerHTML = [
      '<div class="builder-change-list">',
      keys.map(function (key) {
        var official = metricDisplayValue(record, key) || "not set";
        var corrected = metricDisplayValue(overrides, key) || String(overrides[key]);

        return [
          '<article class="builder-change-item">',
          "<span>" + escapeHtml(METRIC_FIELD_LABELS[key] || key) + "</span>",
          "<strong>" + escapeHtml(official) + " -> " + escapeHtml(corrected) + "</strong>",
          '<button type="button" data-builder-action="clear-metric" data-metric-key="' + escapeHtml(key) + '">Clear</button>',
          "</article>"
        ].join("");
      }).join(""),
      "</div>"
    ].join("");
  }

  function placementOptions(selected) {
    var values = [
      ["after_cover", "After cover"],
      ["after_events", "After events"],
      ["after_persona", "After persona"],
      ["before_final", "Before final"],
      ["end", "After final"]
    ];

    return values.map(function (item) {
      return '<option value="' + item[0] + '"' + (item[0] === selected ? " selected" : "") + ">" + item[1] + "</option>";
    }).join("");
  }

  function renderWarnings() {
    if (isTeenMode()) {
      var teenRecord = getActiveTeenRecord();
      var teenWarnings = teenRecord
        ? ["Teen preview is using generated Junior NCSY records. Stat corrections here update the teen JSON export; source-data changes still belong in the derivation dataset."]
        : ["No teen Wrapped records are loaded. Check sample-teen-wrapped-2026.json."];

      $("[data-builder-warnings]").innerHTML = teenWarnings.map(function (warning, index) {
        return '<div class="builder-warning' + (!index && teenRecord ? " builder-warning--ok" : "") + '">' + escapeHtml(warning) + "</div>";
      }).join("");
      return;
    }

    var record = getBuilderRecord();
    var section = getActiveSection();
    var warnings = [];
    var effective = window.JSUWrapped && window.JSUWrapped.resolveStoryConfig ? window.JSUWrapped.resolveStoryConfig(state.config, record, { variant: state.variantSlug }) : section;
    var customCards = section.custom_cards || [];
    var protectedHidden = protectedHiddenCards(section);

    if (protectedHidden.length) {
      warnings.push("Cannot hide required cover or final share screens. The builder will ignore those hidden-card entries on export.");
    }

    if (section.record_overrides && Object.keys(section.record_overrides).length) {
      warnings.push("Metric corrections are active for this " + (state.variantSlug ? variantDisplayName(state.variantSlug, section) + " " : "") + state.scope + ". Generated text and stats will use the corrected values.");
    }

    if (state.variantSlug) {
      warnings.push("You are editing the " + variantDisplayName(state.variantSlug, ensureBaseSection().variants && ensureBaseSection().variants[state.variantSlug]) + " variant for this " + state.scope + ".");
    }

    if (!hasValue(effective.cta_label || effective.ctaLabel)) {
      warnings.push("No CTA label is set at this scope or inherited scopes.");
    } else if (!hasValue(effective.cta_target || effective.ctaTarget || effective.cta_href || effective.ctaHref)) {
      warnings.push("CTA label is set, but no form selector or direct URL is configured.");
    }

    if (!isSafeStaticUrl(effective.cta_href || effective.ctaHref)) {
      warnings.push("Direct CTA URL is unsafe. Use an https://, http://, root-relative, dot-relative, query, or fragment URL.");
    }

    customCards.forEach(function (card, index) {
      var mediaUrls;

      if (String(card.headline || "").length > 68) {
        warnings.push("Custom screen " + (index + 1) + " has a long headline that may wrap tightly on phones.");
      }

      if ((card.type === "metric" || card.type === "media") && !hasValue(card.value) && card.type === "metric") {
        warnings.push("Custom metric screen " + (index + 1) + " needs a value.");
      }

      if (card.type === "media" && !hasValue(customMediaImageValue(card))) {
        warnings.push("Custom media screen " + (index + 1) + " needs an image URL.");
      }

      if (card.type === "media") {
        mediaUrls = [
          card.image_url,
          card.imageUrl,
          card.src
        ].filter(hasValue);

        if (mediaUrls.some(function (value) {
          return !isSafeStaticUrl(value);
        })) {
          warnings.push("Custom media screen " + (index + 1) + " has an unsafe image URL. Use an https://, http://, root-relative, dot-relative, query, or fragment URL.");
        }
      }
    });

    if (!warnings.length) {
      warnings.push("Looks clean for this scope. Still do a phone preview before publishing.");
    }

    $("[data-builder-warnings]").innerHTML = warnings.map(function (warning, index) {
      return '<div class="builder-warning' + (!index && warnings.length === 1 ? " builder-warning--ok" : "") + '">' + escapeHtml(warning) + "</div>";
    }).join("");
  }

  function exportText() {
    return JSON.stringify(isTeenMode() ? state.teenRecords : sanitizedConfigForExport(), null, 2);
  }

  function renderExport() {
    var json = exportText();
    var exportField = $("[data-builder-export]");

    exportField.value = json;
    exportField.textContent = json;
  }

  function buildPreviewUrl(record) {
    var base = window.location.origin + window.location.pathname.replace(/builder\.html$/, "");
    var url = new URL(base || "./", window.location.href);

    url.searchParams.set("classic", "1");

    if (isNationalMode()) {
      url.searchParams.set("scope", "national");
      url.searchParams.delete("chapter");
      url.searchParams.delete("region");
      url.searchParams.delete("program");
      url.searchParams.delete("campaign");
    } else {
      url.searchParams.set("chapter", record.chapter_slug);
      url.searchParams.delete("scope");
    }

    url.searchParams.delete("deploy");
    url.searchParams.delete("retry");
    url.searchParams.delete("qa");

    if (state.variantSlug) {
      url.searchParams.set("variant", state.variantSlug);
    } else {
      url.searchParams.delete("variant");
    }

    return url.href;
  }

  function buildTeenPreviewUrl(record) {
    var base = window.location.origin + window.location.pathname.replace(/builder\.html$/, "");
    var url = new URL(base || "./", window.location.href);

    url.searchParams.set("classic", "1");

    url.searchParams.set("mode", "teen");
    url.searchParams.set("teen", teenRecordSlug(record));
    url.searchParams.delete("chapter");
    url.searchParams.delete("region");
    url.searchParams.delete("scope");
    url.searchParams.delete("program");
    url.searchParams.delete("variant");
    url.searchParams.delete("deploy");
    url.searchParams.delete("retry");
    url.searchParams.delete("qa");

    return url.href;
  }

  function renderPreview() {
    var preview = document.getElementById("jsu-wrapped");
    var record = getBuilderRecord();
    var cards = getCardsForRecord(record);
    var previewIndex = 0;

    if (!preview || !record || !window.JSUWrapped) {
      return;
    }

    cards.some(function (card, index) {
      if (cardPreviewKey(card) === state.previewCardId) {
        previewIndex = index;
        return true;
      }

      return false;
    });

    var previewUrl = isTeenMode() ? buildTeenPreviewUrl(record) : buildPreviewUrl(record);
    var previewLink = $("[data-builder-preview-link]");

    if (isTeenMode()) {
      $("[data-builder-preview-title]").textContent = teenRecordLabel(record) + " Wrapped";

      if (previewLink) {
        previewLink.href = previewUrl;
      }

      window.JSUWrapped.init(preview, {
        mode: "teen",
        teenRecords: state.teenRecords,
        teen: teenRecordSlug(record),
        url: previewUrl,
        assetBase: "./assets/",
        initialIndex: previewIndex,
        autoplay: false,
        analytics: false,
        metadata: false
      });
      return;
    }

    if (isNationalMode()) {
      $("[data-builder-preview-title]").textContent = (record.scope_name || record.national_name || record.organization_name || "National") + " Wrapped";

      if (previewLink) {
        previewLink.href = previewUrl;
      }

      window.JSUWrapped.init(preview, {
        records: state.storyRecords,
        config: state.config,
        scope: "national",
        url: previewUrl,
        assetBase: "./assets/",
        initialIndex: previewIndex,
        autoplay: false,
        analytics: false,
        metadata: false
      });
      return;
    }

    $("[data-builder-preview-title]").textContent = (record.chapter_name || record.chapter_slug) + (state.variantSlug ? " - " + variantDisplayName(state.variantSlug, ensureBaseSection().variants && ensureBaseSection().variants[state.variantSlug]) : "") + " Wrapped";

    if (previewLink) {
      previewLink.href = previewUrl;
    }

    window.JSUWrapped.init(preview, {
      records: state.records,
      config: state.config,
      chapter: record.chapter_slug,
      variant: state.variantSlug,
      url: previewUrl,
      assetBase: "./assets/",
      initialIndex: previewIndex,
      autoplay: false,
      analytics: false,
      metadata: false
    });
  }

  function schedulePreview() {
    window.clearTimeout(state.previewTimer);
    state.previewTimer = window.setTimeout(renderPreview, 120);
  }

  function renderAll() {
    renderSelectors();
    renderBasicFields();
    renderCardEditor();
    renderChangeSummary();
    renderCustomCards();
    renderWarnings();
    renderReviewEmailStatus();
    renderExport();
    schedulePreview();
  }

  function addCustomCard(type) {
    var section = getActiveSection();
    var cards = ensureCustomCards(section);
    var id = "custom-" + Date.now().toString(36);

    cards.push({
      id: id,
      type: type,
      placement: "before_final",
      eyebrow: type === "metric" ? "Custom metric" : type === "media" ? "Custom media" : "Custom note",
      headline: type === "metric" ? "A local stat worth celebrating" : type === "media" ? "A moment from the year" : "A note from the chapter",
      value: type === "metric" ? "100" : "",
      label: type === "metric" ? "moments" : "",
      image_url: "",
      subtext: "Add the local story here."
    });

    state.previewCardId = id;
    renderAll();
  }

  function duplicateActiveVersion() {
    var base = ensureBaseSection();
    var input = $("[data-builder-new-version]");
    var label = input ? input.value : "";
    var slug;
    var source;

    if (!hasValue(label)) {
      setVersionStatus("Add a name for the new version first.", true);
      return;
    }

    slug = slugify(label);

    if (!slug || slug === "default" || slug === "jsu-wrapped") {
      setVersionStatus("Use a more specific version name.", true);
      return;
    }

    base.variants = base.variants && typeof base.variants === "object" && !Array.isArray(base.variants) ? base.variants : {};

    if (base.variants[slug]) {
      state.variantSlug = slug;
      setVersionStatus("That version already exists, so I selected it.", true);
      renderAll();
      return;
    }

    source = state.variantSlug && base.variants[state.variantSlug] ? base.variants[state.variantSlug] : base;
    base.variants[slug] = cloneValue(source);
    base.variants[slug].label = label.trim();
    state.variantSlug = slug;

    if (input) {
      input.value = "";
    }

    setVersionStatus("Created " + label.trim() + " from the current version.", false);
    renderAll();
  }

  function updateTeenMetricField(field, event) {
    var record = getActiveTeenRecord();
    var key = field.getAttribute("data-builder-teen-metric-field");

    if (!record || !key) {
      return;
    }

    if (hasValue(field.value)) {
      record[key] = coerceMetricValue(field.value, record[key]);
    } else {
      delete record[key];
    }

    if (event.type !== "input") {
      renderCardEditor();
    }

    renderChangeSummary();
    renderWarnings();
    renderExport();
    schedulePreview();
  }

  function updateTeenTextField(field, event) {
    var record = getActiveTeenRecord();
    var key = field.getAttribute("data-builder-teen-text-field");

    if (!record || !key) {
      return;
    }

    if (hasValue(field.value)) {
      record[key] = field.value;
    } else {
      delete record[key];
    }

    if (event.type !== "input") {
      renderCardEditor();
    }

    renderChangeSummary();
    renderWarnings();
    renderExport();
    schedulePreview();
  }

  function updateField(event) {
    var field = event.target;
    var section;

    if (field.matches("[data-builder-review-email-input], [data-builder-review-url-input]")) {
      renderReviewEmailStatus();
      setPilotLinkStatus("", false);
      return;
    }

    section = getActiveSection();

    if (field.matches("[data-builder-teen-metric-field]")) {
      updateTeenMetricField(field, event);
      return;
    }

    if (field.matches("[data-builder-teen-text-field]")) {
      updateTeenTextField(field, event);
      return;
    }

    if (field.matches("[data-builder-field]")) {
      var key = field.getAttribute("data-builder-field");

      if (hasValue(field.value)) {
        section[key] = field.value;
      } else {
        delete section[key];
      }

      renderWarnings();
      renderExport();
      schedulePreview();
      return;
    }

    if (field.matches("[data-builder-card-hidden]")) {
      var hiddenCardId = field.getAttribute("data-builder-card-hidden");

      if (isProtectedCard(hiddenCardId)) {
        field.checked = false;
        renderCardEditor();
        renderWarnings();
        renderExport();
        schedulePreview();
        return;
      }

      setHiddenCard(section, hiddenCardId, field.checked);
      renderWarnings();
      renderExport();
      schedulePreview();
      return;
    }

    if (field.matches("[data-builder-card-field]")) {
      var cardId = field.getAttribute("data-builder-card-id");
      var override = ensureCardOverride(section, cardId);
      var overrideKey = field.getAttribute("data-builder-card-field");
      var storedValue = tokenizeMetricText(field.value, getActiveRecord(), cardId);

      if (hasValue(field.value)) {
        override[overrideKey] = storedValue;
        if (overrideKey === "headline") {
          override.displayHeadline = storedValue;
        }

        if (event.type === "focusout") {
          field.value = storedValue;
        }
      } else {
        delete override[overrideKey];
        if (overrideKey === "headline") {
          delete override.displayHeadline;
        }
      }

      renderWarnings();
      renderExport();
      schedulePreview();
      return;
    }

    if (field.matches("[data-builder-metric-field]")) {
      var metricKey = field.getAttribute("data-builder-metric-field");
      var overrides = ensureRecordOverrides(section);
      var record = getActiveRecord() || {};

      if (hasValue(field.value)) {
        overrides[metricKey] = coerceMetricValue(field.value, record[metricKey]);
      } else {
        delete overrides[metricKey];
      }

      if (!Object.keys(overrides).length) {
        delete section.record_overrides;
      }

      if (event.type !== "input") {
        renderCardEditor();
      }

      renderChangeSummary();
      renderWarnings();
      renderExport();
      schedulePreview();
      return;
    }

    if (field.matches("[data-custom-field]")) {
      var cards = ensureCustomCards(section);
      var index = Number(field.getAttribute("data-custom-index"));
      var card = cards[index];
      var customKey = field.getAttribute("data-custom-field");

      if (!card) {
        return;
      }

      if (hasValue(field.value)) {
        card[customKey] = field.value;
      } else {
        delete card[customKey];
      }

      if (customKey === "image_url") {
        delete card.imageUrl;
        delete card.src;
      }

      if (customKey === "headline") {
        card.displayHeadline = field.value;
      }

      renderWarnings();
      renderExport();
      schedulePreview();
    }
  }

  function bindEvents() {
    document.addEventListener("input", updateField);
    document.addEventListener("focusout", updateField);
    document.addEventListener("change", function (event) {
      var target = event.target;

      if (target.matches("[data-builder-experience]")) {
        state.experienceMode = target.value === "teen" ? "teen" : target.value === "national" ? "national" : "chapter";
        state.previewCardId = isTeenMode() ? "teen-cover" : "cover";
        state.scope = isNationalMode() ? "national" : state.scope === "national" ? "chapter" : state.scope;
        if (!state.teenSlug && state.teenRecords[0]) {
          state.teenSlug = teenRecordSlug(state.teenRecords[0]);
        }
        if (isTeenMode()) {
          syncFiltersToTeenRecord(getActiveTeenRecord());
        } else if (isNationalMode()) {
          state.regionSlug = "";
          state.chapterSlug = "";
        }
        state.variantSlug = "";
        renderAll();
        return;
      }

      if (target.matches("[data-builder-teen]")) {
        state.teenSlug = target.value;
        syncFiltersToTeenRecord(getActiveTeenRecord());
        state.previewCardId = "teen-cover";
        renderAll();
        return;
      }

      if (target.matches("[data-builder-region]")) {
        state.regionSlug = target.value;
        var region = getActiveRegion();
        var chapterRecords = getChapterOptionsForRegion(region);
        state.chapterSlug = chapterRecords[0] ? chapterRecords[0].chapter_slug : "";
        if (isTeenMode()) {
          state.teenSlug = "";
        }
        state.variantSlug = "";
        renderAll();
        return;
      }

      if (target.matches("[data-builder-chapter]")) {
        state.chapterSlug = target.value;
        if (isTeenMode()) {
          state.teenSlug = "";
        }
        state.variantSlug = "";
        renderAll();
        return;
      }

      if (target.matches("[data-builder-scope]")) {
        state.scope = target.value;
        if (state.scope === "national") {
          state.experienceMode = "national";
          state.previewCardId = "cover";
        }
        state.variantSlug = "";
        renderAll();
        return;
      }

      if (target.matches("[data-builder-variant]")) {
        state.variantSlug = target.value;
        renderAll();
        return;
      }

      updateField(event);
    });

    document.addEventListener("focusin", function (event) {
      var previewRow = event.target && event.target.closest && event.target.closest("[data-builder-preview-card]");

      if (previewRow) {
        setPreviewCard(previewRow.getAttribute("data-builder-preview-card"));
      }
    });

    document.addEventListener("click", function (event) {
      var action = event.target && event.target.getAttribute("data-builder-action");
      var previewRow = event.target && event.target.closest && event.target.closest("[data-builder-preview-card]");

      if (previewRow) {
        setPreviewCard(previewRow.getAttribute("data-builder-preview-card"));
      }

      if (!action) {
        return;
      }

      if (action === "add-text") {
        addCustomCard("text");
      } else if (action === "add-metric") {
        addCustomCard("metric");
      } else if (action === "add-media") {
        addCustomCard("media");
      } else if (action === "delete-custom") {
        var section = getActiveSection();
        var cards = ensureCustomCards(section);
        cards.splice(Number(event.target.getAttribute("data-custom-index")), 1);
        renderAll();
      } else if (action === "duplicate-version") {
        duplicateActiveVersion();
      } else if (action === "clear-metric") {
        var metricKey = event.target.getAttribute("data-metric-key");
        var recordOverrides = ensureRecordOverrides(getActiveSection());

        delete recordOverrides[metricKey];

        if (!Object.keys(recordOverrides).length) {
          delete getActiveSection().record_overrides;
        }

        renderAll();
      } else if (action === "refresh-preview") {
        renderPreview();
      } else if (action === "download-submission") {
        downloadSubmission();
      } else if (action === "copy-submission") {
        copySubmission();
      } else if (action === "email-submission") {
        emailSubmission();
      } else if (action === "form-submission") {
        formSubmission();
      } else if (action === "copy-pilot-link") {
        copyPilotBuilderLink();
      } else if (action === "copy-export") {
        copyTextToClipboard(exportText()).catch(function () {});
      }
    });
  }

  async function init() {
    var root = $("#wrapped-builder");

    try {
      var rawRecords = await fetchJson(DATA_URL);
      var rawTeenRecords = await fetchJson(TEEN_DATA_URL);

      state.storyRecords = Array.isArray(rawRecords) ? rawRecords.filter(function (record) {
        return record && typeof record === "object" && !Array.isArray(record);
      }) : [];
      state.records = rawRecords.filter(isChapterRecord);
      state.nationalRecords = state.storyRecords.filter(isNationalRecord);
      state.teenRecords = Array.isArray(rawTeenRecords) ? rawTeenRecords.filter(isTeenRecord) : [];
      state.config = ensureConfigShape(await fetchJson(CONFIG_URL));
      bindEvents();
      populateReviewSetupFields();
      applyInitialSelectionFromUrl();
      renderAll();
    } catch (error) {
      root.innerHTML = '<div class="builder-error">Could not load the builder data. Serve this folder from a local web server, then open <strong>builder.html</strong>. Browser file URLs usually block JSON fetches.</div>';
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }

  window.JSUWrappedBuilderTools = {
    buildPilotBuilderUrlFromContext: buildPilotBuilderUrlFromContext
  };
})();
