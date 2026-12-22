// ==========================================
// SCROLL ANIMATIONS & INTRO CONTROLS
// ==========================================
gsap.registerPlugin(ScrollTrigger);
const video = document.getElementById('bg-video');
const indicator = document.getElementById('scrollIndicator');
let introInitialized = false;

function enterPage2FromIntro() {
    ScrollTrigger.getAll().forEach(st => st.kill());
    const page1 = document.getElementById('page-1');
    const page2 = document.getElementById('page-2');
    const skipBtn = document.getElementById('skip-intro-btn');
    if (skipBtn) skipBtn.style.display = 'none';
    page1.style.display = 'none';
    page2.style.display = 'flex';
    document.body.style.overflow = 'hidden';
    window.scrollTo(0, 0);
    gsap.to("#white-flash", { opacity: 0, duration: 0.5 });
}

function skipIntro() {
    gsap.to("#white-flash", {
        opacity: 1,
        duration: 0.25,
        onComplete: enterPage2FromIntro
    });
}

function initIntro() {
    if (introInitialized || !video) return;
    introInitialized = true;

    let tl = gsap.timeline({
        scrollTrigger: {
            trigger: "#intro-container",
            start: "top top",
            end: "+=600%",
            pin: true,
            scrub: 1,
            onUpdate: (self) => {
                if (self.progress > 0.05 && indicator) indicator.style.opacity = 0;
            },
            onLeave: enterPage2FromIntro
        }
    });

    tl.to(video, { currentTime: video.duration || 5, duration: 1, ease: "none" }, 0)
      .to("#text1", { opacity: 1, duration: 0.1 }, 0.1).to("#text1", { opacity: 0, duration: 0.1 }, 0.3)
      .to("#text2", { opacity: 1, duration: 0.1 }, 0.4).to("#text2", { opacity: 0, duration: 0.1 }, 0.6)
      .to("#text3", { opacity: 1, duration: 0.1 }, 0.7).to("#text3", { opacity: 0, duration: 0.1 }, 0.85)
      .to("#white-flash", { opacity: 1, duration: 0.15 }, 0.85);
}

if (video) {
    if (video.readyState >= 1) {
        initIntro();
    } else {
        video.addEventListener('loadedmetadata', initIntro);
    }
}

// ==========================================
// NAVIGATION & HISTORY LOGIC
// ==========================================
let calcHistory = [];
let currentStepsRawText = "";

function resetStepsUI() {
    const btn = document.getElementById('showStepsBtn');
    const panel = document.getElementById('stepsPanel');
    if (btn) {
        btn.style.display = 'none';
        btn.innerText = "📄 Show Step-by-Step";
    }
    if (panel) panel.style.display = 'none';
}

function toggleHistory() {
    const panel = document.getElementById('historyPanel');
    if (panel.style.display === 'block') {
        gsap.to(panel, { height: 0, opacity: 0, duration: 0.3, onComplete: () => panel.style.display = 'none' });
    } else {
        panel.style.display = 'block';
        gsap.fromTo(panel, { height: 0, opacity: 0 }, { height: 'auto', opacity: 1, duration: 0.3 });
    }
}

function updateHistoryUI() {
    const list = document.getElementById('historyList');
    if (calcHistory.length === 0) {
        list.innerHTML = '<li style="color:#666; justify-content:center;">No history yet.</li>';
        return;
    }
    list.innerHTML = '';
    calcHistory.slice().reverse().forEach(item => {
        const li = document.createElement('li');
        li.innerHTML = `<span>${item.title}</span> <span class="res-val">${item.result}</span>`;
        list.appendChild(li);
    });
}

function clearHistory() {
    calcHistory = [];
    updateHistoryUI();
}

function toggleSteps() {
    const panel = document.getElementById('stepsPanel');
    const btn = document.getElementById('showStepsBtn');
    if (panel.style.display === 'block') {
        panel.style.display = 'none';
        btn.innerText = "📄 Show Step-by-Step";
    } else {
        panel.style.display = 'block';
        btn.innerText = "Hide Steps";
        gsap.fromTo(panel, { opacity: 0, y: -10 }, { opacity: 1, y: 0, duration: 0.3 });
    }
}

function copySteps() {
    navigator.clipboard.writeText(currentStepsRawText).then(() => {
        const copyBtn = document.querySelector('.copy-btn');
        copyBtn.innerText = "Copied!";
        copyBtn.style.background = "#4CAF50";
        copyBtn.style.color = "#fff";
        setTimeout(() => {
            copyBtn.innerText = "Copy";
            copyBtn.style.background = "rgba(255,255,255,0.1)";
        }, 2000);
    });
}

function openContact() {
    document.getElementById('contact-overlay').style.display = 'flex';
    gsap.fromTo("#contact-overlay", { opacity: 0 }, { opacity: 1, duration: 0.3 });
    gsap.fromTo(".contact-card", { scale: 0.9, y: 20, opacity: 0 }, { scale: 1, y: 0, opacity: 1, duration: 0.5, ease: "back.out(1.5)" });
}

function closeContact() {
    gsap.to("#contact-overlay", { opacity: 0, duration: 0.3, onComplete: () => { document.getElementById('contact-overlay').style.display = 'none'; } });
}

function goToPage2() {
    gsap.to("#white-flash", {
        opacity: 1,
        duration: 0.3,
        onComplete: () => {
            document.getElementById('page-3').style.display = 'none';
            document.getElementById('page-2').style.display = 'flex';
            document.getElementById('displayScreen').innerText = "0.00";
            resetStepsUI();
            window.scrollTo(0, 0);
            gsap.to("#white-flash", { opacity: 0, duration: 0.3 });
        }
    });
}

function goToPage3(dimension) {
    gsap.to("#white-flash", {
        opacity: 1,
        duration: 0.3,
        onComplete: () => {
            document.getElementById('page-2').style.display = 'none';
            document.getElementById('page-3').style.display = 'flex';
            document.getElementById('dimensionType').value = dimension;

            const screen = document.getElementById('displayScreen');
            const btn = document.getElementById('calculateBtn');
            const primaryOrb = document.getElementById('orb-primary');
            const secondaryOrb = document.getElementById('orb-secondary');
            const titleText = document.getElementById('calc-title');

            if (dimension === '2d') {
                titleText.innerText = "2D Calculator";
                screen.style.color = '#00e5ff';
                screen.style.textShadow = '0 0 20px rgba(0, 229, 255, 0.4)';
                btn.style.background = '#00e5ff';
                btn.style.boxShadow = '0 5px 15px rgba(0, 229, 255, 0.2)';
                primaryOrb.style.background = '#00e5ff';
                primaryOrb.style.opacity = '0.3';
                secondaryOrb.style.opacity = '0';
                document.documentElement.style.setProperty('--focus-color', '#00e5ff');
            } else {
                titleText.innerText = "3D Calculator";
                screen.style.color = '#e500ff';
                screen.style.textShadow = '0 0 20px rgba(229, 0, 255, 0.4)';
                btn.style.background = '#e500ff';
                btn.style.boxShadow = '0 5px 15px rgba(229, 0, 255, 0.2)';
                primaryOrb.style.background = '#e500ff';
                primaryOrb.style.opacity = '0.3';
                secondaryOrb.style.opacity = '0';
                document.documentElement.style.setProperty('--focus-color', '#e500ff');
            }

            updateShapes();
            window.scrollTo(0, 0);
            gsap.to("#white-flash", { opacity: 0, duration: 0.3 });
            gsap.fromTo(".glass-calculator", { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: "power2.out" });
        }
    });
}

// ==========================================
// DYNAMIC DROPDOWNS & UI INJECTIONS
// ==========================================
const display = document.getElementById('displayScreen');
const shapeSelect = document.getElementById('shapeType');
const shapeLabel = document.getElementById('shapeLabel');
const calcTypeSelect = document.getElementById('calcType');
const calcLabel = document.getElementById('calcLabel');
const inputArea = document.getElementById('inputArea');
const calcBtn = document.getElementById('calculateBtn');
const dimInput = document.getElementById('dimensionType');

function updateShapes() {
    inputArea.innerHTML = '';
    calcTypeSelect.classList.add('hidden');
    calcLabel.classList.add('hidden');
    calcBtn.classList.add('hidden');
    display.innerText = "0.00";
    resetStepsUI();
    shapeLabel.classList.remove('hidden');
    shapeSelect.classList.remove('hidden');

    if (dimInput.value === '2d') {
        shapeSelect.innerHTML = `<option value="none">Choose a shape...</option><option value="square">Square</option><option value="circle">Circle</option><option value="rectangle">Rectangle</option><option value="triangle">Triangle</option><option value="parallelogram">Parallelogram</option><option value="trapezoid">Trapezoid</option><option value="rhombus">Rhombus</option><option value="kite">Kite</option><option value="polygon">Regular Polygon</option><option value="ellipse">Ellipse</option><option value="sector">Circular Sector</option><option value="segment">Circular Segment</option><option value="annulus">Annulus (Ring)</option>`;
    } else if (dimInput.value === '3d') {
        shapeSelect.innerHTML = `<option value="none">Choose a shape...</option><option value="cube">Cube</option><option value="cuboid">Cuboid</option><option value="sphere">Sphere</option><option value="hemisphere">Hemisphere</option><option value="cylinder">Cylinder</option><option value="cone">Cone</option><option value="pyramid">Pyramid</option><option value="prism">Prism</option><option value="torus">Torus</option><option value="frustum">Cone Frustum</option><option value="pyramid_frustum">Pyramid Frustum</option><option value="ellipsoid">Ellipsoid</option><option value="hollow_cylinder">Hollow Cylinder</option><option value="spherical_cap">Spherical Cap</option><option value="tetrahedron">Tetrahedron</option><option value="octahedron">Octahedron</option><option value="dodecahedron">Dodecahedron</option><option value="icosahedron">Icosahedron</option>`;
    }
}

