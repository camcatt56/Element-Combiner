let inventory = ["Water", "Fire", "Earth", "Air"];


let draggedItem = null;

let inventoryDisplay = document.querySelector("#inventory");

function updateInventory() {
    inventory.sort();

    let inventoryList = document.querySelector("#inventory");
    inventoryList.innerHTML = "";

    for (let element of inventory) {
        if (!element.toLowerCase().includes(searchInput.value.toLowerCase())) {
            continue;
        }

        let item = document.createElement("li");

        let image = document.createElement("img");
        image.src = "images/" + element.toLowerCase() + ".png";

        let text = document.createElement("span");
        text.textContent = element;

        item.appendChild(image);
        item.appendChild(text);

        let suppressClick = false;

        item.addEventListener("click", function() {
            if (suppressClick) {
                return;
            }

            addToCraftingArea(element);
        });

        item.addEventListener("pointerdown", function(event) {
            if (event.button !== 0) {
                return;
            }

            suppressClick = false;

            let startX = event.clientX;
            let startY = event.clientY;

            let isDragging = false;
            let newItem = null;

            let areaRect = craftingArea.getBoundingClientRect();

            function moveElement(event) {
                let distance = Math.hypot(
                    event.clientX - startX,
                    event.clientY - startY
                );

                if (distance < 5) {
                    return;
                }

                    let insideArea =
                    event.clientX >= areaRect.left &&
                    event.clientX <= areaRect.right &&
                    event.clientY >= areaRect.top &&
                    event.clientY <= areaRect.bottom;

                if (!insideArea) {
                    return;
                }

                if (!isDragging) {
                    isDragging = true;
                    newItem = null;
                }

                if (newItem === null) {
                    addToCraftingArea(element);
                    newItem = craftingArea.lastElementChild;
                }

                let x = event.clientX - areaRect.left - 45;
                let y = event.clientY - areaRect.top - 55;

                newItem.style.left = x + "px";
                newItem.style.top = y + "px";
            }

            function stopDragging() {
                document.removeEventListener("pointermove", moveElement);
                document.removeEventListener("pointerup", stopDragging);
                document.removeEventListener("pointercancel", stopDragging);

                if (isDragging) {
                    suppressClick = true;
                }

                if (isDragging && newItem === null) {
                    // Nothing was placed inside the crafting area
                }
            }

            document.addEventListener("pointermove", moveElement);
            document.addEventListener("pointerup", stopDragging);
            document.addEventListener("pointercancel", stopDragging);
        });

        inventoryList.appendChild(item);
    }
}

const recipes = {
    "Fire+Water": "Steam",
    "Earth+Water": "Mud",
    "Fire+Earth": "Lava",
    "Mud+Fire": "Brick",
    "Brick+Brick": "Wall",
    "Wall+Wall": "House",
    "House+House": "City",
    "Fire+Air": "Energy",
    "Water+Air": "Cloud",
    "Cloud+Water": "Rain",
    "Rain+Earth": "Plant",
    "Mud+Plant": "Swamp",
    "Swamp+Energy": "Life",
    "Life+Earth": "Human",
    "Human+Human": "Love",
    "Love+Human": "Child",
    "Air+Lava": "Stone",
    "Stone+Fire": "Metal",
    "Metal+Human": "Tool",
    "Air+Stone": "Sand",
    "Sand+Fire": "Glass",
    "Sand+Glass": "Hourglass",
    "Hourglass+Tool": "Time",
    "Time+Plant": "Tree",
    "Tree+Tool": "Wood",
    "Wood+Tool": "Wheel",
    "Wheel+Metal": "Car",
    "Earth+Energy": "Earthquake",
    "Earthquake+Earth": "Mountain",
    "Mountain+Lava": "Volcano",
    "Glass+Glass": "Glasses",
    "Rain+Human": "Cold",
    "Cold+Human": "Sick",
    "Sick+House": "Hospital",
    "Hospital+Human": "Doctor",
    "Hospital+Car": "Ambulance",
};

let totalElements = new Set([
    ...inventory,
    ...Object.values(recipes)
]).size;

