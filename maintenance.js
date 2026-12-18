// =============================================================
// maintenance.js - the brain of the Maintenance page
// It lets you pick equipment, log services, see the history,
// and search for fixes and manuals.
// =============================================================
 
 
// ----- 1. LOAD THE SAVED EQUIPMENT -----
// the same list the main page saved (or an empty list if there is none)
const equipmentlist = JSON.parse(localStorage.getItem("equipmentlist")) || [];
const equipmentSelect = document.getElementById("equipment-select"); // the drop-down
 
 
// join the location parts that were filled in, e.g. "123 Main Street, 1C, Kitchen"
function locationText(item) {
    const parts = [item.property, item.unit, item.room]; // the three location boxes
    return parts.filter(function(part) {
        return part; // keep only the ones that aren't empty
    }).join(", "); // glue them together with a comma
}
 
// the words shown in the drop-down, e.g. "Dishwasher (FDPC4221AS) - 123 Main Street, 1C"
function optionText(item) {
    let text = item.name + " (" + item.modelNumber + ")";
    const place = locationText(item);
    if (place) {
        text += " - " + place;
    }
    return text;
}
 
 
// ----- 2. FILL THE DROP-DOWN -----
// one option for every piece of equipment
equipmentlist.forEach(function(item, index){
    const option = document.createElement("option"); // make a new choice
    option.value = index; // hidden number: its position in the list (0, 1, 2 ...)
    option.textContent = optionText(item); // what people see, e.g. Dishwasher (FDPC4221AS) - 123 Main Street, 1C
    equipmentSelect.appendChild(option); // add it to the drop-down
});
 
// if we came here by tapping a card on the main page, pick that item
const pickedIndex = window.location.hash.replace("#", ""); // e.g. "#2" becomes "2"
if (pickedIndex !== "" && equipmentlist[pickedIndex]) {
    equipmentSelect.value = pickedIndex; // choose it in the drop-down
}
 
 
// ----- 3. SHOW THE PHOTO OF THE CHOSEN EQUIPMENT -----
const equipmentPhoto = document.getElementById("equipment-photo"); // the picture under the drop-down
 
function showPhoto() {
    // equipmentSelect.value is the index of the chosen option,
    // so this picks that item out of the list
    const chosen = equipmentlist[equipmentSelect.value];
    if (chosen && chosen.photo) { // && = "and": there is an item AND it has a photo
        equipmentPhoto.src = chosen.photo; // show its photo
        equipmentPhoto.style.display = "block"; // make the picture visible
    } else {
        equipmentPhoto.removeAttribute("src"); // no photo, so clear it
        equipmentPhoto.style.display = "none"; // and hide the empty picture
    }
}
 
showPhoto(); // show the photo when the page opens
equipmentSelect.addEventListener("change", showPhoto); // and again whenever a different item is picked
 
 
// ----- 4. SHOW THE SERVICE HISTORY -----
const historyArea = document.getElementById("service-history"); // the list under "Service history"
const nextDueText = document.getElementById("next-due"); // the "Next service due" text
 
// work out how far away a date is, in plain words
function dueText(dateText) {
    const due = new Date(dateText + "T00:00"); // the due date, at midnight
    const today = new Date(); // right now
    today.setHours(0, 0, 0, 0); // move "today" back to midnight too, so we only compare days
    const days = Math.round((due - today) / 86400000); // 86400000 = milliseconds in one day
 
    if (days > 1) {
        return "due in " + days + " days";
    } else if (days === 1) {
        return "due tomorrow";
    } else if (days === 0) {
        return "due TODAY";
    } else {
        return "OVERDUE by " + (-days) + " days";
    }
}
 
