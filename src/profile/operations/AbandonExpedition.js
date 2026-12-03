const Profile = require("../wrappers/profile");

// Abandon an expedition STW
module.exports = async (req, profile) => {
    var expeditionData = require("./../../../responses/Campaign/expeditionData.json");

    // do not change any of these or you will end up breaking it
    const profileHandler = new Profile(profile);
    var StatChanged = false;
    
    var date = new Date().toISOString();

    if (req.body.expeditionId) {
        var squad_id = profile.items[req.body.expeditionId].attributes.expedition_squad_id;
        for (var item2 in profile.items) { // Remove the squad ids and slots from heroes
            if (profile.items[item2].attributes.hasOwnProperty("squad_id")) {
                if (profile.items[item2].attributes.squad_id == squad_id) {
                    profileHandler.changeItemAttribute(item2, "squad_id", "");
                    profileHandler.changeItemAttribute(item2, "squad_slot_idx", -1);
                }
            }
        }

        // Set the expedition back as available
        profileHandler.changeItemAttribute(req.body.expeditionId, "expedition_squad_id", "");
        profileHandler.changeItemAttribute(req.body.expeditionId, "expedition_start_time", null);
        profileHandler.changeItemAttribute(req.body.expeditionId, "expedition_end_time", null);

        delete profile.items[req.body.expeditionId].attributes.expedition_squad_id
        delete profile.items[req.body.expeditionId].attributes.expedition_start_time
        delete profile.items[req.body.expeditionId].attributes.expedition_end_time

        var expiration_end_time = new Date(profile.items[req.body.expeditionId].attributes.expedition_expiration_end_time).toISOString();
        if (date > expiration_end_time) {
            // Remove the abandoned expedition and make a new one to replace it
            var slot = profile.items[req.body.expeditionId].attributes.expedition_slot_id;
            profileHandler.removeItem(req.body.expeditionId);

            // 5% (could be different) chance of making a rare expedition
            var ExpeditionsToChoose = expeditionData.slots[slot];
            if (ExpeditionsToChoose.hasOwnProperty("rare") && Math.random() < 0.05) {
                ExpeditionsToChoose = ExpeditionsToChoose.rare;
            } else {
                ExpeditionsToChoose = ExpeditionsToChoose.normal;
            }

            var randomNumber = Math.floor(Math.random() * ExpeditionsToChoose.length);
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

            profileHandler.addItem(Item);
        }

        StatChanged = true;
    }

    if (StatChanged == true) {
        profileHandler.saveProfile(`./profiles/${req.query.profileId || "campaign"}.json`);
    }

    return {
        profileChanges: profileHandler.profileChanges
    };
};
