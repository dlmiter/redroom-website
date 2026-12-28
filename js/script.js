const openingHoursList = document.getElementById("opening-hours-list");
const karaokeSchedule = document.getElementById("karaoke-schedule");
const languageToggle = document.getElementById("language-toggle");

let currentLanguage =
    localStorage.getItem("redroom-language") || "sv";

const dayNames = {
    sv: [
        "SÖNDAG",
        "MÅNDAG",
        "TISDAG",
        "ONSDAG",
        "TORSDAG",
        "FREDAG",
        "LÖRDAG"
    ],

    en: [
        "SUNDAY",
        "MONDAY",
        "TUESDAY",
        "WEDNESDAY",
        "THURSDAY",
        "FRIDAY",
        "SATURDAY"
    ]
};

const dayIndexes = {
    söndag: 0,
    måndag: 1,
    tisdag: 2,
    onsdag: 3,
    torsdag: 4,
    fredag: 5,
    lördag: 6
};

const closingHours = {
    0: 2,
    1: 2,
    2: 2,
    3: 2,
    4: 2,
    5: 3,
    6: 3
};

const karaokeStartHours = {
    3: 21,
    4: 21,
    5: 22,
    6: 22
};

function getStockholmTime() {
    const now = new Date();

    const weekday = new Intl.DateTimeFormat("sv-SE", {
        weekday: "long",
        timeZone: "Europe/Stockholm"
    })
        .format(now)
        .toLowerCase();

    const timeParts = new Intl.DateTimeFormat("sv-SE", {
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
        timeZone: "Europe/Stockholm"
    }).formatToParts(now);

    const hour = Number(
        timeParts.find((part) => part.type === "hour").value
    );

    const minute = Number(
        timeParts.find((part) => part.type === "minute").value
    );

    return {
        dayIndex: dayIndexes[weekday],
        hour,
        minute
    };
}

function renderOpeningHours() {
    if (!openingHoursList) {
        return;
    }

    const { dayIndex, hour, minute } = getStockholmTime();

    const minutesNow = (hour * 60) + minute;
    const previousDayIndex = (dayIndex + 6) % 7;

    const opensAt = 19 * 60;
    const previousDayClosesAt =
        closingHours[previousDayIndex] * 60;

    const isOpen =
        minutesNow >= opensAt ||
        minutesNow < previousDayClosesAt;

    const statusText =
        currentLanguage === "sv"
            ? (isOpen ? "ÖPPET" : "ÖPPNAR")
            : (isOpen ? "OPEN" : "OPENS");

    const currentDay =
        dayNames[currentLanguage][dayIndex];

    const currentClosingHour =
        closingHours[dayIndex];

    const currentTime =
        currentLanguage === "sv"
            ? `19 – ${currentClosingHour}`
            : `7 PM – ${currentClosingHour} AM`;

    const firstSummary =
        currentLanguage === "sv"
            ? "SÖNDAG – TORSDAG"
            : "SUNDAY – THURSDAY";

    const secondSummary =
        currentLanguage === "sv"
            ? "FREDAG – LÖRDAG"
            : "FRIDAY – SATURDAY";

    const firstSummaryTime =
        currentLanguage === "sv"
            ? "19 – 2"
            : "7 PM – 2 AM";

    const secondSummaryTime =
        currentLanguage === "sv"
            ? "19 – 3"
            : "7 PM – 3 AM";

    openingHoursList.innerHTML = `
        <div class="hours-row is-today">
            <div class="hours-current-day">
                <span class="hours-open ${isOpen ? "is-open" : "is-opening"}">${statusText}</span>
                <span class="hours-day">${currentDay}</span>
        </div>

            <span class="hours-time">${currentTime}</span>
        </div>

        <div class="hours-row hours-summary-row">
            <span class="hours-day">${firstSummary}</span>
            <span class="hours-time">${firstSummaryTime}</span>
        </div>

        <div class="hours-row hours-summary-row">
            <span class="hours-day">${secondSummary}</span>
            <span class="hours-time">${secondSummaryTime}</span>
        </div>
    `;
}

function getNextKaraokeDay(dayIndex) {
    for (let offset = 0; offset < 7; offset += 1) {
        const candidateDay = (dayIndex + offset) % 7;

        if (karaokeStartHours[candidateDay] !== undefined) {
            return candidateDay;
        }
    }

    return 3;
}

