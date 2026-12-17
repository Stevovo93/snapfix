const equipmentlist = JSON.parse(localStorage.getItem("equipmentlist")) || [];
const equipmentSelect = document.getElementById("equipment-select");

// fill the drop-down
equipmentlist.forEach(function(item, index){
    const option = document.createElement("option");
    option.value = index;
    option.textContent = item.name + " (" + item.modelNumber + ")";
    equipmentSelect.appendChild(option);
});
// show the photo of the chosen equipment
const equipmentPhoto = document.getElementById("equipment-photo");

function showPhoto() {
    const chosen = equipmentlist[equipmentSelect.value];
    if (chosen && chosen.photo) {
        equipmentPhoto.src = chosen.photo;
        equipmentPhoto.style.display = "block";
    } else {
        equipmentPhoto.removeAttribute("src");
        equipmentPhoto.style.display = "none";
    }
}

showPhoto();
equipmentSelect.addEventListener("change", showPhoto);
// show the service history
const historyArea = document.getElementById("service-history");

function showHistory() {
    historyArea.innerHTML = "";
    const chosen = equipmentlist[equipmentSelect.value];
    if (!chosen || !chosen.services) {
        historyArea.textContent = "No service logged yet.";
        return;
    }
    chosen.services.forEach(function(service) {
        const row = document.createElement("li");
        row.textContent = service.date + " - " + service.notes + " - cost: " + service.cost;
        historyArea.appendChild(row);
    });
}

showHistory();
equipmentSelect.addEventListener("change", showHistory);


// save a service
const serviceDateBox = document.getElementById("service-date");
const serviceNotesBox = document.getElementById("service-notes");
const costBox = document.getElementById("cost");
const saveServiceButton = document.getElementById("save-service");

saveServiceButton.addEventListener("click", function(){
    if (serviceNotesBox.value === ""){
        alert("Please say what was done during the service");
        return;
    }

    const chosen = equipmentlist[equipmentSelect.value];

    if (!chosen) {
        alert("Please add some equipment first");
        return;
    }

    const service = {
        date: serviceDateBox.value,
        notes: serviceNotesBox.value,
        cost: costBox.value
    };

    if (!chosen.services){
        chosen.services = [];
    }
    chosen.services.push(service);

    localStorage.setItem("equipmentlist", JSON.stringify(equipmentlist));
    alert("Service saved for " + chosen.name);
    showHistory();   //show the new service straight away

    serviceDateBox.value = "";
    serviceNotesBox.value = "";
    costBox.value = "";
});

// find a fix video
const problemBox = document.getElementById("problem");
const videoButton = document.getElementById("find-videos");

videoButton.addEventListener("click", function(){
    const chosen = equipmentlist[equipmentSelect.value];
    if(!chosen){
        alert("Please add some equipment first");
        return;
    }
    const search = chosen.name + " " + chosen.modelNumber + " " + problemBox.value;
    const address = "https://www.youtube.com/results?search_query=" + encodeURIComponent(search);
    window.open(address, "_blank");
});

//find user manual
const manualButton = document.getElementById("find-manual");
manualButton.addEventListener("click", function(){
    const chosen = equipmentlist[equipmentSelect.value];
    if(!chosen){
        alert("Please add some equipment first");
        return;
    }
    const model = chosen.modelNumber.replace("#", ""); // Remove the '#' character from the model number
    let search;
    if (model === "" || model.toLowerCase() === "unknown") {
        search = chosen.name + " user manual";
    } else {
        search = model + " user manual filetype:pdf";
    }
    const address = "https://www.google.com/search?q=" + encodeURIComponent(search);
    window.open(address, "_blank");
});

// switch on offline mode
if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js");
}