function showHistory() {
    historyArea.innerHTML = ""; // wipe the old history first
    const chosen = equipmentlist[equipmentSelect.value]; // the item picked in the drop-down
    // show the next service date for this item (or nothing if there isn't one)
    if (chosen && chosen.nextService) {
        nextDueText.textContent = "Next service " + dueText(chosen.nextService);
    } else {
        nextDueText.textContent = "";
    }
    // ! = "not". If there's no item, or it has no services yet, say so and stop.
    if (!chosen || !chosen.services) {
        historyArea.textContent = "No service logged yet.";
        return;
    }
    // one card for every service
    chosen.services.forEach(function(service, index) {
        const row = document.createElement("li"); // make a new card
        row.textContent = service.date + " - " + service.notes + " - cost: " + service.cost; // write the details
 
        // the extra details, hidden until the card is tapped
        const info = document.createElement("div");
        info.className = "service-info"; // so styles.css can style it
        info.style.display = "none"; // start hidden
 
        // only list the details that were filled in
        const lines = [];
        if (service.next) {
            lines.push("Next service due: " + service.next);
        }
        if (service.who) {
            lines.push("Done by: " + service.who);
        }
        if (service.parts) {
            lines.push("Parts used: " + service.parts);
        }
        if (service.extra) {
            lines.push("Notes: " + service.extra);
        }
        if (lines.length === 0) {
            lines.push("No more details for this service.");
        }
        const detailsText = document.createElement("p");
        detailsText.textContent = lines.join("\n"); // "\n" = start a new line
        info.appendChild(detailsText);
 
        // a blue Edit button: puts this service back into the form above
        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.className = "edit-service"; // so styles.css can make it blue
        editButton.addEventListener("click", function(event) {
            event.stopPropagation(); // don't let this tap also open/close the card
            startEditService(index);
        });
        info.appendChild(editButton);
 
        // a red Delete button
        const deleteButton = document.createElement("button"); // make a button
        deleteButton.textContent = "Delete"; // the words on the button
        deleteButton.addEventListener("click", function(event) {
            event.stopPropagation(); // don't let this tap also open/close the card
            if (!confirm("Delete this service record?")) {
                return; // they pressed Cancel, so stop
            }
            chosen.services.splice(index, 1); // remove 1 service at this position
            updateNextService(chosen); // the reminder may have changed
            localStorage.setItem("equipmentlist", JSON.stringify(equipmentlist)); // save everything
            cancelEditService(); // in case this one was being edited
            showHistory(); // redraw the history
        });
        info.appendChild(deleteButton);
 
        row.appendChild(info); // put the hidden details (and buttons) under the card text
 
        // tap the card to show or hide the details
        row.addEventListener("click", function() {
            if (info.style.display === "none") {
                info.style.display = "block"; // show
            } else {
                info.style.display = "none"; // hide
            }
        });
 
        historyArea.appendChild(row); // put the card on the page
    });
}
 
showHistory(); // show the history when the page opens
 
 
// ----- 4b. SHOW THE UNITS THIS ITEM REPLACED -----
const replacedArea = document.getElementById("replaced-area"); // the whole "Replaced units" part
const replacedList = document.getElementById("replaced-list"); // the list inside it
 
function showReplaced() {
    replacedList.innerHTML = ""; // wipe the old list first
    const chosen = equipmentlist[equipmentSelect.value];
    // no item, or it never replaced anything: hide the whole part
    if (!chosen || !chosen.replacedUnits || chosen.replacedUnits.length === 0) {
        replacedArea.style.display = "none";
        return;
    }
    replacedArea.style.display = "block";
 
    // one card for every old unit
    chosen.replacedUnits.forEach(function(old) {
        const services = old.services || []; // its services (or an empty list)
        const row = document.createElement("li");
        row.textContent = old.name + " (" + old.modelNumber + ") - " + old.installDate +
            " to " + old.replacedOn + " - " + services.length + " services";
 
        // its service history, hidden until the card is tapped
        const info = document.createElement("div");
        info.className = "service-info"; // same look as the service details
        info.style.display = "none";
        const lines = [];
        services.forEach(function(service) {
            lines.push(service.date + " - " + service.notes + " - cost: " + service.cost);
        });
        if (lines.length === 0) {
            lines.push("No services were logged for this unit.");
        }
        info.textContent = lines.join("\n");
        row.appendChild(info);
 
        // tap to show or hide
        row.addEventListener("click", function() {
            if (info.style.display === "none") {
                info.style.display = "block";
            } else {
                info.style.display = "none";
            }
        });
        replacedList.appendChild(row);
    });
}
 
showReplaced(); // show them when the page opens
equipmentSelect.addEventListener("change", showReplaced); // and again whenever a different item is picked
equipmentSelect.addEventListener("change", showHistory); // and again whenever a different item is picked
 
 
// ----- 5. SAVE A SERVICE -----
const serviceDateBox = document.getElementById("service-date"); // the "Service date" box
const serviceNotesBox = document.getElementById("service-notes"); // the "Service notes" box
const costBox = document.getElementById("cost"); // the "Cost" box
const saveServiceButton = document.getElementById("save-service"); // the "Save Service Record" button
const nextServiceBox = document.getElementById("next-service"); // the "Next service due" box
const moreDetails = document.getElementById("more-details"); // the "More details (optional)" fold-out
const serviceWhoBox = document.getElementById("service-who"); // the "Who did it" box
const servicePartsBox = document.getElementById("service-parts"); // the "Parts used" box
const serviceExtraBox = document.getElementById("service-extra"); // the "Longer notes" box 
 
