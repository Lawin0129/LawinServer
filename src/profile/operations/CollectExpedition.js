const fs = require("fs");
const functions = require("../../utils/functions");

// Collect a finished expedition STW
module.exports = async (req, profile) => {
    var expeditionData = require("./../../../responses/Campaign/expeditionData.json");

    // do not change any of these or you will end up breaking it
    var ApplyProfileChanges = [];
    var MultiUpdate = [];
    var Notifications = [];
    var OtherProfiles = [];
    var StatChanged = false;
    
    var date = new Date().toISOString();

    if (req.body.expeditionId) {
        Notifications.push({
            "type": "expeditionResult",
            "primary": true,
            "client_request_id": "",
            "bExpeditionSucceeded" : false
        })

        // Determine if the expedition was successful
        if (Math.random() < profile.items[req.body.expeditionId].attributes.expedition_success_chance) {
            Notifications[0].bExpeditionSucceeded = true;
            Notifications[0].expeditionRewards = [];

            // If so, then grant the rewards
            for (var i = 0; i < expeditionData.rewards.length; i++) {
                var randomNumber = Math.floor(Math.random() * expeditionData.rewards[i].length);
                var ID = functions.MakeID();
                var templateId = expeditionData.rewards[i][randomNumber].templateId;
                var itemProfile = expeditionData.rewards[i][randomNumber].itemProfile;

                var minQ = expeditionData.rewards[i][randomNumber].minQuantity;
                var maxQ = expeditionData.rewards[i][randomNumber].maxQuantity;
                var quantity = Math.floor(Math.random() * (maxQ - minQ + 1)) + minQ;

                var Item = {
                    "templateId": templateId,
                    "attributes": {
                        "loadedAmmo": 0,
                        "inventory_overflow_date": false,
                        "level": 0,
                        "alterationDefinitions": [],
                        "durability": 1,
                        "itemSource": ""
                    },
                    "quantity": quantity
                }

                Notifications[0].expeditionRewards.push({
                    "itemType": templateId,
                    "itemGuid": ID,
                    "itemProfile": itemProfile,
                    "quantity": quantity
                })

                if (itemProfile == req.query.profileId) {
                    profile.items[ID] = Item;
                    ApplyProfileChanges.push({
                        "changeType": "itemAdded",
                        "itemId": ID,
                        "item": Item
                    })
                } else {
                    var k = -1; // index of item profile in MultiUpdate
                    for (var x = 0; x < MultiUpdate.length; x++) {
                        if (MultiUpdate[x].profileId == itemProfile) {
                            k = x;
                        }
                    }
                    if (k == -1) {
                        OtherProfiles.push(require(`./../../../profiles/${itemProfile}.json`))
                        k = MultiUpdate.length;
                        MultiUpdate.push({
                            "profileRevision": OtherProfiles[k].rvn || 0,
                            "profileId": OtherProfiles[k].profileId,
                            "profileChangesBaseRevision": OtherProfiles[k].rvn || 0,
                            "profileChanges": [],
                            "profileCommandRevision": OtherProfiles[k].commandRevision || 0,
                        })
                    }

                    OtherProfiles[k].items[ID] = Item;
                    MultiUpdate[k].profileChanges.push({
                        "changeType": "itemAdded",
                        "itemId": ID,
                        "item": Item
                    })
                }
            }
        }

        var squad_id = profile.items[req.body.expeditionId].attributes.expedition_squad_id;
        for (var item2 in profile.items) { // Remove the squad ids and slots from heroes
            if (profile.items[item2].attributes.hasOwnProperty("squad_id")) {
                if (profile.items[item2].attributes.squad_id == squad_id) {
                    profile.items[item2].attributes.squad_id = "";
                    profile.items[item2].attributes.squad_slot_idx = -1;
                    ApplyProfileChanges.push({
                        "changeType": "itemAttrChanged",
                        "itemId": item2,
                        "attributeName": "squad_id",
                        "attributeValue": profile.items[item2].attributes.squad_id
                    })
                    ApplyProfileChanges.push({
                        "changeType": "itemAttrChanged",
                        "itemId": item2,
                        "attributeName": "squad_slot_idx",
                        "attributeValue": profile.items[item2].attributes.squad_slot_idx
                    })
                }
            }
        }

        // Make a new expedition to replace the finished one
        var slot = profile.items[req.body.expeditionId].attributes.expedition_slot_id;
        delete profile.items[req.body.expeditionId]
        ApplyProfileChanges.push({
            "changeType": "itemRemoved",
            "itemId": req.body.expeditionId
        })

        // 5% (could be different) chance of making a rare expedition
        var ExpeditionsToChoose = expeditionData.slots[slot];
        if (ExpeditionsToChoose.hasOwnProperty("rare") && Math.random() < 0.05) {
            ExpeditionsToChoose = ExpeditionsToChoose.rare;
        } else {
            ExpeditionsToChoose = ExpeditionsToChoose.normal;
        }

        var randomNumber = Math.floor(Math.random() * ExpeditionsToChoose.length);
        var ID = functions.MakeID();
        var templateId = ExpeditionsToChoose[randomNumber];

        var endDate = new Date(date);
        endDate.setMinutes(endDate.getMinutes() + expeditionData.attributes[templateId].expiration_duration_minutes);
        endDate = endDate.toISOString();

        var Item = {
            "templateId": templateId,
            "attributes": {
                "expedition_expiration_end_time": endDate,
                "expedition_criteria": [],
                "level": 1,
                "expedition_max_target_power": expeditionData.attributes[templateId].expedition_max_target_power,
                "expedition_min_target_power": expeditionData.attributes[templateId].expedition_min_target_power,
                "expedition_slot_id": slot,
                "expedition_expiration_start_time": date
            },
            "quantity": 1
        }

        for (var x = 0; x < 3; x++) {
            if (Math.random() < 0.2) { // 20% (could be different) chance of the expedition having a bonus criteria up to 3
                randomNumber = Math.floor(Math.random() * expeditionData.criteria.length);
                Item.attributes.expedition_criteria.push(expeditionData.criteria[randomNumber])
            }
        }

        profile.items[ID] = Item;

        ApplyProfileChanges.push({
            "changeType": "itemAdded",
            "itemId": ID,
            "item": Item
        })

        StatChanged = true;
    }

    if (StatChanged == true) {
        profile.rvn += 1;
        profile.commandRevision += 1;

        fs.writeFileSync(`./profiles/${req.query.profileId || "campaign"}.json`, JSON.stringify(profile, null, 2));

        for (var i = 0; i < OtherProfiles.length; i++) {
            OtherProfiles[i].rvn += 1;
            OtherProfiles[i].commandRevision += 1;

            MultiUpdate[i].profileRevision += 1;
            MultiUpdate[i].profileCommandRevision += 1;

            fs.writeFileSync(`./profiles/${OtherProfiles[i].profileId || "campaign"}.json`, JSON.stringify(OtherProfiles[i], null, 2));
        }
    }

    return {
        profileChanges: ApplyProfileChanges,
        notifications: Notifications,
        multiUpdate: MultiUpdate
    };
};
