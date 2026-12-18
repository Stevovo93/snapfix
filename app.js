// =============================================================
// app.js - the brain of the main page (index.html)
// It saves new equipment, shows the list, and handles photos.
// =============================================================
 
 
// ----- 1. GRAB THE PARTS OF THE PAGE WE NEED -----
// getElementById finds an element in the HTML by its id,
// so JavaScript can read it or change it.
const saveButton = document.getElementById("save-button"); // the yellow "Snap" button
const nameBox = document.getElementById("equipment-name"); // the "Equipment name" box
const modelNumberBox = document.getElementById("model-number"); // the "Model number" box
const propertyBox = document.getElementById("property"); // the "Property / address" box
const unitBox = document.getElementById("unit"); // the "Unit / apartment" box
const roomBox = document.getElementById("room"); // the "Room" box
const installDateBox = document.getElementById("install-date"); // the "Install date" box
const limitNote = document.getElementById("limit-note"); // the "3 of 10 free spots used" line above Snap
 
// the free version can hold this many pieces of equipment (Pro has no limit)
const FREE_LIMIT = 10;
 
 
// ----- 2. LOAD THE SAVED EQUIPMENT -----
// localStorage is the phone's little storage drawer for this app.
// It can only hold text, so JSON.parse turns the text back into a list.
// If nothing is saved yet, || [] means "start with an empty list".
const equipmentlist = JSON.parse(localStorage.getItem("equipmentlist")) || [];
 
const listArea = document.getElementById("equipment-list"); // the empty list under the "Equipment" heading
 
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
 
 
// join the location parts that were filled in, e.g. "123 Main Street, 1C, Kitchen"
function locationText(item) {
    const parts = [item.property, item.unit, item.room]; // the three location boxes
    return parts.filter(function(part) {
        return part; // keep only the ones that aren't empty
    }).join(", "); // glue them together with a comma
}
 
const searchBox = document.getElementById("search"); // the search box above the list
 
 
// ----- 3. SHOW THE LIST OF EQUIPMENT ON THE PAGE -----
// A function is a set of steps with a name. We can run it any time
// by writing showList(); - for example after saving or deleting.
function showList() {
    listArea.innerHTML = ""; // wipe the old list first, so nothing shows twice
    const search = searchBox.value.toLowerCase(); // what was typed in the search box (small letters)
    let shown = 0; // how many cards we've shown
 
    // forEach = "do these steps for every item in the list".
    // item = the equipment we are on, index = its position (0, 1, 2 ...)
    equipmentlist.forEach(function(item, index){
        const place = locationText(item); // e.g. "123 Main Street, 1C, Kitchen" (or "")
 
        // SEARCH: put all the searchable words together, and skip this item if the search isn't in them
        const allText = (item.name + " " + item.modelNumber + " " + place).toLowerCase();
        if (!allText.includes(search)) {
            return; // in a forEach, return = skip to the next item
        }
        shown = shown + 1;
 
        const row = document.createElement("li"); // make a new card (list row)
        row.textContent = item.name; // the name first
        if (place) {
            row.textContent += " - " + place; // then where it is, if we know
        }
        row.textContent += " - " + item.modelNumber + " - " + item.installDate; // then model and install date
        // if a next service date was saved, add it to the card
        if (item.nextService) {
            row.textContent += " - Next service " + dueText(item.nextService);
        }
        // only add a picture if this item has one
        if(item.photo) {
            const thumb = document.createElement("img"); // make a picture element
            thumb.src = item.photo; // put the saved photo in it
            thumb.width = 80; // keep it small (a thumbnail)
            row.appendChild(thumb); // stick the picture onto the card
        }
 
 
        // tap the card to open this item on the Maintenance page
        row.addEventListener("click", function() {
            window.location.href = "maintenance.html#" + index; // e.g. maintenance.html#2
        });
 
        listArea.appendChild(row); // put the finished card on the page
    });
 
    // nothing matched the search
    if (shown === 0 && search !== "") {
        listArea.textContent = "No equipment matches your search.";
    }
}
 
 
 
// show how many free spots are used, e.g. "3 of 10 free spots used"
function showLimit() {
    const used = equipmentlist.length; // how many items are saved
    if (used >= FREE_LIMIT) {
        // full: turn the line into a yellow notice
        limitNote.textContent = "You've used all " + FREE_LIMIT + " free spots. Upgrade to Snap and Fix Pro for unlimited equipment.";
        limitNote.classList.add("full");
    } else {
        limitNote.textContent = used + " of " + FREE_LIMIT + " free spots used";
        limitNote.classList.remove("full");
    }
}
 
