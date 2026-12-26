const JAVA_IP = "bluespace.azelhost.in";
const BEDROCK_IP = "play.azelhost.in:45631";
const STATUS_API = `https://api.mcstatus.io/v2/status/java/${JAVA_IP}`;

const OFFICIALS = [
    {
        name: "PrismGlow",
        ign: "Papaya",
        skin: "images/skin/PrismGlow.png",
        roles: ["Owner"]
    },
    {
        name: "Thorium",
        ign: "Thor_Advait",
        skin: "images/skin/Thor_Advait.png",
        roles: ["Owner"]
    },
    {
        name: "ATRA",
        ign: "ATRAPomegranate",
        skin: "images/skin/ATRAPomegranate.png",
        roles: ["Owner", "Web Developer"]
    },
    {
        name: "D22",
        ign: "TurningDoom",
        skin: "images/skin/TurningDoom.png",
        roles: ["Owner"]
    },
    {
        name: "cece",
        ign: "cececeh",
        skin: "images/skin/cececeh.png",
        roles: ["Moderator"]
    },
    {
        name: "Wanzy",
        ign: "Wanzy_",
        skin: "images/skin/Wanzy_.png",
        roles: ["Moderator"]
    },
    {
        name: "BitSapphire",
        ign: "BitSapphire30",
        skin: "images/skin/BitSapphire.png",
        roles: ["Moderator"]
    },
    {
        name: "SidistiC",
        ign: "SidistiC07",
        skin: "images/skin/SidistiC07.png",
        roles: ["Moderator"]
    }
];

function copyText(text, message) {
    if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(() => showToast(message));
        return;
    }

    const input = document.createElement("textarea");
    input.value = text;
    input.setAttribute("readonly", "");
    input.style.position = "absolute";
    input.style.left = "-9999px";
    document.body.appendChild(input);
    input.select();
    document.execCommand("copy");
    document.body.removeChild(input);
    showToast(message);
}

function copyJavaIP() {
    copyText(JAVA_IP, "Java IP copied!");
}

function copyBedrockIP() {
    copyText(BEDROCK_IP, "Bedrock IP copied!");
}

function showToast(message) {
    const toast = document.getElementById("toast");

    if (!toast) {
        return;
    }

    toast.textContent = message;
    toast.classList.add("show");

    window.clearTimeout(showToast.timeout);
    showToast.timeout = window.setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}

async function loadServer() {
    const status = document.getElementById("status");
    const players = document.getElementById("players");
    const version = document.getElementById("version");
    const ping = document.getElementById("ping");

    if (!status && !players) {
        return;
    }

    try {
        const response = await fetch(STATUS_API);

        if (!response.ok) {
            throw new Error("Status request failed");
        }

        const data = await response.json();

        if (data.online) {
            if (status) status.textContent = "🟢 Online";
            if (players) players.textContent = `${data.players?.online ?? 0} / ${data.players?.max ?? "?"}`;
            if (version) version.textContent = data.version?.name_clean || data.version?.name_raw || "Available";
            if (ping) ping.textContent = "Available";
        } else {
            if (status) status.textContent = "🔴 Offline";
            if (players) players.textContent = "-";
            if (version) version.textContent = "-";
            if (ping) ping.textContent = "-";
        }
    } catch (error) {
        if (status) status.textContent = "Status unavailable";
        if (players) players.textContent = "-";
        if (version) version.textContent = "-";
        if (ping) ping.textContent = "-";
        console.error(error);
    }
}