function renderKaraokeSchedule() {
    if (!karaokeSchedule) {
        return;
    }

    const { dayIndex, hour, minute } = getStockholmTime();

    const minutesNow = (hour * 60) + minute;
    const previousDayIndex = (dayIndex + 6) % 7;

    const previousDayHadKaraoke =
        karaokeStartHours[previousDayIndex] !== undefined;

    const previousKaraokeStillLive =
        previousDayHadKaraoke &&
        minutesNow < (closingHours[previousDayIndex] * 60);

    const todayHasKaraoke =
        karaokeStartHours[dayIndex] !== undefined;

    let displayedDayIndex;
    let isLive = false;

    if (previousKaraokeStillLive) {
        displayedDayIndex = previousDayIndex;
        isLive = true;
    } else if (todayHasKaraoke) {
        displayedDayIndex = dayIndex;

        const startsAt =
            karaokeStartHours[dayIndex] * 60;

        isLive = minutesNow >= startsAt;
    } else {
        displayedDayIndex =
            getNextKaraokeDay(dayIndex);
    }

    const statusText =
        currentLanguage === "sv"
            ? (isLive ? "IGÅNG" : "BÖRJAR")
            : (isLive ? "RUNNING" : "STARTS");

    const displayedDay =
        dayNames[currentLanguage][displayedDayIndex];

    const displayedStartHour =
        karaokeStartHours[displayedDayIndex];

    const displayedStart =
        currentLanguage === "sv"
            ? displayedStartHour
            : displayedStartHour === 21
                ? "9 PM"
                : "10 PM";

    const firstSummary =
        currentLanguage === "sv"
            ? "ONSDAG – TORSDAG"
            : "WEDNESDAY – THURSDAY";

    const secondSummary =
        currentLanguage === "sv"
            ? "FREDAG – LÖRDAG"
            : "FRIDAY – SATURDAY";

    const firstSummaryTime =
        currentLanguage === "sv"
            ? "21"
            : "9 PM";

    const secondSummaryTime =
        currentLanguage === "sv"
            ? "22"
            : "10 PM";

    karaokeSchedule.innerHTML = `
        <div class="karaoke-row is-current">
            <div class="karaoke-current-day">
                <span class="karaoke-status ${isLive ? "is-live" : "is-starting"}">${statusText}</span>
                <span class="karaoke-day">${displayedDay}</span>
        </div>

            <span class="karaoke-time">${displayedStart}</span>
        </div>

        <div class="karaoke-row karaoke-summary-row">
            <span class="karaoke-day">${firstSummary}</span>
            <span class="karaoke-time">${firstSummaryTime}</span>
        </div>

        <div class="karaoke-row karaoke-summary-row">
            <span class="karaoke-day">${secondSummary}</span>
            <span class="karaoke-time">${secondSummaryTime}</span>
        </div>
    `;
}

