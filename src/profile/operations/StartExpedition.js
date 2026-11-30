const fs = require("fs");
const functions = require("../../utils/functions");

// Start an expedition STW
module.exports = async (req, profile) => {
    const memory = functions.GetVersionInfo(req);
    var expeditionData = require("./../../../responses/Campaign/expeditionData.json");
    var itemRatingData = require("./../../../responses/Campaign/itemRatingData.json");

    // do not change any of these or you will end up breaking it
    var ApplyProfileChanges = [];
    var StatChanged = false;
    
    var date = new Date().toISOString();

    if (req.body.expeditionId && req.body.squadId && req.body.itemIds && req.body.slotIndices) {
        var ExpeditionLevel = profile.items[req.body.expeditionId].attributes.expedition_max_target_power;
        if (memory.build < 13.20) { // The levels got changed a bit in v13.20+
            itemRatingData = itemRatingData.old;
        } else {
            itemRatingData = itemRatingData.new;
        }

        // Make a list with expedition heroes sorted by their power level
        var SortedHeroes = []
        for (var i = 0; i < req.body.itemIds.length; i++) {
            var hero = req.body.itemIds[i];
            for (var item in profile.items) {
                if (hero == item) {
                    var splitTemplateId = profile.items[item].templateId.split("_");
                    var level = profile.items[item].attributes.level;
                    var ratingKey = "_" + splitTemplateId.slice(-2).join("_").toUpperCase();
                    
                    var powerLevel = 0;
                    if (itemRatingData.hasOwnProperty(ratingKey) && itemRatingData[ratingKey].hasOwnProperty(level)) {
                        powerLevel = itemRatingData[ratingKey][level];
                    }

                    var Hero = {
                        "itemGuid": hero,
                        "templateId": profile.items[item].templateId,
                        "class": splitTemplateId[1].toLowerCase(),
                        "rarity": splitTemplateId.slice(-2, -1)[0].toLowerCase(),
                        "tier": splitTemplateId.slice(-1)[0].toLowerCase(),
                        "level": level,
                        "powerLevel": powerLevel,
                        "contributedLevel": powerLevel
                    }
                    SortedHeroes.push(Hero)
                }
            }
        }
        SortedHeroes.sort((a, b) => b.powerLevel - a.powerLevel);

        // Check if any of the heroes meet any of the available criterias. If so, then boost their power level.
        if (profile.items[req.body.expeditionId].attributes.hasOwnProperty("expedition_criteria")) {
            var criteria = profile.items[req.body.expeditionId].attributes.expedition_criteria;
            for (var i = 0; i < criteria.length; i++) {
                criterion = criteria[i];

                for (var x = 0; x < SortedHeroes.length; x++) {
                    var bIsMatchingHero = true;
                    var requirements = expeditionData.criteriaRequirements[criterion].requirements;
                    if (requirements.class != SortedHeroes[x].class) {
                        bIsMatchingHero = false;
                    }
                    if (requirements.hasOwnProperty("rarity")) {
                        if (!requirements.rarity.includes(SortedHeroes[x].rarity)) {
                            bIsMatchingHero = false;
                        }
                    }

                    if (bIsMatchingHero == true) {
                        SortedHeroes[x].contributedLevel += SortedHeroes[x].powerLevel * (expeditionData.criteriaRequirements[criterion].ModValue - 1);
                        break;
                    }
                }
            }
        }

        // Calculate the expedition success chance
        var TotalPowerLevel = 0;
        for (var i = 0; i < SortedHeroes.length; i++) {
            TotalPowerLevel += SortedHeroes[i].contributedLevel;
        }
        var ExpeditionSuccessChance = TotalPowerLevel / ExpeditionLevel;
        if (ExpeditionSuccessChance > 1) {
            ExpeditionSuccessChance = 1;
        }

        // Assign Squad ids and slots to selected heroes
        for (var i = 0; i < req.body.itemIds.length; i++) {
            var hero = req.body.itemIds[i];
            profile.items[hero].attributes.squad_id = req.body.squadId.toLowerCase();
            profile.items[hero].attributes.squad_slot_idx = req.body.slotIndices[i];

            ApplyProfileChanges.push({
                "changeType": "itemAttrChanged",
                "itemId": hero,
                "attributeName": "squad_id",
                "attributeValue": profile.items[hero].attributes.squad_id
            })
            ApplyProfileChanges.push({
                "changeType": "itemAttrChanged",
                "itemId": hero,
                "attributeName": "squad_slot_idx",
                "attributeValue": profile.items[hero].attributes.squad_slot_idx
            })
        }

        // Calculate the expedition end date
        var endDate = new Date(date);
        endDate.setMinutes(endDate.getMinutes() + expeditionData.attributes[profile.items[req.body.expeditionId].templateId].expedition_duration_minutes);
        endDate = endDate.toISOString();

        profile.items[req.body.expeditionId].attributes.expedition_squad_id = req.body.squadId.toLowerCase();
        profile.items[req.body.expeditionId].attributes.expedition_success_chance = ExpeditionSuccessChance;
        profile.items[req.body.expeditionId].attributes.expedition_start_time = date;
        profile.items[req.body.expeditionId].attributes.expedition_end_time = endDate;

        ApplyProfileChanges.push({
            "changeType": "itemAttrChanged",
            "itemId": req.body.expeditionId,
            "attributeName": "expedition_squad_id",
            "attributeValue": profile.items[req.body.expeditionId].attributes.expedition_squad_id
        })
        ApplyProfileChanges.push({
            "changeType": "itemAttrChanged",
            "itemId": req.body.expeditionId,
            "attributeName": "expedition_success_chance",
            "attributeValue": profile.items[req.body.expeditionId].attributes.expedition_success_chance
        })
        ApplyProfileChanges.push({
            "changeType": "itemAttrChanged",
            "itemId": req.body.expeditionId,
            "attributeName": "expedition_start_time",
            "attributeValue": profile.items[req.body.expeditionId].attributes.expedition_start_time
        })
        ApplyProfileChanges.push({
            "changeType": "itemAttrChanged",
            "itemId": req.body.expeditionId,
            "attributeName": "expedition_end_time",
            "attributeValue": profile.items[req.body.expeditionId].attributes.expedition_end_time
        })

        StatChanged = true;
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