// which service is being edited: -1 means "none, we're adding a new one"
let editingIndex = -1;
const cancelEditButton = document.getElementById("cancel-edit-service"); // the "Cancel edit" button
 
// set the item's reminder from its newest service (or remove it)
function updateNextService(chosen) {
    const last = chosen.services[chosen.services.length - 1]; // the newest service
    if (last && last.next) {
        chosen.nextService = last.next;
    } else {
        delete chosen.nextService;
    }
}
 
// empty the service form and put it back to "add new" mode
function clearServiceForm() {
    serviceDateBox.value = "";
    serviceNotesBox.value = "";
    costBox.value = "";
    nextServiceBox.value = "";
    serviceWhoBox.value = "";
    servicePartsBox.value = "";
    serviceExtraBox.value = "";
    moreDetails.open = false; // fold the "More details" box closed again
}
 
// load a service into the form so it can be changed
function startEditService(index) {
    const chosen = equipmentlist[equipmentSelect.value];
    const service = chosen.services[index];
    editingIndex = index; // remember which one we're editing
 
    serviceDateBox.value = service.date;
    serviceNotesBox.value = service.notes;
    costBox.value = service.cost;
    nextServiceBox.value = service.next || ""; // || "" = use empty if it has none
    serviceWhoBox.value = service.who || "";
    servicePartsBox.value = service.parts || "";
    serviceExtraBox.value = service.extra || "";
    // open "More details" if any of the extras are filled in
    moreDetails.open = Boolean(service.who || service.parts || service.extra);
 
    saveServiceButton.textContent = "Update Service Record"; // so it's clear we're editing
    cancelEditButton.style.display = "block"; // show the Cancel button
    serviceDateBox.scrollIntoView({ behavior: "smooth", block: "center" }); // scroll up to the form
}
 
// stop editing and go back to "add new" mode
function cancelEditService() {
    editingIndex = -1;
    clearServiceForm();
    saveServiceButton.textContent = "Save Service Record";
    cancelEditButton.style.display = "none"; // hide the Cancel button
}
 
cancelEditButton.addEventListener("click", cancelEditService);
equipmentSelect.addEventListener("change", cancelEditService); // picking another item stops editing
 
saveServiceButton.addEventListener("click", function(){
    // notes are required
    if (serviceNotesBox.value === ""){
        alert("Please say what was done during the service");
        return; // stop, don't save
    }
 
    const chosen = equipmentlist[equipmentSelect.value]; // the item picked in the drop-down
 
    // no equipment saved yet, so there's nothing to attach the service to
    if (!chosen) {
        alert("Please add some equipment first");
        return;
    }
 
    // build one service record from the boxes
    const service = {
        date: serviceDateBox.value,
        notes: serviceNotesBox.value,
        cost: costBox.value,
        next: nextServiceBox.value, // this service's next due date
        who: serviceWhoBox.value, // who did it (optional)
        parts: servicePartsBox.value, // parts used (optional)
        extra: serviceExtraBox.value // longer notes (optional)
    };
 
    // the first time an item is serviced it has no services list yet, so make an empty one
    if (!chosen.services){
        chosen.services = [];
    }
 
    if (editingIndex === -1) {
        chosen.services.push(service); // adding: put it on the end of the list
    } else {
        chosen.services[editingIndex] = service; // editing: swap the old one for the new one
    }
 
    updateNextService(chosen); // set the reminder from the newest service
 
    localStorage.setItem("equipmentlist", JSON.stringify(equipmentlist)); // save everything (as text)
    if (editingIndex === -1) {
        alert("Service saved for " + chosen.name); // tell the user it worked
    } else {
        alert("Service updated for " + chosen.name);
    }
    cancelEditService(); // empty the form and go back to "add new" mode
    showHistory();   // show the change straight away
});
 
 
// ----- 6. "FIND A FIX" BUTTON (Google search) -----
// (the id is still "find-videos" from when it searched YouTube)
const problemBox = document.getElementById("problem"); // the "What is the problem?" box
const videoButton = document.getElementById("find-videos"); // the "Find a fix" button
 
