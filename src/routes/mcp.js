const Express = require("express");
const express = Express.Router();
const fs = require("fs");
const path = require("path");
const functions = require("./../utils/functions");
const Profile = require("./../profile/wrappers/profile");

express.use((req, res, next) => {
    if (req.originalUrl.toLowerCase().startsWith("/fortnite/api/game/v2/profile/")) {
        fs.readdirSync("./profiles").forEach((file) => {
            if (file.endsWith(".json")) {
                const memory = functions.GetVersionInfo(req);

                const profile = require(`./../../profiles/${file}`);
                if (!profile.rvn) profile.rvn = 0;
                if (!profile.items) profile.items = {}
                if (!profile.stats) profile.stats = {}
                if (!profile.stats.attributes) profile.stats.attributes = {}
                if (!profile.commandRevision) profile.commandRevision = 0;

                if (file == "athena.json") {
                    var SeasonData = JSON.parse(JSON.stringify(require("./../../responses/Athena/SeasonData.json")));
                    profile.stats.attributes.season_num = memory.season;

                    if (SeasonData[`Season${memory.season}`]) {
                        SeasonData = SeasonData[`Season${memory.season}`];

                        profile.stats.attributes.book_purchased = SeasonData.battlePassPurchased;
                        profile.stats.attributes.book_level = SeasonData.battlePassTier;
                        profile.stats.attributes.season_match_boost = SeasonData.battlePassXPBoost;
                        profile.stats.attributes.season_friend_match_boost = SeasonData.battlePassXPFriendBoost;
                    }

                    fs.writeFileSync("./profiles/athena.json", JSON.stringify(profile, null, 2));
                }
            }
        })
    }

    return next();
});

let mcpOperations = {};
fs.readdirSync(path.join(__dirname, "..", "profile", "operations")).forEach((file) => {
    if (file.endsWith(".js")) {
        mcpOperations[file.split(".")[0].toLowerCase()] = require(`../profile/operations/${file}`);
    }
});

// Get BR Locker 4
express.get("/api/locker/v3/:deploymentId/account/:accountId/items", async (req, res) => {
    const profile = require("./../../profiles/athena.json");
    const profileHandler = new Profile(profile);
    var StatChanged = false;

    if (!profile.stats.attributes.hasOwnProperty("loadout_presets")) {
        profileHandler.changeStat("loadout_presets", {});

        StatChanged = true;
    }

    var response = {
        "activeLoadouts": [],
        "loadoutPresets": []
    };

    for (var CosmeticLoadout in profile.stats.attributes.loadout_presets) {
        for (var Loadout in profile.stats.attributes.loadout_presets[CosmeticLoadout]) {
            var LoadoutID = profile.stats.attributes.loadout_presets[CosmeticLoadout][Loadout];
            var LoadoutItem = profile.items[LoadoutID];
            var date = new Date().toISOString();

            var loadoutToAdd = {
                "deploymentId": req.params.deploymentId,
                "accountId": req.params.accountId,
                "loadoutType": LoadoutItem.templateId,
                "loadoutShuffleType": "DISABLED",
                "athenaItemId": LoadoutID,
                "creationTime": date,
                "updatedTime": date,
                "loadoutSlots": []
            }

            var slots = LoadoutItem.attributes.slots;
            for (var slot in slots) {
                var slotToAdd = {
                    "slotTemplate": slots[slot].slot_template,
                    "equippedItemId": slots[slot].equipped_item,
                    "itemCustomizations": []
                }

                for (var customization in slots[slot].customization_info) {
                    customization = slots[slot].customization_info[customization];
                    var customizationToAdd = {
                        "channelTag": customization.channel_tag,
                        "variantTag": customization.variant_tag,
                        "additionalData": customization.additional_data
                    }
                    slotToAdd.itemCustomizations.push(customizationToAdd)
                }
                loadoutToAdd.loadoutSlots.push(slotToAdd)
            }
            response.activeLoadouts.push(loadoutToAdd)
        }
    }

    if (StatChanged == true) {
        profileHandler.saveProfile("./profiles/athena.json");
    }

    res.json(response)
    res.end();
});

