// =============================================================
// maintenance.js - the brain of the Maintenance page
// It lets you pick equipment, log services, see the history,
// and search for fixes and manuals.
// =============================================================
 
 
// ----- 1. LOAD THE SAVED EQUIPMENT -----
// the same list the main page saved (or an empty list if there is none)
const equipmentlist = JSON.parse(localStorage.getItem("equipmentlist")) || [];
const equipmentSelect = document.getElementById("equipment-select"); // the drop-down
 
 
// ----- 2. FILL THE DROP-DOWN -----
// one option for every piece of equipment
equipmentlist.forEach(function(item, index){
    const option = document.createElement("option"); // make a new choice
    option.value = index; // hidden number: its position in the list (0, 1, 2 ...)
    option.textContent = item.name + " (" + item.modelNumber + ")"; // what people see, e.g. Dishwasher (FDPC4221AS)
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
 
        // a red Delete button on each service card
        const deleteButton = document.createElement("button"); // make a button
        deleteButton.textContent = "Delete"; // the words on the button
        deleteButton.addEventListener("click", function() {
            if (!confirm("Delete this service record?")) {
                return; // they pressed Cancel, so stop
            }
            chosen.services.splice(index, 1); // remove 1 service at this position
 
            // use the next date from the newest service that's left (or remove it)
            const last = chosen.services[chosen.services.length - 1];
            if (last && last.next) {
                chosen.nextService = last.next;
            } else {
                delete chosen.nextService;
            }
 
            localStorage.setItem("equipmentlist", JSON.stringify(equipmentlist)); // save everything
            showHistory(); // redraw the history
        });
        row.appendChild(deleteButton); // put the button on the card
 
        historyArea.appendChild(row); // put the card on the page
    });
}
 
showHistory(); // show the history when the page opens
equipmentSelect.addEventListener("change", showHistory); // and again whenever a different item is picked
 
 
// ----- 5. SAVE A SERVICE -----
const serviceDateBox = document.getElementById("service-date"); // the "Service date" box
const serviceNotesBox = document.getElementById("service-notes"); // the "Service notes" box
const costBox = document.getElementById("cost"); // the "Cost" box
const saveServiceButton = document.getElementById("save-service"); // the "Save Service Record" button
const nextServiceBox = document.getElementById("next-service"); // the "Next service due" box 
 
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
        next: nextServiceBox.value // this service's next due date
    };
 
    // the first time an item is serviced it has no services list yet, so make an empty one
    if (!chosen.services){
        chosen.services = [];
    }
    chosen.services.push(service); // add this service to that item's list
 
    // if a next service date was picked, remember it on the equipment
    if (nextServiceBox.value !== "") {
        chosen.nextService = nextServiceBox.value; // save the new due date
    } else {
        delete chosen.nextService; // no new date, so remove the old reminder (it's been done)
    }
 
    localStorage.setItem("equipmentlist", JSON.stringify(equipmentlist)); // save everything (as text)
    alert("Service saved for " + chosen.name); // tell the user it worked
    showHistory();   // show the new service straight away
 
    // empty the boxes, ready for the next service
    serviceDateBox.value = "";
    serviceNotesBox.value = "";
    costBox.value = "";
    nextServiceBox.value = ""; // clear the next service box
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
 
 
// ----- 8. "DELETE THIS EQUIPMENT" BUTTON -----
const deleteEquipmentButton = document.getElementById("delete-equipment"); // the red Delete button
deleteEquipmentButton.addEventListener("click", function(){
    const chosen = equipmentlist[equipmentSelect.value]; // the item picked in the drop-down
    if(!chosen){
        alert("There is no equipment to delete");
        return;
    }
    // confirm() shows an OK / Cancel box. If they press Cancel, stop here.
    if (!confirm("Delete " + chosen.name + " and its service history?")) {
        return;
    }
    equipmentlist.splice(equipmentSelect.value, 1); // remove 1 item at the chosen position
    localStorage.setItem("equipmentlist", JSON.stringify(equipmentlist)); // save the shorter list
    window.location.href = "index.html"; // go back to the main page
});
 
 
// ----- 9. SWITCH ON OFFLINE MODE -----
// if this browser supports service workers, start sw.js
// (sw.js keeps a copy of the app so it works with no signal)
if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js");
}
 