videoButton.addEventListener("click", function(){
    const chosen = equipmentlist[equipmentSelect.value]; // the item picked in the drop-down
    if(!chosen){
        alert("Please add some equipment first");
        return;
    }
    // what to search for: name + model + problem, e.g. "Dishwasher FDPC4221AS not draining"
    const search = chosen.name + " " + chosen.modelNumber + " " + problemBox.value;
    // encodeURIComponent makes spaces and symbols safe to put in a web address
    const address = "https://www.google.com/search?q=" + encodeURIComponent(search);
    window.open(address, "_blank"); // open it in a new tab
});
 
 
// ----- 7. "FIND USER MANUAL" BUTTON (Google PDF search) -----
const manualButton = document.getElementById("find-manual"); // the "Find user manual" button
manualButton.addEventListener("click", function(){
    const chosen = equipmentlist[equipmentSelect.value]; // the item picked in the drop-down
    if(!chosen){
        alert("Please add some equipment first");
        return;
    }
    const model = chosen.modelNumber.replace("#", ""); // remove a "#" from the model number (it confuses Google)
    let search; // let, because we fill it in below
    // || = "or". No model number? Search by name instead.
    if (model === "" || model.toLowerCase() === "unknown") {
        search = chosen.name + " user manual";
    } else {
        // filetype:pdf tells Google to only show PDF files
        search = model + " user manual filetype:pdf";
    }
    const address = "https://www.google.com/search?q=" + encodeURIComponent(search); // build the Google address
    window.open(address, "_blank"); // open it in a new tab
});
 
 
// ----- 8. EDIT EQUIPMENT (one panel: edit, replace, delete) -----
const openEditButton = document.getElementById("open-edit"); // the "Edit this equipment" button
const editPanel = document.getElementById("edit-panel"); // the panel it opens
const editNameBox = document.getElementById("edit-name");
const editModelBox = document.getElementById("edit-model");
const editDateBox = document.getElementById("edit-date");
const editPropertyBox = document.getElementById("edit-property");
const editUnitBox = document.getElementById("edit-unit");
const editRoomBox = document.getElementById("edit-room");
const editPhotoBox = document.getElementById("edit-photo");
const editPhotoPreview = document.getElementById("edit-photo-preview");
const replaceCheck = document.getElementById("replace-check"); // the "This is a new unit" tick box
const saveEditButton = document.getElementById("save-edit");
let editPhotoData = null; // null = "the photo wasn't changed"
 
// open or close the panel
openEditButton.addEventListener("click", function() {
    if (editPanel.style.display === "block") {
        editPanel.style.display = "none"; // close
    } else {
        fillEdit(); // fresh details every time it opens
        editPanel.style.display = "block"; // open
    }
});
 
// put the chosen item's details into the edit boxes
function fillEdit() {
    const chosen = equipmentlist[equipmentSelect.value]; // the item picked in the drop-down
    if (!chosen) {
        return; // no equipment, so nothing to fill in
    }
    editNameBox.value = chosen.name;
    editModelBox.value = chosen.modelNumber;
    editDateBox.value = chosen.installDate;
    editPropertyBox.value = chosen.property || ""; // || "" = empty if it has none
    editUnitBox.value = chosen.unit || "";
    editRoomBox.value = chosen.room || "";
    editPhotoBox.value = ""; // no new photo chosen yet
    editPhotoData = null;
    if (chosen.photo) {
        editPhotoPreview.src = chosen.photo; // show the current photo small
        editPhotoPreview.style.display = "block";
    } else {
        editPhotoPreview.style.display = "none";
    }
    replaceCheck.checked = false; // start un-ticked
}
 
// picking another item closes the panel
equipmentSelect.addEventListener("change", function() {
    editPanel.style.display = "none";
});
 
// shrink a new photo (the same steps as on the main page)
editPhotoBox.addEventListener("change", function() {
    const file = editPhotoBox.files[0];
    if (!file) {
        return;
    }
    const reader = new FileReader();
    reader.onload = function() {
        const picture = new Image();
        picture.onload = function() {
            const scale = Math.min(1, 400 / picture.width); // at most 400 pixels wide
            const canvas = document.createElement("canvas");
            canvas.width = picture.width * scale;
            canvas.height = picture.height * scale;
            canvas.getContext("2d").drawImage(picture, 0, 0, canvas.width, canvas.height);
            editPhotoData = canvas.toDataURL("image/jpeg", 0.7);
            editPhotoPreview.src = editPhotoData; // show the new photo
            editPhotoPreview.style.display = "block";
        };
        picture.src = reader.result;
    };
    reader.readAsDataURL(file);
});
 