// Set BR Locker 4
express.put("/api/locker/v3/:deploymentId/loadout/:loadoutType/account/:accountId/active-loadout", async (req, res) => {
    const profile = require("./../../profiles/athena.json");
    const profileHandler = new Profile(profile);
    var StatChanged = false;

    var date = new Date().toISOString();
    var response = {
        "deploymentId": req.params.deploymentId,
        "accountId": req.params.accountId,
        "loadoutType": req.body.loadoutType,
        "loadoutShuffleType": "DISABLED",
        "athenaItemId": req.body.athenaItemId,
        "creationTime": date,
        "updatedTime": date,
        "loadoutSlots": req.body.loadoutSlots
    }

    // Format the body data to Locker V3
    var loadoutData = {
        "slots": []
    }
    for (var slot in req.body.loadoutSlots) {
        slot = req.body.loadoutSlots[slot];
        var slotToAdd = {}
        if (slot.slotTemplate)
            slotToAdd.slot_template = slot.slotTemplate;
        if (slot.equippedItemId)
            slotToAdd.equipped_item = slot.equippedItemId;

        for (var customization in slot.itemCustomizations) {
            customization = slot.itemCustomizations[customization];
            var customizationToAdd = {}
            if (customization.channelTag)
                customizationToAdd.channel_tag = customization.channelTag;
            if (customization.variantTag)
                customizationToAdd.variant_tag = customization.variantTag;
            if (customization.additionalData)
                customizationToAdd.additional_data = customization.additionalData;
            if (!slotToAdd.hasOwnProperty("customization_info"))
                slotToAdd.customization_info = [];
            
            slotToAdd.customization_info.push(customizationToAdd)
        }
        loadoutData.slots.push(slotToAdd)
    }

    if (!profile.stats.attributes.hasOwnProperty("loadout_presets")) {
        profileHandler.changeStat("loadout_presets", {});

        StatChanged = true;
    }

    if (!profile.stats.attributes.loadout_presets.hasOwnProperty(req.body.loadoutType)) {
        const NewLoadoutID = profileHandler.addItem({
            "templateId": req.body.loadoutType,
            "attributes": {},
            "quantity": 1
        }).newItemId;

        profile.stats.attributes.loadout_presets[req.body.loadoutType] = {
            [req.body.presetIndex]: NewLoadoutID
        };

        profileHandler.changeStat("loadout_presets", profile.stats.attributes.loadout_presets);

        StatChanged = true;
    }

    var LoadoutGUID = [];

    try {
        LoadoutGUID = profile.stats.attributes.loadout_presets[req.body.loadoutType][req.body.presetIndex];
        profile.items[LoadoutGUID].attributes = loadoutData;
        profileHandler.changeItemAttribute(LoadoutGUID, "slots", loadoutData.slots);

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

                    profileHandler.changeItemAttribute(item, "variants", profile.items[item].attributes.variants);
            
                    StatChanged = true;
                }
            }
        }
    }

    if (StatChanged == true) {
        profileHandler.saveProfile("./profiles/athena.json");
    }

    res.json(response)
    res.end();
});