function renderStaticLanguage() {
    const karaokeNavLink =
        document.getElementById("nav-karaoke-link");

    const karaokeOpenMicText =
        document.getElementById("karaoke-open-mic-text");

    const bookingNavLink =
        document.getElementById("nav-booking-link");

    const openingTitle =
        document.getElementById("opening-hours-title");

    const instagramTitle =
        document.getElementById("reel-title");

    const galleryTitle =
        document.getElementById("gallery-title");

    const homeBookingTitle =
        document.getElementById("home-booking-title");

    const homeBookingIntro =
        document.getElementById("home-booking-intro");

    const homeBookingVenueTitle =
        document.getElementById("home-booking-venue-title");

    const homeBookingVenueText =
        document.getElementById("home-booking-venue-text");

    const homeBookingKaraokeTitle =
        document.getElementById("home-booking-karaoke-title");

    const homeBookingKaraokeText =
        document.getElementById("home-booking-karaoke-text");

    const homeBookingLink =
        document.getElementById("home-booking-link");

    const footerContactTitle =
        document.getElementById("footer-contact-title");

    const footerGroupBookingLink =
        document.getElementById("footer-group-booking-link");

    const footerFaqLink =
        document.getElementById("footer-faq-link");

    const footerFollowTitle =
        document.getElementById("footer-follow-title");
    
    const privacyLink =
        document.querySelector(".footer-bottom a");

    if (currentLanguage === "sv") {
        document.documentElement.lang = "sv";

        if (karaokeNavLink) {
            karaokeNavLink.textContent = "KARAOKE";
        }

        if (karaokeOpenMicText) {
            karaokeOpenMicText.textContent =
                "OPEN MIC — INGEN BOKNING KRÄVS";
        }

        if (bookingNavLink) {
            bookingNavLink.textContent = "BOKA";
        }

        if (openingTitle) {
            openingTitle.textContent = "ÖPPETTIDER BAR";
        }

        if (instagramTitle) {
            instagramTitle.textContent = "FÖLJ TALANGERNA";
        }

        if (galleryTitle) {
            galleryTitle.textContent = "GALLERI";
        }

        if (homeBookingTitle) {
            homeBookingTitle.innerHTML = 'BOKA <span class="redroom-brand">Red room</span>';
        }

        if (homeBookingIntro) {
            homeBookingIntro.textContent = "För grupper, fester och privata kvällar.";
        }

        if (homeBookingVenueTitle) {
            homeBookingVenueTitle.textContent = "FÖRETAGSEVENT & PRIVATBOKNING";
        }

        if (homeBookingVenueText) {
            homeBookingVenueText.textContent = "För företag, fester och större sällskap.";
        }

        if (homeBookingKaraokeTitle) {
            homeBookingKaraokeTitle.textContent = "PRIVAT KARAOKE";
        }

        if (homeBookingKaraokeText) {
            homeBookingKaraokeText.textContent = "För grupper på 10+ personer söndag–onsdag.";
        }

        if (homeBookingLink) {
            homeBookingLink.textContent = "LÄS MER & BOKA";
        }

        if (footerContactTitle) {
            footerContactTitle.textContent = "KONTAKT";
        }

        if (footerGroupBookingLink) {
            footerGroupBookingLink.textContent = "FÖRETAGSEVENT & PRIVATBOKNING";
        }

        if (footerFaqLink) {
            footerFaqLink.textContent = "VANLIGA FRÅGOR";
        }
        
        if (footerFollowTitle) {
            footerFollowTitle.textContent = "FÖLJ OSS";
        }

        if (privacyLink) {
            privacyLink.textContent = "Integritetspolicy";
        }

        if (languageToggle) {
            languageToggle.textContent = "🇬🇧";
            languageToggle.setAttribute(
                "aria-label",
                "Switch to English"
            );
        }
    } else {
        document.documentElement.lang = "en";

        if (karaokeNavLink) {
            karaokeNavLink.textContent = "KARAOKE";
        }

        if (karaokeOpenMicText) {
            karaokeOpenMicText.textContent =
                "OPEN MIC — NO BOOKING REQUIRED";
        }

        if (bookingNavLink) {
            bookingNavLink.textContent = "BOOK";
        }

        if (openingTitle) {
            openingTitle.textContent = "BAR HOURS";
        }

        if (instagramTitle) {
            instagramTitle.textContent = "FOLLOW THE TALENT";
        }

        if (galleryTitle) {
            galleryTitle.textContent = "GALLERY";
        }

        if (homeBookingTitle) {
            homeBookingTitle.innerHTML = 'BOOK <span class="redroom-brand">Red room</span>';
        }

        if (homeBookingIntro) {
            homeBookingIntro.textContent = "For groups, parties and private events.";
        }

        if (homeBookingVenueTitle) {
            homeBookingVenueTitle.textContent = "CORPORATE EVENTS & PRIVATE BOOKINGS";
        }

        if (homeBookingVenueText) {
            homeBookingVenueText.textContent = "For companies, parties and larger groups.";
        }

        if (homeBookingKaraokeTitle) {
            homeBookingKaraokeTitle.textContent = "PRIVATE KARAOKE";
        }

        if (homeBookingKaraokeText) {
            homeBookingKaraokeText.textContent = "For groups of 10+ Sunday–Wednesday.";
        }

        if (homeBookingLink) {
            homeBookingLink.textContent = "LEARN MORE & BOOK";
        }

        if (footerContactTitle) {
            footerContactTitle.textContent = "CONTACT";
        }

        if (footerGroupBookingLink) {
            footerGroupBookingLink.textContent = "CORPORATE EVENTS & PRIVATE BOOKINGS";
        }

        if (footerFaqLink) {
            footerFaqLink.textContent = "FAQ";
        }

        if (footerFollowTitle) {
            footerFollowTitle.textContent = "FOLLOW US";
        }

        if (privacyLink) {
            privacyLink.textContent = "Privacy policy";
        }

        if (languageToggle) {
            languageToggle.textContent = "🇸🇪";
            languageToggle.setAttribute(
                "aria-label",
                "Byt till svenska"
            );
        }
    }
}