function updateCalcTypes() {
    inputArea.innerHTML = '';
    calcBtn.classList.add('hidden');
    display.innerText = "0.00";
    resetStepsUI();

    let dim = dimInput.value, shape = shapeSelect.value;
    if (shape === 'none') { calcTypeSelect.classList.add('hidden'); calcLabel.classList.add('hidden'); return; }

    calcLabel.classList.remove('hidden');
    calcTypeSelect.classList.remove('hidden');

    if (dim === '2d') {
        if (shape === 'square') calcTypeSelect.innerHTML = `<option value="none">What to calculate?</option><optgroup label="Standard Math"><option value="area">Area</option><option value="perimeter">Perimeter</option></optgroup><optgroup label="Reverse Math"><option value="rev_sq_side_area">Find Side (from Area)</option><option value="rev_sq_side_per">Find Side (from Perim)</option></optgroup>`;
        else if (shape === 'circle') calcTypeSelect.innerHTML = `<option value="none">What to calculate?</option><optgroup label="Standard Math"><option value="area">Area</option><option value="circumference">Circumference</option></optgroup><optgroup label="Reverse Math"><option value="rev_circ_rad_area">Find Radius (from Area)</option><option value="rev_circ_rad_circ">Find Radius (from Circ)</option></optgroup>`;
        else if (shape === 'rectangle') calcTypeSelect.innerHTML = `<option value="none">What to calculate?</option><optgroup label="Standard Math"><option value="area">Area</option><option value="perimeter">Perimeter</option></optgroup><optgroup label="Reverse Math"><option value="rev_rect_side_area">Find Missing Side (from Area)</option><option value="rev_rect_side_per">Find Missing Side (from Perim)</option></optgroup>`;
        else if (shape === 'triangle') calcTypeSelect.innerHTML = `<option value="none">What to calculate?</option><optgroup label="Standard Math"><option value="area">Area (Base & Height)</option><option value="area_heron">Area (3 Sides - Heron's Formula)</option><option value="perimeter">Perimeter</option></optgroup><optgroup label="Reverse Math"><option value="rev_tri_base_area">Find Base/Height (from Area)</option><option value="rev_tri_side_per">Find Missing Side (from Perim)</option></optgroup>`;
        else if (shape === 'parallelogram') calcTypeSelect.innerHTML = `<option value="none">What to calculate?</option><optgroup label="Standard Math"><option value="area">Area</option><option value="perimeter">Perimeter</option></optgroup><optgroup label="Reverse Math"><option value="rev_para_base_area">Find Base/Height (from Area)</option><option value="rev_para_side_per">Find Missing Side (from Perim)</option></optgroup>`;
        else if (shape === 'trapezoid') calcTypeSelect.innerHTML = `<option value="none">What to calculate?</option><optgroup label="Standard Math"><option value="area">Area</option><option value="perimeter">Perimeter</option></optgroup><optgroup label="Reverse Math"><option value="rev_trap_h_area">Find Height (from Area & Bases)</option><option value="rev_trap_b_area">Find Missing Base (from Area & H)</option><option value="rev_trap_side_per">Find Missing Side (from Perim)</option></optgroup>`;
        else if (shape === 'rhombus') calcTypeSelect.innerHTML = `<option value="none">What to calculate?</option><optgroup label="Standard Math"><option value="area">Area (Using Diagonals)</option><option value="perimeter">Perimeter</option></optgroup><optgroup label="Reverse Math"><option value="rev_rho_diag_area">Find Missing Diagonal (from Area)</option><option value="rev_rho_side_per">Find Side (from Perim)</option></optgroup>`;
        else if (shape === 'kite') calcTypeSelect.innerHTML = `<option value="none">What to calculate?</option><optgroup label="Standard Math"><option value="area">Area (Using Diagonals)</option><option value="perimeter">Perimeter</option></optgroup><optgroup label="Reverse Math"><option value="rev_kite_diag_area">Find Missing Diagonal (from Area)</option><option value="rev_kite_side_per">Find Missing Side (from Perim)</option></optgroup>`;
        else if (shape === 'polygon') calcTypeSelect.innerHTML = `<option value="none">What to calculate?</option><optgroup label="Standard Math"><option value="area">Area</option><option value="perimeter">Perimeter</option></optgroup><optgroup label="Reverse Math"><option value="rev_poly_side_per">Find Side (from Perim)</option><option value="rev_poly_side_area">Find Side (from Area & Apothem)</option><option value="rev_poly_apo_area">Find Apothem (from Area & Side)</option></optgroup>`;
        else if (shape === 'ellipse') calcTypeSelect.innerHTML = `<option value="none">What to calculate?</option><optgroup label="Standard Math"><option value="area">Area</option><option value="perimeter">Perimeter (Approx)</option></optgroup><optgroup label="Reverse Math"><option value="rev_ell_rad_area">Find Missing Radius (from Area)</option></optgroup>`;
        else if (shape === 'sector') calcTypeSelect.innerHTML = `<option value="none">What to calculate?</option><optgroup label="Standard Math"><option value="area">Area</option><option value="arc_length">Arc Length</option></optgroup><optgroup label="Reverse Math"><option value="rev_sec_rad_area">Find Radius (from Area & Angle)</option><option value="rev_sec_ang_area">Find Angle (from Area & Radius)</option><option value="rev_sec_rad_arc">Find Radius (from Arc & Angle)</option><option value="rev_sec_ang_arc">Find Angle (from Arc & Radius)</option></optgroup>`;
        else if (shape === 'segment') calcTypeSelect.innerHTML = `<option value="none">What to calculate?</option><optgroup label="Standard Math"><option value="area">Area</option></optgroup>`;
        else if (shape === 'annulus') calcTypeSelect.innerHTML = `<option value="none">What to calculate?</option><optgroup label="Standard Math"><option value="area">Area</option></optgroup><optgroup label="Reverse Math"><option value="rev_ann_R_area">Find Outer Radius (from Area & Inner r)</option><option value="rev_ann_r_area">Find Inner Radius (from Area & Outer R)</option></optgroup>`;
    } else {
        if (shape === 'cube') calcTypeSelect.innerHTML = `<option value="none">What to calculate?</option><optgroup label="Standard Math"><option value="volume">Volume</option><option value="lateral surface area">Lateral Surface Area</option><option value="total surface area">Total Surface Area</option></optgroup><optgroup label="Reverse Math"><option value="rev_cube_side_vol">Find Side (from Volume)</option><option value="rev_cube_side_lsa">Find Side (from LSA)</option><option value="rev_cube_side_tsa">Find Side (from TSA)</option></optgroup>`;
        else if (shape === 'cuboid') calcTypeSelect.innerHTML = `<option value="none">What to calculate?</option><optgroup label="Standard Math"><option value="volume">Volume</option><option value="lateral surface area">Lateral Surface Area</option><option value="total surface area">Total Surface Area</option></optgroup><optgroup label="Reverse Math"><option value="rev_cuboid_side_vol">Find Missing Dim (from Vol)</option><option value="rev_cuboid_side_lsa">Find Height (from LSA)</option><option value="rev_cuboid_side_tsa">Find Missing Dim (from TSA)</option></optgroup>`;
        else if (shape === 'sphere') calcTypeSelect.innerHTML = `<option value="none">What to calculate?</option><optgroup label="Standard Math"><option value="volume">Volume</option><option value="curved surface area">Surface Area</option></optgroup><optgroup label="Reverse Math"><option value="rev_sph_rad_vol">Find Radius (from Vol)</option><option value="rev_sph_rad_sa">Find Radius (from SA)</option></optgroup>`;
        else if (shape === 'hemisphere') calcTypeSelect.innerHTML = `<option value="none">What to calculate?</option><optgroup label="Standard Math"><option value="volume">Volume</option><option value="curved surface area">Curved Surface Area</option><option value="total surface area">Total Surface Area</option></optgroup><optgroup label="Reverse Math"><option value="rev_hemi_rad_vol">Find Radius (from Vol)</option><option value="rev_hemi_rad_csa">Find Radius (from CSA)</option><option value="rev_hemi_rad_tsa">Find Radius (from TSA)</option></optgroup>`;
        else if (shape === 'cylinder') calcTypeSelect.innerHTML = `<option value="none">What to calculate?</option><optgroup label="Standard Math"><option value="volume">Volume</option><option value="lateral surface area">Lateral Surface Area</option><option value="total surface area">Total Surface Area</option></optgroup><optgroup label="Reverse Math"><option value="rev_cyl_height_vol">Find Height (from Vol)</option><option value="rev_cyl_rad_vol">Find Radius (from Vol)</option><option value="rev_cyl_height_lsa">Find Height (from LSA)</option><option value="rev_cyl_rad_lsa">Find Radius (from LSA)</option><option value="rev_cyl_rad_tsa">Find Radius (from TSA)</option></optgroup>`;
        else if (shape === 'cone') calcTypeSelect.innerHTML = `<option value="none">What to calculate?</option><optgroup label="Standard Math"><option value="volume">Volume</option><option value="lateral surface area">Lateral Surface Area</option><option value="total surface area">Total Surface Area</option></optgroup><optgroup label="Reverse Math"><option value="rev_cone_h_vol">Find Height (from Vol)</option><option value="rev_cone_r_vol">Find Radius (from Vol)</option><option value="rev_cone_l_lsa">Find Slant (from LSA)</option><option value="rev_cone_r_lsa">Find Radius (from LSA)</option><option value="rev_cone_r_tsa">Find Radius (from TSA)</option></optgroup>`;
        else if (shape === 'pyramid') calcTypeSelect.innerHTML = `<option value="none">What to calculate?</option><optgroup label="Standard Math"><option value="volume">Volume</option><option value="lateral surface area">Lateral Surface Area</option><option value="total surface area">Total Surface Area</option></optgroup><optgroup label="Reverse Math"><option value="rev_pyr_h_vol">Find Height (from Vol)</option><option value="rev_pyr_ba_vol">Find Base Area (from Vol)</option><option value="rev_pyr_l_lsa">Find Slant (from LSA)</option><option value="rev_pyr_p_lsa">Find Perim (from LSA)</option><option value="rev_pyr_ba_tsa">Find Base Area (from TSA)</option></optgroup>`;
        else if (shape === 'prism') calcTypeSelect.innerHTML = `<option value="none">What to calculate?</option><optgroup label="Standard Math"><option value="volume">Volume</option><option value="lateral surface area">Lateral Surface Area</option><option value="total surface area">Total Surface Area</option></optgroup><optgroup label="Reverse Math"><option value="rev_prism_h_vol">Find Height (from Vol)</option><option value="rev_prism_ba_vol">Find Base Area (from Vol)</option><option value="rev_prism_h_lsa">Find Height (from LSA)</option><option value="rev_prism_ba_tsa">Find Base Area (from TSA)</option></optgroup>`;
        else if (shape === 'torus') calcTypeSelect.innerHTML = `<option value="none">What to calculate?</option><optgroup label="Standard Math"><option value="volume">Volume</option><option value="total surface area">Surface Area</option></optgroup><optgroup label="Reverse Math"><option value="rev_torus_R_vol">Find Major Radius (from Vol)</option><option value="rev_torus_r_vol">Find Minor Radius (from Vol)</option><option value="rev_torus_R_sa">Find Major Radius (from SA)</option><option value="rev_torus_r_sa">Find Minor Radius (from SA)</option></optgroup>`;
        else if (shape === 'frustum') calcTypeSelect.innerHTML = `<option value="none">What to calculate?</option><optgroup label="Standard Math"><option value="volume">Volume</option></optgroup><optgroup label="Reverse Math"><option value="rev_frust_h_vol">Find Height (from Vol & Radii)</option></optgroup>`;
        else if (shape === 'pyramid_frustum') calcTypeSelect.innerHTML = `<option value="none">What to calculate?</option><optgroup label="Standard Math"><option value="volume">Volume</option></optgroup>`;
        else if (shape === 'ellipsoid') calcTypeSelect.innerHTML = `<option value="none">What to calculate?</option><optgroup label="Standard Math"><option value="volume">Volume</option></optgroup><optgroup label="Reverse Math"><option value="rev_ellip_a_vol">Find Missing Axis (from Vol & 2 Axes)</option></optgroup>`;
        else if (shape === 'hollow_cylinder') calcTypeSelect.innerHTML = `<option value="none">What to calculate?</option><optgroup label="Standard Math"><option value="volume">Volume</option><option value="total surface area">Total Surface Area</option></optgroup><optgroup label="Reverse Math"><option value="rev_hcyl_h_vol">Find Height (from Vol & Radii)</option></optgroup>`;
        else if (shape === 'spherical_cap') calcTypeSelect.innerHTML = `<option value="none">What to calculate?</option><optgroup label="Standard Math"><option value="volume">Volume</option><option value="curved surface area">Surface Area (Curved)</option></optgroup>`;
        else if (shape === 'tetrahedron' || shape === 'octahedron' || shape === 'dodecahedron' || shape === 'icosahedron') {
            calcTypeSelect.innerHTML = `<option value="none">What to calculate?</option><optgroup label="Standard Math"><option value="volume">Volume</option><option value="total surface area">Surface Area</option></optgroup><optgroup label="Reverse Math"><option value="rev_platonic_edge_vol">Find Edge (from Volume)</option><option value="rev_platonic_edge_sa">Find Edge (from Surface Area)</option></optgroup>`;
        }
    }
}