// Get BR Locker 5
express.get("/api/locker/v4/:deploymentId/account/:accountId/items", async (req, res) => {
    const profile = require("./../../profiles/athena.json");
    const profileHandler = new Profile(profile);
    var StatChanged = false;

    if (!profile.stats.attributes.hasOwnProperty("loadout_presets")) {
        profileHandler.changeStat("loadout_presets", {});

        StatChanged = true;
    }

    var response = {
        "activeLoadoutGroup": {
            "accountId": req.params.accountId,
            "athenaItemId": "lawinsathenaitemidlol",
            "creationTime": new Date().toISOString(),
            "deploymentId": req.params.deploymentId,
            "loadouts": {}
        },
        "loadoutGroupPresets": [],
        "loadoutPresets": []
    };

    for (var CosmeticLoadout in profile.stats.attributes.loadout_presets) {
        for (var Loadout in profile.stats.attributes.loadout_presets[CosmeticLoadout]) {
            var LoadoutID = profile.stats.attributes.loadout_presets[CosmeticLoadout][Loadout];
            var LoadoutItem = profile.items[LoadoutID];
            var date = new Date().toISOString();

            var activeCosmeticLoadout = {
                "loadoutSlots": [],
                "shuffleType": "DISABLED"
            }

            var loadoutToAdd = {
                "deploymentId": req.params.deploymentId,
                "accountId": req.params.accountId,
                "loadoutType": LoadoutItem.templateId,
                "loadoutShuffleType": "DISABLED",
                "athenaItemId": LoadoutID,
                "creationTime": date,
                "updatedTime": date,
                "loadoutSlots": []
            }

            var slots = LoadoutItem.attributes.slots;
            for (var slot in slots) {
                var slotToAdd = {
                    "slotTemplate": slots[slot].slot_template,
                    "equippedItemId": slots[slot].equipped_item,
                    "itemCustomizations": []
                }

                for (var customization in slots[slot].customization_info) {
                    customization = slots[slot].customization_info[customization];
                    var customizationToAdd = {
                        "channelTag": customization.channel_tag,
                        "variantTag": customization.variant_tag,
                        "additionalData": customization.additional_data
                    }
                    slotToAdd.itemCustomizations.push(customizationToAdd)
                }
                loadoutToAdd.loadoutSlots.push(slotToAdd)
                activeCosmeticLoadout.loadoutSlots.push(slotToAdd)
            }
            response.loadoutPresets.push(loadoutToAdd)
            response.activeLoadoutGroup.loadouts[LoadoutItem.templateId] = activeCosmeticLoadout;
        }
    }

    if (StatChanged == true) {
        profileHandler.saveProfile("./profiles/athena.json");
    }

    res.json(response)
    res.end();
});

// Set BR Locker 5
express.put("/api/locker/v4/:deploymentId/account/:accountId/active-loadout-group", async (req, res) => {
    const profile = require("./../../profiles/athena.json");
    const profileHandler = new Profile(profile);
    var StatChanged = false;

    var date = new Date().toISOString();

    if (!profile.stats.attributes.hasOwnProperty("loadout_presets")) {
        profileHandler.changeStat("loadout_presets", {});

        StatChanged = true;
    }

    for (var loadoutType in req.body.loadouts) {
        // Format the body data to Locker V3
        var loadoutData = {
            "slots": []
        }
        for (var slot in req.body.loadouts[loadoutType].loadoutSlots) {
            slot = req.body.loadouts[loadoutType].loadoutSlots[slot];
            var slotToAdd = {}
            if (slot.slotTemplate)
                slotToAdd.slot_template = slot.slotTemplate;
            if (slot.equippedItemId)
                slot.equippedItemId = slot.equippedItemId.split(':').slice(0, 2).join(':');
                slotToAdd.equipped_item = slot.equippedItemId;
    
            for (var customization in slot.itemCustomizations) {
                customization = slot.itemCustomizations[customization];
                var customizationToAdd = {}
                if (customization.channelTag)
                    customizationToAdd.channel_tag = customization.channelTag;
                if (customization.variantTag)
                    customizationToAdd.variant_tag = customization.variantTag;
                if (customization.additionalData)
                    customizationToAdd.additional_data = customization.additionalData;
                if (!slotToAdd.hasOwnProperty("customization_info"))
                    slotToAdd.customization_info = [];
                
                slotToAdd.customization_info.push(customizationToAdd)
            }
            loadoutData.slots.push(slotToAdd)
        }
    
        if (!profile.stats.attributes.loadout_presets.hasOwnProperty(loadoutType)) {
            const NewLoadoutID = profileHandler.addItem({
                "templateId": loadoutType,
                "attributes": {},
                "quantity": 1
            }).newItemId;
    
            profile.stats.attributes.loadout_presets[loadoutType] = {
                "0": NewLoadoutID
            };
    
            profileHandler.changeStat("loadout_presets", profile.stats.attributes.loadout_presets);
    
            StatChanged = true;
        }
    
        var LoadoutGUID = [];
    
        try {
            LoadoutGUID = profile.stats.attributes.loadout_presets[loadoutType]["0"];
            profile.items[LoadoutGUID].attributes = loadoutData;
            profileHandler.changeItemAttribute(LoadoutGUID, "slots", loadoutData.slots);
    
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

                        profileHandler.changeItemAttribute(item, "variants", profile.items[item].attributes.variants);
                
                        StatChanged = true;
                    }
                }
            }
        }
    }

    var response = {
        "deploymentId": req.params.deploymentId,
        "accountId": req.params.accountId,
        "athenaItemId": "lawinsathenaitemidlol",
        "creationTime": date,
        "updatedTime": date,
        "loadouts": req.body.loadouts,
        "shuffleType": "DISABLED"
    }

    if (StatChanged == true) {
        profileHandler.saveProfile("./profiles/athena.json");
    }

    res.json(response)
    res.end();
});

