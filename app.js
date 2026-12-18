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
const installDateBox = document.getElementById("install-date"); // the "Install date" box
 
 
// ----- 2. LOAD THE SAVED EQUIPMENT -----
// localStorage is the phone's little storage drawer for this app.
// It can only hold text, so JSON.parse turns the text back into a list.
// If nothing is saved yet, || [] means "start with an empty list".
const equipmentlist = JSON.parse(localStorage.getItem("equipmentlist")) || [];
 
const listArea = document.getElementById("equipment-list"); // the empty list under the "Equipment" heading
 
 
// ----- 3. SHOW THE LIST OF EQUIPMENT ON THE PAGE -----
// A function is a set of steps with a name. We can run it any time
// by writing showList(); - for example after saving or deleting.
function showList() {
    listArea.innerHTML = ""; // wipe the old list first, so nothing shows twice
 
    // forEach = "do these steps for every item in the list".
    // item = the equipment we are on, index = its position (0, 1, 2 ...)
    equipmentlist.forEach(function(item, index){
        const row = document.createElement("li"); // make a new card (list row)
        row.textContent = item.name + " - " + item.modelNumber + " - " + item.installDate; // write the details on the card
        // if a next service date was saved, add it to the card
        if (item.nextService) {
            row.textContent += " - Next service: " + item.nextService;
        }
        // only add a picture if this item has one
        if(item.photo) {
            const thumb = document.createElement("img"); // make a picture element
            thumb.src = item.photo; // put the saved photo in it
            thumb.width = 80; // keep it small (a thumbnail)
            row.appendChild(thumb); // stick the picture onto the card
        }
 
        // the red Delete button on each card
        const deleteButton = document.createElement("button"); // make a button
        deleteButton.textContent = "Delete"; // the words on the button
        deleteButton.addEventListener("click", function() { // what happens when it is tapped:
            // confirm() shows an OK / Cancel box. If they press Cancel, stop here.
            if (!confirm("Delete "+ item.name + " and its service history?")) {
                return; // return = stop and do nothing more
            }
            equipmentlist.splice(index, 1); // splice removes 1 item at this position from the list
            localStorage.setItem("equipmentlist", JSON.stringify(equipmentlist)); // save the shorter list (as text)
            showList(); // redraw the list so the deleted card disappears
        });
        row.appendChild(deleteButton); // put the Delete button on the card
        listArea.appendChild(row); // put the finished card on the page
    });
}
 
 
 
showList(); // show the list as soon as the page opens
 
 
// ----- 4. WHAT HAPPENS WHEN "SNAP" IS TAPPED -----
saveButton.addEventListener("click", function() {
 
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
        photo: photoData // the shrunk photo (empty if none was picked)
    };
    
    equipmentlist.push(equipment); // push = add it to the end of the list
    localStorage.setItem("equipmentlist", JSON.stringify(equipmentlist)); // save the whole list (as text)
    showList(); // redraw the list so the new card appears
    // end card from the boxes
 
   
    // empty the form, ready for the next piece of equipment
    nameBox.value = ""; // clear the name box
    modelNumberBox.value = ""; // clear the model number box
    installDateBox.value = ""; // clear the date box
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
 
 
// ----- 6. SWITCH ON OFFLINE MODE -----
// if this browser supports service workers, start sw.js
// (sw.js keeps a copy of the app so it works with no signal)
if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js");
}
 