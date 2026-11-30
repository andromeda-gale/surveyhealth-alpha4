// SurveyHealth Export page interactions. By mika
const ASSETS = {
    patientPhoto: "../calendar-landing/profileimages/patientprofile.png",
    therapistPhoto: "../calendar-landing/profileimages/doctorplaceholder.png",
    moodCalendar: "calendar.png"
};

// The supplied calendar page lists the name and email below.
const PROFILE = {
    name: "Sam Pel",
    email: "Sam.Pel@gmail.com",
    photo: ASSETS.patientPhoto
};

const THERAPIST = {
    name: "Dr. Test Ya",
    email: "test.ya@surveyhealth.com",
    photo: ASSETS.therapistPhoto
};

const menuButton = document.getElementById("menu-toggle");
const dropdown = document.getElementById("site-menu");
const consent = document.getElementById("consent");
const recipientControls = document.getElementById("recipient-controls");
const addRecipientButton = document.getElementById("addRecipient");
const recipientButton = document.getElementById("recipient");
const helpText = document.getElementById("recipient-help");
const statusMessage = document.getElementById("status-message");

let recipientAdded = false;
let previewCalendarUrl = null;
let previewProfileUrl = null;

function toggleMenu() {
    const isOpen = dropdown.classList.toggle("open");
    menuButton.classList.toggle("change", isOpen);
    menuButton.setAttribute("aria-expanded", String(isOpen));
    menuButton.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
}

menuButton.addEventListener("click", toggleMenu);

document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && dropdown.classList.contains("open")) {
        dropdown.classList.remove("open");
        menuButton.classList.remove("change");
        menuButton.setAttribute("aria-expanded", "false");
        menuButton.setAttribute("aria-label", "Open navigation menu");
        menuButton.focus();
    }
});

function updateRecipientControls() {
    recipientControls.hidden = !consent.checked;
    if (!consent.checked) {
        recipientAdded = false;
        recipientButton.hidden = true;
        addRecipientButton.hidden = false;
        helpText.textContent = "Check the consent box to choose a recipient.";
    } else if (recipientAdded) {
        recipientButton.hidden = false;
        addRecipientButton.hidden = true;
        helpText.textContent = "Recipient added. Select the recipient card to remove them.";
    } else {
        recipientButton.hidden = true;
        addRecipientButton.hidden = false;
        helpText.textContent = "Add Dr. Test Ya as the report recipient.";
    }
}

consent.addEventListener("change", function () {
    updateRecipientControls();
    updatePreview();
});

addRecipientButton.addEventListener("click", function () {
    if (!consent.checked) return;
    recipientAdded = true;
    updateRecipientControls();
    updatePreview();
    recipientButton.focus();
});

recipientButton.addEventListener("click", function () {
    recipientAdded = false;
    updateRecipientControls();
    updatePreview();
    addRecipientButton.focus();
});

function selectedSections() {
    return Array.from(document.querySelectorAll(".include-check:checked"))
        .map(function (checkbox) { return checkbox.value; });
}

function formattedDate(inputId) {
    const value = document.getElementById(inputId).value;
    if (!value) return "Not selected";
    const date = new Date(value + "T00:00:00");
    return date.toLocaleDateString("en-US");
}

function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, function (character) {
        return ({
            "&": "&amp;", "<": "&lt;", ">": "&gt;",
            '"': "&quot;", "'": "&#39;"
        })[character];
    });
}