showList(); // show the list as soon as the page opens
showLimit(); // and how many free spots are used
searchBox.addEventListener("input", showList); // "input" = every time a letter is typed or removed
 
 
// ----- 4. WHAT HAPPENS WHEN "SNAP" IS TAPPED -----
saveButton.addEventListener("click", function() {
 
    // the free version is full: don't save, explain why instead
    if (equipmentlist.length >= FREE_LIMIT) {
        alert("The free version holds up to " + FREE_LIMIT + " pieces of equipment. Upgrade to Snap and Fix Pro for unlimited equipment.");
        return; // stop here, don't save
    }
 
    // check the required boxes are filled in (model number is optional)
    if(nameBox.value === ""){ // === "" means "is empty"
        alert("Please enter the equipment name."); // show a pop-up message
        return; // stop here, don't save
    }
    if(installDateBox.value === ""){
        alert("Please enter the install date.");
        return;
    }
 
 
    // build one equipment "card" (an object) from what was typed
    const equipment = {
        name: nameBox.value,
        modelNumber: modelNumberBox.value || "unknown", // use "unknown" if no model number was typed
        installDate: installDateBox.value,
        property: propertyBox.value, // location (all optional)
        unit: unitBox.value,
        room: roomBox.value,
        photo: photoData // the shrunk photo (empty if none was picked)
    };
    
    equipmentlist.push(equipment); // push = add it to the end of the list
    localStorage.setItem("equipmentlist", JSON.stringify(equipmentlist)); // save the whole list (as text)
    showList(); // redraw the list so the new card appears
    showLimit(); // update "X of 10 free spots used"
    // end card from the boxes
 
   
    // empty the form, ready for the next piece of equipment
    nameBox.value = ""; // clear the name box
    modelNumberBox.value = ""; // clear the model number box
    installDateBox.value = ""; // clear the date box
    propertyBox.value = ""; // clear the location boxes
    unitBox.value = "";
    roomBox.value = "";
    photoBox.value = ""; // clear the chosen photo file
    photoPreview.removeAttribute("src"); // hide the preview picture
    photoData = ""; // forget the photo so it isn't used again
});
 
 
// ----- 5. PHOTOS -----
const photoBox = document.getElementById("photo"); // the "Choose File" photo box
const photoPreview = document.getElementById("photo-preview"); // the preview picture under it
 
// let (not const) because this changes every time a new photo is picked
let photoData =""; // will hold the shrunk photo as text
 
// "change" runs when a photo is taken or picked
photoBox.addEventListener("change", function() {
    const file = photoBox.files[0]; // the photo they chose (the first file)
    if (!file) {
        return; // nothing chosen, so stop
    }
    const reader = new FileReader(); // a helper that can read files from the phone
    reader.onload = function(){ // runs once the file has been read
        const picture = new Image(); // an empty picture to load the photo into
        picture.onload = function() { // runs once the picture is ready
            // work out how much to shrink it, so it is at most 400 pixels wide
            // (Math.min(1, ...) means "never make it bigger")
            const scale = Math.min(1,400 /picture.width);
 
            // a blank drawing board (canvas) at the smaller size
            const canvas = document.createElement("canvas");
            canvas.width = picture.width * scale; // new width
            canvas.height = picture.height * scale; // new height (keeps the same shape)
 
            // draw the photo onto the board, shrunk to fit
            canvas.getContext("2d").drawImage(picture,0,0,canvas.width,canvas.height);
 
            // turn the board back into a small JPEG picture (0.7 = 70% quality)
            // and keep it, so it fits in the phone's storage
            photoData = canvas.toDataURL("image/jpeg",0.7);
            photoPreview.src = photoData; // show the preview under the photo box
        };
        picture.src = reader.result; // load the photo into the picture (this starts picture.onload)
    };
    reader.readAsDataURL(file); // start reading the file (this starts reader.onload)
});
 
 
// ----- 6. CAMERA OR GALLERY (ask which one before opening a photo box) -----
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
 
 
// ----- 7. SWITCH ON OFFLINE MODE -----
// if this browser supports service workers, start sw.js
// (sw.js keeps a copy of the app so it works with no signal)
if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js");
}
 