// Set immutable item attributes (e.g. sidekicks)
express.post("/api/locker/v4/:deploymentId/account/:accountId/lock-in-immutable-item/:cosmeticItemId", async (req, res) => {
    const profile = require("./../../profiles/athena.json");
    const profileHandler = new Profile(profile);
    var StatChanged = false;

    var itemGuid = req.params.cosmeticItemId.split(":")[2] || "";

    if (itemGuid) {
        for (const [key, value] of Object.entries(req.body.variants)) {
            if (!profile.items[itemGuid].attributes.hasOwnProperty("variants")) {
                profile.items[itemGuid].attributes.variants = [];
            }
            profile.items[itemGuid].attributes.variants.push({
                "channel": key,
                "active": value.variantTag,
                "owned": []
            })
        }
        if (profile.items[itemGuid].attributes.hasOwnProperty("variants")) {
            profileHandler.changeItemAttribute(itemGuid, "variants", profile.items[itemGuid].attributes.variants);
        }
        profileHandler.changeItemAttribute(itemGuid, "locked_in", true);

        StatChanged = true;
    }

    if (StatChanged == true) {
        profileHandler.saveProfile("./profiles/athena.json");
    }

    res.status(204);
    res.end();
});

// Set companion name
express.patch("/api/locker/v4/:deploymentId/account/:accountId/companion-name", async (req, res) => {
    const profile = require("./../../profiles/athena.json");
    const profileHandler = new Profile(profile);
    var StatChanged = false;

    if (req.body.cosmeticItemId && req.body.companionName) {
        var itemGuid = req.body.cosmeticItemId.split(":")[2];
        profile.items[itemGuid].attributes.variants.push({
            "channel": "CustomName",
            "active": req.body.companionName,
            "owned": []
        })
        profileHandler.changeItemAttribute(itemGuid, "variants", profile.items[itemGuid].attributes.variants);

        StatChanged = true;
    }

    if (StatChanged == true) {
        profileHandler.saveProfile("./profiles/athena.json");
    }

    res.status(204);
    res.end();
});

