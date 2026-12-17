const saveButton = document.getElementById("save-button"); // Get the save button element
const nameBox = document.getElementById("equipment-name"); // Get the equipment name input element
const modelNumberBox = document.getElementById("model-number"); // Get the model number input element
const installDateBox = document.getElementById("install-date"); // Get the install date input element

const equipmentlist = JSON.parse(localStorage.getItem("equipmentlist")) || []; // Initialize the array with existing data or an empty array

const listArea = document.getElementById("equipment-list"); // Get the equipment list display area

function showList() {
    listArea.innerHTML = ""; // Clear the current list display
    equipmentlist.forEach(function(item, index){
        const row = document.createElement("li"); // Create a new list item for each equipment
        row.textContent = item.name + " - " + item.modelNumber + " - " + item.installDate; // Set the text content of the list item
        if(item.photo) { // Check if there is a photo associated with the equipment
            const thumb = document.createElement("img"); // Create an image element for the thumbnail
            thumb.src = item.photo; // Set the source of the thumbnail to the photo data
            thumb.width = 80;
            row.appendChild(thumb); // Add the thumbnail to the list item
        }
        const deleteButton = document.createElement("button"); // Create a delete button for each equipment
        deleteButton.textContent = "Delete"; // Set the button text
        deleteButton.addEventListener("click", function() {
            if (!confirm("Delete "+ item.name + " and its service history?")) {
                return; // Exit if the user cancels the deletion
            }
            equipmentlist.splice(index, 1); // Remove the equipment from the array
            localStorage.setItem("equipmentlist", JSON.stringify(equipmentlist)); // Update local storage
            showList(); // Update the displayed list
        });
        row.appendChild(deleteButton); // Add the delete button to the row
        listArea.appendChild(row); // Add the row to the list area
    });
}



showList(); // Display the list when the page loads

saveButton.addEventListener("click", function() {

    //empty boxes check (model number is optional)
    if(nameBox.value === ""){
        alert("Please enter the equipment name.");
        return;
    }
    if(installDateBox.value === ""){
        alert("Please enter the install date.");
        return;
    }


    // card from the boxes
    const equipment = {
        name: nameBox.value,
        modelNumber: modelNumberBox.value || "unknown", // Use "unknown" if no model number was typed
        installDate: installDateBox.value,
        photo: photoData // Store the photo data in the equipment object
    };
    
    equipmentlist.push(equipment); // Add the equipment object to the array
    localStorage.setItem("equipmentlist", JSON.stringify(equipmentlist)); // Save the updated array to local storage
    showList(); // Update the displayed list
    // end card from the boxes

   
    nameBox.value = ""; // Clear the equipment name input
    modelNumberBox.value = ""; // Clear the model number input
    installDateBox.value = ""; // Clear the install date input
    photoBox.value = ""; // Clear the photo input
    photoPreview.removeAttribute("src"); // Clear the photo preview
    photoData = ""; // Reset the photo data variable
});

const photoBox = document.getElementById("photo"); // Get the photo input element
const photoPreview = document.getElementById("photo-preview"); // Get the photo preview element

let photoData =""; // Initialize a variable to store the photo data

photoBox.addEventListener("change", function() {
    const file = photoBox.files[0]; // Get the selected file
    if (!file) {
        return;
    }
    const reader = new FileReader(); // Create a new FileReader object
    reader.onload = function(){
        const picture = new Image(); // Create a new Image object
        picture.onload = function() {
            //work out how much to scale the image down by
            const scale = Math.min(1,400 /picture.width);

            // a blank drawable canvas
            const canvas = document.createElement("canvas");
            canvas.width = picture.width * scale; // Set the canvas width
            canvas.height = picture.height * scale; // Set the canvas height

            // draw the picture onto the canvas
            canvas.getContext("2d").drawImage(picture,0,0,canvas.width,canvas.height);

            //turn the board ack into a small picture and keep it in memory
            photoData = canvas.toDataURL("image/jpeg",0.7); // Convert the canvas to a data URL and store it
            photoPreview.src = photoData; // Update the photo preview with the selected image
        };
        picture.src = reader.result; // Set the image source to the loaded file
    };
    reader.readAsDataURL(file); // Read the selected file as a data URL
});
// switch on offline mode
if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js");
}
