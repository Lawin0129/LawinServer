const fs = require("fs");
const functions = require("../../utils/functions");

// Claim STW quest reward
module.exports = async (req, profile) => {
    const common_core = require("./../../../profiles/common_core.json");
    const theater0 = require("./../../../profiles/theater0.json");
    var Rewards = require("./../../../responses/Campaign/rewards.json").quest;

    // do not change any of these or you will end up breaking it
    var ApplyProfileChanges = [];
    var MultiUpdate = [];
    var Notifications = [];
    var StatChanged = false;
    var TheaterStatChanged = false;
    var CommonCoreStatChanged = false;

    if (req.body.questId) {
        var questTemplateId = [];
        for (var key in profile.items) {
            if (req.body.questId.toLowerCase() == key.toLowerCase()) {
                questTemplateId = profile.items[key].templateId.toLowerCase();
            }
        }

        if (questTemplateId && Rewards.hasOwnProperty(questTemplateId)) {
            if (req.body.selectedRewardIndex != -1 && Rewards[questTemplateId].selectableRewards) {
                Rewards = Rewards[questTemplateId].selectableRewards[req.body.selectedRewardIndex].rewards;
            }
            else {
                Rewards = Rewards[questTemplateId].rewards;
            }

            MultiUpdate.push({
                "profileRevision": theater0.rvn || 0,
                "profileId": "theater0",
                "profileChangesBaseRevision": theater0.rvn || 0,
                "profileChanges": [],
                "profileCommandRevision": theater0.commandRevision || 0,
            })

            if (req.query.profileId == "campaign") {
                MultiUpdate.push({
                    "profileRevision": common_core.rvn || 0,
                    "profileId": "common_core",
                    "profileChangesBaseRevision": common_core.rvn || 0,
                    "profileChanges": [],
                    "profileCommandRevision": common_core.commandRevision || 0,
                })
            }

            Notifications.push({
                "type": "questClaim",
                "primary": true,
                "questId": questTemplateId,
                "loot": {
                    "items": []
                }
            })

            for (var i in Rewards) {
                const ID = functions.MakeID();
                const templateId = Rewards[i].templateId.toLowerCase();

                if (templateId.startsWith("weapon:") || templateId.startsWith("trap:") || templateId.startsWith("ammo:")) {
                    var Item = {"templateId":Rewards[i].templateId,"attributes":{"clipSizeScale": 0,"loadedAmmo": 999,"level": 1,"alterationDefinitions": [],"baseClipSize": 999,"durability": 375,"itemSource": "", "item_seen": false},"quantity":Rewards[i].quantity};
                    
                    theater0.items[ID] = Item;

                    MultiUpdate[0].profileChanges.push({
                        "changeType": "itemAdded",
                        "itemId": ID,
                        "item": theater0.items[ID]
                    })

                    Notifications[0].loot.items.push({
                        "itemType": Rewards[i].templateId,
                        "itemGuid": ID,
                        "itemProfile": "theater0",
                        "quantity": Rewards[i].quantity
                    })

                    TheaterStatChanged = true;
                }
                else if (req.query.profileId == "campaign" && (templateId.startsWith("homebasebannericon:") || templateId == "token:founderchatunlock")) {
                    var Item = {"templateId":Rewards[i].templateId,"attributes":{"max_level_bonus":0,"level":1,"item_seen":false,"xp":0,"favorite":false},"quantity":Rewards[i].quantity};
                    
                    common_core.items[ID] = Item;

                    MultiUpdate[1].profileChanges.push({
                        "changeType": "itemAdded",
                        "itemId": ID,
                        "item": common_core.items[ID]
                    })

                    Notifications[0].loot.items.push({
                        "itemType": Rewards[i].templateId,
                        "itemGuid": ID,
                        "itemProfile": "common_core",
                        "quantity": Rewards[i].quantity
                    })

                    CommonCoreStatChanged = true;
                }
                else {
                    var Item = {"templateId":Rewards[i].templateId,"attributes":{"legacy_alterations":[],"max_level_bonus":0,"level":1,"refund_legacy_item":false,"item_seen":false,"alterations":["","","","","",""],"xp":0,"refundable":false,"alteration_base_rarities":[],"favorite":false},"quantity":Rewards[i].quantity};
                    
                    if (templateId.startsWith("quest:")) {
                        Item.attributes.quest_state = "Active";
                    }

                    profile.items[ID] = Item;

                    ApplyProfileChanges.push({
                        "changeType": "itemAdded",
                        "itemId": ID,
                        "item": profile.items[ID]
                    })
                    
                    Notifications[0].loot.items.push({
                        "itemType": Rewards[i].templateId,
                        "itemGuid": ID,
                        "itemProfile": req.query.profileId,
                        "quantity": Rewards[i].quantity
                    })
                }
            }
        }

        profile.items[req.body.questId].attributes.quest_state = "Claimed";
        profile.items[req.body.questId].attributes.last_state_change_time = new Date().toISOString();
        StatChanged = true;
    }

    if (StatChanged == true) {
        profile.rvn += 1;
        profile.commandRevision += 1;

        if (TheaterStatChanged == true) {
            theater0.rvn += 1;
            theater0.commandRevision += 1;
            MultiUpdate[0].profileRevision = theater0.rvn || 0;
            MultiUpdate[0].profileCommandRevision = theater0.commandRevision || 0;

            fs.writeFileSync("./profiles/theater0.json", JSON.stringify(theater0, null, 2));
        }

        if (CommonCoreStatChanged == true) {
            common_core.rvn += 1;
            common_core.commandRevision += 1;
            MultiUpdate[1].profileRevision = common_core.rvn || 0;
            MultiUpdate[1].profileCommandRevision = common_core.commandRevision || 0;

            fs.writeFileSync("./profiles/common_core.json", JSON.stringify(common_core, null, 2));
        }

        ApplyProfileChanges.push({
            "changeType": "itemAttrChanged",
            "itemId": req.body.questId,
            "attributeName": "quest_state",
            "attributeValue": profile.items[req.body.questId].attributes.quest_state
        })

        ApplyProfileChanges.push({
            "changeType": "itemAttrChanged",
            "itemId": req.body.questId,
            "attributeName": "last_state_change_time",
            "attributeValue": profile.items[req.body.questId].attributes.last_state_change_time
        })

        fs.writeFileSync(`./profiles/${req.query.profileId || "campaign"}.json`, JSON.stringify(profile, null, 2));
    }

    return {
        profileChanges: ApplyProfileChanges,
        notifications: Notifications,
        multiUpdate: MultiUpdate
    };
};