function renderEverything() {
    renderStaticLanguage();

    document
        .querySelectorAll("[data-sv-src][data-en-src]")
        .forEach((image) => {
            image.src =
                currentLanguage === "sv"
                    ? image.dataset.svSrc
                    : image.dataset.enSrc;
        });

    renderOpeningHours();
    renderKaraokeSchedule();
}

if (languageToggle) {
    languageToggle.addEventListener("click", () => {
        currentLanguage =
            currentLanguage === "sv"
                ? "en"
                : "sv";

        localStorage.setItem(
            "redroom-language",
            currentLanguage
        );

        renderEverything();
    });
}

renderEverything();

window.setInterval(() => {
    renderOpeningHours();
    renderKaraokeSchedule();
}, 60000);

const galleryStrip = document.querySelector(".gallery-strip");
const galleryImages = document.querySelectorAll(".gallery-strip img");

if (galleryStrip && galleryImages.length > 0) {
    let galleryPaused = false;
    let animationFrame;
    let animating = false;

    const interval = 2500;
    const duration = 2000;

    function easeInOut(t) {
        return t < 0.5
            ? 4 * t * t * t
            : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }

    function animateScroll(target, speed = duration) {
        cancelAnimationFrame(animationFrame);

        const start = galleryStrip.scrollLeft;
        const distance = target - start;
        const startTime = performance.now();

        animating = true;

        function step(now) {
            const progress = Math.min((now - startTime) / speed, 1);

            galleryStrip.scrollLeft =
                start + distance * easeInOut(progress);

            if (progress < 1) {
                animationFrame = requestAnimationFrame(step);
            } else {
                animating = false;
            }
        }

        animationFrame = requestAnimationFrame(step);
    }

    // Seamless looping
    galleryImages.forEach(image => {
        const clone = image.cloneNode(true);
        clone.setAttribute("aria-hidden", "true");
        galleryStrip.appendChild(clone);
    });

    setInterval(() => {
        if (galleryPaused || animating || manualScrolling) return;

        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        const imageWidth = galleryImages[0].getBoundingClientRect().width;
        const loopWidth = galleryStrip.children[galleryImages.length].offsetLeft
            - galleryImages[0].offsetLeft;

        if (galleryStrip.scrollLeft >= loopWidth - 1) {
            galleryStrip.scrollLeft -= loopWidth;
        }

        animateScroll(galleryStrip.scrollLeft + imageWidth);

    }, interval);

    galleryStrip.addEventListener("mouseenter", () => {
        galleryPaused = true;
    });

    galleryStrip.addEventListener("mouseleave", () => {
        galleryPaused = false;
    });

    let snapTimer;
    let pointerHeld = false;
    let manualScrolling = false;

    function scheduleSnap() {
        clearTimeout(snapTimer);

        snapTimer = setTimeout(() => {
            if (pointerHeld || animating) return;

            const position = galleryStrip.scrollLeft;
            const first = galleryStrip.firstElementChild.offsetLeft;
            const max = galleryStrip.scrollWidth - galleryStrip.clientWidth;

            const positions = Array.from(galleryStrip.children)
                .map(image => Math.min(max, image.offsetLeft - first));

            const target = positions.reduce((closest, next) =>
                Math.abs(next - position) < Math.abs(closest - position)
                    ? next : closest
            );

            manualScrolling = false;
            animateScroll(target, 450);
        }, 150);
    }

    galleryStrip.addEventListener("pointerdown", () => {
        pointerHeld = true;
        manualScrolling = true;
        clearTimeout(snapTimer);
        cancelAnimationFrame(animationFrame);
        animating = false;
    });

    function releaseGallery() {
        if (!pointerHeld) return;

        pointerHeld = false;
        scheduleSnap();
    }

    window.addEventListener("pointerup", releaseGallery);
    window.addEventListener("pointercancel", releaseGallery);

    galleryStrip.addEventListener("scroll", () => {
        if (animating) return;

        manualScrolling = true;
        scheduleSnap();
    }, { passive: true });

    galleryStrip.addEventListener("click", event => {
        const image = event.target.closest("img");
        if (image) openGalleryImage(image);
    });

    galleryImages.forEach(image => {
        image.setAttribute("tabindex", "0");
        image.setAttribute("role", "button");

        image.addEventListener("keydown", event => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                openGalleryImage(image);
            }
        });
    });

    function openGalleryImage(image) {
        galleryPaused = true;

        const photos = Array.from(galleryImages);
        let index = photos.findIndex(photo => photo.src === image.src);
        if (index < 0) index = 0;

        const lightbox = document.createElement("div");
        lightbox.className = "gallery-lightbox";

        const enlargedImage = document.createElement("img");

        const closeButton = document.createElement("button");
        closeButton.className = "gallery-lightbox-close";
        closeButton.type = "button";
        closeButton.setAttribute("aria-label", "Stäng bild");
        closeButton.textContent = "×";

        const prevButton = document.createElement("button");
        prevButton.className = "gallery-lightbox-prev";
        prevButton.textContent = "‹";
        prevButton.setAttribute("aria-label", "Previous photo");

        const nextButton = document.createElement("button");
        nextButton.className = "gallery-lightbox-next";
        nextButton.textContent = "›";
        nextButton.setAttribute("aria-label", "Next photo");

        const counter = document.createElement("div");
        counter.className = "gallery-lightbox-counter";

        function showPhoto(direction = 0) {
            index = (index + direction + photos.length) % photos.length;

            enlargedImage.src = photos[index].src;
            enlargedImage.alt = photos[index].alt;
            counter.textContent = `${index + 1} / ${photos.length}`;

            enlargedImage.animate(
                [{ opacity: 0.3 }, { opacity: 1 }],
                { duration: 250, easing: "ease-in-out" }
            );
        }

        lightbox.append(
            enlargedImage,
            closeButton,
            prevButton,
            nextButton,
            counter
        );

        document.body.appendChild(lightbox);
        document.body.classList.add("gallery-lightbox-open");

        showPhoto();

        function closeLightbox() {
            lightbox.remove();
            document.body.classList.remove("gallery-lightbox-open");
            galleryPaused = false;
            document.removeEventListener("keydown", handleKeys);
        }

        function handleKeys(event) {
            if (event.key === "Escape") closeLightbox();
            if (event.key === "ArrowLeft") showPhoto(-1);
            if (event.key === "ArrowRight") showPhoto(1);
        }

        prevButton.addEventListener("click", () => showPhoto(-1));
        nextButton.addEventListener("click", () => showPhoto(1));
        closeButton.addEventListener("click", closeLightbox);

        lightbox.addEventListener("click", event => {
            if (event.target === lightbox) closeLightbox();
        });

        let touchStartX = 0;
        let touchStartY = 0;

        enlargedImage.addEventListener("touchstart", event => {
            touchStartX = event.changedTouches[0].clientX;
            touchStartY = event.changedTouches[0].clientY;
        }, { passive: true });

        enlargedImage.addEventListener("touchend", event => {
            const dx = event.changedTouches[0].clientX - touchStartX;
            const dy = event.changedTouches[0].clientY - touchStartY;

            if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
                showPhoto(dx < 0 ? 1 : -1);
            }
        }, { passive: true });

        document.addEventListener("keydown", handleKeys);
    }
}