saveEditButton.addEventListener("click", function(){
    const index = equipmentSelect.value; // where the item sits in the list
    const chosen = equipmentlist[index];
    if (!chosen) {
        alert("Please add some equipment first");
        return;
    }
    // same rules as adding: name and install date are required
    if (editNameBox.value === "") {
        alert("Please enter the equipment name.");
        return;
    }
    if (editDateBox.value === "") {
        alert("Please enter the install date.");
        return;
    }
 
    if (replaceCheck.checked) {
        // REPLACED: the boxes describe the NEW unit, the old one is kept as history
        if (editDateBox.value === chosen.installDate) {
            alert("Please change the install date to the day the new one went in.");
            return;
        }
        const oldUnit = {
            name: chosen.name,
            modelNumber: chosen.modelNumber,
            installDate: chosen.installDate,
            replacedOn: editDateBox.value, // replaced the day the new one went in
            services: chosen.services || [],
            photo: chosen.photo
        };
        const newItem = {
            name: editNameBox.value,
            modelNumber: editModelBox.value || "unknown",
            installDate: editDateBox.value,
            property: editPropertyBox.value,
            unit: editUnitBox.value,
            room: editRoomBox.value,
            photo: editPhotoData || "", // a new photo, or none (the old photo was of the old one)
            // keep any older replaced units too, and add this one to the end
            replacedUnits: (chosen.replacedUnits || []).concat([oldUnit])
        };
        equipmentlist[index] = newItem; // the new one takes the old one's spot
        localStorage.setItem("equipmentlist", JSON.stringify(equipmentlist));
        alert("Replaced. The old one's history is under Replaced units.");
        window.location.hash = index; // reload on the same item, so everything shows the new one
        window.location.reload();
        return;
    }
 
    // NORMAL EDIT: change the details on the item
    chosen.name = editNameBox.value;
    chosen.modelNumber = editModelBox.value || "unknown"; // "unknown" if the model box is empty
    chosen.installDate = editDateBox.value;
    chosen.property = editPropertyBox.value;
    chosen.unit = editUnitBox.value;
    chosen.room = editRoomBox.value;
    if (editPhotoData !== null) {
        chosen.photo = editPhotoData; // only change the photo if a new one was chosen
    }
    localStorage.setItem("equipmentlist", JSON.stringify(equipmentlist)); // save everything
 
    // update the drop-down words and the photo straight away
    equipmentSelect.options[equipmentSelect.selectedIndex].textContent = optionText(chosen);
    showPhoto();
    editPanel.style.display = "none"; // close the panel
    alert("Changes saved for " + chosen.name);
});
 
 
// ----- 9. DELETE POP-UP -----
const deleteEquipmentButton = document.getElementById("delete-equipment"); // Delete in the edit panel
const deletePopup = document.getElementById("delete-popup"); // the dark pop-up
const deleteTitle = document.getElementById("delete-title");
const deleteText = document.getElementById("delete-text");
const cancelDeleteButton = document.getElementById("cancel-delete");
const confirmDeleteButton = document.getElementById("confirm-delete");
 
// open the pop-up, saying exactly what will be lost
deleteEquipmentButton.addEventListener("click", function(){
    const chosen = equipmentlist[equipmentSelect.value];
    if (!chosen) {
        return;
    }
    const count = (chosen.services || []).length; // how many services it has
    deleteTitle.textContent = "Delete " + chosen.name + "?";
    deleteText.textContent = "This removes it and all " + count + " service records. This can't be undone.";
    deletePopup.style.display = "flex"; // show it
});
 
// close the pop-up without deleting
function closeDeletePopup() {
    deletePopup.style.display = "none";
}
cancelDeleteButton.addEventListener("click", closeDeletePopup);
deletePopup.addEventListener("click", function(event) {
    if (event.target === deletePopup) {
        closeDeletePopup(); // tapped the dark part around the box
    }
});
 
// really delete
confirmDeleteButton.addEventListener("click", function(){
    equipmentlist.splice(equipmentSelect.value, 1); // remove 1 item at the chosen position
    localStorage.setItem("equipmentlist", JSON.stringify(equipmentlist)); // save the shorter list
    window.location.href = "index.html"; // go back to the main page
});
 
 
// ----- 10. MICROPHONE BUTTONS (talk instead of type) -----
// The browser listens and turns your words into text. Nothing is recorded or saved.
// Chrome calls it "webkitSpeechRecognition", other browsers "SpeechRecognition".
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
 