// Get BR quest progress on S36+
express.get("/api/quest/v3/:deploymentId/progress/account/:accountId", async (req, res) => {
    const profile = require("./../../profiles/athena.json");
    const memory = functions.GetVersionInfo(req);

    const SeasonPrefix = memory.season < 10 ? `0${memory.season}` : memory.season;
    var QuestProgress = {
        "challengeBundleSchedules": [],
        "challengeBundles": [],
        "quests": []
    };

    for (var key in profile.items) {
        if (!key.startsWith(`QS${SeasonPrefix}-`)) {
            continue;
        }

        var templateId = profile.items[key].templateId;
        var attributes = profile.items[key].attributes;

        if (templateId.toLowerCase().startsWith("challengebundleschedule:")) {
            QuestProgress.challengeBundleSchedules.push({
                "itemId": key,
                "templateId": templateId,
                "attributes": {
                    "unlock_epoch": attributes.unlock_epoch,
                    "granted_bundles": attributes.granted_bundles
                }
            })
        } else if (templateId.toLowerCase().startsWith("challengebundle:")) {
            QuestProgress.challengeBundles.push({
                "itemId": key,
                "templateId": templateId,
                "challengeScheduleId": attributes.challenge_bundle_schedule_id,
                "attributes": {
                    "num_granted_bundle_quests": attributes.num_granted_bundle_quests,
                    "grantedquestinstanceids": attributes.grantedquestinstanceids
                }
            })
        } else if (templateId.toLowerCase().startsWith("quest:")) {
            var objectives = [];
            for (var key2 in attributes) {
                if (!key2.startsWith("completion_")) {
                    continue;
                }
                objectives.push({
                    "statName": key2.substring("completion_".length),
                    "quantity": attributes[key2],
                    "stage": -1
                })
            }
            QuestProgress.quests.push({
                "templateId": templateId,
                "productTags": [],
                "state": attributes.quest_state,
                "objectives": objectives,
                "challengeBundleId": attributes.challenge_bundle_id,
                "itemId": key
            })
        }
    }

    var response = {
        "questProgress": QuestProgress,
        "tokens": [],
        "accountXp": {
            "dynamicXp": {
                "timespan": -1.0,
                "bucketXp": 0,
                "bankXp": 0,
                "bankXpMult": 1.0,
                "boosterBucketXp": 0,
                "boosterXpMult": 1.0,
                "weeklyExcessXpMult": 1.0,
                "currentWeekXp": 0,
                "currentWeek": 12
            },
            "playtimeXp": {
                "currentWeek": 12,
                "currentWeekXp": 0
            },
            "restedXp": 0,
            "seasonXp": 100000,
            "seasonLevel": 100,
            "seasonNumber": memory.season,
            "seasonBegin": "2020-01-01T00:00:00Z",
            "timeDilation": 0
        }
    }

    res.json(response)
    res.end();
});

// any dedicated_server request
express.post("/fortnite/api/game/v2/profile/*/dedicated_server/*", async (req, res) => {
    const profile = require(`./../../profiles/${req.query.profileId || "athena"}.json`);

    // 15/10/2021: do not change any of these or you will end up breaking it
    let ApplyProfileChanges = [];
    let BaseRevision = profile.rvn || 0;
    let QueryRevision = req.query.rvn || -1;

    // 15/10/2021: this doesn't work properly on version v12.20 and above but whatever
    if (QueryRevision != BaseRevision) {
        ApplyProfileChanges = [{
            "changeType": "fullProfileUpdate",
            "profile": profile
        }];
    }

    res.json({
        "profileRevision": profile.rvn || 0,
        "profileId": req.query.profileId || "athena",
        "profileChangesBaseRevision": BaseRevision,
        "profileChanges": ApplyProfileChanges,
        "profileCommandRevision": profile.commandRevision || 0,
        "serverTime": new Date().toISOString(),
        "responseVersion": 1
    });
});

// mcp request handler
express.post("/fortnite/api/game/v2/profile/*/client/:operation", async (req, res) => {
    const operation = mcpOperations[req.params.operation.toLowerCase()];
    const profileId = operation?.profileId || req.query.profileId || "athena";
    const profile = require(`./../../profiles/${profileId}.json`);

    const memory = functions.GetVersionInfo(req);

    // 15/10/2021: do not change any of these or you will end up breaking it
    let baseRvn = profile.rvn || 0;
    let baseRevisionCompare = baseRvn;
    let queryRevision = req.query.rvn || -1;

    if (memory.build >= 12.20) {
        baseRevisionCompare = profile.commandRevision || 0;
    }

    let operationResult = {};
    if (operation) operationResult = await operation(req, profile);

    let ApplyProfileChanges = operationResult.profileChanges || [];

    if (queryRevision != baseRevisionCompare) {
        ApplyProfileChanges = [{
            "changeType": "fullProfileUpdate",
            "profile": profile
        }];
    }

    res.json({
        "profileRevision": profile.rvn || 0,
        "profileId": profileId,
        "profileChangesBaseRevision": baseRvn,
        "profileChanges": ApplyProfileChanges,
        "notifications": operationResult.notifications || [],
        "profileCommandRevision": profile.commandRevision || 0,
        "serverTime": new Date().toISOString(),
        "multiUpdate": operationResult.multiUpdate || [],
        "responseVersion": 1
    });
});

module.exports = express;