/* ---------- Sliding navbar ---------- */

const navbar = document.querySelector(".navbar");

if (navbar) {
    let lastScrollY = Math.max(window.scrollY, 0);

    window.addEventListener(
        "scroll",
        () => {
            const currentScrollY = Math.max(window.scrollY, 0);

            if (currentScrollY <= navbar.offsetHeight) {
                navbar.classList.remove("navbar-hidden");
            } else if (currentScrollY > lastScrollY + 30) {
                navbar.classList.add("navbar-hidden");
            } else if (currentScrollY < lastScrollY - 30) {
                navbar.classList.remove("navbar-hidden");
            }

            lastScrollY = currentScrollY;
        },
        { passive: true }
    );
}

/* ---------- Responsive booking navigation ---------- */

(() => {
    const bookingLink = document.getElementById("nav-booking-link");
    const gallery = document.querySelector(".gallery-strip");
    const map = document.querySelector(".map-section");
    const bookingHash = "#home-booking-title";

    if (!bookingLink || !gallery || !map) return;

    function scrollToBooking(behavior = "smooth") {
        const mobile = window.matchMedia("(max-width: 750px)").matches;

        const position = mobile
            ? gallery.getBoundingClientRect().top + window.scrollY
            : map.getBoundingClientRect().top + window.scrollY - window.innerHeight;

        window.scrollTo({
            top: Math.max(0, position),
            behavior: behavior
        });
    }

    bookingLink.addEventListener("click", (event) => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;

        event.preventDefault();

        if (window.location.hash !== bookingHash) {
            history.pushState(null, "", bookingHash);
        }

        scrollToBooking();
    });

    window.addEventListener("load", () => {
        if (window.location.hash === bookingHash) {
            scrollToBooking("instant");
        }
    });

    window.addEventListener("hashchange", () => {
        if (window.location.hash === bookingHash) {
            scrollToBooking();
        }
    });
})();