function updateInputs() {
    inputArea.innerHTML = '';
    resetStepsUI();

    let shape = shapeSelect.value, type = calcTypeSelect.value;
    if (type === 'none') { calcBtn.classList.add('hidden'); return; }
    calcBtn.classList.remove('hidden');

    const makeInput = (id, label, ph) => `<div class="input-group"><label class="form-label">${label}</label><input type="number" id="${id}" placeholder="${ph}" min="0" step="any"></div>`;

    let htmlString = "";

    if (!type.startsWith('rev_')) {
        if (shape === 'square' || shape === 'cube') htmlString = makeInput('v1', 'Side Length', 'Enter length');
        else if (shape === 'rectangle') htmlString = makeInput('v1', 'Length', 'Enter length') + makeInput('v2', 'Width', 'Enter width');
        else if (shape === 'circle' || shape === 'sphere' || shape === 'hemisphere') htmlString = makeInput('v1', 'Radius', 'Enter radius');
        else if (shape === 'triangle') {
            if (type === 'perimeter' || type === 'area_heron') htmlString = makeInput('v1', 'Side A', 'Enter length') + makeInput('v2', 'Side B', 'Enter length') + makeInput('v3', 'Side C', 'Enter length');
            else htmlString = makeInput('v1', 'Base', 'Enter base') + makeInput('v2', 'Height', 'Enter height');
        }
        else if (shape === 'parallelogram') type === 'perimeter' ? htmlString = makeInput('v1', 'Side A', 'Enter length') + makeInput('v2', 'Side B', 'Enter length') : htmlString = makeInput('v1', 'Base', 'Enter base') + makeInput('v2', 'Height', 'Enter height');
        else if (shape === 'trapezoid') type === 'perimeter' ? htmlString = makeInput('v1', 'Side A', 'Enter length') + makeInput('v2', 'Side B', 'Enter length') + makeInput('v3', 'Side C', 'Enter length') + makeInput('v4', 'Side D', 'Enter length') : htmlString = makeInput('v1', 'Base 1', 'Enter length') + makeInput('v2', 'Base 2', 'Enter length') + makeInput('v3', 'Height', 'Enter height');
        else if (shape === 'rhombus') type === 'area' ? htmlString = makeInput('v1', 'Diagonal 1', 'Enter length') + makeInput('v2', 'Diagonal 2', 'Enter length') : htmlString = makeInput('v1', 'Side Length', 'Enter length');
        else if (shape === 'kite') type === 'area' ? htmlString = makeInput('v1', 'Diagonal 1', 'Enter length') + makeInput('v2', 'Diagonal 2', 'Enter length') : htmlString = makeInput('v1', 'Side A', 'Enter length') + makeInput('v2', 'Side B', 'Enter length');
        else if (shape === 'polygon') type === 'area' ? htmlString = makeInput('v1', 'Number of Sides (n)', 'e.g., 5 for Pentagon') + makeInput('v2', 'Side Length (s)', 'Enter length') + makeInput('v3', 'Apothem (a)', 'Enter apothem') : htmlString = makeInput('v1', 'Number of Sides (n)', 'e.g., 5') + makeInput('v2', 'Side Length (s)', 'Enter length');
        else if (shape === 'ellipse') htmlString = makeInput('v1', 'Radius 1 (Major)', 'Enter radius') + makeInput('v2', 'Radius 2 (Minor)', 'Enter radius');
        else if (shape === 'sector' || shape === 'segment') htmlString = makeInput('v1', 'Radius', 'Enter radius') + makeInput('v2', 'Central Angle (Degrees)', 'Enter angle (0-360)');
        else if (shape === 'annulus') htmlString = makeInput('v1', 'Outer Radius (R)', 'Enter outer radius') + makeInput('v2', 'Inner Radius (r)', 'Enter inner radius');

        else if (shape === 'cuboid') htmlString = makeInput('v1', 'Length', 'Enter length') + makeInput('v2', 'Width', 'Enter width') + makeInput('v3', 'Height', 'Enter height');
        else if (shape === 'cylinder') htmlString = makeInput('v1', 'Radius', 'Enter radius') + makeInput('v2', 'Height', 'Enter height');
        else if (shape === 'cone') type === 'volume' ? htmlString = makeInput('v1', 'Radius', 'Enter radius') + makeInput('v2', 'Height', 'Enter height') : htmlString = makeInput('v1', 'Radius', 'Enter radius') + makeInput('v2', 'Slant Height', 'Enter height');
        else if (shape === 'pyramid') type === 'volume' ? htmlString = makeInput('v1', 'Base Area', 'Enter area') + makeInput('v2', 'Height', 'Enter height') : type === 'total surface area' ? htmlString = makeInput('v1', 'Base Perim', 'Enter perim') + makeInput('v2', 'Slant Height', 'Enter height') + makeInput('v3', 'Base Area', 'Enter area') : htmlString = makeInput('v1', 'Base Perim', 'Enter perim') + makeInput('v2', 'Slant Height', 'Enter height');
        else if (shape === 'prism') type === 'volume' ? htmlString = makeInput('v1', 'Base Area', 'Enter area') + makeInput('v2', 'Height', 'Enter height') : type === 'total surface area' ? htmlString = makeInput('v1', 'Base Perim', 'Enter perim') + makeInput('v2', 'Height', 'Enter height') + makeInput('v3', 'Base Area', 'Enter area') : htmlString = makeInput('v1', 'Base Perim', 'Enter perim') + makeInput('v2', 'Height', 'Enter height');
        else if (shape === 'torus') htmlString = makeInput('v1', 'Major Radius (R)', 'Center of hole to tube') + makeInput('v2', 'Minor Radius (r)', 'Radius of the tube');
        else if (shape === 'frustum') htmlString = makeInput('v1', 'Height (h)', 'Enter height') + makeInput('v2', 'Bottom Radius (R)', 'Enter bottom radius') + makeInput('v3', 'Top Radius (r)', 'Enter top radius');
        else if (shape === 'pyramid_frustum') htmlString = makeInput('v1', 'Height (h)', 'Enter height') + makeInput('v2', 'Bottom Base Area (A1)', 'Enter Area 1') + makeInput('v3', 'Top Base Area (A2)', 'Enter Area 2');
        else if (shape === 'ellipsoid') htmlString = makeInput('v1', 'Axis a', 'Enter axis a') + makeInput('v2', 'Axis b', 'Enter axis b') + makeInput('v3', 'Axis c', 'Enter axis c');
        else if (shape === 'hollow_cylinder') htmlString = makeInput('v1', 'Height', 'Enter height') + makeInput('v2', 'Outer Radius (R)', 'Enter outer radius') + makeInput('v3', 'Inner Radius (r)', 'Enter inner radius');
        else if (shape === 'spherical_cap') htmlString = makeInput('v1', 'Sphere Radius (R)', 'Enter sphere radius') + makeInput('v2', 'Cap Height (h)', 'Enter cap height');
        else if (shape === 'tetrahedron' || shape === 'octahedron' || shape === 'dodecahedron' || shape === 'icosahedron') htmlString = makeInput('v1', 'Edge Length (a)', 'Enter edge length');
    } else {
        if (type === 'rev_sq_side_area') htmlString = makeInput('v1', 'Known Area', 'Enter area');
        else if (type === 'rev_sq_side_per') htmlString = makeInput('v1', 'Known Perimeter', 'Enter perim');
        else if (type === 'rev_circ_rad_area') htmlString = makeInput('v1', 'Known Area', 'Enter area');
        else if (type === 'rev_circ_rad_circ') htmlString = makeInput('v1', 'Known Circumference', 'Enter circ');
        else if (type === 'rev_rect_side_area' || type === 'rev_rect_side_per') htmlString = makeInput('v1', 'Known Total (Area/Perimeter)', 'Enter total result') + makeInput('v2', 'Known Side', 'Enter the side you know');
        else if (type === 'rev_tri_base_area' || type === 'rev_para_base_area') htmlString = makeInput('v1', 'Known Area', 'Enter total area') + makeInput('v2', 'Known Dim (Base or Height)', 'Enter known dim');
        else if (type === 'rev_tri_side_per') htmlString = makeInput('v1', 'Known Perimeter', 'Enter total perim') + makeInput('v2', 'Known Side 1', 'Enter side 1') + makeInput('v3', 'Known Side 2', 'Enter side 2');
        else if (type === 'rev_para_side_per' || type === 'rev_kite_side_per') htmlString = makeInput('v1', 'Known Perimeter', 'Enter total perim') + makeInput('v2', 'Known Side', 'Enter known side');
        else if (type === 'rev_trap_h_area') htmlString = makeInput('v1', 'Known Area', 'Enter area') + makeInput('v2', 'Base 1', 'Enter base 1') + makeInput('v3', 'Base 2', 'Enter base 2');
        else if (type === 'rev_trap_b_area') htmlString = makeInput('v1', 'Known Area', 'Enter area') + makeInput('v2', 'Known Base', 'Enter known base') + makeInput('v3', 'Height', 'Enter height');
        else if (type === 'rev_trap_side_per') htmlString = makeInput('v1', 'Known Perimeter', 'Enter perim') + makeInput('v2', 'Sum of 3 Known Sides', 'Enter sum');
        else if (type === 'rev_rho_diag_area' || type === 'rev_kite_diag_area') htmlString = makeInput('v1', 'Known Area', 'Enter Area') + makeInput('v2', 'Known Diagonal', 'Enter known diag');
        else if (type === 'rev_rho_side_per') htmlString = makeInput('v1', 'Known Perimeter', 'Enter Perim');
        else if (type === 'rev_poly_side_per') htmlString = makeInput('v1', 'Known Perimeter', 'Enter perim') + makeInput('v2', 'Number of Sides (n)', 'Enter n');
        else if (type === 'rev_poly_side_area') htmlString = makeInput('v1', 'Known Area', 'Enter area') + makeInput('v2', 'Number of Sides (n)', 'Enter n') + makeInput('v3', 'Known Apothem', 'Enter apothem');
        else if (type === 'rev_poly_apo_area') htmlString = makeInput('v1', 'Known Area', 'Enter area') + makeInput('v2', 'Number of Sides (n)', 'Enter n') + makeInput('v3', 'Known Side Length', 'Enter side length');
        else if (type === 'rev_ell_rad_area') htmlString = makeInput('v1', 'Known Area', 'Enter area') + makeInput('v2', 'Known Radius', 'Enter known radius');

        else if (type === 'rev_sec_rad_area' || type === 'rev_sec_rad_arc') htmlString = makeInput('v1', 'Known Total (Area/Arc)', 'Enter known value') + makeInput('v2', 'Known Angle (Degrees)', 'Enter angle');
        else if (type === 'rev_sec_ang_area' || type === 'rev_sec_ang_arc') htmlString = makeInput('v1', 'Known Total (Area/Arc)', 'Enter known value') + makeInput('v2', 'Known Radius', 'Enter radius');

        else if (type === 'rev_ann_R_area') htmlString = makeInput('v1', 'Known Area', 'Enter area') + makeInput('v2', 'Known Inner Radius (r)', 'Enter inner r');
        else if (type === 'rev_ann_r_area') htmlString = makeInput('v1', 'Known Area', 'Enter area') + makeInput('v2', 'Known Outer Radius (R)', 'Enter outer R');

        else if (type === 'rev_cube_side_vol') htmlString = makeInput('v1', 'Known Volume', 'Enter volume');
        else if (type === 'rev_cube_side_lsa') htmlString = makeInput('v1', 'Known LSA', 'Enter LSA');
        else if (type === 'rev_cube_side_tsa') htmlString = makeInput('v1', 'Known TSA', 'Enter TSA');
        else if (type === 'rev_cuboid_side_vol') htmlString = makeInput('v1', 'Known Volume', 'Enter volume') + makeInput('v2', 'Known Dim 1', 'e.g., Length') + makeInput('v3', 'Known Dim 2', 'e.g., Width');
        else if (type === 'rev_cuboid_side_lsa') htmlString = makeInput('v1', 'Known LSA', 'Enter LSA') + makeInput('v2', 'Known Length', 'Enter length') + makeInput('v3', 'Known Width', 'Enter width');
        else if (type === 'rev_cuboid_side_tsa') htmlString = makeInput('v1', 'Known TSA', 'Enter TSA') + makeInput('v2', 'Known Dim 1', 'e.g., Length') + makeInput('v3', 'Known Dim 2', 'e.g., Width');
        else if (type === 'rev_sph_rad_vol' || type === 'rev_hemi_rad_vol') htmlString = makeInput('v1', 'Known Volume', 'Enter volume');
        else if (type === 'rev_sph_rad_sa' || type === 'rev_hemi_rad_csa' || type === 'rev_hemi_rad_tsa') htmlString = makeInput('v1', 'Known Surface Area', 'Enter Area');

        else if (type === 'rev_cyl_height_vol') htmlString = makeInput('v1', 'Known Volume', 'Enter volume') + makeInput('v2', 'Known Radius', 'Enter radius');
        else if (type === 'rev_cyl_rad_vol') htmlString = makeInput('v1', 'Known Volume', 'Enter volume') + makeInput('v2', 'Known Height', 'Enter height');
        else if (type === 'rev_cyl_height_lsa') htmlString = makeInput('v1', 'Known LSA', 'Enter LSA') + makeInput('v2', 'Known Radius', 'Enter radius');
        else if (type === 'rev_cyl_rad_lsa') htmlString = makeInput('v1', 'Known LSA', 'Enter LSA') + makeInput('v2', 'Known Height', 'Enter height');
        else if (type === 'rev_cyl_rad_tsa') htmlString = makeInput('v1', 'Known TSA', 'Enter TSA') + makeInput('v2', 'Known Height', 'Enter height');

        else if (type === 'rev_cone_h_vol') htmlString = makeInput('v1', 'Known Volume', 'Enter volume') + makeInput('v2', 'Known Radius', 'Enter radius');
        else if (type === 'rev_cone_r_vol') htmlString = makeInput('v1', 'Known Volume', 'Enter volume') + makeInput('v2', 'Known Height', 'Enter height');
        else if (type === 'rev_cone_l_lsa') htmlString = makeInput('v1', 'Known LSA', 'Enter LSA') + makeInput('v2', 'Known Radius', 'Enter radius');
        else if (type === 'rev_cone_r_lsa') htmlString = makeInput('v1', 'Known LSA', 'Enter LSA') + makeInput('v2', 'Known Slant Height', 'Enter slant');
        else if (type === 'rev_cone_r_tsa') htmlString = makeInput('v1', 'Known TSA', 'Enter TSA') + makeInput('v2', 'Known Slant Height', 'Enter slant');

        else if (type === 'rev_pyr_h_vol' || type === 'rev_prism_h_vol') htmlString = makeInput('v1', 'Known Volume', 'Enter volume') + makeInput('v2', 'Known Base Area', 'Enter base area');
        else if (type === 'rev_pyr_ba_vol' || type === 'rev_prism_ba_vol') htmlString = makeInput('v1', 'Known Volume', 'Enter volume') + makeInput('v2', 'Known Height', 'Enter height');
        else if (type === 'rev_pyr_l_lsa') htmlString = makeInput('v1', 'Known LSA', 'Enter LSA') + makeInput('v2', 'Known Base Perim', 'Enter perim');
        else if (type === 'rev_pyr_p_lsa') htmlString = makeInput('v1', 'Known LSA', 'Enter LSA') + makeInput('v2', 'Known Slant Height', 'Enter slant');
        else if (type === 'rev_pyr_ba_tsa') htmlString = makeInput('v1', 'Known TSA', 'Enter TSA') + makeInput('v2', 'Known LSA (or 0.5×P×L)', 'Enter LSA');

        else if (type === 'rev_prism_h_lsa') htmlString = makeInput('v1', 'Known LSA', 'Enter LSA') + makeInput('v2', 'Known Base Perim', 'Enter perim');
        else if (type === 'rev_prism_ba_tsa') htmlString = makeInput('v1', 'Known TSA', 'Enter TSA') + makeInput('v2', 'Known LSA (or P×H)', 'Enter LSA');

        else if (type === 'rev_torus_R_vol') htmlString = makeInput('v1', 'Known Volume', 'Enter volume') + makeInput('v2', 'Known Minor Radius (r)', 'Enter minor radius');
        else if (type === 'rev_torus_r_vol') htmlString = makeInput('v1', 'Known Volume', 'Enter volume') + makeInput('v2', 'Known Major Radius (R)', 'Enter major radius');
        else if (type === 'rev_torus_R_sa') htmlString = makeInput('v1', 'Known Surface Area', 'Enter SA') + makeInput('v2', 'Known Minor Radius (r)', 'Enter minor radius');
        else if (type === 'rev_torus_r_sa') htmlString = makeInput('v1', 'Known Surface Area', 'Enter SA') + makeInput('v2', 'Known Major Radius (R)', 'Enter major radius');

        else if (type === 'rev_frust_h_vol') htmlString = makeInput('v1', 'Known Volume', 'Enter vol') + makeInput('v2', 'Bottom Radius (R)', 'Enter R') + makeInput('v3', 'Top Radius (r)', 'Enter r');
        else if (type === 'rev_ellip_a_vol') htmlString = makeInput('v1', 'Known Volume', 'Enter vol') + makeInput('v2', 'Known Axis 1', 'Enter axis') + makeInput('v3', 'Known Axis 2', 'Enter axis');
        else if (type === 'rev_hcyl_h_vol') htmlString = makeInput('v1', 'Known Volume', 'Enter vol') + makeInput('v2', 'Outer Radius (R)', 'Enter R') + makeInput('v3', 'Inner Radius (r)', 'Enter r');

        else if (type === 'rev_platonic_edge_vol') htmlString = makeInput('v1', 'Known Volume', 'Enter volume');
        else if (type === 'rev_platonic_edge_sa') htmlString = makeInput('v1', 'Known Surface Area', 'Enter Surface Area');
    }

    inputArea.innerHTML = htmlString;
    gsap.to(".input-group", { y: 0, opacity: 1, duration: 0.3, stagger: 0.05, ease: "power2.out" });
}

