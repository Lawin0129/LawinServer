const fs = require("fs");
const functions = require("../../utils/functions");

// Research a weapon from mission into a schematic STW
module.exports = async (req, profile) => {
    const memory = functions.GetVersionInfo(req);


    // do not change any of these or you will end up breaking it
    var ApplyProfileChanges = [];
    var StatChanged = false;

    if (req.body.index !== undefined) {
        var ResearchTokenID;
        const ItemID = functions.MakeID();

        for (var key in profile.items) {
            if (profile.items[key].templateId.toLowerCase() == "token:campaignresearchtoken") {
                ResearchTokenID = key;
                break;
            }
        }

        if (ResearchTokenID && profile.items[ResearchTokenID].attributes.hasOwnProperty("items_for_schematic_creation_data")) {
            var TokenItems = profile.items[ResearchTokenID].attributes.items_for_schematic_creation_data;
            var SelectedItem = TokenItems[req.body.index];
            const idToTierMap = {"t01": "i", "t02": "ii", "t03": "iii", "t04": "iv", "t05": "v", "t06": "vi"}
            const idToRarityMap = {"c": "Common", "uc": "Uncommon", "r": "Rare", "vr": "Epic", "sr": "Legendary", "ur": "Mythic"}

            SelectedItem.itemId = SelectedItem.itemId.replace(/Weapon:wid_/i, "Schematic:sid_").replace(/Trap:tid_/i, "Schematic:sid_");
            var templateIdSplit = SelectedItem.itemId.toLowerCase().split("_");

            var Item = {
                "templateId": SelectedItem.itemId,
                "attributes": {
                    "starting_level": SelectedItem.itemLevel,
                    "level": SelectedItem.itemLevel,
                    "item_seen": false,
                    "starting_tier": idToTierMap[templateIdSplit[templateIdSplit.length - 1]],
                    "alterations": SelectedItem.itemPerks,
                    "starting_rarity": idToRarityMap[templateIdSplit.find(part => idToRarityMap.hasOwnProperty(part))]
                },
                "quantity": 1
            }

            // Fixes for items that have a slightly different WID from the SID
            // Lightning Pistol
            if (Item.templateId.toLowerCase().startsWith("schematic:sid_pistol_auto_vacuumtube_")) {
                Item.templateId = `Schematic:SID_Pistol_VacuumTube_Auto_${Item.templateId.substring(37)}`;
            }
            // Snowball Launcher
            if (Item.templateId.toLowerCase().startsWith("schematic:sid_launcher_wintergrenade_")) {
                Item.templateId = `Schematic:SID_Launcher_Grenade_Winter_${Item.templateId.substring(37)}`;
            }

            profile.items[ItemID] = Item;
            ApplyProfileChanges.push({
                "changeType": "itemAdded",
                "itemId": ItemID,
                "item": profile.items[ItemID]
            });

            delete profile.items[ResearchTokenID];
            ApplyProfileChanges.push({
                "changeType": "itemRemoved",
                "itemId": ResearchTokenID
            })

            StatChanged = true;
        }
    }

    if (StatChanged == true) {
        profile.rvn += 1;
        profile.commandRevision += 1;

        fs.writeFileSync(`./profiles/${req.query.profileId || "campaign"}.json`, JSON.stringify(profile, null, 2));
    }

    return {
        profileChanges: ApplyProfileChanges
    };
};