async function loadTopPlayers() {
    const roles = ["builder", "pvp", "explorer", "economy"];

    try {
        const res = await fetch("top-players.json?t=" + Date.now());
        if (!res.ok) return;
        const data = await res.json();

        const leaderboards = data.leaderboards || {};

        roles.forEach((role) => {
            // المركز الأول (البطاقة الرئيسية)
            const entry = data[role];
            if (entry) {
                const name = typeof entry === "string" ? entry : entry.name;
                const skin = typeof entry === "string" ? entry : (entry.skin || entry.name);
                const nameEl = document.getElementById(`name-${role}`);
                const imgEl = document.getElementById(`img-${role}`);

                if (name && nameEl) nameEl.textContent = name;
                if (skin && imgEl) {
                    imgEl.src = `https://mc-heads.net/avatar/${encodeURIComponent(skin)}/100`;
                }
            }

            // المراكز من 2 إلى 5 تحت كل بطاقة مباشرة
            const listEl = document.getElementById(`lb-${role}`);
            if (!listEl) return;

            const ranked = Array.isArray(leaderboards[role]) ? leaderboards[role] : [];
            let html = "";

            for (let i = 0; i < 4; i++) {
                const rank = i + 2; // 2, 3, 4, 5
                const item = ranked[i];

                if (item && (typeof item === "string" || item.name)) {
                    const rName = typeof item === "string" ? item : item.name;
                    const rSkin = typeof item === "string" ? item : (item.skin || item.name);
                    const rVal = typeof item === "object" && item.value ? item.value : "";

                    html += `
                        <div class="mini-lb-row">
                            <span class="mini-lb-rank">#${rank}</span>
                            <img class="mini-lb-avatar" src="https://mc-heads.net/avatar/${encodeURIComponent(rSkin)}/48" alt="${rName}">
                            <span class="mini-lb-name">${rName}</span>
                            ${rVal ? `<span class="mini-lb-value">${rVal}</span>` : ""}
                        </div>
                    `;
                } else {
                    html += `
                        <div class="mini-lb-row empty">
                            <span class="mini-lb-rank">#${rank}</span>
                            <span class="mini-lb-name">-</span>
                        </div>
                    `;
                }
            }

            listEl.innerHTML = html;
        });
    } catch (err) {
        console.error("Failed to load top players:", err);
    }
}

function revealSections() {
    const sections = document.querySelectorAll("section:not(.hero)");

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add("show");
            } else {
                entry.target.classList.remove("show");
            }
        });
    }, {
        threshold: 0.12,
        rootMargin: "0px 0px -40px 0px"
    });

    sections.forEach((section) => {
        section.classList.add("hidden");
        observer.observe(section);
    });
}

function initGallery() {
    const preview = document.getElementById("galleryPreview");
    const items = document.querySelectorAll(".gallery-item");
    const grid = document.querySelector(".gallery-grid");

    if (!preview || !items.length) {
        return;
    }

    items.forEach((item) => {
        item.addEventListener("click", () => {
            items.forEach((button) => button.classList.remove("active"));
            item.classList.add("active");
            preview.src = item.dataset.image;
        });
    });

    if (grid) {
        grid.addEventListener("wheel", (e) => {
            if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
                e.preventDefault();
                grid.scrollLeft += e.deltaY;
            }
        }, { passive: false });
    }
}

function buildOfficialCard(official) {
    const card = document.createElement("article");
    const roleBadges = official.roles.map((role) => {
        const roleSlug = role.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
        return `<span class="official-role official-role-${roleSlug}">${role}</span>`;
    }).join("");
    const skinFileName = official.skin.split("/").pop();

    card.className = "official-card";
    card.innerHTML = `
        <div class="official-skin-stage">
            <canvas class="official-skin-canvas" aria-label="${official.ign} 3D Minecraft skin"></canvas>
            <div class="skin-fallback">Add <strong>${skinFileName}</strong> inside <strong>images/skin</strong> to show this 3D skin.</div>
        </div>
        <div class="official-roles">${roleBadges}</div>
        <h3>${official.name}</h3>
        <p>In-game name: <strong>${official.ign}</strong></p>
    `;

    return card;
}