// ==========================================
// CORE ALGEBRAIC MATH ENGINE
// ==========================================
function calculate() {
    let shape = shapeSelect.value;
    let type = calcTypeSelect.value;

    // Validate all visible inputs are filled and > 0
    const inputs = inputArea.querySelectorAll('input[type="number"]');
    for (let input of inputs) {
        const val = parseFloat(input.value);
        if (input.value.trim() === '' || isNaN(val) || val <= 0) {
            display.innerText = "Error";
            resetStepsUI();
            return;
        }
    }

    let v1 = parseFloat(document.getElementById('v1')?.value) || 0;
    let v2 = parseFloat(document.getElementById('v2')?.value) || 0;
    let v3 = parseFloat(document.getElementById('v3')?.value) || 0;
    let v4 = parseFloat(document.getElementById('v4')?.value) || 0;

    let res = 0;
    let stepsHTML = "";
    let rawText = "";
    const pi = Math.PI;
    const cleanShapeName = shape.charAt(0).toUpperCase() + shape.slice(1).replace(/_/g, ' ');

    function generateSteps(title, given, formulaText, subSteps, finalAnswer, unit) {
        rawText = `Shape: ${cleanShapeName}\nCalculation: ${title}\n\nStep 1: Identify given values\n${given}\n\nStep 2: Write the formula\nFormula = ${formulaText}\n\nStep 3: Substitute the values\n${subSteps}\n\nStep 4: Final Result\nAnswer = ${finalAnswer} ${unit}`;
        return `<strong>Shape:</strong> ${cleanShapeName}\n<strong>Calculation:</strong> ${title}\n\n<strong>Step 1: Identify given values</strong>\n${given}\n\n<strong>Step 2: Write the formula</strong>\nFormula = <span class="highlight-math">${formulaText}</span>\n\n<strong>Step 3: Substitute the values</strong>\n${subSteps}\n\n<strong>Step 4: Final Result</strong>\nAnswer = <span class="highlight-math">${finalAnswer} ${unit}</span>`;
    }

    if (!type.startsWith('rev_')) {
        if (shape === 'square') {
            if (type === 'area') { res = v1 * v1; stepsHTML = generateSteps("Area", `• Side = ${v1}`, `Side × Side`, `• Area = ${v1} × ${v1}`, res.toFixed(2), "sq units"); }
            else { res = 4 * v1; stepsHTML = generateSteps("Perimeter", `• Side = ${v1}`, `4 × Side`, `• Perimeter = 4 × ${v1}`, res.toFixed(2), "units"); }
        }
        else if (shape === 'rectangle') {
            if (type === 'area') { res = v1 * v2; stepsHTML = generateSteps("Area", `• L = ${v1}\n• W = ${v2}`, `L × W`, `• Area = ${v1} × ${v2}`, res.toFixed(2), "sq units"); }
            else { res = 2 * (v1 + v2); stepsHTML = generateSteps("Perimeter", `• L = ${v1}\n• W = ${v2}`, `2 × (L + W)`, `• Perimeter = 2 × (${v1 + v2})`, res.toFixed(2), "units"); }
        }
        else if (shape === 'circle') {
            if (type === 'area') { res = pi * v1 * v1; stepsHTML = generateSteps("Area", `• Radius = ${v1}`, `π × r²`, `• Area = π × (${v1}²)`, res.toFixed(2), "sq units"); }
            else { res = 2 * pi * v1; stepsHTML = generateSteps("Circumference", `• Radius = ${v1}`, `2 × π × r`, `• Circ = 2 × π × ${v1}`, res.toFixed(2), "units"); }
        }
        else if (shape === 'triangle') {
            if (type === 'area') { res = 0.5 * v1 * v2; stepsHTML = generateSteps("Area", `• Base = ${v1}\n• Height = ${v2}`, `½ × B × H`, `• Area = 0.5 × ${v1} × ${v2}`, res.toFixed(2), "sq units"); }
            else if (type === 'area_heron') { let s = (v1 + v2 + v3) / 2; res = Math.sqrt(s * (s - v1) * (s - v2) * (s - v3)); stepsHTML = generateSteps("Area (Heron's Formula)", `• Sides = ${v1}, ${v2}, ${v3}`, `s = (a+b+c)/2\nArea = √(s(s-a)(s-b)(s-c))`, `• s = (${v1}+${v2}+${v3})/2 = ${s}\n• Area = √(${s} × ${s - v1} × ${s - v2} × ${s - v3})`, res.toFixed(2), "sq units"); }
            else { res = v1 + v2 + v3; stepsHTML = generateSteps("Perimeter", `• Sides = ${v1}, ${v2}, ${v3}`, `A + B + C`, `• Per = ${v1} + ${v2} + ${v3}`, res.toFixed(2), "units"); }
        }
        else if (shape === 'parallelogram') {
            if (type === 'area') { res = v1 * v2; stepsHTML = generateSteps("Area", `• Base = ${v1}\n• Height = ${v2}`, `B × H`, `• Area = ${v1} × ${v2}`, res.toFixed(2), "sq units"); }
            else { res = 2 * (v1 + v2); stepsHTML = generateSteps("Perimeter", `• Sides = ${v1}, ${v2}`, `2 × (A + B)`, `• Per = 2 × (${v1 + v2})`, res.toFixed(2), "units"); }
        }
        else if (shape === 'trapezoid') {
            if (type === 'area') { res = 0.5 * (v1 + v2) * v3; stepsHTML = generateSteps("Area", `• B1 = ${v1}, B2 = ${v2}, H = ${v3}`, `½ × (B1 + B2) × H`, `• Area = 0.5 × (${v1 + v2}) × ${v3}`, res.toFixed(2), "sq units"); }
            else { res = v1 + v2 + v3 + v4; stepsHTML = generateSteps("Perimeter", `• Sides = ${v1}, ${v2}, ${v3}, ${v4}`, `A + B + C + D`, `• Per = ${v1} + ${v2} + ${v3} + ${v4}`, res.toFixed(2), "units"); }
        }
        else if (shape === 'rhombus') {
            if (type === 'area') { res = (v1 * v2) / 2; stepsHTML = generateSteps("Area", `• D1 = ${v1}, D2 = ${v2}`, `(D1 × D2) / 2`, `• Area = (${v1} × ${v2}) / 2`, res.toFixed(2), "sq units"); }
            else { res = 4 * v1; stepsHTML = generateSteps("Perimeter", `• Side = ${v1}`, `4 × Side`, `• Perimeter = 4 × ${v1}`, res.toFixed(2), "units"); }
        }
        else if (shape === 'kite') {
            if (type === 'area') { res = (v1 * v2) / 2; stepsHTML = generateSteps("Area", `• D1 = ${v1}, D2 = ${v2}`, `(D1 × D2) / 2`, `• Area = (${v1} × ${v2}) / 2`, res.toFixed(2), "sq units"); }
            else { res = 2 * (v1 + v2); stepsHTML = generateSteps("Perimeter", `• Side A = ${v1}, Side B = ${v2}`, `2 × (A + B)`, `• Perimeter = 2 × (${v1} + ${v2})`, res.toFixed(2), "units"); }
        }
        else if (shape === 'polygon') {
            if (type === 'area') { res = 0.5 * (v1 * v2) * v3; stepsHTML = generateSteps("Area", `• Sides (n) = ${v1}\n• Length (s) = ${v2}\n• Apothem (a) = ${v3}`, `½ × (n×s) × a`, `• Perimeter = ${v1} × ${v2} = ${v1 * v2}\n• Area = 0.5 × ${v1 * v2} × ${v3}`, res.toFixed(2), "sq units"); }
            else { res = v1 * v2; stepsHTML = generateSteps("Perimeter", `• Sides (n) = ${v1}\n• Length (s) = ${v2}`, `n × s`, `• Perimeter = ${v1} × ${v2}`, res.toFixed(2), "units"); }
        }
        else if (shape === 'ellipse') {
            if (type === 'area') { res = pi * v1 * v2; stepsHTML = generateSteps("Area", `• R1 = ${v1}, R2 = ${v2}`, `π × R1 × R2`, `• Area = π × ${v1} × ${v2}`, res.toFixed(2), "sq units"); }
            else {
                res = pi * (3 * (v1 + v2) - Math.sqrt((3 * v1 + v2) * (v1 + 3 * v2)));
                stepsHTML = generateSteps("Perimeter (Ramanujan Approx)", `• R1 = ${v1}, R2 = ${v2}`, `π [3(a+b) - √((3a+b)(a+3b))]`, `• Per = π × [3(${v1 + v2}) - √((${3 * v1 + v2}) × (${v1 + 3 * v2}))]`, res.toFixed(2), "units");
            }
        }
        else if (shape === 'sector') {
            if (type === 'area') { res = (v2 / 360) * pi * v1 * v1; stepsHTML = generateSteps("Area", `• Radius = ${v1}\n• Angle = ${v2}°`, `(θ/360) × πr²`, `• Area = (${v2}/360) × π × (${v1}²)`, res.toFixed(2), "sq units"); }
            else { res = (v2 / 360) * 2 * pi * v1; stepsHTML = generateSteps("Arc Length", `• Radius = ${v1}\n• Angle = ${v2}°`, `(θ/360) × 2πr`, `• Arc = (${v2}/360) × 2 × π × ${v1}`, res.toFixed(2), "units"); }
        }
        else if (shape === 'segment') {
            let rads = v2 * (pi / 180);
            res = 0.5 * v1 * v1 * (rads - Math.sin(rads));
            stepsHTML = generateSteps("Area", `• Radius = ${v1}\n• Angle = ${v2}° (${rads.toFixed(2)} rads)`, `½ r² (θ - sin(θ))`, `• Area = 0.5 × ${v1}² × (${rads.toFixed(2)} - ${Math.sin(rads).toFixed(2)})`, res.toFixed(2), "sq units");
        }
        else if (shape === 'annulus') {
            res = pi * (v1 * v1 - v2 * v2); stepsHTML = generateSteps("Area", `• Outer R = ${v1}\n• Inner r = ${v2}`, `π × (R² - r²)`, `• Area = π × (${v1}² - ${v2}²)`, res.toFixed(2), "sq units");
        }
        else if (shape === 'cube') {
            if (type === 'volume') { res = v1 * v1 * v1; stepsHTML = generateSteps("Volume", `• Side = ${v1}`, `Side³`, `• Vol = ${v1} × ${v1} × ${v1}`, res.toFixed(2), "cu units"); }
            else if (type === 'lateral surface area') { res = 4 * v1 * v1; stepsHTML = generateSteps("LSA", `• Side = ${v1}`, `4 × Side²`, `• LSA = 4 × (${v1}²)`, res.toFixed(2), "sq units"); }
            else { res = 6 * v1 * v1; stepsHTML = generateSteps("TSA", `• Side = ${v1}`, `6 × Side²`, `• TSA = 6 × (${v1}²)`, res.toFixed(2), "sq units"); }
        }
        else if (shape === 'cuboid') {
            if (type === 'volume') { res = v1 * v2 * v3; stepsHTML = generateSteps("Volume", `• L=${v1}, W=${v2}, H=${v3}`, `L × W × H`, `• Vol = ${v1} × ${v2} × ${v3}`, res.toFixed(2), "cu units"); }
            else if (type === 'lateral surface area') { res = 2 * v3 * (v1 + v2); stepsHTML = generateSteps("LSA", `• L=${v1}, W=${v2}, H=${v3}`, `2H(L + W)`, `• LSA = 2(${v3})(${v1} + ${v2})`, res.toFixed(2), "sq units"); }
            else { res = 2 * (v1 * v2 + v1 * v3 + v2 * v3); stepsHTML = generateSteps("TSA", `• L=${v1}, W=${v2}, H=${v3}`, `2(LW + LH + WH)`, `• TSA = 2((${v1}×${v2}) + (${v1}×${v3}) + (${v2}×${v3}))`, res.toFixed(2), "sq units"); }
        }
        else if (shape === 'sphere') {
            if (type === 'volume') { res = (4 / 3) * pi * v1 * v1 * v1; stepsHTML = generateSteps("Volume", `• Radius = ${v1}`, `⁴/₃ × π × r³`, `• Vol = (4/3) × π × (${v1}³)`, res.toFixed(2), "cu units"); }
            else { res = 4 * pi * v1 * v1; stepsHTML = generateSteps("Surface Area", `• Radius = ${v1}`, `4 × π × r²`, `• SA = 4 × π × (${v1}²)`, res.toFixed(2), "sq units"); }
        }
        else if (shape === 'hemisphere') {
            if (type === 'volume') { res = (2 / 3) * pi * v1 * v1 * v1; stepsHTML = generateSteps("Volume", `• Radius = ${v1}`, `²/₃ × π × r³`, `• Vol = (2/3) × π × (${v1}³)`, res.toFixed(2), "cu units"); }
            else if (type === 'curved surface area') { res = 2 * pi * v1 * v1; stepsHTML = generateSteps("Curved SA", `• Radius = ${v1}`, `2 × π × r²`, `• CSA = 2 × π × (${v1}²)`, res.toFixed(2), "sq units"); }
            else { res = 3 * pi * v1 * v1; stepsHTML = generateSteps("Total SA", `• Radius = ${v1}`, `3 × π × r²`, `• TSA = 3 × π × (${v1}²)`, res.toFixed(2), "sq units"); }
        }
        else if (shape === 'cylinder') {
            if (type === 'volume') { res = pi * v1 * v1 * v2; stepsHTML = generateSteps("Volume", `• R=${v1}, H=${v2}`, `π × r² × h`, `• Vol = π × (${v1}²) × ${v2}`, res.toFixed(2), "cu units"); }
            else if (type === 'total surface area') { res = 2 * pi * v1 * (v1 + v2); stepsHTML = generateSteps("TSA", `• R=${v1}, H=${v2}`, `2πr(r + h)`, `• TSA = 2 × π × ${v1} × (${v1 + v2})`, res.toFixed(2), "sq units"); }
            else { res = 2 * pi * v1 * v2; stepsHTML = generateSteps("LSA", `• R=${v1}, H=${v2}`, `2πrh`, `• LSA = 2 × π × ${v1} × ${v2}`, res.toFixed(2), "sq units"); }
        }
        else if (shape === 'cone') {
            if (type === 'volume') { res = (1 / 3) * pi * v1 * v1 * v2; stepsHTML = generateSteps("Volume", `• R=${v1}, H=${v2}`, `⅓ × π × r² × h`, `• Vol = (1/3) × π × (${v1}²) × ${v2}`, res.toFixed(2), "cu units"); }
            else if (type === 'total surface area') { res = pi * v1 * (v1 + v2); stepsHTML = generateSteps("TSA", `• R=${v1}, L=${v2}`, `πr(r + l)`, `• TSA = π × ${v1} × (${v1 + v2})`, res.toFixed(2), "sq units"); }
            else { res = pi * v1 * v2; stepsHTML = generateSteps("LSA", `• R=${v1}, L=${v2}`, `πrl`, `• LSA = π × ${v1} × ${v2}`, res.toFixed(2), "sq units"); }
        }
        else if (shape === 'pyramid') {
            if (type === 'volume') { res = (1 / 3) * v1 * v2; stepsHTML = generateSteps("Volume", `• B.Area = ${v1}, H = ${v2}`, `⅓ × B.Area × H`, `• Vol = (1/3) × ${v1} × ${v2}`, res.toFixed(2), "cu units"); }
            else if (type === 'total surface area') { res = 0.5 * v1 * v2 + v3; stepsHTML = generateSteps("TSA", `• Perim=${v1}, Slant=${v2}, B.Area=${v3}`, `(½ × P × L) + B.Area`, `• TSA = (0.5 × ${v1} × ${v2}) + ${v3}`, res.toFixed(2), "sq units"); }
            else { res = 0.5 * v1 * v2; stepsHTML = generateSteps("LSA", `• Perim=${v1}, Slant=${v2}`, `½ × P × L`, `• LSA = 0.5 × ${v1} × ${v2}`, res.toFixed(2), "sq units"); }
        }
        else if (shape === 'prism') {
            if (type === 'volume') { res = v1 * v2; stepsHTML = generateSteps("Volume", `• B.Area = ${v1}, H = ${v2}`, `B.Area × H`, `• Vol = ${v1} × ${v2}`, res.toFixed(2), "cu units"); }
            else if (type === 'total surface area') { res = v1 * v2 + 2 * v3; stepsHTML = generateSteps("TSA", `• Perim=${v1}, H=${v2}, B.Area=${v3}`, `(P × H) + 2(B.Area)`, `• TSA = (${v1} × ${v2}) + (2 × ${v3})`, res.toFixed(2), "sq units"); }
            else { res = v1 * v2; stepsHTML = generateSteps("LSA", `• Perim=${v1}, H=${v2}`, `P × H`, `• LSA = ${v1} × ${v2}`, res.toFixed(2), "sq units"); }
        }
        else if (shape === 'torus') {
            if (type === 'volume') { res = (pi * v2 * v2) * (2 * pi * v1); stepsHTML = generateSteps("Volume", `• Major R = ${v1}\n• Minor r = ${v2}`, `(π × r²) × (2πR)`, `• Vol = (π × ${v2}²) × (2 × π × ${v1})`, res.toFixed(2), "cu units"); }
            else { res = (2 * pi * v2) * (2 * pi * v1); stepsHTML = generateSteps("Surface Area", `• Major R = ${v1}\n• Minor r = ${v2}`, `(2πr) × (2πR)`, `• SA = (2 × π × ${v2}) × (2 × π × ${v1})`, res.toFixed(2), "sq units"); }
        }
        else if (shape === 'frustum') {
            res = (1 / 3) * pi * v1 * (v2 * v2 + v2 * v3 + v3 * v3); stepsHTML = generateSteps("Volume", `• H = ${v1}, R = ${v2}, r = ${v3}`, `⅓πh(R² + Rr + r²)`, `• Vol = (1/3) × π × ${v1} × (${v2}² + (${v2}×${v3}) + ${v3}²)`, res.toFixed(2), "cu units");
        }
        else if (shape === 'pyramid_frustum') {
            res = (1 / 3) * v1 * (v2 + v3 + Math.sqrt(v2 * v3)); stepsHTML = generateSteps("Volume", `• h = ${v1}, A1 = ${v2}, A2 = ${v3}`, `⅓h(A1 + A2 + √(A1×A2))`, `• Vol = (1/3) × ${v1} × (${v2} + ${v3} + √(${v2}×${v3}))`, res.toFixed(2), "cu units");
        }
        else if (shape === 'ellipsoid') {
            res = (4 / 3) * pi * v1 * v2 * v3; stepsHTML = generateSteps("Volume", `• a=${v1}, b=${v2}, c=${v3}`, `⁴/₃πabc`, `• Vol = (4/3) × π × ${v1} × ${v2} × ${v3}`, res.toFixed(2), "cu units");
        }
        else if (shape === 'hollow_cylinder') {
            if (type === 'volume') { res = pi * v1 * (v2 * v2 - v3 * v3); stepsHTML = generateSteps("Volume", `• H=${v1}, R=${v2}, r=${v3}`, `πh(R² - r²)`, `• Vol = π × ${v1} × (${v2}² - ${v3}²)`, res.toFixed(2), "cu units"); }
            else { res = 2 * pi * (v2 + v3) * (v2 - v3 + v1); stepsHTML = generateSteps("TSA", `• H=${v1}, R=${v2}, r=${v3}`, `2π(R+r)(R-r+h)`, `• TSA = 2π × (${v2 + v3}) × (${v2}-${v3}+${v1})`, res.toFixed(2), "sq units"); }
        }
        else if (shape === 'spherical_cap') {
            if (type === 'volume') { res = (pi * v2 * v2 / 3) * (3 * v1 - v2); stepsHTML = generateSteps("Volume", `• Sphere R = ${v1}, Cap h = ${v2}`, `(πh²/3)(3R - h)`, `• Vol = (π × ${v2}² / 3) × (3(${v1}) - ${v2})`, res.toFixed(2), "cu units"); }
            else { res = 2 * pi * v1 * v2; stepsHTML = generateSteps("Curved Surface Area", `• Sphere R = ${v1}, Cap h = ${v2}`, `2πRh`, `• SA = 2 × π × ${v1} × ${v2}`, res.toFixed(2), "sq units"); }
        }
        else if (shape === 'tetrahedron') {
            if (type === 'volume') { res = (v1 * v1 * v1) / (6 * Math.sqrt(2)); stepsHTML = generateSteps("Volume", `• Edge a = ${v1}`, `a³ / (6√2)`, `• Vol = ${v1}³ / 8.485`, res.toFixed(2), "cu units"); }
            else { res = Math.sqrt(3) * v1 * v1; stepsHTML = generateSteps("Surface Area", `• Edge a = ${v1}`, `√3 × a²`, `• SA = 1.732 × ${v1}²`, res.toFixed(2), "sq units"); }
        }
        else if (shape === 'octahedron') {
            if (type === 'volume') { res = (Math.sqrt(2) / 3) * (v1 * v1 * v1); stepsHTML = generateSteps("Volume", `• Edge a = ${v1}`, `(√2/3) × a³`, `• Vol = 0.471 × ${v1}³`, res.toFixed(2), "cu units"); }
            else { res = 2 * Math.sqrt(3) * v1 * v1; stepsHTML = generateSteps("Surface Area", `• Edge a = ${v1}`, `2√3 × a²`, `• SA = 3.464 × ${v1}²`, res.toFixed(2), "sq units"); }
        }
        else if (shape === 'dodecahedron') {
            if (type === 'volume') { res = ((15 + 7 * Math.sqrt(5)) / 4) * (v1 * v1 * v1); stepsHTML = generateSteps("Volume", `• Edge a = ${v1}`, `((15 + 7√5)/4) × a³`, `• Vol = 7.663 × ${v1}³`, res.toFixed(2), "cu units"); }
            else { res = 3 * Math.sqrt(25 + 10 * Math.sqrt(5)) * (v1 * v1); stepsHTML = generateSteps("Surface Area", `• Edge a = ${v1}`, `3√(25 + 10√5) × a²`, `• SA = 20.645 × ${v1}²`, res.toFixed(2), "sq units"); }
        }
        else if (shape === 'icosahedron') {
            if (type === 'volume') { res = ((5 * (3 + Math.sqrt(5))) / 12) * (v1 * v1 * v1); stepsHTML = generateSteps("Volume", `• Edge a = ${v1}`, `(5(3 + √5)/12) × a³`, `• Vol = 2.181 × ${v1}³`, res.toFixed(2), "cu units"); }
            else { res = 5 * Math.sqrt(3) * (v1 * v1); stepsHTML = generateSteps("Surface Area", `• Edge a = ${v1}`, `5√3 × a²`, `• SA = 8.660 × ${v1}²`, res.toFixed(2), "sq units"); }
        }
    } else {
        // REVERSE MATH ENGINE
        if (type === 'rev_sq_side_area') { res = Math.sqrt(v1); stepsHTML = generateSteps("Find Side (from Area)", `• Area = ${v1}`, `Side = √(Area)`, `• Side = √(${v1})`, res.toFixed(2), "units"); }
        else if (type === 'rev_sq_side_per') { res = v1 / 4; stepsHTML = generateSteps("Find Side (from Perimeter)", `• Perimeter = ${v1}`, `Side = Perimeter / 4`, `• Side = ${v1} / 4`, res.toFixed(2), "units"); }
        else if (type === 'rev_circ_rad_area') { res = Math.sqrt(v1 / pi); stepsHTML = generateSteps("Find Radius (from Area)", `• Area = ${v1}`, `r = √(Area / π)`, `• r = √(${v1} / π)`, res.toFixed(2), "units"); }
        else if (type === 'rev_circ_rad_circ') { res = v1 / (2 * pi); stepsHTML = generateSteps("Find Radius (from Circ)", `• Circ = ${v1}`, `r = Circ / (2π)`, `• r = ${v1} / (2π)`, res.toFixed(2), "units"); }
        else if (type === 'rev_rect_side_area') { res = v1 / v2; stepsHTML = generateSteps("Find Side (from Area)", `• Area = ${v1}\n• Known Side = ${v2}`, `Missing = Area / Known`, `• Missing = ${v1} / ${v2}`, res.toFixed(2), "units"); }
        else if (type === 'rev_rect_side_per') { res = (v1 / 2) - v2; stepsHTML = generateSteps("Find Side (from Perim)", `• Perimeter = ${v1}\n• Known Side = ${v2}`, `Missing = (Perim / 2) - Known`, `• Missing = (${v1} / 2) - ${v2}`, res.toFixed(2), "units"); }
        else if (type === 'rev_tri_base_area' || type === 'rev_para_base_area') { let mult = type === 'rev_tri_base_area' ? 2 : 1; res = (mult * v1) / v2; let formStr = type === 'rev_tri_base_area' ? `Missing = (2 × Area) / Known` : `Missing = Area / Known`; stepsHTML = generateSteps("Find Dim (from Area)", `• Area = ${v1}\n• Known Dim = ${v2}`, formStr, `• Missing = (${mult} × ${v1}) / ${v2}`, res.toFixed(2), "units"); }
        else if (type === 'rev_tri_side_per') { res = v1 - (v2 + v3); stepsHTML = generateSteps("Find Side (from Perim)", `• Perim = ${v1}\n• Sides = ${v2}, ${v3}`, `Missing = Perim - (S1 + S2)`, `• Missing = ${v1} - (${v2 + v3})`, res.toFixed(2), "units"); }
        else if (type === 'rev_para_side_per' || type === 'rev_kite_side_per') { res = (v1 / 2) - v2; stepsHTML = generateSteps("Find Side (from Perim)", `• Perim = ${v1}\n• Known Side = ${v2}`, `Missing = (Perim / 2) - Known`, `• Missing = (${v1} / 2) - ${v2}`, res.toFixed(2), "units"); }
        else if (type === 'rev_trap_h_area') { res = (2 * v1) / (v2 + v3); stepsHTML = generateSteps("Find Height (from Area)", `• Area = ${v1}\n• Bases = ${v2}, ${v3}`, `H = (2 × Area) / (B1 + B2)`, `• H = (2 × ${v1}) / (${v2 + v3})`, res.toFixed(2), "units"); }
        else if (type === 'rev_trap_b_area') { res = ((2 * v1) / v3) - v2; stepsHTML = generateSteps("Find Base (from Area)", `• Area = ${v1}\n• Known Base = ${v2}\n• Height = ${v3}`, `Base = ((2 × Area) / H) - Known Base`, `• Base = ((2 × ${v1}) / ${v3}) - ${v2}`, res.toFixed(2), "units"); }
        else if (type === 'rev_trap_side_per') { res = v1 - v2; stepsHTML = generateSteps("Find Side (from Perim)", `• Perim = ${v1}\n• Sum 3 Sides = ${v2}`, `Side = Perim - Sum(3 sides)`, `• Side = ${v1} - ${v2}`, res.toFixed(2), "units"); }
        else if (type === 'rev_rho_diag_area' || type === 'rev_kite_diag_area') { res = (2 * v1) / v2; stepsHTML = generateSteps("Find Diagonal (from Area)", `• Area = ${v1}\n• Known Diag = ${v2}`, `Diag = (2 × Area) / Known Diag`, `• Diag = (2 × ${v1}) / ${v2}`, res.toFixed(2), "units"); }
        else if (type === 'rev_rho_side_per') { res = v1 / 4; stepsHTML = generateSteps("Find Side (from Perim)", `• Perimeter = ${v1}`, `Side = Perimeter / 4`, `• Side = ${v1} / 4`, res.toFixed(2), "units"); }
        else if (type === 'rev_poly_side_per') { res = v1 / v2; stepsHTML = generateSteps("Find Side (from Perim)", `• Perim = ${v1}\n• n = ${v2}`, `Side = Perim / n`, `• Side = ${v1} / ${v2}`, res.toFixed(2), "units"); }
        else if (type === 'rev_poly_side_area') { res = (2 * v1) / (v2 * v3); stepsHTML = generateSteps("Find Side (from Area)", `• Area = ${v1}\n• n = ${v2}\n• a = ${v3}`, `s = (2 × Area) / (n × a)`, `• s = (2 × ${v1}) / (${v2} × ${v3})`, res.toFixed(2), "units"); }
        else if (type === 'rev_poly_apo_area') { res = (2 * v1) / (v2 * v3); stepsHTML = generateSteps("Find Apothem (from Area)", `• Area = ${v1}\n• n = ${v2}\n• s = ${v3}`, `a = (2 × Area) / (n × s)`, `• a = (2 × ${v1}) / (${v2} × ${v3})`, res.toFixed(2), "units"); }
        else if (type === 'rev_ell_rad_area') { res = v1 / (pi * v2); stepsHTML = generateSteps("Find Radius (from Area)", `• Area = ${v1}\n• Known Rad = ${v2}`, `R = Area / (π × R_known)`, `• R = ${v1} / (π × ${v2})`, res.toFixed(2), "units"); }

        else if (type === 'rev_sec_rad_area') { res = Math.sqrt((v1 * 360) / (v2 * pi)); stepsHTML = generateSteps("Find Radius (from Area)", `• Area = ${v1}\n• Angle = ${v2}°`, `r = √((360 × Area) / (θπ))`, `• r = √((${v1} × 360) / (${v2} × π))`, res.toFixed(2), "units"); }
        else if (type === 'rev_sec_ang_area') { res = (v1 * 360) / (pi * v2 * v2); stepsHTML = generateSteps("Find Angle (from Area)", `• Area = ${v1}\n• Radius = ${v2}`, `θ = (360 × Area) / (πr²)`, `• θ = (${v1} × 360) / (π × ${v2}²)`, res.toFixed(2), "degrees"); }
        else if (type === 'rev_sec_rad_arc') { res = (v1 * 360) / (v2 * 2 * pi); stepsHTML = generateSteps("Find Radius (from Arc)", `• Arc = ${v1}\n• Angle = ${v2}°`, `r = (360 × Arc) / (2πθ)`, `• r = (${v1} × 360) / (2π × ${v2})`, res.toFixed(2), "units"); }
        else if (type === 'rev_sec_ang_arc') { res = (v1 * 360) / (2 * pi * v2); stepsHTML = generateSteps("Find Angle (from Arc)", `• Arc = ${v1}\n• Radius = ${v2}`, `θ = (360 × Arc) / (2πr)`, `• θ = (${v1} × 360) / (2π × ${v2})`, res.toFixed(2), "degrees"); }

        else if (type === 'rev_ann_R_area') { res = Math.sqrt((v1 / pi) + (v2 * v2)); stepsHTML = generateSteps("Find Outer R (from Area)", `• Area = ${v1}\n• Inner r = ${v2}`, `R = √((Area/π) + r²)`, `• R = √((${v1}/π) + ${v2}²)`, res.toFixed(2), "units"); }
        else if (type === 'rev_ann_r_area') { res = Math.sqrt((v2 * v2) - (v1 / pi)); stepsHTML = generateSteps("Find Inner r (from Area)", `• Area = ${v1}\n• Outer R = ${v2}`, `r = √(R² - (Area/π))`, `• r = √(${v2}² - (${v1}/π))`, res.toFixed(2), "units"); }

        else if (type === 'rev_cube_side_vol') { res = Math.cbrt(v1); stepsHTML = generateSteps("Find Side (from Vol)", `• Volume = ${v1}`, `Side = ∛(Vol)`, `• Side = ∛(${v1})`, res.toFixed(2), "units"); }
        else if (type === 'rev_cube_side_lsa') { res = Math.sqrt(v1 / 4); stepsHTML = generateSteps("Find Side (from LSA)", `• LSA = ${v1}`, `Side = √(LSA / 4)`, `• Side = √(${v1} / 4)`, res.toFixed(2), "units"); }
        else if (type === 'rev_cube_side_tsa') { res = Math.sqrt(v1 / 6); stepsHTML = generateSteps("Find Side (from TSA)", `• TSA = ${v1}`, `Side = √(TSA / 6)`, `• Side = √(${v1} / 6)`, res.toFixed(2), "units"); }

        else if (type === 'rev_cuboid_side_vol') { res = v1 / (v2 * v3); stepsHTML = generateSteps("Find Dim (from Vol)", `• Volume = ${v1}\n• Knowns = ${v2}, ${v3}`, `Missing = Vol / (K1 × K2)`, `• Missing = ${v1} / (${v2} × ${v3})`, res.toFixed(2), "units"); }
        else if (type === 'rev_cuboid_side_lsa') { res = v1 / (2 * (v2 + v3)); stepsHTML = generateSteps("Find Height (from LSA)", `• LSA = ${v1}\n• L = ${v2}\n• W = ${v3}`, `H = LSA / (2(L+W))`, `• H = ${v1} / (2(${v2 + v3}))`, res.toFixed(2), "units"); }
        else if (type === 'rev_cuboid_side_tsa') { res = ((v1 / 2) - (v2 * v3)) / (v2 + v3); stepsHTML = generateSteps("Find Dim (from TSA)", `• TSA = ${v1}\n• Knowns = ${v2}, ${v3}`, `H = ((TSA/2) - (L×W)) / (L+W)`, `• H = ((${v1}/2) - (${v2 * v3})) / (${v2 + v3})`, res.toFixed(2), "units"); }

        else if (type === 'rev_sph_rad_vol' || type === 'rev_hemi_rad_vol') { let div = type === 'rev_sph_rad_vol' ? 4 : 2; res = Math.cbrt((v1 * 3) / (div * pi)); stepsHTML = generateSteps("Find Radius (from Vol)", `• Volume = ${v1}`, `r = ∛((3 × V) / (${div}π))`, `• r = ∛((3 × ${v1}) / ${(div * pi).toFixed(3)})`, res.toFixed(2), "units"); }
        else if (type === 'rev_sph_rad_sa' || type === 'rev_hemi_rad_csa' || type === 'rev_hemi_rad_tsa') {
            let div = type === 'rev_sph_rad_sa' ? 4 : (type === 'rev_hemi_rad_csa' ? 2 : 3);
            res = Math.sqrt(v1 / (div * pi));
            stepsHTML = generateSteps("Find Radius (from Area)", `• Area = ${v1}`, `r = √(Area / ${div}π)`, `• r = √(${v1} / ${(div * pi).toFixed(3)})`, res.toFixed(2), "units");
        }

        else if (type === 'rev_cyl_height_vol') { res = v1 / (pi * v2 * v2); stepsHTML = generateSteps("Find Height (from Vol)", `• Volume = ${v1}\n• Radius = ${v2}`, `h = Vol / (π × r²)`, `• h = ${v1} / (π × ${v2 * v2})`, res.toFixed(2), "units"); }
        else if (type === 'rev_cyl_rad_vol') { res = Math.sqrt(v1 / (pi * v2)); stepsHTML = generateSteps("Find Radius (from Vol)", `• Volume = ${v1}\n• Height = ${v2}`, `r = √(Vol / (π × h))`, `• r = √(${v1} / (π × ${v2}))`, res.toFixed(2), "units"); }
        else if (type === 'rev_cyl_height_lsa') { res = v1 / (2 * pi * v2); stepsHTML = generateSteps("Find Height (from LSA)", `• LSA = ${v1}\n• Radius = ${v2}`, `h = LSA / (2πr)`, `• h = ${v1} / (2π × ${v2})`, res.toFixed(2), "units"); }
        else if (type === 'rev_cyl_rad_lsa') { res = v1 / (2 * pi * v2); stepsHTML = generateSteps("Find Radius (from LSA)", `• LSA = ${v1}\n• Height = ${v2}`, `r = LSA / (2πh)`, `• r = ${v1} / (2π × ${v2})`, res.toFixed(2), "units"); }
        else if (type === 'rev_cyl_rad_tsa') {
            let a = 2 * pi; let b = 2 * pi * v2; let c = -v1;
            res = (-b + Math.sqrt(b * b - 4 * a * c)) / (2 * a);
            stepsHTML = generateSteps("Find Radius (from TSA)", `• TSA = ${v1}\n• Height = ${v2}`, `Quadratic: 2πr² + 2πhr - TSA = 0`, `• a=6.28, b=${b.toFixed(2)}, c=-${v1}\n• r = (-b + √(b² - 4ac)) / 2a`, res.toFixed(2), "units");
        }

        else if (type === 'rev_cone_h_vol') { res = (3 * v1) / (pi * v2 * v2); stepsHTML = generateSteps("Find Height (from Vol)", `• Volume = ${v1}\n• Radius = ${v2}`, `h = (3 × Vol) / (π × r²)`, `• h = (3 × ${v1}) / (π × ${v2 * v2})`, res.toFixed(2), "units"); }
        else if (type === 'rev_cone_r_vol') { res = Math.sqrt((3 * v1) / (pi * v2)); stepsHTML = generateSteps("Find Radius (from Vol)", `• Volume = ${v1}\n• Height = ${v2}`, `r = √((3 × Vol) / (π × h))`, `• r = √((3 × ${v1}) / (π × ${v2}))`, res.toFixed(2), "units"); }
        else if (type === 'rev_cone_l_lsa') { res = v1 / (pi * v2); stepsHTML = generateSteps("Find Slant (from LSA)", `• LSA = ${v1}\n• Radius = ${v2}`, `l = LSA / (π × r)`, `• l = ${v1} / (π × ${v2})`, res.toFixed(2), "units"); }
        else if (type === 'rev_cone_r_lsa') { res = v1 / (pi * v2); stepsHTML = generateSteps("Find Radius (from LSA)", `• LSA = ${v1}\n• Slant = ${v2}`, `r = LSA / (π × l)`, `• r = ${v1} / (π × ${v2})`, res.toFixed(2), "units"); }
        else if (type === 'rev_cone_r_tsa') {
            let a = pi; let b = pi * v2; let c = -v1;
            res = (-b + Math.sqrt(b * b - 4 * a * c)) / (2 * a);
            stepsHTML = generateSteps("Find Radius (from TSA)", `• TSA = ${v1}\n• Slant = ${v2}`, `Quadratic: πr² + πlr - TSA = 0`, `• a=3.14, b=${b.toFixed(2)}, c=-${v1}\n• r = (-b + √(b² - 4ac)) / 2a`, res.toFixed(2), "units");
        }

        else if (type === 'rev_pyr_h_vol' || type === 'rev_prism_h_vol') { let mult = type === 'rev_pyr_h_vol' ? 3 : 1; res = (mult * v1) / v2; let formStr = type === 'rev_pyr_h_vol' ? `H = (3 × Vol) / B.Area` : `H = Vol / B.Area`; stepsHTML = generateSteps("Find Height (from Vol)", `• Volume = ${v1}\n• Base Area = ${v2}`, formStr, `• H = (${mult} × ${v1}) / ${v2}`, res.toFixed(2), "units"); }
        else if (type === 'rev_pyr_ba_vol' || type === 'rev_prism_ba_vol') { let mult = type === 'rev_pyr_ba_vol' ? 3 : 1; res = (mult * v1) / v2; let formStr = type === 'rev_pyr_ba_vol' ? `B.Area = (3 × Vol) / H` : `B.Area = Vol / H`; stepsHTML = generateSteps("Find Base Area (from Vol)", `• Volume = ${v1}\n• Height = ${v2}`, formStr, `• B.Area = (${mult} × ${v1}) / ${v2}`, res.toFixed(2), "sq units"); }

        else if (type === 'rev_pyr_l_lsa') { res = (2 * v1) / v2; stepsHTML = generateSteps("Find Slant (from LSA)", `• LSA = ${v1}\n• P = ${v2}`, `Slant = (2 × LSA) / P`, `• L = (2 × ${v1}) / ${v2}`, res.toFixed(2), "units"); }
        else if (type === 'rev_pyr_p_lsa') { res = (2 * v1) / v2; stepsHTML = generateSteps("Find Perim (from LSA)", `• LSA = ${v1}\n• Slant = ${v2}`, `Perim = (2 × LSA) / Slant`, `• P = (2 × ${v1}) / ${v2}`, res.toFixed(2), "units"); }
        else if (type === 'rev_pyr_ba_tsa') { res = v1 - v2; stepsHTML = generateSteps("Find Base Area (from TSA)", `• TSA = ${v1}\n• LSA = ${v2}`, `B.Area = TSA - LSA`, `• B.Area = ${v1} - ${v2}`, res.toFixed(2), "sq units"); }

        else if (type === 'rev_prism_h_lsa') { res = v1 / v2; stepsHTML = generateSteps("Find Height (from LSA)", `• LSA = ${v1}\n• Perim = ${v2}`, `H = LSA / P`, `• H = ${v1} / ${v2}`, res.toFixed(2), "units"); }
        else if (type === 'rev_prism_ba_tsa') { res = (v1 - v2) / 2; stepsHTML = generateSteps("Find Base Area (from TSA)", `• TSA = ${v1}\n• LSA = ${v2}`, `B.Area = (TSA - LSA) / 2`, `• B.Area = (${v1} - ${v2}) / 2`, res.toFixed(2), "sq units"); }

        else if (type === 'rev_torus_R_vol') { res = v1 / (2 * pi * pi * v2 * v2); stepsHTML = generateSteps("Find Major Radius (from Vol)", `• Volume = ${v1}\n• Minor r = ${v2}`, `R = Vol / (2π²r²)`, `• R = ${v1} / (2π² × ${v2}²)`, res.toFixed(2), "units"); }
        else if (type === 'rev_torus_r_vol') { res = Math.sqrt(v1 / (2 * pi * pi * v2)); stepsHTML = generateSteps("Find Minor Radius (from Vol)", `• Volume = ${v1}\n• Major R = ${v2}`, `r = √(Vol / (2π²R))`, `• r = √(${v1} / (2π² × ${v2}))`, res.toFixed(2), "units"); }
        else if (type === 'rev_torus_R_sa') { res = v1 / (4 * pi * pi * v2); stepsHTML = generateSteps("Find Major Radius (from SA)", `• SA = ${v1}\n• Minor r = ${v2}`, `R = SA / (4π²r)`, `• R = ${v1} / (4π² × ${v2})`, res.toFixed(2), "units"); }
        else if (type === 'rev_torus_r_sa') { res = v1 / (4 * pi * pi * v2); stepsHTML = generateSteps("Find Minor Radius (from SA)", `• SA = ${v1}\n• Major R = ${v2}`, `r = SA / (4π²R)`, `• r = ${v1} / (4π² × ${v2})`, res.toFixed(2), "units"); }

        else if (type === 'rev_frust_h_vol') { res = (3 * v1) / (pi * (v2 * v2 + v2 * v3 + v3 * v3)); stepsHTML = generateSteps("Find Height (from Vol)", `• Vol = ${v1}, R = ${v2}, r = ${v3}`, `h = 3V / (π(R² + Rr + r²))`, `• h = (3 × ${v1}) / (π × (${v2}² + ${v2}×${v3} + ${v3}²))`, res.toFixed(2), "units"); }
        else if (type === 'rev_ellip_a_vol') { res = (3 * v1) / (4 * pi * v2 * v3); stepsHTML = generateSteps("Find Missing Axis", `• Vol = ${v1}\n• Axes = ${v2}, ${v3}`, `Axis = 3V / (4πbc)`, `• Axis = (3 × ${v1}) / (4π × ${v2} × ${v3})`, res.toFixed(2), "units"); }
        else if (type === 'rev_hcyl_h_vol') { res = v1 / (pi * (v2 * v2 - v3 * v3)); stepsHTML = generateSteps("Find Height (from Vol)", `• Vol = ${v1}, R = ${v2}, r = ${v3}`, `h = V / (π(R² - r²))`, `• h = ${v1} / (π × (${v2}² - ${v3}²))`, res.toFixed(2), "units"); }

        else if (type === 'rev_platonic_edge_vol') {
            let coeff = shape === 'tetrahedron' ? (6 * Math.sqrt(2)) : shape === 'octahedron' ? (3 / Math.sqrt(2)) : shape === 'dodecahedron' ? (4 / (15 + 7 * Math.sqrt(5))) : (12 / (5 * (3 + Math.sqrt(5))));
            res = Math.cbrt(v1 * coeff);
            stepsHTML = generateSteps("Find Edge (from Vol)", `• Volume = ${v1}`, `a = ∛(Vol × Coeff)`, `• a = ∛(${v1} × ${coeff.toFixed(3)})`, res.toFixed(2), "units");
        }
        else if (type === 'rev_platonic_edge_sa') {
            let coeff = shape === 'tetrahedron' ? Math.sqrt(3) : shape === 'octahedron' ? (2 * Math.sqrt(3)) : shape === 'dodecahedron' ? (3 * Math.sqrt(25 + 10 * Math.sqrt(5))) : (5 * Math.sqrt(3));
            res = Math.sqrt(v1 / coeff);
            stepsHTML = generateSteps("Find Edge (from SA)", `• SA = ${v1}`, `a = √(SA / Coeff)`, `• a = √(${v1} / ${coeff.toFixed(3)})`, res.toFixed(2), "units");
        }
    }

    if (isNaN(res) || !isFinite(res) || res <= 0) {
        display.innerText = "Error";
        resetStepsUI();
        return;
    }

    let historyTitle = cleanShapeName;
    if (type.startsWith('rev_')) historyTitle += " (Rev)";
    calcHistory.push({ title: historyTitle, result: res.toFixed(2) });

    if (typeof updateHistoryUI === "function") updateHistoryUI();

    currentStepsRawText = rawText;
    document.getElementById('stepsText').innerHTML = stepsHTML;

    const stepsBtn = document.getElementById('showStepsBtn');
    stepsBtn.innerText = "📄 Show Step-by-Step";
    document.getElementById('stepsPanel').style.display = 'none';
    stepsBtn.style.display = 'block';
    gsap.fromTo(stepsBtn, { opacity: 0 }, { opacity: 1, duration: 0.5 });

    let currentVal = { val: parseFloat(display.innerText) || 0 };
    gsap.to(currentVal, {
        val: res,
        duration: 1.2,
        ease: "power3.out",
        onUpdate: () => {
            display.innerText = Number.isInteger(currentVal.val) ? Math.round(currentVal.val) : currentVal.val.toFixed(2);
        }
    });
}