// make one mic button fill in one box
function addMic(buttonId, boxId) {
    const micButton = document.getElementById(buttonId);
    const box = document.getElementById(boxId);
 
    // this browser can't do voice typing, so hide the button
    if (!SpeechRecognition) {
        micButton.style.display = "none";
        return;
    }
 
    micButton.addEventListener("click", function() {
        const listener = new SpeechRecognition(); // a new "ear"
        listener.lang = navigator.language || "en-US"; // listen in the phone's language
 
        // remember what was already in the box before we started listening
        const startText = box.value;
 
        // when it has understood what was said.
        // Some phones send this SEVERAL times while you talk ("Test", then "Test one"),
        // so we always rebuild the box from startText instead of adding on each time.
        listener.onresult = function(event) {
            const latest = event.results[event.results.length - 1]; // the newest result
            const words = latest[0].transcript.trim(); // the words it heard (trim = cut spaces off the ends)
            if (startText === "") {
                box.value = words; // box was empty: just the words
            } else {
                box.value = startText + " " + words; // box had text: old text + the words
            }
        };
 
        // if something goes wrong, explain it in plain words
        listener.onerror = function(event) {
            if (event.error === "not-allowed") {
                alert("Please allow the microphone for Snap and Fix to use voice typing.");
            } else if (event.error === "network") {
                alert("Voice typing needs an internet connection.");
            }
        };
 
        // when it stops listening, put the button back to normal
        listener.onend = function() {
            micButton.classList.remove("listening");
        };
 
        micButton.classList.add("listening"); // turn the button red while listening
        listener.start(); // start listening
    });
}
 
addMic("mic-notes", "service-notes"); // the Service notes box
addMic("mic-extra", "service-extra"); // the Longer notes box
addMic("mic-problem", "problem"); // the "What is the problem?" box
 
 
// ----- 11. CAMERA OR GALLERY (ask which one before opening a photo box) -----
// Newer phones jump straight to the gallery, so on phones we ask first:
// "Take a photo" opens the camera, "Choose a saved photo" opens the gallery.
// On a PC there is no camera choice, so the normal file window opens.
function setUpPhotoChoice() {
    const isPhone = window.matchMedia("(pointer: coarse)").matches; // a touch screen
    if (!isPhone) {
        return;
    }
 
    // make the pop-up once and keep it on the page (hidden)
    const popup = document.createElement("div");
    popup.id = "photo-choice";
    popup.className = "popup-back";
    popup.innerHTML =
        '<div class="photo-choice-box">' +
        '<h3>Add a photo</h3>' +
        '<button type="button" id="choice-camera">Take a photo</button>' +
        '<button type="button" id="choice-gallery" class="choice-outline">Choose a saved photo</button>' +
        '<button type="button" id="choice-cancel" class="choice-outline">Cancel</button>' +
        '</div>';
    document.body.appendChild(popup);
 
    let waitingBox = null;  // the photo box the person tapped
    let letItOpen = false;  // true for a moment while we open it ourselves
 
    function openBox(useCamera) {
        popup.style.display = "none";
        if (useCamera) {
            waitingBox.setAttribute("capture", "environment"); // back camera
        } else {
            waitingBox.removeAttribute("capture");              // gallery
        }
        letItOpen = true;
        waitingBox.click(); // open the camera or the gallery
        letItOpen = false;
    }
 
    document.getElementById("choice-camera").addEventListener("click", function() {
        openBox(true);
    });
    document.getElementById("choice-gallery").addEventListener("click", function() {
        openBox(false);
    });
    document.getElementById("choice-cancel").addEventListener("click", function() {
        popup.style.display = "none";
    });
 
    // every photo box on the page (not the backup file box)
    document.querySelectorAll('input[type="file"][accept^="image"]').forEach(function(box) {
        box.addEventListener("click", function(event) {
            if (letItOpen) {
                return; // we opened it from the pop-up, so let it through
            }
            event.preventDefault(); // stop it opening straight away...
            waitingBox = box;
            popup.style.display = "flex"; // ...and ask first
        });
    });
}
setUpPhotoChoice();
 
 
// ----- 12. SWITCH ON OFFLINE MODE -----
// if this browser supports service workers, start sw.js
// (sw.js keeps a copy of the app so it works with no signal)
if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js");
}
 