function initOfficialSkins() {
    const grid = document.getElementById("officialsGrid");

    if (!grid) {
        return;
    }

    grid.innerHTML = "";
    window.officialSkinViewers = [];

    OFFICIALS.forEach((official) => {
        const card = buildOfficialCard(official);
        const canvas = card.querySelector(".official-skin-canvas");
        const stage = card.querySelector(".official-skin-stage");

        grid.appendChild(card);

        if (!window.skinview3d?.SkinViewer) {
            card.classList.add("skin-library-missing");
            return;
        }

        const width = Math.max(210, Math.min(270, stage.clientWidth || 240));
        const height = 315;

        try {
            const viewer = new skinview3d.SkinViewer({
                canvas,
                width,
                height
            });

            viewer.loadSkin(official.skin).catch(() => {
                card.classList.add("skin-missing");
            });

            viewer.zoom = .82;
            viewer.fov = 55;
            viewer.controls.enableRotate = true;
            viewer.controls.enableZoom = false;
            viewer.controls.enablePan = false;
            viewer.animation = new skinview3d.WalkingAnimation();
            viewer.animation.speed = .55;

            if (viewer.playerObject) {
                viewer.playerObject.rotation.y = .35;
            }

            window.officialSkinViewers.push({ viewer, stage });
        } catch (error) {
            card.classList.add("skin-library-missing");
            console.error(error);
        }
    });
}

function resizeOfficialSkins() {
    if (!window.officialSkinViewers?.length) {
        return;
    }

    window.officialSkinViewers.forEach(({ viewer, stage }) => {
        if (!viewer.setSize) {
            return;
        }

        const width = Math.max(210, Math.min(270, stage.clientWidth || 240));
        viewer.setSize(width, 315);
    });
}

function initAnimations() {
    if (!window.gsap || !window.ScrollTrigger) {
        return;
    }

    gsap.registerPlugin(ScrollTrigger);

    const transitionImage = document.querySelector(".transition-image");

    if (transitionImage) {
        gsap.timeline({
            scrollTrigger: {
                trigger: ".transition",
                start: "top top",
                end: "+=150%",
                pin: true,
                scrub: 1,
                anticipatePin: 1
            }
        })
            .fromTo(transitionImage, {
                rotateX: 70,
                rotateY: -20,
                scale: .7,
                opacity: 0
            }, {
                rotateX: 0,
                rotateY: 0,
                scale: 1,
                opacity: 1
            })
            .to(transitionImage, {
                scale: 1.12,
                duration: 1
            });

        gsap.to(transitionImage, {
            y: 20,
            repeat: -1,
            yoyo: true,
            duration: 3,
            ease: "sine.inOut"
        });

        document.addEventListener("mousemove", (event) => {
            if (window.innerWidth < 900) {
                return;
            }

            const x = (window.innerWidth / 2 - event.clientX) / 55;
            const y = (window.innerHeight / 2 - event.clientY) / 55;

            gsap.to(transitionImage, {
                rotateY: x,
                rotateX: -y,
                duration: .6
            });
        });
    }

    gsap.to(".transition-overlay", {
        opacity: 1,
        duration: 1,
        scrollTrigger: {
            trigger: ".transition",
            start: "top 60%",
            end: "center center",
            scrub: true
        }
    });

    gsap.from(".server-status h2", {
        opacity: 0,
        y: 80,
        duration: 1,
        scrollTrigger: {
            trigger: ".server-status",
            start: "top 80%"
        }
    });

    gsap.from(".card", {
        y: 70,
        opacity: 0,
        stagger: .1,
        duration: .9,
        ease: "power3.out",
        scrollTrigger: {
            trigger: ".features",
            start: "top 80%"
        }
    });

    gsap.from(".official-card", {
        y: 70,
        opacity: 0,
        stagger: .1,
        duration: .9,
        ease: "power3.out",
        scrollTrigger: {
            trigger: ".officials",
            start: "top 80%"
        }
    });
}

document.addEventListener("DOMContentLoaded", () => {
    loadServer();
    loadTopPlayers();
    revealSections();
    initGallery();
    initOfficialSkins();
    initAnimations();

    window.setInterval(loadServer, 60000);
});

window.addEventListener("resize", resizeOfficialSkins);
