// Dungeon Loot Splitter - 4

// Initialize application state
const STORAGE_KEY = "lootSplitterState";
const STUDENT_ID = "andreaChe";
let loot = [];
let partySize = 1;

const LootName = document.getElementById("lootName");
const LootValue = document.getElementById("lootValue");
const Quantity = document.getElementById("quantity");
const AddLootButton = document.getElementById("addLootButton");
const ValidationMessage = document.getElementById("validationMessage");

const LootRows = document.getElementById("lootRows");
const LootTable = document.getElementById("lootTable");
const NoLootMessage = document.getElementById("noLootMessage");
const TotalRow = document.getElementById("totalRow");
const TotalValue = document.getElementById("totalValue");

const PartySize = document.getElementById("partySize");
const SplitLootButton = document.getElementById("splitLootButton");
const SplitMessage = document.getElementById("splitMessage");
const SplitResults = document.getElementById("splitResults");
const SplitTotal = document.getElementById("splitTotal");
const LootPerMember = document.getElementById("lootPerMember");
const ResetButton = document.getElementById("resetButton");
const SyncButton = document.getElementById("syncButton"); 
const LoadButton = document.getElementById("loadButton");
const ServerMessage = document.getElementById("serverMessage");

function saveState()
{
    // Save the loot and last valid party size together
    const state = {
        loot: loot,
        partySize: partySize
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}
    
    function syncToServer()
{
    const payload = {
        studentId: STUDENT_ID,
        state: {
            loot: loot,
            partySize: partySize
        }
    };

    fetch("https://goldtop.hopto.org/save/" + STUDENT_ID, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
    })
    .then(response => {
        if (response.status !== 200 && response.status !== 304)
        {
            throw new Error("Server request failed.");
        }

        return response.json();
    })
    .then(data => {
        if (data && data.status === "saved" &&
            data.studentId === STUDENT_ID)
        {
            ServerMessage.textContent = "Successfully synced to server!";
        }
        else
        {
            ServerMessage.textContent = "Unable to sync to server.";
        }
    })
    .catch(error => {
        ServerMessage.textContent = "Error syncing to server.";
    });
}
function loadFromServer()
{
    fetch("https://goldtop.hopto.org/load/" + STUDENT_ID)
    .then(response => {
        if (response.status !== 200 && response.status !== 304)
        {
            throw new Error("Server request failed.");
        }

        return response.json();
    })
    .then(data => {
        //console.log(JSON.stringify(data, null, 4));//
        // Check the server response before changing state
        if (!data || data.studentId !== STUDENT_ID)
        {
    
            ServerMessage.textContent = "Invalid server response.";
            return;
        }

        if (data.status === "empty")
        {
            ServerMessage.textContent = "No saved data on server.";
            return;
        }

        if (data.status !== "loaded" ||
            !data.state ||
            typeof data.state !== "object" ||
            !Array.isArray(data.state.loot) ||
            !Number.isInteger(data.state.partySize) ||
            data.state.partySize < 1)
        {
            ServerMessage.textContent = "Invalid saved state.";
            return;
        }

        // Validate every loot item before accepting the data
        for (let i = 0; i < data.state.loot.length; i++)
        {
            const item = data.state.loot[i]; 

            if (item === null ||
                typeof item !== "object" ||
                typeof item.name !== "string" ||
                item.name.trim() === "" ||
                !Number.isFinite(item.value) ||
                item.value < 0 ||
                !Number.isInteger(item.quantity) ||
                item.quantity < 1)
            {
                ServerMessage.textContent = "Invalid loot data.";
                return;
            }
        }

        // Assign state only after validation is complete
        loot = data.state.loot;
        partySize = data.state.partySize;
        PartySize.value = partySize;

        saveState();
        updateUI();

        ServerMessage.textContent = "Successfully loaded from server!";
    })
    .catch(error => {
        ServerMessage.textContent = "Error loading from server.";
    });
}
function restoreState()
{
    const savedState = localStorage.getItem(STORAGE_KEY);

    if (savedState !== null)
    {
        try
        {
            const parsed = JSON.parse(savedState);

            // Check the saved structure before restoring data
            if (parsed !== null && typeof parsed === "object" && Array.isArray(parsed.loot))
            {
                for (let i = 0; i < parsed.loot.length; i++)
                {
                    const item = parsed.loot[i];

                    // Only restore loot items with valid properties
                    if (item !== null &&
                        typeof item === "object" &&
                        typeof item.name === "string" &&
                        item.name.trim() !== "" &&
                        Number.isFinite(item.value) &&
                        item.value >= 0 &&
                        Number.isInteger(item.quantity) &&
                        item.quantity >= 1)
                    {
                        loot.push(item);
                    }
                }

                if (Number.isInteger(parsed.partySize) && parsed.partySize >= 1)
                {
                    partySize = parsed.partySize;
                }
            }
        }
        catch (error)
        {
            // Use the default state if saved JSON cannot be parsed
            loot = [];
            partySize = 1;
        }
    }

    PartySize.value = partySize;
}