function updateCounter() {
    let counter = document.querySelector("#elementCounter");

    counter.textContent = inventory.length + "/" + totalElements;
}

function combine(element1, element2) {
    let combination = element1 + "+" + element2;
    let reverseCombination = element2 + "+" + element1;

    let result = recipes[combination] || recipes[reverseCombination];

    if (!result) {
        return "Nothing happened!";
    }

    if (inventory.includes(result)) {
        return "Already discovered!";
    }

    inventory.push(result);
    updateCounter();

    localStorage.setItem("inventory", JSON.stringify(inventory));

    updateInventory();

    return "Discovered " + result + "!";
}

let searchInput = document.querySelector("#searchInput");
let craftingArea = document.querySelector("#craftingArea");

searchInput.addEventListener("input", function() {
    updateInventory();
});

function addToCraftingArea(element) {
    let item = document.createElement("div");

    let image = document.createElement("img");

    image.src = "images/" + element.toLowerCase() + ".png";

    image.style.width = "70px";
    image.style.height = "70px";
    image.style.objectFit = "contain";

    let text = document.createElement("span");
    text.textContent = element;

    item.classList.add("craftingItem");

    item.appendChild(image);
    item.appendChild(text);

    item.style.left = "10px";
    item.style.top = "10px";

    // DRAGGING
    item.addEventListener("pointerdown", function(event) {
        if (event.button !== 0) {
            return;
        }

        draggedItem = item;

        let rect = item.getBoundingClientRect();
        let areaRect = craftingArea.getBoundingClientRect();

        let offsetX = event.clientX - rect.left;
        let offsetY = event.clientY - rect.top;

        function moveItem(event) {
            let x = event.clientX - areaRect.left - offsetX;
            let y = event.clientY - areaRect.top - offsetY;

            item.style.left = x + "px";
            item.style.top = y + "px";
        }

        function stopMoving(event) {
            document.removeEventListener("pointermove", moveItem);
            document.removeEventListener("pointerup", stopMoving);
            document.removeEventListener("pointercancel", stopMoving);

            // Temporarily ignore the dragged item when checking underneath it
            item.style.pointerEvents = "none";

            let target = document.elementFromPoint(event.clientX, event.clientY);

            item.style.pointerEvents = "auto";

            console.log("Element underneath:", target);
            console.log("Is crafting item:", target?.classList.contains("craftingItem"));

            if (target && target.classList.contains("craftingItem")) {
                let result = combine(
                    item.querySelector("span").textContent,
                    target.querySelector("span").textContent,
                );

                console.log("Combination result:", result);

                if (result.startsWith("Discovered") || result === "Already discovered!") {
                    let element1 = item.querySelector("span").textContent;
                    let element2 = target.querySelector("span").textContent;

                    let newElementName =
                        recipes[element1 + "+" + element2] ||
                        recipes[element2 + "+" + element1];

                    addToCraftingArea(newElementName);

                    let newElement = craftingArea.lastElementChild;

                    newElement.style.left = item.style.left;
                    newElement.style.top = item.style.top;

                    item.remove();
                    target.remove();
                }
            }

            draggedItem = null;
        }

        document.addEventListener("pointermove", moveItem);
        document.addEventListener("pointerup", stopMoving);
        document.addEventListener("pointercancel", stopMoving);
    });

    // RIGHT-CLICK TO REMOVE
    item.addEventListener("contextmenu", function(event) {
        event.preventDefault();
        item.remove();
    });

    craftingArea.appendChild(item);
}

    draggedItem = null;

// LOAD SAVED INVENTORY
let savedInventory = localStorage.getItem("inventory");

if (savedInventory !== null) {
    inventory = JSON.parse(savedInventory);
}

document.querySelector("#resetButton").addEventListener("click", function() {
    let confirmed = confirm("Are you sure you want to reset all progress?");

    if (confirmed) {
        inventory = ["Water", "Fire", "Earth", "Air"];

        localStorage.setItem("inventory", JSON.stringify(inventory));

        craftingArea.innerHTML = "";
        craftingArea.appendChild(counter);

        updateInventory();
        updateCounter();
    }
});

// UPDATE INVENTORY DISPLAY
updateInventory();
updateCounter();