function buildPreviewDocument() {
    const sections = selectedSections();
    const includeCalendar = sections.includes("Mood Calendar");
    const includeProfile = sections.includes("Profile information");
    const start = formattedDate("startDate");
    const end = formattedDate("endDate");

    let body = `
      <header><h1>SurveyHealth</h1><p>Symptom and mood summary</p></header>
      <p class="date-range">Report period: ${escapeHtml(start)} – ${escapeHtml(end)}</p>
    `;

    if (includeProfile) {
        body += `
          <section>
            <h2>Profile information</h2>
            <div class="profile">
              <img src="${ASSETS.patientPhoto}" alt="Profile picture for Sam Pel">
              <div><h3>${escapeHtml(PROFILE.name)}</h3>
              <p>${escapeHtml(PROFILE.email)}</p></div>
            </div>
          </section>`;
    }

    if (includeCalendar) {
        body += `
          <section>
            <h2>Mood Calendar</h2>
            <img class="calendar-image" src="${ASSETS.moodCalendar}" alt="Mood calendar">
          </section>`;
    }

    if (sections.includes("Comments")) {
        body += `<section><h2>Comments</h2><p>No comments were provided for this prototype preview.</p></section>`;
    }

    if (sections.length === 0) {
        body += `<p class="empty">Select one or more report sections to preview them here.</p>`;
    }

    return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        *{box-sizing:border-box} body{margin:0;padding:26px;background:#fff;color:#111;
        font-family:Arial,sans-serif;font-size:14px} header{border-bottom:2px solid #413EA8;
        padding-bottom:12px} h1{margin:0;color:#413EA8;font-size:25px} header p{margin:5px 0}
        h2{font-size:18px;color:#413EA8;border-bottom:1px solid #aaa;padding-bottom:5px}
        section{margin-top:22px;break-inside:avoid}.date-range{margin-top:16px}
        .profile{display:flex;align-items:center;gap:14px}.profile img{width:72px;height:72px;
        border-radius:50%;object-fit:cover}.calendar-image{display:block;max-width:100%;max-height:360px;
        object-fit:contain;object-position:left top}.empty{margin-top:30px;color:#333}
      </style></head><body>${body}</body></html>`;
}

function updatePreview() {
    const frame = document.getElementById("pdfPreview");
    frame.srcdoc = buildPreviewDocument();
}

async function imageToDataUrl(path) {
    return new Promise(function (resolve, reject) {
        const image = new Image();
        image.onload = function () {
            const canvas = document.createElement("canvas");
            canvas.width = image.naturalWidth;
            canvas.height = image.naturalHeight;
            const context = canvas.getContext("2d");
            context.drawImage(image, 0, 0);
            resolve({
                data: canvas.toDataURL("image/png"),
                width: image.naturalWidth,
                height: image.naturalHeight
            });
        };
        image.onerror = function () {
            reject(new Error("Could not load image: " + path));
        };
        image.src = path;
    });
}

function addImageFit(doc, imageData, x, y, maxWidth, maxHeight) {
    const ratio = Math.min(maxWidth / imageData.width, maxHeight / imageData.height);
    const width = imageData.width * ratio;
    const height = imageData.height * ratio;
    doc.addImage(imageData.data, "PNG", x, y, width, height);
    return { width: width, height: height };
}

async function exportPdf() {
    const status = statusMessage;
    if (!window.jspdf || !window.jspdf.jsPDF) {
        status.textContent = "PDF library could not load. Check your internet connection and try again.";
        return;
    }

    const sections = selectedSections();
    if (sections.length === 0) {
        status.textContent = "Select at least one section to include in the PDF.";
        return;
    }

    const start = formattedDate("startDate");
    const end = formattedDate("endDate");
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit: "pt", format: "letter" });
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 48;
    let y = 58;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.setTextColor(65, 62, 168);
    doc.text("SurveyHealth", margin, y);
    y += 24;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(12);
    doc.setTextColor(20, 20, 20);
    doc.text("Report period: " + start + " - " + end, margin, y);
    y += 28;

    if (sections.includes("Profile information")) {
        doc.setFont("helvetica", "bold");
        doc.setFontSize(16);
        doc.setTextColor(65, 62, 168);
        doc.text("Profile information", margin, y);
        y += 14;
        try {
            const profileImage = await imageToDataUrl(PROFILE.photo);
            addImageFit(doc, profileImage, margin, y, 76, 76);
            doc.setTextColor(20, 20, 20);
            doc.setFont("helvetica", "bold");
            doc.setFontSize(13);
            doc.text(PROFILE.name, margin + 90, y + 25);
            doc.setFont("helvetica", "normal");
            doc.setFontSize(11);
            doc.text(PROFILE.email, margin + 90, y + 45);
            y += 94;
        } catch (error) {
            doc.setFont("helvetica", "normal");
            doc.setFontSize(11);
            doc.setTextColor(150, 0, 0);
            doc.text("Profile picture could not be loaded. Check the profile image path.", margin, y + 20);
            y += 38;
        }
        y += 12;
    }

    if (sections.includes("Mood Calendar")) {
        if (y > 560) { doc.addPage(); y = 58; }
        doc.setFont("helvetica", "bold");
        doc.setFontSize(16);
        doc.setTextColor(65, 62, 168);
        doc.text("Mood Calendar", margin, y);
        y += 14;
        try {
            const calendarImage = await imageToDataUrl(ASSETS.moodCalendar);
            addImageFit(doc, calendarImage, margin, y, pageWidth - margin * 2, 420);
        } catch (error) {
            doc.setFont("helvetica", "normal");
            doc.setFontSize(11);
            doc.setTextColor(150, 0, 0);
            doc.text("calendar.png could not be loaded. Place it at ../Landing/calendar.png.", margin, y + 20);
        }
        y += 440;
    }

    if (sections.includes("Comments")) {
        if (y > 700) { doc.addPage(); y = 58; }
        doc.setFont("helvetica", "bold");
        doc.setFontSize(16);
        doc.setTextColor(65, 62, 168);
        doc.text("Comments", margin, y);
        y += 22;
        doc.setFont("helvetica", "normal");
        doc.setFontSize(11);
        doc.setTextColor(20, 20, 20);
        doc.text("No comments were provided for this prototype.", margin, y);
    }

    doc.save("SurveyHealth-report.pdf");
    status.textContent = "Your PDF report has been created.";
}

document.querySelectorAll(".include-check").forEach(function (checkbox) {
    checkbox.addEventListener("change", updatePreview);
});
document.getElementById("startDate").addEventListener("change", updatePreview);
document.getElementById("endDate").addEventListener("change", updatePreview);
document.getElementById("export-button").addEventListener("click", exportPdf);
document.getElementById("back-button").addEventListener("click", function () {
    window.location.href = "../calendar-landing/calendar-landing.html";
});

updateRecipientControls();
updatePreview();