/* ---------- Festive opening hours ---------- */

(() => {
    const holidays = [
        { date: "2026-12-26", sv: "ANNANDAG JUL", en: "BOXING DAY", close: 3 },
        { date: "2026-12-31", sv: "NYÅRSAFTON", en: "NEW YEAR'S EVE", close: 2 },
        { date: "2027-01-01", sv: "NYÅRSDAGEN", en: "NEW YEAR'S DAY", close: 3 }
    ];

    function renderFestiveHours() {
        const schedule = document.getElementById("festive-schedule");
        if (!schedule) return;

        const en = localStorage.getItem("redroom-language") === "en";
        const lang = en ? "en" : "sv";

        document.getElementById("festive-title").textContent =
            en ? "SPECIAL HOURS" : "AVVIKANDE ÖPPETTIDER";

        document.getElementById("festive-subtitle").textContent =
            en ? "BAR & OPEN MIC — NO BOOKING REQUIRED"
               : "BAR & OPEN MIC — INGEN BOKNING KRÄVS";

        const now = new Date();

        const current = holidays.find(day => {
            const closing = new Date(`${day.date}T21:00:00+01:00`);
            closing.setTime(closing.getTime() + (day.close + 3) * 3600000);
            return now < closing;
        });

        const isOpen = current &&
            now >= new Date(`${current.date}T21:00:00+01:00`);

        let html = "";

        if (current) {
            html += `
                <div class="karaoke-row is-current">
                    <span class="karaoke-day">
                        <span class="karaoke-status ${isOpen ? "is-live" : "is-starting"}"
                              style="color: ${isOpen ? "#20D34A" : "#C1121F"}">
                            ${isOpen ? (en ? "OPEN" : "ÖPPET") : (en ? "OPENS" : "ÖPPNAR")}
                        </span>
                        ${current[lang]}
                    </span>
                    <span class="karaoke-time">21–${current.close}</span>
                </div>
            `;
        }

        holidays.forEach(day => {
            if (day === current) return;

            html += `
                <div class="karaoke-row karaoke-summary-row">
                    <span class="karaoke-day">${day[lang]}</span>
                    <span class="karaoke-time">21–${day.close}</span>
                </div>
            `;
        });

        schedule.innerHTML = html;
    }

    renderFestiveHours();

    setInterval(renderFestiveHours, 30000);

    document.getElementById("language-toggle")
        ?.addEventListener("click", () => {
            setTimeout(renderFestiveHours, 0);
        });
})();

/* ---------- Adaptive desktop decoration count ---------- */

(() => {
    const desktop = window.matchMedia(
        "(min-width: 1200px) and (hover: hover) and (pointer: fine)"
    );

    const sections = document.querySelectorAll(
        "#festive-hours, #karaoke, #oppettider, .home-booking-section"
    );

    const originals = new Map();

    sections.forEach(section => {
        section.querySelectorAll(".mic-decoration").forEach(grid => {
            originals.set(grid, Array.from(grid.children));
        });
    });

    function updateDecorations() {
        sections.forEach(section => {
            const karaoke = section.id === "karaoke";
            const rowHeight = karaoke ? 40 : 30;
            const gap = karaoke ? 10 : 8;

            const rows = Math.max(
                1,
                Math.floor(
                    (section.clientHeight - 30 + gap) /
                    (rowHeight + gap)
                ) - 1
            );

            section.querySelectorAll(".mic-decoration").forEach(grid => {
                const mobile = window.matchMedia("(max-width: 750px)").matches;

                if (!desktop.matches && !mobile) {
                    grid.replaceChildren(...originals.get(grid));
                    return;
                }

                const count = mobile
                    ? Math.max(0, Math.floor((section.clientHeight - 20 + 8) / 26) - 1)
                    : rows * 2;

                if (grid.children.length === count) return;

                while (grid.children.length > count) {
                    grid.lastElementChild.remove();
                }

                while (grid.children.length < count) {
                    const icon = document.createElement("span");

                    icon.style.setProperty(
                        "--delay",
                        `-${(Math.random() * 2.66).toFixed(2)}s`
                    );

                    grid.appendChild(icon);
                }
            });
        });
    }

    const observer = new ResizeObserver(updateDecorations);

    sections.forEach(section => observer.observe(section));

    desktop.addEventListener("change", updateDecorations);

    updateDecorations();
})();