function addLoot()
{
    const name = LootName.value.trim();
    const valueInput = LootValue.value;
    const value = Number(valueInput);
    const quantity = Number(Quantity.value);

    // Validate inputs before changing the array
    if (name === "")
    {
        ValidationMessage.textContent = "Please enter a loot name.";
    }
    else if (valueInput === "" || !Number.isFinite(value) || value < 0)
    {
        ValidationMessage.textContent = "Please enter a valid loot value.";
    }
    else if (!Number.isInteger(quantity) || quantity < 1)
    {
        ValidationMessage.textContent = "Please enter a valid quantity.";
    }
    else
    {
        ValidationMessage.textContent = "";

        loot.push({ name: name, value: value, quantity: quantity });

        LootName.value = "";
        LootValue.value = "";
        Quantity.value = "";

        saveState();
        updateUI();
    }
}

function removeLoot(index)
{
    loot.splice(index, 1);
    saveState();
    updateUI();
}

function changePartySize()
{
    const party = Number(PartySize.value);

    // Keep the last valid party size when the input is invalid
    if (Number.isInteger(party) && party >= 1)
    {
        partySize = party;
        saveState();
    }

    updateUI();
}

function resetAll()
{
    // Clear application memory and restore default values
    loot = [];
    partySize = 1;
    PartySize.value = partySize;

    LootName.value = "";
    LootValue.value = "";
    Quantity.value = "";
    ValidationMessage.textContent = "";

    localStorage.removeItem(STORAGE_KEY);

    updateUI();
}

function updateUI()
{
    let total = 0;

    for (let i = 0; i < loot.length; i++)
    {
        total += loot[i].value * loot[i].quantity;
    }

    // Rebuild the list using the current array
    LootRows.innerHTML = "";

    for (let i = 0; i < loot.length; i++)
    {
        let row = document.createElement("div");
        row.className = "loot-row";

        let nameCell = document.createElement("div");
        nameCell.className = "loot-cell";
        nameCell.textContent = loot[i].name;

        let valueCell = document.createElement("div");
        valueCell.className = "loot-cell";
        valueCell.textContent = "$" + loot[i].value.toFixed(2);

        let quantityCell = document.createElement("div");
        quantityCell.className = "loot-cell";
        quantityCell.textContent = loot[i].quantity;

        let actionCell = document.createElement("div");
        actionCell.className = "loot-cell loot-actions";

        let removeBtn = document.createElement("button");
        removeBtn.textContent = "Remove";
        removeBtn.type = "button";
        removeBtn.setAttribute("aria-label", "Remove " + loot[i].name);

        removeBtn.addEventListener("click", function()
        {
            removeLoot(i);
        });

        actionCell.appendChild(removeBtn);

        row.appendChild(nameCell);
        row.appendChild(valueCell);
        row.appendChild(quantityCell);
        row.appendChild(actionCell);

        LootRows.appendChild(row);
    }

    TotalValue.textContent = total.toFixed(2);
    SplitTotal.textContent = total.toFixed(2);

    const party = Number(PartySize.value);

    // Control visibility based on the current data
    if (loot.length === 0)
    {
        NoLootMessage.classList.remove("hidden");
        LootTable.classList.add("hidden");
        TotalRow.classList.add("hidden");
        SplitResults.classList.add("hidden");
        SplitLootButton.disabled = true;
        SplitMessage.textContent = "";
    }
    else
    {
        NoLootMessage.classList.add("hidden");
        LootTable.classList.remove("hidden");
        TotalRow.classList.remove("hidden");

        // Loot can be added even if the party size isnt working
        if (!Number.isInteger(party) || party < 1)
        {
            SplitResults.classList.add("hidden");
            SplitLootButton.disabled = true;
            SplitMessage.textContent = "Please enter a valid party size.";
        }
        else
        {
            const split = total / party;

            LootPerMember.textContent = split.toFixed(2);
            SplitResults.classList.remove("hidden");
            SplitLootButton.disabled = false;
            SplitMessage.textContent = "";
        }
    }
}

// Update after each user action
AddLootButton.addEventListener("click", addLoot);
SplitLootButton.addEventListener("click", updateUI);
PartySize.addEventListener("input", changePartySize);
ResetButton.addEventListener("click", resetAll);
SyncButton.addEventListener("click", syncToServer);
LoadButton.addEventListener("click", loadFromServer);

// Restore saved state before interface
restoreState();
updateUI();