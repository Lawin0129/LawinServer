const fs = require("fs");
const functions = require("../../utils/functions");

// Set BR Locker 3
module.exports = async (req, profile) => {
    // do not change any of these or you will end up breaking it
    var ApplyProfileChanges = [];
    var StatChanged = false;

    var loadoutData = JSON.parse(req.body.loadoutData);

    if (!profile.stats.attributes.hasOwnProperty("loadout_presets")) {
        profile.stats.attributes.loadout_presets = {};

        ApplyProfileChanges.push({
            "changeType": "statModified",
            "name": "loadout_presets",
            "value": {}
        })

        StatChanged = true;
    }

    if (!profile.stats.attributes.loadout_presets.hasOwnProperty(req.body.loadoutType)) {
        const NewLoadoutID = functions.MakeID();

        profile.items[NewLoadoutID] = {
            "templateId": req.body.loadoutType,
            "attributes": {},
            "quantity": 1
        }

        ApplyProfileChanges.push({
            "changeType": "itemAdded",
            "itemId": NewLoadoutID,
            "item": profile.items[NewLoadoutID]
        })

        profile.stats.attributes.loadout_presets[req.body.loadoutType] = {
            [req.body.presetId]: NewLoadoutID
        };

        ApplyProfileChanges.push({
            "changeType": "statModified",
            "name": "loadout_presets",
            "value": profile.stats.attributes.loadout_presets
        })

        StatChanged = true;
    }

    var LoadoutGUID = [];

    try {
        LoadoutGUID = profile.stats.attributes.loadout_presets[req.body.loadoutType][req.body.presetId];
        profile.items[LoadoutGUID].attributes = loadoutData;

        ApplyProfileChanges.push({
            "changeType": "itemAttrChanged",
            "itemId": LoadoutGUID,
            "attributeName": "slots",
            "attributeValue": profile.items[LoadoutGUID].attributes.slots
        })

        StatChanged = true;
        
    } catch (err) {}

    // Apply the edit style changes to the item attributes too
    for (var slot in loadoutData.slots) {
        if (loadoutData.slots[slot].hasOwnProperty("customization_info")) {
            for (var item in profile.items) {
                if (profile.items[item].templateId.toLowerCase() == loadoutData.slots[slot].equipped_item.toLowerCase()) {
                    for (var customization in loadoutData.slots[slot].customization_info) {
                        var bFound = false;
                        for (var profileCustomization in profile.items[item].attributes.variants) {
                            if (loadoutData.slots[slot].customization_info[customization].channel_tag == profile.items[item].attributes.variants[profileCustomization].channel) {
                                profile.items[item].attributes.variants[profileCustomization].active = `${loadoutData.slots[slot].customization_info[customization].variant_tag}.${loadoutData.slots[slot].customization_info[customization].additional_data}`;

                                bFound = true;
                                break;
                            }
                        }
                        if (bFound == false) {
                            profile.items[item].attributes.variants.push({
                                "channel": loadoutData.slots[slot].customization_info[customization].channel_tag,
                                "active": `${loadoutData.slots[slot].customization_info[customization].variant_tag}.${loadoutData.slots[slot].customization_info[customization].additional_data}`,
                                "owned": []
                            })
                        }
                    }

                    ApplyProfileChanges.push({
                        "changeType": "itemAttrChanged",
                        "itemId": item,
                        "attributeName": "variants",
                        "attributeValue": profile.items[item].attributes.variants
                    })
            
                    StatChanged = true;
                }
            }
        }
    }

    if (StatChanged == true) {
        profile.rvn += 1;
        profile.commandRevision += 1;

        fs.writeFileSync(`./profiles/${req.query.profileId || "athena"}.json`, JSON.stringify(profile, null, 2));
    }

    return {
        profileChanges: ApplyProfileChanges
    };
};
